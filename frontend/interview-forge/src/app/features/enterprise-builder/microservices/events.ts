import type { Course } from '../course';

export function events({ api, db, ns, lesson, migration, tickets, provider }: Course) {
  lesson('Choose a broker','','Stop start.ps1. Until now Orders had to wait for Catalog. With events, Orders records what happened and Catalog reacts when it can. Use Docker Desktop with Linux containers. RabbitMQ is a queue that hands out messages. Kafka is a log that each service reads at its own position. The same code supports both, so you can switch later.',
`git switch -c feature/events¦Keep the synchronous version for comparison.
$env:Broker = if ((Read-Host 'Rabbit or Kafka') -eq 'Kafka') { 'Kafka' } else { 'Rabbit' }¦Choose the broker once for the whole system.
Add-Content env.ps1 ('$env:Broker = "{0}"' -f $env:Broker)¦Save the choice so start.ps1 and later migrations use it in every terminal. Edit this line to switch brokers.
if ($env:Broker -eq 'Kafka') { docker run -d --name of-kafka -p 127.0.0.1:9092:9092 apache/kafka:3.9.1 } else { docker run -d --name of-rabbit -p 127.0.0.1:5672:5672 rabbitmq:4-alpine }¦Start only the broker you chose, reachable from this computer only.
docker run -d --name of-cache -p 127.0.0.1:6379:6379 redis:7-alpine¦Start Redis for a fast order status page.
dotnet add services/Defaults package RabbitMQ.Client --version 7.1.2¦Add the RabbitMQ client to the shared plumbing.
dotnet add services/Defaults package Confluent.Kafka --version 2.8.0¦Add the Kafka client beside it.
dotnet add services/Orders package StackExchange.Redis --version 2.8.31¦Only Orders uses the cache.`,
'Run docker ps and confirm the broker and Redis are running.','Use docker start for containers you created earlier. If a port is busy, stop the program that uses it.');

  lesson('Define the event tables','services/Defaults/Events.cs','You cannot save to a database and publish to a broker in one step. If the process stops in between, one of them is wrong. The outbox solves this: save the event in the same transaction as the change, then publish it afterwards. The inbox solves the opposite problem: a message can arrive twice, so remember the ones already handled.',
`using System.Text.Json;¦Convert event data to JSON.
using Microsoft.EntityFrameworkCore;¦Add tables to any service's context.
namespace Defaults;¦Keep messaging plumbing in the shared library. Event contents stay in the services.
public sealed record Envelope(Guid Id, string Type, string Key, string Body);¦Wrap each message with a unique ID, a type and an ordering key.
public sealed class Outgoing¦Store one event that is waiting to be published.
{¦Open the outbox row.
    public long Id { get; set; }¦Publish in the order the rows were created.
    public Guid EventId { get; set; } = Guid.NewGuid();¦Give the event one ID that stays the same when it is sent again.
    public required string Type { get; set; }¦Name what happened, such as order.placed.
    public required string Key { get; set; }¦Group events of one order so they keep their sequence.
    public required string Body { get; set; }¦Store the exact data at commit time.
    public bool Sent { get; set; }¦Stay false until the broker confirms the message.
}¦Close the outbox row.
public sealed class Handled¦Remember one received event.
{¦Open the inbox row.
    public Guid EventId { get; set; }¦Use the event ID as the key, so a duplicate cannot be inserted.
    public DateTime At { get; set; } = DateTime.UtcNow;¦Record the time so old rows can be cleaned up later.
}¦Close the inbox row.
public static class Events¦Offer two helpers to every service.
{¦Open the helpers.
    public static void AddEvents(this ModelBuilder model)¦Add both tables to a service's own database.
    {¦Open the mapping.
        model.Entity<Outgoing>().HasIndex(e => new { e.Sent, e.Id });¦Find the oldest unsent event quickly.
        model.Entity<Handled>().HasKey(e => e.EventId);¦Allow each event to be handled once per service.
    }¦Finish the mapping.
    public static void Emit(this DbContext db, string type, Guid key, object body) =>¦Record an event as part of the current change.
        db.Add(new Outgoing { Type = type, Key = key.ToString(), Body = JsonSerializer.Serialize(body) });¦Stage the row only. The caller's save commits it together with the business data.
}¦Close the helpers.`,
'Explain why Emit does not contact the broker.','The tables exist once in each service database. They are not shared.');

  lesson('Describe a broker','services/Defaults/Bus.cs','Services should not care which broker is running. Keep the shared contract small.',
`using Microsoft.AspNetCore.Builder;¦Extend the application builder.
using Microsoft.Extensions.DependencyInjection;¦Register the selected broker.
namespace Defaults;¦Keep it with the other plumbing.
public interface IBus¦Hide the difference between a queue and a log.
{¦Open the contract.
    Task Publish(Envelope message, CancellationToken ct);¦Return only after the broker has stored the message.
    Task Consume(string service, string[] types, Func<Envelope, Task> handle, CancellationToken ct);¦Deliver each matching message at least once to this service.
}¦Close the contract.
public static class BusSetup¦Choose the implementation at startup.
{¦Open the setup block.
    public static void AddBus(this WebApplicationBuilder builder)¦Read the choice from configuration.
    {¦Open the registration.
        if (builder.Configuration["Broker"] == "Kafka") builder.Services.AddSingleton<IBus, KafkaBus>();¦Use the log when Kafka was selected.
        else if (builder.Configuration["Broker"] == "Rabbit") builder.Services.AddSingleton<IBus, RabbitBus>();¦Use the queue when RabbitMQ was selected.
        else throw new InvalidOperationException("Set $env:Broker to Rabbit or Kafka.");¦Refuse to start, because orders would wait forever without a broker.
    }¦Finish the registration.
    public static async Task<bool> Attempt(Func<Task> work, CancellationToken ct)¦Retry a failing handler a few times. Both brokers use this.
    {¦Open the retry loop.
        for (var attempt = 1; ; attempt++)¦Count the attempts for this message.
        {¦Open one attempt.
            try { await work(); return true; }¦Report success so the message can be confirmed.
            catch (Exception) when (!ct.IsCancellationRequested && attempt < 5) { await Task.Delay(TimeSpan.FromSeconds(attempt), ct); }¦Wait a little longer each time. Most failures are temporary.
            catch (Exception) when (!ct.IsCancellationRequested) { return false; }¦Give up after five attempts so one bad message cannot block the rest.
        }¦Finish one attempt.
    }¦Finish the retry loop.
}¦Close the setup.`,
'Explain what at least once means for the code that handles a message.','The project will not compile until the next two files exist.');

  lesson('Connect RabbitMQ','services/Defaults/RabbitBus.cs','An exchange receives every event. Each service has its own durable queue and binds it to the event types it needs. The queue keeps messages while the service is down.',
`using System.Text.Json;¦Encode envelopes as JSON bytes.
using Microsoft.Extensions.Configuration;¦Read the broker address.
using RabbitMQ.Client;¦Use connections, channels and publishing.
using RabbitMQ.Client.Events;¦Receive messages through a callback.
namespace Defaults;¦Match the contract's namespace.
public sealed class RabbitBus(IConfiguration config) : IBus¦Implement the contract with a topic exchange.
{¦Open the implementation.
    private readonly ConnectionFactory factory = new() { HostName = config["BrokerHost"] ?? "127.0.0.1", AutomaticRecoveryEnabled = false };¦Handle reconnecting in one place, the consumer loop, instead of in the client library.
    private static readonly CreateChannelOptions Confirmed = new(true, true);¦Ask the broker to confirm every published message.
    public async Task Publish(Envelope message, CancellationToken ct)¦Send one event to the exchange.
    {¦Open the publish step.
        await using var connection = await factory.CreateConnectionAsync(ct);¦Open a short connection to keep the lab simple. Reuse one connection under real load.
        await using var channel = await connection.CreateChannelAsync(Confirmed, ct);¦Open a channel with confirmations.
        await channel.ExchangeDeclareAsync("orderflow", ExchangeType.Topic, durable: true, cancellationToken: ct);¦Create the exchange if needed. Repeating this is harmless.
        await channel.BasicPublishAsync("orderflow", message.Type, true, new BasicProperties { Persistent = true }, JsonSerializer.SerializeToUtf8Bytes(message), ct);¦Route by event type. The true flag makes publishing fail if no queue wants the message, so it stays in the outbox.
    }¦Finish the publish step.
    public async Task Consume(string service, string[] types, Func<Envelope, Task> handle, CancellationToken ct)¦Receive events for one service.
    {¦Open the consumer.
        await using var connection = await factory.CreateConnectionAsync(ct);¦Keep one connection for the lifetime of the consumer.
        await using var channel = await connection.CreateChannelAsync(Confirmed, ct);¦Use one channel for receiving and confirming.
        await channel.ExchangeDeclareAsync("orderflow", ExchangeType.Topic, durable: true, cancellationToken: ct);¦Let either side start first.
        await channel.QueueDeclareAsync(service, true, false, false, cancellationToken: ct);¦Create a durable queue that survives restarts of the service and the broker.
        await channel.QueueDeclareAsync(service + ".dead", true, false, false, cancellationToken: ct);¦Create a place for messages that keep failing.
        foreach (var type in types) await channel.QueueBindAsync(service, "orderflow", type, cancellationToken: ct);¦Subscribe the queue to the event types this service handles.
        await channel.BasicQosAsync(0, 1, false, ct);¦Take one message at a time to keep events of an order in sequence.
        var consumer = new AsyncEventingBasicConsumer(channel);¦Let the broker push messages to us.
        consumer.ReceivedAsync += async (_, delivery) =>¦Run this for every message.
        {¦Open the message callback.
            var body = delivery.Body.ToArray();¦Copy the bytes, because the client reuses its buffer.
            var done = await BusSetup.Attempt(() => handle(JsonSerializer.Deserialize<Envelope>(body)!), ct);¦Decode and handle the message with retries.
            if (!done) await channel.BasicPublishAsync("", service + ".dead", true, new BasicProperties { Persistent = true }, body, ct);¦Set a failing message aside for a person to inspect.
            await channel.BasicAckAsync(delivery.DeliveryTag, false, ct);¦Confirm only now. If the service stops earlier, the broker sends the message again.
        };¦Finish the callback.
        await channel.BasicConsumeAsync(service, false, consumer, ct);¦Start receiving with manual confirmation.
        while (channel.IsOpen) await Task.Delay(500, ct);¦Stay here while connected. Returning makes the caller reconnect.
    }¦Finish the consumer.
}¦Close the implementation.`,
'Find the line where a crash would cause a duplicate delivery.','Confirm a message after handling it, never before.');

  lesson('Connect Kafka','services/Defaults/KafkaBus.cs','Kafka keeps all events in one ordered log per partition. A consumer group remembers how far each service has read. Using the order ID as the key keeps one order in one partition.',
`using System.Text.Json;¦Encode envelopes as JSON text.
using Confluent.Kafka;¦Use the Kafka producer and consumer.
using Microsoft.Extensions.Configuration;¦Read the broker address.
namespace Defaults;¦Match the contract's namespace.
public sealed class KafkaBus(IConfiguration config) : IBus, IDisposable¦Implement the contract with one topic.
{¦Open the implementation.
    private readonly string servers = config["BrokerHost"] ?? "localhost:9092";¦Use the local broker unless configured otherwise.
    private readonly Lazy<IProducer<string, string>> producer = new(() => new ProducerBuilder<string, string>(new ProducerConfig¦Create one producer on first use. It is safe to share.
    {¦Open the producer settings.
        BootstrapServers = config["BrokerHost"] ?? "localhost:9092", EnableIdempotence = true, MessageTimeoutMs = 5000,¦Avoid duplicates from network retries and give up after five seconds.
        BrokerAddressFamily = BrokerAddressFamily.V4¦Docker listens on 127.0.0.1 only, so skip the IPv6 address of localhost.
    }).Build());¦Finish the producer.
    public Task Publish(Envelope message, CancellationToken ct) => Send("orderflow", message.Key, JsonSerializer.Serialize(message), ct);¦Write the event to the shared topic, keyed by order.
    private Task Send(string topic, string key, string value, CancellationToken ct) =>¦Share the send step with failed messages.
        producer.Value.ProduceAsync(topic, new Message<string, string> { Key = key, Value = value }, ct);¦Complete only when the broker has stored the record.
    public Task Consume(string service, string[] types, Func<Envelope, Task> handle, CancellationToken ct) => Task.Run(async () =>¦Move to a background thread, because the Kafka client blocks while it waits.
    {¦Open the consumer.
        using var consumer = new ConsumerBuilder<string, string>(new ConsumerConfig¦Create a reader for this service.
        {¦Open the consumer settings.
            BootstrapServers = servers, GroupId = service, AllowAutoCreateTopics = true,¦Track progress separately for each service.
            BrokerAddressFamily = BrokerAddressFamily.V4, SessionTimeoutMs = 6000,¦Release the partitions of a stopped service after six seconds. The default of 45 would delay every restart.
            EnableAutoCommit = false, AutoOffsetReset = AutoOffsetReset.Earliest¦Save progress ourselves, and read from the beginning the first time.
        }).Build();¦Finish the reader.
        consumer.Subscribe("orderflow");¦Join the group and receive partitions.
        while (!ct.IsCancellationRequested)¦Read until the service stops.
        {¦Open one read block.
            var record = consumer.Consume(ct);¦Wait for the next record.
            var done = await BusSetup.Attempt(async () =>¦Handle it with retries.
            {¦Open the handling step.
                var message = JsonSerializer.Deserialize<Envelope>(record.Message.Value)!;¦Decode the envelope.
                if (types.Contains(message.Type)) await handle(message);¦Skip event types meant for other services.
            }, ct);¦Finish the handling step.
            if (!done) await Send(service + ".dead", record.Message.Key, record.Message.Value, ct);¦Copy a failing record to a separate topic for inspection.
            consumer.Commit(record);¦Save our position only now. A crash before this line repeats the record.
        }¦Finish one read.
    }, ct);¦Finish the consumer.
    public void Dispose() { if (producer.IsValueCreated) producer.Value.Dispose(); }¦Send remaining records and close the producer on shutdown.
}¦Close the implementation.`,
'Compare it with RabbitBus. Which broker can replay old events to a new service?','Keep EnableAutoCommit false. Otherwise a crash can lose a message.');

  lesson('Publish and receive in the background','services/Defaults/Workers.cs','Two workers run beside the web endpoints. One empties the outbox. The other handles incoming events once each.',
`using Microsoft.EntityFrameworkCore;¦Query both event tables.
using Microsoft.Extensions.DependencyInjection;¦Create a scope for each unit of work.
using Microsoft.Extensions.Hosting;¦Run work outside web requests.
using Microsoft.Extensions.Logging;¦Report failures without message contents.
namespace Defaults;¦Keep it with the other plumbing.
public interface IHandler<TDb> where TDb : DbContext¦Let each service supply its own reactions.
{¦Open the handler contract.
    string Service { get; }¦Name the queue or consumer group.
    string[] Types { get; }¦List the event types the service needs.
    Task Handle(Envelope message, TDb db, CancellationToken ct);¦Apply one event inside the transaction that the worker opened.
}¦Close the handler contract.
public sealed class Relay<TDb>(IServiceScopeFactory scopes, IBus bus, ILogger<Relay<TDb>> log) : BackgroundService where TDb : DbContext¦Move events from the outbox to the broker.
{¦Open the relay block.
    protected override async Task ExecuteAsync(CancellationToken stop)¦Run until the service stops.
    {¦Open the loop block.
        while (!stop.IsCancellationRequested)¦Keep checking for new events.
        {¦Open one round block.
            try¦Survive a broker or database outage.
            {¦Open the round's work.
                using var scope = scopes.CreateScope();¦Use a fresh context each time.
                var db = scope.ServiceProvider.GetRequiredService<TDb>();¦Open this service's own database.
                var next = await db.Set<Outgoing>().Where(e => !e.Sent).OrderBy(e => e.Id).FirstOrDefaultAsync(stop);¦Take the oldest unsent event.
                if (next is null) { await Task.Delay(500, stop); continue; }¦Rest briefly when there is nothing to send.
                await bus.Publish(new Envelope(next.EventId, next.Type, next.Key, next.Body), stop);¦Wait for the broker to confirm it.
                next.Sent = true;¦Mark it only after confirmation.
                await db.SaveChangesAsync(stop);¦Save the mark. A crash just before this line sends the event twice, and the inbox absorbs that.
            }¦Finish the round's work.
            catch (Exception ex) when (!stop.IsCancellationRequested)¦Leave the event in the outbox after a failure.
            {¦Open the failure path.
                log.LogWarning("Event delayed: {Kind}", ex.GetType().Name);¦Log the error type, not customer data.
                await Task.Delay(3000, stop);¦Wait before trying again.
            }¦Finish the failure path.
        }¦Finish one round.
    }¦Finish the loop.
}¦Close the relay.
public sealed class Inbox<TDb>(IServiceScopeFactory scopes, IBus bus, IHandler<TDb> handler, ILogger<Inbox<TDb>> log) : BackgroundService where TDb : DbContext¦Receive events for this service.
{¦Open the inbox block.
    protected override async Task ExecuteAsync(CancellationToken stop)¦Stay connected until the service stops.
    {¦Open the loop block.
        while (!stop.IsCancellationRequested)¦Reconnect after every lost connection.
        {¦Open one connection.
            try { await bus.Consume(handler.Service, handler.Types, m => Once(m, stop), stop); }¦Pass each message to the once-only step below.
            catch (Exception ex) when (!stop.IsCancellationRequested)¦Keep the web endpoints running during a broker outage.
            {¦Open the failure path.
                log.LogWarning("Events paused: {Kind}", ex.GetType().Name);¦Report why receiving stopped.
                await Task.Delay(3000, stop);¦Wait before reconnecting.
            }¦Finish the failure path.
        }¦Finish one connection.
    }¦Finish the loop.
    private async Task Once(Envelope message, CancellationToken ct)¦Make a repeated message harmless.
    {¦Open the once-only step.
        using var scope = scopes.CreateScope();¦Use a fresh context for each message.
        var db = scope.ServiceProvider.GetRequiredService<TDb>();¦Open this service's own database.
        await using var tx = await db.Database.BeginTransactionAsync(ct);¦Join the marker, the change and any new events.
        if (await db.Set<Handled>().AnyAsync(h => h.EventId == message.Id, ct)) return;¦Skip a message that was already handled.
        db.Add(new Handled { EventId = message.Id });¦Remember it as handled.
        await handler.Handle(message, db, ct);¦Let the service react.
        await db.SaveChangesAsync(ct);¦Save the marker and the reaction.
        await tx.CommitAsync(ct);¦Make them permanent together. Any failure undoes both, so a retry starts clean.
    }¦Finish the once-only step.
}¦Close the inbox.
public static class WorkerSetup¦Register both workers with one call.
{¦Open the setup block.
    public static void AddWorkers<TDb, THandler>(this IServiceCollection services) where TDb : DbContext where THandler : class, IHandler<TDb>¦Choose the database and the handler for a service.
    {¦Open the registration.
        services.AddSingleton<IHandler<TDb>, THandler>();¦Provide the service's reactions.
        services.AddHostedService<Relay<TDb>>();¦Start publishing with the service.
        services.AddHostedService<Inbox<TDb>>();¦Start receiving with the service.
    }¦Finish the registration.
}¦Close the setup.`,
'Run dotnet build services/Defaults. Explain why the marker and the change must share a transaction.','Run only one copy of each service in this lab. Several relays would need row locking.');

  lesson('React to orders in Catalog',api+'/StockEvents.cs','Catalog reuses the reservation rules from sprint 4. Only the way they are called changes.',
`using System.Text.Json;¦Read the event data.
using ${ns};¦Use Catalog's context.
using Defaults;¦Use the handler contract.
public sealed record OrderPlaced(Guid OrderId, int ProductId, int Quantity);¦Declare only the fields Catalog needs. Each service keeps its own copy of the contract.
public sealed class StockEvents : IHandler<CatalogDb>¦Handle order events.
{¦Open the handler.
    public string Service => "catalog";¦Name Catalog's queue or consumer group.
    public string[] Types => ["order.placed", "order.closed"];¦Subscribe to new and closed orders.
    public async Task Handle(Envelope message, CatalogDb db, CancellationToken ct)¦Run inside the worker's transaction.
    {¦Open the reaction.
        var order = JsonSerializer.Deserialize<OrderPlaced>(message.Body)!;¦Read the event. Unknown fields are ignored, so publishers can add more.
        if (message.Type == "order.closed") { await Reservations.Release(db, order.OrderId, ct); return; }¦Return stock after a cancellation or refund.
        var item = await Reservations.Reserve(db, order.OrderId, order.ProductId, order.Quantity, ct);¦Try to hold the units.
        db.Emit(item is null ? "stock.rejected" : "stock.reserved", order.OrderId, new { order.OrderId, Item = item });¦Announce the result in the same transaction. Insufficient stock is a normal answer, not an error.
    }¦Finish the reaction.
}¦Close the handler.`,
'Explain why insufficient stock must not throw.','Throwing would retry five times and then set the message aside.');
  lesson('Add the event tables to Catalog',db,'Catalog gets its own outbox and inbox.',
`        global::Defaults.Events.AddEvents(model);¦Map the two shared table shapes into this database.`,
'Build after the next tickets.','Insert inside OnModelCreating.','var product = model.Entity<Product>();');
  lesson('Start the workers in Catalog',api+'/Program.cs','Register the broker and both workers.',
`builder.AddBus();¦Connect to the broker selected by the environment.
builder.Services.AddWorkers<CatalogDb, StockEvents>();¦Publish and receive for Catalog.`,
'Both lines come before Build.','Keep the existing registrations.','var app = builder.Build();');
  lesson('Remove the synchronous route','','Nothing calls Catalog directly any more. Delete the old path so there is only one way to reserve stock.',
`Remove-Item services/Catalog/StockRoutes.cs, services/Orders/Stock.cs, services/Defaults/ServiceKey.cs¦Remove the internal HTTP contract from both sides. Git still has it.
(Get-Content services/Catalog/Program.cs) -notmatch '^app\\.MapStock' | Set-Content services/Catalog/Program.cs¦Remove the route registration.
(Get-Content env.ps1) -notmatch 'ServiceKey' | Set-Content env.ps1¦Remove the shared key, which no longer protects anything.`,
'Search the services folder for ServiceKey and MapStock. Expect no matches.','Check git diff if a file lost more than one line.');
  migration('StockEvents',api);

  lesson('Start orders as placed','services/Orders/Purchase.cs','Orders no longer knows the answer immediately, so the first state must say so.',
`    public string State { get; set; } = "Placed";¦Wait for Catalog. The order becomes Pending when stock is held, or Rejected when it is not.`,
'Read the state table in Purchases.cs. No action is allowed from Placed.','Change only this property.',undefined,'public string State');
  lesson('Add the event tables to Orders','services/Orders/OrdersDb.cs','Orders gets its own outbox and inbox.',
`        Defaults.Events.AddEvents(model);¦Map the two shared table shapes into this database.`,
'Build after the next tickets.','Insert inside OnModelCreating.','var purchase = model.Entity<Purchase>();');
  lesson('React to stock in Orders','services/Orders/OrderEvents.cs','Finish the conversation. Orders learns what Catalog decided.',
`using System.Text.Json;¦Read the event data.
using Defaults;¦Use the handler contract.
using Microsoft.EntityFrameworkCore;¦Update the order in the database.
public sealed record StockDecision(Guid OrderId, string? Item);¦Declare the fields Orders needs.
public sealed class OrderEvents : IHandler<OrdersDb>¦Handle stock events.
{¦Open the handler.
    public string Service => "orders";¦Name the Orders queue or consumer group.
    public string[] Types => ["stock.reserved", "stock.rejected"];¦Subscribe to both answers.
    public Task Handle(Envelope message, OrdersDb db, CancellationToken ct)¦Run inside the worker's transaction.
    {¦Open the reaction.
        var decision = JsonSerializer.Deserialize<StockDecision>(message.Body)!;¦Read Catalog's answer.
        var state = message.Type == "stock.reserved" ? "Pending" : "Rejected";¦Translate it into an order state.
        return db.Set<Purchase>().Where(p => p.Id == decision.OrderId && p.State == "Placed")¦Change only an order that is still waiting.
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.State, state).SetProperty(p => p.Item, p => decision.Item ?? p.Item), ct);¦Save the state and the product name that Catalog confirmed.
    }¦Finish the reaction.
}¦Close the handler.`,
'Draw the full path of an order: placed, reserved, pending.','Match the event type names exactly. A spelling mistake leaves orders in Placed.');

  lesson('Replace the order endpoints','services/Orders/Purchases.cs','Replace the whole file. Checkout and every state change now commit in one local transaction, and the events carry the news. Compare this with your list of crash points from sprint 4.',
`using System.Security.Claims;¦Read the account ID from the token.
using Defaults;¦Record events in the outbox.
using Microsoft.EntityFrameworkCore;¦Query and save orders.
public static class Purchases¦Group the order endpoints.
{¦Open the endpoints.
    static string Owner(ClaimsPrincipal user) => user.FindFirstValue("sub")!;¦Use the subject claim from the validated token.
    public static void MapPurchases(this WebApplication app)¦Register the order routes.
    {¦Open the mapping.
        var group = app.MapGroup("/api/orders").RequireAuthorization();¦Require a signed-in user for every order route.
        group.MapGet("", async (OrdersDb db, ClaimsPrincipal user) =>¦List order history.
        {¦Open the list handler.
            var rows = db.Set<Purchase>().AsNoTracking();¦Read without change tracking.
            if (!user.IsInRole("Manager")) rows = rows.Where(p => p.Owner == Owner(user));¦Show other customers' orders only to managers.
            return await rows.OrderByDescending(p => p.Created).Take(100).Select(p => new { p.Id, p.Item, p.Quantity, p.State, p.Cents }).ToListAsync();¦Limit the list and leave out account IDs.
        });¦Finish the list handler.
        group.MapGet("/{id:guid}", async (Guid id, OrderStatus status, ClaimsPrincipal user, CancellationToken ct) =>¦Answer frequent status checks for one order.
            await status.Find(id, ct) is { } found && (user.IsInRole("Manager") || found.Owner == Owner(user)) ? Results.Ok(new { found.State }) : Results.NotFound());¦Check ownership on cached data too, and hide other customers' orders.
        group.MapPost("", async (Basket basket, OrdersDb db, Delivery delivery, ClaimsPrincipal user, CancellationToken ct) =>¦Accept one product line. Catalog is no longer called here.
        {¦Open the checkout.
            if (basket.Quantity is < 1 or > 50) return Results.BadRequest();¦Limit the order size.
            if (await delivery.Quote(basket.Quantity, ct) is not int shipping || shipping is < 0 or > 10000) return Results.StatusCode(503);¦Get the price first, as before.
            var order = new Purchase { Owner = Owner(user), ProductId = basket.ProductId, Item = "Product " + basket.ProductId, Quantity = basket.Quantity, Cents = 1000 * basket.Quantity + shipping };¦Use a placeholder name until Catalog confirms the product.
            db.Add(order);¦Stage the new order row.
            db.Emit("order.placed", order.Id, new { OrderId = order.Id, order.ProductId, order.Quantity });¦Stage the event beside it. Send no customer data.
            await db.SaveChangesAsync(ct);¦Commit both or neither. The crash gap from sprint 4 is gone.
            return Results.Accepted("/api/orders/" + order.Id, new { order.Id, order.Cents });¦Answer 202: accepted, but not decided yet.
        });¦Finish the checkout.
        group.MapPost("/{id:guid}/{action}", async (Guid id, string action, OrdersDb db, OrderStatus status, ClaimsPrincipal user) =>¦Change the state of one order.
        {¦Open the transition.
            var order = await db.Set<Purchase>().FindAsync(id);¦Load a tracked row for the concurrency check.
            var manager = user.IsInRole("Manager");¦Read the role from the token.
            if (order is null || (!manager && order.Owner != Owner(user))) return Results.NotFound();¦Hide other customers' orders.
            var mine = order.Owner == Owner(user);¦Separate buyer actions from warehouse actions.
            var next = (order.State, action) switch¦Allow only moves that are valid from the stored state.
            {¦Open the transition table.
                ("Pending", "pay") when mine => "Paid",¦Simulate payment once stock is held.
                ("Pending", "cancel") when mine => "Cancelled",¦Let the buyer cancel before paying.
                ("Paid", "ship") when manager => "Shipped",¦Let the warehouse send a paid order.
                ("Shipped", "return") when mine => "Returned",¦Let the buyer start a return.
                ("Returned", "refund") when manager => "Refunded",¦Let the warehouse confirm the return.
                _ => null¦Reject everything else, including actions on Placed and Rejected orders.
            };¦Finish the table.
            if (next is null) return Results.Conflict();¦Change nothing for a rejected move.
            order.State = next;¦Set the new state.
            if (next is "Cancelled" or "Refunded") db.Emit("order.closed", id, new { OrderId = id });¦Ask Catalog to restock. The request now survives a crash or an outage.
            try { await db.SaveChangesAsync(); }¦Commit the state and the event together.
            catch (DbUpdateConcurrencyException) { return Results.Conflict(); }¦Another request won, so neither change is saved.
            await status.Forget(id);¦Drop the cached state after the change.
            return Results.NoContent();¦Tell the client to refresh.
        });¦Finish the transition.
    }¦Finish the mapping.
}¦Close the endpoints.`,
'Go through your sprint 4 list of crash points. Each one should now be covered by the outbox or the inbox.','Emit must come before SaveChangesAsync. Otherwise the event is never stored.');

  lesson('Cache settled order states','services/Orders/OrderStatus.cs','A status page is read far more often than an order changes. Read Redis first and fall back to the database. The cache is a copy that may disappear at any time, so nothing may depend on it.',
`using System.Text.Json;¦Store a small record as JSON.
using Microsoft.EntityFrameworkCore;¦Read from the database when the cache has no answer.
using StackExchange.Redis;¦Use the Redis client.
public sealed record StatusView(string Owner, string State);¦Cache the owner too, so permission checks still work.
public sealed class OrderStatus(OrdersDb db, IConnectionMultiplexer redis)¦Combine the cache and the database.
{¦Open the lookup.
    public async Task<StatusView?> Find(Guid id, CancellationToken ct)¦Return the current state or null.
    {¦Open the read block.
        try¦Treat Redis as optional.
        {¦Open the cache read.
            var saved = await redis.GetDatabase().StringGetAsync("order:" + id);¦Ask Redis first.
            if (saved.HasValue) return JsonSerializer.Deserialize<StatusView>(saved.ToString());¦Skip the database on a hit.
        }¦Finish the cache read.
        catch (Exception ex) when (ex is RedisException or TimeoutException) { }¦Continue with the database when Redis is down or too slow. A Redis timeout is not a RedisException, so name both.
        var view = await db.Set<Purchase>().Where(p => p.Id == id).Select(p => new StatusView(p.Owner, p.State)).SingleOrDefaultAsync(ct);¦Read the authoritative state.
        if (view is { State: not "Placed" })¦Never cache an undecided order, because its state is about to change.
            try { await redis.GetDatabase().StringSetAsync("order:" + id, JsonSerializer.Serialize(view), TimeSpan.FromSeconds(30)); }¦Keep the copy for 30 seconds, which limits how stale it can get.
            catch (Exception ex) when (ex is RedisException or TimeoutException) { }¦Ignore a failed cache write.
        return view;¦Return the database result.
    }¦Finish the read.
    public async Task Forget(Guid id)¦Remove a copy after a state change.
    {¦Open the removal.
        try { await redis.GetDatabase().KeyDeleteAsync("order:" + id); }¦Force the next read to use the database.
        catch (Exception ex) when (ex is RedisException or TimeoutException) { }¦The 30-second limit covers this case.
    }¦Finish the removal.
}¦Close the lookup.`,
'Explain what a user sees if Redis stops, and what they see if it holds an old value.','Never store the only copy of anything in this cache.');

  lesson('Compose the event-driven host','services/Orders/Program.cs','Replace the file. The Catalog client is gone. The broker, workers and cache are new.',
`using Defaults;¦Use security and messaging plumbing.
using Microsoft.EntityFrameworkCore;¦Enable the database provider.
using StackExchange.Redis;¦Connect to the cache.
var builder = WebApplication.CreateBuilder(args);¦Load configuration.
var connection = builder.Configuration.GetConnectionString("Orders")¦Read the Orders connection string.
    ?? throw new InvalidOperationException("Load env.ps1 before starting Orders.");¦Stop early if it is missing.
builder.Services.AddDbContext<OrdersDb>(o => o.${provider.use}(connection));¦Connect to the Orders database only.
builder.Services.AddHttpClient<Delivery>(c =>¦Keep pricing as a direct call, because the buyer needs the total now.
{¦Open the client settings.
    c.BaseAddress = new Uri(builder.Configuration["DeliveryUrl"] ?? "http://127.0.0.1:5091");¦Allow another address during rollouts.
    c.Timeout = TimeSpan.FromSeconds(2);¦Give up quickly.
});¦Finish the client.
builder.Services.AddSingleton<IConnectionMultiplexer>(_ => ConnectionMultiplexer.Connect((builder.Configuration["RedisHost"] ?? "127.0.0.1") + ":6379,abortConnect=false,connectTimeout=500,asyncTimeout=500"));¦Share one connection, start even without Redis, and never wait long for it.
builder.Services.AddScoped<OrderStatus>();¦Create one status lookup per request.
builder.AddBus();¦Connect to the selected broker.
builder.Services.AddWorkers<OrdersDb, OrderEvents>();¦Publish and receive for Orders.
builder.AddDefaults("Orders");¦Validate tokens like every other service.
var app = builder.Build();¦Finish registration.
app.UseDefaults<OrdersDb>();¦Add security and health probes.
app.MapPurchases();¦Expose the order routes.
app.Run();¦Listen on the address given at launch.`,
'Run dotnet build services/Orders. Expect zero errors.','If Stock is reported missing, an old reference to the deleted client remains.');
  migration('OrderEvents','services/Orders');

  lesson('Wait for the decision in Angular','frontend/src/orders.ts','Replace the line that loads orders. The screen refreshes itself while an order is undecided.',
`    this.session.http.get<Order[]>('/api/orders').subscribe(o => {¦Load the orders this account may see.
      this.rows.set(o);¦Show the latest states.
      clearTimeout(this.timer);¦Keep at most one refresh scheduled.
      if (o.some(x => x.state === 'Placed')) this.timer = setTimeout(() => this.load(), 1000);¦Check again in a second while any order is waiting. Stop when all are decided.
    });¦Finish the request.`,
'Placed orders show no buttons, because actions returns an empty list for them.','Replace only the orders request, not the products request.',undefined,"this.session.http.get<Order[]>('/api/orders')");
  lesson('Stop refreshing after leaving','frontend/src/orders.ts','Replace the constructor.',
`  timer?: ReturnType<typeof setTimeout>;¦Remember the scheduled refresh.
  constructor() { this.load(); inject(DestroyRef).onDestroy(() => clearTimeout(this.timer)); }¦Load once and cancel the refresh when the page closes.`,
'Leave the page while an order is Placed and check that requests stop in the browser network tab.','Keep the property above the constructor.',undefined,'constructor() { this.load(); }');
  lesson('Import the cleanup hook','frontend/src/orders.ts','Add one import above the component imports.',
`import { DestroyRef } from '@angular/core';¦Import the hook that runs when the component is removed.`,
'Run npm.cmd run build --prefix frontend. Expect no errors.','A second import from the same package is allowed.',"import { Session }");

  lesson('Rehearse late, lost and repeated messages','','Use A for the services, B for Angular and C for these commands. Set $env:Broker in C to the value saved in env.ps1.',
`./start.ps1 -Except Catalog¦Run this in A. Reserve an item in the browser. It is accepted and stays Placed, because Catalog is down.
./start.ps1¦Stop A with Ctrl+C and start everything. The waiting order becomes Pending without a new click.
$broker = if ($env:Broker -eq 'Kafka') { 'of-kafka' } else { 'of-rabbit' }¦Pick the container for your broker.
docker stop $broker¦Simulate a broker outage. Reserve another item and confirm that it is accepted and stays Placed.
docker start $broker¦Restore the broker. The order is decided within a few seconds, because the event waited in the outbox.
docker stop of-cache¦Stop Redis. Open an order status with GET /api/orders/ plus the order ID and confirm that it still answers.
docker start of-cache¦Restore the cache.
git add env.ps1 start.ps1 services frontend/src¦Stage the event-driven version. Review the deletions too.
git commit -m "feat: reserve stock through outbox and inbox events"¦Save the working checkpoint.`,
'Reserve more units than are in stock and confirm the order becomes Rejected with stock unchanged.','If an order stays Placed, look for Event delayed or Events paused in A, and check the broker name in env.ps1.');
  return tickets;
}
