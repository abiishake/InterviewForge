# TOPIC --- Networking, I/O and Concurrency Primitives
**topic_id:** `dn-io`
**priority:** `Strong`

<!-- Batch 5 from dotnet-fundamentals.pdf: file/stream I/O (2340-2434), Pipelines/buffers (2467-2518), HTTP (2807-2933), worker services (3204-3279). The System.Threading.Channels question is written from general knowledge because that section was not read in detail. Staged outside data/question-bank. -->

## dn-io-101 --- How should you manage HttpClient lifetime to avoid socket exhaustion and stale DNS?

**question_id:** `dn-io-101`\
**topic_id:** `dn-io`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How should you manage HttpClient lifetime to avoid socket exhaustion and stale DNS?

**Answer**

An `HttpClient` instance carries settings and owns a pool of connections through its handler. Creating and disposing one per request wastes connections, and closed TCP ports are not released immediately, so heavy use can exhaust sockets. Making it a plain long-lived singleton avoids that but then `HttpClient` resolves DNS only when a new connection is made and ignores DNS TTL, so changes to the server's address are never seen. The recommended options are either a long-lived client with `SocketsHttpHandler.PooledConnectionLifetime` set (so connections are recycled) or short-lived clients created by `IHttpClientFactory`, which pools and rotates handlers for you. The same rules apply to resilience: you can attach resilience pipelines to a static client.

Example: a typed client from the factory, never `new HttpClient()` per call.

```csharp
builder.Services.AddHttpClient<GitHubClient>(c => c.BaseAddress = new Uri("https://api.github.com/"))
    .SetHandlerLifetime(TimeSpan.FromMinutes(5));    // rotates handlers so DNS changes are picked up

// or, in a singleton:
var client = new HttpClient(new SocketsHttpHandler { PooledConnectionLifetime = TimeSpan.FromMinutes(2) });
```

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

`IHttpClientFactory` creates a new `HttpClient` on each `CreateClient`, while pooling and managing the lifetime of the underlying `HttpMessageHandler` (one handler chain per client name, rotated after `HandlerLifetime`). Consumption patterns: **basic** (inject the factory), **named** (`AddHttpClient("github", c => ...)`, string keys), **typed** (a class that receives an `HttpClient`, with one place to configure and IntelliSense), **generated** (interfaces turned into clients by libraries such as Refit) and, in newer .NET, **keyed** (`AddAsKeyed()` registers the named client as a keyed service, default scoped lifetime; Microsoft now recommends keyed over typed). Configure the primary handler explicitly (`ConfigurePrimaryHttpMessageHandler`) rather than relying on the factory default, and add `DelegatingHandler`s for cross-cutting concerns.

Example: named, typed and keyed clients.

```csharp
services.AddHttpClient("github", c => c.BaseAddress = new Uri("https://api.github.com/"));
services.AddHttpClient<WeatherClient>();                         // typed
services.AddHttpClient("search").AddAsKeyed();                   // keyed: [FromKeyedServices("search")] HttpClient c
var named = factory.CreateClient("github");
```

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

Example: typical pitfalls.

```csharp
services.AddHttpClient<Typed>();
services.AddSingleton<Typed>();   // captured typed client keeps one handler forever: stale DNS
// don't dispose the client you got from CreateClient per request manually in a loop of 'new HttpClient'
// don't register a typed client in a scope and capture it in a singleton
```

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

`AddStandardResilienceHandler()` (from `Microsoft.Extensions.Http.Resilience`) stacks five Polly strategies, outermost to innermost: a rate limiter (limits concurrent requests; defaults permit 1,000, queue 0), a total request timeout (30 s including retries), a retry (exponential backoff with jitter, base delay 2 s), a circuit breaker (30 s sampling window, 5 s break) and a per-attempt timeout (10 s). Retries and breaker trip on `HttpRequestException`, timeouts and transient status codes (5xx, 408, 429). By default it retries every HTTP method, which can be harmful for non-idempotent calls such as POST that insert data, so disable retries for those methods. `AddStandardHedgingHandler()` instead sends parallel attempts to the same or other endpoints when one is slow, using a pool of circuit breakers per URL authority. Custom pipelines use `AddResilienceHandler`, and configuration can reload dynamically.

Example: standard resilience pipeline.

```csharp
services.AddHttpClient("api").AddStandardResilienceHandler();   // rate limiter, total timeout, retry, circuit breaker, attempt timeout
services.AddHttpClient("api2").AddStandardHedgingHandler();      // parallel fallback requests for idempotent calls
```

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

Safe (no state change): GET, HEAD, OPTIONS, TRACE. Idempotent (repeating gives the same result): GET, PUT, DELETE, HEAD, OPTIONS, TRACE; POST and PATCH are not. Cacheable: GET and HEAD, and POST only with explicit freshness headers (very rare). `HttpClient` offers `GetAsync`, `PostAsync`, `PutAsync`, `PatchAsync`, `DeleteAsync` and `SendAsync` for HEAD/OPTIONS/TRACE. `System.Net.Http.Json` adds `GetFromJsonAsync`, `PostAsJsonAsync`, `ReadFromJsonAsync`. Call `EnsureSuccessStatusCode()` or check `IsSuccessStatusCode`, and dispose the response. `HttpClient` has no built-in response cache, so cache headers on the request do nothing by themselves.

Example: only retry safe/idempotent methods.

```csharp
using var resp = await http.GetAsync(url, ct);           // safe, idempotent, cacheable
resp.EnsureSuccessStatusCode();
await http.PutAsJsonAsync($"orders/{id}", dto, ct);      // idempotent: same result on repeat
await http.PostAsJsonAsync("orders", dto, ct);           // not idempotent: retry needs an idempotency key
```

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

Derive from `DelegatingHandler`, override `SendAsync`, and gate each call with a rate limiter (for example a `System.Threading.RateLimiting` limiter) before calling `base.SendAsync`; chain it into the client's handler pipeline. For connection-level control, `SocketsHttpHandler` exposes `ConnectCallback` (bind a local IP, set TCP keep-alive or other socket options, implement DNS round-robin, or return your own authenticated `SslStream` since .NET 7, for example to customise SNI), `SslOptions` (client certificates for mutual TLS, `CheckCertificateRevocationList`, server certificate validation callback) and `PooledConnectionLifetime`. HTTP/3 over QUIC (MsQuic) is requested with `HttpRequestMessage.Version = 3.0` and should be combined with a version policy that allows fallback, because many middleboxes do not support it. Migrating from `HttpWebRequest`/`ServicePointManager` maps to these handler properties.

Example: client-side limiter and TLS/connection settings.

```csharp
var limiter = new ConcurrencyLimiter(new() { PermitLimit = 10, QueueLimit = 100 });
var handler = new ClientSideRateLimitedHandler(limiter) { InnerHandler = new SocketsHttpHandler
{
    MaxConnectionsPerServer = 20,
    SslOptions = new() { EnabledSslProtocols = SslProtocols.Tls12 | SslProtocols.Tls13 }
}};
var http = new HttpClient(handler);
```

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

Neither `ZipArchive`, `TarReader` nor `ExtractToDirectory` limits total uncompressed size or entry count, and the streaming APIs do no path validation, so you must do it yourself: iterate entries manually and enforce a per-entry size limit and aggregate size and entry-count limits (zip bombs); validate entry names (control characters, reserved names) and canonicalise the destination path to block path traversal ("zip slip", `..\..\x`); handle symbolic/hard links; treat all metadata (sizes, permissions, timestamps, comments, extra fields, PAX attributes) as untrusted. Avoid `ZipArchiveMode.Update` for large inputs because it loads entry data into a `MemoryStream`. Use AES-256 rather than ZipCrypto for encrypted entries. On Unix only the nine rwx bits are applied, SetUID/SetGID/sticky are stripped, and the classes are not thread-safe.

Example: validate each entry path before writing (zip-slip).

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

A `Stream` abstracts a backing store (disk, memory, network); you compose streams by wrapping one in another (`FileStream` inside `CryptoStream`, `GZipStream`, `BufferedStream`, then `StreamReader`/`StreamWriter` or `BinaryReader`/`BinaryWriter`) so that each layer transforms the bytes (compress, encrypt, decode) without knowing the others. Always dispose (`using`/`await using`) and prefer the async methods (`ReadAsync`, `WriteAsync`) for I/O-bound work. Because I/O methods wrap OS calls, an OS error code is mapped to a specific exception where possible (`FileNotFoundException`, `DirectoryNotFoundException`, `UnauthorizedAccessException`, `PathTooLongException`), and everything else surfaces as the base `IOException` (for example a sharing violation, error 32, when a file is in use). Catch the specific types first and `IOException` last; also use the `Enumerate*` APIs for lazy directory listings.

Example: stream composition and exceptions.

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

Pipelines simplify high-performance streaming parsers: a `Pipe` links a `PipeWriter` (producer) and `PipeReader` (consumer) with pooled buffers, so the parser reads from `ReadOnlySequence<byte>` without copying and without hand-written buffer management. **Backpressure and flow control:** when unread data exceeds the pause threshold, `FlushAsync` blocks the writer until the reader catches up (resume threshold). After parsing, call `reader.AdvanceTo(consumed, examined)`: `consumed` is what you finished with (memory may be released), `examined` is how far you looked; if nothing is complete, pass `buffer.Start` as consumed and `buffer.End` as examined so the next `ReadAsync` waits for more data. Common bugs: wrong positions re-read data or hang; ignoring the last segment when `IsCompleted` loses data; looping forever if `IsCompleted` but no full message; returning memory from a buffer after `AdvanceTo` (memory corruption, copy first). Writers must not assume `GetSpan`/`GetMemory` return the same size buffer each time.

Example: `consumed` vs `examined` in a pipe reader loop.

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

`ReadOnlySequence<T>` represents data that may span multiple non-contiguous buffers (a linked list of `ReadOnlyMemory<T>` segments), so positions are `SequencePosition` values rather than integers; empty segments are legal. Enumerate segments, or use `SequenceReader<T>` to read bytes, numbers (for example a big-endian length prefix) or delimited text across segment boundaries. **Memory-mapped files** map a file's contents into virtual memory so one or more processes can read and write it with pointer-like access: *persisted* maps (`CreateFromFile`) are backed by a disk file and saved when the last process closes it; *non-persisted* maps (`CreateNew`, `CreateOrOpen`) are shared memory that disappears when the last process exits; processes share a map by a common name. Use them for very large files or inter-process communication.

Example: parsing across segments and mapping a file.

```csharp
var seq = new SequenceReader<byte>(buffer);
if (seq.TryReadTo(out ReadOnlySpan<byte> line, (byte)'\n')) Handle(line);

using var mmf = MemoryMappedFile.CreateFromFile(path, FileMode.Open);
using var view = mmf.CreateViewAccessor();
int first = view.ReadInt32(0);
```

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

Hosted services registered with `AddHostedService` are singletons and no scope exists by default, so create one with `IServiceScopeFactory.CreateAsyncScope()` (async-disposable) per unit of work and resolve the scoped services from it. Since .NET 6, `HostOptions.BackgroundServiceExceptionBehavior` controls what happens when `ExecuteAsync` throws: `StopHost` (default) logs the error and stops the host, `Ignore` keeps the host running. Run as a Windows Service with `Microsoft.Extensions.Hosting.WindowsServices` (`UseWindowsService`), publish as a single-file executable, create it with `sc.exe`, and logs go to the Event Log (configure service recovery options so the SCM restarts a stopped host). Handle `OperationCanceledException` for graceful stop and wrap loop bodies in try/catch.

Example: scope per iteration and exception behaviour.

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

**Keywords:** `BackgroundService, CreateAsyncScope, BackgroundServiceExceptionBehavior, UseWindowsService, Worker Service, graceful stop`

**Follow-ups:**

-   Why is an unhandled exception in `ExecuteAsync` dangerous with the default behaviour?
-   How would you run a periodic job inside a worker?

## dn-io-112 --- What is System.Threading.Channels and when would you use it?

**question_id:** `dn-io-112`\
**topic_id:** `dn-io`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What is System.Threading.Channels and when would you use it?

**Answer**

`Channel<T>` is an asynchronous, thread-safe producer/consumer queue. Create one with `Channel.CreateUnbounded<T>()` or `Channel.CreateBounded<T>(options)`; bounded channels apply backpressure with a `BoundedChannelFullMode` (`Wait`, `DropOldest`, `DropNewest`, `DropWrite`). Producers use `Writer.WriteAsync`/`TryWrite` and `Writer.Complete()`; consumers use `Reader.ReadAllAsync()` (an `IAsyncEnumerable<T>`) or `WaitToReadAsync` plus `TryRead`. Use it to decouple an ingest path from a `BackgroundService` consumer (for example a request handler queues work for a worker) without `BlockingCollection`'s blocking threads. Set `SingleReader`/`SingleWriter` for extra speed, and prefer bounded channels in services so a slow consumer cannot exhaust memory.

Example: a bounded channel for producers and consumers.

```csharp
var ch = Channel.CreateBounded<Job>(new BoundedChannelOptions(100) { FullMode = BoundedChannelFullMode.Wait });
await ch.Writer.WriteAsync(job, ct);           // backpressure when full
ch.Writer.Complete();
await foreach (var j in ch.Reader.ReadAllAsync(ct)) await Process(j);
```

**Keywords:** `Channel, producer consumer, bounded channel, backpressure, ReadAllAsync, BoundedChannelFullMode, BackgroundService`

**Follow-ups:**

-   How does `Channel<T>` differ from `BlockingCollection<T>` and `ConcurrentQueue<T>`?
-   How do you signal completion and propagate errors to consumers?
