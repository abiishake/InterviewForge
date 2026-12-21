# TOPIC --- Types, Collections and Memory
**topic_id:** `dn-memory`
**priority:** `Core`

## dn-memory-001 --- How do you choose between List, Dictionary, HashSet, ImmutableArray, FrozenDictionary and the concurrent collections?

**question_id:** `dn-memory-001`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do you choose between List, Dictionary, HashSet, SortedDictionary, ImmutableArray, FrozenDictionary and the concurrent collections?

**Answer**

Start from the access pattern and thread-safety need. `List<T>`: ordered, index access O(1), append amortised O(1), search O(n). `Dictionary<K,V>`: key lookup O(1) average - the default for lookups. `HashSet<T>`: membership and set operations. `SortedDictionary`/`SortedSet`: ordered iteration and range queries, O(log n). `Queue<T>`/`Stack<T>`/`LinkedList<T>` for FIFO/LIFO/frequent middle inserts. **Immutable** collections (`ImmutableArray<T>`, `ImmutableDictionary`) give safe sharing and snapshots, at some allocation cost. **Frozen** collections (`FrozenDictionary`, `FrozenSet`, .NET 8+) are built once and optimised for the fastest reads - ideal for configuration/reference data loaded at startup. **Concurrent** collections (`ConcurrentDictionary`, `ConcurrentQueue`, `BlockingCollection`, `Channel<T>`) when several threads mutate; the plain collections are not thread-safe.

Pre-size with capacity when the count is known, avoid `LINQ` in hot loops, and never expose mutable internals - return `IReadOnlyList<T>`.

**Real-world example** — build a lookup once at startup and read it lock-free for every request.

```csharp
public sealed class CountryLookup
{
    private readonly FrozenDictionary<string, Country> _byCode;

    public CountryLookup(IEnumerable<Country> countries) =>
        _byCode = countries.ToFrozenDictionary(c => c.IsoCode, StringComparer.OrdinalIgnoreCase);

    public Country? Find(string code) => _byCode.TryGetValue(code, out var c) ? c : null;
}

// ConcurrentDictionary: atomic get-or-add (factory may run more than once, so keep it side-effect free)
var cache = new ConcurrentDictionary<int, Lazy<Task<Product>>>();
var product = await cache.GetOrAdd(id, i => new Lazy<Task<Product>>(() => repo.LoadAsync(i))).Value;
```

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `List, Dictionary, HashSet, FrozenDictionary, ImmutableArray, ConcurrentDictionary, collections, Big-O`

**Follow-ups:**

-   Why can the ConcurrentDictionary factory run twice and how do you guard against it?
-   When is an immutable collection better than a frozen one?
-   What is the cost of enumerating a Dictionary while another thread writes to it?

## dn-memory-002 --- What are Span<T>, Memory<T> and ArrayPool<T>, and when should you use them?

**question_id:** `dn-memory-002`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are Span<T>, Memory<T> and ArrayPool<T>, and when should you use them?

**Answer**

`Span<T>`/`ReadOnlySpan<T>` are `ref struct` views over contiguous memory (array, stack, native or a string slice) with no allocation, so slicing and parsing become zero-copy. Because they can live on the stack they cannot be fields of classes, boxed, captured by lambdas or used across `await`. `Memory<T>`/`ReadOnlyMemory<T>` are the heap-friendly equivalent that *can* be stored and used in async code; call `.Span` to get a span when you do the work. `ArrayPool<T>.Shared` rents reusable arrays to avoid large allocations (always `Return` in `finally`; rented arrays may be larger than requested and contain old data, so track the length and clear sensitive data). `stackalloc` with a span creates small temporary buffers on the stack.

Use them for parsers, protocols, serialization and hot paths proven by a profiler - not everywhere; readability matters. Guidelines: prefer `ReadOnlySpan<char>` for string parsing (`int.Parse(span)`), own-vs-borrow semantics must be clear for `Memory<T>`.

**Real-world example** — parse "key=value;key2=value2" without allocating substrings.

```csharp
static Dictionary<string, string> ParsePairs(ReadOnlySpan<char> input)
{
    var result = new Dictionary<string, string>();
    foreach (var range in input.Split(';'))
    {
        var pair = input[range];
        int eq = pair.IndexOf('=');
        if (eq <= 0) continue;
        result[pair[..eq].Trim().ToString()] = pair[(eq + 1)..].Trim().ToString();
    }
    return result;
}

// rent a buffer for streaming work
byte[] buffer = ArrayPool<byte>.Shared.Rent(81_920);
try { int n = await stream.ReadAsync(buffer.AsMemory(0, 81_920), ct); Process(buffer.AsSpan(0, n)); }
finally { ArrayPool<byte>.Shared.Return(buffer, clearArray: true); }
```

**Official documentation**

- [Span of T](https://learn.microsoft.com/en-us/dotnet/api/system.span-1)

**Keywords:** `Span, Memory, ReadOnlySpan, ArrayPool, stackalloc, ref struct, zero-copy, allocations`

**Follow-ups:**

-   Why can't a Span<T> be used across an await?
-   What goes wrong if you forget to return a rented array, or return it twice?
-   How would you prove that using spans actually helped?

## dn-memory-003 --- What is the difference between structs and classes, and when do record structs, readonly structs and ref structs apply?

**question_id:** `dn-memory-003`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What is the difference between structs and classes, and when do record structs, readonly structs and ref structs apply?

**Answer**

Classes are reference types (heap-allocated, reference equality by default, nullable, inheritance). Structs are value types: copied on assignment, stored inline (stack/array/field), no inheritance, default value is all-zeros, and **boxing** happens when treated as an interface/object.

Prefer a struct only for small (about 16 bytes), immutable, short-lived values with value semantics (coordinates, money, ids). Make it `readonly struct` to guarantee immutability and avoid defensive copies; use `in` parameters carefully for larger readonly structs. `record struct` adds value equality, `with` expressions and `ToString`; `record class` gives the same for reference types (DTOs, domain value objects).

A `ref struct` (Span<T>) is stack-only. Pitfalls: mutable structs in collections (modifying a copy), default(T) validity, large structs copied repeatedly, and equality on structs without `IEquatable<T>` (slow, boxing).

**Real-world example** — a value-object `Money` as a readonly record struct with validation.

```csharp
public readonly record struct Money(decimal Amount, string Currency)
{
    public static Money Zero(string currency) => new(0m, currency);

    public Money Add(Money other) =>
        Currency == other.Currency
            ? this with { Amount = Amount + other.Amount }
            : throw new InvalidOperationException("Currency mismatch.");

    public override string ToString() => $"{Amount:N2} {Currency}";
}

var total = new Money(10m, "EUR").Add(new Money(5.5m, "EUR"));   // 15.50 EUR
```

**Official documentation**

- [Structure types](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/struct)

**Keywords:** `struct, class, readonly struct, record struct, ref struct, boxing, value semantics, IEquatable`

**Follow-ups:**

-   Why does boxing hurt performance and where does it hide?
-   Why is default(Money) a problem for a value object?
-   Record class or record struct for a DTO?

## dn-memory-004 --- What are generic math and covariance/contravariance in .NET generics?

**question_id:** `dn-memory-004`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are generic math and covariance/contravariance in .NET generics?

**Answer**

**Covariance** (`out T`) lets a `IEnumerable<Derived>` be used as `IEnumerable<Base>` because T only flows *out*; **contravariance** (`in T`) lets an `Action<Base>` be used as `Action<Derived>` because T only flows *in*. Variance applies to generic **interfaces and delegates** only (not classes, not `List<T>`, which is invariant because it both reads and writes) and not to value-type arguments. It explains why `IReadOnlyList<Dog>` converts to `IReadOnlyList<Animal>` but `List<Dog>` does not convert to `List<Animal>` (that would allow adding a Cat). **Generic math** (.NET 7+, C# 11) adds `static abstract` interface members and interfaces such as `INumber<T>`, `IAdditionOperators<T,T,T>` and `IParsable<T>`, so one algorithm works across `int`, `double`, `decimal` or your own struct without boxing or duplicated overloads. Constrain with `where T : INumber<T>`, use `T.Zero` and operators directly. Typical uses: numeric libraries, aggregations, parsers; the cost is more complex signatures, so use it where duplication is real.

**Real-world example** — one Sum/Average implementation for every numeric type, and a variance-friendly handler interface.

```csharp
public static T Sum<T>(IEnumerable<T> values) where T : INumber<T>
{
    T total = T.Zero;
    foreach (var v in values) total += v;
    return total;
}
var a = Sum(new[] { 1, 2, 3 });            // int
var b = Sum(new[] { 1.5m, 2.5m });         // decimal

public interface IEventHandler<in TEvent> { Task HandleAsync(TEvent e); }       // contravariant
IEventHandler<OrderEvent> general = new AuditHandler();
IEventHandler<OrderPlaced> specific = general;                                    // OrderPlaced : OrderEvent
```

**Official documentation**

- [Variance in generics](https://learn.microsoft.com/en-us/dotnet/standard/generics/covariance-and-contravariance)

**Keywords:** `generics, covariance, contravariance, generic math, INumber, static abstract, in out`

**Follow-ups:**

-   Why is List<T> invariant while IEnumerable<T> is covariant?
-   What does a static abstract interface member allow that a normal interface does not?
-   Why do variance rules not apply to value-type type arguments?

## dn-memory-005 --- How do delegates, events, the observer pattern and IObservable work, and how do events cause memory leaks?

**question_id:** `dn-memory-005`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do delegates, events, the observer pattern and IObservable work, and how do events cause memory leaks?

**Answer**

A **delegate** is a type-safe function reference (`Func<>`, `Action<>`, custom); a **multicast** delegate invokes a list of handlers. An **event** is a delegate field exposed so outside code can only `+=`/`-=`, while the owner raises it (`Changed?.Invoke(this, args)` - copy-safe and null-safe).

Convention: `EventHandler<TEventArgs>`, `sender, args`. This is the language form of the **observer pattern**; `IObservable<T>/IObserver<T>` (and Rx.NET) formalise it as streams with `OnNext/OnError/OnCompleted` and composable operators (Throttle, Buffer, Merge). **Leaks**: a publisher holds strong references to subscribers, so a long-lived publisher (static event, singleton service) keeps short-lived subscribers (view models, scoped objects) alive until they unsubscribe.

Fix by unsubscribing (`-=`, `IDisposable` subscriptions), weak events (`WeakReferenceMessenger`), or scoping lifetimes. Also: handlers run synchronously on the raising thread, an exception in one handler stops the rest, and async handlers should be `Func<Task>` events invoked with care (`async void` is only for UI event handlers).

**Real-world example** — a service event with a disposable subscription so subscribers can detach.

```csharp
public sealed class PriceFeed
{
    public event EventHandler<PriceChangedEventArgs>? PriceChanged;
    internal void Publish(string sku, decimal price) => PriceChanged?.Invoke(this, new(sku, price));
}
public sealed record PriceChangedEventArgs(string Sku, decimal Price);

public sealed class PriceWatcher : IDisposable
{
    private readonly PriceFeed _feed;
    public PriceWatcher(PriceFeed feed) { _feed = feed; _feed.PriceChanged += OnChanged; }
    private void OnChanged(object? s, PriceChangedEventArgs e) => Console.WriteLine($"{e.Sku}: {e.Price}");
    public void Dispose() => _feed.PriceChanged -= OnChanged;   // without this a singleton feed keeps the watcher alive
}
```

**Official documentation**

- [Events](https://learn.microsoft.com/en-us/dotnet/standard/events/)

**Keywords:** `delegate, event, observer pattern, IObservable, Rx.NET, memory leak, weak event, multicast`

**Follow-ups:**

-   How would you find a leak caused by a static event?
-   What happens when one handler of a multicast delegate throws?
-   When would you choose Rx over plain events or Channels?

## dn-memory-101 --- What are the advantages of generics over object-based collections, and how do nested generic types behave?

**question_id:** `dn-memory-101`\
**topic_id:** `dn-memory`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What are the advantages of generics over object-based collections, and how do nested generic types behave?

**Answer**

Generic types have type parameters as placeholders (`List<T>`, `Dictionary<TKey,TValue>`, generic methods and delegates). Advantages: compile-time type safety instead of runtime casts and `InvalidCastException`; no boxing of value types, which makes `List<int>` much faster and lighter than `ArrayList` (the docs' sort comparison shows the generic list clearly ahead); less code duplication; and the runtime keeps the closed type distinct (`List<int>` is not `List<string>`).

The CLR treats a type nested in a generic type as generic itself, even if it declares no type parameters, because it depends on the enclosing type's parameters. `Nullable<T>` is a generic struct that lets value types hold null.

**Real-world example** a generic cache avoids boxing and casts.

```csharp
var ids = new List<int> { 1, 2, 3 };   // no boxing, no cast
int first = ids[0];

var old = new ArrayList { 1, 2, 3 };   // boxes each int
int second = (int)old[1]!;             // runtime cast, InvalidCastException risk

class Outer<T> { public class Nested { public T? Value; } } // Outer<int>.Nested != Outer<string>.Nested
```

**Official documentation**

- [Generics](https://learn.microsoft.com/en-us/dotnet/standard/generics/)

**Keywords:** `generics, type safety, boxing, ArrayList, List<T>, Nullable<T>, nested generic types`

**Follow-ups:**

-   How are generics implemented for value types versus reference types in the CLR?
-   What are generic constraints and why do they matter?

## dn-memory-102 --- Explain covariance and contravariance in generic interfaces and delegates.

**question_id:** `dn-memory-102`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

Explain covariance and contravariance in generic interfaces and delegates.

**Answer**

Variance describes reference conversions between constructed generic types whose type arguments are related by inheritance. **Covariance** (`out T`) lets `IEnumerable<Derived>` be used where `IEnumerable<Base>` is expected; it is allowed when `T` is used only as an output (`IEnumerable<T>`, `IEnumerator<T>`, `IQueryable<T>`, `IGrouping`). **Contravariance** (`in T`) lets `IComparer<Base>` be used as `IComparer<Derived>`; it is allowed when `T` is used only as an input (`IComparer<T>`, `IComparable<T>`, `IEqualityComparer<T>`). `Func<in T, out TResult>` has contravariant parameters and covariant return; `Action<in T>` is contravariant.

Variance applies only to interfaces and delegates, only to reference-type arguments, and `List<T>` and arrays are not variant in a type-safe way (array covariance can throw `ArrayTypeMismatchException`).

**Real-world example** covariance on `IEnumerable<out T>`, contravariance on `IComparer<in T>`.

```csharp
IEnumerable<string> names = new List<string> { "a", "b" };
IEnumerable<object> objs = names;                // covariant: out T

IComparer<object> byHash = Comparer<object>.Create((x, y) => x.GetHashCode().CompareTo(y.GetHashCode()));
IComparer<string> strCmp = byHash;               // contravariant: in T

object[] arr = new string[1];
arr[0] = 1;                                      // throws ArrayTypeMismatchException
```

**Official documentation**

- [Variance in generics](https://learn.microsoft.com/en-us/dotnet/standard/generics/covariance-and-contravariance)

**Keywords:** `covariance, contravariance, out, in, IEnumerable<T>, Func, Action, IComparer<T>`

**Follow-ups:**

-   Why is `List<Derived>` not assignable to `List<Base>`?
-   Why is array covariance considered a design flaw?

## dn-memory-103 --- How do IEquatable<T>, IComparable<T> and the default comparers affect collections?

**question_id:** `dn-memory-103`\
**topic_id:** `dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do IEquatable<T>, IComparable<T> and the default comparers affect collections?

**Answer**

`Contains`, `IndexOf`, `Remove` and dictionary/hash-set lookups use an equality comparer, by default `EqualityComparer<T>.Default`, which uses `IEquatable<T>` if implemented and otherwise `Equals(object)`/`GetHashCode`. `Sort` and `BinarySearch` use an ordering comparer, `Comparer<T>.Default`, based on `IComparable<T>`; pass an `IComparer<T>`/`Comparison<T>` for other orderings.

If you override `Equals` you must override `GetHashCode` consistently, and keys must not mutate while in a hash collection. Implement `IEquatable<T>` on structs to avoid boxing. Hashing and ordering use the same comparer contract, so a custom `IEqualityComparer<T>` (for example `StringComparer.OrdinalIgnoreCase`) changes both.

**Real-world example** a struct key with `IEquatable<T>` avoids boxing in dictionaries.

```csharp
public readonly record struct OrderKey(int Tenant, int Id);   // generates IEquatable<OrderKey>

var lookup = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
lookup["Abc"] = 1;
bool found = lookup.ContainsKey("aBC");                         // true: comparer changes hashing and equality

people.Sort((a, b) => string.CompareOrdinal(a.Name, b.Name));   // Comparison<T> for a custom order
```

**Official documentation**

- [Value equality](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/expressions/equality)

**Keywords:** `IEquatable, IComparable, EqualityComparer, GetHashCode, Sort, BinarySearch, custom comparer`

**Follow-ups:**

-   What goes wrong if two equal objects return different hash codes?
-   Why should value-type keys implement `IEquatable<T>`?

## dn-memory-104 --- What is boxing, where does it happen implicitly, and how do you remove it from a hot path?

**question_id:** `dn-memory-104`\
**topic_id:** `dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

What is boxing in .NET, where does it happen without you writing a cast, and how do you find and remove it in a hot path?

**Answer**

Boxing copies a value type into a new heap object so it can be treated as `object` or as an interface; unboxing copies it back. Each box is an allocation and a later GC cost, and changes made to the box do not affect the original value.

Common hidden sources: passing a struct to an `object` parameter (`Console.WriteLine(object)`, `string.Format`, logging APIs with `params object[]`); non-generic collections such as `ArrayList` and `Hashtable`; storing or calling a struct through an interface variable (`IComparable c = 5`); a struct that does not override `Equals`/`GetHashCode`, so `ValueType.Equals` boxes and uses reflection when it is a dictionary key; and enum operations in older code paths.

Generics with constraints (`where T : IEquatable<T>`) avoid boxing because the JIT generates specialised code for value types. C# 10 interpolated string handlers avoid boxing when you build strings with `$"..."`.

To find boxing, look for `box` in IL, measure with BenchmarkDotNet's `[MemoryDiagnoser]`, or use an allocation profile (`dotnet-trace` or Visual Studio's allocation tool).

**Real-world example** — a struct key that boxed on every dictionary lookup.

```csharp
// Before: plain struct without Equals/GetHashCode -> ValueType.Equals boxes on each lookup
// After:  record struct (or implement IEquatable<T> and override GetHashCode)
var stock = new Dictionary<SkuKey, int> { [new(1, 42)] = 7 };
Console.WriteLine(stock[new SkuKey(1, 42)]);                       // 7

public readonly record struct SkuKey(int Store, int Product);  // record struct: generated IEquatable<T>, no boxing

[MemoryDiagnoser]
public class Lookup
{
    private readonly Dictionary<SkuKey, int> _map = Enumerable.Range(0, 1000).ToDictionary(i => new SkuKey(1, i), i => i);
    [Benchmark] public int Find() => _map[new SkuKey(1, 500)];      // Allocated column should read "-"
}
```

Fix boxing only where profiling shows it matters (tight loops, per-request code), and prefer readable code elsewhere.

**Official documentation**

- [Boxing and unboxing](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/types/boxing-and-unboxing)
- [Interpolated string handlers](https://learn.microsoft.com/en-us/dotnet/csharp/advanced-topics/performance/interpolated-string-handler)

**Keywords:** `boxing, unboxing, value types, IEquatable, record struct, MemoryDiagnoser, allocations`

**Follow-ups:**

- Why can mutating a boxed struct through an interface surprise you?
- How do generic constraints let the JIT avoid boxing for value types?

## dn-memory-105 --- Which thread-safe collections does .NET provide and when do you use each?

**question_id:** `dn-memory-105`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

Which thread-safe collections does .NET provide and when do you use each?

**Answer**

`System.Collections.Concurrent` provides scalable thread-safe collections that use fine-grained locking and lock-free techniques (SpinLock, SpinWait, SemaphoreSlim, CountdownEvent) rather than one big lock: `ConcurrentDictionary<TKey,TValue>` (use `GetOrAdd`/`AddOrUpdate`; factory delegates may run more than once), `ConcurrentQueue<T>`, `ConcurrentStack<T>`, `ConcurrentBag<T>` (unordered, good for object pools), and `BlockingCollection<T>` (a bounded, blocking producer/consumer wrapper over any `IProducerConsumerCollection<T>`).

The old `System.Collections` types only offer a `Synchronized` wrapper, which is not truly scalable. For async pipelines prefer `Channel<T>`, and for read-mostly shared data prefer immutable collections or `FrozenDictionary`.

**Real-world example** `ConcurrentDictionary.GetOrAdd` and a bounded producer/consumer.

```csharp
var cache = new ConcurrentDictionary<string, Lazy<Task<Customer>>>();
Task<Customer> Get(string id) =>
    cache.GetOrAdd(id, k => new Lazy<Task<Customer>>(() => LoadAsync(k))).Value; // factory may run twice, Lazy makes the work run once

var queue = new BlockingCollection<Job>(boundedCapacity: 100);
queue.Add(job);
foreach (var j in queue.GetConsumingEnumerable()) Process(j);
```

**Official documentation**

- [Thread-safe collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/thread-safe/)

**Keywords:** `ConcurrentDictionary, ConcurrentQueue, BlockingCollection, ConcurrentBag, IProducerConsumerCollection, thread safety`

**Follow-ups:**

-   Is `GetOrAdd(key, factory)` guaranteed to call the factory once?
-   Why can enumerating a concurrent collection return a snapshot?

## dn-memory-106 --- How do events work in .NET and what is the standard event pattern?

**question_id:** `dn-memory-106`\
**topic_id:** `dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

How do events work in .NET and what is the standard event pattern?

**Answer**

An event is a message an object sends to signal that something happened; the sender does not know who handles it. Events are built on delegates. The standard pattern is `event EventHandler<TEventArgs> ThresholdReached;`, where the handler signature is `(object? sender, TEventArgs e)` and the data class ends with `EventArgs`; custom delegate types are only for legacy compatibility.

Raise it with a protected virtual `OnThresholdReached` that calls `Handler?.Invoke(this, e)` (copy-and-null-check is thread-safe because delegates are immutable). Subscribers use `+=`/`-=`; handlers can be static (class lifetime) or dynamic.

Unsubscribing matters: a long-lived publisher keeps subscribers alive, which is a classic memory leak. A class with many events can use event properties backed by an `EventHandlerList` to avoid allocating one field per event per instance.

**Real-world example** the standard event pattern.

```csharp
public class OrderPlacedEventArgs(int orderId) : EventArgs { public int OrderId { get; } = orderId; }

public class Shop
{
    public event EventHandler<OrderPlacedEventArgs>? OrderPlaced;
    protected virtual void OnOrderPlaced(int id) => OrderPlaced?.Invoke(this, new(id)); // copy-safe null check
}

shop.OrderPlaced += Handler;
shop.OrderPlaced -= Handler;   // unsubscribe to avoid leaks
```

**Official documentation**

- [Events](https://learn.microsoft.com/en-us/dotnet/standard/events/)

**Keywords:** `events, EventHandler<T>, EventArgs, delegates, += -=, memory leak, EventHandlerList`

**Follow-ups:**

-   How does an event differ from a public delegate field?
-   How do you avoid event handler memory leaks, for example weak events?

## dn-memory-107 --- What is the observer pattern with IObservable<T> and IObserver<T>, and what are its best practices?

**question_id:** `dn-memory-107`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What is the observer pattern with IObservable<T> and IObserver<T>, and what are its best practices?

**Answer**

The observer pattern gives a provider (subject) push-based notification to subscribed observers. In .NET, `IObservable<T>.Subscribe(IObserver<T>)` returns an `IDisposable` used to unsubscribe, and observers implement `OnNext`, `OnError` and `OnCompleted`.

Best practices: consider events (single app), `IAsyncEnumerable<T>` (async pull) or `Channel<T>` before this pattern; use a dedicated type for notification data; do not depend on the order observers are notified; make `Subscribe` and `Dispose` thread-safe; treat `OnError` as informational and call it only when updates cannot continue; do not unregister observers inside `Subscribe`; document any additional contract.

Reactive Extensions builds operators on these interfaces.

**Real-world example** a minimal observer with an unsubscribe token.

```csharp
class Printer : IObserver<int>
{
    public void OnNext(int v) => Console.WriteLine(v);
    public void OnError(Exception e) => Console.WriteLine(e.Message);
    public void OnCompleted() => Console.WriteLine("done");
}

IDisposable sub = source.Subscribe(new Printer());
sub.Dispose();   // observers must be able to stop receiving
```

**Official documentation**

- [Observer pattern](https://learn.microsoft.com/en-us/dotnet/standard/events/observer-design-pattern)

**Keywords:** `IObservable, IObserver, OnNext, OnError, OnCompleted, observer pattern, Rx, push-based`

**Follow-ups:**

-   How does `IObservable<T>` differ from `IEnumerable<T>`?
-   What must `Dispose` on the subscription token do?

## dn-memory-108 --- How should you handle and throw exceptions in .NET?

**question_id:** `dn-memory-108`\
**topic_id:** `dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How should you handle and throw exceptions in .NET?

**Answer**

Use exceptions for exceptional conditions, not control flow (prefer `TryParse`-style APIs for expected failures). Catch specific types, most specific first, only where you can act, and use `finally` or `using` for cleanup.

Rethrow with `throw;` (preserves the stack trace), never `throw ex;`; wrap with a new exception passing the original as `InnerException`. Use `ArgumentNullException.ThrowIfNull` and related guard helpers for arguments, and standard exception types before inventing new ones; derive custom exceptions from `Exception` with the standard constructors.

Use exception filters (`when`) to select without unwinding. Do not catch `Exception` and swallow it; let unexpected exceptions reach a global handler, and log once. In async code, exceptions are captured in the returned `Task`.

**Real-world example** catch narrowly, preserve the stack, use `finally`/`using` for cleanup.

```csharp
try { await repo.SaveAsync(order); }
catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2627 })
{
    throw new DuplicateOrderException(order.Id, ex);   // wrap with the inner exception
}
catch (Exception) { logger.LogError("Save failed"); throw; }   // 'throw;' keeps the stack, 'throw ex;' resets it

ArgumentNullException.ThrowIfNull(order);
```

**Official documentation**

- [Exception best practices](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `exceptions, throw, finally, exception filter, InnerException, ThrowIfNull, TryParse`

**Follow-ups:**

-   Why is `throw ex;` wrong?
-   What happens to an exception thrown in an `async void` method?

## dn-memory-109 --- What are attributes and how does reflection read them?

**question_id:** `dn-memory-109`\
**topic_id:** `dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

What are attributes and how does reflection read them?

**Answer**

Attributes attach declarative metadata to assemblies, types, members and parameters. A custom attribute is a class deriving from `System.Attribute`, named with an `Attribute` suffix and constrained by `[AttributeUsage]` (targets, `AllowMultiple`, `Inherited`).

It is stored in assembly metadata and does nothing by itself: frameworks read it with reflection, for example `Attribute.GetCustomAttribute`, `MemberInfo.GetCustomAttributes` or `IsDefined`, and act on it (serialization names, validation, DI keys).

Reflection also lets you inspect and invoke types at run time, at a cost: it is slower than direct calls and unfriendly to trimming and Native AOT, which is why source generators are replacing it for serializers, regex, logging and configuration binding.

**Real-world example** define an attribute and read it with reflection.

```csharp
[AttributeUsage(AttributeTargets.Property)]
public sealed class AuditAttribute(string label) : Attribute { public string Label { get; } = label; }

var audited = typeof(Order).GetProperties()
    .Where(p => p.GetCustomAttribute<AuditAttribute>() is not null)
    .Select(p => p.Name);
```

**Official documentation**

- [Reflection](https://learn.microsoft.com/en-us/dotnet/fundamentals/reflection/overview)

**Keywords:** `attributes, AttributeUsage, reflection, GetCustomAttributes, metadata, source generators, Native AOT`

**Follow-ups:**

-   How do you cache reflection results to avoid repeated cost?
-   Why do trimmers struggle with reflection-based code?

## dn-memory-incident-01 --- A small retained slice holds an entire download

**question_id:** `dn-memory-incident-01`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A small retained slice holds an entire download. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
return packet.AsMemory(0,16);
```

**Answer**

**What happens.** `AsMemory(0, 16)` creates a view over the original array, not a copy. As long as the 16-byte header is kept (in a cache or a long-lived object), the garbage collector must keep the whole underlying array alive, which here is an entire multi-megabyte download. Memory grows with every cached header.

**Fix.** When a small piece must outlive its large buffer, copy it: `packet.AsSpan(0, 16).ToArray()` allocates just 16 bytes and lets the big array be collected. Keep using spans or memory views for short-lived processing, where avoiding copies is the point.

**Watch for.** The same applies to `ArraySegment`, `Substring` on older frameworks' patterns that kept references, and slices of pooled buffers (which are even worse because the pool will reuse the array). A memory profiler or `dotnet-gcdump` shows the large arrays and what roots them. The regression test: take the header, drop the packet, force a GC and assert a `WeakReference` to the packet array is no longer alive.

**Real-world example** — corrected fragment

```csharp
return packet.AsSpan(0,16).ToArray();
```

**Regression check** — Mutate the source and measure retained heap after many packets. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Span of T](https://learn.microsoft.com/en-us/dotnet/api/system.span-1)

**Keywords:** `Types, Collections and Memory, scenario, entire, download`

**Follow-ups:**

- What changes if the slice is consumed immediately?
- What would a caller relying on the previous behavior need to change?
