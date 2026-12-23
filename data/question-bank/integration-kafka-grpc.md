# TOPIC --- Apache Kafka with .NET
**topic_id:** `kafka-net`
**priority:** `Strong`

## kafka-net-001 --- How do you write a reliable Kafka consumer in .NET, and when do you commit offsets?

**question_id:** `kafka-net-001`\
**topic_id:** `kafka-net`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you write a reliable Kafka consumer in .NET, and when do you commit offsets?

**Answer**

An offset commit means "this group has finished everything *before* this position". The moment of the commit decides what happens after a crash:

| Commit | After a crash | Name |
|---|---|---|
| Before processing | The message is lost | At most once |
| **After processing** | The message is processed again | **At least once** |

At least once with an **idempotent** handler is the normal choice.

The default `EnableAutoCommit = true` stores the offset when the message is *handed to your code*, and commits stored offsets in the background. If your handler then fails, the message can already be committed. A robust and efficient middle way is to keep the background commit, but to store the offset yourself *after* the work.

**Real-world example** — a hosted consumer with manual offset storage.

```csharp
using Confluent.Kafka;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

Console.WriteLine(typeof(OrderConsumer).Name);

class OrderConsumer(IOrderHandler handler, ILogger<OrderConsumer> logger) : BackgroundService
{
    // Consume() blocks, so give it a thread of its own and do not hold up host start-up
    protected override Task ExecuteAsync(CancellationToken stop) => Task.Run(() => RunAsync(stop), stop);

    private async Task RunAsync(CancellationToken stop)
    {
        var config = new ConsumerConfig
        {
            BootstrapServers = "kafka:9092",
            GroupId = "billing",
            AutoOffsetReset = AutoOffsetReset.Earliest,   // only used when the group has no offset yet
            EnableAutoOffsetStore = false,                // we decide when a message counts as done
        };
        using var consumer = new ConsumerBuilder<string, string>(config).Build();
        consumer.Subscribe("orders");
        try
        {
            while (!stop.IsCancellationRequested)
            {
                var message = consumer.Consume(stop);
                await handler.HandleAsync(message.Message.Key, message.Message.Value, stop);   // idempotent
                consumer.StoreOffset(message);            // committed in the background, 5 s by default
            }
        }
        catch (OperationCanceledException) { logger.LogInformation("Stopping"); }
        finally { consumer.Close(); }                     // commits stored offsets and leaves the group at once
    }
}

interface IOrderHandler { Task HandleAsync(string key, string payload, CancellationToken ct); }
```

**Details interviewers ask about:**

- `Close()` matters. Without it the group waits for the session timeout before another consumer takes over the partitions.
- If the handler takes longer than `max.poll.interval.ms` (5 minutes by default), the consumer is removed from the group and the message is delivered to someone else.
- An exception in the handler ends this loop. Decide on purpose: retry with a delay, or send the message to a **dead-letter topic** and continue. Kafka has no built-in dead-letter queue.
- Never skip a failed message and store the *next* offset without recording the failure. That silently loses the message, because the commit covers everything before it.

**Official documentation**

- [Apache Kafka documentation](https://kafka.apache.org/documentation/)
- [Background tasks with hosted services](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/host/hosted-services)

**Keywords:** `Kafka consumer, offset commit, at least once, StoreOffset, consumer group, dead-letter topic`

**Follow-ups:**

- How do you make the handler idempotent with a relational database?
- How would you process messages in parallel and keep the order per key?
- What does AutoOffsetReset.Latest risk for a new group?

## kafka-net-002 --- What happens during a Kafka consumer group rebalance, and how do you reduce its impact?

**question_id:** `kafka-net-002`\
**topic_id:** `kafka-net`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual`

**Question**

What happens during a Kafka consumer group rebalance, and how do you reduce its impact?

**Answer**

Each partition is read by exactly one consumer *in a group*. When members or partitions change, Kafka distributes the partitions again. This is a **rebalance**. It happens on deployment, scaling, a crash, a consumer that is too slow to poll, or added partitions.

With the classic *eager* protocol, **all** consumers give up all partitions and stop until the new assignment is ready. A rolling deployment of ten instances can cause up to twenty such pauses.

**Ways to reduce the impact:**

1. **Cooperative rebalancing** (`CooperativeSticky`). Only partitions that change owner stop. The others continue.
2. **Static membership** (`group.instance.id`). An instance that restarts within the session timeout gets its partitions back without any rebalance. This fits a StatefulSet, where names are stable.
3. **Shut down cleanly** with `Close()`.
4. **Do not exceed the poll interval.** Move slow work out of the poll loop, or raise the limit deliberately.

**Real-world example** — the configuration, plus a handler that saves progress before partitions move.

```csharp
using Confluent.Kafka;

var config = new ConsumerConfig
{
    BootstrapServers = "kafka:9092",
    GroupId = "billing",
    GroupInstanceId = Environment.GetEnvironmentVariable("POD_NAME"),   // static membership
    PartitionAssignmentStrategy = PartitionAssignmentStrategy.CooperativeSticky,
    SessionTimeoutMs = 45_000,
    EnableAutoOffsetStore = false,
};

using var consumer = new ConsumerBuilder<string, string>(config)
    .SetPartitionsRevokedHandler((c, partitions) =>
    {
        // Still the owner here: finish or abandon buffered work, then commit what is done
        try { c.Commit(); }
        catch (KafkaException e) when (e.Error.Code == ErrorCode.Local_NoOffset) { }
    })
    .SetPartitionsLostHandler((c, partitions) =>
    {
        // Ownership is already gone: do NOT commit, drop local state for these partitions
    })
    .Build();
```

**Scaling limit.** A topic with 12 partitions can keep at most 12 consumers of a group busy. A thirteenth is idle. Plan partitions for the expected peak, because adding some later changes `hash(key) % partitions`, and the order per key is broken at that moment.

Newer Kafka versions move the assignment to the broker (KIP-848, `group.protocol=consumer`), which makes rebalances incremental by design. Check that both your broker and your client support it.

**Official documentation**

- [Kafka consumer configuration](https://kafka.apache.org/documentation/#consumerconfigs)

**Keywords:** `rebalance, consumer group, cooperative sticky, static membership, partitions, session timeout`

**Follow-ups:**

- Why can two consumers briefly process the same message during a rebalance?
- How would you see that rebalances are the reason for lag?
- How do you scale beyond the number of partitions?

## kafka-net-003 --- What does exactly-once mean in Kafka, and does it cover your database?

**question_id:** `kafka-net-003`\
**topic_id:** `kafka-net`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual`

**Question**

What does exactly-once mean in Kafka, and does it cover your database?

**Answer**

Kafka's exactly-once semantics cover **read from Kafka, process, write to Kafka**. They combine two features:

- **Idempotent producer** (`enable.idempotence=true`). The broker recognises repeated batches by producer id and sequence number, so a network retry does not create a duplicate.
- **Transactions.** Output messages and the consumer's input offsets are committed together. Consumers with `isolation.level=read_committed` never see output from an aborted transaction.

**It does not include external side effects.** A database update, an email or an HTTP call is not part of the Kafka transaction. For those you need your own solution.

**Real-world example** — consume into a relational database so that a repeated delivery changes nothing. The test table is SQLite in memory.

```csharp
using Microsoft.Data.Sqlite;

using var db = new SqliteConnection("Data Source=:memory:");
db.Open();
Run("CREATE TABLE Processed (Topic TEXT, Part INT, Off INT, PRIMARY KEY (Topic, Part, Off))");
Run("CREATE TABLE Balance (Account TEXT PRIMARY KEY, Amount INT)");
Run("INSERT INTO Balance VALUES ('A', 0)");

Console.WriteLine(Handle("payments", 3, 42, 100));
Console.WriteLine(Handle("payments", 3, 42, 100));      // Kafka delivers the same message again
Console.WriteLine($"balance {Scalar("SELECT Amount FROM Balance WHERE Account='A'")}");

string Handle(string topic, int partition, long offset, int amount)
{
    using var tx = db.BeginTransaction();
    // The marker and the business change commit together or not at all
    if (Run($"INSERT OR IGNORE INTO Processed VALUES ('{topic}', {partition}, {offset})", tx) == 0)
        return "duplicate, skipped";
    Run($"UPDATE Balance SET Amount = Amount + {amount} WHERE Account = 'A'", tx);
    tx.Commit();
    return "applied";
}

// Interpolated SQL only because this demo has constant values. Use parameters in real code
int Run(string sql, SqliteTransaction? tx = null)
{ using var c = db.CreateCommand(); c.CommandText = sql; c.Transaction = tx; return c.ExecuteNonQuery(); }
object? Scalar(string sql) { using var c = db.CreateCommand(); c.CommandText = sql; return c.ExecuteScalar(); }
// Output:
// applied
// duplicate, skipped
// balance 100
```

**Topic, partition and offset identify a *delivery position*.** They catch redelivery, but not a producer application that sends the same business event twice, because the copy has a new offset. Use an event id from the producer if that can happen.

**The other direction,** from database to Kafka, needs the **outbox** pattern: write the event into a table in the same transaction and publish it from there.

A good interview answer ends like this: "exactly-once *delivery* across systems is not possible, so I aim for at-least-once delivery with exactly-once *effect*".

**Official documentation**

- [Kafka message delivery semantics](https://kafka.apache.org/documentation/#semantics)
- [Transactional outbox pattern](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/transactional-outbox-cosmos)

**Keywords:** `exactly once, idempotent producer, transactions, read_committed, inbox table, outbox`

**Follow-ups:**

- How long must the Processed table keep its rows?
- Why does a crash between the database commit and the offset commit do no harm here?
- What does a transactional producer cost in latency?

## kafka-net-004 --- How do you change an event schema without breaking consumers?

**question_id:** `kafka-net-004`\
**topic_id:** `kafka-net`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

How do you change an event schema without breaking consumers?

**Answer**

Producers and consumers are deployed at different times, and a Kafka topic can hold events that are months old. New consumers must therefore read **old** events, and old consumers must survive **new** events.

| Compatibility | Allowed change | Deploy first |
|---|---|---|
| **Backward**: new reader, old data | Add an optional field, remove a field | Consumers |
| **Forward**: old reader, new data | Add a field, remove an optional field | Producers |
| **Full**: both | Add or remove **optional** fields only | Any order |

A **schema registry** checks these rules when a producer registers a new version, so an incompatible change fails in the build pipeline and not at 3 a.m. in a consumer.

**Never do:** rename a field, change its type or unit, reuse an old name with a new meaning, or turn an optional field into a required one.

**Real-world example** — one tolerant reader for old and new JSON events.

```csharp
using System.Text.Json;

string v1 = """{ "orderId": "o-1", "amount": 40 }""";
string v2 = """{ "orderId": "o-2", "amount": 55, "currency": "EUR", "channel": "app" }""";

foreach (var json in new[] { v1, v2 })
{
    var e = JsonSerializer.Deserialize<OrderPlaced>(json, JsonSerializerOptions.Web)!;
    Console.WriteLine($"{e.OrderId}: {e.Amount} {e.Currency}");
}

try { JsonSerializer.Deserialize<OrderPlaced>("""{ "amount": 10 }""", JsonSerializerOptions.Web); }
catch (JsonException) { Console.WriteLine("rejected: orderId is missing"); }

// New field: optional, with the value that was implied before it existed.
// Unknown fields such as "channel" are ignored.
record OrderPlaced
{
    public required string OrderId { get; init; }
    public required decimal Amount { get; init; }
    public string Currency { get; init; } = "USD";
}
// Output:
// o-1: 40 USD
// o-2: 55 EUR
// rejected: orderId is missing
```

**When a breaking change is unavoidable:** publish to a new topic (`orders.v2`) in parallel, move the consumers one by one, then switch the old topic off. Alternatively, put an *upcaster* in front of the handler that converts v1 to v2, so the business code knows only one version.

**Commands and events are different.** You usually know the receiver of a command and can coordinate with it. You often do not know who reads your events, so treat an event like a public API.

**Official documentation**

- [Kafka documentation](https://kafka.apache.org/documentation/)
- [Required properties in System.Text.Json](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/required-properties)

**Keywords:** `schema evolution, backward compatibility, schema registry, upcaster, Avro, tolerant reader`

**Follow-ups:**

- Why is a new enum value a breaking change for some consumers?
- How do Avro, Protobuf and JSON Schema differ here?
- How would you find out who still reads version 1?

## kafka-net-incident-01 --- Consumer lag grows although CPU usage is low

**question_id:** `kafka-net-incident-01`\
**topic_id:** `kafka-net`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario / Practical`

**Question**

Consumer lag grows although CPU usage is low

A topic has 12 partitions and the group has 12 consumers. Total lag grows by the hour, the consumers' CPU is at 8 %, and doubling them to 24 changes nothing. Explain the evidence and repair it.

```text
PARTITION  LAG      CONSUMER
0          120      billing-1
1          95       billing-2
2          1842310  billing-3
3          101      billing-4
...
```

**Answer**

**What happens.** The lag sits in **one** partition. Partition 2 receives far more messages than the others, because the producer uses a key with a skewed distribution, for example `tenantId` with one very large tenant. One partition is read by one consumer of the group, so the other 23 cannot help. Of the 24 consumers, 12 have no partition at all. Low CPU means that `billing-3` is waiting for I/O, one message after another.

Check it: count messages per key in a sample of partition 2, and measure how long the handler takes. With 20 ms per message, a sequential consumer handles 50 messages per second, whatever the CPU.

**Fix.** First ask what must stay ordered. Usually it is one *order*, not one tenant.

**Real-world example** — corrected fragment

```csharp
// 1. A key with more distinct values: ordering is kept where it matters
await producer.ProduceAsync("orders", new() { Key = order.Id, Value = payload });

// 2. Process one partition in parallel, but keep the order per key
var workers = Enumerable.Range(0, 16)
    .Select(_ => Channel.CreateBounded<ConsumeResult<string, string>>(100)).ToArray();
var slot = (int)(StableHash(message.Message.Key) % (uint)workers.Length);
await workers[slot].Writer.WriteAsync(message, ct);      // waits when a worker is behind

// 3. Store an offset only when it AND all earlier offsets of the partition are finished
```

**Regression check** — Send 10,000 test messages where one tenant owns 80 % of them. Assert that the largest partition has less than twice the average, and that the events of every single order arrive in sequence. Alert on **lag per partition**, or better on the *age* of the oldest unprocessed message. The sum hides the problem.

**Watch for.** After changing the key, old and new events of one order can be in different partitions. Let the old backlog finish first, or make the handler tolerate reordering with a version number.

**Official documentation**

- [Kafka operations: consumer lag](https://kafka.apache.org/documentation/#basic_ops_consumer_lag)
- [System.Threading.Channels](https://learn.microsoft.com/en-us/dotnet/core/extensions/channels)

**Keywords:** `consumer lag, hot partition, partition key, skew, ordering, parallel processing`

**Follow-ups:**

- What would you do if the order per tenant really is required?
- Why is the age of the oldest message a better alert than the number of messages?

# TOPIC --- gRPC in Practice
**topic_id:** `grpc-net`
**priority:** `Strong`

## grpc-net-001 --- How do you evolve a Protocol Buffers contract without breaking existing clients?

**question_id:** `grpc-net-001`\
**topic_id:** `grpc-net`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do you evolve a Protocol Buffers contract without breaking existing clients?

**Answer**

Protobuf does not send field names. It sends the **field number** and a wire type. The number is therefore the contract, and the name is only for people and for JSON mapping.

**Safe changes:** add a field with a new number, add an RPC, rename a field if nobody uses the JSON form, remove a field **if** its number is reserved.

**Breaking changes:** change a number, reuse an old number, change to an incompatible type, rename a service, method or package (they form the URL path), move a field into a `oneof`.

**Real-world example** — a removed field, and what the wire really contains.

```protobuf
message Claim {
  reserved 3;                       // was: string agent_name. Never use this number again
  reserved "agent_name";

  string id = 1;
  int64 amount_minor = 2;           // money as integer minor units, not double
  optional string note = 4;         // "optional" lets the reader see whether it was set
  ClaimStatus status = 5;
}

enum ClaimStatus {
  CLAIM_STATUS_UNSPECIFIED = 0;     // the first value must be 0 and should mean "not set"
  CLAIM_STATUS_OPEN = 1;
}
```

```csharp
using Google.Protobuf;

// Write field 1 = "c1" and field 2 = 150 as the generated code would
var buffer = new MemoryStream();
var output = new CodedOutputStream(buffer);
output.WriteTag(1, WireFormat.WireType.LengthDelimited); output.WriteString("c1");
output.WriteTag(2, WireFormat.WireType.Varint);          output.WriteInt64(150);
output.Flush();
Console.WriteLine(Convert.ToHexString(buffer.ToArray()));

// An old reader that knows only field 1 skips the unknown field 2
var input = new CodedInputStream(buffer.ToArray());
uint tag;
while ((tag = input.ReadTag()) != 0)
    if (WireFormat.GetTagFieldNumber(tag) == 1) Console.WriteLine($"id = {input.ReadString()}");
    else { Console.WriteLine($"skipping field {WireFormat.GetTagFieldNumber(tag)}"); input.SkipLastField(); }
// Output:
// 0A026331109601
// id = c1
// skipping field 2
```

Seven bytes, compared with 30 for the JSON `{"id":"c1","amount_minor":150}`.

**Default values are the main trap.** In proto3 a field that was not sent reads as `0`, `""` or `false`. "The client did not send an amount" and "the amount is 0" look the same unless the field is marked `optional`.

**Reusing a number is worse than an error.** Old data can decode *successfully* into the wrong field. `reserved` lets the compiler prevent this. Add a tool such as `buf breaking` to CI to compare every change with the main branch.

**Official documentation**

- [Protobuf messages in .NET](https://learn.microsoft.com/en-us/aspnet/core/grpc/protobuf)
- [Versioning gRPC services](https://learn.microsoft.com/en-us/aspnet/core/grpc/versioning)

**Keywords:** `protobuf, field number, reserved, wire format, optional, backward compatibility`

**Follow-ups:**

- What does an old client do with an unknown enum value?
- Why are field numbers 1 to 15 special?
- When do you create a package v2?

## grpc-net-002 --- How do deadlines, cancellation and retries work in gRPC?

**question_id:** `grpc-net-002`\
**topic_id:** `grpc-net`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do deadlines, cancellation and retries work in gRPC?

**Answer**

A **deadline** is an absolute point in time after which the client is no longer interested. Without one, a gRPC call in .NET waits **forever**. The remaining time travels in the `grpc-timeout` header, so the server knows it as well.

When the deadline passes, the client gets `DeadlineExceeded`, and the server's `ServerCallContext.CancellationToken` is cancelled. The server only stops if your code passes that token on.

**Real-world example** — a client with a deadline, propagation and safe retries.

```csharp
using Grpc.Core;
using Grpc.Net.Client.Configuration;

var builder = WebApplication.CreateBuilder(args);

var retries = new MethodConfig
{
    Names = { MethodName.Default },
    RetryPolicy = new RetryPolicy
    {
        MaxAttempts = 4,
        InitialBackoff = TimeSpan.FromMilliseconds(200),
        MaxBackoff = TimeSpan.FromSeconds(2),
        BackoffMultiplier = 2,
        RetryableStatusCodes = { StatusCode.Unavailable },      // the server probably did not process it
    },
};

builder.Services.AddGrpcClient<CatalogClient>(o => o.Address = new Uri("https://catalog:8443"))
    .ConfigureChannel(o => o.ServiceConfig = new() { MethodConfigs = { retries } })
    .EnableCallContextPropagation();     // inside a gRPC service: pass on the remaining deadline and cancellation

builder.Build().Run();

// Stands in for the client class generated from the .proto file
class CatalogClient(CallInvoker invoker) : ClientBase<CatalogClient>(invoker)
{
    protected override CatalogClient NewInstance(ClientBaseConfiguration c) => new(CallInvoker);
}
```

A single call then sets its own limit: `await client.GetPriceAsync(request, deadline: DateTime.UtcNow.AddSeconds(2), cancellationToken: ct)`.

**Rules that follow:**

- The deadline covers **all retry attempts together**. With a 2-second deadline and 1.9 seconds used, the next attempt has only 100 ms.
- Retry only `Unavailable`, and only operations that may safely run twice. `DeadlineExceeded` does **not** tell you whether the server finished the work. Give a payment an idempotency key.
- Once the server has started to send a response, the client no longer retries the call.
- **Propagate deadlines.** If A allows 2 seconds, B should not keep working on C for 30 seconds after A has given up.
- Always use UTC. A local time as deadline is a classic bug that gives hours of extra time or fails at once.

**Official documentation**

- [Deadlines and cancellation in gRPC](https://learn.microsoft.com/en-us/aspnet/core/grpc/deadlines-cancellation)
- [Transient fault handling with gRPC retries](https://learn.microsoft.com/en-us/aspnet/core/grpc/retries)

**Keywords:** `deadline, cancellation, grpc-timeout, retry policy, Unavailable, context propagation`

**Follow-ups:**

- What is hedging, and when is it better than retrying?
- What does the server see when the client disconnects?
- How would you choose the deadline for a call chain?

## grpc-net-003 --- How should a gRPC service report errors, and how does an interceptor keep that consistent?

**question_id:** `grpc-net-003`\
**topic_id:** `grpc-net`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How should a gRPC service report errors, and how does an interceptor keep that consistent?

**Answer**

gRPC does not use HTTP status codes for application errors. The HTTP status is normally 200, and the result is in the `grpc-status` **trailer**. A monitor that counts only HTTP 500 therefore sees no failures.

| Situation | Status code | Compare with HTTP |
|---|---|---|
| Invalid input | `InvalidArgument` | 400 |
| Not signed in / not allowed | `Unauthenticated` / `PermissionDenied` | 401 / 403 |
| Does not exist | `NotFound` | 404 |
| Duplicate | `AlreadyExists` | 409 |
| Valid request, wrong state | `FailedPrecondition` | 409 or 422 |
| Too many requests | `ResourceExhausted` | 429 |
| Temporary, try again | `Unavailable` | 503 |
| Bug | `Internal` | 500 |

An unhandled exception reaches the client as `Unknown` with a general message. Throwing `RpcException` in business code works, but ties the domain to gRPC. An **interceptor** can translate instead.

**Real-world example** — one place that maps domain exceptions to status codes.

```csharp
using Grpc.Core;
using Grpc.Core.Interceptors;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddGrpc(o => o.Interceptors.Add<ErrorInterceptor>());
builder.Build().Run();

class ErrorInterceptor(ILogger<ErrorInterceptor> logger) : Interceptor
{
    public override async Task<TResponse> UnaryServerHandler<TRequest, TResponse>(
        TRequest request, ServerCallContext context, UnaryServerMethod<TRequest, TResponse> next)
    {
        try { return await next(request, context); }
        catch (RpcException) { throw; }                                   // already translated
        catch (KeyNotFoundException e) { throw Fail(StatusCode.NotFound, e.Message); }
        catch (ArgumentException e) { throw Fail(StatusCode.InvalidArgument, e.Message); }
        catch (OperationCanceledException) when (context.CancellationToken.IsCancellationRequested)
        { throw Fail(StatusCode.Cancelled, "The client cancelled the call"); }
        catch (Exception e)
        {
            var id = Guid.NewGuid().ToString("N");
            logger.LogError(e, "{Method} failed, reference {ErrorId}", context.Method, id);
            throw Fail(StatusCode.Internal, $"Unexpected error, reference {id}");   // no details for the client
        }
    }

    private static RpcException Fail(StatusCode code, string detail) => new(new Status(code, detail));
}
```

`UnaryServerHandler` covers only unary calls. Server, client and duplex streaming have their own override methods, and forgetting them is a common gap.

**For field-level validation errors** use the richer error model (`Google.Rpc.Status` with `BadRequest` details, package `Grpc.StatusProto`), so that a UI can mark the right input.

**Official documentation**

- [Error handling with gRPC](https://learn.microsoft.com/en-us/aspnet/core/grpc/error-handling)
- [gRPC interceptors on .NET](https://learn.microsoft.com/en-us/aspnet/core/grpc/interceptors)

**Keywords:** `RpcException, StatusCode, interceptor, trailers, rich error model, grpc-status`

**Follow-ups:**

- When do you use an interceptor and when ASP.NET Core middleware?
- How do you alert on gRPC errors if HTTP always says 200?
- What is the difference between FailedPrecondition and Unavailable for a client?

## grpc-net-incident-01 --- After scaling to six pods, one pod gets all the gRPC traffic

**question_id:** `grpc-net-incident-01`\
**topic_id:** `grpc-net`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

After scaling to six pods, one pod gets all the gRPC traffic

A gRPC service was scaled from one to six pods, but one of them runs at 100 % CPU and five are idle. REST services in the same cluster balance well. Explain why and repair the client.

```csharp
var channel = GrpcChannel.ForAddress("http://pricing.shop.svc.cluster.local:8080");
```

**Answer**

**What happens.** A normal Kubernetes Service has one virtual IP and balances **connections**, not requests. gRPC uses HTTP/2, which sends all calls as parallel streams over a single long-lived connection. That connection was assigned to one pod, and all calls go there. REST clients on HTTP/1.1 open many connections, so they spread by accident.

Pods that are added later get nothing, because no new connection is opened.

**Fix.** Balance per call. Use either a proxy that understands HTTP/2 (a service mesh, Envoy, YARP) or client-side balancing with a **headless** Service, which returns the addresses of all pods.

**Real-world example** — corrected fragment

```csharp
// Service manifest: spec.clusterIP: None
var channel = GrpcChannel.ForAddress("dns:///pricing-headless.shop.svc.cluster.local:8080",
    new GrpcChannelOptions
    {
        Credentials = ChannelCredentials.Insecure,           // TLS is handled by the mesh in this cluster
        ServiceConfig = new ServiceConfig { LoadBalancingConfigs = { new RoundRobinConfig() } },
    });

// Notice new pods: repeat the DNS lookup regularly
services.AddSingleton<ResolverFactory>(_ => new DnsResolverFactory(refreshInterval: TimeSpan.FromSeconds(30)));
```

Pass the service provider to the channel (`GrpcChannelOptions.ServiceProvider`), or use `AddGrpcClient`, so that the resolver factory is found.

**Regression check** — Start three servers that return their own name, send 300 calls and assert that each answered at least 80. Then start a fourth and assert that it receives calls within the refresh interval. The second part finds the missing refresh.

**Watch for.** Round robin counts calls, not work. A few very long streaming calls can still overload one pod. Setting a maximum connection age on the server is a common additional measure, because clients then reconnect and spread again.

**Official documentation**

- [gRPC client-side load balancing](https://learn.microsoft.com/en-us/aspnet/core/grpc/loadbalancing)
- [Kubernetes headless services](https://kubernetes.io/docs/concepts/services-networking/service/#headless-services)

**Keywords:** `gRPC load balancing, HTTP/2, headless service, round robin, DNS resolver, service mesh`

**Follow-ups:**

- Why does HTTP/1.1 keep-alive show a weaker form of the same problem?
- What are the disadvantages of client-side balancing in a company with several languages?
