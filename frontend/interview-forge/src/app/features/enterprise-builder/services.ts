import type { Course } from './course';
export function services({api,lesson,tickets}: Course) {
  lesson('Extract delivery pricing','','Extract delivery pricing from the modular host as a first migration exercise. Keep an in-process option for a single deployment.',
`dotnet new web -f net10.0 -o services/Delivery¦Give pricing an independent executable and release cycle. It never opens the catalog database.
dotnet new web -f net10.0 -o services/Edge¦Create a reverse proxy host so browser clients can keep the same API contract.
dotnet add services/Edge package Yarp.ReverseProxy --version 2.3.0¦Use a maintained forwarding implementation for HTTP streaming and headers instead of hand-copying requests.`,
'Both new hosts should contain their own Program.cs. Keep the catalog and core projects.','Run from the repository root. Keep the new projects outside the existing web project.');
  lesson('Define a versioned quote','services/Delivery/Program.cs','A safe retryable query returns a shipping price in cents. Bind this internal exercise service only to loopback.',
`var builder = WebApplication.CreateBuilder(args);¦Create a minimal host with its own configuration.
var app = builder.Build();¦Finalize the independent process before attaching its route.
app.MapGet("/v1/quote/{units:int}", (int units) =>¦Make the contract explicit and reject nonnumeric path segments.
    units is < 1 or > 50 ? Results.BadRequest() : Results.Ok(200 + 25 * units));¦Charge two dollars plus twenty-five cents per unit using the same bounds as checkout.
app.Run();¦Listen on the configured internal address until the operator stops the process.`,
'Run dotnet run --project services/Delivery --no-launch-profile --urls http://127.0.0.1:5091 in C. GET /v1/quote/2 should return 250.','Use an unused port. Keep the consumer address synchronized with this process.');
  lesson('Add a bounded client',api+'/Quote.cs','Price shipping before acquiring a database transaction. Configure a named client rather than creating a fresh socket pool per checkout.',
`public sealed class Quote(IHttpClientFactory factory, IConfiguration config)¦Resolve pooled clients and deployment settings through the catalog host.
{¦Begin the pricing adapter.
    public async Task<int?> Get(int units, CancellationToken ct)¦Return a nullable amount so callers can distinguish an outage from free shipping.
    {¦Open the pricing operation.
        var origin = config["DeliveryUrl"];¦Read a trusted service URL from configuration rather than from the HTTP request.
        if (string.IsNullOrEmpty(origin)) return 200 + 25 * units;¦Keep the same local rule when deliberately running as one process. Test parity whenever prices change.
        var http = factory.CreateClient("delivery");¦Reuse the factory-managed handler for calls to this service.
        http.Timeout = TimeSpan.FromSeconds(2);¦Bound latency before the order starts holding inventory.
        try { return await http.GetFromJsonAsync<int>($"{origin}/v1/quote/{units}", ct); }¦Parse a successful JSON quote and propagate request cancellation.
        catch (HttpRequestException) { return null; }¦Represent connectivity and HTTP failures as an unavailable quote.
        catch (OperationCanceledException) when (!ct.IsCancellationRequested) { return null; }¦Treat a local timeout as an outage while preserving caller cancellation.
    }¦Close the quote operation.
}¦End the adapter.`,
'Explain why silently substituting zero on an outage would change the buyer’s contract.','Check System.Net.Http.Json is available through the web SDK implicit usings.');
  lesson('Register the delivery adapter',api+'/Program.cs','Keep the network dependency at the host boundary.',
`builder.Services.AddHttpClient();¦Register the client factory and pooled handler infrastructure.
builder.Services.AddScoped<Quote>();¦Give each checkout a pricing adapter with the host configuration.`,
'The two registrations belong above Build.','Do not put these lines in the Delivery host.','var app = builder.Build();');
  lesson('Inject pricing at checkout',api+'/Purchases.cs','Keep the rest of the checkout body. Include a request cancellation token.',
`        group.MapPost("", async (Basket basket, CatalogDb db, ClaimsPrincipal user, Quote quote, CancellationToken ct) =>¦Resolve the new pricing adapter through DI and allow a disconnected client to cancel the HTTP lookup.`,
'Keep the opening brace on the following line.','Edit only the POST with the empty route.',undefined,'group.MapPost("",');
  lesson('Fail without reserving stock',api+'/Purchases.cs','Replace the free-delivery placeholder. Leave the database transaction after the lookup.',
`            var amount = await quote.Get(basket.Quantity, ct);¦Fetch a local or remote quote using the validated quantity.
            if (amount is not int shipping || shipping is < 0 or > 10000) return Results.StatusCode(503);¦Refuse invalid or missing quotes before touching stock. Pattern matching extracts the integer for the existing total.`,
'Set $env:DeliveryUrl = "http://127.0.0.1:5091" in A and restart the catalog. Reserving two units should total USD 22.50.','Stop C and retry. Expect 503 and unchanged stock. Restart C before continuing.',undefined,'var shipping = 0;');
  lesson('Forward the API through YARP','services/Edge/Program.cs','Keep a single edge address for the client. Forward only the API prefix to the trusted catalog. All user authorization remains in the destination.',
`using Yarp.ReverseProxy.Configuration;¦Import the typed route, cluster and destination configuration objects.
var builder = WebApplication.CreateBuilder(args);¦Create the gateway host independently of the business API.
var route = new RouteConfig { RouteId = "api", ClusterId = "catalog", Match = new RouteMatch { Path = "/api/{**rest}" } };¦Select nested API paths and preserve the original route to the downstream service.
var destination = new DestinationConfig { Address = "http://127.0.0.1:5088/" };¦Set a fixed development destination. Never use an arbitrary caller-provided address.
var cluster = new ClusterConfig { ClusterId = "catalog", Destinations = new Dictionary<string, DestinationConfig> { ["primary"] = destination } };¦Associate the route’s logical cluster with its current instance.
builder.Services.AddReverseProxy().LoadFromMemory([route], [cluster]);¦Load the in-memory forwarding configuration and register YARP.
var app = builder.Build();¦Create the gateway pipeline.
app.MapReverseProxy();¦Enable forwarding for the configured paths only.
app.Run();¦Listen on the edge URL supplied at launch.`,
'Start D with dotnet run --project services/Edge --no-launch-profile --urls http://127.0.0.1:5090. Try the session URL through the gateway. Expect 401 before login.','Check the catalog still runs at 5088. A gateway connection failure differs from an authentication failure.');
  lesson('Exercise the edge','frontend/proxy.conf.json','Send the existing Angular client to the edge for the distributed exercise. Restore port 5088 when running without Edge.',
`{¦Open the dev-server proxy configuration.
  "/api/**": {¦Keep all API routes on the same browser origin.
    "target": "http://127.0.0.1:5090"¦Forward to the edge instead of directly to the catalog host.
  }¦Close the forwarding rule.
}¦Finish the JSON document.`,
'Restart B. Check login and the shipping quote through Edge. Stop Delivery, verify failure, restore it and commit the service boundary.','For one process restore 5088 and clear DeliveryUrl in A. Restart A and B. For distributed mode keep A, B, C and D running.');
  return tickets;
}
