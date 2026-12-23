import type { Course } from '../course';
import { receiptClient } from '../integrations';

export function integrations(course: Course) {
  const { lesson, tickets } = course;
  lesson('Prepare isolated integrations','','Stop start.ps1 before editing. Use a payment simulator, a local Azure Blob emulator and captured email. No cards or real addresses are needed. Orders owns all three, because it owns the purchase.',
`docker run -d --name of-blob -p 127.0.0.1:10000:10000 mcr.microsoft.com/azure-storage/azurite:3.35.0¦Provide a local Blob endpoint with the emulator's published development account.
docker run -d --name of-mail -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit:v1.24¦Capture email locally and show it on port 8025.
dotnet add services/Orders package Azure.Storage.Blobs --version 12.25.1¦Store receipts through the same SDK that real Azure storage uses.
npm.cmd install --prefix frontend @microsoft/signalr@10.0.0¦Install the browser client for live updates.`,
'Open http://127.0.0.1:8025 and confirm the mailbox is empty.','Use npm on macOS or Linux. Keep both emulators on loopback.');
  lesson('Build a payment simulator','services/Delivery/Program.cs','Host the simulator in Delivery to keep the lab small. It never moves money.',
`app.MapPost("/sandbox/{operation}/{order:guid}/{cents:int}", (string operation, Guid order, int cents) =>¦Accept an order ID and an amount from Orders. No card data exists anywhere.
    operation is "pay" or "refund" && cents > 0 ? Results.Ok(new { reference = $"{operation}-{order:N}", cents }) : Results.BadRequest());¦Return the same reference for a repeated request. A real provider stores this so a retry never charges twice.`,
'Edge has no route to Delivery, so a browser cannot call the simulator.','Keep Delivery bound to 127.0.0.1.','app.Run();');
  lesson('Call the simulator from Orders','services/Orders/Delivery.cs','Add a second method to the typed client. It shares the address and the time limit.',
`    public async Task<bool> Settle(string operation, Guid order, int cents)¦Return true only when the provider confirms the payment or refund.
    {¦Open the settlement call.
        try¦Contain network failures here.
        {¦Open the settlement request.
            using var response = await http.PostAsync($"/sandbox/{operation}/{order}/{cents}", null);¦Send the stored amount and the order ID, never a value from the browser.
            return response.IsSuccessStatusCode;¦Treat every other status as not settled.
        }¦Finish the settlement request.
        catch (Exception ex) when (ex is HttpRequestException or OperationCanceledException) { return false; }¦Treat an outage as not settled, so the buyer can try again safely.
    }¦Finish the settlement call.`,
'Explain why a retry after a timeout must use the same order ID.','Insert the method inside the class.','public async Task<int?> Quote');
  lesson('Accept payments in the transition','services/Orders/Purchases.cs','Change the first line of the state change handler.',
`        group.MapPost("/{id:guid}/{action}", async (Guid id, string action, OrdersDb db, OrderStatus status, Delivery delivery, ClaimsPrincipal user) =>¦Ask for the typed client that reaches the simulator.`,
'Keep the opening brace on the next line.','Edit only the route with the action parameter.',undefined,'group.MapPost("/{id:guid}/{action}"');
  lesson('Settle before saving','services/Orders/Purchases.cs','Contact the provider after all checks and before changing the order.',
`            if (next is null) return Results.Conflict();¦Keep the permission and state checks first.
            if (action is "pay" or "refund" && !await delivery.Settle(action, id, order.Cents)) return Results.StatusCode(502);¦Leave the order unchanged when the provider does not confirm. If Orders crashes after confirmation, the buyer retries with the same reference.`,
'Stop Delivery and try to pay. Expect an error and an unchanged order.','Do not call the provider inside a database transaction.',undefined,'if (next is null)');

  lesson('Issue a private receipt','services/Orders/Receipts.cs','Only the buyer may request a receipt. Store it, send a captured email and notify every open tab of that buyer.',
`using Azure.Storage.Blobs;¦Write to the emulator or a configured account.
using Microsoft.AspNetCore.SignalR;¦Push messages to connected browsers.
using System.Net.Mail;¦Send email to the local capture server.
using System.Security.Claims;¦Read the buyer from the token.
public sealed class ReceiptHub : Hub;¦Create a one-way channel. Browsers cannot call any method on it.
public sealed class SubjectIds : IUserIdProvider¦Tell SignalR which claim identifies a user.
{¦Open the provider.
    public string? GetUserId(HubConnectionContext connection) => connection.User.FindFirstValue("sub");¦Use the subject claim, because we kept the short claim names.
}¦Close the provider.
public static class Receipts¦Group the receipt endpoints.
{¦Open the receipt endpoints.
    public static void MapReceipts(this WebApplication app)¦Register the hub and the receipt route.
    {¦Open the receipt mapping.
        app.MapHub<ReceiptHub>("/api/live").RequireAuthorization();¦Require a valid token to connect.
        app.MapPost("/api/receipts/{id:guid}", async (Guid id, OrdersDb db, ClaimsPrincipal user, IHubContext<ReceiptHub> hub, IConfiguration config) =>¦Accept only an order ID.
        {¦Open the receipt handler.
            var order = await db.Set<Purchase>().FindAsync(id);¦Load the stored order.
            if (order is null || order.Owner != user.FindFirstValue("sub")) return Results.NotFound();¦Hide other customers' orders, even from managers.
            if (order.State is not ("Paid" or "Shipped" or "Refunded")) return Results.Conflict();¦Issue receipts only for settled orders.
            var text = $"Order {id} | {order.Item} x {order.Quantity} | USD cents {order.Cents} | {order.State}";¦Use only values the server stored.
            var container = new BlobContainerClient(config["ReceiptStorage"] ?? "UseDevelopmentStorage=true", "receipts");¦Default to the emulator and allow real storage through configuration.
            await container.CreateIfNotExistsAsync();¦Create a private container without public access.
            await container.GetBlobClient($"{id}.txt").UploadAsync(BinaryData.FromString(text), overwrite: true);¦Keep one receipt per order.
            using var mail = new SmtpClient(config["MailHost"] ?? "127.0.0.1", 1025);¦Send to the capture server only.
            await mail.SendMailAsync("orders@example.test", "buyer@example.test", "Local receipt", text);¦Use reserved test addresses that can never reach a person.
            await hub.Clients.User(order.Owner).SendAsync("receipt", id);¦Notify every open tab of this buyer.
            return Results.Ok(new { text });¦Answer even if no tab is connected.
        }).RequireAuthorization();¦Let any signed-in buyer ask. Ownership is checked above.
    }¦Finish the receipt mapping.
}¦Close the receipt endpoints.`,
'Check that both email addresses end in .test.','The user ID provider and the owner check must use the same claim.');
  lesson('Register live messages','services/Orders/Program.cs','Add two services before the application is built.',
`builder.Services.AddSignalR();¦Add connection handling and the hub context.
builder.Services.AddSingleton<Microsoft.AspNetCore.SignalR.IUserIdProvider, SubjectIds>();¦Route messages by the subject claim.`,
'Both lines come before Build.','Add them once.','var app = builder.Build();');
  lesson('Publish receipts','services/Orders/Program.cs','Map the new endpoints after the shared defaults.',
`app.MapReceipts();¦Expose the receipt route and the live channel.`,
'Run dotnet build services/Orders.','Insert above app.Run.','app.Run();');
  lesson('Route receipts through Edge','services/Edge/Program.cs','Add two rows to the route table. Both belong to Orders.',
`    ("/api/receipts/{**rest}", "orders", 5093),¦Send receipt requests to Orders.
    ("/api/live/{**rest}", "orders", 5093),¦Forward the live connection. Several copies of Orders would also need a shared SignalR backplane.`,
'The rows are inside the brackets.','Keep the trailing commas.','];');
  receiptClient(course);
  return tickets;
}
