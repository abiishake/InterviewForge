# TOPIC --- Networking, I/O and Concurrency Primitives
**topic_id:** `dn-io`
**priority:** `Strong`

## dn-io-001 --- How do HttpClient, SocketsHttpHandler pooling and DNS refresh work, and what is service discovery?

**question_id:** `dn-io-001`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do HttpClient, SocketsHttpHandler connection pooling and DNS refresh work, and what does service discovery add?

**Answer**

`HttpClient` is designed to be long-lived: each `SocketsHttpHandler` owns a **connection pool** per endpoint. Creating a new `HttpClient` per request exhausts sockets (TIME_WAIT) and skips connection reuse; keeping one forever never re-resolves DNS, so it misses failovers.

Solutions: `IHttpClientFactory` (pools handlers and rotates them, default lifetime 2 minutes) or a static/singleton `HttpClient` with `SocketsHttpHandler { PooledConnectionLifetime = TimeSpan.FromMinutes(2) }`.

Tune `MaxConnectionsPerServer`, enable HTTP/2 multiplexing (and HTTP/3 over QUIC where supported), set `Timeout` plus per-call cancellation tokens, stream large bodies with `HttpCompletionOption.ResponseHeadersRead`, and always dispose responses. **Service discovery** (`Microsoft.Extensions.ServiceDiscovery`, used by Aspire) resolves logical names like `https+http://inventory` to real endpoints from configuration, DNS SRV, Kubernetes or Consul, enabling load balancing and avoiding hard-coded URLs.

**Real-world example** — a typed client with factory, pooling and service discovery.

```csharp
builder.Services.AddServiceDiscovery();

builder.Services.AddHttpClient<InventoryClient>(c => c.BaseAddress = new Uri("https+http://inventory"))
    .AddServiceDiscovery()
    .ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
    {
        PooledConnectionLifetime = TimeSpan.FromMinutes(2),   // re-resolve DNS regularly
        EnableMultipleHttp2Connections = true,
        ConnectTimeout = TimeSpan.FromSeconds(3)
    });

public sealed class InventoryClient(HttpClient http)
{
    public async Task<Stock?> GetStockAsync(string sku, CancellationToken ct)
    {
        using var response = await http.GetAsync($"/stock/{sku}", HttpCompletionOption.ResponseHeadersRead, ct);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<Stock>(ct);
    }
}
```

**Example walkthrough.** Cancelling the token requests cooperation. A dependency that never receives or checks it can keep working after the caller has stopped waiting.

**Official documentation**

- [HttpClient](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)

**Keywords:** `HttpClient, SocketsHttpHandler, IHttpClientFactory, connection pooling, DNS, HTTP/2, HTTP/3, service discovery`

**Follow-ups:**

-   What symptoms show socket exhaustion from `new HttpClient()` per call?
-   Why does a static HttpClient miss DNS changes?
-   What does HTTP/2 multiplexing change for connection limits?

## dn-io-002 --- What are System.IO.Pipelines and Channels, and when do you use them?

**question_id:** `dn-io-002`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are System.IO.Pipelines and System.Threading.Channels, and when do you use them?

**Answer**

**`System.IO.Pipelines`** is a high-performance API for parsing streaming data (Kestrel uses it): a `Pipe` has a `PipeWriter` and `PipeReader`, owns pooled buffers, handles back-pressure (pause the writer when the reader is behind) and exposes `ReadOnlySequence<byte>` so you parse without copying or manually managing buffers. Use it for custom protocols, framing and large streaming parsers. **`Channel<T>`** is an async producer/consumer queue: `Channel.CreateBounded<T>(capacity)` applies **back-pressure** (`FullMode`: wait/drop), `CreateUnbounded` does not (risk of memory growth). One or many readers and writers, `ReadAllAsync()` for `await foreach`, and `Complete()` to signal the end. Use channels to decouple a fast producer (HTTP request, event hub) from slower consumers (workers) inside one process; use a message broker across processes. Always bound the capacity and handle cancellation/completion.

**Real-world example** — a bounded channel feeding parallel workers from a hosted service.

```csharp
public sealed class WorkQueue
{
    private readonly Channel<ImageJob> _channel = Channel.CreateBounded<ImageJob>(
        new BoundedChannelOptions(100) { FullMode = BoundedChannelFullMode.Wait, SingleReader = false });

    public ValueTask EnqueueAsync(ImageJob job, CancellationToken ct) => _channel.Writer.WriteAsync(job, ct);
    public IAsyncEnumerable<ImageJob> ReadAllAsync(CancellationToken ct) => _channel.Reader.ReadAllAsync(ct);
}

public sealed class ImageWorker(WorkQueue queue, IImageProcessor processor) : BackgroundService
{
    protected override Task ExecuteAsync(CancellationToken ct) =>
        Parallel.ForEachAsync(queue.ReadAllAsync(ct), new ParallelOptions { MaxDegreeOfParallelism = 4, CancellationToken = ct },
            async (job, token) => await processor.ProcessAsync(job, token));
}
```

**Example walkthrough.** Cancelling the token requests cooperation. A dependency that never receives or checks it can keep working after the caller has stopped waiting.

**Official documentation**

- [Channels](https://learn.microsoft.com/en-us/dotnet/core/extensions/channels)

**Keywords:** `Channel, System.IO.Pipelines, PipeReader, back-pressure, bounded channel, producer consumer, Parallel.ForEachAsync`

**Follow-ups:**

-   What happens when a bounded channel is full and the writer is an HTTP request?
-   Why is an unbounded channel risky?
-   When do you need a real message broker instead of a channel?

## dn-io-003 --- How do the Task Parallel Library, async streams and cancellation patterns work together?

**question_id:** `dn-io-003`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do the Task Parallel Library, async streams (IAsyncEnumerable) and cancellation patterns work together in modern .NET?

**Answer**

Distinguish **I/O-bound** work (use `async/await`, no thread blocked) from **CPU-bound** work (use `Task.Run`/`Parallel.For`/PLINQ on the thread pool; never in ASP.NET request threads at scale). `Task.WhenAll` runs independent async operations concurrently; `Parallel.ForEachAsync` limits concurrency for async work (`MaxDegreeOfParallelism`). **`IAsyncEnumerable<T>`** streams results as they arrive (database rows, pages of an API, tokens from an LLM) with `await foreach` and `yield return`, keeping memory flat; ASP.NET Core serialises it incrementally. **Cancellation** is cooperative: accept a `CancellationToken` through every layer (ASP.NET Core passes `HttpContext.RequestAborted`), link tokens with `CancellationTokenSource.CreateLinkedTokenSource`, use `CancelAfter` for timeouts, mark enumerator parameters with `[EnumeratorCancellation]`, and treat `OperationCanceledException` as normal flow.

Avoid `async void`, `.Result`/`.Wait()`, and fire-and-forget without error handling.

**Real-world example** — stream large query results with cancellation and bounded parallel enrichment.

```csharp
public async IAsyncEnumerable<OrderDto> StreamOrdersAsync(
    int customerId, [EnumeratorCancellation] CancellationToken ct = default)
{
    await foreach (var order in db.Orders.Where(o => o.CustomerId == customerId)
                                         .AsNoTracking().AsAsyncEnumerable().WithCancellation(ct))
        yield return order.ToDto();
}

app.MapGet("/customers/{id:int}/orders", (int id, OrderService svc, CancellationToken ct) => svc.StreamOrdersAsync(id, ct));

// bounded parallel I/O
await Parallel.ForEachAsync(ids, new ParallelOptions { MaxDegreeOfParallelism = 8, CancellationToken = ct },
    async (id, token) => await client.RefreshAsync(id, token));

using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
cts.CancelAfter(TimeSpan.FromSeconds(10));
```

**Example walkthrough.** Modify a returned object and inspect the change tracker. Saving the context cannot persist that edit unless the entity becomes tracked.

**Official documentation**

- [File and stream I/O](https://learn.microsoft.com/en-us/dotnet/standard/io/)

**Keywords:** `Task Parallel Library, IAsyncEnumerable, async streams, CancellationToken, Parallel.ForEachAsync, Task.WhenAll, EnumeratorCancellation`

**Follow-ups:**

-   Why is Task.Run in an ASP.NET controller usually a mistake?
-   How does a client disconnect cancel database work?
-   What is the danger of `async void`?

## dn-io-004 --- When do you use PLINQ, Parallel.For and Parallel.ForEachAsync, and when is parallelism harmful?

**question_id:** `dn-io-004`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Practical / Comparison`

**Question**

When do you use PLINQ, Parallel.For and Parallel.ForEachAsync, and when is parallelism harmful?

**Answer**

Parallelism helps **CPU-bound** work that can be partitioned independently. `Parallel.For/ForEach` split loops across thread-pool threads (use `ParallelOptions.MaxDegreeOfParallelism` and thread-local state to avoid contention); **PLINQ** (`AsParallel()`) parallelises LINQ queries, with `AsOrdered()` if order matters (slower), `WithDegreeOfParallelism`, `WithCancellation` and aggregation via `Aggregate` with per-partition accumulators.

For **I/O-bound** async work use `Parallel.ForEachAsync` (bounded concurrency) or `Task.WhenAll` with a `SemaphoreSlim`, not threads blocking. It is harmful when the work is tiny (partitioning overhead dominates), when it shares mutable state behind locks (contention), when it runs inside an ASP.NET request (starving the pool that serves other requests), or against a limited downstream (database, API quotas).

Always measure with a realistic input size, avoid side effects inside PLINQ lambdas, and handle `AggregateException`.

**Real-world example** — CPU-bound image hashing in parallel versus bounded async downloads.

```csharp
// CPU-bound: PLINQ with a bounded degree of parallelism
var hashes = files.AsParallel().WithDegreeOfParallelism(Environment.ProcessorCount)
    .Select(f => (f, Hash: Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(f)))))
    .ToDictionary(x => x.f, x => x.Hash);

// I/O-bound: bounded async concurrency
await Parallel.ForEachAsync(urls, new ParallelOptions { MaxDegreeOfParallelism = 8, CancellationToken = ct },
    async (url, token) =>
    {
        var bytes = await http.GetByteArrayAsync(url, token);
        await File.WriteAllBytesAsync(Path.Combine(dir, Path.GetFileName(url)), bytes, token);
    });
```

**Example walkthrough.** Cancelling the token requests cooperation. A dependency that never receives or checks it can keep working after the caller has stopped waiting.

**Official documentation**

- [PLINQ](https://learn.microsoft.com/en-us/dotnet/standard/parallel-programming/introduction-to-plinq)

**Keywords:** `PLINQ, Parallel.For, Parallel.ForEachAsync, MaxDegreeOfParallelism, CPU-bound, I/O-bound, partitioning, contention`

**Follow-ups:**

-   Why can PLINQ be slower than a plain loop?
-   How do you limit parallel calls to a rate-limited API?
-   Why is Parallel.For inside a web request risky?

## dn-io-005 --- How do WebSockets, HTTP/2 and HTTP/3 (QUIC) differ, and how do you use them in .NET?

**question_id:** `dn-io-005`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do WebSockets, HTTP/2 and HTTP/3 (QUIC) differ, and how do you use them in .NET?

**Answer**

**WebSockets** upgrade an HTTP connection to a full-duplex, message-based channel for real-time two-way traffic (chat, live data); in .NET use `ClientWebSocket` and ASP.NET Core `app.UseWebSockets()`/`context.WebSockets`, or the higher-level **SignalR** which adds hubs, groups, reconnection and fallbacks. **HTTP/2** multiplexes many request/response streams on one TCP connection with header compression (gRPC depends on it); head-of-line blocking still occurs at the TCP level. **HTTP/3** runs over **QUIC** (UDP): per-stream loss recovery (no TCP head-of-line blocking), faster handshakes (0/1-RTT), connection migration across networks. .NET supports HTTP/3 in `HttpClient` (`DefaultRequestVersion`, `HttpVersionPolicy.RequestVersionOrHigher`) and Kestrel (`ListenOptions.Protocols = Http1AndHttp2AndHttp3`), requiring TLS and OS QUIC support (msquic/libmsquic). Remember scale-out issues: WebSocket connections are stateful (sticky routing or a backplane such as Redis/Azure SignalR) and need idle timeouts and heartbeats.

**Real-world example** — enabling HTTP/3 on Kestrel and calling it from HttpClient.

```csharp
builder.WebHost.ConfigureKestrel(k => k.ListenAnyIP(5001, o =>
{
    o.Protocols = HttpProtocols.Http1AndHttp2AndHttp3;
    o.UseHttps();
}));

var http = new HttpClient
{
    DefaultRequestVersion = HttpVersion.Version30,
    DefaultVersionPolicy = HttpVersionPolicy.RequestVersionOrLower   // fall back to 2/1.1 when QUIC is unavailable
};

app.UseWebSockets();
app.Map("/ws", async ctx =>
{
    using var ws = await ctx.WebSockets.AcceptWebSocketAsync();
    var buffer = new byte[4096];
    var r = await ws.ReceiveAsync(buffer, ctx.RequestAborted);
    await ws.SendAsync(buffer.AsMemory(0, r.Count), r.MessageType, r.EndOfMessage, ctx.RequestAborted);
});
```

**Official documentation**

- [WebSockets](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/websockets)

**Keywords:** `WebSockets, HTTP/2, HTTP/3, QUIC, SignalR, Kestrel, head-of-line blocking, multiplexing`

**Follow-ups:**

-   What problem does QUIC solve that HTTP/2 over TCP does not?
-   How do you scale WebSocket connections across instances?
-   When would you choose SignalR over raw WebSockets?

## dn-io-006 --- How does System.Threading.RateLimiting work and how does ASP.NET Core use it?

**question_id:** `dn-io-006`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does System.Threading.RateLimiting work and how does ASP.NET Core use it?

**Answer**

`System.Threading.RateLimiting` offers four limiters: **fixed window** (N permits per window, simple, burst at the boundary), **sliding window** (smoother, segments), **token bucket** (refills at a rate, allows controlled bursts) and **concurrency limiter** (max in-flight operations, with an optional queue).

A limiter hands out `RateLimitLease`s; `PartitionedRateLimiter` keys limits per user, IP, tenant or API key. ASP.NET Core wraps it in the **rate limiting middleware** (`AddRateLimiter`, `UseRateLimiter`, `RequireRateLimiting`/`[EnableRateLimiting]`), returning 429 with `Retry-After` and a rejection callback.

The same limiters protect outbound calls (e.g. in an `HttpClient` handler or the resilience pipeline) so you respect a vendor's quota. Remember limits are per instance (in-memory); for global limits across instances use a gateway (APIM/YARP/Front Door) or a distributed counter.

Always partition (a global limit lets one noisy client starve everyone), expose limits in headers and monitor rejections.

**Real-world example** — a per-user token-bucket policy plus a global concurrency cap.

```csharp
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddPolicy("per-user", ctx => RateLimitPartition.GetTokenBucketLimiter(
        ctx.User.Identity?.Name ?? ctx.Connection.RemoteIpAddress?.ToString() ?? "anon",
        _ => new TokenBucketRateLimiterOptions { TokenLimit = 20, TokensPerPeriod = 10, ReplenishmentPeriod = TimeSpan.FromSeconds(1), QueueLimit = 0 }));
    o.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(_ =>
        RateLimitPartition.GetConcurrencyLimiter("all", _ => new ConcurrencyLimiterOptions { PermitLimit = 200, QueueLimit = 50 }));
    o.OnRejected = (c, _) => { c.HttpContext.Response.Headers.RetryAfter = "1"; return ValueTask.CompletedTask; };
});
app.UseRateLimiter();
app.MapGet("/search", () => "ok").RequireRateLimiting("per-user");
```

**Example walkthrough.** The route template selects a handler before binding supplies its arguments. Compare an unmatched URL with a matched URL whose resource is absent.

**Official documentation**

- [Rate limiting](https://learn.microsoft.com/en-us/aspnet/core/performance/rate-limit)

**Keywords:** `rate limiting, token bucket, fixed window, sliding window, concurrency limiter, PartitionedRateLimiter, 429, Retry-After`

**Follow-ups:**

-   Token bucket versus fixed window: which handles bursts better?
-   Why are in-memory limits not enough behind several instances?
-   How do you rate limit an outbound HttpClient?

## dn-io-101 --- How should you manage HttpClient lifetime to avoid socket exhaustion and stale DNS?

**question_id:** `dn-io-101`\
**topic_id:** `dn-io`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How should you manage HttpClient lifetime to avoid socket exhaustion and stale DNS?

**Answer**

An `HttpClient` instance carries settings and owns a pool of connections through its handler. Creating and disposing one per request wastes connections, and closed TCP ports are not released immediately, so heavy use can exhaust sockets.

Making it a plain long-lived singleton avoids that but then `HttpClient` resolves DNS only when a new connection is made and ignores DNS TTL, so changes to the server's address are never seen.

The recommended options are either a long-lived client with `SocketsHttpHandler.PooledConnectionLifetime` set (so connections are recycled) or short-lived clients created by `IHttpClientFactory`, which pools and rotates handlers for you.

The same rules apply to resilience: you can attach resilience pipelines to a static client.

**Real-world example** a typed client from the factory, never `new HttpClient()` per call.

```csharp
builder.Services.AddHttpClient<GitHubClient>(c => c.BaseAddress = new Uri("https://api.github.com/"))
    .SetHandlerLifetime(TimeSpan.FromMinutes(5));    // rotates handlers so DNS changes are picked up

// or, in a singleton:
var client = new HttpClient(new SocketsHttpHandler { PooledConnectionLifetime = TimeSpan.FromMinutes(2) });
```

**Official documentation**

- [HTTP clients](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)

**Keywords:** `HttpClient, socket exhaustion, DNS, PooledConnectionLifetime, SocketsHttpHandler, IHttpClientFactory`

**Follow-ups:**

-   Why does `using (var c = new HttpClient())` in a loop cause problems?
-   What does `TaskCanceledException` mean on an `HttpClient` call?

## dn-io-102 --- What are named, typed, generated and keyed clients in IHttpClientFactory?

**question_id:** `dn-io-102`\
**topic_id:** `dn-io`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

What are named, typed, generated and keyed clients in IHttpClientFactory?

**Answer**

`IHttpClientFactory` creates a new `HttpClient` on each `CreateClient`, while pooling and managing the lifetime of the underlying `HttpMessageHandler` (one handler chain per client name, rotated after `HandlerLifetime`).

Consumption patterns: **basic** (inject the factory), **named** (`AddHttpClient("github", c => ...)`, string keys), **typed** (a class that receives an `HttpClient`, with one place to configure and IntelliSense), **generated** (interfaces turned into clients by libraries such as Refit) and, in newer .NET, **keyed** (`AddAsKeyed()` registers the named client as a keyed service, default scoped lifetime; Microsoft now recommends keyed over typed).

Configure the primary handler explicitly (`ConfigurePrimaryHttpMessageHandler`) rather than relying on the factory default, and add `DelegatingHandler`s for cross-cutting concerns.

**Real-world example** named, typed and keyed clients.

```csharp
services.AddHttpClient("github", c => c.BaseAddress = new Uri("https://api.github.com/"));
services.AddHttpClient<WeatherClient>();                         // typed
services.AddHttpClient("search").AddAsKeyed();                   // keyed: [FromKeyedServices("search")] HttpClient c
var named = factory.CreateClient("github");
```

**Example walkthrough.** Send the request through the test host. Routing and middleware can reject it before the handler runs.

**Official documentation**

- [HTTP clients](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)
- [IHttpClientFactory](https://learn.microsoft.com/en-us/dotnet/core/extensions/httpclient-factory)

**Keywords:** `IHttpClientFactory, named client, typed client, keyed services, AddAsKeyed, HttpMessageHandler, Refit`

**Follow-ups:**

-   Why avoid injecting a typed client into a singleton?
-   What is the problem with `AddAsKeyed` and a transient lifetime?

## dn-io-103 --- What are the most common IHttpClientFactory pitfalls?

**question_id:** `dn-io-103`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What are the most common IHttpClientFactory pitfalls?

**Answer**

(1) **Scoped state in handlers:** the factory creates its own DI scope per handler instance, separate from the request scope, so `HttpContext` or a scoped cache read inside a `DelegatingHandler` may be missing or stale. (2) **Captured clients:** a typed or keyed `HttpClient` stored in a singleton is a captive dependency; it never takes part in handler rotation, which brings back stale DNS and too many sockets. (3) **Transient keyed clients** are `IDisposable` and can leak handler instances. (4) **Wrong typed client injected:** registering the typed client a second time as a plain transient service overwrites the factory registration, and two typed clients registered on one interface share the same named client. (5) `KeyedService.AnyKey` opt-in hides typos in client names because container validation no longer applies.

**Real-world example** typical pitfalls.

```csharp
services.AddHttpClient<Typed>();
services.AddSingleton<Typed>();   // captured typed client keeps one handler forever: stale DNS
// don't dispose the client you got from CreateClient per request manually in a loop of 'new HttpClient'
// don't register a typed client in a scope and capture it in a singleton
```

**Example walkthrough.** Two requests can reach the same instance at once. Mutable per-request fields would let one request affect the other.

**Official documentation**

- [HTTP clients](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)
- [IHttpClientFactory](https://learn.microsoft.com/en-us/dotnet/core/extensions/httpclient-factory)

**Keywords:** `handler scope, captive dependency, handler rotation, typed client registration, AnyKey, DelegatingHandler`

**Follow-ups:**

-   How do you flow the current user's token into an outgoing request handler?
-   How does `ConfigureHttpClientDefaults` work?

## dn-io-104 --- What does the standard resilience handler do for an HttpClient, and when is hedging used?

**question_id:** `dn-io-104`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What does the standard resilience handler do for an HttpClient, and when is hedging used?

**Answer**

`AddStandardResilienceHandler()` (from `Microsoft.Extensions.Http.Resilience`) stacks five Polly strategies, outermost to innermost: a rate limiter (limits concurrent requests; defaults permit 1,000, queue 0), a total request timeout (30 s including retries), a retry (exponential backoff with jitter, base delay 2 s), a circuit breaker (30 s sampling window, 5 s break) and a per-attempt timeout (10 s).

Retries and breaker trip on `HttpRequestException`, timeouts and transient status codes (5xx, 408, 429). By default it retries every HTTP method, which can be harmful for non-idempotent calls such as POST that insert data, so disable retries for those methods. `AddStandardHedgingHandler()` instead sends parallel attempts to the same or other endpoints when one is slow, using a pool of circuit breakers per URL authority.

Custom pipelines use `AddResilienceHandler`, and configuration can reload dynamically.

**Real-world example** standard resilience pipeline.

```csharp
services.AddHttpClient("api").AddStandardResilienceHandler();   // rate limiter, total timeout, retry, circuit breaker, attempt timeout
services.AddHttpClient("api2").AddStandardHedgingHandler();      // parallel fallback requests for idempotent calls
```

**Official documentation**

- [HTTP resilience](https://learn.microsoft.com/en-us/dotnet/core/resilience/http-resilience)

**Keywords:** `Polly, standard resilience handler, retry, circuit breaker, hedging, idempotency, timeouts`

**Follow-ups:**

-   Why must retried requests be idempotent?
-   What is the effect of the order of strategies in the pipeline?

## dn-io-105 --- Which HTTP methods are safe, idempotent and cacheable, and how do you use them with HttpClient?

**question_id:** `dn-io-105`\
**topic_id:** `dn-io`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

Which HTTP methods are safe, idempotent and cacheable, and how do you use them with HttpClient?

**Answer**

Safe (no state change): GET, HEAD, OPTIONS, TRACE. Idempotent (repeating gives the same result): GET, PUT, DELETE, HEAD, OPTIONS, TRACE; POST and PATCH are not. Cacheable: GET and HEAD, and POST only with explicit freshness headers (very rare). `HttpClient` offers `GetAsync`, `PostAsync`, `PutAsync`, `PatchAsync`, `DeleteAsync` and `SendAsync` for HEAD/OPTIONS/TRACE. `System.Net.Http.Json` adds `GetFromJsonAsync`, `PostAsJsonAsync`, `ReadFromJsonAsync`.

Call `EnsureSuccessStatusCode()` or check `IsSuccessStatusCode`, and dispose the response. `HttpClient` has no built-in response cache, so cache headers on the request do nothing by themselves.

**Real-world example** only retry safe/idempotent methods.

```csharp
using var resp = await http.GetAsync(url, ct);           // safe, idempotent, cacheable
resp.EnsureSuccessStatusCode();
await http.PutAsJsonAsync($"orders/{id}", dto, ct);      // idempotent: same result on repeat
await http.PostAsJsonAsync("orders", dto, ct);           // not idempotent: retry needs an idempotency key
```

**Official documentation**

- [HTTP clients](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)

**Keywords:** `HTTP methods, idempotent, safe, HttpClient, PostAsJsonAsync, EnsureSuccessStatusCode, caching`

**Follow-ups:**

-   Why is PUT idempotent but PATCH not necessarily?
-   How do redirects work in `HttpClient` and how do you turn them off?

## dn-io-106 --- How would you implement client-side rate limiting or customise TLS/connection behaviour in HttpClient?

**question_id:** `dn-io-106`\
**topic_id:** `dn-io`\
**difficulty:** `Expert`\
**question_type:** `Practical`

**Question**

How would you implement client-side rate limiting or customise TLS/connection behaviour in HttpClient?

**Answer**

Derive from `DelegatingHandler`, override `SendAsync`, and gate each call with a rate limiter (for example a `System.Threading.RateLimiting` limiter) before calling `base.SendAsync`; chain it into the client's handler pipeline.

For connection-level control, `SocketsHttpHandler` exposes `ConnectCallback` (bind a local IP, set TCP keep-alive or other socket options, implement DNS round-robin, or return your own authenticated `SslStream` since .NET 7, for example to customise SNI), `SslOptions` (client certificates for mutual TLS, `CheckCertificateRevocationList`, server certificate validation callback) and `PooledConnectionLifetime`.

HTTP/3 over QUIC (MsQuic) is requested with `HttpRequestMessage.Version = 3.0` and should be combined with a version policy that allows fallback, because many middleboxes do not support it.

Migrating from `HttpWebRequest`/`ServicePointManager` maps to these handler properties.

**Real-world example** client-side limiter and TLS/connection settings.

```csharp
var limiter = new ConcurrencyLimiter(new() { PermitLimit = 10, QueueLimit = 100 });
var handler = new ClientSideRateLimitedHandler(limiter) { InnerHandler = new SocketsHttpHandler
{
    MaxConnectionsPerServer = 20,
    SslOptions = new() { EnabledSslProtocols = SslProtocols.Tls12 | SslProtocols.Tls13 }
}};
var http = new HttpClient(handler);
```

**Official documentation**

- [HttpClient](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)

**Keywords:** `DelegatingHandler, rate limiting, ConnectCallback, SslOptions, mutual TLS, SNI, HTTP/3, QUIC`

**Follow-ups:**

-   Where does a `DelegatingHandler` sit relative to the primary handler?
-   Why do you set a version policy when requesting HTTP/3?

## dn-io-107 --- How do you extract a ZIP or TAR archive from an untrusted source safely?

**question_id:** `dn-io-107`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you extract a ZIP or TAR archive from an untrusted source safely?

**Answer**

Neither `ZipArchive`, `TarReader` nor `ExtractToDirectory` limits total uncompressed size or entry count, and the streaming APIs do no path validation, so you must do it yourself: iterate entries manually and enforce a per-entry size limit and aggregate size and entry-count limits (zip bombs); validate entry names (control characters, reserved names) and canonicalise the destination path to block path traversal ("zip slip", `..\..\x`); handle symbolic/hard links; treat all metadata (sizes, permissions, timestamps, comments, extra fields, PAX attributes) as untrusted.

Avoid `ZipArchiveMode.Update` for large inputs because it loads entry data into a `MemoryStream`. Use AES-256 rather than ZipCrypto for encrypted entries. On Unix only the nine rwx bits are applied, SetUID/SetGID/sticky are stripped, and the classes are not thread-safe.

**Real-world example** validate each entry path before writing (zip-slip).

```csharp
string root = Path.GetFullPath(dest) + Path.DirectorySeparatorChar;
foreach (var entry in archive.Entries)
{
    string target = Path.GetFullPath(Path.Combine(dest, entry.FullName));
    if (!target.StartsWith(root, StringComparison.Ordinal)) throw new InvalidDataException("Path traversal");
    if (entry.Length > MaxBytes) throw new InvalidDataException("Too large");   // zip-bomb guard
    entry.ExtractToFile(target, overwrite: false);
}
```

**Official documentation**

- [File and stream I/O](https://learn.microsoft.com/en-us/dotnet/standard/io/)

**Keywords:** `ZipArchive, TarReader, zip slip, path traversal, zip bomb, ExtractToDirectory, AES-256, untrusted input`

**Follow-ups:**

-   How do you verify a destination path stays inside the target folder?
-   How is data integrity checked in ZIP versus TAR?

## dn-io-108 --- What is stream composition and which exceptions should you expect from file I/O?

**question_id:** `dn-io-108`\
**topic_id:** `dn-io`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What is stream composition and which exceptions should you expect from file I/O?

**Answer**

A `Stream` abstracts a backing store (disk, memory, network); you compose streams by wrapping one in another (`FileStream` inside `CryptoStream`, `GZipStream`, `BufferedStream`, then `StreamReader`/`StreamWriter` or `BinaryReader`/`BinaryWriter`) so that each layer transforms the bytes (compress, encrypt, decode) without knowing the others.

Always dispose (`using`/`await using`) and prefer the async methods (`ReadAsync`, `WriteAsync`) for I/O-bound work. Because I/O methods wrap OS calls, an OS error code is mapped to a specific exception where possible (`FileNotFoundException`, `DirectoryNotFoundException`, `UnauthorizedAccessException`, `PathTooLongException`), and everything else surfaces as the base `IOException` (for example a sharing violation, error 32, when a file is in use).

Catch the specific types first and `IOException` last; also use the `Enumerate*` APIs for lazy directory listings.

**Real-world example** stream composition and exceptions.

```csharp
try
{
    await using var fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read, 4096, useAsync: true);
    await using var gz = new GZipStream(fs, CompressionMode.Decompress);
    using var reader = new StreamReader(gz, Encoding.UTF8);
    var text = await reader.ReadToEndAsync(ct);
}
catch (FileNotFoundException) { }  catch (UnauthorizedAccessException) { }  catch (IOException) { }
```

**Official documentation**

- [File and stream I/O](https://learn.microsoft.com/en-us/dotnet/standard/io/)

**Keywords:** `Stream, composition, FileStream, StreamReader, IOException, async I/O, GZipStream`

**Follow-ups:**

-   What is the difference between `File.ReadAllText` and `StreamReader` for large files?
-   Why wrap a `FileStream` in a `BufferedStream` (or not)?

## dn-io-109 --- What problem does System.IO.Pipelines solve and how do consumed and examined work?

**question_id:** `dn-io-109`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What problem does System.IO.Pipelines solve and how do consumed and examined work?

**Answer**

Pipelines simplify high-performance streaming parsers: a `Pipe` links a `PipeWriter` (producer) and `PipeReader` (consumer) with pooled buffers, so the parser reads from `ReadOnlySequence<byte>` without copying and without hand-written buffer management. **Backpressure and flow control:** when unread data exceeds the pause threshold, `FlushAsync` blocks the writer until the reader catches up (resume threshold).

After parsing, call `reader.AdvanceTo(consumed, examined)`: `consumed` is what you finished with (memory may be released), `examined` is how far you looked; if nothing is complete, pass `buffer.Start` as consumed and `buffer.End` as examined so the next `ReadAsync` waits for more data.

Common bugs: wrong positions re-read data or hang; ignoring the last segment when `IsCompleted` loses data; looping forever if `IsCompleted` but no full message; returning memory from a buffer after `AdvanceTo` (memory corruption, copy first).

Writers must not assume `GetSpan`/`GetMemory` return the same size buffer each time.

**Real-world example** `consumed` vs `examined` in a pipe reader loop.

```csharp
while (true)
{
    ReadResult r = await reader.ReadAsync(ct);
    ReadOnlySequence<byte> buf = r.Buffer;
    while (TryReadLine(ref buf, out var line)) Handle(line);
    reader.AdvanceTo(buf.Start, buf.End);   // consumed up to Start; examined to End so ReadAsync waits for new data
    if (r.IsCompleted) break;
}
await reader.CompleteAsync();
```

**Official documentation**

- [Pipelines](https://learn.microsoft.com/en-us/dotnet/standard/io/pipelines)

**Keywords:** `System.IO.Pipelines, Pipe, PipeReader, PipeWriter, backpressure, AdvanceTo, ReadOnlySequence`

**Follow-ups:**

-   How do you create a `PipeReader` from a `Stream`?
-   How does Kestrel use pipelines?

## dn-io-110 --- What are ReadOnlySequence<T>, SequenceReader<T> and memory-mapped files used for?

**question_id:** `dn-io-110`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What are ReadOnlySequence<T>, SequenceReader<T> and memory-mapped files used for?

**Answer**

`ReadOnlySequence<T>` represents data that may span multiple non-contiguous buffers (a linked list of `ReadOnlyMemory<T>` segments), so positions are `SequencePosition` values rather than integers; empty segments are legal.

Enumerate segments, or use `SequenceReader<T>` to read bytes, numbers (for example a big-endian length prefix) or delimited text across segment boundaries. **Memory-mapped files** map a file's contents into virtual memory so one or more processes can read and write it with pointer-like access: *persisted* maps (`CreateFromFile`) are backed by a disk file and saved when the last process closes it; *non-persisted* maps (`CreateNew`, `CreateOrOpen`) are shared memory that disappears when the last process exits; processes share a map by a common name.

Use them for very large files or inter-process communication.

**Real-world example** parsing across segments and mapping a file.

```csharp
var seq = new SequenceReader<byte>(buffer);
if (seq.TryReadTo(out ReadOnlySpan<byte> line, (byte)'\n')) Handle(line);

using var mmf = MemoryMappedFile.CreateFromFile(path, FileMode.Open);
using var view = mmf.CreateViewAccessor();
int first = view.ReadInt32(0);
```

**Official documentation**

- [Pipelines](https://learn.microsoft.com/en-us/dotnet/standard/io/pipelines)

**Keywords:** `ReadOnlySequence, SequenceReader, SequencePosition, MemoryMappedFile, shared memory, IPC`

**Follow-ups:**

-   Why does `ReadOnlySequence<T>` not use integer indexes?
-   When would a memory-mapped file beat a `FileStream`?

## dn-io-111 --- How do you use scoped services in a BackgroundService and how are its exceptions handled?

**question_id:** `dn-io-111`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you use scoped services in a BackgroundService and how are its exceptions handled?

**Answer**

Hosted services registered with `AddHostedService` are singletons and no scope exists by default, so create one with `IServiceScopeFactory.CreateAsyncScope()` (async-disposable) per unit of work and resolve the scoped services from it.

Since .NET 6, `HostOptions.BackgroundServiceExceptionBehavior` controls what happens when `ExecuteAsync` throws: `StopHost` (default) logs the error and stops the host, `Ignore` keeps the host running.

Run as a Windows Service with `Microsoft.Extensions.Hosting.WindowsServices` (`UseWindowsService`), publish as a single-file executable, create it with `sc.exe`, and logs go to the Event Log (configure service recovery options so the SCM restarts a stopped host).

Handle `OperationCanceledException` for graceful stop and wrap loop bodies in try/catch.

**Real-world example** scope per iteration and exception behaviour.

```csharp
public class Poller(IServiceScopeFactory f, ILogger<Poller> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try { using var s = f.CreateScope(); await s.ServiceProvider.GetRequiredService<IJob>().RunAsync(ct); }
            catch (Exception ex) when (ex is not OperationCanceledException) { log.LogError(ex, "Job failed"); }
            await Task.Delay(5000, ct);
        }
    }
}
```

**Example walkthrough.** Cancelling the token requests cooperation. A dependency that never receives or checks it can keep working after the caller has stopped waiting.

**Official documentation**

- [Scoped services in background jobs](https://learn.microsoft.com/en-us/dotnet/core/extensions/scoped-service)

**Keywords:** `BackgroundService, CreateAsyncScope, BackgroundServiceExceptionBehavior, UseWindowsService, Worker Service, graceful stop`

**Follow-ups:**

-   Why is an unhandled exception in `ExecuteAsync` dangerous with the default behaviour?
-   How would you run a periodic job inside a worker?

## dn-io-112 --- Why is FileSystemWatcher unreliable for import folders, and how do you make file hand-off reliable?

**question_id:** `dn-io-112`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

A service uses `FileSystemWatcher` to process files dropped into an import folder. Sometimes files are processed twice, sometimes half-written, and sometimes not at all. Why, and how would you make it reliable?

**Answer**

`FileSystemWatcher` reports OS notifications, not business events, so each symptom has a known cause. **Twice:** one save can raise several `Changed` events (content, then attributes or timestamps), and editors often write a temp file and rename it. **Half-written:** `Created` fires when the file appears, long before a large copy finishes. **Not at all:** the OS buffer (`InternalBufferSize`, 8 KB by default, maximum 64 KB) overflows during bursts and the watcher raises `Error` with an `InternalBufferOverflowException`, dropping events.

Network shares, some container bind mounts and Linux inotify limits (`fs.inotify.max_user_watches`) lose events as well. Treat the watcher as a **hint** that wakes the service up. Agree a hand-off contract with the producer (write to `*.tmp`, then rename, or drop a `.done` marker).

Debounce events, open the file with `FileShare.None` to confirm the writer has finished, move processed files to another folder, and run a periodic directory scan that catches anything the watcher missed.

**Real-world example** — a watcher that only signals; a single loop scans and claims files.

```csharp
var signal = Channel.CreateBounded<bool>(new BoundedChannelOptions(1) { FullMode = BoundedChannelFullMode.DropWrite });
using var watcher = new FileSystemWatcher(inbox, "*.csv") { EnableRaisingEvents = true };
watcher.Renamed += (_, _) => signal.Writer.TryWrite(true);              // producers rename *.tmp -> *.csv when done
watcher.Error   += (_, e) => { log.LogWarning(e.GetException(), "Watcher overflow"); signal.Writer.TryWrite(true); };

using var timer = new PeriodicTimer(TimeSpan.FromMinutes(1));          // safety net scan
var tick = timer.WaitForNextTickAsync(ct).AsTask();                    // only one pending wait is allowed
while (!ct.IsCancellationRequested)
{
    var woke = await Task.WhenAny(signal.Reader.WaitToReadAsync(ct).AsTask(), tick);
    if (woke == tick) tick = timer.WaitForNextTickAsync(ct).AsTask();
    signal.Reader.TryRead(out _);
    foreach (var path in Directory.EnumerateFiles(inbox, "*.csv"))
    {
        var claimed = Path.Combine(processing, Path.GetFileName(path));
        try { File.Move(path, claimed); } catch (IOException) { continue; } // still locked or already claimed
        await importer.ImportAsync(claimed, ct);                           // idempotent by file hash
    }
}
```

Because the scan and the atomic move do the real work, a lost or duplicated event only changes *when* a file is processed, never *whether* or *how often*.

**Official documentation**

- [FileSystemWatcher](https://learn.microsoft.com/en-us/dotnet/api/system.io.filesystemwatcher)
- [FileSystemWatcher.InternalBufferSize](https://learn.microsoft.com/en-us/dotnet/api/system.io.filesystemwatcher.internalbuffersize)

**Keywords:** `FileSystemWatcher, InternalBufferOverflowException, file import, debounce, inotify, idempotency`

**Follow-ups:**

- How would you make the import idempotent if the same file name is reused with new content?
- When would you replace the folder hand-off with blob storage events or a message queue?


## dn-io-incident-01 --- An HTTP export buffers a huge response

**question_id:** `dn-io-incident-01`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An HTTP export buffers a huge response. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
await client.GetByteArrayAsync(uri,ct);
```

**Answer**

**Cause.** The entire file must fit in managed memory.

**Correction.** Stream into the destination and dispose the source.

**Real-world example** — corrected fragment

```csharp
await using var input=await client.GetStreamAsync(uri,ct); await input.CopyToAsync(output,ct);
```

**Regression check** — Copy a large generated response and compare peak memory. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [HttpClient](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)

**Keywords:** `Networking, I/O and Concurrency Primitives, scenario, huge, response`

**Follow-ups:**

- What changes if the destination fails halfway?
- What would a caller relying on the previous behavior need to change?
