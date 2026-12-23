import type { Course } from './course';

export function orders(course: Course) {
  const {api,ns,db,lesson,migration,launch,tickets} = course;
  lesson('Model a purchase',api+'/Purchase.cs','Start from the sprint 3 commit. Stop the API. Implement one product per order with a quantity picker. Use integer cents to avoid floating point rounding. This lab uses a flat $10 unit price and simulated settlement.',
`public sealed class Purchase¦Store a historical snapshot independent of later product renames.
{¦Begin the database entity.
    public Guid Id { get; set; } = Guid.NewGuid();¦Generate the order number before saving so dependent events can reference it.
    public required string Owner { get; set; }¦Capture the Identity subject exclusively on the server.
    public int ProductId { get; set; }¦Keep a stable reference to the selected inventory row.
    public required string Item { get; set; }¦Record the name as it appeared at purchase time.
    public int Quantity { get; set; }¦Remember the units that must be restored after a cancellation.
    public int Cents { get; set; }¦Freeze the amount due when the request is accepted.
    public string State { get; set; } = "Pending";¦Start with a reservation that has not yet been settled.
    public DateTime Created { get; set; } = DateTime.UtcNow;¦Use UTC to order the history across time zones.
}¦End the persisted record.
public sealed record Basket(int ProductId, int Quantity);¦Only accept a product and quantity. The server sets price, owner and status.`,
'Review the request shape. No request field selects a user.','Keep Purchase.cs in the host root and omit a namespace for these host adapters.');
  lesson('Preserve order history',db,'Configure purchase persistence in the existing model.',
`        model.Entity<Purchase>().HasIndex(p => new { p.Owner, p.Created });¦Index the equality filter and chronological sort used by personal history.
        model.Entity<Purchase>().HasOne<Product>().WithMany().HasForeignKey(p => p.ProductId).OnDelete(DeleteBehavior.Restrict);¦Stop a product deletion from silently erasing purchase history.
        model.Entity<Purchase>().Property(p => p.State).IsConcurrencyToken();¦Include the original state in updates so two simultaneous transitions cannot both succeed.`,
'Build the host. Confirm the original Identity mappings remain.','Use the Product type from Catalog.Core.','var product = model.Entity<Product>();');
  migration('Purchases');
  lesson('Reserve, settle and return',api+'/Purchases.cs','The stock decrement and order must succeed together. Customers manage their own orders. Managers see the shipping queue. A payment here records a simulated business event without any card information.',
`using System.Security.Claims;¦Access the server-issued account identifier.
using Microsoft.EntityFrameworkCore;¦Use server-side conditional updates and asynchronous queries.
using ${ns};¦Use the same scoped database as the product API.
public static class Purchases¦Keep order HTTP rules together in one adapter.
{¦Begin the order module.
    static string Owner(ClaimsPrincipal user) => user.FindFirstValue(ClaimTypes.NameIdentifier)!;¦Get the authenticated subject. Every route below requires an authenticated principal.
    public static void MapPurchases(this WebApplication app)¦Attach the order endpoints to the host.
    {¦Begin the authenticated order route group.
        var group = app.MapGroup("/api/orders").RequireAuthorization();¦Permit signed-in members to buy without giving them direct inventory write permission.
        group.MapGet("", async (CatalogDb db, ClaimsPrincipal user) =>¦Build the history query for the caller.
        {¦Open the history handler.
            var rows = db.Set<Purchase>().AsNoTracking();¦Use read-only projections to avoid change tracking.
            if (!user.IsInRole("Manager")) rows = rows.Where(p => p.Owner == Owner(user));¦Only warehouse managers can list other customers’ orders.
            return await rows.OrderByDescending(p => p.Created).Take(100).Select(p => new { p.Id, p.Item, p.Quantity, p.State, p.Cents }).ToListAsync();¦Limit the list and omit account identifiers from the response.
        });¦Close the history route.
        group.MapPost("", async (Basket basket, CatalogDb db, ClaimsPrincipal user) =>¦Accept a single product line from the customer.
        {¦Open the stock reservation handler.
            if (basket.Quantity is < 1 or > 50) return Results.BadRequest();¦Bound order size before calculating totals or modifying stock.
            var item = await db.Products.AsNoTracking().SingleOrDefaultAsync(p => p.Id == basket.ProductId);¦Load the price source and display name without tracking stale stock.
            if (item is null) return Results.NotFound();¦Fail fast when the selected product has disappeared.
            var shipping = 0;¦Begin with free delivery. The next sprint replaces this line with a service call.
            await using var tx = await db.Database.BeginTransactionAsync();¦Coordinate the SQL decrement with the entity insert.
            var affected = await db.Products.Where(p => p.Id == item.Id && p.Stock >= basket.Quantity)¦Check availability inside the update statement to avoid a check-then-write race.
                .ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock - basket.Quantity));¦Subtract only if the database still has enough units.
            if (affected != 1) return Results.Conflict();¦Report insufficient stock. Leaving without a commit rolls back the transaction.
            var order = new Purchase { Owner = Owner(user), ProductId = item.Id, Item = item.Name, Quantity = basket.Quantity, Cents = 1000 * basket.Quantity + shipping };¦Use trusted pricing, the shipping quote and the authenticated owner.
            db.Add(order);¦Stage the new order in the same database transaction.
            await db.SaveChangesAsync();¦Insert the order and any staged events.
            await tx.CommitAsync();¦Make inventory and order creation visible together.
            return Results.Ok(new { order.Id, order.Cents });¦Return a receipt reference and the calculated total.
        });¦End the checkout action.
        group.MapPost("/{id:guid}/{action}", async (Guid id, string action, CatalogDb db, ClaimsPrincipal user) =>¦Match a specific order and requested business transition.
        {¦Open the transition handler.
            var order = await db.Set<Purchase>().FindAsync(id);¦Load a tracked record for concurrency checking.
            var manager = user.IsInRole("Manager");¦Read the role from the verified principal.
            if (order is null || (!manager && order.Owner != Owner(user))) return Results.NotFound();¦Hide other customers’ records from unauthorized callers.
            var mine = order.Owner == Owner(user);¦Separate customer operations from warehouse duties.
            var next = (order.State, action) switch¦Allow only transitions valid for the stored state and the current actor.
            {¦Begin the finite set of permitted moves.
                ("Pending", "pay") when mine => "Paid",¦Simulate a successful local payment for the buyer.
                ("Pending", "cancel") when mine => "Cancelled",¦Release unpaid reservations only at the buyer’s request.
                ("Paid", "ship") when manager => "Shipped",¦Only a manager may dispatch a paid order.
                ("Shipped", "return") when mine => "Returned",¦Allow the customer to initiate a return after shipment.
                ("Returned", "refund") when manager => "Refunded",¦Let the warehouse confirm the return and simulate reimbursement.
                _ => null¦Reject replayed, unauthorized or out-of-order commands.
            };¦Finish evaluating the next state.
            if (next is null) return Results.Conflict();¦Do not modify inventory for a rejected transition.
            await using var tx = await db.Database.BeginTransactionAsync();¦Keep state changes and returned stock in the same transaction.
            order.State = next;¦Assign the approved state while EF retains the previous value.
            try { await db.SaveChangesAsync(); }¦Write with a concurrency predicate before replenishing stock.
            catch (DbUpdateConcurrencyException) { return Results.Conflict(); }¦Another request won. Exit without a second stock change.
            if (next is "Cancelled" or "Refunded")¦Restock only on final cancellation or confirmed refund.
                await db.Products.Where(p => p.Id == order.ProductId).ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock + order.Quantity));¦Atomically add the reserved units back to the correct product.
            await tx.CommitAsync();¦Publish the successful transition as a single durable change.
            return Results.NoContent();¦Tell Angular to refresh its order history.
        });¦Finish the transition endpoint.
    }¦Finish route registration.
}¦Close the orders adapter.`,
'Review every command against the state transition table. Calling refund twice must never double stock.','If Select cannot translate a custom method, compute the subject before the query. Use EF Core 10 for ExecuteUpdateAsync.');
  lesson('Publish the orders API',api+'/Program.cs','Register the new authenticated route group.',
`app.MapPurchases();¦Attach order operations without changing the separately authorized product handlers.`,
'Run '+launch+' in A.','Apply Purchases before launching.','app.Run();');
  ordersClient(course);
  return tickets;
}

/** Browser lessons shared by both architectures. */
export function ordersClient({lesson}: Course) {
  lesson('Build the checkout and fulfillment screen','frontend/src/orders.ts','Use the member and manager sessions in separate browser profiles to exercise buyer and warehouse responsibilities.',
`import { Component, inject, signal } from '@angular/core';¦Use standalone rendering and reactive list state.
import { Session } from './session';¦Reuse the authenticated client from sprint 03.
import { Product } from './inventory';¦Use the same catalog shape as the stock page.
interface Order { id: string; item: string; quantity: number; cents: number; state: string }¦Describe the projected order history response.
@Component({¦Declare the new routed component.
  template: \`¦Start the checkout template.
    <h1>Orders</h1>¦Label the page for both roles.
    <label>Product <select #product>¦Capture the selected database key from a native select.
      @for (p of products(); track p.id) { <option [value]="p.id">{{ p.name }} · {{ p.stock }} left</option> }¦Display stock alongside each product so the buyer can select an available item.
    </select></label>¦Finish the product selector.
    <label>Quantity <input #qty type="number" min="1" max="50" value="1"></label>¦Start with a single unit and expose the server limits.
    <button (click)="send('', { productId: +product.value, quantity: qty.valueAsNumber })">Reserve</button>¦Submit the two editable cart values as JSON numbers.
    <p role="status">{{ message() }}</p>¦Report conflicts and successful changes.
    @for (o of rows(); track o.id) {¦Keep each order tied to its stable server key.
      <article>{{ o.item }} × {{ o.quantity }} · USD {{ (o.cents / 100).toFixed(2) }} · {{ o.state }}¦Convert the stored cents for display only.
        @for (action of actions(o); track action) {¦Build controls appropriate to the current state.
          <button (click)="send('/' + o.id + '/' + action, {})">{{ action }}</button>¦Post the action to the order URL. The API rechecks ownership and authority.
        }¦Close the command loop.
      </article>¦Finish one order summary.
    }¦Close the order list.
  \`¦End the template.
})¦Connect the view to its class.
export class Orders {¦Expose the component to the router.
  session = inject(Session);¦Read verified account state.
  products = signal<Product[]>([]);¦Hold the latest catalog snapshot.
  rows = signal<Order[]>([]);¦Track the visible purchase history.
  message = signal('');¦Reserve space for errors or confirmations.
  constructor() { this.load(); }¦Refresh both collections when entering the page.
  load() {¦Share refresh logic across checkout and transitions.
    this.session.http.get<Product[]>('/api/products').subscribe(p => this.products.set(p));¦Refresh remaining stock from the server.
    this.session.http.get<Order[]>('/api/orders').subscribe(o => this.rows.set(o));¦Load only records allowed by the current account.
  }¦End the refresh method.
  actions(o: Order) {¦Choose commands based on the state returned by the API.
    if (this.session.member()?.manager) return o.state === 'Paid' ? ['ship'] : o.state === 'Returned' ? ['refund'] : [];¦Expose fulfillment and refund actions in the warehouse queue.
    return o.state === 'Pending' ? ['pay', 'cancel'] : o.state === 'Shipped' ? ['return'] : [];¦Offer members only the actions for their current lifecycle stage.
  }¦Finish the command selection.
  send(path: string, body: object) {¦Use one request helper for checkout and transitions.
    this.session.http.post('/api/orders' + path, body).subscribe({¦Send the selected command through the existing interceptor.
      next: () => { this.message.set('Order updated'); this.load(); },¦Refresh inventory and order history after the transaction commits.
      error: () => { this.message.set('Check stock, order state and permissions.'); this.load(); }¦Refresh stale data after conflicts and report the failed operation.
    });¦Close the response observer.
  }¦End the action method.
}¦Close the component.`,
'Save orders.ts next to main.ts.','Use lower camel case JSON properties to match the ASP.NET web defaults.');
  lesson('Add the orders route','frontend/src/main.ts','Insert at module scope. Import declarations also work below the existing import block.',
`import { Orders } from './orders';¦Make the checkout screen available to the route definition.`,
'Check the path resolves to orders.ts.','Keep imports outside the route array.','const routes: Routes');
  lesson('Require a signed-in buyer','frontend/src/main.ts','Place the literal path ahead of the wildcard.',
`  { path: 'orders', component: Orders, canActivate: [signedIn] },¦Refresh the session before showing either personal history or the fulfillment queue.`,
'Check the route is inside the array.','The wildcard must remain last.',"{ path: '**'");
  lesson('Expose the order workflow','frontend/src/main.ts','Put the new navigation link inside the signed-in section.',
`        <a routerLink="/orders">Orders</a>¦Open the purchase page without dropping the in-memory session.`,
'Build and launch Angular. Reserve a Keyboard as a member, pay, refresh the manager page and ship. Return as the buyer, then refund as manager. Verify stock returns to its starting value. Repeat cancellation and try exceeding available stock. Commit all reviewed changes.','Use separate profiles for different accounts. Tabs in the same profile share cookies.','<a routerLink="/inventory">');
}
