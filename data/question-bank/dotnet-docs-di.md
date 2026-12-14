# TOPIC --- Hosting, Configuration, Logging and Caching
**topic_id:** `dn-hosting`
**priority:** `Core`

<!-- Pilot batch from dotnet-fundamentals.pdf pages ~2519-2568 (Dependency injection). Staged outside data/question-bank so it is NOT imported until reviewed. -->

## dn-hosting-101 --- What problem does dependency injection solve, and how does the built-in .NET container work?

**question_id:** `dn-hosting-101`\
**topic_id:** `dn-hosting`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What problem does dependency injection solve, and how does the built-in .NET container work?

**Answer**

DI is a technique for Inversion of Control between a class and its dependencies. A class that does `new MessageWriter()` is hard-wired to one implementation, so swapping it means editing the class, any nested dependencies must be configured by that class, and it is hard to unit test because you cannot substitute a mock. With DI you depend on an abstraction (`IMessageWriter`), register the mapping in an `IServiceCollection` at start-up, build an `IServiceProvider`, and receive the dependency through the constructor. The container creates the instance and disposes it when it is no longer needed. `Host.CreateApplicationBuilder` / `WebApplication.CreateBuilder` wire this up for you and pre-register hundreds of framework services such as `ILogger<T>`, `IOptions<T>` and `IServiceScopeFactory`.
```csharp
var builder = Host.CreateApplicationBuilder(args);
builder.Services.AddHostedService<Worker>();
builder.Services.AddSingleton<IMessageWriter, MessageWriter>();
using IHost host = builder.Build();
host.Run();

public sealed class Worker(IMessageWriter writer) : BackgroundService { /* ... */ }
```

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

Example: the three lifetimes.

```csharp
services.AddTransient<IGuidMaker, GuidMaker>();   // new instance per resolve
services.AddScoped<AppDbContext>();               // one per request/scope, not thread-safe
services.AddSingleton<IClock, SystemClock>();     // one per container: must be thread-safe
```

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

A captive dependency is a scoped (or transient) service injected into a singleton, or a scoped service resolved from the root provider. The scoped service is then only disposed by the root container at shutdown, so its lifetime is effectively promoted to singleton and it keeps stale state (for example a `DbContext`) across requests. When an app runs in the Development environment and uses `CreateApplicationBuilder`/`CreateDefaultBuilder`, scope validation is on: it throws if a scoped service is resolved from the root provider or injected into a singleton. You can enable it explicitly with `ValidateScopes`/`ValidateOnBuild`. The legal directions are singleton into scoped/transient, and scoped into scoped/transient. If a singleton genuinely needs a scoped service, inject `IServiceScopeFactory` and create an explicit scope.

Example: a singleton capturing a scoped service, caught by scope validation.

```csharp
services.AddScoped<AppDbContext>();
services.AddSingleton<Report>();               // Report(AppDbContext db): captive dependency

builder.Host.UseDefaultServiceProvider(o => { o.ValidateScopes = true; o.ValidateOnBuild = true; });
```

**Keywords:** `captive dependency, scope validation, ValidateScopes, ValidateOnBuild, IServiceScopeFactory, lifetime mismatch`

**Follow-ups:**

-   Why is scope validation only on by default in Development?
-   How does `ValidateOnBuild` differ from `ValidateScopes`?

## dn-hosting-104 --- How do you use scoped services inside a BackgroundService?

**question_id:** `dn-hosting-104`\
**topic_id:** `dn-hosting`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you use scoped services inside a BackgroundService?

**Answer**

A hosted service is registered as a singleton, so you cannot constructor-inject scoped services into it. Inject `IServiceScopeFactory` (always a singleton) and create a scope for each unit of work, resolving the scoped services from `scope.ServiceProvider`. Disposing the scope at the end of each iteration releases scoped services such as `DbContext` correctly and gives each iteration a fresh instance.
```csharp
public sealed class Worker(IServiceScopeFactory scopeFactory, ILogger<Worker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            using IServiceScope scope = scopeFactory.CreateScope();
            var store = scope.ServiceProvider.GetRequiredService<IObjectStore>();
            var next = await store.GetNextAsync();
            await scope.ServiceProvider.GetRequiredService<IObjectProcessor>().ProcessAsync(next);
        }
    }
}
```

**Keywords:** `BackgroundService, IHostedService, IServiceScopeFactory, CreateScope, scoped service, worker`

**Follow-ups:**

-   What happens to a scoped `DbContext` if you inject it directly into the worker?
-   Why create the scope inside the loop rather than outside?

## dn-hosting-105 --- How does the container choose a constructor when a type has several?

**question_id:** `dn-hosting-105`\
**topic_id:** `dn-hosting`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

How does the container choose a constructor when a type has several?

**Answer**

The container needs a public constructor and picks the one with the most parameters whose types are all resolvable from the container. If that choice is ambiguous (for example `ctor(ILogger<T>)` and `ctor(IOptions<TOpt>)` are both resolvable and neither is a superset of the other), it throws an exception, so provide one constructor that accepts both. Arguments that the container cannot supply are allowed only if they have default values. `ActivatorUtilities` creates objects that are not registered in the container; it requires that exactly one applicable constructor exists.

Example: the container picks the constructor with the most resolvable parameters.

```csharp
public class Mailer
{
    public Mailer(ILogger<Mailer> log) { }
    public Mailer(ILogger<Mailer> log, IOptions<MailOptions> opt) { }   // chosen if both are registered
}

[ActivatorUtilitiesConstructor] // explicit choice when ambiguous
public Mailer(IClock clock) { }
```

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

Any `Add{Lifetime}` method can be called repeatedly with the same service type. Resolving the single service `IMessageWriter` returns the last registration, while resolving `IEnumerable<IMessageWriter>` returns all of them in registration order. `TryAdd{Lifetime}` registers only when the service type has no registration yet, so a library can supply a default that applications override. `TryAddEnumerable(ServiceDescriptor)` registers only when that exact service-and-implementation pair is not already present, so a library can add its implementation to a collection without registering it twice. Registration order does not matter except among multiple implementations of the same type. Methods without an explicit service type (`AddSingleton<Foo>()`) cannot register different implementations because service and implementation type are the same.

Example: multiple implementations, `TryAdd` and `TryAddEnumerable`.

```csharp
services.AddSingleton<IValidator, EmailValidator>();
services.AddSingleton<IValidator, PhoneValidator>();       // IEnumerable<IValidator> gets both, a single IValidator gets the last

services.TryAddSingleton<IClock, SystemClock>();           // no-op if IClock already registered
services.TryAddEnumerable(ServiceDescriptor.Singleton<IValidator, EmailValidator>()); // skips exact duplicates
```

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

Keyed services (.NET 8+) let you register several implementations of one interface under different keys and resolve one by key, instead of writing a factory. Register with `AddKeyedSingleton<IMessageWriter, QueueMessageWriter>("queue")` and consume with `[FromKeyedServices("queue")] IMessageWriter writer` or `GetKeyedService<T>(key)`. The key can be any object whose type implements `Equals` correctly, not just a string. `KeyedService.AnyKey` registers a fallback that matches any key without an explicit registration, and passing it to `GetKeyedServices<T>` returns all services registered with a specific key. From .NET 10, calling the singular `GetKeyedService` with `AnyKey` throws `InvalidOperationException`.
```csharp
services.AddKeyedSingleton<ICache>(KeyedService.AnyKey, (sp, key) => new DefaultCache(key?.ToString() ?? "unknown"));
services.AddKeyedSingleton<ICache>("premium", new PremiumCache());
var basic = provider.GetKeyedService<ICache>("basic");   // DefaultCache("basic")
```

**Keywords:** `keyed services, FromKeyedServices, AddKeyedSingleton, AnyKey, GetKeyedService, .NET 8`

**Follow-ups:**

-   When would you choose keyed services over a factory or strategy dictionary?
-   What breaks in .NET 10 for `AnyKey` lookups?
