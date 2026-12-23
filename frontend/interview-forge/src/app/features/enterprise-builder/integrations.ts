import type {Course} from './course';
export function integrations(course: Course) {
  const {api, ns, lesson, tickets} = course;
  lesson('Prepare isolated integrations','','Stop the application processes before editing. Use a local payment simulator, Azure Blob emulator and captured email. No cards, real addresses or payment credentials are needed.',
`docker run -d --name of-blob -p 127.0.0.1:10000:10000 mcr.microsoft.com/azure-storage/azurite:3.35.0¦Provide a local Blob endpoint with the emulator’s standard development account.
docker run -d --name of-mail -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit:v1.24¦Capture SMTP locally and display captured messages on port 8025.
dotnet add ${api} package Azure.Storage.Blobs --version 12.25.1¦Use the Blob SDK for local writes and later cloud storage.
npm.cmd install --prefix frontend @microsoft/signalr@10.0.0¦Install the browser hub client in the Angular workspace and update its lockfile.`,
'Open http://127.0.0.1:8025 and verify the development mailbox is empty.','Use npm on non-Windows machines. Bind both emulators to loopback only.');
  lesson('Build a sandbox payment boundary','services/Delivery/Program.cs','Host a second local contract in the delivery process to keep the lab small. This simulator never moves money. Its deterministic references make repeat requests observable.',
`app.MapPost("/sandbox/{operation}/{order:guid}/{cents:int}", (string operation, Guid order, int cents) =>¦Accept a server-generated reference and amount. No card data crosses the boundary.
    operation is "pay" or "refund" && cents > 0 ? Results.Ok(new { reference = $"{operation}-{order:N}", cents }) : Results.BadRequest());¦Return a stable operation reference and reject invalid commands. A real provider also needs a durable idempotency record and payment reconciliation.`,
'Restart C and confirm the quote URL still works.','This contract is for local testing only. Keep the process bound to 127.0.0.1.','app.Run();');
  lesson('Check payment before transition',api+'/Purchases.cs','Insert before starting the transition transaction. The previous permission and state checks must run first. Set PaymentUrl in A to opt into the separate simulator.',
`            if (next is null) return Results.Conflict();¦Keep the existing permission and state validation before contacting the payment simulator.
            if (action is "pay" or "refund")¦Contact the simulator only for already authorized financial commands outside a database transaction.
            {¦Open the external payment path.
                var sandbox = Environment.GetEnvironmentVariable("PaymentUrl");¦Read a trusted operator setting for the lab service.
                if (!string.IsNullOrEmpty(sandbox))¦Keep the sprint 4 in-process simulation available when this optional service is disabled.
                {¦Start the bounded network operation.
                    using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(3) };¦Bound the lab call. Reuse a factory-managed client for sustained traffic.
                    using var response = await http.PostAsync($"{sandbox}/sandbox/{action}/{id}/{order.Cents}", null);¦Send the persisted amount and order ID. Never accept a client-supplied total.
                    if (!response.IsSuccessStatusCode) return Results.StatusCode(502);¦Do not mark an unsuccessful external payment as settled.
                }¦Finish the remote simulator call.
            }¦Return to the existing concurrency-protected state update.`,
'In A set $env:PaymentUrl = "http://127.0.0.1:5091" and restart after the next tickets. Explain how a crash between approval and local save could require reconciliation.','Use the transition handler. Never point this toy contract at a real payment service.',undefined,'if (next is null)');
  lesson('Issue a private receipt',api+'/Receipts.cs','Only the buyer may request delivery of a receipt. Write a deterministic object, send a local notification and notify the signed-in browser. This deliberate manual command can send another email on retry.',
`using Azure.Storage.Blobs;¦Use the SDK to talk to an emulator or configured account.
using Microsoft.AspNetCore.SignalR;¦Push completion events to an authenticated user connection.
using System.Net.Mail;¦Use SMTP only for the local capture exercise.
using System.Security.Claims;¦Extract the authenticated buyer identifier.
using ${ns};¦Read purchases from the catalog context.
public sealed class ReceiptHub : Hub { }¦Define a server-to-client channel with no public client-callable hub methods.
public static class Receipts¦Keep receipt operations together.
{¦Begin the adapter.
    public static void MapReceipts(this WebApplication app)¦Add the hub and the delivery route to the host.
    {¦Open the mapping method.
        app.MapHub<ReceiptHub>("/api/live").RequireAuthorization();¦Reject unauthenticated hub connections.
        app.MapPost("/api/receipts/{id:guid}", async (Guid id, CatalogDb db, ClaimsPrincipal user, IHubContext<ReceiptHub> hub, IConfiguration config) =>¦Bind only the order key and inject trusted dependencies.
        {¦Start receipt delivery.
            var order = await db.Set<Purchase>().FindAsync(id);¦Fetch the original record rather than accepting receipt contents from Angular.
            if (order is null || order.Owner != user.FindFirstValue(ClaimTypes.NameIdentifier)) return Results.NotFound();¦Hide orders belonging to other buyers.
            if (order.State is not ("Paid" or "Shipped" or "Refunded")) return Results.Conflict();¦Reject receipts for unsettled reservations.
            var text = $"Order {id} | {order.Item} x {order.Quantity} | USD cents {order.Cents} | {order.State}";¦Use the immutable quantity and server-calculated total.
            var container = new BlobContainerClient(config["ReceiptStorage"] ?? "UseDevelopmentStorage=true", "receipts");¦Default to Azurite while allowing an operator-supplied storage connection.
            await container.CreateIfNotExistsAsync();¦Create a private container without granting anonymous read access.
            await container.GetBlobClient($"{id}.txt").UploadAsync(BinaryData.FromString(text), overwrite: true);¦Use one stable object key per order. Reissuing the receipt updates its current state.
            using var mail = new SmtpClient("127.0.0.1", 1025);¦Target the development mailbox without external delivery.
            await mail.SendMailAsync("orders@example.test", "buyer@example.test", "Local receipt", text);¦Render the same data in a captured message. Never route different customers into a shared production mailbox.
            await hub.Clients.User(order.Owner).SendAsync("receipt", id);¦Notify only connections mapped to the verified buyer account.
            return Results.Ok(new { text });¦Return an immediate confirmation even if the live connection is offline.
        }).RequireAuthorization();¦Allow signed-in buyers to request receipts while retaining the ownership check above.
    }¦Close route registration.
}¦Close the receipt adapter.`,
'Confirm the only mailbox address is a reserved .test address.','The hub and endpoint must use the same cookie authentication scheme.');
  lesson('Register real-time messaging',api+'/Program.cs','Register SignalR at startup.',
`builder.Services.AddSignalR();¦Provide hub negotiation, user routing and the injected hub context.`,
'Build the host.','Register before Build.','var app = builder.Build();');
  lesson('Expose receipt delivery',api+'/Program.cs','Map after authentication.',
`app.MapReceipts();¦Expose the private receipt action and authenticated hub on the same origin.`,
'Start A with the storage and mail emulators running.','Check port 10000 and 1025 on the host.','app.Run();');
  receiptClient(course);
  return tickets;
}

/** Browser lessons shared by both architectures. */
export function receiptClient({lesson}: Course) {
  lesson('Import the hub client','frontend/src/orders.ts','Keep Angular in sync with receipt events.',
`import { HubConnectionBuilder } from '@microsoft/signalr';¦Load the installed client for negotiating and reconnecting to the server hub.`,
'Check package.json contains the hub client.','Install in frontend, not the repository root.','interface Order');
  lesson('Listen for delivery','frontend/src/orders.ts','Use long polling on the existing Angular development proxy. Keep the custom header on negotiation, sends and disconnects.',
`  live = new HubConnectionBuilder().withUrl('/api/live', { headers: { 'X-OrderFlow': '1' }, transport: 4 }).withAutomaticReconnect().build();¦Select the LongPolling transport for development proxies without WebSocket upgrades.
  ngOnInit() {¦Start listening after Angular creates the page.
    this.live.on('receipt', (id: string) => this.message.set('Receipt delivered for ' + id));¦React to notifications sent to this authenticated buyer only.
    void this.live.start().catch(() => this.message.set('Live updates unavailable'));¦Report startup failure without breaking the order list.
  }¦End connection startup.
  ngOnDestroy() { void this.live.stop(); }¦Release the connection when leaving the page or signing out.
  receipt(id: string) {¦Handle the buyer’s explicit request.
    this.session.http.post<{ text: string }>('/api/receipts/' + id, {}).subscribe({¦Submit only the order ID with the session cookie.
      next: r => this.message.set(r.text),¦Display the returned receipt as interpolated text.
      error: () => this.message.set('Receipt unavailable. Check payment and local services.')¦Make failed delivery visible.
    });¦End the receipt request.
  }¦Close the action method.`,
'Check ngOnDestroy is inside Orders.','The existing constructor remains below these methods.','constructor()');
  lesson('Offer a receipt','frontend/src/orders.ts','Place the buyer action inside each order card.',
`        @if (!session.member()?.manager && ['Paid','Shipped','Refunded'].includes(o.state)) {¦Only offer settled orders to the buyer. The server independently checks the owner.
          <button (click)="receipt(o.id)">Send test receipt</button>¦Trigger delivery for this order using its stable ID.
        }¦Finish the receipt controls.`,
'Start Angular. Pay for a reservation, send a receipt and verify its ID and amount in Mailpit. Open a second tab as the same buyer to check the hub event. Commit the changes.','Check the hub negotiation returns 200. The mail and storage dependencies must be running.','@for (action of actions(o)');
}
