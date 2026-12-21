# TOPIC --- Hosting, Configuration, Logging and Caching
**topic_id:** `dn-hosting`
**priority:** `Core`

## dn-hosting-001 --- How does the Generic Host work and how do you build worker services?

**question_id:** `dn-hosting-001`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does the .NET Generic Host work, and how do you build a reliable worker service with BackgroundService?

**Answer**

The **Generic Host** (`Host.CreateApplicationBuilder`) is the app shell that wires **dependency injection, configuration, logging**, options and the lifetime of **hosted services**.

ASP.NET Core is a hosted service on top of it. A **worker service** runs long-lived background work: derive from `BackgroundService` and implement `ExecuteAsync(CancellationToken)` (or implement `IHostedService` for start/stop hooks).

Rules: honour the stoppingToken (graceful shutdown within `HostOptions.ShutdownTimeout`), catch and log exceptions inside the loop (an unhandled exception stops the host by default - `BackgroundServiceExceptionBehavior`), use **scoped services via `IServiceScopeFactory`** (a hosted service is a singleton), use `PeriodicTimer` instead of `Task.Delay` loops for schedules, and apply backpressure with `Channel<T>`.

The same host runs as a Windows Service (`AddWindowsService`), systemd daemon (`AddSystemd`), container or Azure worker.

**Real-world example** — a queue-draining worker using a scope per message and a periodic timer.

```csharp
public sealed class OutboxPublisher(IServiceScopeFactory scopes, ILogger<OutboxPublisher> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(5));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                await using var scope = scopes.CreateAsyncScope();
                var outbox = scope.ServiceProvider.GetRequiredService<IOutbox>();
                await outbox.PublishPendingAsync(batchSize: 100, stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { }
            catch (Exception ex) { log.LogError(ex, "Outbox publish failed; will retry on next tick."); }
        }
    }
}

var builder = Host.CreateApplicationBuilder(args);
builder.Services.AddHostedService<OutboxPublisher>();
builder.Services.Configure<HostOptions>(o => o.ShutdownTimeout = TimeSpan.FromSeconds(30));
await builder.Build().RunAsync();
```

**Example walkthrough.** Cancelling the token requests cooperation. A dependency that never receives or checks it can keep working after the caller has stopped waiting.

**Official documentation**

- [.NET Generic Host](https://learn.microsoft.com/en-us/dotnet/core/extensions/generic-host)

**Keywords:** `Generic Host, BackgroundService, IHostedService, worker service, PeriodicTimer, graceful shutdown, scoped services`

**Follow-ups:**

-   Why can't a BackgroundService inject a scoped DbContext directly?
-   What happens to the host when ExecuteAsync throws?
-   How do you run the same worker as a Windows Service and in a container?

## dn-hosting-002 --- How do configuration providers and the options pattern (IOptions, IOptionsSnapshot, IOptionsMonitor) work, and how do you validate options?

**question_id:** `dn-hosting-002`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do configuration providers and the options pattern (IOptions, IOptionsSnapshot, IOptionsMonitor) work, and how do you validate options at startup?

**Answer**

`IConfiguration` merges **providers** in order - later wins: `appsettings.json`, `appsettings.{Environment}.json`, user secrets (development), environment variables (`Section__Key`), command line, plus Azure App Configuration/Key Vault.

Bind sections to strongly typed classes with the **options pattern**. Lifetimes: `IOptions<T>` is a singleton snapshot read once; `IOptionsSnapshot<T>` is scoped and recomputed per request (reloads between requests); `IOptionsMonitor<T>` is a singleton that always returns the current value and raises `OnChange` - the one for singletons/background services. **Validate** with data annotations or `IValidateOptions<T>` and call `ValidateOnStart()` so misconfiguration fails the deployment instead of the first request; .NET 8+ adds **source-generated validation** (`[OptionsValidator]`).

Keep secrets out of files (Key Vault, user secrets), keep options small and per feature, and never inject `IConfiguration` everywhere.

**Real-world example** — validated options that fail fast at startup.

```csharp
public sealed class PaymentOptions
{
    public const string Section = "Payments";
    [Required, Url] public string BaseUrl { get; init; } = "";
    [Range(1, 120)] public int TimeoutSeconds { get; init; } = 30;
    [Required, MinLength(16)] public string ApiKey { get; init; } = "";
}

builder.Services.AddOptions<PaymentOptions>()
    .Bind(builder.Configuration.GetSection(PaymentOptions.Section))
    .ValidateDataAnnotations()
    .Validate(o => !o.BaseUrl.Contains("sandbox") || builder.Environment.IsDevelopment(), "Sandbox URL in production")
    .ValidateOnStart();

public sealed class PaymentClient(IOptionsMonitor<PaymentOptions> options)
{
    public Uri Endpoint => new(options.CurrentValue.BaseUrl);   // sees reloads
}
```

**Official documentation**

- [Options](https://learn.microsoft.com/en-us/dotnet/core/extensions/options)

**Keywords:** `configuration, options pattern, IOptionsMonitor, IOptionsSnapshot, ValidateOnStart, user secrets, environment variables, IValidateOptions`

**Follow-ups:**

-   Which options interface can a singleton service use to see config reloads?
-   How do nested keys map to environment variables?
-   Where should the API key actually live in production?

## dn-hosting-003 --- How do you do fast, structured logging with LoggerMessage source generation, scopes and sampling?

**question_id:** `dn-hosting-003`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you do fast, structured logging in .NET with compile-time LoggerMessage source generation, scopes and sampling?

**Answer**

`ILogger<T>` writes **structured** events: a message template with named placeholders (`{OrderId}`) - never string interpolation, which destroys structure and allocates even when the level is off.

The **`[LoggerMessage]`** source generator creates high-performance, allocation-free logging methods with level checks, typed parameters and stable event ids. **Scopes** (`BeginScope`) attach properties (tenant, correlation id) to all logs inside; OpenTelemetry/Activity adds trace ids automatically.

Providers: console, debug, EventSource, and OpenTelemetry/Application Insights/Serilog sinks. Control volume with category-level filters in configuration, **log sampling and buffering** (.NET 9+) to keep a fraction of high-volume logs or buffer debug logs until an error occurs, and redaction (`Microsoft.Extensions.Compliance`) so PII never reaches sinks.

Log at the right level, include ids not payloads, and never log secrets.

**Real-world example** — generated log methods and a scope with the tenant.

```csharp
public sealed partial class OrderProcessor(ILogger<OrderProcessor> logger)
{
    [LoggerMessage(EventId = 1001, Level = LogLevel.Information, Message = "Processing order {OrderId} for tenant {TenantId}")]
    private partial void LogProcessing(Guid orderId, string tenantId);

    [LoggerMessage(EventId = 1002, Level = LogLevel.Warning, Message = "Payment retry {Attempt} for order {OrderId}")]
    private partial void LogRetry(int attempt, Guid orderId, Exception ex);

    public async Task ProcessAsync(Order order)
    {
        using var scope = logger.BeginScope(new Dictionary<string, object> { ["TenantId"] = order.TenantId });
        LogProcessing(order.Id, order.TenantId);
        // ...
    }
}
```

**Official documentation**

- [Logging](https://learn.microsoft.com/en-us/dotnet/core/extensions/logging/overview)

**Keywords:** `ILogger, structured logging, LoggerMessage, source generator, log scopes, log sampling, redaction, message template`

**Follow-ups:**

-   Why is string interpolation in log calls an anti-pattern?
-   How do you keep debug logs available only when an error occurs?
-   How do you stop PII from reaching the log sink?

## dn-hosting-004 --- How do IMemoryCache, IDistributedCache and HybridCache differ?

**question_id:** `dn-hosting-004`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Comparison / Practical`

**Question**

How do IMemoryCache, IDistributedCache and HybridCache differ, and what is cache stampede protection?

**Answer**

`IMemoryCache` is an in-process cache: fastest, but per instance (inconsistent across a scaled-out API) and lost on restart; it supports size limits, absolute/sliding expiration and eviction callbacks. `IDistributedCache` (Redis, SQL Server, Cosmos) is shared across instances but works on `byte[]`/string with serialization and network latency. **`HybridCache`** (.NET 9) combines **L1 (memory) + L2 (distributed)** behind one API `GetOrCreateAsync(key, factory)` with serialization, tags for invalidation, and built-in **stampede protection**: when a hot key expires and many requests arrive, only one factory call runs and the others wait for its result.

Rules: cache immutable or copied data, choose keys including tenant/user/version, set expirations deliberately, and decide an invalidation strategy (TTL, tags, events). Do not cache user-specific secrets in shared caches without scoping; beware stale data and caching failures.

**Real-world example** — HybridCache with Redis as the second level and tag-based invalidation.

```csharp
builder.Services.AddStackExchangeRedisCache(o => o.Configuration = builder.Configuration.GetConnectionString("Redis"));
builder.Services.AddHybridCache(o =>
{
    o.DefaultEntryOptions = new HybridCacheEntryOptions { Expiration = TimeSpan.FromMinutes(10), LocalCacheExpiration = TimeSpan.FromMinutes(2) };
});

public sealed class ProductService(HybridCache cache, IProductRepository repo)
{
    public ValueTask<ProductDto> GetAsync(int id, CancellationToken ct) =>
        cache.GetOrCreateAsync($"product:{id}",
            async token => await repo.LoadAsync(id, token),
            tags: ["products", $"product:{id}"], cancellationToken: ct);

    public ValueTask InvalidateAsync(int id, CancellationToken ct) => cache.RemoveByTagAsync($"product:{id}", ct);
}
```

**Example walkthrough.** Cancelling the token requests cooperation. A dependency that never receives or checks it can keep working after the caller has stopped waiting.

**Official documentation**

- [HybridCache](https://learn.microsoft.com/en-us/aspnet/core/performance/caching/hybrid)

**Keywords:** `HybridCache, IMemoryCache, IDistributedCache, Redis, cache stampede, L1 L2 cache, tags, expiration`

**Follow-ups:**

-   What is a cache stampede and how does HybridCache prevent it?
-   How do you invalidate a cached entry across all instances?
-   When is a cache the wrong fix for a slow query?

## dn-hosting-005 --- How do you add resilience with Microsoft.Extensions.Resilience and Polly v8?

**question_id:** `dn-hosting-005`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you add resilience to HTTP calls and other dependencies with Microsoft.Extensions.Resilience and Polly v8?

**Answer**

Polly v8 uses **resilience pipelines** composed of strategies: **retry** (with exponential backoff and jitter), **circuit breaker**, **timeout**, **hedging**, **rate limiter** and **fallback**. `Microsoft.Extensions.Http.Resilience` integrates them with `HttpClientFactory`: `AddStandardResilienceHandler()` adds a vetted pipeline (rate limiter, total timeout, retry, circuit breaker, per-attempt timeout) and `AddResilienceHandler` builds custom ones.

For non-HTTP code register a pipeline with `AddResiliencePipeline` and resolve `ResiliencePipelineProvider`. Principles: retry only **transient** failures and **idempotent** operations, bound total time, add jitter to avoid thundering herds, break the circuit to protect a failing dependency, and emit telemetry (metrics) for every strategy.

Retrying a non-idempotent POST can duplicate side effects - use idempotency keys.

**Real-world example** — the standard HTTP pipeline plus a custom pipeline for a database call.

```csharp
builder.Services.AddHttpClient<InventoryClient>(c => c.BaseAddress = new Uri("https://inventory.internal"))
    .AddStandardResilienceHandler(o =>
    {
        o.Retry.MaxRetryAttempts = 3;
        o.AttemptTimeout.Timeout = TimeSpan.FromSeconds(5);
        o.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(20);
    });

builder.Services.AddResiliencePipeline("db-read", pipeline => pipeline
    .AddRetry(new RetryStrategyOptions { MaxRetryAttempts = 3, BackoffType = DelayBackoffType.Exponential, UseJitter = true,
        ShouldHandle = new PredicateBuilder().Handle<SqlException>(e => e.IsTransient) })
    .AddTimeout(TimeSpan.FromSeconds(10)));

// usage
var pipeline = provider.GetPipeline("db-read");
var rows = await pipeline.ExecuteAsync(async ct => await repo.QueryAsync(ct), cancellationToken);
```

**Official documentation**

- [HTTP resilience](https://learn.microsoft.com/en-us/dotnet/core/resilience/http-resilience)

**Keywords:** `Polly, resilience pipeline, retry, circuit breaker, hedging, timeout, AddStandardResilienceHandler, jitter, idempotency`

**Follow-ups:**

-   Why add jitter to exponential backoff?
-   When does hedging help and when does it hurt?
-   How do you make a retried POST safe?

## dn-hosting-101 --- What problem does dependency injection solve, and how does the built-in .NET container work?

**question_id:** `dn-hosting-101`\
**topic_id:** `dn-hosting`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What problem does dependency injection solve, and how does the built-in .NET container work?

**Answer**

DI is a technique for Inversion of Control between a class and its dependencies. A class that does `new MessageWriter()` is hard-wired to one implementation, so swapping it means editing the class, any nested dependencies must be configured by that class, and it is hard to unit test because you cannot substitute a mock.

With DI you depend on an abstraction (`IMessageWriter`), register the mapping in an `IServiceCollection` at start-up, build an `IServiceProvider`, and receive the dependency through the constructor.

The container creates the instance and disposes it when it is no longer needed. `Host.CreateApplicationBuilder` / `WebApplication.CreateBuilder` wire this up for you and register framework services such as `ILogger<T>`, `IOptions<T>` and `IServiceScopeFactory`.

**Real-world example**

```csharp
var builder = Host.CreateApplicationBuilder(args);
builder.Services.AddHostedService<Worker>();
builder.Services.AddSingleton<IMessageWriter, MessageWriter>();
using IHost host = builder.Build();
host.Run();

public interface IMessageWriter { void Write(string text); }
public sealed class MessageWriter : IMessageWriter
{
    public void Write(string text) => Console.WriteLine(text);
}
public sealed class Worker(IMessageWriter writer) : BackgroundService
{
    protected override Task ExecuteAsync(CancellationToken stoppingToken)
    {
        writer.Write("Worker started");
        return Task.CompletedTask;
    }
}
```

**Example walkthrough.** Cancelling the token requests cooperation. A dependency that never receives or checks it can keep working after the caller has stopped waiting.

**Official documentation**

- [Dependency injection in .NET](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/overview)

**Keywords:** `dependency injection, IoC, IServiceCollection, IServiceProvider, constructor injection, ServiceDescriptor`

**Follow-ups:**

-   Why is `ILogger<T>` resolvable without registering every `ILogger<Foo>`? (open generics)
-   What does "service" mean in DI terminology?
-   When would you use `ActivatorUtilities` instead of the container?

## dn-hosting-102 --- Explain transient, scoped and singleton lifetimes and the thread-safety implications of each.

**question_id:** `dn-hosting-102`\
**topic_id:** `dn-hosting`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

Explain transient, scoped and singleton lifetimes and the thread-safety implications of each.

**Answer**

**Transient** services are created every time they are requested and disposed at the end of the request/scope; they cost an allocation per resolution. **Scoped** services are created once per scope (per HTTP request in ASP.NET Core) and disposed with it; `AddDbContext` registers `DbContext` as scoped. **Singleton** services are created on first request (or supplied as an instance) and live until the root provider is disposed, so they must be thread-safe and mindful of memory. Resolving from the container or a scope is thread-safe, but the resolved instance is not automatically thread-safe: singletons are shared by all threads, and transient/scoped instances must not be shared across concurrent threads unless designed for it. Let the container own singleton lifetime; do not implement the singleton pattern yourself or dispose container-resolved services manually.

**Real-world example** the three lifetimes.

```csharp
services.AddTransient<IGuidMaker, GuidMaker>();   // new instance per resolve
services.AddScoped<AppDbContext>();               // one per request/scope, not thread-safe
services.AddSingleton<IClock, SystemClock>();     // one per container: must be thread-safe
```

**Example walkthrough.** Resolve the service twice in one request and once in another. The first two resolutions share an instance and the next scope gets its own.

**Official documentation**

- [Service lifetimes](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/service-lifetimes)

**Keywords:** `transient, scoped, singleton, AddScoped, AddSingleton, thread safety, disposal, DbContext`

**Follow-ups:**

-   Which lifetime combinations are safe (singleton to scoped, scoped to singleton)?
-   Who disposes a service you registered as an existing instance?

## dn-hosting-103 --- What is the captive dependency problem and how does scope validation catch it?

**question_id:** `dn-hosting-103`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is the captive dependency problem and how does scope validation catch it?

**Answer**

A captive dependency is a scoped (or transient) service injected into a singleton, or a scoped service resolved from the root provider. The scoped service is then only disposed by the root container at shutdown, so its lifetime is effectively promoted to singleton and it keeps stale state (for example a `DbContext`) across requests.

When an app runs in the Development environment and uses `CreateApplicationBuilder`/`CreateDefaultBuilder`, scope validation is on: it throws if a scoped service is resolved from the root provider or injected into a singleton.

You can enable it explicitly with `ValidateScopes`/`ValidateOnBuild`. The legal directions are singleton into scoped/transient, and scoped into scoped/transient. If a singleton genuinely needs a scoped service, inject `IServiceScopeFactory` and create an explicit scope.

**Real-world example** a singleton capturing a scoped service, caught by scope validation.

```csharp
services.AddScoped<AppDbContext>();
services.AddSingleton<Report>();               // Report(AppDbContext db): captive dependency

builder.Host.UseDefaultServiceProvider(o => { o.ValidateScopes = true; o.ValidateOnBuild = true; });
```

**Example walkthrough.** Resolve the service twice in one request and once in another. The first two resolutions share an instance and the next scope gets its own.

**Official documentation**

- [Service lifetimes](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/service-lifetimes)

**Keywords:** `captive dependency, scope validation, ValidateScopes, ValidateOnBuild, IServiceScopeFactory, lifetime mismatch`

**Follow-ups:**

-   Why is scope validation only on by default in Development?
-   How does `ValidateOnBuild` differ from `ValidateScopes`?

## dn-hosting-104 --- How do you run a recurring job in a BackgroundService without overlap or drift?

**question_id:** `dn-hosting-104`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you run a recurring job inside a `BackgroundService` so runs never overlap, do not drift, stop promptly on shutdown and can be unit-tested?

**Answer**

Use `PeriodicTimer` and await the work inside the loop: `while (await timer.WaitForNextTickAsync(ct)) { await RunOnceAsync(ct); }`. Because the next tick is only awaited after the work completes, runs **never overlap**.

If a run takes longer than the period, the missed ticks **coalesce into one** instead of queuing up, so the job does not fire repeatedly to catch up. Ticks follow the timer's schedule rather than "period after the last run finished", so the loop does not drift.

Pass the `stoppingToken` so shutdown cancels the wait and the work. Catch and log exceptions inside each iteration, because an unhandled exception in `ExecuteAsync` stops the host by default (`BackgroundServiceExceptionBehavior.StopHost`).

For tests, inject `TimeProvider` (`new PeriodicTimer(period, timeProvider)` on .NET 8+) and advance a `FakeTimeProvider` instead of sleeping. A `PeriodicTimer` runs in **every** replica; when several instances must not run the same job, add a distributed lock or move to a scheduler such as Hangfire or Quartz.NET.

**Real-world example** — a five-minute cleanup job that survives failures and is testable.

```csharp
public sealed class CleanupService(IServiceScopeFactory scopes, TimeProvider clock, ILogger<CleanupService> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(5), clock);
        do
        {
            try
            {
                await using var scope = scopes.CreateAsyncScope();
                await scope.ServiceProvider.GetRequiredService<ICleanup>().RunAsync(stoppingToken);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                log.LogError(ex, "Cleanup run failed; will retry on the next tick");
            }
        } while (await timer.WaitForNextTickAsync(stoppingToken));
    }
}
// Test: var fake = new FakeTimeProvider(); start the service; fake.Advance(TimeSpan.FromMinutes(5)); assert a second run.
```

**Example walkthrough.** Cancelling the token requests cooperation. A dependency that never receives or checks it can keep working after the caller has stopped waiting.

**Official documentation**

- [PeriodicTimer](https://learn.microsoft.com/en-us/dotnet/api/system.threading.periodictimer)
- [Background tasks with hosted services in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/host/hosted-services)

**Keywords:** `PeriodicTimer, BackgroundService, recurring job, TimeProvider, FakeTimeProvider, graceful shutdown`

**Follow-ups:**

- How would you stop two replicas from running the same cleanup at the same time?
- Why is `Task.Delay` in a loop a worse choice than `PeriodicTimer` for a fixed schedule?

## dn-hosting-105 --- How does the container choose a constructor when a type has several?

**question_id:** `dn-hosting-105`\
**topic_id:** `dn-hosting`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

How does the container choose a constructor when a type has several?

**Answer**

The container needs a public constructor and picks the one with the most parameters whose types are all resolvable from the container. If that choice is ambiguous (for example `ctor(ILogger<T>)` and `ctor(IOptions<TOpt>)` are both resolvable and neither is a superset of the other), it throws an exception, so provide one constructor that accepts both.

Arguments that the container cannot supply are allowed only if they have default values. `ActivatorUtilities` creates objects that are not registered in the container; it requires that exactly one applicable constructor exists.

**Real-world example** the container picks the constructor with the most resolvable parameters.

```csharp
public class Mailer
{
    public Mailer(ILogger<Mailer> log) { }
    public Mailer(ILogger<Mailer> log, IOptions<MailOptions> opt) { }   // chosen if both are registered
}

[ActivatorUtilitiesConstructor] // explicit choice when ambiguous
public Mailer(IClock clock) { }
```

**Official documentation**

- [Dependency injection in .NET](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/overview)

**Keywords:** `constructor selection, ambiguous constructors, ActivatorUtilities, default parameters, DI-resolvable`

**Follow-ups:**

-   What does `[ActivatorUtilitiesConstructor]` do?
-   How would you resolve a type needing both a registered service and a runtime value?

## dn-hosting-106 --- How do you register multiple implementations of one interface, and what do TryAdd and TryAddEnumerable do?

**question_id:** `dn-hosting-106`\
**topic_id:** `dn-hosting`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do you register multiple implementations of one interface, and what do TryAdd and TryAddEnumerable do?

**Answer**

Any `Add{Lifetime}` method can be called repeatedly with the same service type. Resolving the single service `IMessageWriter` returns the last registration, while resolving `IEnumerable<IMessageWriter>` returns all of them in registration order. `TryAdd{Lifetime}` registers only when the service type has no registration yet, so a library can supply a default that applications override. `TryAddEnumerable(ServiceDescriptor)` registers only when that exact service-and-implementation pair is not already present, so a library can add its implementation to a collection without registering it twice.

Registration order does not matter except among multiple implementations of the same type. Methods without an explicit service type (`AddSingleton<Foo>()`) cannot register different implementations because service and implementation type are the same.

**Real-world example** multiple implementations, `TryAdd` and `TryAddEnumerable`.

```csharp
services.AddSingleton<IValidator, EmailValidator>();
services.AddSingleton<IValidator, PhoneValidator>();       // IEnumerable<IValidator> gets both, a single IValidator gets the last

services.TryAddSingleton<IClock, SystemClock>();           // no-op if IClock already registered
services.TryAddEnumerable(ServiceDescriptor.Singleton<IValidator, EmailValidator>()); // skips exact duplicates
```

**Example walkthrough.** Two requests can reach the same instance at once. Mutable per-request fields would let one request affect the other.

**Official documentation**

- [Dependency injection in .NET](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/overview)

**Keywords:** `TryAdd, TryAddEnumerable, IEnumerable injection, last registration wins, ServiceDescriptor, library registration`

**Follow-ups:**

-   Which registration does a plain constructor parameter of `IMessageWriter` receive?
-   Why do libraries prefer `TryAddEnumerable`?

## dn-hosting-107 --- What are keyed services and what is KeyedService.AnyKey?

**question_id:** `dn-hosting-107`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are keyed services and what is KeyedService.AnyKey?

**Answer**

Keyed services (.NET 8+) let you register several implementations of one interface under different keys and resolve one by key, instead of writing a factory. Register with `AddKeyedSingleton<IMessageWriter, QueueMessageWriter>("queue")` and consume with `[FromKeyedServices("queue")] IMessageWriter writer` or `GetKeyedService<T>(key)`.

The key can be any object whose type implements `Equals` correctly, not just a string. `KeyedService.AnyKey` registers a fallback that matches any key without an explicit registration, and passing it to `GetKeyedServices<T>` returns all services registered with a specific key.

From .NET 10, calling the singular `GetKeyedService` with `AnyKey` throws `InvalidOperationException`.

**Real-world example**

```csharp
services.AddKeyedSingleton<ICache>(KeyedService.AnyKey, (sp, key) => new DefaultCache(key?.ToString() ?? "unknown"));
services.AddKeyedSingleton<ICache>("premium", new PremiumCache());
var basic = provider.GetKeyedService<ICache>("basic");   // DefaultCache("basic")
```

**Official documentation**

- [Dependency injection in .NET](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/overview)

**Keywords:** `keyed services, FromKeyedServices, AddKeyedSingleton, AnyKey, GetKeyedService, .NET 8`

**Follow-ups:**

-   When would you choose keyed services over a factory or strategy dictionary?
-   What breaks in .NET 10 for `AnyKey` lookups?

## dn-hosting-108 --- In what order do the default configuration providers load, and which value wins when the same key appears in several?

**question_id:** `dn-hosting-108`\
**topic_id:** `dn-hosting`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

In what order do the default configuration providers load, and which value wins when the same key appears in several?

**Answer**

`IConfiguration` is a read-only, unified view over one or more providers; later providers override earlier ones. With `Host.CreateApplicationBuilder` the app configuration is loaded in this order: `appsettings.json`, `appsettings.{Environment}.json`, Secret Manager (Development only), environment variables, then command-line arguments.

So an environment variable overrides the JSON files and user secrets, and a command-line argument overrides everything. Host configuration (content root, environment name) is read separately from `DOTNET_`-prefixed environment variables and the command line.

Hierarchy uses the `:` delimiter (`Logging:LogLevel:Default`); in environment variables use `__` because `:` is not valid everywhere. Variables in `launchSettings.json` override system environment variables.

**Real-world example** default order, later providers win.

```csharp
// appsettings.json -> appsettings.{Environment}.json -> user secrets (Development)
// -> environment variables -> command-line arguments
var builder = WebApplication.CreateBuilder(args);
string? cs = builder.Configuration["ConnectionStrings:Db"];   // env var: ConnectionStrings__Db
// dotnet run --ConnectionStrings:Db="..."   overrides everything above
```

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [Configuration providers](https://learn.microsoft.com/en-us/dotnet/core/extensions/configuration-providers)

**Keywords:** `IConfiguration, provider order, appsettings, environment variables, user secrets, command line, override`

**Follow-ups:**

-   How do you write a hierarchical key as an environment variable?
-   Which command-line forms are accepted (`--key value`, `/key value`, `key=value`)?
-   Can you write values back to configuration?

## dn-hosting-109 --- How are Azure connection-string environment variables and key-per-file configuration handled?

**question_id:** `dn-hosting-109`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How are Azure connection-string environment variables and key-per-file configuration handled?

**Answer**

The environment variable provider has special rules for connection strings: variables prefixed `SQLCONNSTR_`, `SQLAZURECONNSTR_`, `MYSQLCONNSTR_` or `CUSTOMCONNSTR_` (more prefixes recognised from .NET 10) are converted to `ConnectionStrings:{name}` plus a provider entry, which is how Azure App Service connection strings reach `GetConnectionString`.

The key-per-file provider treats each file in a directory as a key (file name) and value (file content), which suits Docker/Kubernetes secrets mounted as files. The memory provider holds an in-memory dictionary, useful in tests.

All are layered like any other provider, so order decides precedence.

**Real-world example** Azure prefixes and key-per-file.

```csharp
// App Service env var: SQLAZURECONNSTR_Main  ->  ConnectionStrings:Main
// Kubernetes secret mounted as /run/secrets/Db__Password (one file per key)
builder.Configuration.AddKeyPerFile("/run/secrets", optional: true);
```

**Official documentation**

- [Configuration providers](https://learn.microsoft.com/en-us/dotnet/core/extensions/configuration-providers)

**Keywords:** `connection strings, SQLCONNSTR, key-per-file, Docker secrets, memory provider, App Service settings`

**Follow-ups:**

-   Why prefer a mounted secret file over an environment variable for secrets?
-   How would you test code that reads `IConfiguration`?

## dn-hosting-110 --- What are the gotchas of the configuration binder, and what does the configuration source generator add?

**question_id:** `dn-hosting-110`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are the gotchas of the configuration binder, and what does the configuration source generator add?

**Answer**

Binder behaviour to know: binding to a dictionary whose value is a mutable collection extends existing values on repeated binds instead of replacing them; dictionary keys containing `:` are read as hierarchy paths; `IReadOnlyList<T>`/`IReadOnlyDictionary` targets are not supported because the binder cannot populate them; since .NET 7 a type with a single public parameterised constructor can be bound, so immutable records work; .NET 11 adds `ConfigurationIgnoreAttribute` to skip a property.

Since .NET 8 the configuration binding source generator intercepts `Bind`/`Get` call sites and generates binding code at compile time, avoiding reflection so it is trim- and Native AOT-friendly (`<EnableConfigurationBindingGenerator>`).

**Real-world example** binding and the source generator.

```csharp
var opt = builder.Configuration.GetSection("Mail").Get<MailOptions>();     // properties need public setters, missing keys leave defaults
builder.Services.Configure<MailOptions>(builder.Configuration.GetSection("Mail"));

// <PropertyGroup><EnableConfigurationBindingGenerator>true</EnableConfigurationBindingGenerator></PropertyGroup>
// emits reflection-free binding code for trimming and Native AOT
```

**Official documentation**

- [Options pattern](https://learn.microsoft.com/en-us/dotnet/core/extensions/options)

**Keywords:** `configuration binder, Bind, Get<T>, source generator, Native AOT, trimming, records`

**Follow-ups:**

-   Why is reflection-based binding a problem for Native AOT?
-   How would you bind a typed section into an immutable record?

## dn-hosting-111 --- How do named options, post-configuration and IValidateOptions work together?

**question_id:** `dn-hosting-111`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do named options, post-configuration and IValidateOptions work together?

**Answer**

Named options let several configuration sections bind to the same options type (`AddOptions<T>("primary")`, retrieved with `IOptionsSnapshot<T>.Get("primary")`); names are case-sensitive. `OptionsBuilder<T>` is the fluent API: it carries the name once and exposes `Bind`, `Configure` with injected services, `ValidateDataAnnotations` and `Validate`. `IPostConfigureOptions<T>` runs after all `IConfigureOptions<T>` so it can override values. `IValidateOptions<T>` holds complex validation that data annotations cannot express.

Data annotations validate only the top-level properties unless you add `[ValidateObjectMembers]`/`[ValidateEnumeratedItems]`. For fail-fast start-up use `ValidateOnStart()`. The options validation source generator (.NET 8) emits compile-time validators so no reflection is needed.

**Real-world example** named options, post-configure and validation.

```csharp
services.AddOptions<MailOptions>("primary").Bind(config.GetSection("Mail:Primary"))
    .ValidateDataAnnotations().ValidateOnStart();
services.PostConfigure<MailOptions>("primary", o => o.Host = o.Host.Trim());

class MailValidator : IValidateOptions<MailOptions>
{
    public ValidateOptionsResult Validate(string? name, MailOptions o) =>
        o.Port is > 0 and < 65536 ? ValidateOptionsResult.Success : ValidateOptionsResult.Fail("Port out of range");
}
var mail = monitor.Get("primary");   // IOptionsMonitor<MailOptions>
```

**Official documentation**

- [Options pattern](https://learn.microsoft.com/en-us/dotnet/core/extensions/options)

**Keywords:** `named options, OptionsBuilder, IPostConfigureOptions, IValidateOptions, ValidateOnStart, ValidateObjectMembers`

**Follow-ups:**

-   Why does `IOptionsSnapshot<T>` recompute options for every scope?
-   When is `ValidateOnStart` essential?

## dn-hosting-112 --- What do you need to know when exposing options from a reusable library?

**question_id:** `dn-hosting-112`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What do you need to know when exposing options from a reusable library?

**Answer**

Register via an `Add{Service}` extension method on `IServiceCollection`, placed in the `Microsoft.Extensions.DependencyInjection` namespace, in a static class named `{Type}Extensions`.

Offer several overloads: an `Action<TOptions>` delegate, an `IConfiguration` section (scoped with `GetSection`), a section path string, or an options instance. Expose `PostConfigure` so consumers can override values after all `Configure` calls.

Use `TryAdd*` so consumers can replace your defaults, and validate options on start.

**Real-world example** a library extension method that exposes options.

```csharp
public static IServiceCollection AddMyLib(this IServiceCollection s, Action<MyLibOptions>? configure = null)
{
    var b = s.AddOptions<MyLibOptions>().ValidateOnStart();
    if (configure is not null) b.Configure(configure);
    s.TryAddSingleton<IMyLib, MyLib>();   // don't override the host's registrations
    return s;
}
```

**Example walkthrough.** Two requests can reach the same instance at once. Mutable per-request fields would let one request affect the other.

**Official documentation**

- [Options pattern](https://learn.microsoft.com/en-us/dotnet/core/extensions/options)

**Keywords:** `library authors, AddXxx extension, IConfiguration overload, PostConfigure, TryAdd, naming conventions`

**Follow-ups:**

-   Why put extension methods in the Microsoft.Extensions.DependencyInjection namespace?
-   How do you let consumers replace one of your internal services?

## dn-hosting-113 --- How does log filtering work: categories, levels and rule selection?

**question_id:** `dn-hosting-113`\
**topic_id:** `dn-hosting`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

How does log filtering work: categories, levels and rule selection?

**Answer**

Each `ILogger<T>` has a category, by convention the fully qualified class name. Levels are Trace, Debug, Information, Warning, Error, Critical, and None disables logging. When a logger is created the factory selects one rule per provider: the most specific match for the provider and category (longest category prefix), falling back to the default rule; if none is set the default level is Information.

Configure in the `Logging` section of `appsettings.{Environment}.json`, via environment variables (`Logging__LogLevel__Microsoft`), or in code with `ILoggingBuilder`. External configuration is changeable without a rebuild and, with a reloadable provider, at runtime; the providers themselves can only be added in code.

A filter function applies to providers and categories without configured rules.

**Real-world example** filter rules by category prefix; the most specific wins.

```csharp
// appsettings.json
// "Logging": { "LogLevel": { "Default": "Information", "Microsoft.AspNetCore": "Warning",
//                            "MyApp.Payments": "Debug" } }
builder.Logging.AddFilter("System.Net.Http", LogLevel.Warning);
```

**Official documentation**

- [Logging](https://learn.microsoft.com/en-us/dotnet/core/extensions/logging/overview)

**Keywords:** `ILogger, log category, LogLevel, filter rules, appsettings, ILoggingBuilder, provider-specific rules`

**Follow-ups:**

-   Why does the EventLog provider default to Warning?
-   How can you change log levels while the app is running?

## dn-hosting-114 --- Why should you use message templates instead of string interpolation in logging calls?

**question_id:** `dn-hosting-114`\
**topic_id:** `dn-hosting`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

Why should you use message templates instead of string interpolation in logging calls?

**Answer**

With `logger.LogInformation($"Order {id} shipped")` the string is built even if Information is disabled, and the output has no structure. With a template, `logger.LogInformation("Order {OrderId} shipped", id)`, the arguments are captured as named properties that structured providers (Application Insights, Seq, JSON console) index and query, and formatting is deferred until the provider writes.

Placeholders are matched by position, not by name, so keep order consistent. Use `IsEnabled` or `LoggerMessage` source generation when computing arguments is expensive, and never put sensitive values into messages (use redaction/compliance APIs).

**Real-world example** templates keep structure and avoid allocating when disabled.

```csharp
logger.LogInformation("Order {OrderId} shipped to {City}", order.Id, city);      // good
logger.LogInformation($"Order {order.Id} shipped to {city}");                    // bad: always formats, loses structure

[LoggerMessage(Level = LogLevel.Information, Message = "Order {OrderId} shipped")]
static partial void OrderShipped(ILogger logger, int orderId);                   // source-generated, zero-alloc
```

**Official documentation**

- [Logging](https://learn.microsoft.com/en-us/dotnet/core/extensions/logging/overview)

**Keywords:** `message template, structured logging, string interpolation, IsEnabled, LoggerMessage, placeholders`

**Follow-ups:**

-   What does `BeginScope` add to every log inside a unit of work?
-   What is an `EventId` used for?

## dn-hosting-115 --- What logging guidance applies to library authors?

**question_id:** `dn-hosting-115`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What logging guidance applies to library authors?

**Answer**

Accept `ILoggerFactory` (to create a category per class) or `ILogger<T>` through DI; never create your own provider or pick a destination. Prefer source-generated `[LoggerMessage]` methods over `LogInformation(...)` extensions for speed and strong typing, avoid string interpolation, and guard expensive argument evaluation with `IsEnabled`.

When a consumer does not supply a logger, fall back to the no-op defaults (`NullLogger<T>.Instance`, `NullLoggerFactory`) from `Microsoft.Extensions.Logging.Abstractions` so your code never null-checks.

**Real-world example** libraries log through `ILogger<T>` and tolerate no logger.

```csharp
public class Client(ILogger<Client>? logger = null)
{
    private readonly ILogger _log = (ILogger?)logger ?? NullLogger.Instance;
    public void Run() => _log.LogDebug("Starting {Op}", "Run");   // never log secrets, never configure providers
}
```

**Official documentation**

- [Logging](https://learn.microsoft.com/en-us/dotnet/core/extensions/logging/overview)

**Keywords:** `library logging, ILoggerFactory, NullLogger, LoggerMessage, Abstractions package, IsEnabled`

**Follow-ups:**

-   Why depend on the Abstractions package rather than a concrete provider?
-   How do you avoid logging sensitive data from a library?

## dn-hosting-116 --- What are log sampling and log buffering, and when would you use each?

**question_id:** `dn-hosting-116`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What are log sampling and log buffering, and when would you use each?

**Answer**

Both come from `Microsoft.Extensions.Telemetry`. **Sampling** reduces volume (and storage cost) by keeping only a fraction of records: trace-based sampling keeps logs consistent with the sampled `Activity` so logs and traces correlate, random probabilistic sampling applies rules per category, level and event id, and you can write a custom `LoggingSampler`.

Rules can be reloaded at runtime through `IOptionsMonitor`. **Buffering** holds records in memory and only emits them when something interesting happens: global buffering keeps them app-wide and `GlobalLogBuffer.Flush()` writes them out; per-request buffering (ASP.NET Core) creates a buffer per HTTP request, flushed with `PerRequestLogBuffer.Flush()` on an error, otherwise discarded.

Sampling trades a little CPU for lower storage; buffering trades memory for lower storage while keeping full context for failures.

**Real-world example** sampling reduces volume, buffering holds debug logs until an error.

```csharp
builder.Logging.AddRatioBasedSampler(0.1);          // keep ~10% of matching logs
builder.Logging.AddPerIncomingRequestBuffer();      // buffer low-level logs per request, flush on a high-severity log
```

**Official documentation**

- [Logging](https://learn.microsoft.com/en-us/dotnet/core/extensions/logging/overview)

**Keywords:** `log sampling, log buffering, LoggingSampler, GlobalLogBuffer, PerRequestLogBuffer, Microsoft.Extensions.Telemetry`

**Follow-ups:**

-   What happens to per-request buffered logs if you never flush?
-   Which log levels are good candidates for sampling?

## dn-hosting-117 --- How do you write a custom logging provider and which built-in providers exist?

**question_id:** `dn-hosting-117`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you write a custom logging provider and which built-in providers exist?

**Answer**

Implement `ILogger` (writes records; the category is its constructor argument), then an `ILoggerProvider` whose `CreateLogger(categoryName)` returns loggers (often cached per category), and register it with `builder.Logging.AddProvider(...)` plus an `Add{Name}` extension.

Options can be bound with `IOptionsMonitor` so they reload. Built-in providers in the runtime libraries are Console, Debug, EventSource and EventLog (Windows); Azure App Service files/blob and Application Insights ship as NuGet packages.

Multiple providers can be enabled at once, and each applies its own filter rules. There are no async logger methods, so a provider doing slow I/O should queue records and write on a background task.

**Real-world example** the provider/logger pair.

```csharp
[ProviderAlias("File")]
public sealed class FileLoggerProvider : ILoggerProvider
{
    public ILogger CreateLogger(string category) => new FileLogger(category);
    public void Dispose() { }
}
builder.Logging.AddProvider(new FileLoggerProvider());   // built in: Console, Debug, EventSource, EventLog
```

**Official documentation**

- [Logging](https://learn.microsoft.com/en-us/dotnet/core/extensions/logging/overview)

**Keywords:** `ILoggerProvider, ILogger, AddProvider, Console, EventSource, EventLog, Application Insights`

**Follow-ups:**

-   Why are there no async logging methods?
-   How would you format console logs as JSON for a log collector?

## dn-hosting-118 --- How does a .NET Generic Host start up and shut down gracefully?

**question_id:** `dn-hosting-118`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

How does a .NET Generic Host start up and shut down gracefully?

**Answer**

`Host.CreateApplicationBuilder(args)` sets the content root to the current directory, loads host configuration from `DOTNET_` variables and the command line, and loads app configuration as in the default order.

Building the host registers `IHostApplicationLifetime`, `IHostLifetime` and `IHostEnvironment`. On `Run`/`WaitForShutdown`, `ConsoleLifetime` listens for Ctrl+C/SIGTERM, cancels the default signal handling, raises `ApplicationStopping`, which unblocks `Main`; hosted services then receive cancellation and `StopAsync` within the shutdown timeout.

For web apps behind a load balancer, drain traffic first so in-flight requests complete.

**Real-world example** host start-up and graceful shutdown.

```csharp
var host = Host.CreateDefaultBuilder(args).ConfigureServices(s => s.AddHostedService<Worker>()).Build();
await host.RunAsync();   // Ctrl+C / SIGTERM -> StopAsync, within ShutdownTimeout

builder.Services.Configure<HostOptions>(o => o.ShutdownTimeout = TimeSpan.FromSeconds(30));
```

**Official documentation**

- [.NET Generic Host](https://learn.microsoft.com/en-us/dotnet/core/extensions/generic-host)

**Keywords:** `Generic Host, IHostApplicationLifetime, ConsoleLifetime, SIGTERM, graceful shutdown, StopAsync, ShutdownTimeout`

**Follow-ups:**

-   What is the default shutdown timeout and how do you change it?
-   Why do background loops need to honour the `CancellationToken`?

## dn-hosting-119 --- Why use TimeProvider and FakeTimeProvider in tests?

**question_id:** `dn-hosting-119`\
**topic_id:** `dn-hosting`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

Why use TimeProvider and FakeTimeProvider in tests?

**Answer**

Code that calls `DateTime.UtcNow` or `Task.Delay` directly is non-deterministic and slow to test. Inject `TimeProvider` instead; production uses `TimeProvider.System`, tests use `FakeTimeProvider` (`Microsoft.Extensions.TimeProvider.Testing`).

You can start it at a fixed instant, set the local time zone, and call `Advance(TimeSpan)` to move time forward so delayed and periodic operations fire immediately and repeatably, with no real waiting.

Register it in DI for the services under test.

**Real-world example** control time in tests.

```csharp
public class Token(TimeProvider time) { public bool Expired(DateTimeOffset at) => time.GetUtcNow() >= at; }

var fake = new FakeTimeProvider(new DateTimeOffset(2025, 1, 1, 0, 0, 0, TimeSpan.Zero));
var token = new Token(fake);
fake.Advance(TimeSpan.FromHours(2));   // no Thread.Sleep
```

**Official documentation**

- [TimeProvider](https://learn.microsoft.com/en-us/dotnet/standard/datetime/timeprovider-overview)

**Keywords:** `TimeProvider, FakeTimeProvider, Advance, deterministic tests, Task.Delay, PeriodicTimer`

**Follow-ups:**

-   How does `TimeProvider.CreateTimer` help test periodic work?
-   What breaks if some code still uses `DateTime.UtcNow`?

## dn-hosting-incident-01 --- A worker delays host startup

**question_id:** `dn-hosting-incident-01`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A worker delays host startup. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
public async Task StartAsync(CancellationToken ct)=>await Loop(ct);
```

**Answer**

**Cause.** StartAsync never returns while the loop is active.

**Correction.** Move the lifetime loop into BackgroundService and honor shutdown.

**Real-world example** — corrected fragment

```text
protected override Task ExecuteAsync(CancellationToken ct)=>Loop(ct);
```

**Regression check** — Start the host with a pending asynchronous loop and stop it. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [.NET Generic Host](https://learn.microsoft.com/en-us/dotnet/core/extensions/generic-host)

**Keywords:** `Hosting, Configuration, Logging and Caching, scenario, host, startup`

**Follow-ups:**

- What changes if initialization must finish before readiness?
- What would a caller relying on the previous behavior need to change?
