# TOPIC --- Design Patterns in Modern C#
**topic_id:** `design-patterns`
**priority:** `Core`

## design-patterns-001 --- How do you replace a growing switch statement with the Strategy pattern and dependency injection?

**question_id:** `design-patterns-001`\
**topic_id:** `design-patterns`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you replace a growing switch statement with the Strategy pattern and dependency injection?

**Answer**

A `switch` on a type or region is fine while it is small and in one place. It becomes a problem when the same `switch` appears in several methods, or when every new case changes a class that is already tested and in production.

**Strategy** puts each variant behind one interface. In .NET the container is the registry, so adding a variant means adding a class and one registration.

**Real-world example** — shipping costs by carrier, chosen at run time with keyed services.

```csharp
using Microsoft.Extensions.DependencyInjection;

var services = new ServiceCollection()
    .AddKeyedSingleton<IShippingRate, StandardRate>("standard")
    .AddKeyedSingleton<IShippingRate, ExpressRate>("express")
    .AddSingleton<ShippingCalculator>()
    .BuildServiceProvider();

var calculator = services.GetRequiredService<ShippingCalculator>();
Console.WriteLine(calculator.Quote("standard", 3m));
Console.WriteLine(calculator.Quote("express", 3m));
try { calculator.Quote("drone", 3m); }
catch (NotSupportedException e) { Console.WriteLine(e.Message); }

interface IShippingRate { decimal For(decimal kilograms); }
class StandardRate : IShippingRate { public decimal For(decimal kg) => 4m + 1m * kg; }
class ExpressRate  : IShippingRate { public decimal For(decimal kg) => 9m + 2m * kg; }

class ShippingCalculator(IServiceProvider provider)
{
    public decimal Quote(string method, decimal kg) =>
        (provider.GetKeyedService<IShippingRate>(method)
            ?? throw new NotSupportedException($"Unknown shipping method '{method}'")).For(kg);
}
// Output:
// 7
// 15
// Unknown shipping method 'drone'
```

**Without `IServiceProvider` in your class:** inject `IEnumerable<IShippingRate>`, give the interface a `Method` property and build a dictionary in the constructor. Dependencies stay visible and tests need no container.

**When not to use it.** Three stable cases that differ by one number belong in a `switch` expression or a dictionary of delegates. Four interfaces and eight classes for a percentage are over-engineering. A good trigger is: the variants have their *own dependencies*, change for *different reasons*, or are owned by different people.

**Official documentation**

- [Keyed services](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection)
- [Open/closed principle and architectural principles](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles)

**Keywords:** `strategy pattern, keyed services, open/closed principle, dependency injection, switch`

**Follow-ups:**

- How would you validate at start-up that every method has a strategy?
- How does Strategy differ from State?
- Where would you put a rule that combines two strategies?

## design-patterns-002 --- How do you add caching or logging to a service without changing it, using the Decorator pattern?

**question_id:** `design-patterns-002`\
**topic_id:** `design-patterns`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you add caching or logging to a service without changing it, using the Decorator pattern?

**Answer**

A **decorator** implements the same interface as the object it wraps and adds behaviour before or after calling it. The caller and the original class do not know it exists. You already use the idea: `BufferedStream` wraps a `Stream`, and `DelegatingHandler` wraps an HTTP handler.

**Real-world example** — a caching decorator composed with the built-in container.

```csharp
using System.Collections.Concurrent;
using Microsoft.Extensions.DependencyInjection;

var provider = new ServiceCollection()
    .AddSingleton<SqlRates>()
    .AddSingleton<IRates>(sp => new CachedRates(sp.GetRequiredService<SqlRates>()))   // outermost last
    .BuildServiceProvider();

var rates = provider.GetRequiredService<IRates>();
await rates.GetAsync("EUR");
await rates.GetAsync("EUR");
await rates.GetAsync("USD");
Console.WriteLine($"database calls: {provider.GetRequiredService<SqlRates>().Calls}");

interface IRates { Task<decimal> GetAsync(string currency); }

class SqlRates : IRates
{
    public int Calls;
    public async Task<decimal> GetAsync(string currency)
    {
        Interlocked.Increment(ref Calls);
        await Task.Yield();                          // stands for the query
        return currency == "EUR" ? 1.08m : 1m;
    }
}

class CachedRates(IRates inner) : IRates
{
    private readonly ConcurrentDictionary<string, Lazy<Task<decimal>>> _cache = new();

    public async Task<decimal> GetAsync(string currency)
    {
        var entry = _cache.GetOrAdd(currency, c => new(() => inner.GetAsync(c)));   // one load per key
        try { return await entry.Value; }
        catch { _cache.TryRemove(new(currency, entry)); throw; }                    // do not cache failures
    }
}
// Output:
// database calls: 2
```

`Lazy<Task<T>>` matters: `GetOrAdd` may run its factory more than once under contention, but only one `Lazy` is stored and only its load starts. Real code also needs expiry, which `HybridCache` provides.

**The order is part of the behaviour.** Logging *outside* the cache sees every call. Logging *inside* sees only misses. Retry outside a timeout gives each attempt its own time limit. Timeout outside retry limits them all together.

**Decorator or something else?** If the concern applies to every request, use middleware or an endpoint filter. If it applies to every command handler, use a pipeline behaviour. Choose a decorator for a few specific interfaces. With a wide interface, every decorator must forward every method, which is a sign that the interface is too large.

**Official documentation**

- [Dependency injection in .NET](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection)
- [HttpClient message handlers](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/http-requests)

**Keywords:** `decorator pattern, caching, cross-cutting concerns, DelegatingHandler, composition, Lazy`

**Follow-ups:**

- What goes wrong if the decorator is a singleton and the inner service is scoped?
- How does a decorator differ from a proxy?
- How would you test the decorator alone?

## design-patterns-003 --- What is the difference between Factory Method, Abstract Factory and a factory delegate in .NET?

**question_id:** `design-patterns-003`\
**topic_id:** `design-patterns`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between Factory Method, Abstract Factory and a factory delegate in .NET?

**Answer**

All three separate *using* an object from *creating* it. They differ in how much varies.

| | What varies | Typical .NET form |
|---|---|---|
| **Factory delegate** | One object that needs run-time data | `Func<Guid, IReport>` or a small factory class |
| **Factory Method** | One step inside an algorithm, overridden by a subclass | `protected abstract IExporter CreateExporter()` |
| **Abstract Factory** | A **family** of objects that must match | `IDbConnection`, `IDbCommand` and `IDbDataParameter` from one `DbProviderFactory` |

**When the container is not enough.** Dependency injection creates objects at resolution time. A factory is needed when you know the parameters only later, need several instances, or must control the lifetime yourself. `IDbContextFactory<T>` and `IHttpClientFactory` are examples.

**Real-world example** — an abstract factory guarantees that a storage client and its URL signer belong to the same cloud.

```csharp
foreach (ICloudFactory cloud in new ICloudFactory[] { new AzureFactory(), new AwsFactory() })
{
    var link = new ShareService(cloud).Share("invoice.pdf");
    Console.WriteLine(link);
}

interface IBlobStore { string Locate(string name); }
interface IUrlSigner { string Sign(string url); }
interface ICloudFactory { IBlobStore CreateStore(); IUrlSigner CreateSigner(); }

class AzureFactory : ICloudFactory
{
    public IBlobStore CreateStore() => new Store("https://acme.blob.core.windows.net/docs/");
    public IUrlSigner CreateSigner() => new Signer("?sig=");
}
class AwsFactory : ICloudFactory
{
    public IBlobStore CreateStore() => new Store("https://docs.s3.amazonaws.com/");
    public IUrlSigner CreateSigner() => new Signer("?X-Amz-Signature=");
}
class Store(string root) : IBlobStore { public string Locate(string name) => root + name; }
class Signer(string parameter) : IUrlSigner { public string Sign(string url) => url + parameter + "demo"; }

// Cannot combine an Azure store with an AWS signer by accident
class ShareService(ICloudFactory cloud)
{
    public string Share(string name) => cloud.CreateSigner().Sign(cloud.CreateStore().Locate(name));
}
// Output:
// https://acme.blob.core.windows.net/docs/invoice.pdf?sig=demo
// https://docs.s3.amazonaws.com/invoice.pdf?X-Amz-Signature=demo
```

**Common over-use.** A `CustomerFactory` whose only method is `return new Customer(name)` adds nothing. A static method on the type (`Customer.Create(...)`) is enough when creation can fail validation. A factory that takes `IServiceProvider` and resolves *anything* is a service locator in disguise, and hides the real dependencies.

**Official documentation**

- [Using a DbContext factory](https://learn.microsoft.com/en-us/ef/core/dbcontext-configuration/)
- [Obtaining a DbProviderFactory](https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/obtaining-a-dbproviderfactory)

**Keywords:** `factory method, abstract factory, factory delegate, IDbContextFactory, object creation`

**Follow-ups:**

- Who disposes an object that a factory created?
- When would you choose Builder instead?
- How do you register a Func factory in the built-in container?

## design-patterns-004 --- How is the Observer pattern implemented in .NET, and how do events cause memory leaks?

**question_id:** `design-patterns-004`\
**topic_id:** `design-patterns`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How is the Observer pattern implemented in .NET, and how do events cause memory leaks?

**Answer**

Observer lets one object notify many others without knowing them. .NET offers several forms:

- **`event`**: synchronous, in process, a language feature
- **`IObservable<T>`**: a stream with completion and errors, composable with Rx
- **`Channel<T>`**: asynchronous hand-over with back-pressure, usually for one consumer group
- **A message broker**: between processes, durable

**The leak.** `publisher.Changed += subscriber.Handler` stores a reference to the *subscriber* inside the *publisher*. If the publisher lives longer, for example as a singleton, the garbage collector cannot free any subscriber that has not unsubscribed.

**Real-world example** — prove the leak, and prove the fix.

```csharp
using System.Runtime.CompilerServices;

var prices = new PriceFeed();
Console.WriteLine($"without unsubscribe, alive: {IsAlive(Open(prices, dispose: false))}");
Console.WriteLine($"with Dispose, alive: {IsAlive(Open(prices, dispose: true))}");

[MethodImpl(MethodImplOptions.NoInlining)]          // keeps the local variable from extending the lifetime
static WeakReference Open(PriceFeed feed, bool dispose)
{
    var screen = new PriceScreen(feed);
    if (dispose) screen.Dispose();
    return new WeakReference(screen);
}

static bool IsAlive(WeakReference reference)
{
    GC.Collect(); GC.WaitForPendingFinalizers(); GC.Collect();
    return reference.IsAlive;
}

class PriceFeed                                     // long-lived, like a singleton
{
    public event EventHandler<decimal>? Changed;
    public void Publish(decimal price) => Changed?.Invoke(this, price);
}

sealed class PriceScreen : IDisposable
{
    private readonly PriceFeed _feed;
    public PriceScreen(PriceFeed feed) { _feed = feed; _feed.Changed += OnChanged; }
    private void OnChanged(object? sender, decimal price) { }
    public void Dispose() => _feed.Changed -= OnChanged;     // a lambda could not be removed like this
}
// Output:
// without unsubscribe, alive: True
// with Dispose, alive: False
```

**More event traps:**

- Handlers run one after another on the publisher's thread. If one throws, **later handlers are not called**.
- An `async void` handler returns at its first `await`. The publisher does not wait, and an exception can end the process.
- `Changed?.Invoke` is safe against a null delegate, but a handler can still be called just after it has unsubscribed on another thread.

**For domain events** in a web application, prefer explicit dispatch, or an outbox when another system must receive the event. An in-memory event is lost if the process stops.

**Official documentation**

- [Handle and raise events](https://learn.microsoft.com/en-us/dotnet/standard/events/)
- [Observer design pattern](https://learn.microsoft.com/en-us/dotnet/standard/events/observer-design-pattern)

**Keywords:** `observer pattern, events, memory leak, IObservable, weak reference, unsubscribe`

**Follow-ups:**

- Why does a leak not occur when the subscriber outlives the publisher?
- How would you find this leak in a memory dump?
- How do you await all handlers of an event?

## design-patterns-005 --- How does the Chain of Responsibility pattern work, and where does ASP.NET Core use it?

**question_id:** `design-patterns-005`\
**topic_id:** `design-patterns`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does the Chain of Responsibility pattern work, and where does ASP.NET Core use it?

**Answer**

A request passes through a list of handlers. Each one can handle it, change it, pass it on, or stop. ASP.NET Core middleware is exactly this, and so are `DelegatingHandler`, endpoint filters and MediatR behaviours.

The important detail is that code can run **before and after** the next handler, so the chain works like nested boxes. The first registered component is the first to see the request and the last to see the response.

**Real-world example** — a small typed pipeline for commands, showing nesting and a short circuit.

```csharp
var log = new List<string>();

var pipeline = Pipeline.Build<Transfer, string>(
    handler: t => { log.Add("handler"); return Task.FromResult($"sent {t.Amount}"); },
    // outermost first
    async (t, next) => { log.Add("log>"); var r = await next(t); log.Add("<log"); return r; },
    (t, next) => t.Amount <= 0 ? Task.FromResult("rejected") : next(t));

Console.WriteLine(await pipeline(new Transfer(50)));
Console.WriteLine(string.Join(" ", log));

log.Clear();
Console.WriteLine(await pipeline(new Transfer(-1)));
Console.WriteLine(string.Join(" ", log));

record Transfer(decimal Amount);

static class Pipeline
{
    public static Func<TIn, Task<TOut>> Build<TIn, TOut>(
        Func<TIn, Task<TOut>> handler,
        params Func<TIn, Func<TIn, Task<TOut>>, Task<TOut>>[] steps) =>
        steps.Reverse().Aggregate(handler, (next, step) => input => step(input, next));
}
// Output:
// sent 50
// log> handler <log
// rejected
// log> <log
```

The rejected transfer never reached the handler, but it was still logged, because logging is outside validation. Swapping the two steps would silently change that.

**Consequences in ASP.NET Core:**

- `UseExceptionHandler` must come first, because it can only catch what is nested inside it.
- `UseAuthentication` goes before `UseAuthorization`.
- Middleware that calls `next` twice, or writes to the response after `next` has started it, causes errors that are hard to trace.

**When not to use it.** If every step *always* runs and the order does not matter, a plain loop over `IEnumerable<IRule>` is easier to read and debug.

**Official documentation**

- [ASP.NET Core middleware](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/middleware/)
- [Filters in minimal APIs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/minimal-apis/min-api-filters)

**Keywords:** `chain of responsibility, middleware, pipeline, short circuit, ordering, endpoint filter`

**Follow-ups:**

- How would you make one step conditional?
- Why does Aggregate need the steps in reverse order?
- How do you unit test one middleware on its own?

## design-patterns-006 --- How do you model a workflow with states so that illegal transitions are impossible?

**question_id:** `design-patterns-006`\
**topic_id:** `design-patterns`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you model a workflow with states so that illegal transitions are impossible?

**Answer**

Start with the simplest version: an enum plus a **transition table** in one place. The usual bug is `order.Status = "Shipped"` written in ten services, each with its own idea of what is allowed.

**Real-world example** — an order whose rules live in the entity, with the table as data.

```csharp
var order = new Order();
order.Apply(Trigger.Pay);
order.Apply(Trigger.Ship);
Console.WriteLine(order.Status);
Console.WriteLine(string.Join(", ", order.Allowed));

try { order.Apply(Trigger.Cancel); }
catch (InvalidOperationException e) { Console.WriteLine(e.Message); }

enum Status { Draft, Paid, Shipped, Delivered, Cancelled }
enum Trigger { Pay, Ship, Deliver, Cancel }

class Order
{
    private static readonly Dictionary<(Status, Trigger), Status> Transitions = new()
    {
        [(Status.Draft, Trigger.Pay)] = Status.Paid,
        [(Status.Draft, Trigger.Cancel)] = Status.Cancelled,
        [(Status.Paid, Trigger.Ship)] = Status.Shipped,
        [(Status.Paid, Trigger.Cancel)] = Status.Cancelled,
        [(Status.Shipped, Trigger.Deliver)] = Status.Delivered,
    };

    public Status Status { get; private set; } = Status.Draft;      // nobody outside can set it

    public IEnumerable<Trigger> Allowed =>
        Transitions.Keys.Where(k => k.Item1 == Status).Select(k => k.Item2);

    public void Apply(Trigger trigger) =>
        Status = Transitions.TryGetValue((Status, trigger), out var next)
            ? next
            : throw new InvalidOperationException($"Cannot {trigger} an order that is {Status}");
}
// Output:
// Shipped
// Deliver
// Cannot Cancel an order that is Shipped
```

`Allowed` can go straight into the API response, so the UI shows only valid buttons and never repeats the rules.

**When to use the State pattern** (one class per state): when each state has substantial *behaviour* of its own and not just a name. For timers, nested states or a history of each step, use a library such as Stateless, or a saga state machine in MassTransit.

**Do not forget concurrency.** Two requests can both read `Paid`, and one ships while the other cancels. Memory rules cannot prevent that. Use a `rowversion`, or make the transition itself conditional: `UPDATE Orders SET Status = 'Shipped' WHERE Id = @id AND Status = 'Paid'`, and treat zero affected rows as a conflict (HTTP 409).

**Official documentation**

- [Handling concurrency conflicts](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)
- [Domain model layer validations](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/domain-model-layer-validations)

**Keywords:** `state machine, state pattern, transition table, invariants, optimistic concurrency`

**Follow-ups:**

- How would you store who made each transition and when?
- How do you add a new state while old orders exist?
- How could the type system make Ship available only on a paid order?

## design-patterns-incident-01 --- A singleton decorator keeps using a disposed DbContext

**question_id:** `design-patterns-incident-01`\
**topic_id:** `design-patterns`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A singleton decorator keeps using a disposed DbContext

After a caching decorator was added to a repository, the first request works and later requests fail with `ObjectDisposedException`. In some environments the application does not start at all. Explain both behaviours and repair the registration.

```csharp
services.AddScoped<SqlProductRepository>();                       // depends on AppDbContext (scoped)
services.AddSingleton<IProductRepository>(sp =>
    new CachedProductRepository(sp.GetRequiredService<SqlProductRepository>()));
```

**Answer**

**What happens.** The decorator is a singleton and holds the repository it received first, together with that repository's `DbContext`. This is a **captive dependency**.

The behaviour depends on scope validation. In Development it is on, and resolving a scoped service from the root provider throws `Cannot resolve scoped service ... from root provider`. In Production it is off by default, so the scoped service is created in the *root* scope and becomes a hidden singleton. If the decorator was built by hand from a request scope instead, that scope disposes the context at the end of the request, and the next call fails with `ObjectDisposedException`. A context shared between parallel requests also fails with "A second operation was started on this context instance".

**Fix.** Give the decorator the same lifetime as the object it wraps, and keep only the *cache* as a singleton.

**Real-world example** — corrected fragment

```csharp
services.AddHybridCache();                                         // the shared state is a singleton
services.AddScoped<SqlProductRepository>();
services.AddScoped<IProductRepository>(sp => new CachedProductRepository(
    sp.GetRequiredService<SqlProductRepository>(),
    sp.GetRequiredService<HybridCache>()));

// Find such mistakes at start-up in every environment
builder.Host.UseDefaultServiceProvider(o => { o.ValidateScopes = true; o.ValidateOnBuild = true; });
```

**Regression check** — Build the provider with `ValidateScopes = true`, open two scopes and call the repository in each, one after the other and then in parallel. Assert that both succeed and that the database was queried once.

**Watch for.** `ValidateOnBuild` cannot look inside factory lambdas such as `sp => new ...`, so the test that really resolves the service is still needed. Also, do not cache tracked entities. Cache a DTO, or the cache keeps the old context alive through its change tracker.

**Official documentation**

- [Service lifetimes and scope validation](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection)
- [DbContext lifetime](https://learn.microsoft.com/en-us/ef/core/dbcontext-configuration/)

**Keywords:** `captive dependency, decorator, scoped lifetime, ValidateScopes, DbContext, ObjectDisposedException`

**Follow-ups:**

- When would IDbContextFactory be the better repair?
- Why is scope validation off in Production by default?

# TOPIC --- Reflection, Expression Trees and Source Generators
**topic_id:** `csharp-meta`
**priority:** `Strong`

## csharp-meta-001 --- What is the difference between Func and Expression of Func, and why does it matter for EF Core?

**question_id:** `csharp-meta-001`\
**topic_id:** `csharp-meta`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between Func and Expression of Func, and why does it matter for EF Core?

**Answer**

`Func<T, bool>` is compiled code. You can only call it. `Expression<Func<T, bool>>` is a **data structure** that describes the code, so a library can read it and translate it, for example into SQL.

The same lambda text becomes one or the other depending on the target type. `IQueryable.Where` takes an expression, and `IEnumerable.Where` takes a delegate.

**Real-world example** — see the tree, and combine two filters the way a search screen needs.

```csharp
using System.Linq.Expressions;

Expression<Func<Claim, bool>> isLarge = c => c.Amount > 1000;
var body = (BinaryExpression)isLarge.Body;
Console.WriteLine($"{body.NodeType}: {body.Left} , {body.Right}");

var filter = isLarge.And(c => c.Status == "Open");
Console.WriteLine(filter);

var claims = new[] { new Claim(500, "Open"), new Claim(5000, "Open"), new Claim(9000, "Closed") };
Console.WriteLine(claims.AsQueryable().Count(filter));       // EF Core would turn the same tree into SQL

record Claim(decimal Amount, string Status);

static class Filters
{
    public static Expression<Func<T, bool>> And<T>(this Expression<Func<T, bool>> a, Expression<Func<T, bool>> b)
    {
        // Both lambdas must use the same parameter object, so replace b's with a's
        var bBody = new Swap(b.Parameters[0], a.Parameters[0]).Visit(b.Body);
        return Expression.Lambda<Func<T, bool>>(Expression.AndAlso(a.Body, bBody), a.Parameters);
    }

    private sealed class Swap(ParameterExpression from, ParameterExpression to) : ExpressionVisitor
    {
        protected override Expression VisitParameter(ParameterExpression node) => node == from ? to : node;
    }
}
// Output:
// GreaterThan: c.Amount , 1000
// c => ((c.Amount > 1000) AndAlso (c.Status == "Open"))
// 1
```

For the common "all filters together" case you do not need this. Chain `query = query.Where(...)` conditionally. Combining trees is needed for a dynamic **OR**.

**The performance bug to know.** A helper with the parameter type `Func<Claim, bool>` compiles without a warning, but `query.Where(func)` then selects the `IEnumerable` overload. EF Core loads the **whole table** and filters in memory. Change the parameter to `Expression<Func<Claim, bool>>`.

**Limits.** Expression lambdas cannot contain statement bodies, `await`, or newer syntax such as `?.` and pattern matching. A call to your own C# method inside the tree throws "could not be translated", because the provider cannot see into it.

**Official documentation**

- [Expression trees](https://learn.microsoft.com/en-us/dotnet/csharp/advanced-topics/expression-trees/)
- [Client versus server evaluation](https://learn.microsoft.com/en-us/ef/core/querying/client-eval)

**Keywords:** `expression tree, Func, IQueryable, ExpressionVisitor, dynamic filter, client evaluation`

**Follow-ups:**

- Why must both lambdas share one parameter object?
- What does Compile() cost, and when would you cache its result?
- How would you build a sort by a column name from the URL safely?

## csharp-meta-002 --- How expensive is reflection, and what are the alternatives?

**question_id:** `csharp-meta-002`\
**topic_id:** `csharp-meta`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How expensive is reflection, and what are the alternatives?

**Answer**

Reflection reads metadata and calls members at run time. It is flexible, but it costs more per call, usually allocates, hides errors until run time, and does not work well with trimming and Native AOT, because the linker cannot see which members you will ask for.

**Choose by how often the code runs:**

| Approach | Cost per call | Works with AOT |
|---|---|---|
| `PropertyInfo.GetValue` | Highest; boxes value types | Only if the member is preserved |
| Cached delegate (`CreateDelegate`, compiled expression) | Close to a normal call after set-up | Partly; expressions are interpreted |
| `[UnsafeAccessor]` for private members | As a normal call | Yes |
| **Source generator** | A normal call | Yes |

**Real-world example** — the same property read three ways, all giving the same value.

```csharp
using System.Reflection;
using System.Runtime.CompilerServices;

var claim = new Claim { Amount = 125.50m };

// 1. Reflection: look up once, call many times. Never call GetProperty inside a loop
PropertyInfo property = typeof(Claim).GetProperty(nameof(Claim.Amount))!;
Console.WriteLine((decimal)property.GetValue(claim)!);       // boxes the decimal

// 2. Typed delegate: no boxing, almost as fast as a direct call
var getter = property.GetMethod!.CreateDelegate<Func<Claim, decimal>>();
Console.WriteLine(getter(claim));

// 3. A private field without reflection, checked when it is first called
Accessors.Secret(claim) = "changed";
Console.WriteLine(claim.Reveal());

class Claim
{
    public decimal Amount { get; set; }
    private string _secret = "initial";
    public string Reveal() => _secret;
}

static class Accessors
{
    [UnsafeAccessor(UnsafeAccessorKind.Field, Name = "_secret")]
    public static extern ref string Secret(Claim claim);
}
// Output:
// 125.50
// 125.50
// changed
```

**Is reflection bad?** No. At start-up, to scan assemblies or bind configuration, its cost does not matter. It hurts in a loop over 100,000 rows. Measure with BenchmarkDotNet before replacing it.

**Security.** Never pass a type or member name from user input to `Type.GetType` or `Activator.CreateInstance`. Map allowed names to types in a dictionary.

**Official documentation**

- [Reflection in .NET](https://learn.microsoft.com/en-us/dotnet/fundamentals/reflection/reflection)
- [UnsafeAccessorAttribute](https://learn.microsoft.com/en-us/dotnet/api/system.runtime.compilerservices.unsafeaccessorattribute)

**Keywords:** `reflection, CreateDelegate, UnsafeAccessor, boxing, trimming, Native AOT`

**Follow-ups:**

- What does DynamicallyAccessedMembers tell the trimmer?
- How does dependency injection use reflection, and does it matter?
- Why is GetCustomAttribute slow in a hot path?

## csharp-meta-003 --- What do source generators do, and which ones should you already be using?

**question_id:** `csharp-meta-003`\
**topic_id:** `csharp-meta`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What do source generators do, and which ones should you already be using?

**Answer**

A source generator runs **during compilation**, looks at your code and adds new C# files to it. It can only add, never change what you wrote. The result is ordinary code: you can step into it, the compiler checks it, and nothing needs to be discovered at run time.

**Built-in generators worth using today:**

| Attribute | Replaces | Benefit |
|---|---|---|
| `[JsonSerializable]` | Reflection in `System.Text.Json` | Faster start, works with AOT |
| `[LoggerMessage]` | `logger.LogInformation($"...")` | No allocation when the level is off, checked parameters |
| `[GeneratedRegex]` | `new Regex(..., Compiled)` | No start-up cost, readable matching code |
| `[LibraryImport]` | `[DllImport]` | Marshalling code at compile time |

**Real-world example** — regex and JSON without run-time reflection.

```csharp
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

Console.WriteLine(Patterns.PolicyNumber().IsMatch("P-123456"));
Console.WriteLine(Patterns.PolicyNumber().IsMatch("P-12"));

var json = JsonSerializer.Serialize(new ClaimDto("c1", 120.5m), ApiJson.Default.ClaimDto);
Console.WriteLine(json);

record ClaimDto(string Id, decimal Amount);

static partial class Patterns
{
    [GeneratedRegex(@"^P-\d{6}$")]
    public static partial Regex PolicyNumber();
}

[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]
[JsonSerializable(typeof(ClaimDto))]
partial class ApiJson : JsonSerializerContext;
// Output:
// True
// False
// {"id":"c1","amount":120.5}
```

**Writing your own** makes sense when the same mechanical code is needed for many types: mappers, strongly typed ids, client stubs. Use `IIncrementalGenerator`. It must be fast, because it runs while people type in the IDE, so filter syntax cheaply (`ForAttributeWithMetadataName`) and keep only small, comparable values in the pipeline. Keeping `ISymbol` or `Compilation` objects breaks caching and slows the editor down.

**When not to:** for two or three classes, write the code. A generator is a second product, with its own tests, versions and debugging.

To see what was generated, set `<EmitCompilerGeneratedFiles>true</EmitCompilerGeneratedFiles>`.

**Official documentation**

- [Source generation in System.Text.Json](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/source-generation)
- [Regular expression source generators](https://learn.microsoft.com/en-us/dotnet/standard/base-types/regular-expression-source-generators)
- [Compile-time logging](https://learn.microsoft.com/en-us/dotnet/core/extensions/logger-message-generator)

**Keywords:** `source generator, IIncrementalGenerator, GeneratedRegex, LoggerMessage, JsonSerializerContext, AOT`

**Follow-ups:**

- Why can a generator not modify existing code, and what are interceptors?
- What happens when a type is missing from the JsonSerializerContext?
- How do you unit test a generator?

## csharp-meta-incident-01 --- A reusable filter method loads the whole table

**question_id:** `csharp-meta-incident-01`\
**topic_id:** `csharp-meta`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A reusable filter method loads the whole table

A shared helper was extracted to avoid repeating a condition. The result is correct, but the endpoint now reads 4 million rows and memory usage explodes. Explain why the compiler accepts it and repair the helper.

```csharp
static class ClaimFilters
{
    public static Func<Claim, bool> OpenAbove(decimal limit) =>
        c => c.Status == "Open" && c.Amount > limit;
}

var page = db.Claims.Where(ClaimFilters.OpenAbove(1000)).Take(20).ToList();
```

**Answer**

**What happens.** `DbSet<Claim>` implements both `IQueryable<Claim>` and `IEnumerable<Claim>`. `Queryable.Where` needs an `Expression<Func<Claim, bool>>`, and a compiled delegate cannot be converted into one. The compiler therefore picks `Enumerable.Where`, which is valid. From that point the query is LINQ to Objects. EF Core sends `SELECT ... FROM Claims` without a `WHERE`, and every row is read, materialized and *tracked* until 20 matches are found.

If open claims above the limit are common, it stops early and looks fast in tests. If they are rare, it reads the entire table.

**Fix.** Return the expression.

**Real-world example** — corrected fragment

```csharp
static class ClaimFilters
{
    public static Expression<Func<Claim, bool>> OpenAbove(decimal limit) =>
        c => c.Status == "Open" && c.Amount > limit;

    // Or extend IQueryable, which reads well and cannot fall back to memory
    public static IQueryable<Claim> OpenAbove(this IQueryable<Claim> query, decimal limit) =>
        query.Where(c => c.Status == "Open" && c.Amount > limit);
}

var page = await db.Claims.AsNoTracking().OpenAbove(1000)
    .OrderBy(c => c.Id).Take(20).ToListAsync(ct);
```

**Regression check** — Assert on the SQL and not only on the rows: `Assert.Contains("WHERE", query.ToQueryString())`. With the faulty helper this does not even compile, because the result is an `IEnumerable<Claim>` and has no `ToQueryString`. Keeping the declared type `IQueryable<Claim>` until the last line gives you the same protection for free.

**Watch for.** `ToListAsync` also exists only for `IQueryable`, so a synchronous `ToList()` in an async endpoint is a hint that something fell back to memory.

**Official documentation**

- [Client versus server evaluation](https://learn.microsoft.com/en-us/ef/core/querying/client-eval)
- [IQueryable and IEnumerable](https://learn.microsoft.com/en-us/dotnet/api/system.linq.queryable.where)

**Keywords:** `IQueryable, IEnumerable, expression, client evaluation, full table scan, ToQueryString`

**Follow-ups:**

- What does AsEnumerable() do on purpose?
- How would you alert on queries without a WHERE clause?
