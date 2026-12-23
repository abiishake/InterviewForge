import type { Course } from '../course';

export function delivery({ lesson, tickets }: Course) {
  lesson('Create the Delivery service','','Stop start.ps1. Shipping prices change often and need no database, so this service stays small and stateless.',
`git switch -c feature/delivery¦Keep the working order flow.
dotnet new web -f net10.0 -o services/Delivery¦Create an independent pricing process. It has no database and no reference to the other services.`,
'The new folder should contain its own Program.cs.','Run from the repository root.');
  lesson('Define a versioned quote','services/Delivery/Program.cs','Replace the generated file. The version in the URL lets a future price model run beside this one.',
`var builder = WebApplication.CreateBuilder(args);¦Create a minimal host.
var app = builder.Build();¦Finish the setup.
app.MapGet("/health/live", () => Results.Ok());¦Report that the process responds. There is no dependency to check.
app.MapGet("/v1/quote/{units:int}", (int units) =>¦Accept only whole numbers in the URL.
    units is < 1 or > 50 ? Results.BadRequest() : Results.Ok(200 + 25 * units));¦Charge two dollars plus 25 cents per unit, within the same limits as checkout.
app.Run();¦Listen on the address given at launch.`,
'Run dotnet build services/Delivery. Expect zero errors.','The quote returns whole cents, not dollars.');
  lesson('Add Delivery to the start script','start.ps1','Add one row to the service list.',
`  Delivery = 5091¦Run pricing on its own port. Edge has no route to it, because only Orders calls it.`,
'Run ./start.ps1. GET http://127.0.0.1:5091/v1/quote/2 should return 250. Then stop it.','The row belongs inside the ordered list.','Edge = 5090');
  lesson('Call Delivery with a limit','services/Orders/Delivery.cs','A slow dependency can be worse than a dead one, because waiting requests pile up. Set a limit and return a clear failure.',
`public sealed class Delivery(HttpClient http)¦Wrap the pricing contract in a typed client.
{¦Open the client.
    public async Task<int?> Quote(int units, CancellationToken ct)¦Return null when no price is available. Zero would mean free shipping.
    {¦Open the request.
        try { return await http.GetFromJsonAsync<int>($"/v1/quote/{units}", ct); }¦Read the price in cents.
        catch (HttpRequestException) { return null; }¦Treat connection errors and error statuses as no price.
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { return null; }¦Treat our timeout as no price, but still honor a disconnected browser.
    }¦Finish the request.
}¦Close the client.`,
'Explain why returning zero during an outage would be a business bug.','Do not catch the browser cancellation as an outage.');
  lesson('Register the client','services/Orders/Program.cs','Keep the network address in configuration.',
`builder.Services.AddHttpClient<Delivery>(c =>¦Reuse pooled connections for price requests.
{¦Open the client settings.
    c.BaseAddress = new Uri(builder.Configuration["DeliveryUrl"] ?? "http://127.0.0.1:5091");¦Allow another address during rollouts.
    c.Timeout = TimeSpan.FromSeconds(2);¦Give up quickly, before any stock is held.
});¦Finish the client.`,
'Insert it above the shared defaults.','Add it once.','builder.AddDefaults("Orders");');
  lesson('Accept pricing at checkout','services/Orders/Purchases.cs','Change only the first line of the checkout handler.',
`        group.MapPost("", async (Basket basket, OrdersDb db, Stock stock, Delivery delivery, ClaimsPrincipal user, CancellationToken ct) =>¦Ask for the pricing client alongside the stock client.`,
'Keep the opening brace on the next line.','Edit only the POST with the empty route.',undefined,'group.MapPost("",');
  lesson('Price before reserving','services/Orders/Purchases.cs','Replace the free-delivery line. Getting the price first means a pricing outage never touches stock.',
`            if (await delivery.Quote(basket.Quantity, ct) is not int shipping || shipping is < 0 or > 10000) return Results.StatusCode(503);¦Stop on a missing or absurd price. The pattern also names the value for the total below.`,
'Reserve two units and expect USD 22.50.','Keep this line above stock.Reserve.',undefined,'var shipping = 0;');
  lesson('Rehearse a pricing outage','','Use A for the services and the browser for orders.',
`./start.ps1 -Except Delivery¦Start without pricing. Try to reserve an item, expect a failure, and check that stock did not change. Press Ctrl+C when done.
./start.ps1¦Start everything and reserve again. The total should include shipping.
git add start.ps1 services¦Stage the new service and the Orders changes.
git commit -m "feat: price shipping in a separate delivery service"¦Save the working checkpoint.`,
'Checkout now depends on two other services. Write down how that affects its availability.','If the order succeeds without Delivery, check that an old process is not still using port 5091.');
  return tickets;
}
