# TOPIC --- Hosting, Configuration, Logging and Caching
**topic_id:** `dn-hosting`
**priority:** `Core`

<!-- Batch 2 from dotnet-fundamentals.pdf pp. ~2569-2788 (configuration, options, logging, Generic Host). Staged outside data/question-bank; does not duplicate dn-hosting-001..005 or dn-hosting-101..107. -->

## dn-hosting-108 --- In what order do the default configuration providers load, and which value wins when the same key appears in several?

**question_id:** `dn-hosting-108`\
**topic_id:** `dn-hosting`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

In what order do the default configuration providers load, and which value wins when the same key appears in several?

**Answer**

`IConfiguration` is a read-only, unified view over one or more providers; later providers override earlier ones. With `Host.CreateApplicationBuilder` the app configuration is loaded in this order: `appsettings.json`, `appsettings.{Environment}.json`, Secret Manager (Development only), environment variables, then command-line arguments. So an environment variable overrides the JSON files and user secrets, and a command-line argument overrides everything. Host configuration (content root, environment name) is read separately from `DOTNET_`-prefixed environment variables and the command line. Hierarchy uses the `:` delimiter (`Logging:LogLevel:Default`); in environment variables use `__` because `:` is not valid everywhere. Variables in `launchSettings.json` override system environment variables.

Example: default order, later providers win.

```csharp
// appsettings.json -> appsettings.{Environment}.json -> user secrets (Development)
// -> environment variables -> command-line arguments
var builder = WebApplication.CreateBuilder(args);
string? cs = builder.Configuration["ConnectionStrings:Db"];   // env var: ConnectionStrings__Db
// dotnet run --ConnectionStrings:Db="..."   overrides everything above
```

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

The environment variable provider has special rules for connection strings: variables prefixed `SQLCONNSTR_`, `SQLAZURECONNSTR_`, `MYSQLCONNSTR_` or `CUSTOMCONNSTR_` (more prefixes recognised from .NET 10) are converted to `ConnectionStrings:{name}` plus a provider entry, which is how Azure App Service connection strings reach `GetConnectionString`. The key-per-file provider treats each file in a directory as a key (file name) and value (file content), which suits Docker/Kubernetes secrets mounted as files. The memory provider holds an in-memory dictionary, useful in tests. All are layered like any other provider, so order decides precedence.

Example: Azure prefixes and key-per-file.

```csharp
// App Service env var: SQLAZURECONNSTR_Main  ->  ConnectionStrings:Main
// Kubernetes secret mounted as /run/secrets/Db__Password (one file per key)
builder.Configuration.AddKeyPerFile("/run/secrets", optional: true);
```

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

Binder behaviour to know: binding to a dictionary whose value is a mutable collection extends existing values on repeated binds instead of replacing them; dictionary keys containing `:` are read as hierarchy paths; `IReadOnlyList<T>`/`IReadOnlyDictionary` targets are not supported because the binder cannot populate them; since .NET 7 a type with a single public parameterised constructor can be bound, so immutable records work; .NET 11 adds `ConfigurationIgnoreAttribute` to skip a property. Since .NET 8 the configuration binding source generator intercepts `Bind`/`Get` call sites and generates binding code at compile time, avoiding reflection so it is trim- and Native AOT-friendly (`<EnableConfigurationBindingGenerator>`).

Example: binding and the source generator.

```csharp
var opt = builder.Configuration.GetSection("Mail").Get<MailOptions>();     // properties need public setters, missing keys leave defaults
builder.Services.Configure<MailOptions>(builder.Configuration.GetSection("Mail"));

// <PropertyGroup><EnableConfigurationBindingGenerator>true</EnableConfigurationBindingGenerator></PropertyGroup>
// emits reflection-free binding code for trimming and Native AOT
```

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

Named options let several configuration sections bind to the same options type (`AddOptions<T>("primary")`, retrieved with `IOptionsSnapshot<T>.Get("primary")`); names are case-sensitive. `OptionsBuilder<T>` is the fluent API: it carries the name once and exposes `Bind`, `Configure` with injected services, `ValidateDataAnnotations` and `Validate`. `IPostConfigureOptions<T>` runs after all `IConfigureOptions<T>` so it can override values. `IValidateOptions<T>` holds complex validation that data annotations cannot express. Data annotations validate only the top-level properties unless you add `[ValidateObjectMembers]`/`[ValidateEnumeratedItems]`. For fail-fast start-up use `ValidateOnStart()`. The options validation source generator (.NET 8) emits compile-time validators so no reflection is needed.

Example: named options, post-configure and validation.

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

Register via an `Add{Service}` extension method on `IServiceCollection`, placed in the `Microsoft.Extensions.DependencyInjection` namespace, in a static class named `{Type}Extensions`. Offer several overloads: an `Action<TOptions>` delegate, an `IConfiguration` section (scoped with `GetSection`), a section path string, or an options instance. Expose `PostConfigure` so consumers can override values after all `Configure` calls. Use `TryAdd*` so consumers can replace your defaults, and validate options on start.

Example: a library extension method that exposes options.

```csharp
public static IServiceCollection AddMyLib(this IServiceCollection s, Action<MyLibOptions>? configure = null)
{
    var b = s.AddOptions<MyLibOptions>().ValidateOnStart();
    if (configure is not null) b.Configure(configure);
    s.TryAddSingleton<IMyLib, MyLib>();   // don't override the host's registrations
    return s;
}
```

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

Each `ILogger<T>` has a category, by convention the fully qualified class name. Levels are Trace, Debug, Information, Warning, Error, Critical, and None disables logging. When a logger is created the factory selects one rule per provider: the most specific match for the provider and category (longest category prefix), falling back to the default rule; if none is set the default level is Information. Configure in the `Logging` section of `appsettings.{Environment}.json`, via environment variables (`Logging__LogLevel__Microsoft`), or in code with `ILoggingBuilder`. External configuration is changeable without a rebuild and, with a reloadable provider, at runtime; the providers themselves can only be added in code. A filter function applies to providers and categories without configured rules.

Example: filter rules by category prefix; the most specific wins.

```csharp
// appsettings.json
// "Logging": { "LogLevel": { "Default": "Information", "Microsoft.AspNetCore": "Warning",
//                            "MyApp.Payments": "Debug" } }
builder.Logging.AddFilter("System.Net.Http", LogLevel.Warning);
```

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

With `logger.LogInformation($"Order {id} shipped")` the string is built even if Information is disabled, and the output has no structure. With a template, `logger.LogInformation("Order {OrderId} shipped", id)`, the arguments are captured as named properties that structured providers (Application Insights, Seq, JSON console) index and query, and formatting is deferred until the provider writes. Placeholders are matched by position, not by name, so keep order consistent. Use `IsEnabled` or `LoggerMessage` source generation when computing arguments is expensive, and never put sensitive values into messages (use redaction/compliance APIs).

Example: templates keep structure and avoid allocating when disabled.

```csharp
logger.LogInformation("Order {OrderId} shipped to {City}", order.Id, city);      // good
logger.LogInformation($"Order {order.Id} shipped to {city}");                    // bad: always formats, loses structure

[LoggerMessage(Level = LogLevel.Information, Message = "Order {OrderId} shipped")]
static partial void OrderShipped(ILogger logger, int orderId);                   // source-generated, zero-alloc
```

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

Accept `ILoggerFactory` (to create a category per class) or `ILogger<T>` through DI; never create your own provider or pick a destination. Prefer source-generated `[LoggerMessage]` methods over `LogInformation(...)` extensions for speed and strong typing, avoid string interpolation, and guard expensive argument evaluation with `IsEnabled`. When a consumer does not supply a logger, fall back to the no-op defaults (`NullLogger<T>.Instance`, `NullLoggerFactory`) from `Microsoft.Extensions.Logging.Abstractions` so your code never null-checks.

Example: libraries log through `ILogger<T>` and tolerate no logger.

```csharp
public class Client(ILogger<Client>? logger = null)
{
    private readonly ILogger _log = (ILogger?)logger ?? NullLogger.Instance;
    public void Run() => _log.LogDebug("Starting {Op}", "Run");   // never log secrets, never configure providers
}
```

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

Both come from `Microsoft.Extensions.Telemetry`. **Sampling** reduces volume (and storage cost) by keeping only a fraction of records: trace-based sampling keeps logs consistent with the sampled `Activity` so logs and traces correlate, random probabilistic sampling applies rules per category, level and event id, and you can write a custom `LoggingSampler`. Rules can be reloaded at runtime through `IOptionsMonitor`. **Buffering** holds records in memory and only emits them when something interesting happens: global buffering keeps them app-wide and `GlobalLogBuffer.Flush()` writes them out; per-request buffering (ASP.NET Core) creates a buffer per HTTP request, flushed with `PerRequestLogBuffer.Flush()` on an error, otherwise discarded. Sampling trades a little CPU for lower storage; buffering trades memory for lower storage while keeping full context for failures.

Example: sampling reduces volume, buffering holds debug logs until an error.

```csharp
builder.Logging.AddRatioBasedSampler(0.1);          // keep ~10% of matching logs
builder.Logging.AddPerIncomingRequestBuffer();      // buffer low-level logs per request, flush on a high-severity log
```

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

Implement `ILogger` (writes records; the category is its constructor argument), then an `ILoggerProvider` whose `CreateLogger(categoryName)` returns loggers (often cached per category), and register it with `builder.Logging.AddProvider(...)` plus an `Add{Name}` extension. Options can be bound with `IOptionsMonitor` so they reload. Built-in providers in the runtime libraries are Console, Debug, EventSource and EventLog (Windows); Azure App Service files/blob and Application Insights ship as NuGet packages. Multiple providers can be enabled at once, and each applies its own filter rules. There are no async logger methods, so a provider doing slow I/O should queue records and write on a background task.

Example: the provider/logger pair.

```csharp
[ProviderAlias("File")]
public sealed class FileLoggerProvider : ILoggerProvider
{
    public ILogger CreateLogger(string category) => new FileLogger(category);
    public void Dispose() { }
}
builder.Logging.AddProvider(new FileLoggerProvider());   // built in: Console, Debug, EventSource, EventLog
```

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

`Host.CreateApplicationBuilder(args)` sets the content root to the current directory, loads host configuration from `DOTNET_` variables and the command line, and loads app configuration as in the default order. Building the host registers `IHostApplicationLifetime`, `IHostLifetime` and `IHostEnvironment`. On `Run`/`WaitForShutdown`, `ConsoleLifetime` listens for Ctrl+C/SIGTERM, cancels the default signal handling, raises `ApplicationStopping`, which unblocks `Main`; hosted services then receive cancellation and `StopAsync` within the shutdown timeout. For web apps behind a load balancer, drain traffic first so in-flight requests complete.

Example: host start-up and graceful shutdown.

```csharp
var host = Host.CreateDefaultBuilder(args).ConfigureServices(s => s.AddHostedService<Worker>()).Build();
await host.RunAsync();   // Ctrl+C / SIGTERM -> StopAsync, within ShutdownTimeout

builder.Services.Configure<HostOptions>(o => o.ShutdownTimeout = TimeSpan.FromSeconds(30));
```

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

Code that calls `DateTime.UtcNow` or `Task.Delay` directly is non-deterministic and slow to test. Inject `TimeProvider` instead; production uses `TimeProvider.System`, tests use `FakeTimeProvider` (`Microsoft.Extensions.TimeProvider.Testing`). You can start it at a fixed instant, set the local time zone, and call `Advance(TimeSpan)` to move time forward so delayed and periodic operations fire immediately and repeatably, with no real waiting. Register it in DI for the services under test.

Example: control time in tests.

```csharp
public class Token(TimeProvider time) { public bool Expired(DateTimeOffset at) => time.GetUtcNow() >= at; }

var fake = new FakeTimeProvider(new DateTimeOffset(2025, 1, 1, 0, 0, 0, TimeSpan.Zero));
var token = new Token(fake);
fake.Advance(TimeSpan.FromHours(2));   // no Thread.Sleep
```

**Keywords:** `TimeProvider, FakeTimeProvider, Advance, deterministic tests, Task.Delay, PeriodicTimer`

**Follow-ups:**

-   How does `TimeProvider.CreateTimer` help test periodic work?
-   What breaks if some code still uses `DateTime.UtcNow`?
