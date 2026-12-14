# TOPIC --- Types, Collections and Memory
**topic_id:** `dn-memory`
**priority:** `Core`

<!-- Batch 6 from dotnet-fundamentals.pdf pp. ~865-1002 (generics, collections, events, observer, exceptions). Staged outside data/question-bank. The exceptions and reflection/attributes sections (974-1002, 1170-1227) were only skimmed, so those two questions lean on general .NET knowledge and should be checked against the text. -->

## dn-memory-101 --- What are the advantages of generics over object-based collections, and how do nested generic types behave?

**question_id:** `dn-memory-101`\
**topic_id:** `dn-memory`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What are the advantages of generics over object-based collections, and how do nested generic types behave?

**Answer**

Generic types have type parameters as placeholders (`List<T>`, `Dictionary<TKey,TValue>`, generic methods and delegates). Advantages: compile-time type safety instead of runtime casts and `InvalidCastException`; no boxing of value types, which makes `List<int>` much faster and lighter than `ArrayList` (the docs' sort comparison shows the generic list clearly ahead); less code duplication; and the runtime keeps the closed type distinct (`List<int>` is not `List<string>`). The CLR treats a type nested in a generic type as generic itself, even if it declares no type parameters, because it depends on the enclosing type's parameters. `Nullable<T>` is a generic struct that lets value types hold null.

Example: a generic cache avoids boxing and casts.

```csharp
var ids = new List<int> { 1, 2, 3 };   // no boxing, no cast
int first = ids[0];

var old = new ArrayList { 1, 2, 3 };   // boxes each int
int second = (int)old[1]!;             // runtime cast, InvalidCastException risk

class Outer<T> { public class Nested { public T? Value; } } // Outer<int>.Nested != Outer<string>.Nested
```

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

Variance describes reference conversions between constructed generic types whose type arguments are related by inheritance. **Covariance** (`out T`) lets `IEnumerable<Derived>` be used where `IEnumerable<Base>` is expected; it is allowed when `T` is used only as an output (`IEnumerable<T>`, `IEnumerator<T>`, `IQueryable<T>`, `IGrouping`). **Contravariance** (`in T`) lets `IComparer<Base>` be used as `IComparer<Derived>`; it is allowed when `T` is used only as an input (`IComparer<T>`, `IComparable<T>`, `IEqualityComparer<T>`). `Func<in T, out TResult>` has contravariant parameters and covariant return; `Action<in T>` is contravariant. Variance applies only to interfaces and delegates, only to reference-type arguments, and `List<T>` and arrays are not variant in a type-safe way (array covariance can throw `ArrayTypeMismatchException`).

Example: covariance on `IEnumerable<out T>`, contravariance on `IComparer<in T>`.

```csharp
IEnumerable<string> names = new List<string> { "a", "b" };
IEnumerable<object> objs = names;                // covariant: out T

IComparer<object> byHash = Comparer<object>.Create((x, y) => x.GetHashCode().CompareTo(y.GetHashCode()));
IComparer<string> strCmp = byHash;               // contravariant: in T

object[] arr = new string[1];
arr[0] = 1;                                      // throws ArrayTypeMismatchException
```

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

`Contains`, `IndexOf`, `Remove` and dictionary/hash-set lookups use an equality comparer, by default `EqualityComparer<T>.Default`, which uses `IEquatable<T>` if implemented and otherwise `Equals(object)`/`GetHashCode`. `Sort` and `BinarySearch` use an ordering comparer, `Comparer<T>.Default`, based on `IComparable<T>`; pass an `IComparer<T>`/`Comparison<T>` for other orderings. If you override `Equals` you must override `GetHashCode` consistently, and keys must not mutate while in a hash collection. Implement `IEquatable<T>` on structs to avoid boxing. Hashing and ordering use the same comparer contract, so a custom `IEqualityComparer<T>` (for example `StringComparer.OrdinalIgnoreCase`) changes both.

Example: a struct key with `IEquatable<T>` avoids boxing in dictionaries.

```csharp
public readonly record struct OrderKey(int Tenant, int Id);   // generates IEquatable<OrderKey>

var lookup = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
lookup["Abc"] = 1;
bool found = lookup.ContainsKey("aBC");                         // true: comparer changes hashing and equality

people.Sort((a, b) => string.CompareOrdinal(a.Name, b.Name));   // Comparison<T> for a custom order
```

**Keywords:** `IEquatable, IComparable, EqualityComparer, GetHashCode, Sort, BinarySearch, custom comparer`

**Follow-ups:**

-   What goes wrong if two equal objects return different hash codes?
-   Why should value-type keys implement `IEquatable<T>`?

## dn-memory-104 --- How do you choose between List, Dictionary, HashSet, SortedDictionary, Queue and the immutable collections?

**question_id:** `dn-memory-104`\
**topic_id:** `dn-memory`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

How do you choose between List, Dictionary, HashSet, SortedDictionary, Queue and the immutable collections?

**Answer**

Pick by access pattern and complexity. `List<T>`: index access O(1), append amortised O(1), search O(n); array-backed with capacity vs count (set capacity up front when known). `Dictionary<TKey,TValue>`: hash-based keyed lookup O(1) average; `HashSet<T>`: set membership and set operations; `SortedDictionary`/`SortedList`/`SortedSet`: keep keys ordered (tree O(log n) inserts versus `SortedList`'s array with cheaper memory but O(n) inserts); `Queue<T>`/`Stack<T>`/`LinkedList<T>` for FIFO/LIFO/frequent middle inserts. Immutable collections (`ImmutableArray`, `ImmutableList`, `ImmutableDictionary`) are safe to share, and each has a Builder to batch modifications cheaply. Prefer generic collections over `ArrayList`/`Hashtable`, and use LINQ to Objects for readable filtering/grouping over `IEnumerable<T>`.

Example: pick the structure from the access pattern.

```csharp
var byId = items.ToDictionary(i => i.Id);                    // O(1) average key lookup
var seen = new HashSet<string>(StringComparer.Ordinal);      // membership test
var sorted = new SortedDictionary<DateTime, Order>();        // ordered iteration, O(log n)
ImmutableArray<int> snapshot = list.ToImmutableArray();      // safe to share
var list = new List<Order>(capacity: 10_000);                // pre-size when the count is known
```

**Keywords:** `List, Dictionary, HashSet, SortedDictionary, Queue, ImmutableArray, Big-O, collection choice`

**Follow-ups:**

-   When is `SortedList` better than `SortedDictionary`?
-   What are the costs of resizing a `List<T>` or `Dictionary`?

## dn-memory-105 --- Which thread-safe collections does .NET provide and when do you use each?

**question_id:** `dn-memory-105`\
**topic_id:** `dn-memory`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

Which thread-safe collections does .NET provide and when do you use each?

**Answer**

`System.Collections.Concurrent` provides scalable thread-safe collections that use fine-grained locking and lock-free techniques (SpinLock, SpinWait, SemaphoreSlim, CountdownEvent) rather than one big lock: `ConcurrentDictionary<TKey,TValue>` (use `GetOrAdd`/`AddOrUpdate`; factory delegates may run more than once), `ConcurrentQueue<T>`, `ConcurrentStack<T>`, `ConcurrentBag<T>` (unordered, good for object pools), and `BlockingCollection<T>` (a bounded, blocking producer/consumer wrapper over any `IProducerConsumerCollection<T>`). The old `System.Collections` types only offer a `Synchronized` wrapper, which is not truly scalable. For async pipelines prefer `Channel<T>`, and for read-mostly shared data prefer immutable collections or `FrozenDictionary`.

Example: `ConcurrentDictionary.GetOrAdd` and a bounded producer/consumer.

```csharp
var cache = new ConcurrentDictionary<string, Lazy<Task<Customer>>>();
Task<Customer> Get(string id) =>
    cache.GetOrAdd(id, k => new Lazy<Task<Customer>>(() => LoadAsync(k))).Value; // factory may run twice, Lazy makes the work run once

var queue = new BlockingCollection<Job>(boundedCapacity: 100);
queue.Add(job);
foreach (var j in queue.GetConsumingEnumerable()) Process(j);
```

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

An event is a message an object sends to signal that something happened; the sender does not know who handles it. Events are built on delegates. The standard pattern is `event EventHandler<TEventArgs> ThresholdReached;`, where the handler signature is `(object? sender, TEventArgs e)` and the data class ends with `EventArgs`; custom delegate types are only for legacy compatibility. Raise it with a protected virtual `OnThresholdReached` that calls `Handler?.Invoke(this, e)` (copy-and-null-check is thread-safe because delegates are immutable). Subscribers use `+=`/`-=`; handlers can be static (class lifetime) or dynamic. Unsubscribing matters: a long-lived publisher keeps subscribers alive, which is a classic memory leak. A class with many events can use event properties backed by an `EventHandlerList` to avoid allocating one field per event per instance.

Example: the standard event pattern.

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

The observer pattern gives a provider (subject) push-based notification to subscribed observers. In .NET, `IObservable<T>.Subscribe(IObserver<T>)` returns an `IDisposable` used to unsubscribe, and observers implement `OnNext`, `OnError` and `OnCompleted`. Best practices: consider events (single app), `IAsyncEnumerable<T>` (async pull) or `Channel<T>` before this pattern; use a dedicated type for notification data; do not depend on the order observers are notified; make `Subscribe` and `Dispose` thread-safe; treat `OnError` as informational and call it only when updates cannot continue; do not unregister observers inside `Subscribe`; document any additional contract. Reactive Extensions builds operators on these interfaces.

Example: a minimal observer with an unsubscribe token.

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

Use exceptions for exceptional conditions, not control flow (prefer `TryParse`-style APIs for expected failures). Catch specific types, most specific first, only where you can act, and use `finally` or `using` for cleanup. Rethrow with `throw;` (preserves the stack trace), never `throw ex;`; wrap with a new exception passing the original as `InnerException`. Use `ArgumentNullException.ThrowIfNull` and related guard helpers for arguments, and standard exception types before inventing new ones; derive custom exceptions from `Exception` with the standard constructors. Use exception filters (`when`) to select without unwinding. Do not catch `Exception` and swallow it; let unexpected exceptions reach a global handler, and log once. In async code, exceptions are captured in the returned `Task`.

Example: catch narrowly, preserve the stack, use `finally`/`using` for cleanup.

```csharp
try { await repo.SaveAsync(order); }
catch (DbUpdateException ex) when (ex.InnerException is SqlException { Number: 2627 })
{
    throw new DuplicateOrderException(order.Id, ex);   // wrap with the inner exception
}
catch (Exception) { logger.LogError("Save failed"); throw; }   // 'throw;' keeps the stack, 'throw ex;' resets it

ArgumentNullException.ThrowIfNull(order);
```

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

Attributes attach declarative metadata to assemblies, types, members and parameters. A custom attribute is a class deriving from `System.Attribute`, named with an `Attribute` suffix and constrained by `[AttributeUsage]` (targets, `AllowMultiple`, `Inherited`). It is stored in assembly metadata and does nothing by itself: frameworks read it with reflection, for example `Attribute.GetCustomAttribute`, `MemberInfo.GetCustomAttributes` or `IsDefined`, and act on it (serialization names, validation, DI keys). Reflection also lets you inspect and invoke types at run time, at a cost: it is slower than direct calls and unfriendly to trimming and Native AOT, which is why source generators are replacing it for serializers, regex, logging and configuration binding.

Example: define an attribute and read it with reflection.

```csharp
[AttributeUsage(AttributeTargets.Property)]
public sealed class AuditAttribute(string label) : Attribute { public string Label { get; } = label; }

var audited = typeof(Order).GetProperties()
    .Where(p => p.GetCustomAttribute<AuditAttribute>() is not null)
    .Select(p => p.Name);
```

**Keywords:** `attributes, AttributeUsage, reflection, GetCustomAttributes, metadata, source generators, Native AOT`

**Follow-ups:**

-   How do you cache reflection results to avoid repeated cost?
-   Why do trimmers struggle with reflection-based code?
