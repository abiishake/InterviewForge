import type { Course } from '../course';
import { ordersClient } from '../orders';

export function orders(course: Course) {
  const { api, db, ns, lesson, migration, tickets, provider } = course;
  lesson('Create the Orders service','','Start from the sprint 3 commit and stop start.ps1. Orders and products change at different speeds and need different data. In a monolith one transaction could cover both. Here each service commits alone, and you will handle the gap.',
`git switch -c feature/orders¦Keep the working sign-in checkpoint.
dotnet new web -f net10.0 -o services/Orders¦Create a service that owns purchases and their history.
dotnet add services/Orders package ${provider.add}¦Use the same database engine with a separate database.
dotnet add services/Orders package Microsoft.EntityFrameworkCore.Design --version 10.0.16¦Let Orders generate its own migrations.
dotnet add services/Orders reference services/Defaults¦Apply the same token and permission rules.
Add-Content env.ps1 '$env:ServiceKey ??= [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))'¦Create a random key for calls between services. It lives only in this terminal.`,
'Check that services/Orders has no reference to Catalog or Catalog.Core.','If you add a reference to Catalog to reuse Product, the two services can no longer be released separately.');

  lesson('Check calls between services','services/Defaults/ServiceKey.cs','Reserving stock is not something a browser may request. Orders proves it is a trusted service with a shared key. Production systems use mutual TLS or workload identity for this.',
`using System.Security.Cryptography;¦Compare secrets without leaking timing information.
using System.Text;¦Convert the header to bytes.
using Microsoft.AspNetCore.Builder;¦Attach the check to a group of routes.
using Microsoft.AspNetCore.Http;¦Read the header and return a status.
using Microsoft.AspNetCore.Routing;¦Extend route groups.
using Microsoft.Extensions.Configuration;¦Read the expected key.
using Microsoft.Extensions.DependencyInjection;¦Resolve configuration inside the check.
namespace Defaults;¦Keep it with the other shared plumbing.
public static class ServiceKey¦Group the service-to-service check.
{¦Open the class block.
    public static RouteGroupBuilder RequireServiceKey(this RouteGroupBuilder group)¦Apply one rule to all internal routes in a group.
    {¦Open the extension.
        group.AllowAnonymous().AddEndpointFilter(async (context, next) =>¦Skip the user policy, because the caller is a service, then run our own check.
        {¦Open the filter.
            var expected = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>()["ServiceKey"];¦Read the key from the environment.
            var actual = context.HttpContext.Request.Headers["X-Service-Key"].ToString();¦Read the key the caller sent.
            return !string.IsNullOrEmpty(expected) && CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(expected), Encoding.UTF8.GetBytes(actual))¦Refuse everything if no key is configured, and compare in constant time.
                ? await next(context) : Results.Unauthorized();¦Run the endpoint only for a matching key.
        });¦Finish the filter.
        return group;¦Allow further mapping on the same group.
    }¦Finish the extension.
}¦Close the class.`,
'Explain what happens when ServiceKey is not configured. It must refuse, not allow.','Return Results.Unauthorized from the filter. Do not throw.');

  lesson('Remember each reservation',api+'/Reservations.cs','Networks fail after the work is done but before the answer arrives. The caller then retries. Recording the order ID makes a retry return the first result instead of taking stock twice. This is called idempotency.',
`using Microsoft.EntityFrameworkCore;¦Use conditional updates that run inside the database.
using ${ns};¦Use Catalog's own context.
public sealed class Reservation¦Record which order holds which units.
{¦Open the entity.
    public Guid OrderId { get; set; }¦Use the order ID as the key. A second insert for the same order must fail.
    public int ProductId { get; set; }¦Remember which product to restock.
    public required string Item { get; set; }¦Copy the product name so the order keeps it after a rename.
    public int Quantity { get; set; }¦Remember how many units to return.
    public bool Released { get; set; }¦Mark returned stock so it is never returned twice.
}¦Close the entity.
public static class Reservations¦Keep the stock rules in one place. HTTP uses them now and events will reuse them.
{¦Open the operations.
    public static async Task<string?> Reserve(CatalogDb db, Guid order, int product, int quantity, CancellationToken ct)¦Return the product name, or null when the stock cannot be reserved. The caller owns the transaction.
    {¦Open the reservation.
        var known = await db.Set<Reservation>().AsNoTracking().SingleOrDefaultAsync(r => r.OrderId == order, ct);¦Look for an earlier attempt by the same order.
        if (known is not null) return known.Released ? null : known.Item;¦Repeat the first answer. A released reservation cannot be revived.
        var item = await db.Products.AsNoTracking().SingleOrDefaultAsync(p => p.Id == product, ct);¦Load the name to copy into the order.
        if (item is null || quantity < 1) return null;¦Refuse unknown products and invalid quantities.
        var changed = await db.Products.Where(p => p.Id == product && p.Stock >= quantity)¦Check the stock inside the update, so two buyers cannot both take the last unit.
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock - quantity), ct);¦Subtract the units in the same statement.
        if (changed == 0) return null;¦Report insufficient stock without changing anything.
        db.Add(new Reservation { OrderId = order, ProductId = product, Item = item.Name, Quantity = quantity });¦Record who holds the units.
        await db.SaveChangesAsync(ct);¦If a simultaneous retry already inserted this order, this fails and the caller's transaction undoes the stock change.
        return item.Name;¦Confirm the reservation.
    }¦Finish the reservation.
    public static async Task Release(CatalogDb db, Guid order, CancellationToken ct)¦Return the units after a cancellation or refund.
    {¦Open the release.
        var held = await db.Set<Reservation>().AsNoTracking().SingleOrDefaultAsync(r => r.OrderId == order, ct);¦Find what the order holds.
        if (held is null) return;¦Nothing was reserved, so there is nothing to return.
        var first = await db.Set<Reservation>().Where(r => r.OrderId == order && !r.Released)¦Match only a reservation that is still held.
            .ExecuteUpdateAsync(s => s.SetProperty(r => r.Released, true), ct);¦Mark it returned. Only one caller can succeed.
        if (first == 1) await db.Products.Where(p => p.Id == held.ProductId)¦Restock only for the caller that made the change.
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock + held.Quantity), ct);¦Add the units back in the database.
    }¦Finish the release.
}¦Close the operations.`,
'Trace what happens when Reserve runs twice with the same order ID. Stock must fall once.','Reserve and Release both expect the caller to open a transaction.');

  lesson('Map reservations',db,'Add the table to Catalog, because Catalog owns stock.',
`        model.Entity<Reservation>().HasKey(r => r.OrderId);¦Allow one reservation per order.
        model.Entity<Reservation>().HasOne<Product>().WithMany().HasForeignKey(r => r.ProductId).OnDelete(DeleteBehavior.Restrict);¦Use a foreign key inside this database. There can be none to the Orders database.`,
'Build Catalog. All earlier mappings should remain.','Insert inside OnModelCreating.','var product = model.Entity<Product>();');

  lesson('Expose internal stock routes',api+'/StockRoutes.cs','These URLs start with /internal, and Edge has no route for them. The service key protects them from anyone who reaches Catalog directly.',
`using Defaults;¦Use the service key check.
using ${ns};¦Use Catalog's context.
public sealed record StockRequest(int ProductId, int Quantity);¦Accept the product and quantity. The order ID is in the URL.
public static class StockRoutes¦Group the internal endpoints.
{¦Open the class block.
    public static void MapStock(this WebApplication app)¦Register both routes with one call.
    {¦Open the mapping.
        var group = app.MapGroup("/internal/reservations").RequireServiceKey();¦Protect the whole group.
        group.MapPut("/{order:guid}", async (Guid order, StockRequest input, CatalogDb db, CancellationToken ct) =>¦Use PUT because repeating the request must have the same effect.
        {¦Open the reserve handler.
            await using var tx = await db.Database.BeginTransactionAsync(ct);¦Commit the stock change and the reservation together.
            var item = await Reservations.Reserve(db, order, input.ProductId, input.Quantity, ct);¦Apply the stock rule.
            if (item is null) return Results.Conflict();¦Leave without committing, which undoes everything.
            await tx.CommitAsync(ct);¦Make the reservation permanent.
            return Results.Ok(item);¦Return the product name for the order.
        });¦Finish the reserve handler.
        group.MapDelete("/{order:guid}", async (Guid order, CatalogDb db, CancellationToken ct) =>¦Release by order ID. Repeating it is safe too.
        {¦Open the release handler.
            await using var tx = await db.Database.BeginTransactionAsync(ct);¦Mark and restock together.
            await Reservations.Release(db, order, ct);¦Apply the release rule.
            await tx.CommitAsync(ct);¦Save the result.
            return Results.NoContent();¦Give the same answer whether or not anything was held.
        });¦Finish the release handler.
    }¦Finish the mapping.
}¦Close the class.`,
'Confirm neither handler reads the user. The caller is Orders, not a person.','Check that RequireServiceKey is on the group, not on one route.');
  lesson('Publish the stock routes',api+'/Program.cs','Keep the product routes unchanged.',
`app.MapStock();¦Attach the internal routes to Catalog.`,
'Build Catalog.','Insert above app.Run.','app.Run();');
  migration('Reservations',api);

  lesson('Model a purchase','services/Orders/Purchase.cs','Orders stores its own copy of everything it needs to show history. It never reads the product table. This lab uses a flat $10 unit price and simulated payment.',
`public sealed class Purchase¦Store a snapshot that survives product renames and deletions.
{¦Open the entity.
    public Guid Id { get; set; } = Guid.NewGuid();¦Create the ID before calling Catalog, so a retry can reuse it.
    public required string Owner { get; set; }¦Store the account ID from the validated token.
    public int ProductId { get; set; }¦Keep a plain number. A foreign key cannot cross databases.
    public required string Item { get; set; }¦Copy the name that Catalog returned.
    public int Quantity { get; set; }¦Record the units ordered.
    public int Cents { get; set; }¦Fix the amount in whole cents at order time.
    public string State { get; set; } = "Pending";¦Start with stock reserved and payment outstanding.
    public DateTime Created { get; set; } = DateTime.UtcNow;¦Sort history consistently across time zones.
}¦Close the entity.
public sealed record Basket(int ProductId, int Quantity);¦Accept only these two values. The server sets price, owner and state.`,
'No request field selects a user or a price.','Keep this file in services/Orders without a namespace.');

  lesson('Create the order store','services/Orders/OrdersDb.cs','A separate context with a separate migration history.',
`using Microsoft.EntityFrameworkCore;¦Import the EF context.
public sealed class OrdersDb(DbContextOptions<OrdersDb> options) : DbContext(options)¦Give Orders its own unit of work.
{¦Open the context.
    protected override void OnModelCreating(ModelBuilder model)¦Describe the order schema.
    {¦Open the mappings.
        var purchase = model.Entity<Purchase>();¦Reuse one builder for all purchase rules.
        purchase.HasIndex(p => new { p.Owner, p.Created });¦Speed up each customer's history.
        purchase.Property(p => p.State).HasMaxLength(20).IsConcurrencyToken();¦Make two simultaneous state changes conflict instead of both succeeding.
    }¦Finish the mappings.
}¦Close the context.`,
'Compare it with CatalogDb. The two contexts share no table.','Keep OnModelCreating protected.');

  lesson('Call Catalog safely','services/Orders/Stock.cs','A local method call either runs or throws. A network call has a third outcome: you do not know. A timeout may mean the stock was reserved.',
`public sealed class Stock(HttpClient http)¦Wrap the Catalog contract in one typed client.
{¦Open the client.
    public async Task<(int Status, string? Item)> Reserve(Guid order, Basket basket, CancellationToken ct)¦Return a status and the product name.
    {¦Open the reserve call.
        try¦Handle network failures here, not in the endpoint.
        {¦Open the request.
            using var response = await http.PutAsJsonAsync($"/internal/reservations/{order}", basket, ct);¦Send the order ID so Catalog can recognize a repeat.
            return ((int)response.StatusCode, response.IsSuccessStatusCode ? await response.Content.ReadFromJsonAsync<string>(ct) : null);¦Read the name only after success.
        }¦Finish the request.
        catch (HttpRequestException) { return (503, null); }¦Report that Catalog is unreachable.
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { return (503, null); }¦Report our own timeout the same way. The result is unknown.
    }¦Finish the reserve call.
    public async Task<bool> Release(Guid order)¦Return stock. Do not accept the browser's cancellation, because this must finish.
    {¦Open the release call.
        try¦Contain failures so the caller can decide.
        {¦Open the request.
            using var response = await http.DeleteAsync($"/internal/reservations/{order}");¦Repeating this is safe.
            return response.IsSuccessStatusCode;¦Tell the caller whether Catalog confirmed it.
        }¦Finish the request.
        catch (Exception ex) when (ex is HttpRequestException or OperationCanceledException) { return false; }¦Treat an outage or timeout as not confirmed.
    }¦Finish the release call.
}¦Close the client.`,
'Name the three possible outcomes of Reserve and say which one is unknown.','The client address and key are configured in Program.cs.');

  lesson('Reserve, settle and return','services/Orders/Purchases.cs','Two databases cannot share a transaction, so the steps run in an order that fails safely. One gap remains: if Orders crashes between reserving and saving, the stock stays held. Sprint 6 closes it.',
`using System.Security.Claims;¦Read the account ID from the token.
using Microsoft.EntityFrameworkCore;¦Query and save orders.
public static class Purchases¦Group the order endpoints.
{¦Open the class block.
    static string Owner(ClaimsPrincipal user) => user.FindFirstValue("sub")!;¦Use the subject claim. Every route below requires a valid token.
    public static void MapPurchases(this WebApplication app)¦Register the order routes.
    {¦Open the mapping.
        var group = app.MapGroup("/api/orders").RequireAuthorization();¦Let any signed-in member buy, without granting product write access.
        group.MapGet("", async (OrdersDb db, ClaimsPrincipal user) =>¦List order history.
        {¦Open the list handler.
            var rows = db.Set<Purchase>().AsNoTracking();¦Read without change tracking.
            if (!user.IsInRole("Manager")) rows = rows.Where(p => p.Owner == Owner(user));¦Show other customers' orders only to managers.
            return await rows.OrderByDescending(p => p.Created).Take(100).Select(p => new { p.Id, p.Item, p.Quantity, p.State, p.Cents }).ToListAsync();¦Limit the list and leave out account IDs.
        });¦Finish the list handler.
        group.MapPost("", async (Basket basket, OrdersDb db, Stock stock, ClaimsPrincipal user, CancellationToken ct) =>¦Accept one product line.
        {¦Open the checkout.
            if (basket.Quantity is < 1 or > 50) return Results.BadRequest();¦Limit the order size before calling anyone.
            var shipping = 0;¦Start with free delivery. Sprint 5 replaces this line with a service call.
            var id = Guid.NewGuid();¦Choose the order ID first. It identifies the reservation too.
            var (status, item) = await stock.Reserve(id, basket, ct);¦Ask Catalog to hold the units.
            if (item is null)¦Handle a refusal or an unknown result.
            {¦Open the failure path.
                if (status == 503) await stock.Release(id);¦Undo a reservation that may have succeeded without an answer.
                return Results.StatusCode(status == 409 ? 409 : 503);¦Separate insufficient stock from an outage.
            }¦Finish the failure path.
            var order = new Purchase { Id = id, Owner = Owner(user), ProductId = basket.ProductId, Item = item, Quantity = basket.Quantity, Cents = 1000 * basket.Quantity + shipping };¦Build the order from trusted values only.
            db.Add(order);¦Stage the new order row.
            try { await db.SaveChangesAsync(CancellationToken.None); }¦Finish saving even if the browser disconnects, because stock is already held.
            catch { await stock.Release(id); throw; }¦Give the stock back if saving fails. This is a compensating action.
            return Results.Ok(new { order.Id, order.Cents });¦Return the order number and total.
        });¦Finish the checkout.
        group.MapPost("/{id:guid}/{action}", async (Guid id, string action, OrdersDb db, Stock stock, ClaimsPrincipal user, ILogger<Purchase> log) =>¦Change the state of one order.
        {¦Open the transition.
            var order = await db.Set<Purchase>().FindAsync(id);¦Load a tracked row for the concurrency check.
            var manager = user.IsInRole("Manager");¦Read the role from the token.
            if (order is null || (!manager && order.Owner != Owner(user))) return Results.NotFound();¦Hide other customers' orders.
            var mine = order.Owner == Owner(user);¦Separate buyer actions from warehouse actions.
            var next = (order.State, action) switch¦Allow only moves that are valid from the stored state.
            {¦Open the transition table.
                ("Pending", "pay") when mine => "Paid",¦Simulate payment by the buyer.
                ("Pending", "cancel") when mine => "Cancelled",¦Let the buyer cancel before paying.
                ("Paid", "ship") when manager => "Shipped",¦Let the warehouse send a paid order.
                ("Shipped", "return") when mine => "Returned",¦Let the buyer start a return.
                ("Returned", "refund") when manager => "Refunded",¦Let the warehouse confirm the return.
                _ => null¦Reject repeated, unauthorized or out-of-order requests.
            };¦Finish the table.
            if (next is null) return Results.Conflict();¦Change nothing for a rejected move.
            order.State = next;¦Set the new state. EF remembers the previous one.
            try { await db.SaveChangesAsync(); }¦Save only if the state has not changed since we read it.
            catch (DbUpdateConcurrencyException) { return Results.Conflict(); }¦Another request won the race.
            if (next is "Cancelled" or "Refunded" && !await stock.Release(id))¦Return the units after the order is final. Releasing first could free stock for an order that then gets paid.
                log.LogError("Stock for order {Id} was not released", id);¦Record the leftover for manual repair. Sprint 6 makes this step reliable.
            return Results.NoContent();¦Tell the client to refresh.
        });¦Finish the transition.
    }¦Finish the mapping.
}¦Close the class.`,
'List every point where a crash leaves Orders and Catalog disagreeing. Keep your list for sprint 6.','If FindFirstValue returns null, check that MapInboundClaims is false in Defaults.');

  lesson('Compose the Orders host','services/Orders/Program.cs','Replace the generated file.',
`using Defaults;¦Use the shared security setup.
using Microsoft.EntityFrameworkCore;¦Enable the database provider.
var builder = WebApplication.CreateBuilder(args);¦Load configuration.
var connection = builder.Configuration.GetConnectionString("Orders")¦Read the Orders connection string.
    ?? throw new InvalidOperationException("Load env.ps1 before starting Orders.");¦Stop early if it is missing.
builder.Services.AddDbContext<OrdersDb>(o => o.${provider.use}(connection));¦Connect to the Orders database only.
builder.Services.AddHttpClient<Stock>(c =>¦Register the Catalog client with pooled connections.
{¦Open the client settings.
    c.BaseAddress = new Uri(builder.Configuration["CatalogUrl"] ?? "http://127.0.0.1:5088");¦Use a configured address, never one from a request.
    c.Timeout = TimeSpan.FromSeconds(5);¦Fail quickly instead of holding the buyer's request open.
    c.DefaultRequestHeaders.Add("X-OrderFlow", "1");¦Pass Catalog's write check.
    c.DefaultRequestHeaders.Add("X-Service-Key", builder.Configuration["ServiceKey"]);¦Prove that the caller is a trusted service.
});¦Finish the client.
builder.AddDefaults("Orders");¦Validate tokens like every other service.
var app = builder.Build();¦Finish registration.
app.UseDefaults<OrdersDb>();¦Add security and health probes.
app.MapPurchases();¦Expose the order routes.
app.Run();¦Listen on the address given at launch.`,
'Run dotnet build services/Orders. Expect zero errors.','UseDefaults must come before MapPurchases.');
  migration('Purchases','services/Orders');

  lesson('Route orders through Edge','services/Edge/Program.cs','Add one row to the route table.',
`    ("/api/orders/{**rest}", "orders", 5093),¦Send order requests to the new service. Do not add a row for /internal.`,
'The row is inside the brackets.','Keep the trailing comma.','];');
  lesson('Start Orders with the others','start.ps1','Add one row to the service list.',
`  Orders = 5093¦Run Orders on its own port before Edge starts.`,
'Run ./start.ps1 in A. Expect four services.','The row belongs inside the ordered list.','Edge = 5090');
  ordersClient(course);

  lesson('Rehearse a Catalog outage','','Stop start.ps1 in A. Run these in A and use the browser in between.',
`./start.ps1 -Except Catalog¦Start everything except Catalog. Try to reserve an item and expect an error, with no new order. Press Ctrl+C when done.
./start.ps1¦Start all services again. Reserve an item and confirm that stock falls by the right amount.
git add env.ps1 start.ps1 services frontend/src¦Stage the new service and its migrations. Review them first.
git commit -m "feat: add orders service with idempotent stock reservations"¦Save the working checkout.`,
'Write down which features kept working without Catalog. Order history should still load.','If stock is lower than expected, look for an error about unreleased stock in the Orders output.');
  return tickets;
}
