import type { Course } from './course';
export function events({api,db,ns,lesson,migration,tickets}: Course) {
  lesson('Choose a transport','', 'Stop A. Use Docker Desktop with Linux containers. Start Redis and one broker. Set Broker in terminal A to Rabbit or Kafka. You can switch transports on restart. Both client libraries are installed so the same code builds for either choice.',
`docker run -d --name of-cache -p 127.0.0.1:6379:6379 redis:7-alpine¦Keep an ephemeral read model outside the transactional database.
if ((Read-Host 'Rabbit or Kafka') -eq 'Kafka') { $env:Broker = 'Kafka' } else { $env:Broker = 'Rabbit' }¦Select a log with consumer offsets or a queue with acknowledgements for this terminal.
if ($env:Broker -eq 'Kafka') { docker run -d --name of-kafka -p 127.0.0.1:9092:9092 apache/kafka:3.9.1 } else { docker run -d --name of-rabbit -p 127.0.0.1:5672:5672 rabbitmq:4-alpine }¦Start only the selected local development broker. Do not expose these defaults on a network.
dotnet add ${api} package RabbitMQ.Client --version 7.1.2¦Use asynchronous AMQP publishing with broker confirmations.
dotnet add ${api} package Confluent.Kafka --version 2.8.0¦Use a keyed producer for records in an ordered partition.
dotnet add ${api} package StackExchange.Redis --version 2.8.31¦Use a shared multiplexer to write the latest event snapshot.`,
'Run docker exec of-cache redis-cli PING and expect PONG. Confirm the chosen broker is running with docker ps.','Use docker start for previously created containers. If a port is busy, change the matching client configuration too.');
  lesson('Persist an event envelope',api+'/Dispatch.cs','Create an outbox. A committed purchase must remain publishable after an outage. No account or credential belongs in this message.',
`public sealed class Dispatch¦Store one immutable event per order transition with delivery metadata.
{¦Begin the outbox entity.
    public long Id { get; set; }¦Use the generated row key to order pending work in a single dispatcher.
    public Guid OrderId { get; set; }¦Use the order ID for routing related records together.
    public required string State { get; set; }¦Capture the exact state at commit time rather than querying a later state.
    public bool Sent { get; set; }¦Default to false until both publishing and projection succeed.
    public static Dispatch For(Purchase p) => new() { OrderId = p.Id, State = p.State };¦Copy only the approved event fields from the tracked order.
}¦Finish the persistence model.`,
'Confirm the payload does not contain Owner or a customer name.','The Dispatch type belongs in the host, beside Purchase.');
  lesson('Index pending work',db,'Register the outbox in the current EF model.',
`        model.Entity<Dispatch>().HasIndex(e => new { e.Sent, e.Id });¦Support the worker query for the oldest unconfirmed row.`,
'Check that all previous mappings remain.','Insert inside OnModelCreating.','var product = model.Entity<Product>();');
  migration('OrderOutbox');
  lesson('Record the reservation',api+'/Purchases.cs','Use the same transaction as the purchase insert.',
`            db.Add(Dispatch.For(order));¦Stage the Pending event before saving so an order cannot commit without its event.`,
'Check the line precedes db.Add(order) and both are before SaveChangesAsync.','The order already has a client-independent GUID.','db.Add(order);');
  lesson('Record state changes',api+'/Purchases.cs','Capture the new state after validating the transition and before the concurrency-protected save.',
`            db.Add(Dispatch.For(order));¦Insert the event alongside the state change. A failed concurrency check rolls both back.`,
'Locate order.State = next above the insertion.','Keep the existing try and catch around the save.','try { await db.SaveChangesAsync(); }');
  lesson('Publish with acknowledgements',api+'/Relay.cs','Build a single-instance outbox relay. The short-lived producer connections make each attempt independent for this small lab. Reuse long-lived producers for throughput. Publication can repeat if the host stops before saving Sent.',
`using System.Text;¦Encode JSON as UTF-8 for the queue.
using System.Text.Json;¦Create a transport-neutral event body.
using Microsoft.EntityFrameworkCore;¦Use the asynchronous oldest-pending query.
using RabbitMQ.Client;¦Use the AMQP connection and channel APIs.
using Confluent.Kafka;¦Use the Kafka producer and record types.
using StackExchange.Redis;¦Connect to the cache using a shared multiplexer.
using ${ns};¦Find the catalog context for this architecture.
public sealed class Relay(IServiceScopeFactory scopes, IConfiguration config, ILogger<Relay> log) : BackgroundService¦Run the dispatcher outside requests and resolve scoped persistence per attempt.
{¦Open the background worker.
    protected override async Task ExecuteAsync(CancellationToken stop)¦Honor graceful host shutdown while polling.
    {¦Start the worker.
        var mode = config["Broker"];¦Read the transport selection once per process.
        if (mode is not ("Rabbit" or "Kafka")) return;¦Leave events durable and pending when the integrations are intentionally offline.
        using var redis = await ConnectionMultiplexer.ConnectAsync("127.0.0.1:6379,abortConnect=false");¦Share a reconnecting Redis client until shutdown.
        while (!stop.IsCancellationRequested)¦Keep processing until the host requests a stop.
        {¦Begin one poll iteration.
            try¦Contain temporary dependency outages inside this attempt.
            {¦Open the scoped work.
                using var scope = scopes.CreateScope();¦Never hold a scoped DbContext for the full lifetime of a singleton worker.
                var db = scope.ServiceProvider.GetRequiredService<CatalogDb>();¦Resolve a fresh context after each success or failure.
                var row = await db.Set<Dispatch>().Where(e => !e.Sent).OrderBy(e => e.Id).FirstOrDefaultAsync(stop);¦Read one pending record in stable order.
                if (row is null) { await Task.Delay(1000, stop); continue; }¦Sleep on an empty outbox to avoid a busy loop.
                var json = JsonSerializer.Serialize(new { version = 1, row.Id, row.OrderId, row.State });¦Include a schema version and stable event ID for deduplication.
                if (mode == "Kafka")¦Choose the partitioned log transport.
                {¦Open the Kafka publishing path.
                    using var producer = new ProducerBuilder<string,string>(new ProducerConfig { BootstrapServers = "localhost:9092", EnableIdempotence = true, MessageTimeoutMs = 5000 }).Build();¦Enable producer retry deduplication within a session and bound delivery time.
                    await producer.ProduceAsync("orders", new Message<string,string> { Key = row.OrderId.ToString(), Value = json }, stop);¦Wait for broker acknowledgement and partition by order.
                }¦Finish the Kafka path.
                else¦Use the durable work queue when Rabbit was selected.
                {¦Open the AMQP publishing path.
                    var factory = new ConnectionFactory { HostName = "127.0.0.1" };¦Use the isolated loopback lab broker.
                    await using var connection = await factory.CreateConnectionAsync(stop);¦Open a cancellable connection to the local broker.
                    await using var channel = await connection.CreateChannelAsync(new CreateChannelOptions(true, true), stop);¦Enable publisher confirms and track individual acknowledgements.
                    await channel.QueueDeclareAsync("orders", true, false, false, cancellationToken: stop);¦Declare a durable shared queue that outlives this connection.
                    await channel.BasicPublishAsync("", "orders", true, new BasicProperties { Persistent = true }, Encoding.UTF8.GetBytes(json), stop);¦Publish a persistent message through the default exchange and require a matching queue.
                }¦End the RabbitMQ branch.
                await redis.GetDatabase().StringSetAsync("order:" + row.OrderId, json, TimeSpan.FromMinutes(5));¦Cache the latest delivered state with a bounded lifetime. Replaying the same event overwrites the same key.
                row.Sent = true;¦Mark success only after the broker and cache calls return.
                await db.SaveChangesAsync(stop);¦Persist the checkpoint. A crash before this save may cause duplicate delivery.
            }¦End this publication attempt.
            catch (Exception ex) when (!stop.IsCancellationRequested)¦Keep a failed event pending when a dependency is down.
            {¦Begin the retry path.
                log.LogWarning("Delayed order event due to {Kind}", ex.GetType().Name);¦Report a sanitized error category without logging payloads or credentials.
                await Task.Delay(5000, stop);¦Back off instead of hammering a failed service.
            }¦End failure handling.
        }¦End the polling loop.
    }¦Finish the hosted service method.
}¦Close the relay.`,
'Build the host. Identify the crash window between publication and SaveChanges. The lab has one dispatcher. A production fleet needs leases, poison-event isolation and consumer deduplication.','Check package versions and imports. Confirm the broker is ready before testing.');
  lesson('Activate the dispatcher',api+'/Program.cs','Keep the checkout endpoint independent of broker availability.',
`builder.Services.AddHostedService<Relay>();¦Start the relay with the API and propagate shutdown to its cancellation token.`,
'Restart A with Broker set. Create a new order in the browser and note the id in the orders response.','If no events arrive, check the Broker variable in the actual host terminal.','var app = builder.Build();');
  lesson('Rehearse a broker outage','','Run in a separate PowerShell terminal with the same broker choice. Use only these isolated lab containers.',
`$broker = if ((Read-Host 'Rabbit or Kafka') -eq 'Kafka') { 'of-kafka' } else { 'of-rabbit' }¦Target the same broker that terminal A is using.
docker stop $broker¦Simulate downtime. Reserve an item in Angular while the broker is stopped and confirm the order is saved.
docker start $broker¦Restore delivery. Wait for the relay to retry before inspecting the result.
if ($broker -eq 'of-kafka') { docker exec of-kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic orders --from-beginning --max-messages 1 } else { docker exec of-rabbit rabbitmqctl list_queues name messages }¦Read one log record or confirm a queued message without deleting the queue.
$id = Read-Host 'Order GUID from the latest response'¦Select a recent order for the cache check.
docker exec of-cache redis-cli GET "order:$id"¦Inspect the projected state. Compare its event key to the committed outbox entry before the five-minute expiry.`,
'Explain why consumers must deduplicate on event Id. Stop and restart the API and verify confirmed rows are not normally sent again. Commit the relay.','Check the recording time and cache expiry. Restarting the broker may take several seconds.');
  return tickets;
}
