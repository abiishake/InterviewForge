# Zecko AI --- 10-Year .NET Developer Interview Question Bank

> Database-friendly interview bank based on the supplied .NET
> technology/skills matrix. Each question has stable identifiers and
> classification fields.

## Record Format

Every record uses: `question_id`, `topic_id`, `difficulty`,
`question_type`, `question`, `answer`, `keywords`, `follow_ups`.

# TOPIC --- C# and .NET Language Internals

**topic_id:** `csharp`\
**priority:** `Core`\
**category:** `Interview`

## csharp-001 --- What is the difference between class, struct, record and record struct?

**question_id:** `csharp-001`\
**topic_id:** `csharp`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is the difference between class, struct, record and record struct?

**Answer**

A class is a reference type and is appropriate when identity, mutable
state or polymorphism matters. A struct is a value type and is copied by
value, so it should generally be small and value-like. A record provides
concise data-oriented syntax and value-based equality, while a record
struct combines record semantics with value-type behavior. In an
enterprise application I would commonly use classes for EF entities,
records for immutable DTOs/commands where useful, and structs only when
their value semantics and small size provide a real benefit.

**Real-world example**

In an insurance claims platform the Claim entity is a class
because it has identity and a lifecycle tracked by EF Core;
CreateClaimCommand and ClaimResponse are records with init-only properties so their top-level values are fixed after initialization
and compare by value in tests; and a readonly record struct Money
(amount plus currency) avoids heap allocations when millions of line
items are summed. Making the Claim entity itself a mutable struct would
cause surprising copy bugs because changes would apply to copies.

**Follow-up** — Is a record deeply immutable?

A positional record class uses init-only properties by default, but a referenced list can still change. A with-expression copies that list reference. Use immutable members or explicitly clone it when the copy must be independent.

**Worked example.** Two Money values with equal amounts and currencies compare equal. Two separately constructed Claim objects keep distinct identities.

**Official documentation**

- [Records](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/records)
- [C# structs](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/structs)

**Keywords:**
`class, struct, record, record struct, value semantics, reference types, immutability`

**Follow-ups:**

-   When would a mutable struct cause a bug that a class would not?
-   How does `with` on a record behave for reference-type properties?
-   Why are records a poor fit for EF Core entities?

## csharp-002 --- Explain IEnumerable versus IQueryable and why it matters in EF Core.

**question_id:** `csharp-002`\
**topic_id:** `csharp`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain IEnumerable versus IQueryable and why it matters in EF Core.

**Answer**

IEnumerable represents a sequence that is normally processed in .NET
memory. IQueryable represents a query expression that a provider such as
EF Core can translate into SQL. Keeping an EF query as IQueryable allows
filtering, projection and ordering to execute in the database. Calling
ToList too early can materialize a large result set and move subsequent
filtering into memory. A senior developer should know where execution
happens and inspect generated SQL rather than assuming LINQ is always
executed in the application.

**Real-world example**

A back-office reporting
endpoint for an e-commerce company called context.Orders.ToList() and
then filtered by date in memory, pulling an entire orders table into the
web server and spiking memory. Keeping the query as IQueryable and
applying Where and Select before materializing made SQL Server return
only the few hundred rows needed, and logging the generated SQL in a
lower environment confirmed the filter had moved into the WHERE clause.

**Follow-up** — Where does a filter run after AsEnumerable?

The operator itself just changes which LINQ extensions bind. A subsequent Where runs in the client when enumerated. Inspect the generated SQL and the number of rows crossing the network.

**Official documentation**

- [IQueryable](https://learn.microsoft.com/en-us/dotnet/api/system.linq.iqueryable-1)
- [IEnumerable](https://learn.microsoft.com/en-us/dotnet/api/system.collections.generic.ienumerable-1)
- [Client vs. server evaluation in EF Core](https://learn.microsoft.com/en-us/ef/core/querying/client-eval)

**Keywords:**
`IEnumerable, IQueryable, EF Core, deferred execution, expression trees, client evaluation`

**Follow-ups:**

-   What happens if you call a custom C# method inside an IQueryable Where clause?
-   Why can AsEnumerable() in the middle of a query cause a full table read?
-   How would you spot an accidental client-side filter in production?

## csharp-003 --- Explain async/await, Task and Thread.

**question_id:** `csharp-003`\
**topic_id:** `csharp`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain async/await, Task and Thread.

**Answer**

A Thread is an execution resource; Task represents asynchronous work or
a future result. async/await is language support for composing
asynchronous operations. During an I/O operation such as SQL or HTTP,
await allows the current thread to return to the runtime instead of
blocking while the external resource responds. This improves scalability
for I/O-heavy servers. It does not make CPU-bound work free: CPU-heavy
work still consumes CPU and may require a different execution strategy.

**Real-world example**

A payments API that awaits a bank-gateway call and a
SQL query lets a small set of threads serve thousands of concurrent
requests during a sale. The classic failure is a legacy MVC action
calling .Result on an async method, which blocks a thread per request
and freezes the site under load until the call chain is async end to
end. CPU-bound work such as PDF generation or image resizing belongs on
a worker fed by a queue, not wrapped in Task.Run on the web server.

**Follow-up** — Does awaiting a completed task suspend the caller?

No. The continuation can run synchronously when the awaiter is already complete. A test using only completed tasks can miss ordering bugs that appear with real I/O.

**Official documentation**

- [Asynchronous programming](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/)
- [The Task asynchronous programming model](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/task-asynchronous-programming-model)

**Keywords:** `async, await, Task, Thread, thread pool, I/O-bound, CPU-bound`

**Follow-ups:**

-   Why does async not make a CPU-bound calculation faster?
-   What happens to the thread while an awaited database call is in flight?
-   When would you still use Task.Run in an ASP.NET Core app?

## csharp-004 --- What are exception handling best practices in C#, and what is the difference between throw and throw ex?

**question_id:** `csharp-004`\
**topic_id:** `csharp`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are exception handling best practices in C#, and what is the
difference between throw and throw ex?

**Answer**

Catch only exceptions you can handle or add context to, let the rest
bubble to a central handler, and never swallow exceptions silently. Use
throw to rethrow because it preserves the original stack trace, while
throw ex resets it. Prefer specific exception types, exception filters
(catch when) for conditional handling, and avoid using exceptions for
normal control flow because they are expensive.

**Example.**

```csharp
try { await gateway.ChargeAsync(order, ct); }
catch (HttpRequestException ex) when (ex.StatusCode == HttpStatusCode.TooManyRequests)   // filter: no unwind if false
{
    throw new PaymentDeferredException(order.Id, ex);   // add context, keep the original as InnerException
}
catch (Exception ex)
{
    logger.LogError(ex, "Charge failed for {OrderId}", order.Id);
    throw;          // preserves the original stack trace; "throw ex;" would restart it here
}
```

Don't catch `Exception` just to log and rethrow at every layer, because that logs the same error five times. Log once at the boundary, in `UseExceptionHandler` or `IExceptionHandler`, and return ProblemDetails. Use `TryParse` or result types for *expected* failures such as validation, and keep exceptions for exceptional ones.

**Real-world example**

a
payment service caught Exception, logged a message and returned null, so
failed charges looked like successes in reports; replacing that with a
domain PaymentDeclinedException handled at the API boundary and mapped
to a 402 or 422 ProblemDetails made failures visible, and using throw
instead of throw ex kept the original stack frame that pointed to the
gateway call.

**Follow-up** — What if the exception must cross a queue boundary?

Within one process ExceptionDispatchInfo can preserve the original throw context for a later rethrow. Across processes use a sanitized failure contract and a correlation ID, keeping stack details in internal diagnostics.

**Official documentation**

- [Exception best practices](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:**
`exception handling, throw vs throw ex, ProblemDetails, ExceptionDispatchInfo, global exception handler`

**Follow-ups:**

-   Where should exceptions be caught in a layered API, and where should they not?
-   How do you map domain exceptions to HTTP status codes without leaking internals?
-   When is using exceptions for control flow acceptable?

## csharp-005 --- How do generics work in C#, and what are covariance, contravariance and generic constraints?

**question_id:** `csharp-005`\
**topic_id:** `csharp`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do generics work in C#, and what are covariance, contravariance and generic constraints?

**Answer**

Generics in .NET are reified: the runtime keeps the real type argument, so `List<int>` stores ints without boxing and `typeof(T)` works, unlike Java's type erasure. Constraints (`where T : class, new(), IComparable<T>`, `notnull`, `unmanaged`, static abstract interface members) tell the compiler what operations are legal.

Variance applies only to interfaces and delegates: `out T` (covariance) lets `IEnumerable<Dog>` be used as `IEnumerable<Animal>` because T is only returned; `in T` (contravariance) lets `Action<Animal>` be used as `Action<Dog>` because T is only consumed.

Arrays are covariant too but unsafely, which throws `ArrayTypeMismatchException` at runtime. Example: a repository `IReadRepository<out TEntity>` can be injected where a base-entity reader is expected, while `IValidator<in TCommand>` lets one validator for a base command validate derived commands.

**Follow-up** — Why is a mutable List of derived objects invariant?

If it were writable through a list of the base type, the caller could insert an unrelated subtype. A read-only producer interface can safely expose the wider reference type.

**Official documentation**

- [Variance in generics](https://learn.microsoft.com/en-us/dotnet/standard/generics/covariance-and-contravariance)

**Keywords:** `generics, reified, constraints, covariance, contravariance, out, in, boxing`

**Follow-ups:**

-   Why is List<T> not covariant?
-   What does the unmanaged constraint allow?
-   How do generic static abstract members enable generic math?

## csharp-006 --- Why can a closed component still receive callbacks from a singleton publisher?

**question_id:** `csharp-006`\
**topic_id:** `csharp`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why can a closed component still receive callbacks from a singleton publisher?

**Answer**

A delegate is a type-safe object holding a reference to a method plus its target instance; `Func`, `Action` and `Predicate` cover most needs. An `event` is a delegate field with restricted access: outside code can only subscribe or unsubscribe, not invoke or overwrite it.

The publisher's invocation list holds a strong reference to every subscriber, so a long-lived publisher (a static event, a singleton service, a message bus) keeps short-lived subscribers alive forever if they never unsubscribe.

Example: a WPF or Blazor component that subscribes to a singleton `NotificationService.Changed` and is never unsubscribed leaks every page instance ever opened. Fixes: unsubscribe in `Dispose`, use weak events or `WeakReference`, or prefer `IObservable`, channels or a message bus with explicit lifetimes.

Also copy-and-null-check or use `handler?.Invoke(...)` to avoid a null check race. The handlers themselves still need to manage concurrent access.

**Follow-up** — Can unsubscribing stop a callback already in progress?

No. A publisher may already hold a copy of its invocation list. Make teardown idempotent and guard callbacks that touch disposed state. Retain the original delegate when subscribing with a lambda.

**Official documentation**

- [Events](https://learn.microsoft.com/en-us/dotnet/standard/events/)

**Keywords:** `delegates, events, Func, Action, memory leak, unsubscribe, weak reference, invocation list`

**Follow-ups:**

-   How would you find this leak with a memory dump?
-   Why does a lambda subscription make unsubscribing hard?
-   What is the difference between an event and a public delegate field?

## csharp-007 --- Explain LINQ deferred execution and the common pitfalls it causes.

**question_id:** `csharp-007`\
**topic_id:** `csharp`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain LINQ deferred execution and the common pitfalls it causes.

**Answer**

Most LINQ operators such as `Where`, `Select` and `OrderBy` do not run when written; they build a pipeline that runs when you enumerate it with `foreach`, `ToList`, `Count`, `First` and similar.

This lets queries compose lazily and stop early, but it causes pitfalls. Enumerating twice runs the work twice, and the source may have changed in between. Capturing a loop variable or a mutable local means the query sees the value at enumeration time, not at definition time.

Returning a lazy query from a method that holds a `using` resource or a `DbContext` fails because the resource is disposed before enumeration. Multiple enumeration of an expensive query, for example one that calls an API per element, is a classic bug.

Example: `var active = users.Where(u => u.IsActive);` followed by adding a user and calling `active.Count()` includes the new user. Materialize with `ToList()` deliberately when you need a snapshot.

**Follow-up** — What if a query is counted and then returned?

Two enumerations can perform two database reads and even observe different data. Materialize once for a small stable snapshot or issue an explicit paginated query with documented consistency.

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)
- [Deferred execution and lazy evaluation](https://learn.microsoft.com/en-us/dotnet/standard/linq/deferred-execution-lazy-evaluation)

**Keywords:** `LINQ, deferred execution, lazy, ToList, multiple enumeration, closure, yield`

**Follow-ups:**

-   Which operators are streaming and which buffer the whole input?
-   How does yield return implement lazy sequences?
-   Why does Count() on IEnumerable sometimes not enumerate?

## csharp-008 --- What are Span<T>, Memory<T> and ref structs, and when do they matter?

**question_id:** `csharp-008`\
**topic_id:** `csharp`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are Span<T>, Memory<T> and ref structs, and when do they matter?

**Answer**

`Span<T>` is a ref struct that is a typed, bounds-checked window over contiguous memory (an array segment, stack memory from `stackalloc`, or native memory) with no allocation. Because it can point at the stack, it must live on the stack itself: it cannot be a field of a class, be boxed, cross an `await` or be captured in a lambda. `Memory<T>` is the heap-friendly counterpart that can be stored and used in async code, and you call `.Span` to work on it synchronously.

They matter in hot paths such as parsers, protocol readers and string slicing where `Substring` would allocate a new string per token. Example: parsing a CSV line with `ReadOnlySpan<char>` and `int.Parse(span)` avoids thousands of temporary strings per second.

Measure with BenchmarkDotNet first; for ordinary business code the added complexity is not worth it.

**Follow-up** — Can Memory survive the return of a rented array?

It can still reference that storage after the pool leases it to someone else. Keep the owner alive through the final await and return the buffer only after all consumers finish.

**Official documentation**

- [Span of T](https://learn.microsoft.com/en-us/dotnet/api/system.span-1)
- [ref struct types](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/ref-struct)

**Keywords:** `Span, Memory, ref struct, stackalloc, allocation, slicing, ReadOnlySpan, BenchmarkDotNet`

**Follow-ups:**

-   Why can't Span<T> be used across await?
-   How do you pool large buffers (ArrayPool, MemoryPool)?
-   What is a readonly ref struct?

## csharp-009 --- What do pattern matching and nullable reference types add to modern C#?

**question_id:** `csharp-009`\
**topic_id:** `csharp`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What do pattern matching and nullable reference types add to modern C#?

**Answer**

Pattern matching lets `is` and `switch` expressions test shape and value together: type, property (`{ Status: Paid }`), relational (`> 100`), list and logical (`and`, `or`, `not`) patterns, with the compiler checking exhaustiveness for switch expressions.

It replaces long if/else chains and casts with declarative rules. Nullable reference types (NRT) make nullability part of the type system: `string` means not null and `string?` means may be null, and the compiler warns on possible null dereferences.

NRT does not change runtime behavior, so data from JSON, EF or external callers can still be null and needs validation at boundaries. Example: `order switch { { Total: > 1000, Customer.IsVip: true } => Discount.Large, { Total: > 1000 } => Discount.Standard, _ => Discount.None }`.

Turn warnings into errors for new projects and use `required` members and `ArgumentNullException.ThrowIfNull` at public boundaries.

**Follow-up** — Does the null-forgiving operator validate a deserialized value?

No. It suppresses a compiler warning. Validate external data at the boundary and fail with a meaningful contract error before mapping to non-nullable domain fields.

**Official documentation**

- [Pattern matching](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/patterns/pattern-matching)

**Keywords:** `pattern matching, switch expression, nullable reference types, required, null, exhaustive`

**Follow-ups:**

-   What is the null-forgiving operator and when is it a smell?
-   How do NRT annotations work with EF Core?
-   What is a list pattern?

## csharp-010 --- Explain IDisposable, IAsyncDisposable, finalizers and the dispose pattern.

**question_id:** `csharp-010`\
**topic_id:** `csharp`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain IDisposable, IAsyncDisposable, finalizers and the dispose pattern.

**Answer**

The garbage collector reclaims managed memory but not unmanaged resources such as file handles, sockets, database connections or native memory. `IDisposable.Dispose` is the deterministic release point, used with `using`.

A finalizer (`~Type`) is only a safety net: it runs non-deterministically on the finalizer thread, delays collection of the object by a GC generation, and should exist only if the type directly owns an unmanaged handle (prefer wrapping it in a `SafeHandle`).

The full dispose pattern has `Dispose(bool disposing)` and `GC.SuppressFinalize(this)`; sealed classes without unmanaged fields need only a simple `Dispose`. `IAsyncDisposable` with `await using` is for resources whose cleanup is asynchronous, such as flushing a stream or closing a connection.

Example: forgetting to dispose `HttpResponseMessage` or a `SqlDataReader` keeps connections out of the pool until it is exhausted and requests start timing out.

**Follow-up** — Who disposes an injected service?

For a service created by the built-in container, the owning scope normally disposes it. An instance supplied by the application remains its responsibility. Disposing a shared dependency in a consumer can break later calls.

**Official documentation**

- [Disposal pattern](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/implementing-dispose)
- [Implement a DisposeAsync method](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/implementing-disposeasync)

**Keywords:** `IDisposable, IAsyncDisposable, finalizer, SafeHandle, using, dispose pattern, SuppressFinalize`

**Follow-ups:**

-   What happens if Dispose is called twice?
-   Who disposes objects created by the DI container?
-   Why are finalizers expensive?

## csharp-011 --- Why are strings immutable in .NET, and when should you use StringBuilder, interning or culture-aware comparison?

**question_id:** `csharp-011`\
**topic_id:** `csharp`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why are strings immutable in .NET, and when should you use StringBuilder, interning or culture-aware comparison?

**Answer**

Strings are immutable so they are safe to share across threads, safe as dictionary keys (the hash never changes) and cheap to cache or intern. The cost is that every concatenation creates a new object, so building a string in a loop is O(n squared) in copying; `StringBuilder` (or `string.Join`, `string.Create`) avoids that for many appends, while a handful of concatenations is fine because the compiler optimizes them.

Interning keeps one instance per distinct literal and is rarely worth manual use. Comparison matters more in practice: `==` and `Equals` are ordinal by default, but `Compare`, `StartsWith`, `ToUpper` and `IndexOf` can be culture-sensitive.

Use `StringComparison.OrdinalIgnoreCase` for identifiers and keys, and culture-aware comparison only for user-visible sorting. Example: the Turkish culture lowercases `I` to a dotless `ı`, which breaks `ToLower() == "file"` checks.

**Follow-up** — How would you compare protocol identifiers?

Use ordinal semantics and choose the case-sensitive or case-insensitive variant specified by the protocol. A presentation culture can change comparisons when a server moves between regions.

**Official documentation**

- [Strings](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `string, immutable, StringBuilder, interning, ordinal, culture, StringComparison`

**Follow-ups:**

-   What is the Turkish-I problem?
-   How do string interpolation handlers reduce allocations?
-   When is string.Create useful?

## csharp-012 --- How do Equals, GetHashCode and == interact, and what goes wrong when they are inconsistent?

**question_id:** `csharp-012`\
**topic_id:** `csharp`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do Equals, GetHashCode and == interact, and what goes wrong when they are inconsistent?

**Answer**

Hash-based collections (`Dictionary`, `HashSet`) first call `GetHashCode` to pick a bucket and then `Equals` to confirm a match, so the contract is: equal objects must return equal hash codes, and a hash code must not change while the object is a key.

Classes default to reference equality; structs default to field-by-field value equality via reflection, which is slow, so override or use `record struct`. Records generate value equality for you.

If you override `Equals` without `GetHashCode`, lookups silently fail or duplicates appear. Example: using a mutable `Customer` class as a dictionary key and then changing its `Id` makes the entry unreachable because it sits in the old bucket.

Use immutable key types, `HashCode.Combine`, and override `==` consistently or not at all.

**Follow-up** — Why can a dictionary lose a key that is still visible in enumeration?

Changing a field used by the hash code after insertion can send lookups to the wrong bucket. Prefer an immutable key or remove the entry before changing the field and reinserting it.

**Official documentation**

- [Value equality](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/expressions/equality)

**Keywords:** `Equals, GetHashCode, equality, dictionary key, record, reference equality, HashCode.Combine`

**Follow-ups:**

-   What is IEquatable<T> for?
-   Why is default struct equality slow?
-   How does EF Core use equality for tracked entities?


## csharp-incident-01 --- A dictionary loses a customer after a rename

**question_id:** `csharp-incident-01`\
**topic_id:** `csharp`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A dictionary loses a customer after a rename. Customer equality and GetHashCode both use Name. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
key.Name = "Lee"; return map[key];
```

**Answer**

**Cause.** Key equality and hashing use mutable Name.

**Correction.** The entry stays in the old bucket. Use an immutable customer ID.

**What happens.** `Dictionary<TKey,TValue>` stores each entry in a bucket chosen from `GetHashCode()` *at insert time*. With `Name = "Ana"`, the entry lands in the bucket for hash("Ana"). After `key.Name = "Lee"`, a lookup computes hash("Lee") and searches a different bucket, so it finds nothing and throws `KeyNotFoundException`. `ContainsKey` returns `false`, yet the entry still sits in the dictionary and `Count` hasn't changed. Even a new key named "Ana" won't match, because `Equals` now compares against "Lee".

**Fixed code.**

```csharp
public sealed record CustomerKey(Guid Id);            // immutable, identity-based
var map = new Dictionary<CustomerKey, Customer>();
map[new CustomerKey(c.Id)] = c;
c.Name = "Lee";                                        // safe: the key doesn't depend on Name
var found = map[new CustomerKey(c.Id)];
```

The general rule is that anything used as a dictionary key or `HashSet` member must have equality based on fields that never change while it's stored.

**Regression check** — Rename twice and retrieve the original entry. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Value equality](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/statements-expressions-operators/how-to-define-value-equality-for-a-type)

**Keywords:** `C# and .NET Language Internals, scenario, after, rename`

**Follow-ups:**

- What changes if two customers share a display name?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- ASP.NET Core and Web API

**topic_id:** `aspnet-core`\
**priority:** `Core`\
**category:** `Interview`

## aspnet-core-001 --- Explain the ASP.NET Core middleware pipeline.

**question_id:** `aspnet-core-001`\
**topic_id:** `aspnet-core`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain the ASP.NET Core middleware pipeline.

**Answer**

Middleware executes in an ordered request pipeline. A middleware can run
code before calling the next component and after it returns. Ordering is
important: exception handling needs to be early, authentication must
occur before authorization, and endpoint execution must occur at the
correct point in the pipeline. Middleware is ideal for cross-cutting
concerns such as exception handling, correlation IDs, security headers,
request logging and timing.

**A typical order and why it matters.**

```csharp
app.UseExceptionHandler("/error");   // outermost: catches everything below
app.UseHsts();
app.UseHttpsRedirection();
app.UseStaticFiles();                // short-circuits for files, before auth work
app.UseRouting();
app.UseCors();                       // after routing, before auth
app.UseAuthentication();             // sets HttpContext.User
app.UseAuthorization();              // needs User + the selected endpoint
app.UseRateLimiter();
app.MapControllers();                // endpoint execution
```

Each component is `async (context, next) => { before; await next(context); after; }`. "Before" code runs top-down and "after" code runs bottom-up. A component that doesn't call `next` **short-circuits** the pipeline, which is how static files, health checks and an authorization failure (401 or 403) stop the request early. Two common bugs: putting `UseAuthorization` before `UseAuthentication`, which means every request looks anonymous, and writing headers after `next` once the response has started, which throws because the headers were already sent.

**Real-world example**

In a multi-tenant SaaS
API the order is typically exception handler, correlation-ID middleware,
HTTPS redirection, routing, CORS, authentication, authorization, then
endpoints. A frequent real bug is registering UseCors after
authentication: browser preflight OPTIONS requests are rejected with 401
and the SPA fails only in production, while placing UseAuthorization
before UseAuthentication makes every caller look anonymous.

**Follow-up** — What changes after the response starts?

Once headers are committed, a later exception cannot safely replace the status and body with a fresh error document. Log the trace ID and handle the interrupted stream according to its protocol.

**Worked example.** If middleware A calls B, A starts first and resumes after B returns. A short circuit in A prevents B from running.

**Official documentation**

- [ASP.NET Core middleware](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/middleware/)
- [ASP.NET Core APIs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/apis)

**Keywords:** `middleware, request pipeline, ASP.NET Core, ordering, short-circuit, UseRouting, UseAuthentication`

**Follow-ups:**

-   What breaks if UseAuthorization is placed before UseRouting?
-   How would you write middleware that measures request duration?
-   When should logic be a filter instead of middleware?

## aspnet-core-002 --- Explain Singleton, Scoped and Transient dependency injection lifetimes.

**question_id:** `aspnet-core-002`\
**topic_id:** `aspnet-core`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain Singleton, Scoped and Transient dependency injection lifetimes.

**Answer**

| Lifetime | Instance created | Use for | Watch out for |
|---|---|---|---|
| **Singleton** | Once per container (app lifetime) | Stateless or thread-safe services: config wrappers, `IMemoryCache`, HTTP client factories, compiled regex or caches | Must be **thread-safe**. Must **not capture scoped services** |
| **Scoped** | Once per scope. In ASP.NET Core that's **one per HTTP request** | `DbContext`, unit of work, per-request user or tenant context | Not available outside a scope, such as background services or singletons |
| **Transient** | **Every time** it's resolved | Lightweight stateless helpers | Disposable transients resolved from the root are kept until the app stops, which leaks memory |

**Captive dependency, the key bug:** a singleton that takes a scoped `DbContext` in its constructor keeps *one* context forever. It's shared by concurrent requests, which causes "A second operation was started on this context instance" errors, stale tracked data and growing memory. A transient injected into a singleton is likewise captured as effectively a singleton. ASP.NET Core's `ValidateScopes`, on by default in Development, throws at resolve time. Turn on `ValidateOnBuild` as well.

**Fix when a singleton or background service needs scoped work:**

```csharp
public sealed class PriceRefresher(IServiceScopeFactory scopes) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            await using var scope = scopes.CreateAsyncScope();          // new scope per unit of work
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            await RefreshAsync(db, ct);
            await Task.Delay(TimeSpan.FromMinutes(5), ct);
        }
    }
}
```

Alternatively, register `AddDbContextFactory<AppDbContext>()` and create a short-lived context with `CreateDbContextAsync`.

**Other points:**
- The container disposes the `IDisposable` instances it created when their scope ends. It doesn't dispose instances you registered yourself with `AddSingleton(instance)`.
- `HttpClient` should come from `IHttpClientFactory` or typed clients. A singleton `HttpClient` needs `PooledConnectionLifetime` to pick up DNS changes.
- The rule of thumb: a service's lifetime must be **≤ the lifetimes of the dependencies it holds**.

**Real-world example**

A team registered a CachedPricingService
as a singleton that took a scoped DbContext in its constructor. Scope
validation flags this in Development, but in production it showed up as
DbContext concurrency errors because one context was shared across
requests. The fix was to inject IServiceScopeFactory (or
IDbContextFactory) and create a short scope for each refresh.

**Follow-up** — How does a background service use a scoped database context?

Create a scope for each unit of work, resolve the context there and await that work before disposal. Parallel jobs need separate contexts.

**Official documentation**

- [Service lifetimes](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/service-lifetimes)

**Keywords:**
`dependency injection, singleton, scoped, transient, DbContext, captive dependency`

**Follow-ups:**

-   What happens when a singleton depends on a scoped DbContext?
-   How does ValidateScopes help catch lifetime bugs?
-   Which lifetime would you choose for a stateless HTTP client wrapper, and why?

## aspnet-core-003 --- How would you design a production-grade ASP.NET Core API?

**question_id:** `aspnet-core-003`\
**topic_id:** `aspnet-core`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you design a production-grade ASP.NET Core API?

**Answer**

I would start with a stable API contract and resource model, then
separate presentation, application/business logic and infrastructure
concerns. Production requirements include authentication and
authorization, validation, centralized error handling, structured
logging, correlation IDs, OpenTelemetry, health checks, timeouts,
appropriate retries, caching where justified, rate limiting and graceful
cancellation. The service should be horizontally scalable, externally
configured, covered by automated tests and deployed through an immutable
CI/CD pipeline with monitoring and rollback.

**Concretely, in .NET 8+:**
- **Contract:** OpenAPI (`AddOpenApi`), versioned routes, and ProblemDetails (`AddProblemDetails`) for every error.
- **Validation:** FluentValidation or DataAnnotations at the edge. Return 400 with field errors, and never let invalid data reach the domain.
- **Security:** JWT bearer or cookie authentication, policy-based authorization, resource ownership checks, and `AddRateLimiter` per client.
- **Resilience:** `AddStandardResilienceHandler()` on outbound `HttpClient`s, timeouts on SQL commands, and `CancellationToken` passed through every layer.
- **Observability:** OpenTelemetry for traces, metrics and logs, structured logging, and `/health/live` plus `/health/ready` endpoints.
- **Data:** EF Core with `AsNoTracking` projections for reads, migrations applied by a pipeline job, and an outbox for events.
- **Operations:** a container image, config from environment variables and Key Vault, stateless instances, graceful shutdown, and canary or blue/green deploys with automated rollback on SLO burn.

The aim is that every one of these is **enforced by default** through templates, shared middleware and analyzers, not left for each team to remember.

**Real-world example**

Consider a bank's account-balance API: Entra ID JWTs validated at API
Management, ProblemDetails for every error, Serilog to Application
Insights with trace IDs, readiness probes that check SQL, Polly timeouts
on the core-banking call, per-client rate limits and blue/green
releases. When the core system slowed down, the timeout and circuit
breaker let the API return a controlled 503 with Retry-After instead of
exhausting its threads.

**Follow-up** — How do you detect a retry that duplicated a write?

Correlate attempts with a stable operation key and audit the committed business identifier. A request count alone cannot distinguish a retry from a new command.

**Worked example.** Submit a malformed order and a valid one. The invalid request should stop before storage and still return a traceable error.

**Official documentation**

- [ASP.NET Core APIs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/apis)

**Keywords:**
`ASP.NET Core, API design, validation, ProblemDetails, health checks, OpenTelemetry, rate limiting`

**Follow-ups:**

-   Which cross-cutting concerns would you put in place before the first endpoint?
-   How do you keep validation consistent across controllers and minimal APIs?
-   What would your production readiness checklist contain?

## aspnet-core-004 --- Why should you use IHttpClientFactory instead of creating HttpClient with new?

**question_id:** `aspnet-core-004`\
**topic_id:** `aspnet-core`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why should you use IHttpClientFactory instead of creating HttpClient
with new?

**Answer**

Creating an HttpClient per request and disposing it leaves sockets in
TIME_WAIT and can cause socket exhaustion, while a single static
HttpClient never refreshes DNS. IHttpClientFactory pools and recycles
handlers, supports named and typed clients and lets you attach
resilience handlers centrally.

**Usage.**

```csharp
builder.Services.AddHttpClient<GitHubClient>(c =>
{
    c.BaseAddress = new Uri("https://api.github.com/");
    c.DefaultRequestHeaders.UserAgent.ParseAdd("my-app");
})
.AddStandardResilienceHandler();                     // retry, circuit breaker, timeouts

public sealed class GitHubClient(HttpClient http)    // typed client: HttpClient injected, don't dispose it
{
    public Task<Repo?> GetRepoAsync(string name, CancellationToken ct) =>
        http.GetFromJsonAsync<Repo>($"repos/{name}", ct);
}
```

The factory rotates the underlying `SocketsHttpHandler` every 2 minutes by default (`HandlerLifetime`), which picks up DNS changes while still reusing connections. Outside DI, for example in a console app, a single long-lived `HttpClient` created with `new SocketsHttpHandler { PooledConnectionLifetime = TimeSpan.FromMinutes(2) }` is also correct. Don't capture a typed client in a singleton, because that keeps one handler forever.

**Real-world example**

a travel API created
new HttpClient inside every request to a hotel-supplier API and began
failing with SocketException under peak load; moving to a typed client
with AddHttpClient, a Polly-based resilience handler and a base address
in configuration removed the exhaustion and gave one place to set
timeouts, retries and a User-Agent header.

**Follow-up** — Is a long-lived HttpClient valid?

Yes. A shared client with a configured pooled connection lifetime can refresh connections as DNS changes. Avoid capturing a short-lived typed client indefinitely in a singleton.

**Official documentation**

- [HTTP client factory](https://learn.microsoft.com/en-us/dotnet/core/extensions/httpclient-factory)

**Keywords:**
`IHttpClientFactory, HttpClient, socket exhaustion, DNS refresh, SocketsHttpHandler, typed clients`

**Follow-ups:**

-   Why is a single static HttpClient also problematic?
-   How do typed clients interact with DI lifetimes?
-   How would you add retries and timeouts to a typed client?

## aspnet-core-005 --- Explain the Options pattern and how you manage configuration and secrets in ASP.NET Core.

**question_id:** `aspnet-core-005`\
**topic_id:** `aspnet-core`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain the Options pattern and how you manage configuration and secrets
in ASP.NET Core.

**Answer**

The Options pattern binds configuration sections to strongly typed
classes. IOptions is a singleton snapshot read at startup,
IOptionsSnapshot is scoped and re-read per request, and IOptionsMonitor
supports change notifications for singletons. Configuration is layered
from appsettings, environment-specific files, environment variables and
secret stores, with later sources overriding earlier ones;
ValidateOnStart catches bad settings at boot. Secrets belong in Key
Vault or a similar store, not in source control.

**Example.**

```csharp
public sealed class SmtpOptions { [Required] public string Host { get; init; } = ""; [Range(1, 65535)] public int Port { get; init; } }

builder.Services.AddOptions<SmtpOptions>()
    .Bind(builder.Configuration.GetSection("Smtp"))
    .ValidateDataAnnotations()
    .ValidateOnStart();                                   // app fails at boot, not on first email

builder.Configuration.AddAzureKeyVault(new Uri(kvUrl), new DefaultAzureCredential());   // secrets via managed identity

public sealed class Mailer(IOptionsMonitor<SmtpOptions> opts) { /* opts.CurrentValue reflects reloads */ }
```

Environment variables override JSON with `__` as the separator (`Smtp__Host`). Use `dotnet user-secrets` in local development. Never log the bound options object, because it may contain secrets.

**Real-world example**

a
team deployed to production with a missing email-provider setting and
found out only when the first email failed; adding data-annotation
validation with ValidateOnStart made the container fail its startup
probe immediately, so the bad release never took traffic.

**Follow-up** — How do invalid settings surface before the first request?

Bind typed options, attach validation rules and use ValidateOnStart for required startup configuration. Test with a missing value and check that diagnostics omit secret values.

**Official documentation**

- [Options](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/configuration/options)

**Keywords:**
`options pattern, IOptions, IOptionsSnapshot, IOptionsMonitor, configuration, Key Vault, user secrets`

**Follow-ups:**

-   Which options interface would you inject into a singleton, and why?
-   How do you validate options at startup so a bad config fails fast?
-   How do secrets reach a container in production without being in appsettings.json?

## aspnet-core-006 --- How do model binding, validation and ProblemDetails work in ASP.NET Core APIs?

**question_id:** `aspnet-core-006`\
**topic_id:** `aspnet-core`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do model binding, validation and ProblemDetails work in ASP.NET Core APIs?

**Answer**

Model binding maps request data (route, query string, headers, body) to action parameters using sources such as `[FromRoute]`, `[FromQuery]`, `[FromBody]` and `[FromServices]`. In controllers with `[ApiController]`, binding failures and validation errors automatically return HTTP 400 with a `ValidationProblemDetails` body, and body parameters are inferred.

Validation comes from data annotations (`[Required]`, `[Range]`), `IValidatableObject`, or FluentValidation for richer rules; minimal APIs need explicit validation or a filter. Return errors in the RFC 9457 ProblemDetails shape (`type`, `title`, `status`, `detail`, `errors`) with a consistent `traceId`, and register `AddProblemDetails()` plus an exception handler so unhandled exceptions follow the same format.

Never expose stack traces in production. Example: a client receives `{ "status": 400, "errors": { "email": ["Invalid format"] } }` and maps each error to a form field. Validate at the boundary and also enforce business rules in the domain.

**Follow-up** — What goes into a public validation response?

Include field paths and stable problem types that clients can act on. Keep stack traces and raw database details out of the response. A trace ID lets support find internal logs.

**Official documentation**

- [Model binding](https://learn.microsoft.com/en-us/aspnet/core/mvc/models/model-binding)

**Keywords:** `model binding, validation, ProblemDetails, ApiController, FluentValidation, FromBody, 400`

**Follow-ups:**

-   Where does validation belong: DTO or domain?
-   How do you validate in minimal APIs?
-   How do you stop over-posting?

## aspnet-core-007 --- What is the difference between middleware, filters and endpoint handlers, and where do cross-cutting concerns go?

**question_id:** `aspnet-core-007`\
**topic_id:** `aspnet-core`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is the difference between middleware, filters and endpoint handlers, and where do cross-cutting concerns go?

**Answer**

Middleware runs for every request in the pipeline, before routing resolves an endpoint (for example exception handling, HTTPS redirection, CORS, authentication, logging), and sees only `HttpContext`.

MVC filters (authorization, resource, action, exception, result) run inside the MVC or endpoint stage, so they know the selected action, bound arguments and result, which makes them right for concerns tied to controllers such as validation, caching headers or wrapping results.

Minimal API endpoint filters play the same role for minimal endpoints. Order matters in middleware: exception handler first, then HTTPS, static files, routing, CORS, authentication, authorization, then endpoints.

Choose middleware for global, framework-level concerns and filters for per-endpoint behavior that needs action context. Example: a correlation-id middleware stamps every request, while an `[Idempotent]` filter reads a header and short-circuits only the endpoints that are marked.

**Follow-up** — Where should validation of a domain invariant live?

Keep it in the application or domain operation so an HTTP endpoint and a queue handler cannot disagree. Endpoint filters can still reject malformed transport inputs early.

**Official documentation**

- [Filters](https://learn.microsoft.com/en-us/aspnet/core/mvc/controllers/filters)

**Keywords:** `middleware, filters, pipeline order, endpoint filter, cross-cutting, HttpContext, authorization filter`

**Follow-ups:**

-   What does short-circuiting mean?
-   Why must authentication come before authorization?
-   Can filters use dependency injection?


## aspnet-core-incident-01 --- An exception handler misses controller failures

**question_id:** `aspnet-core-incident-01`\
**topic_id:** `aspnet-core`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An exception handler misses controller failures. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
app.Map("/pay", Pay); app.UseExceptionHandler("/error");
```

**Answer**

**Cause.** The matching branch short-circuits before the handler runs.

**Correction.** Wrap the branch with exception middleware.

**What happens.** Middleware runs in registration order. `app.Map("/pay", Pay)` creates a branch that **terminates** the pipeline for `/pay`. `UseExceptionHandler` is registered *after* it, so it only wraps requests that didn't match `/pay`. An exception inside `Pay` propagates to the server, which returns a bare 500, or in Development the developer exception page leaks a stack trace. The configured `/error` handler and its ProblemDetails response never run.

**Fixed code.**

```csharp
app.UseExceptionHandler("/error");   // first: wraps everything registered after it
app.UseHsts();
app.Map("/pay", Pay);
// or, inside the branch: app.Map("/pay", b => { b.UseExceptionHandler("/error"); b.Run(Pay); });
```

Exception handling, HSTS and similar middleware go at the **top** of the pipeline, ahead of anything that might short-circuit.

**Regression check** — Throw before response headers and verify a sanitized 500. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [ASP.NET Core middleware](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/middleware/)

**Keywords:** `ASP.NET Core and Web API, scenario, controller, failures`

**Follow-ups:**

- What changes if the response has already started?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- REST API Design

**topic_id:** `rest`\
**priority:** `Core`\
**category:** `Interview`

## rest-001 --- What makes a REST API well designed?

**question_id:** `rest-001`\
**topic_id:** `rest`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What makes a REST API well designed?

**Answer**

A good REST API has predictable resource-oriented URLs, correct HTTP
semantics, consistent status codes and a stable error contract.
Collections should support bounded pagination rather than returning
unbounded data. Filtering and sorting should be explicit. Idempotency
matters for operations that can be retried. Production APIs also need
authentication, authorization, rate limiting, caching where useful,
OpenAPI documentation, observability and backward-compatibility rules.

**Concrete conventions:**
- Use nouns for resources and HTTP methods for actions: `GET /orders/42`, `POST /orders`, `PATCH /orders/42`, `POST /orders/42/cancel` for a state transition.
- Use status codes precisely:
  - 201 with `Location` for a create.
  - 204 for an update or delete with no body.
  - 400 for validation errors, 401 for unauthenticated, 403 for forbidden and 404 for missing.
  - 409 or 412 for conflicts, 422 if you separate semantic errors, 429 for throttling.
- Return one error format everywhere: ProblemDetails (`type`, `title`, `status`, `detail`, `errors`).
- For collections: `GET /orders?status=open&sort=-createdAt&limit=50&cursor=...`, with a server-enforced maximum page size.
- Make GET, PUT and DELETE idempotent. Accept an `Idempotency-Key` header on POSTs that create payments or orders.
- Support caching with `ETag` and `Cache-Control`, and optimistic concurrency with `If-Match`.
- Use consistent casing (camelCase JSON), ISO 8601 UTC timestamps, and money as amount plus currency.

**Real-world example**

Stripe's public API is a well-known reference:
resource-oriented URLs, one consistent error object, cursor pagination,
idempotency keys on POST and date-based versions so integrations keep
working for years. In a legal case-management system, GET
/cases/123/documents?status=filed&pageSize=50 returns a bounded page
with a next cursor, and a 422 with ProblemDetails lists the invalid
fields.

**Follow-up** — How should a client react to a failed conditional update?

After a precondition failure, fetch the new representation and decide whether to merge or prompt the user. Automatically replacing the validator can overwrite a concurrent edit.

**Worked example.** Create a resource then follow its returned location. The subsequent read should identify the same resource.

**Official documentation**

- [API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)
- [ASP.NET Core APIs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/apis)

**Keywords:** `REST, resource design, HTTP methods, status codes, ProblemDetails, OpenAPI, idempotency`

**Follow-ups:**

-   How do you model an action like 'approve invoice' in a resource-oriented API?
-   When would you return 202 instead of 201?
-   How do you document error responses so clients can handle them?

## rest-002 --- How would you paginate a very large dataset?

**question_id:** `rest-002`\
**topic_id:** `rest`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you paginate a very large dataset?

**Answer**

Offset pagination is simple but can become expensive for large offsets
because the database may still need to locate and skip many rows. For
very large or rapidly changing datasets, keyset or cursor pagination is
often better. The query uses an indexed, stable ordering key such as an
ID or carefully designed timestamp-plus-ID pair. The API returns an
opaque cursor to the client. This avoids exposing database-specific
offsets and generally provides more predictable performance.

**Keyset example.**

```sql
-- Page 1
SELECT TOP (50) Id, CreatedAt, Total FROM Orders ORDER BY CreatedAt DESC, Id DESC;
-- Next page: cursor = base64("2025-03-01T10:15:00Z|98123") from the last row
SELECT TOP (50) Id, CreatedAt, Total FROM Orders
WHERE CreatedAt < @lastCreatedAt OR (CreatedAt = @lastCreatedAt AND Id < @lastId)
ORDER BY CreatedAt DESC, Id DESC;      -- index on (CreatedAt DESC, Id DESC)
```

`OFFSET 1000000 ROWS` reads and discards a million rows. A keyset query seeks straight to the position, so page 20,000 costs the same as page 1. Rows inserted between page requests don't cause duplicates or skipped items. The trade-offs are that there's no "jump to page 500" and no cheap exact total count. Most infinite-scroll and export use cases don't need either.

**Real-world example**

An audit-log screen over roughly 200 million rows used OFFSET
5000000 and became slow because SQL Server still had to read and discard
the skipped rows. Switching to keyset pagination (filter on CreatedAt
and Id after the last row returned, ordered by the same columns, backed
by a matching index) kept every page fast regardless of depth. Stripe,
Slack and GitHub's GraphQL API expose opaque cursors for the same
reason.

**Follow-up** — What if multiple records share the same timestamp?

Order by timestamp and a unique tie-breaker. Encode both in the cursor and compare the pair in the same direction on the next page.

**Official documentation**

- [Keyset pagination](https://learn.microsoft.com/en-us/ef/core/querying/pagination)

**Keywords:** `pagination, keyset pagination, cursor, OFFSET FETCH, stable ordering, large datasets`

**Follow-ups:**

-   Why does OFFSET pagination get slower on deep pages?
-   How do you build a cursor when the sort column is not unique?
-   How would you support a total count without scanning the table every time?

## rest-003 --- How would you make a payment POST endpoint idempotent?

**question_id:** `rest-003`\
**topic_id:** `rest`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you make a payment POST endpoint idempotent?

**Answer**

The client sends an idempotency key with the request. The server stores
that key with the resulting business operation and returns the existing
result when the same key is submitted again. The check and business
state change need atomic protection; a simple read-then-write against
Redis can race. For critical operations I would combine an idempotency
record or unique constraint with a database transaction and, if
downstream messaging is involved, an outbox pattern.

**Real-world example**

Stripe asks clients to send an Idempotency-Key header on POST requests;
if a mobile app times out and retries, the original charge is returned
instead of a second one. In an invoicing service, a unique index on
ClientId plus IdempotencyKey inserted in the same transaction as the
payment record meant a double-tapped Pay button created exactly one
payment.

**Follow-up** — What if the same payment key arrives with a different amount?

Store a request fingerprint alongside the key. Reject conflicting reuse and return the previous outcome only for an equivalent request in the same account scope.

**Official documentation**

- [Idempotent requests](https://docs.stripe.com/api/idempotent_requests)

**Keywords:** `idempotency key, payment API, POST, duplicate requests, unique constraint, response replay`

**Follow-ups:**

-   What should the API return if the same key arrives with a different request body?
-   How long would you keep idempotency records, and why?
-   How do you handle a retry that arrives while the first request is still processing?

## rest-004 --- How do you version an API and keep backward compatibility?

**question_id:** `rest-004`\
**topic_id:** `rest`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you version an API and keep backward compatibility?

**Answer**

Prefer additive, backward-compatible changes (new optional fields, new
endpoints) and treat removing or renaming fields as breaking. When a
break is unavoidable, introduce a new version through the URL segment, a
header or a media type, run both versions for a published deprecation
period and use Sunset and Deprecation headers plus usage telemetry to
know when clients have moved. Consumer-driven contract tests protect
compatibility.

**Real-world example**

Stripe pins each account to the API
version it first used and lets customers upgrade deliberately, while an
internal HR API added a middleName field without a version change
because clients ignore unknown fields, and used /v2/employees only when
the employee identifier format changed.

**Follow-up** — Can adding a response enum member break clients?

Yes. Older clients may deserialize into a closed enum or use an exhaustive switch. Exercise a previous client against the new response before calling the change compatible.

**Worked example.** Replay an old client request against the upgraded service and deserialize its response with the old client.

**Official documentation**

- [API design and versioning](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)

**Keywords:**
`API versioning, backward compatibility, breaking changes, deprecation, Sunset header, contract tests`

**Follow-ups:**

-   Which changes are breaking for a JSON API, and which are not?
-   How do you tell clients a version is being retired?
-   How do contract tests help you avoid accidental breaking changes?

## rest-005 --- How would you design an API for a long-running operation such as report generation or document processing?

**question_id:** `rest-005`\
**topic_id:** `rest`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you design an API for a long-running operation such as report
generation or document processing?

**Answer**

Do not hold the HTTP request open. Accept the request, validate it,
return 202 Accepted with a Location header pointing to a status
resource, and process the work in the background through a queue. The
client polls the status resource (with Retry-After guidance) or receives
a webhook or push notification when it finishes, and the final result is
fetched from a result URL. Include an idempotency key so retries do not
start duplicate jobs.

**Real-world example**

a case-management system
generating a 500-page filing packet returns 202 with a job URL, a worker
assembles the PDF and stores it in Blob Storage, and the status resource
later returns a time-limited download link; the earlier synchronous
design timed out at the load balancer after 60 seconds.

**Follow-up** — What if the client disconnects immediately after acceptance?

Persist the operation and its lookup key before acknowledging it. A retry with the same key should recover the original status resource without starting a second worker.

**Official documentation**

- [Asynchronous request-reply](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply)

**Keywords:**
`long-running operations, 202 Accepted, polling, status resource, webhooks, background processing`

**Follow-ups:**

-   How should the status resource represent failure and partial results?
-   When would you use webhooks instead of polling?
-   How do you make the job restartable after a worker crash?


## rest-incident-01 --- Two editors overwrite the same invoice

**question_id:** `rest-incident-01`\
**topic_id:** `rest`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Two editors overwrite the same invoice. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```sql
UPDATE Invoice SET Memo=@m WHERE Id=@id
```

**Answer**

**Cause.** Both clients read version 4 and the second write silently wins.

**Correction.** Bind If-Match to an atomic version check and return 412 for zero changes.

**What happens.** Editors A and B both GET invoice 7 at version 4. A changes the memo to "Paid by card" and saves. B, still holding the version 4 copy, saves "Net 30". The `UPDATE` has no version condition, so B's write silently replaces A's. Nobody gets an error, and A's change is lost.

**Fixed code.**

```sql
UPDATE Invoice SET Memo = @m, Version = Version + 1
WHERE Id = @id AND Version = @expectedVersion;   -- @expectedVersion parsed from If-Match
-- @@ROWCOUNT = 0  -> return 412 Precondition Failed (or 409) with the current representation
```

The GET returns `ETag: "4"` (or a SQL Server `rowversion`, or an EF Core concurrency token), and the client sends `If-Match: "4"` on the PUT or PATCH. The losing editor receives 412, reloads and merges, instead of overwriting blindly. If the client sends no `If-Match`, you can require it by returning 428.

**Regression check** — Race two writes at version 4 and accept exactly one. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)

**Keywords:** `REST API Design, scenario, same, invoice`

**Follow-ups:**

- What changes if the client omits If-Match?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Entity Framework Core

**topic_id:** `ef-core`\
**priority:** `Core`\
**category:** `Interview`

## ef-core-001 --- Explain change tracking and AsNoTracking.

**question_id:** `ef-core-001`\
**topic_id:** `ef-core`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain change tracking and AsNoTracking.

**Answer**

EF Core change tracking keeps entity state in the DbContext so
SaveChanges can determine inserts, updates and deletes. For read-only
APIs, tracking can be unnecessary overhead, so AsNoTracking is useful.
Projection into DTOs is often even better because it selects only
required columns. I would choose tracking based on whether the unit of
work needs entity modification, not simply because AsNoTracking is
always faster.

**Example.**

```csharp
// Tracked: needed when you modify and save
var order = await db.Orders.FirstAsync(o => o.Id == id);
order.Status = OrderStatus.Shipped;
await db.SaveChangesAsync();                 // DetectChanges finds Status changed -> UPDATE Orders SET Status=...

// Read-only list: no snapshots, no identity map
var list = await db.Orders.AsNoTracking().Where(o => o.CustomerId == c).ToListAsync();

// Best for APIs: projection selects only needed columns and is never tracked
var dto = await db.Orders.Where(o => o.Id == id).Select(o => new OrderDto(o.Id, o.Total)).FirstAsync();
```

Tracking keeps a snapshot of each entity's original values, and `DetectChanges` compares them on save, so cost grows with the number of tracked entities. Loading 50,000 tracked rows in a long-lived context is a classic memory and CPU problem. `AsNoTrackingWithIdentityResolution` gives no tracking but still de-duplicates repeated entities in a graph.

**Real-world example**

A product-catalog list endpoint that
loaded full entities with tracking paid for identity resolution and
snapshots it never used; switching to AsNoTracking with a Select into a
ProductListItem DTO reduced memory and latency for pages of thousands of
items. The order-checkout flow, which loads an Order, changes it and
calls SaveChanges, deliberately keeps tracking.

**Follow-up** — Will a projection always prevent tracking?

An anonymous result containing an entity can still track that entity. Project only the scalar fields required by the read model and inspect the change tracker in a test.

**Official documentation**

- [Query tracking](https://learn.microsoft.com/en-us/ef/core/querying/tracking)
- [EF Core](https://learn.microsoft.com/en-us/ef/core/)

**Keywords:** `change tracking, AsNoTracking, DbContext, SaveChanges, identity resolution, read-only queries`

**Follow-ups:**

-   What is AsNoTrackingWithIdentityResolution for?
-   How does change tracking affect memory in a long-running batch job?
-   How would you set no-tracking as the default for a read-only context?

## ef-core-002 --- What is the N+1 query problem?

**question_id:** `ef-core-002`\
**topic_id:** `ef-core`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is the N+1 query problem?

**Answer**

N+1 occurs when one query loads N parent records and then an additional
query runs for each parent to load related data. The result is 1+N
database round trips. Solutions include projection, appropriate Include
usage, batching and carefully designed queries. Include is not a
universal solution because large joins can themselves create excessive
data. Query count, generated SQL and execution plans should be
inspected.

**Example.**

```csharp
// N+1: 1 query for orders, then 1 per order when Customer is lazy-loaded
foreach (var o in await db.Orders.ToListAsync()) Console.WriteLine(o.Customer.Name);

// Fix: one query with a JOIN, returning only what's needed
var rows = await db.Orders.Select(o => new { o.Id, CustomerName = o.Customer.Name }).ToListAsync();
```

For 500 orders, that's 501 round trips at about 1 ms each, against one round trip. N+1 usually hides behind **lazy loading** or a loop that calls a repository per item. Detect it by logging SQL (`LogTo` or `EnableSensitiveDataLogging` in development), watching the database call count per request in traces, or with an integration test that asserts a query count. When `Include` of several collections multiplies rows, a "cartesian explosion", use `AsSplitQuery()`.

**Real-world example**

An HR portal showing 500 employees with
their departments issued 501 queries because the view touched
employee.Department lazily; projecting into an EmployeeDto with a single
Select brought page load down from seconds to milliseconds. The opposite
failure also happens: Include across three collections produced a huge
Cartesian join, which AsSplitQuery fixed.

**Follow-up** — How would you demonstrate that a fix removed N+1 behavior?

Count commands for one parent and again for fifty. With a bounded eager or split query plan, command count should remain bounded as the parent population grows.

**Example walkthrough.** Count the commands for one parent with two child collections. Splitting avoids multiplying sibling rows, but separate reads can observe different commits.

**Official documentation**

- [Efficient querying](https://learn.microsoft.com/en-us/ef/core/performance/efficient-querying)

**Keywords:** `N+1 queries, Include, projection, AsSplitQuery, lazy loading, EF Core logging`

**Follow-ups:**

-   How would you detect N+1 queries in an existing application?
-   When is a split query better than a single query with joins?
-   Why is projecting to a DTO often better than Include?

## ef-core-003 --- How do you handle optimistic concurrency in EF Core?

**question_id:** `ef-core-003`\
**topic_id:** `ef-core`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you handle optimistic concurrency in EF Core?

**Answer**

A common SQL Server implementation uses a rowversion concurrency token.
EF includes the original version in the update condition, so if another
process changed the row first, the update affects no rows and EF raises
a concurrency exception. The application then decides whether to reload
and merge, reject the update or ask the user to retry. This is
preferable to holding long database locks for many ordinary web
workflows.

**Example.**

```csharp
public class Invoice { public int Id { get; set; } public string Memo { get; set; } = ""; [Timestamp] public byte[] RowVersion { get; set; } = []; }

try
{
    invoice.Memo = dto.Memo;
    db.Entry(invoice).Property(i => i.RowVersion).OriginalValue = dto.RowVersion;  // version the client saw
    await db.SaveChangesAsync();   // UPDATE ... WHERE Id=@id AND RowVersion=@original
}
catch (DbUpdateConcurrencyException ex)
{
    var current = await ex.Entries.Single().GetDatabaseValuesAsync();   // null => row was deleted
    return Results.Conflict(new { message = "Changed by someone else", current });
}
```

For APIs, round-trip the version as an `ETag` header and accept it back in `If-Match`. On PostgreSQL, use the `xmin` system column. For non-SQL Server providers, use a `[ConcurrencyCheck]` property you increment yourself.

**Real-world example**

Two case workers open the same
immigration case form and both change the status. With a RowVersion
token the second save raises DbUpdateConcurrencyException and the UI
says the case was changed by someone else and shows the differences,
instead of silently overwriting. Seat, room and appointment booking
systems use the same idea so the last writer does not erase a
colleague's work.

**Follow-up** — Is repeating SaveChanges sufficient after a conflict?

A stale original token will fail again. Compare proposed, original and database values, apply a domain merge policy and refresh the original token before retrying.

**Example walkthrough.** Compare the originally read version, the proposed edit and the latest stored value. A conflict requires deciding which fields can safely be merged.

**Official documentation**

- [Concurrency tokens](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)

**Keywords:** `optimistic concurrency, rowversion, concurrency token, DbUpdateConcurrencyException, EF Core`

**Follow-ups:**

-   How do you present a concurrency conflict to the user?
-   How would you implement a concurrency token on a database without rowversion?
-   When is pessimistic locking the better choice?

## ef-core-004 --- How do you run EF Core migrations safely in production with zero downtime?

**question_id:** `ef-core-004`\
**topic_id:** `ef-core`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you run EF Core migrations safely in production with zero
downtime?

**Answer**

Generate migrations in source control, review the SQL, and apply them
through the pipeline or a dedicated migration job rather than at
application startup in every instance. Because old and new application
versions run side by side during a rolling deployment, use the expand
and contract pattern: add nullable columns or new tables first, deploy
code that works with both shapes, backfill in batches, and only later
add constraints or drop old columns.

**Real-world example**

renaming a
column in one migration broke the old Pods during a rolling update; the
team switched to adding the new column, dual-writing for a release,
backfilling in batches of 10,000 rows to avoid long locks and dropping
the old column a release later.

**Follow-up** — When is it safe to drop a previously used column?

Wait until old binaries and delayed workers have drained, the backfill has been verified and the rollback window no longer requires that column.

**Official documentation**

- [EF Core](https://learn.microsoft.com/en-us/ef/core/)

**Keywords:**
`EF Core migrations, zero downtime, expand and contract, migration bundles, idempotent scripts`

**Follow-ups:**

-   How do you rename a column without downtime?
-   Why should migrations not run automatically at application startup in a scaled-out deployment?
-   How do you roll back a failed migration?

## ef-core-005 --- How do you tune EF Core for bulk and high-throughput work?

**question_id:** `ef-core-005`\
**topic_id:** `ef-core`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you tune EF Core for bulk and high-throughput work?

**Answer**

Avoid loading entities just to update them: use ExecuteUpdate and
ExecuteDelete for set-based changes, batch inserts through SaveChanges
or a bulk library, disable tracking for reads, use compiled queries for
hot paths, AsSplitQuery for large Include graphs and DbContext pooling
to reduce allocation. Keep a DbContext short-lived because it is not
thread-safe.

**Example.**

```csharp
// Set-based update: one SQL statement, no entities loaded (EF Core 7+)
await db.Products.Where(p => p.CategoryId == 5)
    .ExecuteUpdateAsync(s => s.SetProperty(p => p.Price, p => p.Price * 1.1m));

// Inserts: SaveChanges batches automatically (MaxBatchSize); clear the tracker between chunks
foreach (var chunk in rows.Chunk(1000)) { db.AddRange(chunk); await db.SaveChangesAsync(); db.ChangeTracker.Clear(); }

// Hot read path
private static readonly Func<AppDb, int, Task<Product?>> ById =
    EF.CompileAsyncQuery((AppDb db, int id) => db.Products.FirstOrDefault(p => p.Id == id));

builder.Services.AddDbContextPool<AppDb>(o => o.UseSqlServer(cs));
```

For millions of rows, `SqlBulkCopy` or a library such as EFCore.BulkExtensions is 10–100× faster than `SaveChanges`. Note that `ExecuteUpdate` and `ExecuteDelete` bypass the change tracker and interceptors, so audit fields or soft-delete logic in `SaveChanges` overrides won't run.

**Real-world example**

a nightly job that marked 2 million
expired subscriptions inactive loaded every entity and took hours; one
ExecuteUpdate statement with a date filter finished in seconds and used
almost no memory, while per-row domain events were handled by a separate
query for only the affected IDs.

**Follow-up** — Why can a later save undo a bulk change?

ExecuteUpdate bypasses tracked instances. A stale object can later write a conflicting value. Isolate the bulk operation or refresh affected entries before saving.

**Official documentation**

- [EF Core](https://learn.microsoft.com/en-us/ef/core/)

**Keywords:**
`EF Core performance, ExecuteUpdate, ExecuteDelete, bulk insert, batching, compiled queries`

**Follow-ups:**

-   When is SqlBulkCopy a better choice than EF Core?
-   What does ExecuteUpdate skip compared with loading and saving entities?
-   How would you measure that a tuning change actually helped?

## ef-core-006 --- What are eager, lazy and explicit loading in EF Core, and how do you choose?

**question_id:** `ef-core-006`\
**topic_id:** `ef-core`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are eager, lazy and explicit loading in EF Core, and how do you choose?

**Answer**

Eager loading uses `Include`/`ThenInclude` to fetch related data in the same query, so it is predictable and avoids extra round trips but can produce large joined result sets (use `AsSplitQuery` to avoid cartesian explosion).

Lazy loading (proxies or `ILazyLoader`) fetches related data on first property access, which is convenient but hides queries and is the usual source of N+1 problems and failures after the context is disposed.

Explicit loading (`Entry(x).Collection(...).LoadAsync()`) fetches related data on demand under your control. For read endpoints, prefer projection with `Select` into a DTO so only the needed columns come back and no tracking is needed.

Example: an order list page selects `OrderId`, `Total` and `CustomerName` directly rather than loading full `Order` graphs. Default to eager loading or projection, avoid lazy loading in web APIs, and check the generated SQL.

**Follow-up** — When is split loading risky?

The separate statements can see different committed states. If the response needs a consistent snapshot, evaluate the transaction isolation level and the cost of holding it.

**Official documentation**

- [EF Core](https://learn.microsoft.com/en-us/ef/core/)

**Keywords:** `Include, lazy loading, explicit loading, projection, AsSplitQuery, N+1, cartesian explosion`

**Follow-ups:**

-   When does AsSplitQuery hurt?
-   Why is lazy loading risky with serialization?
-   How do you log generated SQL?

## ef-core-007 --- How do value converters, owned types, global query filters and shadow properties help model a domain?

**question_id:** `ef-core-007`\
**topic_id:** `ef-core`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do value converters, owned types, global query filters and shadow properties help model a domain?

**Answer**

Value converters translate between a .NET type and a database type, for example storing an enum as a string, a strongly typed `OrderId` as a Guid, or an encrypted value, which supports value objects and primitive-obsession fixes.

Owned types (`OwnsOne`/`OwnsMany`) map value objects such as `Address` or `Money` into the owner's table (or a separate table) without their own identity. Global query filters apply a predicate to every query for an entity, commonly for soft delete (`!IsDeleted`) and multi-tenancy (`TenantId == currentTenant`); they can be bypassed with `IgnoreQueryFilters()`, which needs care in admin code, and they interact with required navigations and `Include`.

Shadow properties exist in the model and database but not on the class, useful for audit columns like `LastModifiedAt` set in `SaveChanges`. Example: a multi-tenant SaaS filter on `TenantId` prevents forgotten `Where` clauses from leaking data across tenants.

Test filters explicitly, and remember they do not apply to raw SQL.

**Follow-up** — Does a global filter protect every data access path?

Raw commands or explicit filter bypasses can escape a query filter. Enforce ownership on writes and test access using two accounts with overlapping business keys.

**Example walkthrough.** Omit the value during insertion and then reload the row. The database expression runs during the insert, independently of the application clock.

**Official documentation**

- [EF Core](https://learn.microsoft.com/en-us/ef/core/)

**Keywords:** `value converter, owned type, global query filter, shadow property, soft delete, multi-tenant, IgnoreQueryFilters`

**Follow-ups:**

-   Why is a query filter not a security boundary on its own?
-   How do you index a soft-delete filter?
-   How do owned collections map?


## ef-core-incident-01 --- An export loads every attachment

**question_id:** `ef-core-incident-01`\
**topic_id:** `ef-core`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An export loads every attachment. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```csharp
var rows = await db.Files.ToListAsync(ct);
```

**Answer**

**Cause.** Materializing entities transfers binary bodies even when only names appear.

**Correction.** Project before materialization.

**What happens.** `db.Files.ToListAsync()` generates `SELECT Id, Name, ContentType, Body, ...`, so **every** `varbinary(max)` body is read, sent over the network and materialized into tracked entities. An export of 2,000 file *names* with 5 MB attachments pulls about 10 GB into memory, causing large-object-heap pressure, timeouts and possibly an `OutOfMemoryException`. The rows that expose it are the ones with large `Body` values. A fixture with tiny bodies hides the problem.

**Fixed code.**

```csharp
var rows = await db.Files
    .AsNoTracking()
    .Select(f => new FileExportRow(f.Id, f.Name, f.ContentType, f.Length))   // no Body column in SQL
    .ToListAsync(ct);
```

Projection makes EF select only the listed columns. For a permanent fix, consider **table splitting** or a separate `FileContent` entity, so the body is never loaded by accident. When a body *is* needed, stream it rather than buffering it.

**Regression check** — Inspect generated SQL for absence of Body. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [Query tracking](https://learn.microsoft.com/en-us/ef/core/querying/tracking)

**Keywords:** `Entity Framework Core, scenario, every, attachment`

**Follow-ups:**

- What changes if the export needs a million names?
- How would you measure the cost on production-sized data?

# TOPIC --- SQL Server and Query Performance

**topic_id:** `sql`\
**priority:** `Core`\
**category:** `Interview`

## sql-001 --- A SQL query is slow in production. How do you investigate?

**question_id:** `sql-001`\
**topic_id:** `sql`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

A SQL query is slow in production. How do you investigate?

**Answer**

I first determine whether the bottleneck is CPU, I/O, blocking, plan
regression, parameter sensitivity, memory pressure or increased data
volume. I inspect the actual execution plan, duration, CPU, logical
reads, waits, blocking, indexes and statistics. I correlate the issue
with recent releases and parameter values. The fix may be an index, a
SARGable predicate, query rewrite, statistics correction, plan
correction, partitioning or an architectural change. I avoid guessing
before measuring.

**A concrete sequence in SQL Server:**
1. **Is it blocking or work?** Check `sys.dm_exec_requests` (`wait_type`, `blocking_session_id`) or `sp_WhoIsActive`. If it's waiting on locks, the query isn't slow; something else is holding the locks.
2. **Did the plan change?** Use Query Store's "Regressed queries" report. A sudden slowdown with the same code is often a new plan from parameter sniffing or a statistics update. Force the last good plan as a tactical fix.
3. **Read the actual plan:** look for scans on large tables, key lookups with high row counts, estimated rows vs actual rows that are 1 vs 100,000 (stale statistics or a non-SARGable predicate), implicit conversions (`CONVERT_IMPLICIT`), and sort or hash spills to tempdb.
4. **Measure:** `SET STATISTICS IO, TIME ON` shows logical reads before and after each change.
5. **Fix the cause:** a covering index, a rewritten predicate, updated statistics, `OPTION (RECOMPILE)`, or less data requested (paging, projection).

Verify in production with Query Store after deploying, not just on a developer machine with 1% of the data.

**Real-world example**

A report that ran in seconds began
taking minutes after a release. The actual execution plan showed a plan
cached for an atypical parameter (parameter sniffing) doing millions of
logical reads. Query Store exposed the plan regression and let the team
force the previous plan while a covering index and a query rewrite were
tested, instead of reacting by adding hardware.

**Follow-up** — What if a query is fast in the console but slow in the app?

Compare actual parameter types, values, session options and waits. Capture the plan under representative application conditions before adding an index.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `slow query, execution plan, Query Store, wait statistics, indexes, SARGable predicates`

**Follow-ups:**

-   What in an execution plan tells you an index is missing or unused?
-   How does Query Store help after a regression?
-   What would you check if the query is only slow at certain times of day?

## sql-002 --- What does SARGable mean?

**question_id:** `sql-002`\
**topic_id:** `sql`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What does SARGable mean?

**Answer**

A SARGable predicate is written so the optimizer can efficiently use an
index to locate qualifying rows. For example, filtering an indexed date
column with a range is generally more seek-friendly than applying a
function to the indexed column. SARGability does not guarantee an index
seek because the optimizer still considers cost and statistics, but it
preserves the possibility of efficient index access.

**Examples on an index over `OrderDate` or `Email`:**

| Non-SARGable (scan) | SARGable (seek possible) |
|---|---|
| `WHERE YEAR(OrderDate) = 2024` | `WHERE OrderDate >= '2024-01-01' AND OrderDate < '2025-01-01'` |
| `WHERE DATEADD(day, 30, OrderDate) > GETDATE()` | `WHERE OrderDate > DATEADD(day, -30, GETDATE())` |
| `WHERE LEFT(Email, 3) = 'abc'` | `WHERE Email LIKE 'abc%'` |
| `WHERE Email LIKE '%@contoso.com'` | Store a computed, indexed `EmailDomain` column |
| `WHERE ISNULL(Status, 'X') = 'X'` | `WHERE Status = 'X' OR Status IS NULL` |
| `WHERE VarcharCol = @nvarcharParam` (implicit conversion) | Match parameter types to column types |

The rule is to keep the indexed column **bare** on one side of the comparison and move any calculation to the other side. EF Core can produce non-SARGable SQL too, for example from `.ToUpper()` comparisons or `DateTime.Date` in filters, so check the generated SQL.

**Real-world example**

Filtering a 100-million-row Orders table with WHERE YEAR(OrderDate) =
2025 forces a scan because the function wraps the column; rewriting it
as OrderDate greater than or equal to the start of the year and less
than the start of the next year lets the optimizer seek.
Leading-wildcard LIKE patterns and implicit conversions, such as
comparing a varchar column to an nvarchar parameter generated by an ORM,
break SARGability in the same way.

**Follow-up** — How would you filter a timestamp column for one day?

Use a half-open interval from the start of the day to the start of the next day. Convert boundaries once in the intended time zone and leave the indexed column untouched.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `SARGable, index seek, predicates, functions on columns, implicit conversion`

**Follow-ups:**

-   Why does an implicit conversion on a column prevent a seek?
-   How do you rewrite WHERE YEAR(OrderDate) = 2026 to be SARGable?
-   Can a LIKE predicate be SARGable?

## sql-003 --- Explain clustered, nonclustered and covering indexes.

**question_id:** `sql-003`\
**topic_id:** `sql`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain clustered, nonclustered and covering indexes.

**Answer**

- **Clustered index:** the table *is* the index. Leaf pages contain the full rows, ordered by the clustered key, so there is **one per table**. A good clustered key is **narrow, unique, static and ever-increasing**, such as an `INT/BIGINT IDENTITY` or a sequential GUID. A random `NEWID()` key causes page splits and fragmentation. Every nonclustered index also carries the clustered key, so a wide key bloats all of them.
- **Nonclustered index:** a separate B-tree on chosen key columns whose leaves point to the row through the clustered key, or a RID for heaps. If the query needs columns that aren't in the index, the engine does a **Key Lookup** per row. That's fine for 10 rows and terrible for 100,000, where the optimizer will often scan instead.
- **Covering index:** a nonclustered index that contains every column the query needs: key columns for seeking and sorting, plus `INCLUDE` columns stored only at the leaf. No lookups are needed.

```sql
-- Query: SELECT OrderDate, Total FROM Orders WHERE CustomerId = @c AND Status = 'Open' ORDER BY OrderDate DESC
CREATE NONCLUSTERED INDEX IX_Orders_Customer_Status_Date
    ON dbo.Orders (CustomerId, Status, OrderDate DESC)   -- equality columns first, then the sort/range column
    INCLUDE (Total);                                     -- needed only for output
```

**Design rules:**
- Put equality predicates first, then range or sort columns. An index on `(A, B)` helps `WHERE A = ?` but not `WHERE B = ?`.
- Predicates must be **SARGable**. `WHERE YEAR(OrderDate) = 2024` or an implicit conversion such as an `nvarchar` parameter against a `varchar` column prevents seeks.
- Consider **filtered indexes** (`WHERE Status = 'Open'`) for skewed data.
- Every index slows inserts, updates and deletes and uses memory and storage. Check `sys.dm_db_index_usage_stats` and drop unused ones.
- Use the actual execution plan and Query Store to find scans, key lookups and missing-index hints, but don't blindly create every suggested index.

**Real-world example**

A claims table clustered on an
ever-increasing ClaimId handles inserts well, while a nonclustered index
on PolicyNumber and Status with ClaimDate and Amount as included columns
covers the open claims for a policy screen without key lookups. The
opposite problem is over-indexing: a write-heavy table with fifteen
indexes had slow inserts until sys.dm_db_index_usage_stats showed
several were never read and they were dropped.

**Follow-up** — What is the cost of covering every query?

Wide indexes consume pages and increase write work. Measure reads saved against additional log volume and maintenance under a representative update load.

**Official documentation**

- [SQL index design](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-index-design-guide)
- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:**
`clustered index, nonclustered index, covering index, INCLUDE columns, key lookup`

**Follow-ups:**

-   How do you choose a clustered key for a large table?
-   What is a key lookup and when does it become a problem?
-   What does every extra index cost on writes?

## sql-004 --- What is parameter sniffing and how do you handle it?

**question_id:** `sql-004`\
**topic_id:** `sql`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is parameter sniffing and how do you handle it?

**Answer**

SQL Server compiles a plan using the parameter values seen on first
execution and reuses it. If those values are atypical, for example a
rare customer with three rows versus a large customer with millions, the
cached plan can be terrible for other values. Options include OPTION
(RECOMPILE) for that statement, OPTIMIZE FOR, splitting the query by
workload, better indexing and statistics, and Query Store plan forcing
as a tactical fix.

**Example.**

```sql
CREATE PROCEDURE GetOrders @CustomerId int AS
SELECT * FROM Orders WHERE CustomerId = @CustomerId;
-- First call: @CustomerId = 7 (3 rows)   -> plan: index seek + key lookup (great for 3 rows)
-- Next call:  @CustomerId = 1 (2M rows)  -> reuses the seek plan -> 2M key lookups, minutes instead of seconds
```

**Diagnose:** the cached plan's *compiled* parameter values (in the plan XML or Query Store) differ from the slow runtime values, and the estimated rows are wildly off from the actual rows.

**Fixes, from targeted to broad:**
- `OPTION (RECOMPILE)` on that statement, which costs CPU per call but suits infrequent, high-variance queries.
- `OPTIMIZE FOR (@CustomerId UNKNOWN)`, which uses an average-density plan.
- Separate procedures or branches for large and small customers.
- A covering index, so one plan is good for all values.
- SQL Server 2022 **Parameter Sensitive Plan optimization**, which caches multiple plans per parameter range.

Forcing a plan in Query Store is a stopgap until the real fix lands.

**Real-world example**

an order-history procedure ran
instantly for most customers but timed out for a few enterprise accounts
after a plan was compiled for a tiny customer; Query Store showed two
plans for the same query, and a rewrite that branched on customer size
plus a better index solved it without restarting the server.

**Follow-up** — How do you prove parameter sensitivity?

Compare actual and estimated row counts for common and rare values under a reused plan. A one-off recompile can help diagnose the difference without committing to recompiling every call.

**Worked example.** Compare plans for a customer with one row and a customer with a million. A cheap lookup plan for one can be expensive for the other.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:**
`parameter sniffing, plan cache, OPTION RECOMPILE, OPTIMIZE FOR, Query Store plan forcing`

**Follow-ups:**

-   How would you confirm that parameter sniffing is the cause?
-   What are the costs of OPTION (RECOMPILE)?
-   When is plan forcing in Query Store a reasonable fix?

## sql-005 --- How would you write a query for the latest N rows per group, or find and remove duplicate rows?

**question_id:** `sql-005`\
**topic_id:** `sql`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you write a query for the latest N rows per group, or find and
remove duplicate rows?

**Answer**

Use window functions such as ROW_NUMBER or RANK with PARTITION BY and
ORDER BY inside a CTE, and then filter on the row number. For
duplicates, number the rows within each duplicate key, review them, and
delete those with a number above one inside a transaction, after taking
a backup, and add a unique index so the problem cannot return.

**Real-world example**

a customer table imported from two CRMs had
duplicate emails; the team partitioned by lower-cased email, ordered by
last-updated date, kept the newest row, merged child records first and
then added a unique filtered index. The same ROW_NUMBER pattern returns
the latest three invoices per customer for a dashboard.

**Follow-up** — How do you make row numbering deterministic?

Finish the ordering with a unique key within each partition. Preview the selected losers and verify the survivor rule before any deduplication write.

**Example walkthrough.** Two equal sort values still receive different positions. Add a unique tie-breaker if the identity of the first row matters.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `ROW_NUMBER, top N per group, window functions, duplicate rows, CTE, DELETE`

**Follow-ups:**

-   How would you keep the newest row per duplicate group instead of an arbitrary one?
-   How does APPLY compare with ROW_NUMBER for top N per group?
-   How would you prevent the duplicates from coming back?

## sql-006 --- Explain the SQL join types and when window functions are better than self-joins or subqueries.

**question_id:** `sql-006`\
**topic_id:** `sql`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain the SQL join types and when window functions are better than self-joins or subqueries.

**Answer**

`INNER JOIN` returns only matching rows; `LEFT JOIN` keeps all rows from the left side with NULLs where there is no match (use it to find missing children with `WHERE right.Id IS NULL`); `RIGHT` and `FULL OUTER` are the symmetric and union variants; `CROSS JOIN` produces the Cartesian product, and `CROSS APPLY` runs a correlated table expression per row.

Put conditions on the right table of a LEFT JOIN in the `ON` clause, not the `WHERE`, or you silently turn it into an inner join. Window functions compute over a set of related rows without collapsing them: `ROW_NUMBER`, `RANK`, `DENSE_RANK` for ranking, `LAG`/`LEAD` for previous and next values, and `SUM() OVER (PARTITION BY ... ORDER BY ...)` for running totals.

They replace self-joins and correlated subqueries that scan the table repeatedly. Example: a running balance per account is `SUM(Amount) OVER (PARTITION BY AccountId ORDER BY PostedAt)`, in a single pass with a supporting index.

**Follow-up** — Why did a left join drop unmatched rows?

A right-side predicate in WHERE can reject the null-extended rows. Move the qualifying condition into ON if unmatched left rows must remain.

**Example walkthrough.** The first row in each partition has no predecessor. Inspect its fallback before interpreting the first difference.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `JOIN, LEFT JOIN, CROSS APPLY, window function, ROW_NUMBER, LAG, PARTITION BY, running total`

**Follow-ups:**

-   RANK versus DENSE_RANK versus ROW_NUMBER?
-   Why does a WHERE on a left-joined table change the result?
-   What frame does a running SUM use by default?


## sql-incident-01 --- A dashboard drops customers without orders

**question_id:** `sql-incident-01`\
**topic_id:** `sql`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A dashboard drops customers without orders. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
FROM Customers c LEFT JOIN Orders o ON o.CustomerId=c.Id WHERE o.Paid=1
```

**Answer**

**Cause.** The predicate rejects null-extended rows.

**Correction.** Move the payment condition into the join and count non-null IDs.

**What happens.** The `LEFT JOIN` keeps customers without orders by filling the `o.*` columns with `NULL`. Then `WHERE o.Paid = 1` runs *after* the join. `NULL = 1` evaluates to unknown, so those rows are removed. The left join has quietly become an inner join, and customers with no paid orders disappear from the dashboard.

**Fixed code.**

```sql
SELECT c.Id, c.Name, COUNT(o.Id) AS PaidOrders        -- COUNT(column) ignores NULLs, giving 0
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id AND o.Paid = 1   -- filter the right side in ON
GROUP BY c.Id, c.Name;
```

**Expected result for the fixture:** a customer with no orders and a customer with only unpaid orders both appear with `PaidOrders = 0`. A customer with two paid orders shows `2`. Using `COUNT(*)` would wrongly report `1` for the empty customers.

**Regression check** — Include one unpaid customer and expect a zero count. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `SQL Server and Query Performance, scenario, without, orders`

**Follow-ups:**

- What changes if the customer has only unpaid orders?
- How would you measure the cost on production-sized data?

# TOPIC --- Transactions, Isolation and Concurrency

**topic_id:** `transactions`\
**priority:** `Core`\
**category:** `Interview`

## transactions-001 --- Explain SQL Server isolation levels.

**question_id:** `transactions-001`\
**topic_id:** `transactions`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain SQL Server isolation levels.

**Answer**

Isolation levels decide which **concurrency anomalies** a transaction can see. Answer in terms of anomalies, not just names.

| Level | Dirty read | Non-repeatable read | Phantom | How (SQL Server) |
|---|---|---|---|---|
| Read Uncommitted (`NOLOCK`) | **Yes** | Yes | Yes | No shared locks. Can also skip or double-read rows during page splits |
| **Read Committed** (default) | No | Yes | Yes | Shared locks released after each read |
| Repeatable Read | No | No | Yes | Shared locks held to the end of the transaction |
| Serializable | No | No | No | Key-range locks. Most blocking and deadlocks |
| Snapshot | No | No | No* | Row versions in tempdb. Writers detect update conflicts (error 3960) |
| Read Committed Snapshot (RCSI) | No | Yes | Yes | Each *statement* sees the last committed version, and readers don't block writers |

\*Snapshot can still allow **write skew**: two transactions each read a rule ("at least one doctor on call"), then update different rows, and both commit. Serializable prevents that.

**Definitions:** a *dirty read* sees uncommitted data that may be rolled back. A *non-repeatable read* gets a different value when it reads the same row twice. A *phantom* gets new rows when it re-runs a range query.

**Practical guidance:**
- Many OLTP systems enable **RCSI** (Azure SQL Database has it on by default). Readers stop blocking writers, at the cost of tempdb version-store space.
- `NOLOCK` is not a performance fix. It returns wrong data. Fix the blocking instead.
- For "check, then write" logic (inventory, unique booking), don't rely on a higher isolation level alone. Use an **atomic conditional update** (`UPDATE ... SET Qty = Qty - 1 WHERE Id = @id AND Qty > 0`, then check rows affected), a unique constraint, `UPDLOCK, HOLDLOCK` hints, or optimistic concurrency with `rowversion`.
- In EF Core, set the level with `db.Database.BeginTransactionAsync(IsolationLevel.Serializable)` and keep transactions short.

**Real-world example**

A bank's statement report
under default Read Committed blocked behind nightly updates, so the team
enabled Read Committed Snapshot so readers use row versions instead of
waiting, accepting higher tempdb version-store usage. A transfer that
checks a balance and then debits it needs stronger protection on that
statement, such as UPDLOCK, rather than raising the isolation level for
the whole database.

**Official documentation**

- [Transactions and locking](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)

**Keywords:** `isolation levels, read committed, snapshot isolation, RCSI, repeatable read, serializable, NOLOCK`

**Follow-ups:**

-   When would you choose snapshot isolation over read committed snapshot?
-   What anomaly does serializable prevent that repeatable read does not?
-   How does NOLOCK cause incorrect results?

## transactions-002 --- How do you handle a transaction that updates SQL and publishes a message?

**question_id:** `transactions-002`\
**topic_id:** `transactions`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you handle a transaction that updates SQL and publishes a
message?

**Answer**

I normally avoid assuming a database transaction can atomically commit
an external broker operation. Instead, I use an outbox record written in
the same database transaction as the business change. A background
publisher then sends the outbox event to the broker. If publishing
fails, the event remains available for retry. Consumers are designed to
be idempotent because a crash after publishing but before marking the
outbox record complete can produce a duplicate.

**Real-world example**

An
order service that saved an Order and then published OrderPlaced to
Service Bus lost events whenever the process crashed between the commit
and the publish, so the warehouse never heard about some orders. Writing
an Outbox row in the same transaction (MassTransit's EF Core outbox does
this) and publishing from a background dispatcher fixed it, and the
warehouse consumer de-duplicates by MessageId because duplicates remain
possible.

**Official documentation**

- [Transactions and locking](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)

**Keywords:** `transactional outbox, dual write, message publishing, EF Core, at-least-once delivery, MassTransit`

**Follow-ups:**

-   What happens if the outbox relay crashes after publishing but before marking the row sent?
-   How do consumers handle the duplicates the outbox can produce?
-   How would you monitor outbox lag?

## transactions-003 --- Deadlock versus blocking?

**question_id:** `transactions-003`\
**topic_id:** `transactions`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Deadlock versus blocking?

**Answer**

Blocking is when one transaction waits for another transaction to
release a resource. A deadlock is a cycle of waits where transactions
cannot progress. SQL Server detects deadlocks and chooses a victim.
Prevention includes short transactions, consistent resource access
order, appropriate indexing and avoiding unnecessary locks. Deadlock
graphs should be inspected to identify the actual statements and
resources rather than simply adding unlimited retries.

**Concrete deadlock.**

```sql
-- Session A                                  -- Session B
BEGIN TRAN;                                   BEGIN TRAN;
UPDATE Accounts SET ... WHERE Id = 1;         UPDATE Accounts SET ... WHERE Id = 2;
UPDATE Accounts SET ... WHERE Id = 2; -- waits for B   UPDATE Accounts SET ... WHERE Id = 1; -- waits for A -> cycle
```

SQL Server's deadlock monitor detects the cycle within about 5 seconds, rolls back the cheaper transaction (the victim) and raises **error 1205** in it. Blocking, by contrast, resolves on its own when the holder commits, but a long transaction or a user dialog inside one can block hundreds of requests.

**Getting the evidence:** the `system_health` Extended Events session records `xml_deadlock_report` graphs by default, showing both statements, the locks they held and the locks they wanted. Common real causes are inconsistent update order, missing indexes (scans lock far more rows than needed), and read-then-update patterns under Serializable. Retrying error 1205 once or twice with backoff is reasonable *in addition* to fixing the access order.

**Real-world example**

Two stored procedures, one updating Inventory then Orders and
the other Orders then Inventory, deadlocked under Black Friday load. The
deadlock graph showed the opposite lock order; making both touch tables
in the same order and adding an index that removed a scan-based lock
escalation eliminated most deadlocks, and a short retry on error 1205
covered the rest.

**Official documentation**

- [Transactions and locking](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)

**Keywords:** `deadlocks, blocking, lock waits, deadlock victim, lock ordering, SQL Server`

**Follow-ups:**

-   How do you read a deadlock graph?
-   Why does accessing tables in a consistent order reduce deadlocks?
-   How should the application react when it is chosen as the deadlock victim?

## transactions-004 --- How do you prevent overselling inventory or double-booking under concurrent requests?

**question_id:** `transactions-004`\
**topic_id:** `transactions`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you prevent overselling inventory or double-booking under
concurrent requests?

**Answer**

Make the check and the update one atomic operation. Options include a
conditional update (UPDATE Stock SET Qty = Qty - 1 WHERE ProductId = @id
AND Qty is at least 1 and check rows affected), optimistic concurrency
with a rowversion, pessimistic locking with UPDLOCK for a short
transaction, or a reservation record with an expiry. Avoid reading the
quantity, checking in application code and writing back.

**Real-world example**

a ticketing site oversold a concert when two requests both read
1 seat remaining; the conditional update returned zero rows affected for
the loser, who got a sold-out response, and a 10-minute reservation row
with a background expiry handled carts abandoned at checkout.

**Worked example.** With one unit left, two concurrent purchases must produce exactly one successful stock decrement.

**Official documentation**

- [Transactions and locking](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)

**Keywords:**
`overselling, double booking, conditional UPDATE, unique constraint, optimistic concurrency, row locks`

**Follow-ups:**

-   Why is 'read stock, then update' unsafe under concurrency?
-   How would you hold seats temporarily during checkout?
-   How do you handle the payment failing after inventory was reserved?


## transactions-incident-01 --- A retry debits the wallet twice

**question_id:** `transactions-incident-01`\
**topic_id:** `transactions`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A retry debits the wallet twice. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```sql
UPDATE Wallet SET Balance=Balance-@sum WHERE Id=@id
```

**Answer**

**Cause.** The commit succeeds but its acknowledgement is lost.

**Correction.** Insert a unique operation receipt and debit inside one transaction, returning the stored result on replay.

**What happens.** The client sends "debit 50". The database commits the debit (balance 100 → 50), but the response is lost to a timeout or a dropped connection. The client, or a retry policy, sends the same request again. The `UPDATE` has no memory of earlier calls, so it debits again (50 → 0). A timeout doesn't tell the client whether the operation failed or succeeded.

**Fixed code.**

```sql
BEGIN TRAN;
INSERT INTO WalletOperation(OperationId, WalletId, Amount, ResultBalance)   -- OperationId has a UNIQUE constraint
VALUES (@opId, @id, @sum, NULL);
UPDATE Wallet SET Balance = Balance - @sum WHERE Id = @id AND Balance >= @sum;
UPDATE WalletOperation SET ResultBalance = (SELECT Balance FROM Wallet WHERE Id = @id) WHERE OperationId = @opId;
COMMIT;
-- On a unique-key violation for @opId: return the stored ResultBalance instead of debiting again.
```

The client generates `OperationId` once per user action (an `Idempotency-Key` header) and reuses it on every retry. The receipt row and the debit commit together, so it's impossible to record one without the other.

**Regression check** — Drop the first response and verify a single balance change. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Transactions and locking](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-transaction-locking-and-row-versioning-guide)

**Keywords:** `Transactions, Isolation and Concurrency, scenario, wallet, twice`

**Follow-ups:**

- What changes if an operation ID is reused with a different amount?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Redis and Caching

**topic_id:** `redis`\
**priority:** `Strong`\
**category:** `Interview`

## redis-001 --- Explain cache-aside.

**question_id:** `redis-001`\
**topic_id:** `redis`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain cache-aside.

**Answer**

**Cache-aside (lazy loading):** the *application* owns the cache logic. Redis knows nothing about the database.

**Read path:** look up the key in the cache. On a hit, return it. On a miss, read from the database, write the value to the cache **with a TTL**, and return it.
**Write path:** update the database **first**, then **delete** (invalidate) the cache key. Don't update it in place. The next read repopulates it.

```csharp
public async Task<ProductDto?> GetAsync(int id, CancellationToken ct)
{
    var key = $"product:v2:{id}";                                   // versioned key: bump v2 when the DTO shape changes
    var cached = await cache.GetStringAsync(key, ct);
    if (cached is not null) return JsonSerializer.Deserialize<ProductDto>(cached);

    var dto = await db.Products.AsNoTracking().Where(p => p.Id == id).Select(p => p.ToDto()).FirstOrDefaultAsync(ct);
    if (dto is not null)
        await cache.SetStringAsync(key, JsonSerializer.Serialize(dto),
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10) }, ct);
    return dto;
}
// on update: save to SQL, then await cache.RemoveAsync($"product:v2:{id}", ct);
```

**Why delete rather than set on write?** Two concurrent writers that each SET the cache can leave the *older* value cached forever. A delete is idempotent and self-healing. A small race remains: a reader loads the old row, a writer updates and deletes, and then the reader writes the stale value back. **The TTL is your safety net**, so always set one. For stricter needs, use a delayed second delete or version-stamped values.

**Other concerns:**
- **Stampede:** a hot key expires and 5,000 requests hit SQL at once. Fix it with a per-key lock or single-flight, jittered TTLs, or early refresh. .NET 9's `HybridCache` adds stampede protection and an L1/L2 cache.
- **Negative caching:** cache "not found" briefly, so nonexistent ids don't always hit the database.
- **Redis is down:** treat it as optional. Catch the error, read from the database, and protect the database with timeouts and a circuit breaker.
- **Compared with other patterns:** *read-through* puts the loading logic in the cache library or provider. *Write-through* writes to cache and database together, giving fresher data and slower writes. *Write-behind* writes to the cache and flushes later, which is fast but can lose data.

**Real-world example**

A product-detail API caches the product JSON in Redis with a
ten-minute TTL: a miss loads from SQL and sets the key, and when a
merchandiser changes a price the service deletes the key so customers do
not see a stale price. Stack Overflow has publicly described using Redis
heavily in front of SQL Server for hot pages.

**Official documentation**

- [Redis data types](https://redis.io/docs/latest/develop/data-types/)

**Keywords:** `cache-aside, Redis, TTL, invalidation, stale data, IDistributedCache`

**Follow-ups:**

-   How do you avoid serving stale data after an update?
-   What TTL would you choose, and what drives it?
-   What happens to the database when the cache is flushed?

## redis-002 --- What is cache stampede and how do you prevent it?

**question_id:** `redis-002`\
**topic_id:** `redis`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is cache stampede and how do you prevent it?

**Answer**

A stampede occurs when a popular key expires and many requests
simultaneously miss the cache and hit the database. Mitigations include
request coalescing, distributed locking, stale-while-revalidate,
background refresh, prewarming and randomized TTLs. In a multi-instance
application, a local lock is not enough because different instances can
miss simultaneously. The solution must also define what happens if Redis
is unavailable.

**Example with .NET 9 `HybridCache`** (single-flight per key, in-memory L1 plus Redis L2):

```csharp
builder.Services.AddHybridCache(o => o.DefaultEntryOptions = new() { Expiration = TimeSpan.FromMinutes(10), LocalCacheExpiration = TimeSpan.FromMinutes(1) });

var product = await cache.GetOrCreateAsync($"product:{id}",
    async ct => await db.Products.FindAsync([id], ct),      // only ONE caller per key per instance runs this
    cancellationToken: ct);
```

Across instances, add **jitter** to the TTL (10 minutes ± 10%) so keys don't all expire together, and use **early refresh**: refresh in the background when the remaining TTL is under 10%. For one extremely hot key, a distributed lock (`SET key:lock token NX PX 5000`) lets one instance rebuild while the others serve the slightly stale value. Measure the effect as database queries per cache miss during an expiry.

**Real-world example**

A flash-sale home page cached its
top-deals list for 60 seconds; when it expired thousands of requests hit
SQL together and database CPU spiked. Facebook's memcache paper
describes leases to stop this thundering herd; in .NET the equivalent is
a per-key lock plus jittered TTLs, or HybridCache (.NET 9), which has
built-in stampede protection.

**Official documentation**

- [Redis data types](https://redis.io/docs/latest/develop/data-types/)

**Keywords:** `cache stampede, thundering herd, HybridCache, request coalescing, TTL jitter, early refresh`

**Follow-ups:**

-   How does HybridCache prevent concurrent rebuilds of the same key?
-   Why does adding jitter to TTLs help?
-   When would you refresh a value before it expires?

## redis-003 --- When should you not use Redis?

**question_id:** `redis-003`\
**topic_id:** `redis`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

When should you not use Redis?

**Answer**

Redis is not automatically beneficial. If a query is already cheap, data
changes too frequently, cache hit rates will be low, or invalidation is
extremely complex, Redis may add more operational complexity than value.
I introduce it when measured latency/database load justifies caching and
the business can tolerate the chosen consistency model. I also avoid
making Redis the source of truth for relational business data without a
very deliberate design.

**Concrete cases where Redis is the wrong tool:**
- A primary-key lookup on SQL that already takes 1–2 ms. A Redis round trip costs about 0.5–1 ms plus serialization and invalidation code, for almost no gain.
- Per-user, rarely repeated data. With a 5% hit rate you pay the cache cost on every request and the database cost on 95% of them.
- Data needing strong consistency, such as an account balance or inventory count. A stale cache read becomes a business bug.
- The only copy of anything: sessions or carts without persistence, or data that would be lost on failover or eviction.
- Large blobs (MB-sized values block Redis's single thread) or complex queries (Redis has no joins or ad-hoc filtering).
- A single small instance where `IMemoryCache` is enough and there's nothing to share.

Before adding it, check the hit rate you expect, the latency saving at p95, and who owns invalidation.

**Real-world example**

A team cached a
customer-search query whose results changed every few seconds and which
a covering index already served in a few milliseconds; the hit rate was
low and invalidation bugs appeared, so they removed the cache. An
expensive pricing calculation with a high read-to-write ratio, on the
other hand, justified Redis immediately.

**Worked example.** Disconnect the cache. If the only copy of a paid invoice disappears, the storage design cannot meet the durability requirement.

**Official documentation**

- [Redis data types](https://redis.io/docs/latest/develop/data-types/)

**Keywords:** `Redis, durability, source of truth, cost, data size, operational complexity`

**Follow-ups:**

-   What would you use instead of Redis for durable job queues?
-   When is an in-process memory cache enough?
-   What happens to your app if Redis is unavailable?

## redis-004 --- What Redis data structures and features should a .NET developer know, and how do persistence and eviction work?

**question_id:** `redis-004`\
**topic_id:** `redis`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What Redis data structures and features should a .NET developer know,
and how do persistence and eviction work?

**Answer**

Know strings, hashes, lists, sets, sorted sets, streams, pub/sub, key
expiry and atomic operations through INCR or Lua scripts. Redis
persistence options are RDB snapshots and AOF logging, while Azure Cache
for Redis offers tiers with replication; when memory is full the
eviction policy (for example allkeys-lru or volatile-ttl) decides what
disappears, so a cache must tolerate misses.

**Real-world example**

a
gaming leaderboard uses a sorted set where ZADD updates a score and
ZREVRANGE returns the top 100 in milliseconds; a login throttle uses
INCR with a 60-second expiry; and a session cache that was configured
with noeviction started rejecting writes until the policy and memory
size were corrected.

**Worked example.** Use a set for unique attendees and a sorted set for scores. A repeated attendee changes the score without adding another member.

**Official documentation**

- [Redis data types](https://redis.io/docs/latest/develop/data-types/)

**Keywords:**
`Redis data structures, sorted sets, hashes, streams, RDB, AOF, eviction policies`

**Follow-ups:**

-   Which Redis structure would you use for a leaderboard, and why?
-   What is the difference between RDB snapshots and AOF?
-   What does allkeys-lru do when memory is full?


## redis-incident-01 --- A lock owner deletes its successor's lease

**question_id:** `redis-incident-01`\
**topic_id:** `redis`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A lock owner deletes its successor's lease. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
redis.call('DEL', KEYS[1])
```

**Answer**

**Cause.** The old worker resumes after expiry and deletes the replacement lock.

**Correction.** Compare the unique owner token inside one Lua script and fence stale writes at the destination.

**What happens.** Worker A acquires `lock:job` with a 30-second TTL, then pauses for 40 seconds (GC, a slow query or a VM stall). The lock expires and worker B acquires it. A resumes, finishes and runs `DEL lock:job`, which deletes **B's** lock. Worker C now acquires it too, so B and C run concurrently.

**Fixed code.**

```csharp
var token = Guid.NewGuid().ToString();
bool acquired = await redis.StringSetAsync("lock:job", token, TimeSpan.FromSeconds(30), When.NotExists);
// ... work ...
const string release = @"if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end";
await redis.ScriptEvaluateAsync(release, new RedisKey[] { "lock:job" }, new RedisValue[] { token });
```

The compare-and-delete runs atomically in Lua, so a worker can only release its *own* lock. That still doesn't stop A's late *writes*. For that, issue a monotonically increasing **fencing token** with each lock grant and have the storage reject writes carrying an older token.

**Regression check** — Expire A, acquire B and verify A cannot release B. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Redis data types](https://redis.io/docs/latest/develop/data-types/)

**Keywords:** `Redis and Caching, scenario, successor, lease`

**Follow-ups:**

- What changes if the lease expires during a write?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Microservices and Distributed Systems

**topic_id:** `microservices`\
**priority:** `Core`\
**category:** `Interview`

## microservices-001 --- How do you decide microservice boundaries?

**question_id:** `microservices-001`\
**topic_id:** `microservices`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you decide microservice boundaries?

**Answer**

I start with business capabilities and bounded contexts rather than
tables or technical layers. A good service has high internal cohesion,
owns meaningful business rules and has a reasonable data boundary. I
consider business ownership, change frequency, transaction boundaries,
scaling characteristics, security and team ownership. Too many services
create deployment, networking and observability complexity, so a modular
monolith can be the better starting point.

**Practical heuristics:**
- **Language test:** if "Customer" or "Order" needs different fields and rules in different departments, those are different contexts and can be different services.
- **Change test:** features that always change together belong together. If adding a pricing rule needs coordinated releases of three services, the boundary is wrong.
- **Transaction test:** data that must be *immediately* consistent, such as order lines and the order total, belongs in one service. Things that can be eventually consistent, such as order and invoice, can be split.
- **Chattiness test:** if service A calls B synchronously on most requests, they're probably one service.
- **Team test (Conway's law):** one team should own a service end to end. A service owned by three teams is a shared monolith.

Event storming is a good way to find aggregates and events and then group them. Start coarse: it's much easier to split a well-modularised service later than to merge two services that share data.

**Real-world example**

In a
logistics platform, Shipment Tracking, Billing and Carrier Rate Shopping
are separate bounded contexts with different change rates and owners,
whereas splitting Customer and Address tables into separate services
creates chatty calls and distributed joins. Segment publicly described
moving from many microservices back to a monolith in 2018 because the
operational burden outweighed the benefit.

**Worked example.** If every price change requires coordinated releases in three services, reconsider which service owns pricing.

**Official documentation**

- [Microservice architecture](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/)

**Keywords:** `microservice boundaries, bounded context, business capability, data ownership, coupling`

**Follow-ups:**

-   What signs tell you a boundary is in the wrong place?
-   How do team structure and service boundaries influence each other?
-   When should two services be merged back together?

## microservices-002 --- How do you handle failure between microservices?

**question_id:** `microservices-002`\
**topic_id:** `microservices`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you handle failure between microservices?

**Answer**

I assume remote calls fail. I use bounded timeouts, retries only for
transient failures, exponential backoff with jitter, circuit breakers
where useful and explicit fallback behavior when meaningful. I
distinguish transient infrastructure failures from permanent business
errors. Asynchronous messaging can decouple availability. Every
retryable operation needs idempotency consideration because retrying a
non-idempotent operation can duplicate business effects.

**Concrete defaults to state:**
- A per-call timeout from the dependency's p99 (for example 1–2 s), inside an overall request deadline.
- At most 2–3 retries with exponential backoff and jitter, only on 408, 429 and 5xx, and only for idempotent calls or calls with an idempotency key.
- A circuit breaker that opens at about a 50% failure ratio over a minimum throughput, and fails fast to a fallback.
- Bulkheads: separate connection pools or concurrency limits per dependency, so a slow reporting service can't consume the threads that checkout needs.
- A fallback that's meaningful to the business: cached prices, "shipping estimate unavailable", or accepting the order and confirming later.

Where the user doesn't need an immediate answer, replace the synchronous call with a **message** so the downstream outage only delays the work. In .NET, `AddStandardResilienceHandler()` configures the timeout, retry and circuit breaker pipeline for `HttpClient`.

**Real-world example**

Netflix popularized circuit breakers (Hystrix) so a failing
recommendations service degrades to a generic list rather than breaking
the whole page. A checkout service calling a tax provider might use a
two-second timeout, two retries with jitter on 503 only, a fallback to a
cached tax table, and an idempotency key on the call so a retry cannot
double count.

**Official documentation**

- [Microservice architecture](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/)

**Keywords:** `timeouts, retries, circuit breaker, fallback, bulkhead, cascading failure`

**Follow-ups:**

-   Why can retries make an outage worse?
-   What should a fallback return for a product page when pricing is down?
-   How do you set a timeout budget across a chain of calls?

## microservices-003 --- What is eventual consistency?

**question_id:** `microservices-003`\
**topic_id:** `microservices`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is eventual consistency?

**Answer**

Eventual consistency means distributed components can temporarily
observe different states but converge when successful propagation
completes. For example, an order can be committed first and inventory,
billing and notification can react asynchronously. This improves
decoupling and availability but requires explicit handling of pending
states, duplicates, failures and reconciliation. Strong consistency
should be used where business rules genuinely require it.

**Handling it in the product, not just the plumbing:**
- **Model pending states explicitly:** `Order.Status = PendingPayment`, then `Confirmed` or `Cancelled`. The UI shows "Processing…" instead of pretending the order is done.
- **Read your own writes:** return the new state in the command response, or read from the write store for that user, so the user doesn't see stale data right after an action.
- **Idempotent consumers and the outbox,** so events are neither lost nor applied twice.
- **Reconciliation:** a scheduled job compares the systems, for example payments taken against orders confirmed, and repairs or alerts. Eventual consistency without reconciliation easily becomes eventual inconsistency.
- **Measure the "eventually":** track propagation lag (event time to projection updated) and alert if it grows from seconds to minutes.

Example: after checkout, the order page shows the new order immediately from the write model, while the "My orders" list built from events catches up in about 1 s.

**Real-world example**

After placing an order, e-commerce sites typically confirm
immediately while inventory, payment capture and the confirmation email
complete asynchronously; the order sits in Pending until events finish,
and a failed payment cancels it and releases stock. A bank's core ledger
needs strong consistency, while its recent-activity notification feed
can lag by seconds.

**Official documentation**

- [Consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels)

**Keywords:** `eventual consistency, read models, sagas, compensation, user experience, convergence`

**Follow-ups:**

-   How do you explain eventual consistency to a product owner?
-   How does the UI handle a user who does not see their own change yet?
-   What monitoring tells you consistency has stopped converging?

## microservices-004 --- What is a distributed monolith, and how do services query data owned by other services?

**question_id:** `microservices-004`\
**topic_id:** `microservices`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is a distributed monolith, and how do services query data owned by
other services?

**Answer**

A distributed monolith has many deployable services that must be
released together, share a database or call each other synchronously in
long chains, so it has the costs of microservices without their
independence. Each service should own its data; others get it through
APIs, API composition in a gateway or backend-for-frontend, events that
populate a local read model, or a reporting store fed by change data
capture.

**Real-world example**

an e-commerce team had 12 services sharing
one SQL database and needed all of them redeployed for a schema change;
they gave Orders and Inventory their own schemas, replaced cross-service
joins with OrderPlaced events feeding a local read model, and measured
independent deploy frequency as the success signal.

**Official documentation**

- [Microservice architecture](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/)

**Keywords:**
`distributed monolith, data ownership, API composition, events, replicated read models`

**Follow-ups:**

-   How do you spot a distributed monolith in an existing system?
-   When is a synchronous query to another service acceptable?
-   How do you keep a replicated read model up to date?


## microservices-incident-01 --- An order remains reserved after payment rejection

**question_id:** `microservices-incident-01`\
**topic_id:** `microservices`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An order remains reserved after payment rejection. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
reserve(order); charge(order)
```

**Answer**

**Cause.** A remote operation cannot share the local transaction.

**Correction.** Persist saga state and schedule an idempotent release on confirmed rejection.

**What happens.** `reserve(order)` commits in the Inventory service. `charge(order)` calls the Payments service, which declines the card, or the caller crashes before handling the reply. No distributed transaction covers both services, so nothing undoes the reservation. The stock stays held forever, and other customers see the item as unavailable.

**Safer design: an orchestrated saga.**

```text
Order: PendingPayment --(StockReserved)--> charge
       --(PaymentAccepted)--> Confirmed
       --(PaymentRejected | timeout 15 min)--> send ReleaseStock(orderId) --> Cancelled
```

- Saga state is persisted with the order, and commands go out through an outbox.
- `ReleaseStock` is idempotent: it's keyed by `orderId`, and releasing an already-released reservation does nothing.
- A timeout covers the case where Payments never replies. Reservations should also carry their own expiry as a backstop.

**Regression check** — Replay a rejection and verify one release. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Microservice architecture](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/)

**Keywords:** `Microservices and Distributed Systems, scenario, payment, rejection`

**Follow-ups:**

- What changes if the payment outcome is unknown?
- What would the caller observe during partial failure?

# TOPIC --- RabbitMQ, MassTransit and Messaging

**topic_id:** `messaging`\
**priority:** `Strong`\
**category:** `Interview`

## messaging-001 --- Queue versus topic?

**question_id:** `messaging-001`\
**topic_id:** `messaging`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Queue versus topic?

**Answer**

**Queue (point-to-point):** each message is consumed by **exactly one** of the competing consumers. Use it for **commands or work items**: "generate invoice 42", "resize this image". Adding consumers scales throughput. The sender usually knows that the work *must* be done by *some* worker.

**Topic (publish/subscribe):** each message is delivered to **every subscription**, and each subscription behaves like its own queue with its own competing consumers. Use it for **events**, facts that already happened: `OrderPlaced`. Billing, Shipping and Analytics each subscribe independently, and the publisher doesn't know or care who listens. You add a new consumer without changing the publisher.

**How vendors map:**
- *Azure Service Bus:* queues, and topics with subscriptions. Subscriptions can have SQL or correlation **filters**, sessions for ordering, and dead-letter queues per entity.
- *RabbitMQ:* producers publish to **exchanges**, which route to **queues** by binding. A fanout or topic exchange bound to several queues gives pub/sub, and several consumers on one queue gives competing consumers.
- *Kafka:* everything is a log-based topic. A **consumer group** gets queue semantics, where each partition goes to one member. *Different* groups each read everything, which gives pub/sub, and messages stay for replay.

**Design points interviewers look for:**
- Name commands imperatively (`ChargeCard`) and send them to a queue owned by the handler. Name events in the past tense (`CardCharged`) and publish them to a topic owned by the publisher.
- Delivery is **at-least-once** in all of them, so consumers must be **idempotent**.
- Ordering is only guaranteed per partition or per session, not across consumers.
- Don't use a topic as a disguised RPC that waits for one specific subscriber's reply.

**Real-world example**

In a hiring platform,
ResumeParseRequested goes to a queue so exactly one of several parser
workers handles each message, while CandidateHired is published to a
topic with separate subscriptions for payroll, onboarding and analytics,
each receiving its own copy.

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:** `queue, topic, subscriptions, competing consumers, publish-subscribe, Azure Service Bus`

**Follow-ups:**

-   How do topic subscriptions with filters change the design?
-   When would you use a queue per consumer instead of one shared topic?
-   How does ordering differ between queues and topics?

## messaging-002 --- Why must consumers be idempotent with at-least-once delivery?

**question_id:** `messaging-002`\
**topic_id:** `messaging`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why must consumers be idempotent with at-least-once delivery?

**Answer**

At-least-once delivery prioritizes not losing messages but permits
redelivery. A consumer can successfully perform its business operation
and crash before acknowledging the message, causing the broker to
deliver it again. The consumer should therefore detect duplicate message
or business identifiers, often using a durable processed-message record
or unique constraint. Exactly-once business behavior is usually achieved
through idempotent processing rather than assuming the transport
provides perfect exactly-once execution.

**Real-world example**

A payroll
consumer wrote the salary record and crashed before acknowledging, the
broker redelivered, and employees were paid twice until a
ProcessedMessages table with a unique MessageId was written in the same
transaction. Azure Service Bus duplicate detection helps on the sending
side, but consumer-side idempotency is still required.

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:**
`idempotent consumer, at-least-once delivery, message ID, deduplication table, side effects`

**Follow-ups:**

-   Where would you store processed message IDs, and for how long?
-   How do you make an external API call idempotent when it has no idempotency key?
-   Why is broker-side duplicate detection not enough?

## messaging-003 --- How should retries and dead-letter queues work?

**question_id:** `messaging-003`\
**topic_id:** `messaging`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How should retries and dead-letter queues work?

**Answer**

Transient failures can be retried with bounded attempts and exponential
backoff. Permanent validation errors should not be retried indefinitely.
Once a retry limit is exceeded, the message can move to a dead-letter
queue for inspection and controlled replay. DLQs require monitoring,
ownership and replay procedures. Poison messages must not continually
cycle through the main queue and consume all consumer capacity.

**Real-world example**

In an e-commerce order pipeline a message with a
malformed address failed validation every time and, with unlimited
retries, blocked the queue. With a maximum delivery count of five,
exponential backoff, a dead-letter queue, an alert and a replay tool,
support fixed the data and replayed the message. Azure Service Bus
dead-letters automatically after MaxDeliveryCount, and RabbitMQ uses
dead-letter exchanges.

**Worked example.** A malformed payload will still be malformed after ten retries. Isolate it while allowing valid messages to proceed.

**Official documentation**

- [Dead-letter queues](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues)

**Keywords:** `retries, dead-letter queue, MaxDeliveryCount, poison messages, backoff, replay`

**Follow-ups:**

-   How do you tell a transient failure from a poison message?
-   Who owns the dead-letter queue, and what is the replay process?
-   How would you delay a retry without blocking the queue?

## messaging-004 --- Explain Kafka fundamentals: topics, partitions, consumer groups, offsets and ordering.

**question_id:** `messaging-004`\
**topic_id:** `messaging`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain Kafka fundamentals: topics, partitions, consumer groups, offsets
and ordering.

**Answer**

A Kafka topic is split into partitions, each an ordered, append-only
log. Ordering is guaranteed only within a partition, so messages that
must stay ordered share a partition key such as an order ID. Consumers
in a consumer group divide the partitions among themselves and track
their position as an offset, so parallelism is capped by the partition
count. Retention keeps messages for a period regardless of consumption,
which enables replay.

**Real-world example**

LinkedIn created Kafka for
activity-stream data; in a retail platform, order events keyed by
orderId keep each order's events in sequence, and a new fraud-detection
service can start from the earliest offset to rebuild its view of the
last 7 days without bothering the producers.

**Worked example.** Events for order 12 can preserve order within one partition. Another partition can advance independently.

**Official documentation**

- [Apache Kafka](https://kafka.apache.org/documentation/)
- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:**
`explain, kafka, fundamentals:, topics,, partitions,, consumer`

**Follow-ups:**

-   How do partitions limit consumer parallelism?
-   What happens to ordering when you increase the partition count?
-   When would you commit offsets manually?

## messaging-005 --- Which Azure Service Bus features matter in production: sessions, duplicate detection, peek-lock and scheduled messages?

**question_id:** `messaging-005`\
**topic_id:** `messaging`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Which Azure Service Bus features matter in production: sessions,
duplicate detection, peek-lock and scheduled messages?

**Answer**

Peek-lock lets a consumer receive a message, process it and then
complete or abandon it, so a crash returns the message to the queue.
Sessions guarantee ordered, grouped processing for a session ID,
duplicate detection drops messages with the same MessageId inside a time
window, and scheduled messages deliver later. Dead-letter queues, TTL
and max delivery count control poison messages.

**Real-world example**

a
loan-processing system used the loan ID as session ID so documents for
one loan were handled in order by one consumer, set a lock duration
longer than the longest processing time to avoid duplicate delivery, and
used scheduled messages to send a payment reminder 3 days before the due
date.

**Official documentation**

- [Azure Service Bus](https://learn.microsoft.com/en-us/azure/service-bus-messaging/)
- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:**
`Azure Service Bus, sessions, duplicate detection, peek-lock, scheduled messages, dead-lettering`

**Follow-ups:**

-   When do sessions help, and what do they cost in throughput?
-   What happens if processing takes longer than the lock duration?
-   How would you cancel a scheduled message?


## messaging-incident-01 --- A paid order never reaches shipping

**question_id:** `messaging-incident-01`\
**topic_id:** `messaging`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A paid order never reaches shipping. Trace completion and failure through this fragment. Correct it and propose a test without sleeps.

```csharp
await db.SaveChangesAsync(ct); await bus.Send(order);
```

**Answer**

**Cause.** A crash between the commits loses the event.

**Correction.** Persist an outbox record alongside the order and dispatch with an idempotent consumer.

**What happens.** `SaveChangesAsync` commits the order as Paid. The process then crashes, is redeployed, or the broker is briefly unavailable, before `bus.Send` completes. The database says Paid, but no message exists, so Shipping never hears about it. Swapping the order, sending first, has the opposite failure: a shipment for an order that was never saved.

**Fixed code (transactional outbox).**

```csharp
order.MarkPaid();
db.OutboxMessages.Add(OutboxMessage.From(new OrderPaid(order.Id)));   // same DbContext
await db.SaveChangesAsync(ct);                                       // one transaction: order + message
// A background relay reads unsent outbox rows, publishes them, and marks them sent.
```

The relay may publish a message twice, for example after a crash between publish and mark-as-sent, so the shipping consumer must be **idempotent**: dedupe by message id or `OrderId`. MassTransit, NServiceBus and Wolverine provide outbox implementations.

**Regression check** — Restart after commit and observe one shipment. Control completion with a fake dependency. Assert the intermediate state while work is held, then release the gate or inject a failure and await the public operation. A fixed sleep makes the result depend on machine speed.

**Official documentation**

- [Azure messaging services](https://learn.microsoft.com/en-us/azure/service-bus-messaging/compare-messaging-services)

**Keywords:** `RabbitMQ, MassTransit and Messaging, scenario, reaches, shipping`

**Follow-ups:**

- What changes if the outbox dispatcher crashes after sending?
- Where would you inject a failure to prove cleanup runs?

# TOPIC --- Microsoft Orleans and Actor Model

**topic_id:** `orleans`\
**priority:** `Strong`\
**category:** `Interview`

## orleans-001 --- What problem does Orleans solve?

**question_id:** `orleans-001`\
**topic_id:** `orleans`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What problem does Orleans solve?

**Answer**

Orleans provides an actor-oriented model where logical actors called
grains encapsulate state and behavior. Applications address grains by
identity while Orleans manages distribution, activation and placement.
This is useful for large numbers of independent stateful entities such
as devices, sessions or workflow instances. It is not simply an
alternative HTTP framework; its value is the distributed stateful
programming model.

**What you get concretely:**
- **Virtual actors:** you call `grainFactory.GetGrain<IDeviceGrain>("sensor-42").ReportAsync(r)` without creating or locating anything. Orleans activates the grain on some silo when first called, routes all calls for that id to that single activation, and deactivates it when idle.
- **State close to logic:** grain state is in memory while active, with persistence providers (Azure Table or Blob, ADO.NET, Cosmos DB) for durability. Hot entities avoid a database read per request.
- **Location transparency and elasticity:** add silos and grains rebalance. If a silo dies, its grains reactivate elsewhere on their next call.
- **Timers, reminders, streams and transactions** are built in.

Typical uses are IoT device twins, game sessions and players, shopping carts, per-account rate limiters and workflow instances: millions of small, independent, stateful objects. Halo and Xbox services have used Orleans this way.

**Real-world example**

Orleans came from Microsoft
Research, and the Halo 4 and Halo 5 cloud services (such as presence and
statistics) have been publicly described as running on it, with players
and game sessions modeled as grains. A similar fit is an IoT platform
where each of a million devices is a grain holding its latest state and
alert rules.

**Worked example.** Address a reservation by ID twice. The caller can use the same logical identity even if the runtime moves the activation.

**Official documentation**

- [Orleans](https://learn.microsoft.com/en-us/dotnet/orleans/overview)

**Keywords:** `Orleans, virtual actors, grains, silos, stateful services, distributed state`

**Follow-ups:**

-   What kinds of workloads are a poor fit for Orleans?
-   How are grains activated and deactivated?
-   How does Orleans persist grain state?

## orleans-002 --- How does Orleans handle concurrency?

**question_id:** `orleans-002`\
**topic_id:** `orleans`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How does Orleans handle concurrency?

**Answer**

Orleans provides an actor-style execution model that simplifies
reasoning about state inside a grain by coordinating calls according to
its execution model. This reduces the need for ordinary
application-level locking around grain state. However, external systems
such as SQL and Redis have independent concurrency semantics. A senior
developer must understand persistence, activation/deactivation and
reentrancy rather than assuming Orleans makes every external operation
atomic.

**The concrete rules:**
- By default a grain is **single-threaded and turn-based**. One request runs at a time, and while it `await`s, other requests to that grain **queue** rather than interleave. You can mutate fields without locks.
- The trade-off is **deadlock-like stalls**: grain A calls B, and B calls back into A. A is busy awaiting B, so the call waits until it times out (30 s by default).
- **Opt-in interleaving:** `[Reentrant]` on the class, `[AlwaysInterleave]` on a method, `[ReadOnly]` for methods that don't change state, or a `RequestContext`-based call-chain reentrancy. When you enable it, state can change across `await`s, so re-check invariants after each await.
- **Single activation** is a strong *goal*, but during silo failures two activations of one grain can briefly exist. Persistence uses ETags, so the second writer gets an `InconsistentStateException` instead of silently overwriting.

External resources such as SQL rows, files and other services still need their own concurrency control, because Orleans only serializes access *within* the grain.

**Real-world example**

A shopping-cart grain keyed by cart ID
processes AddItem calls one at a time, so no lock is needed around its
in-memory item list. If that grain also writes to SQL, a client retry
after a timeout can still duplicate the write, so an idempotency key is
needed. Marking a method reentrant improves throughput for read-heavy
calls but brings back interleaving that must be reasoned about.

**Official documentation**

- [Orleans](https://learn.microsoft.com/en-us/dotnet/orleans/overview)

**Keywords:** `Orleans, turn-based concurrency, single-threaded grains, reentrancy, deadlocks`

**Follow-ups:**

-   What happens when two grains call each other and neither is reentrant?
-   When would you mark a grain method [AlwaysInterleave]?
-   How do you avoid a hot grain becoming a bottleneck?

## orleans-003 --- When would you choose Orleans instead of conventional microservices?

**question_id:** `orleans-003`\
**topic_id:** `orleans`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

When would you choose Orleans instead of conventional microservices?

**Answer**

I would consider Orleans when the domain naturally consists of many
independent stateful entities and the actor abstraction simplifies the
problem. For conventional stateless CRUD APIs, standard ASP.NET Core
services may be simpler. The choice depends on domain shape,
persistence, scaling, team expertise and operational maturity. I would
not introduce Orleans merely because it is technically interesting.

**A quick comparison:**

| Choose Orleans when… | Choose conventional services when… |
|---|---|
| Millions of entities each with small hot state (devices, carts, sessions) | The workload is mostly stateless request/response CRUD |
| The access pattern is "by entity id", and per-entity serialization helps | Many queries span entities (search, reporting, joins) |
| You'd otherwise build caching, locking and sharding by hand | A SQL database plus cache already meets latency needs |
| The team is .NET-centric and will run a cluster (or use Azure Container Apps / AKS) | Teams use mixed languages, or want independent deploys per capability |

Orleans can also live **inside** a microservice. One service can use grains internally for its own stateful entities while exposing a normal HTTP API. It's an implementation choice, not an alternative to service boundaries.

**Real-world example**

An online-presence or multiplayer feature with
millions of small independent entities fits Orleans, whereas an HR
leave-approval CRUD application is better as plain ASP.NET Core and SQL.
A typical mistake is adopting Orleans for a simple reporting API and
then paying for silo operations and persistence design with no benefit.

**Worked example.** Compare one operation on a single account with a report across every account. Per-entity coordination favors the first workload.

**Official documentation**

- [Orleans](https://learn.microsoft.com/en-us/dotnet/orleans/overview)

**Keywords:**
`Orleans, actor model, microservices, stateful workloads, IoT, games, CRUD`

**Follow-ups:**

-   What operational skills does a team need to run Orleans?
-   How would you migrate state out of Orleans later?
-   Why is Orleans a poor choice for simple CRUD services?

## orleans-004 --- How does grain persistence work in Orleans, and what can go wrong?

**question_id:** `orleans-004`\
**topic_id:** `orleans`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How does grain persistence work in Orleans, and what can go wrong?

**Answer**

Grains keep state in memory while activated, and persistence lets that state survive deactivation and silo restarts. You declare `IPersistentState<T>` (or inherit legacy `Grain<T>`), configure a named storage provider (Azure Table or Blob, ADO.NET, Cosmos DB, Redis), then call `ReadStateAsync` on activation and `WriteStateAsync` after changes.

Orleans does not write automatically, so forgetting `WriteStateAsync` loses changes, and calling it on every change creates a hot write path. Storage uses ETags for optimistic concurrency, so an `InconsistentStateException` can occur if two activations briefly coexist, for example during a network partition.

Keep state small and treat grains as the owner of a single entity. Example: a `ShoppingCartGrain` persists its items when they change, while rarely-needed analytics data lives in a separate store.

Version your state classes carefully because old serialized data must still deserialize after a deployment.

**Official documentation**

- [Orleans](https://learn.microsoft.com/en-us/dotnet/orleans/overview)

**Keywords:** `Orleans, IPersistentState, WriteStateAsync, ETag, storage provider, InconsistentStateException`

**Follow-ups:**

-   When would you use event sourcing with Orleans instead?
-   How do you migrate state schemas?
-   Should every grain persist state?

## orleans-005 --- What is the Orleans grain lifecycle, and when do you use timers versus reminders?

**question_id:** `orleans-005`\
**topic_id:** `orleans`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is the Orleans grain lifecycle, and when do you use timers versus reminders?

**Answer**

A grain activation is created on demand when the first call arrives, runs `OnActivateAsync`, serves calls one at a time, and is deactivated after an idle period (or when the silo shuts down or memory pressure forces it), running `OnDeactivateAsync`.

Because deactivation is not guaranteed to run on a crash, never rely on it for essential cleanup. Timers (`RegisterTimer`) are in-memory and per activation: they stop when the grain deactivates and are for frequent, short-lived work, and they do not keep a grain alive by themselves.

Reminders are persistent and cluster-managed: they fire even if the grain is not currently activated (reactivating it), survive restarts, and are meant for low-frequency work, at roughly minute granularity or longer.

Example: a subscription grain uses a reminder to check renewal daily, and a timer to flush a small in-memory buffer every few seconds.

**Official documentation**

- [Orleans](https://learn.microsoft.com/en-us/dotnet/orleans/overview)

**Keywords:** `grain lifecycle, activation, deactivation, timer, reminder, OnActivateAsync, idle`

**Follow-ups:**

-   Can a reminder run twice?
-   Why not use reminders for sub-second work?
-   How do you keep a grain alive?

## orleans-006 --- How does an Orleans cluster handle membership, placement and hot grains?

**question_id:** `orleans-006`\
**topic_id:** `orleans`\
**difficulty:** `Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How does an Orleans cluster handle membership, placement and hot grains?

**Answer**

Silos join a cluster through a membership table (Azure Table, SQL, Consul and so on) and monitor each other with heartbeats; a silo that stops responding is voted dead and its grain activations are recreated elsewhere on the next call.

A grain's identity maps to an activation through a distributed directory, and placement strategies decide where a new activation goes: random (default), prefer-local, hash-based, resource-optimized (CPU and memory aware) or custom.

A single grain processes one request at a time, so a hot grain (one very popular entity, such as a global counter) becomes a bottleneck regardless of cluster size. Mitigations: shard the key (many counter grains aggregated periodically), mark pure reads as `[ReadOnly]` or `[Reentrant]` where safe, use stateless workers for CPU-bound work, and batch updates.

Example: a global leaderboard grain is split into per-region grains that report to an aggregator.

**Official documentation**

- [Orleans](https://learn.microsoft.com/en-us/dotnet/orleans/overview)

**Keywords:** `membership, silo, placement, directory, hot grain, StatelessWorker, Reentrant, sharding`

**Follow-ups:**

-   What happens to in-flight calls when a silo dies?
-   When is a StatelessWorker appropriate?
-   How do you roll out a new grain version?


## orleans-incident-01 --- A grain forgets an accepted reservation

**question_id:** `orleans-incident-01`\
**topic_id:** `orleans`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A grain forgets an accepted reservation. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
state.State.Seats--; return true;
```

**Answer**

**Cause.** Activation memory disappears on deactivation.

**Correction.** Await durable state persistence before confirming and handle failed writes by reloading.

**What happens.** `state.State.Seats--` changes only the in-memory activation. The grain returns `true` and the caller confirms the booking. If the silo restarts, or the grain is deactivated for idleness, before the state is written, the next activation reloads the *old* seat count from storage. The accepted reservation is forgotten, and the seat can be sold again.

**Fixed code.**

```csharp
public async Task<bool> Reserve()
{
    if (state.State.Seats <= 0) return false;
    state.State.Seats--;
    try { await state.WriteStateAsync(); }          // persist before acknowledging
    catch { await state.ReadStateAsync(); throw; }  // e.g. ETag conflict: restore the durable truth
    return true;
}
```

Only acknowledge after the write succeeds. On a failed write, such as an ETag conflict from a duplicate activation, reload the state rather than continuing with a value that has diverged.

**Regression check** — Reactivate after success and check remaining seats. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Orleans](https://learn.microsoft.com/en-us/dotnet/orleans/overview)

**Keywords:** `Microsoft Orleans and Actor Model, scenario, accepted, reservation`

**Follow-ups:**

- What changes if the grain deactivates during persistence?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- GraphQL, SignalR and WebSockets

**topic_id:** `graphql`\
**priority:** `Strong`\
**category:** `Interview`

## graphql-001 --- GraphQL versus REST?

**question_id:** `graphql-001`\
**topic_id:** `graphql`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

GraphQL versus REST?

**Answer**

REST provides resource-oriented endpoints and conventional HTTP
semantics and is a strong default for many public APIs. GraphQL provides
a typed schema and lets clients request the fields they need, which is
useful for complex client data requirements. GraphQL introduces resolver
complexity, N+1 risks, query-depth/complexity concerns, field-level
authorization and more involved caching. The choice should follow client
and domain requirements.

**Side by side:**

| | REST | GraphQL |
|---|---|---|
| Shape | Server-defined resources, many URLs | Client-selected fields, one endpoint |
| Over- and under-fetching | Common, fixed with BFFs or `?fields=` | Avoided by design |
| HTTP caching | Easy (GET, ETag, CDN) | Hard (POST to one URL), needs persisted queries plus GET, or client caches |
| Errors | Status codes | Usually 200 with an `errors` array, plus partial data |
| Versioning | URL or header versions | Evolve the schema; `@deprecated` fields |
| Risks | Chatty clients | N+1 resolvers, expensive nested queries, per-field authorization |
| Tooling in .NET | ASP.NET Core minimal APIs or controllers, OpenAPI | Hot Chocolate, GraphQL.NET |

GraphQL pays off for **many clients with different data needs** (web, iOS, Android, partners) over a rich graph of related data. REST stays the better default for public APIs, simple CRUD, file transfers and anything that benefits from HTTP caching.

**Real-world example**

Facebook created GraphQL to
avoid over-fetching on slow mobile networks for its news feed, and
GitHub offers both REST and a GraphQL API. A public payments API with
simple resources is usually easier to cache, secure and document with
REST and OpenAPI, while a customer dashboard needing cases, tasks and
documents in one round trip suits GraphQL.

**Worked example.** A mobile view may request only names while an admin view requests details. Compare payload savings with resolver costs.

**Official documentation**

- [API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)

**Keywords:** `GraphQL, REST, over-fetching, schema, caching, HTTP semantics`

**Follow-ups:**

-   How does caching differ between REST and GraphQL?
-   How do you handle file uploads in a GraphQL API?
-   When would you offer both REST and GraphQL?

## graphql-002 --- How do you solve GraphQL N+1?

**question_id:** `graphql-002`\
**topic_id:** `graphql`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you solve GraphQL N+1?

**Answer**

If a query requests many parent objects and each resolver independently
loads related data, the server can perform one query plus N related
queries. DataLoader batches related IDs during request execution so the
backend can retrieve them in fewer queries. Authorization must still be
applied correctly. DataLoader is a batching mechanism, not a replacement
for good database modeling and query design.

**Real-world example**

A query
for 50 cases with their assignee names triggered 51 SQL calls because
the Assignee resolver loaded users one at a time; with HotChocolate's
DataLoader the assignee IDs were collected during the request and
fetched with a single WHERE IN query. Field-level authorization still
ran per case so restricted names stayed hidden.

**Official documentation**

- [GraphQL specification](https://spec.graphql.org/)

**Keywords:** `GraphQL, N+1, DataLoader, batching, Hot Chocolate, resolvers`

**Follow-ups:**

-   How does a DataLoader batch keys within one request?
-   Why must DataLoaders be scoped per request?
-   How do you batch a one-to-many relationship?

## graphql-003 --- SignalR versus raw WebSockets?

**question_id:** `graphql-003`\
**topic_id:** `graphql`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

SignalR versus raw WebSockets?

**Answer**

WebSockets are a bidirectional protocol for persistent connections.
SignalR is a higher-level .NET real-time framework that provides hubs,
connection management and messaging abstractions and can use WebSockets
when appropriate. SignalR is usually easier for .NET applications that
need real-time business messaging. At scale, connection distribution and
cross-instance message delivery must be designed explicitly.

**What SignalR adds on top of WebSockets:**
- **Transport fallback:** WebSockets, then Server-Sent Events, then long polling, negotiated automatically.
- **Hubs with RPC-style methods:** `Clients.Group("order-42").SendAsync("StatusChanged", dto)`, plus groups, users and connection ids.
- **Automatic reconnect** (client side), JSON or MessagePack protocols, and authentication from the same cookie or JWT pipeline.
- **Scale-out:** with several servers, a message must reach clients connected to *other* instances. Use the **Azure SignalR Service** (it also offloads the connections) or a **Redis backplane**. Without a managed service, enable sticky sessions, because negotiation and the connection must hit the same server.

Choose raw WebSockets when you need a custom binary protocol, non-.NET clients with no SignalR library, or maximum control and minimum overhead, such as a game server or trading feed. In ASP.NET Core you'd then use `app.UseWebSockets()` and manage framing, heartbeats and reconnection yourself.

**Real-world example**

A live ticket-status board or trading dashboard uses SignalR to
push updates. With three web instances behind a load balancer, a user
connected to instance A did not receive messages sent through instance B
until Azure SignalR Service or a Redis backplane was added, which is the
usual scale-out surprise.

**Worked example.** Broadcast one update to a group and reconnect one client. Identify which connection and grouping behaviors the framework supplies.

**Official documentation**

- [SignalR](https://learn.microsoft.com/en-us/aspnet/core/signalr/introduction)

**Keywords:** `SignalR, WebSockets, hubs, transports, reconnection, groups`

**Follow-ups:**

-   What does SignalR add on top of WebSockets?
-   When would raw WebSockets be the better choice?
-   How does SignalR fall back when WebSockets are blocked?

## graphql-004 --- How do you secure a GraphQL API against abusive queries?

**question_id:** `graphql-004`\
**topic_id:** `graphql`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you secure a GraphQL API against abusive queries?

**Answer**

Limit query depth and complexity, set timeouts and pagination limits,
use persisted or allow-listed queries for first-party clients, disable
introspection and verbose errors in production where appropriate,
enforce authentication and field-level authorization, and rate-limit by
cost rather than request count.

**Concrete limits in Hot Chocolate:**

```csharp
builder.Services.AddGraphQLServer()
    .AddQueryType<Query>()
    .AddMaxExecutionDepthRule(8)                           // rejects deeply nested queries
    .ModifyCostOptions(o => { o.MaxFieldCost = 1_000; o.EnforceCostLimits = true; })
    .ModifyPagingOptions(o => { o.MaxPageSize = 100; o.IncludeTotalCount = false; })
    .ModifyRequestOptions(o => o.ExecutionTimeout = TimeSpan.FromSeconds(10))
    .AddAuthorization();                                   // [Authorize] on types and fields
// production: disable introspection for anonymous users; use persisted operations for first-party apps
```

The classic abusive query is `{ users(first: 100) { friends(first: 100) { friends(first: 100) { name } } } }`. It's only 3 levels deep, yet it asks for 1,000,000 nodes. That's why **cost analysis**, which multiplies by list sizes, matters more than depth alone. Also limit aliases and batch sizes, which attackers use to run the same expensive field 500 times in one request.

**Real-world example**

a public GraphQL API
for a marketplace was brought down by a deeply nested query asking for
orders, each with buyer, each with orders again; adding a maximum depth,
a cost budget per request and pagination caps on every list field
stopped the abuse, and persisted queries removed arbitrary queries from
the mobile app entirely.

**Worked example.** A shallow query can request thousands of records. Bound collection size as well as nesting depth.

**Official documentation**

- [GraphQL specification](https://spec.graphql.org/)

**Keywords:**
`GraphQL security, query depth limit, complexity analysis, persisted queries, introspection, rate limiting`

**Follow-ups:**

-   How do you assign cost to fields for complexity analysis?
-   Should introspection be enabled in production?
-   How do persisted queries reduce the attack surface?

## graphql-005 --- How do you implement cursor-based pagination in GraphQL?

**question_id:** `graphql-005`\
**topic_id:** `graphql`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you implement cursor-based pagination in a GraphQL API (Relay connections), and why is it preferred over offset paging?

**Answer**

The Relay connection convention returns a `Connection` type with
`edges { cursor node }`, `nodes` and `pageInfo { hasNextPage
hasPreviousPage startCursor endCursor }`, and accepts `first`/`after`
(forward) or `last`/`before` (backward). Clients treat cursors as
**opaque** and pass `endCursor` back to get the next page, so the
server can change how cursors are encoded. In Hot Chocolate, `[UsePaging]`
on a resolver that returns `IQueryable<T>` generates the connection
type and arguments; set `MaxPageSize` and a default page size so a
client cannot request a million rows, and enable `totalCount` only if
you can afford the extra `COUNT`. Always apply a **stable, unique sort
order** (for example `CreatedAt` then `Id`), otherwise rows move between
pages. Offset cursors are simple but skip or repeat items when rows are
inserted and get slower with deep pages; **keyset (seek) cursors** that
encode the last sort key avoid both, at the cost of no "jump to page 50".

**Real-world example**

An order history screen with infinite scroll asks for `orders(first:
20, after: $cursor)`. New orders arrive while the user scrolls; with
keyset cursors on `(CreatedAt, Id)` no order appears twice and the
database uses an index seek on every page.

**Worked example.** Use a stable secondary ID when two records share a timestamp. The next cursor must distinguish the tied rows.

**Official documentation**

- [GraphQL — Pagination](https://graphql.org/learn/pagination/)
- [GraphQL Cursor Connections Specification](https://relay.dev/graphql/connections.htm)

**Keywords:**
`GraphQL, pagination, cursor, Relay connection, Hot Chocolate, keyset pagination, UsePaging`

**Follow-ups:**

-   How would you support "jump to page N" if the product insists on it?
-   Why should clients never parse or construct cursors themselves?
-   How do you paginate a nested list (for example orders inside customers) without N+1 queries?

## graphql-006 --- When would you choose gRPC over REST, and what are its streaming modes?

**question_id:** `graphql-006`\
**topic_id:** `graphql`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

When would you choose gRPC over REST, and what are its streaming modes?

**Answer**

gRPC uses HTTP/2 and Protocol Buffers with a contract-first `.proto` file that generates strongly typed clients and servers. Its binary encoding and multiplexed connections make it faster and more compact than JSON over HTTP/1.1, and it has built-in deadlines, cancellation, metadata and four call types: unary, server streaming, client streaming and bidirectional streaming.

It is a strong fit for internal service-to-service calls, polyglot environments and low-latency or streaming workloads. REST is better for public APIs, browser clients (browsers cannot call native gRPC without gRPC-Web), caching with HTTP semantics, and easy debugging with curl.

Example: an order service calls an inventory service over gRPC unary calls with a 500 ms deadline, while a pricing service streams live price updates to dashboards using server streaming.

Evolve `.proto` files by only adding fields with new numbers, never renumbering or reusing them.

**Official documentation**

- [gRPC on ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/grpc/)

**Keywords:** `gRPC, Protocol Buffers, HTTP/2, streaming, deadline, proto, gRPC-Web, contract-first`

**Follow-ups:**

-   How do you version a proto contract?
-   What do deadlines add over timeouts?
-   Why is gRPC awkward for browsers?

## graphql-007 --- What challenges come with gRPC in ASP.NET Core and Kubernetes, and how are they solved?

**question_id:** `graphql-007`\
**topic_id:** `graphql`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What challenges come with gRPC in ASP.NET Core and Kubernetes, and how are they solved?

**Answer**

Because gRPC reuses one long-lived HTTP/2 connection with many multiplexed calls, a Layer-4 load balancer or a Kubernetes ClusterIP Service balances connections, not requests, so all calls from one client land on one pod.

Fixes: use a Layer-7 (HTTP/2-aware) proxy or mesh such as Envoy, Linkerd, Istio or YARP, use a headless service with client-side load balancing, or configure the client with multiple connections.

Other practical points: ASP.NET Core gRPC needs HTTP/2 with TLS (Kestrel endpoint configuration), set deadlines on every client call and propagate cancellation, use interceptors for logging, auth and retries, and configure retry policies through the service config only for idempotent calls.

Use health checking (`grpc.health.v1`) for probes and `gRPC-Web` or JSON transcoding for browser and REST clients. Example: after scaling an API to six pods, only one pod handled traffic until a Linkerd sidecar enabled per-request balancing.

**Official documentation**

- [gRPC on ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/grpc/)

**Keywords:** `gRPC, HTTP/2, load balancing, headless service, Envoy, interceptor, deadline, Kestrel, JSON transcoding`

**Follow-ups:**

-   How do you secure gRPC with mTLS?
-   Why do retries need idempotency?
-   What is gRPC JSON transcoding?

## graphql-008 --- How do you version and evolve a GraphQL schema without breaking clients?

**question_id:** `graphql-008`\
**topic_id:** `graphql`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you version and evolve a GraphQL schema without breaking clients?

**Answer**

GraphQL avoids URL versioning by evolving a single schema continuously. Additive changes are safe: new fields, types and optional arguments do not break existing queries because clients only request what they name.

For removals, mark the field `@deprecated(reason: "...")`, monitor usage through operation tracing or a schema registry, and remove it only when no active client uses it. Avoid breaking changes such as making a nullable field non-null, changing a type, or adding required arguments.

Make fields nullable by default where partial failure is plausible so one failing resolver does not null out the parent, and use dedicated payload and input types for mutations so they can grow.

Example: replacing `name` with `fullName` is done by adding `fullName`, deprecating `name`, checking for zero traffic over a release cycle, then deleting it. Tools such as schema checks in CI and persisted queries make this safe at scale.

**Official documentation**

- [GraphQL specification](https://spec.graphql.org/)

**Keywords:** `GraphQL, schema evolution, deprecated, breaking change, nullable, persisted queries, schema registry`

**Follow-ups:**

-   How do you detect unused fields?
-   Why are mutation payload types recommended?
-   What is schema stitching versus federation?


## graphql-incident-01 --- A nested resolver performs 101 reads

**question_id:** `graphql-incident-01`\
**topic_id:** `graphql`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A nested resolver performs 101 reads. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
return await repo.GetCustomer(order.CustomerId);
```

**Answer**

**Cause.** Resolving one customer per order repeats database work.

**Correction.** Batch keys per request and enforce authorization in the batch query.

**What happens.** The query `orders(first: 100) { customer { name } }` runs 1 SQL query for the orders, then the `customer` resolver runs **once per order**, giving 100 more queries: 101 in total. Latency and database load grow linearly with page size, and that's per nesting level.

**Fixed code (DataLoader, Hot Chocolate).**

```csharp
public sealed class CustomerByIdLoader(IBatchScheduler s, IDbContextFactory<AppDb> f)
    : BatchDataLoader<int, Customer>(s, new DataLoaderOptions())
{
    protected override async Task<IReadOnlyDictionary<int, Customer>> LoadBatchAsync(IReadOnlyList<int> ids, CancellationToken ct)
    {
        await using var db = await f.CreateDbContextAsync(ct);
        return await db.Customers.Where(c => ids.Contains(c.Id)).ToDictionaryAsync(c => c.Id, ct);
    }
}
// resolver: public Task<Customer> GetCustomer([Parent] Order o, CustomerByIdLoader loader) => loader.LoadAsync(o.CustomerId);
```

100 orders sharing 3 customers now give **2 queries**: one for the orders and one `WHERE Id IN (…)` for the customers. The loader is per request, so it never caches across users. Apply tenant and authorization filters inside the batch query, because the batch bypasses per-item resolver checks.

**Regression check** — Load 100 orders sharing three customers and inspect query count. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)

**Keywords:** `GraphQL, SignalR and WebSockets, scenario, performs, reads`

**Follow-ups:**

- What changes if the batch contains unauthorized customer IDs?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Angular, React and Frontend Engineering

**topic_id:** `frontend`\
**priority:** `Strong`\
**category:** `Interview`

## frontend-001 --- How do you optimize a frontend for a very large dataset?

**question_id:** `frontend-001`\
**topic_id:** `frontend`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you optimize a frontend for a very large dataset?

**Answer**

The first optimization is to avoid downloading unnecessary data: use
server-side filtering, sorting and pagination. On the browser, use
virtualization for large visible lists, lazy loading/code splitting,
efficient state updates and debounced search. Angular applications
should use appropriate change-detection strategies; React applications
should avoid unnecessary renders and use memoization selectively. I
measure browser performance rather than applying optimization patterns
blindly.

**Concrete techniques:**
- **Server-side paging, filtering and sorting:** ship 50 rows, not 50,000. Large exports belong on the server as a file.
- **Virtual scrolling:** render only visible rows plus a buffer (Angular CDK `cdk-virtual-scroll-viewport`, `react-window` or TanStack Virtual). 50,000 rows become about 40 DOM nodes.
- **Stable identity:** `track item.id` in Angular `@for`, and `key={item.id}` in React, so updates patch rows instead of recreating them.
- **Fewer re-renders:** `OnPush` or signals in Angular, and `memo`, `useMemo` and colocated state in React. Debounce filter inputs by about 250 ms.
- **Heavy work off the main thread:** sort or aggregate in a Web Worker.
- **Measure:** the Chrome Performance panel and Lighthouse INP. A long task over 50 ms during scrolling or typing is the thing to remove.

**Real-world example**

An admin grid that loaded two million
transactions into the browser froze tabs. The fix was server-side
paging, sorting and filtering through the API, a virtual-scroll viewport
(Angular CDK or react-window) that renders only visible rows, and a
debounced search box. A browser performance profile showed that
re-rendering, not data size, was the main cost.

**Worked example.** A screen showing 30 rows should avoid creating 50,000 DOM nodes. Measure the rendered row count while scrolling.

**Official documentation**

- [Virtual scrolling](https://material.angular.dev/cdk/scrolling/overview)

**Keywords:** `virtual scrolling, CDK virtual scroll, server-side pagination, change detection, trackBy, large lists`

**Follow-ups:**

-   When is virtual scrolling a bad fit, for example for accessibility or search?
-   How do you keep the UI responsive while filtering 100,000 rows?
-   How would you measure rendering performance in the browser?

## frontend-002 --- Explain switchMap versus mergeMap in RxJS.

**question_id:** `frontend-002`\
**topic_id:** `frontend`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain switchMap versus mergeMap in RxJS.

**Answer**

switchMap switches to the newest inner observable and unsubscribes from
the previous one, making it useful for typeahead search where stale
requests should not win. mergeMap subscribes to inner observables
concurrently and allows all of them to complete, making it appropriate
when operations should proceed independently. The choice is about
concurrency semantics, not simply performance.

**All four flattening operators:**

| Operator | When a new outer value arrives while an inner one is running | Typical use |
|---|---|---|
| `switchMap` | **Cancels** the previous inner observable | Typeahead, route-param loads, "latest wins" |
| `mergeMap` | Runs **concurrently** (optionally capped: `mergeMap(fn, 4)`) | Independent uploads, parallel fetches |
| `concatMap` | **Queues**, running one at a time in order | Ordered saves, sequential writes |
| `exhaustMap` | **Ignores** new values until the current one completes | Login or submit buttons (prevents double submit) |

```ts
search$ = this.q.valueChanges.pipe(debounceTime(300), distinctUntilChanged(), switchMap(q => this.api.search(q)));
save$   = this.saveClicks$.pipe(exhaustMap(() => this.api.save(this.form.value)));
```

Be careful with `switchMap` on **writes**. Cancelling an HTTP request on the client doesn't undo it on the server, so a "cancelled" save may still have been applied.

**Real-world example**

A
customer-name typeahead should use switchMap so that when the user types
jo and then john, the first HTTP request is cancelled and a slow
response for jo cannot overwrite the results for john. A save-all button
that sends independent PUTs can use mergeMap with a concurrency limit,
and exhaustMap suits a Pay button that must ignore double clicks.

**Example walkthrough.** Start request A, then start B before A responds. The subscriber now follows B. Unsubscription cannot undo work already committed by a server.

**Official documentation**

- [RxJS](https://rxjs.dev/guide/overview)

**Keywords:** `RxJS, switchMap, mergeMap, concatMap, exhaustMap, cancellation, HTTP requests`

**Follow-ups:**

-   Which operator would you use for a save button that must not double-submit?
-   Why is switchMap risky for write operations?
-   How does concatMap preserve order, and what does it cost?

## frontend-003 --- When do you need NgRx or Redux-style state management?

**question_id:** `frontend-003`\
**topic_id:** `frontend`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

When do you need NgRx or Redux-style state management?

**Answer**

Local component state is usually best when state has one consumer.
Shared service state can be enough for smaller applications. A
centralized store becomes useful when many components share complex
state, derived state, event history, caching or predictable state
transitions. I would not introduce NgRx solely because an application is
large; the additional concepts and boilerplate need to solve a real
coordination problem.

**Modern options before a full store:**
- **Angular signals in a service** (`signal`, `computed`): covers most shared state with almost no ceremony.
- **NgRx SignalStore:** a structured, lightweight store with `withState`, `withComputed` and `withMethods`.
- **Server-state libraries** (TanStack Query, or Angular's `resource` and `httpResource`): most "global state" is really cached server data, which these handle with caching, refetching and invalidation.

**Signs you need classic NgRx or Redux:**
- Many features react to the same events, such as logout clearing several features or a WebSocket event updating several views.
- You need time-travel debugging, an audit of actions, or optimistic updates with rollback.
- There are complex side-effect orchestration rules (effects).
- A large team needs a single enforced pattern.

The cost is boilerplate and indirection, so introduce a store per feature where needed, not as an application-wide default.

**Real-world example**

A trading screen sharing live
quotes, filters and a watchlist among fifteen components benefited from
NgRx selectors and effects and from replayable state in Redux DevTools,
while a settings form used only local component state. Many teams now
use NgRx SignalStore or React Query for server state instead of a full
Redux setup.

**Example walkthrough.** Change a dependency and read the derived value twice. The first read recomputes if necessary, and the next can reuse the result.

**Official documentation**

- [NgRx Store](https://ngrx.io/guide/store)

**Keywords:** `NgRx, Redux, state management, signals, SignalStore, component state, shared state`

**Follow-ups:**

-   What state belongs in a global store and what should stay local?
-   How do Angular signals change the need for NgRx?
-   How would you test effects or side effects in a store?

------------------------------------------------------------------------

## frontend-004 --- Where should a single-page app store tokens, and what is the backend-for-frontend pattern?

**question_id:** `frontend-004`\
**topic_id:** `frontend`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Where should a single-page app store tokens, and what is the
backend-for-frontend pattern?

**Answer**

Storing access or refresh tokens in localStorage exposes them to any
XSS. A safer approach is a backend-for-frontend: a small server
component completes the OIDC code flow, keeps tokens server-side and
gives the browser only an HttpOnly, Secure, SameSite session cookie,
then forwards API calls with the token attached. This needs CSRF
protection but removes tokens from JavaScript.

**Real-world example**

a
banking portal replaced a React app that kept refresh tokens in
localStorage with a .NET BFF using YARP and cookie authentication after
a security review flagged the XSS exposure; the SPA now only talks to
same-origin endpoints and never sees a token.

**Worked example.** An HttpOnly cookie prevents direct JavaScript reads. Requests can still carry it automatically, so state changes need appropriate request protections.

**Official documentation**

- [Backends for frontends](https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends)

**Keywords:**
`SPA token storage, backend-for-frontend, HttpOnly cookies, XSS, CSRF, OAuth`

**Follow-ups:**

-   Why is localStorage a risky place for access tokens?
-   What new risk does cookie-based auth introduce, and how do you handle it?
-   How does a BFF refresh tokens without exposing them to the browser?

## frontend-005 --- How do Blazor Server, Blazor WebAssembly and the .NET 8 unified model differ?

**question_id:** `frontend-005`\
**topic_id:** `frontend`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do Blazor Server, Blazor WebAssembly and the .NET 8 unified model differ?

**Answer**

Blazor lets you write interactive web UI in C# with Razor components. Blazor Server runs components on the server and sends UI diffs to the browser over a SignalR connection: fast startup, small download and direct access to server resources, but every interaction has network latency, the server holds per-user circuit state in memory, and a dropped connection interrupts the user.

Blazor WebAssembly downloads the .NET runtime and app to the browser and runs there: no persistent connection, can support offline use with appropriate caching and offloads server CPU, but a larger first download and anything sensitive must be behind an API. .NET 8 unified these with render modes per component or page: static server-side rendering, interactive Server, interactive WebAssembly, or Auto (can start on Server and use WebAssembly on a later visit).

Example: a mostly static marketing and docs site uses static SSR with a few interactive components, while an internal admin tool uses interactive Server for quick development. Choose based on latency, scale, offline needs and team skills.

**Official documentation**

- [Blazor](https://learn.microsoft.com/en-us/aspnet/core/blazor/)

**Keywords:** `Blazor, WebAssembly, Server, SignalR circuit, render modes, static SSR, Auto, Razor components`

**Follow-ups:**

-   How many concurrent users can a Blazor Server instance hold?
-   How do you secure a WebAssembly app?
-   What is prerendering?

## frontend-006 --- Why does an OnPush child keep showing an old value after its parent mutates an object in place?

**question_id:** `frontend-006`\
**topic_id:** `frontend`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why does an OnPush child keep showing an old value after its parent mutates an object in place?

**Answer**

In applications that use Zone.js (the default before Angular 21), Angular checks every component in the tree after any async event such as a click, timer or HTTP response, which is simple but wasteful in large screens. `ChangeDetectionStrategy.OnPush` limits a component's checks to when an input reference changes, an event fires in that component or its children, an `async` pipe emits, or `markForCheck` is called.

This works best with immutable data and observables, since mutating an object in place will not trigger an update. Signals add fine-grained reactivity: a template reads a signal, Angular tracks that dependency, and only the affected views refresh; `computed` derives values and `effect` runs side effects, and signals are enabling zoneless change detection.

Also use `trackBy` (or `track` in the new control flow) in `@for`, lazy-load routes, and defer heavy blocks with `@defer`. Example: a table of 5,000 rows that re-rendered on every keystroke stops doing so with OnPush, immutable row updates and a tracking function.

**Example walkthrough.** Change a dependency and read the derived value twice. The first read recomputes if necessary, and the next can reuse the result.

**Official documentation**

- [Signals](https://angular.dev/guide/signals)

**Keywords:** `Angular, change detection, OnPush, signals, computed, zoneless, trackBy, @defer`

**Follow-ups:**

-   Why does OnPush not update when I mutate an array?
-   Signals versus RxJS: when to use each?
-   How do you profile Angular rendering?

## frontend-007 --- What are Core Web Vitals and how do you improve them for a single-page application?

**question_id:** `frontend-007`\
**topic_id:** `frontend`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are Core Web Vitals and how do you improve them for a single-page application?

**Answer**

Core Web Vitals are Google's user-centered performance metrics: Largest Contentful Paint (LCP, loading, target under 2.5 s), Interaction to Next Paint (INP, responsiveness, target under 200 ms) and Cumulative Layout Shift (CLS, visual stability, target under 0.1).

Improve LCP by shrinking and caching the critical bundle, compressing assets with Brotli, serving through a CDN, preloading the hero image, using modern image formats with correct dimensions, and server-side rendering or prerendering the first view.

Improve INP by splitting long tasks, avoiding heavy synchronous work on the main thread, debouncing handlers and moving computation to web workers. Improve CLS by reserving space for images, ads and async content with explicit width and height, and avoiding late font swaps.

Measure with Lighthouse in lab conditions and real-user monitoring in the field, because field data is what counts. Example: lazy-loading the charting library cut the initial bundle by 300 KB and moved LCP from 4 s to 2 s.

**Official documentation**

- [Web Vitals](https://web.dev/articles/vitals)

**Keywords:** `Core Web Vitals, LCP, INP, CLS, lazy loading, CDN, bundle size, Lighthouse, RUM`

**Follow-ups:**

-   Lab data versus field data?
-   How does code splitting help?
-   What causes layout shift?


## frontend-incident-01 --- A delayed search replaces newer results

**question_id:** `frontend-incident-01`\
**topic_id:** `frontend`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A delayed search replaces newer results. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```text
results=await search(q);
```

**Answer**

**Cause.** Response order differs from request order.

**Correction.** Commit only the latest generation.

**What happens.** The user types "ca" (request A), then "cat" (request B). B returns in 80 ms and the screen shows the "cat" results. A was slower and returns at 300 ms, then overwrites the screen with the "ca" results. The input says "cat" while the list shows stale results.

**Fixed code.**

```ts
// RxJS: switchMap cancels (unsubscribes from) the previous request
results$ = this.query.valueChanges.pipe(
  debounceTime(250), distinctUntilChanged(),
  switchMap(q => this.api.search(q)));

// Plain async: generation counter + AbortController
let gen = 0, ctrl: AbortController | undefined;
async function onInput(q: string) {
  const mine = ++gen; ctrl?.abort(); ctrl = new AbortController();
  const r = await search(q, ctrl.signal);
  if (mine === gen) results = r;            // ignore anything but the latest request
}
```

A deterministic test resolves B's promise before A's and asserts that the final rendered results are B's.

**Regression check** — Complete request B before A. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Virtual scrolling](https://material.angular.dev/cdk/scrolling/overview)

**Keywords:** `Angular, React and Frontend Engineering, scenario, newer, results`

**Follow-ups:**

- What changes if the latest search fails before the old one returns?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Azure Architecture

**topic_id:** `azure`\
**priority:** `Core`\
**category:** `Interview`

## azure-001 --- App Service vs Azure Functions vs AKS?

**question_id:** `azure-001`\
**topic_id:** `azure`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

App Service vs Azure Functions vs AKS?

**Answer**

App Service is a managed platform for web applications and APIs and is
often the simplest choice for conventional HTTP workloads. Functions are
useful for event-driven or serverless execution. AKS is appropriate when
Kubernetes orchestration, container scheduling, service networking or
platform control justifies its operational complexity. I choose the
simplest platform that satisfies scaling, networking, deployment and
workload requirements.

**Quick guide:**

| | App Service | Azure Functions | Azure Container Apps | AKS |
|---|---|---|---|---|
| Unit | Web app or API | Function triggered by an event | Containers, scale-to-zero, KEDA | Full Kubernetes |
| Scaling | Instances (manual or autoscale) | Per event, scale to zero (Consumption, Flex) | Per HTTP request or queue length | HPA, KEDA, node pools |
| Ops burden | Lowest | Low | Low to medium | Highest (cluster upgrades, networking, policies) |
| Good for | Typical .NET APIs and sites | Glue code, queues, timers, webhooks | Microservices without running a cluster | Many services, custom networking or sidecars, platform teams |
| Watch for | Per-plan cost even when idle | Cold starts, execution limits | Fewer knobs than Kubernetes | Needs Kubernetes skills and on-call |

A common path is App Service for a monolith or a few APIs, Functions for event processing, and Container Apps when you have containers and several services. Move to AKS when you genuinely need Kubernetes-level control.

**Real-world example**

A line-of-business API with
predictable traffic runs on App Service with deployment slots; a
thumbnail generator triggered by Blob uploads is an Azure Function; and
a platform with forty microservices, custom network policies and
sidecars may justify AKS. A team of four running three APIs would
usually be better served by App Service or Container Apps than by
operating Kubernetes.

**Official documentation**

- [Azure App Service](https://learn.microsoft.com/en-us/azure/app-service/)
- [Azure Functions](https://learn.microsoft.com/en-us/azure/azure-functions/)
- [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/)

**Keywords:** `App Service, Azure Functions, AKS, Container Apps, hosting choice, scaling, cost`

**Follow-ups:**

-   Where does Azure Container Apps fit in this comparison?
-   What team skills does AKS require that App Service does not?
-   How would cost differ for a spiky workload on each option?

## azure-002 --- Explain Managed Identity.

**question_id:** `azure-002`\
**topic_id:** `azure`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain Managed Identity.

**Answer**

Managed Identity gives an Azure resource an Entra-backed workload
identity so the application can authenticate to supported Azure
resources without storing a client secret in configuration. The identity
receives only the required permissions through RBAC or resource-specific
access control. This reduces secret rotation and leakage risk and
supports least-privilege service-to-service authentication.

**Example.**

```csharp
// No connection string secret: the token comes from the managed identity endpoint
var blobs = new BlobServiceClient(new Uri("https://contosodocs.blob.core.windows.net"), new DefaultAzureCredential());

// SQL: "Server=tcp:contoso.database.windows.net;Database=Orders;Authentication=Active Directory Default;"
```

Then grant the identity least-privilege roles, for example `Storage Blob Data Reader` on one container and a contained database user with `db_datareader` on SQL.
- A **system-assigned** identity lives and dies with the resource.
- A **user-assigned** identity is a separate resource that several apps can share, and it can be pre-authorized before deployment.
- `DefaultAzureCredential` uses your developer sign-in locally (Visual Studio or Azure CLI) and the managed identity in Azure, so the code doesn't change.
- For GitHub Actions and similar pipelines, **workload identity federation** gives the same secret-free model.

**Real-world example**

Instead of a SQL password in appsettings, an App Service has a
system-assigned managed identity that is a database user in Azure SQL,
with Key Vault access through an RBAC role. Connection strings committed
to repositories are a common cause of breaches; with managed identity
there is no password to leak or rotate.

**Official documentation**

- [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/)

**Keywords:** `managed identity, Microsoft Entra ID, system-assigned, user-assigned, DefaultAzureCredential, RBAC`

**Follow-ups:**

-   When would you choose a user-assigned identity over a system-assigned one?
-   How does DefaultAzureCredential behave on a developer laptop versus in Azure?
-   How do you grant the identity least-privilege access to Key Vault or SQL?

## azure-003 --- Design a secure Azure architecture for a .NET API.

**question_id:** `azure-003`\
**topic_id:** `azure`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Design a secure Azure architecture for a .NET API.

**Answer**

A typical design can place Front Door/WAF or an appropriate gateway at
the edge, APIM where API-management capabilities are required, and the
.NET service on App Service or AKS. Data services such as Azure SQL and
Redis should use appropriate private networking where required. Entra ID
handles identity, Managed Identity handles workload authentication, Key
Vault protects secrets/certificates, and Azure Monitor/Application
Insights/OpenTelemetry provide observability. Backup, disaster recovery,
scaling and rollback are part of the architecture, not afterthoughts.

**Real-world example**

For a healthcare patient-portal API: Front Door with
WAF at the edge, API Management validating Entra ID tokens, App Service
integrated with a VNet, Azure SQL reachable only through a private
endpoint, secrets in Key Vault via managed identity, diagnostics in Log
Analytics, geo-redundant backups and a rehearsed failover runbook.
Regulated workloads such as HIPAA or SOC 2 usually require exactly this
isolation and auditing.

**Worked example.** Trace a request from ingress to storage and name the identity allowed to cross each boundary.

**Official documentation**

- [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/)

**Keywords:**
`Azure architecture, Front Door, WAF, API Management, private endpoints, managed identity, Key Vault`

**Follow-ups:**

-   How do private endpoints change your network design?
-   Where would you terminate TLS and apply the WAF?
-   How do managed identities remove secrets from configuration?

## azure-004 --- Which Azure services would you assign to order commands, blob notifications, telemetry replay and a simple work backlog?

**question_id:** `azure-004`\
**topic_id:** `azure`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Which Azure services would you assign to order commands, blob notifications, telemetry replay and a simple work backlog?

**Answer**

Service Bus is an enterprise message broker with queues, topics,
sessions, dead-lettering and transactions for commands and workflows.
Event Grid is a lightweight event-routing service for reactive
notifications such as a blob being created. Event Hubs ingests very
high-volume event streams and has a Kafka-compatible endpoint. Storage
Queues are simple and cheap queues without advanced features.

**Assignment for the four workloads in the question:**
- **Order commands → Service Bus queue** (or a topic if several services react). You need peek-lock, dead-lettering, duplicate detection and possibly sessions for per-order ordering. Losing or double-processing an order is unacceptable.
- **Blob notifications → Event Grid.** It natively emits `BlobCreated` events, pushes them to a Function or webhook with retries, and needs no polling.
- **Telemetry replay → Event Hubs.** It has partitioned, high-throughput ingestion (millions of events per second), retains events for days, and consumers can re-read from an offset to rebuild or reprocess.
- **Simple work backlog → Storage Queue.** It's cheap, very large and simple, has a 64 KB message limit and no ordering or sessions, and is fine for background tasks such as thumbnail generation.

The deciding questions are: command or event? Must it be processed exactly once in business terms? Do you need replay? What volume?

**Real-world example**

an insurer uses Service Bus for ClaimSubmitted workflows
needing retries and DLQ, Event Grid to trigger a virus scan when a
document lands in Blob Storage, and Event Hubs to ingest telematics from
a million vehicles for analytics.

**Official documentation**

- [Azure Service Bus](https://learn.microsoft.com/en-us/azure/service-bus-messaging/)
- [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/)

**Keywords:**
`compare, azure, service, bus,, event, grid,, event, hubs, and`

**Follow-ups:**

-   Why is Event Grid a better fit than Service Bus for blob notifications?
-   When would Event Hubs replace Service Bus for telemetry?
-   What would make you use Storage Queues instead of Service Bus?

## azure-005 --- How do you design high availability and disaster recovery for Azure SQL and the application tier?

**question_id:** `azure-005`\
**topic_id:** `azure`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you design high availability and disaster recovery for Azure SQL
and the application tier?

**Answer**

Start with RPO (acceptable data loss) and RTO (acceptable downtime). Use
zone-redundant configurations for in-region failures, auto-failover
groups with a readable secondary region for regional disasters,
geo-redundant backups, and stateless app instances deployed in two
regions behind Front Door or Traffic Manager. Rehearse failover and
document the runbook, since untested DR does not work.

**Real-world example**

a payments company set an RPO of 5 seconds and RTO of 15
minutes, used an auto-failover group with a secondary in a paired
region, ran a half-yearly failover drill and discovered during the first
drill that a hard-coded connection string pointed at the primary server
instead of the failover group listener.

**Official documentation**

- [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/)

**Keywords:**
`high availability, disaster recovery, Azure SQL, failover groups, availability zones, RPO, RTO`

**Follow-ups:**

-   How do RPO and RTO targets drive the choice of failover option?
-   What happens to connection strings during a failover-group failover?
-   How do you test disaster recovery without harming production?

## azure-006 --- How do Azure Functions hosting plans differ, and when would you use Durable Functions?

**question_id:** `azure-006`\
**topic_id:** `azure`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do Azure Functions hosting plans differ, and when would you use
Durable Functions?

**Answer**

The Consumption plan scales to zero and bills per execution but has cold
starts, Flex Consumption and Premium reduce cold starts and add VNet
integration, and a Dedicated plan runs on App Service capacity. Durable
Functions add orchestrations for long-running, stateful workflows with
checkpointing, fan-out and fan-in, timers and human-approval waits.

**Real-world example**

an onboarding workflow that creates an account,
waits up to 7 days for a manager's approval and then provisions licenses
was written as a Durable orchestration instead of polling a database,
and the team chose Premium because the API-triggered functions could not
tolerate cold-start latency.

**Official documentation**

- [Azure Functions](https://learn.microsoft.com/en-us/azure/azure-functions/)
- [Azure Architecture Center](https://learn.microsoft.com/en-us/azure/architecture/)

**Keywords:**
`Azure Functions, Consumption, Flex Consumption, Premium, Dedicated plan, Durable Functions`

**Follow-ups:**

-   When would cold starts force you off the Consumption plan?
-   What problems do Durable Functions orchestrations solve?
-   What are the replay rules for orchestrator code?


## azure-incident-01 --- A staging slot writes to production storage

**question_id:** `azure-incident-01`\
**topic_id:** `azure`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A staging slot writes to production storage. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
{"name":"Storage","slotSetting":false}
```

**Answer**

**Cause.** A swap moves environment-specific configuration with the release.

**Correction.** Mark the storage reference as slot-specific and isolate permissions.

**What happens.** In App Service, a slot swap moves the **app settings and connection strings** along with the code *unless* each one is marked as a deployment slot setting ("sticky"). With `"slotSetting": false`, the staging slot was warmed with production's storage connection string, or the production value travelled into staging after a swap. Staging tests then write to production data.

**Evidence to collect first:** the effective settings in each slot (`az webapp config appsettings list --slot staging`), the Activity Log entries for swap operations, and storage logs showing which identity or key wrote the unexpected blobs.

**Fixed configuration.**

```json
{ "name": "Storage", "value": "@Microsoft.KeyVault(SecretUri=...staging...)", "slotSetting": true }
```

Also give each slot its **own managed identity** with RBAC scoped to its own storage account or container. Then even a misrouted setting can't write to production, because authorization fails.

**Regression check** — Swap staging and verify each slot writes to its original test container. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Azure App Service](https://learn.microsoft.com/en-us/azure/app-service/)

**Keywords:** `Azure Architecture, scenario, production, storage`

**Follow-ups:**

- What changes if both slots share a managed identity?
- How would you detect configuration drift between two environments?

# TOPIC --- AWS and Multi-Cloud

**topic_id:** `aws`\
**priority:** `Useful`\
**category:** `Interview`

## aws-001 --- Map common Azure services to AWS.

**question_id:** `aws-001`\
**topic_id:** `aws`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Map common Azure services to AWS.

**Answer**

Conceptually, App Service maps to managed application hosting, Functions
to Lambda, AKS to EKS, Blob Storage to S3, VNet to VPC, Azure SQL to
managed relational database offerings, Service Bus to AWS messaging
services such as SQS/SNS depending on semantics, Key Vault to Secrets
Manager/KMS-related capabilities, and Application Insights to CloudWatch
plus tracing capabilities. These are conceptual mappings rather than
exact replacements.

**More precise mapping:**

| Azure | AWS |
|---|---|
| App Service | Elastic Beanstalk / App Runner |
| Functions | Lambda |
| Container Apps / AKS | ECS on Fargate / EKS |
| Blob Storage | S3 |
| Azure SQL / PostgreSQL Flexible Server | RDS (SQL Server, PostgreSQL) / Aurora |
| Cosmos DB | DynamoDB (key-value or document) |
| Service Bus queues / topics | SQS / SNS (+ Amazon MQ for AMQP) |
| Event Grid / Event Hubs | EventBridge / Kinesis (or MSK for Kafka) |
| Key Vault | Secrets Manager + KMS |
| Entra ID / managed identity | IAM Identity Center / IAM roles |
| Front Door / Application Gateway | CloudFront / ALB |
| Monitor / Application Insights | CloudWatch / X-Ray |

Semantics differ in ways that matter. SNS+SQS fan-out isn't identical to Service Bus subscriptions with filters, and SQS has no sessions (FIFO queues use message group ids instead). Check delivery guarantees, size limits and ordering, not just the name.

**Real-world example**

A team moving a .NET order
service from Azure to AWS maps App Service to ECS or Elastic Beanstalk,
Service Bus topics to SNS plus SQS, Blob Storage to S3 and Managed
Identity to IAM roles. Service Bus sessions and scheduled messages have
no exact SQS equivalent and required redesign, which shows the mappings
are only approximate.

**Worked example.** Compare one queue workload across providers using ordering, retry and delivery requirements before selecting corresponding services.

**Official documentation**

- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html)

**Keywords:** `Azure to AWS mapping, App Service, Lambda, EKS, S3, VPC, SQS, SNS`

**Follow-ups:**

-   Which mappings are only approximate, and where do the semantics differ?
-   How does Entra ID map to AWS IAM Identity Center and IAM roles?
-   What would you check before porting a Service Bus workload to SQS and SNS?

## aws-002 --- What are the major challenges of multi-cloud?

**question_id:** `aws-002`\
**topic_id:** `aws`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are the major challenges of multi-cloud?

**Answer**

Different clouds have different identity, networking, managed-service,
observability and deployment models. Data movement and egress cost can
be significant. Operating the same workload across clouds also increases
skills and testing requirements. I would only adopt multi-cloud where
business, regulatory, resilience or strategic requirements justify the
complexity.

**Where the cost really shows up:**
- **Identity:** Entra ID and IAM model permissions differently, so you federate and keep two least-privilege policy sets in sync.
- **Networking:** private connectivity between clouds (VPN or interconnect), DNS, and duplicated firewall rules.
- **Data gravity and egress:** moving data out of a cloud is billed per GB. A chatty service in cloud A calling a database in cloud B is both slow (adds 10–50 ms) and expensive.
- **Managed-service lock-in:** to run on both, you either use the lowest common denominator (Kubernetes, PostgreSQL, Kafka) and give up managed features, or maintain two implementations.
- **Operations:** two sets of monitoring, alerts, IaC modules, security baselines and skills.

Valid reasons are regulatory or sovereignty requirements, an acquisition, a specific best-of-breed service, or a contractual need to survive a whole-provider outage. Multi-*region* in one cloud usually gives more resilience per dollar than multi-cloud.

**Real-world example**

Most companies that describe themselves
as multi-cloud actually run each workload on one cloud, for example
analytics on one provider and the application on another. Running the
same stateful system active-active across two clouds adds egress
charges, duplicate tooling and skills; it is usually justified only by
regulation, an acquisition or a strategic resilience requirement.

**Official documentation**

- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html)

**Keywords:** `multi-cloud, portability, vendor lock-in, identity, networking, operational complexity`

**Follow-ups:**

-   Which parts of a system are worth keeping portable, and which are not?
-   How do you handle identity across two clouds?
-   What is the difference between multi-cloud and a cloud exit strategy?

## aws-003 --- How do you choose where to run an ASP.NET Core API on AWS?

**question_id:** `aws-003`\
**topic_id:** `aws`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you choose where to run an ASP.NET Core API on AWS: Lambda, ECS on Fargate, EKS or Elastic Beanstalk?

**Answer**

Start from the workload shape, not the service list. **Lambda** (with
`Amazon.Lambda.AspNetCoreServer.Hosting` and `AddAWSLambdaHosting`) suits
spiky or low traffic and event handlers: you pay per request and scale
to zero, but you accept cold starts, a 15-minute limit and no
long-lived connections. **ECS on Fargate** runs your container
image without managing servers and fits steady APIs, background
workers and WebSockets; it is the usual default for a containerized
.NET service. **EKS** makes sense only when the organisation already
runs Kubernetes or needs its ecosystem (operators, service mesh, Helm),
because cluster operations are a real cost. **Elastic Beanstalk** is a
managed EC2 platform that is quick for lift-and-shift but gives less
control and is rarely chosen for new container workloads. Whatever you
pick, keep the app twelve-factor (config from environment or Secrets
Manager, logs to stdout, health endpoints) so moving between them later
is cheap.

**Real-world example**

A claims API with a steady 200 requests per second and SignalR
notifications runs on ECS Fargate behind an Application Load Balancer.
Its nightly document-ingestion job, triggered by S3 uploads, runs on
Lambda, because it is idle most of the day and scales per file.

**Official documentation**

- [Amazon ECS on AWS Fargate](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html)
- [Building Lambda functions with C#](https://docs.aws.amazon.com/lambda/latest/dg/lambda-csharp.html)

**Keywords:**
`AWS, ECS, Fargate, Lambda, EKS, Elastic Beanstalk, ASP.NET Core hosting`

**Follow-ups:**

-   What changes in your ASP.NET Core code when the same API runs on Lambda instead of Fargate?
-   How would you estimate the monthly cost of Lambda versus Fargate for a given request rate?
-   Which workloads would you never put on Lambda, and why?

## aws-004 --- How do IAM roles and policies work in AWS compared with Azure managed identities and RBAC?

**question_id:** `aws-004`\
**topic_id:** `aws`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do IAM roles and policies work in AWS compared with Azure managed identities and RBAC?

**Answer**

In AWS, IAM identities (users, groups, roles) get permissions from JSON policies that allow or deny actions on resources, with an explicit deny always winning and everything denied by default.

Workloads should not use long-lived access keys; they assume an IAM role and receive short-lived credentials, such as an EC2 instance profile, an ECS task role, an EKS IAM role for service accounts (IRSA or Pod Identity) or a Lambda execution role.

The closest Azure equivalents are managed identities plus Azure RBAC role assignments, with Entra ID as the identity provider. Differences: AWS policies attach to identities or resources (bucket and queue policies) and use conditions heavily, and cross-account access uses role assumption through STS.

Example: a .NET API on ECS reads one S3 bucket and one SQS queue using a task role scoped to exactly those ARNs, with no keys in configuration. Apply least privilege and review with IAM Access Analyzer.

**Official documentation**

- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html)

**Keywords:** `IAM, role, policy, STS, assume role, least privilege, IRSA, managed identity`

**Follow-ups:**

-   How does an explicit deny interact with allows?
-   How would you grant cross-account access?
-   Why avoid long-lived access keys?

## aws-005 --- Which AWS messaging and storage services map to Azure Service Bus, Storage Queues, Event Grid and Blob Storage?

**question_id:** `aws-005`\
**topic_id:** `aws`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Which AWS messaging and storage services map to Azure Service Bus, Storage Queues, Event Grid and Blob Storage?

**Answer**

SQS is the queue service (standard queues are at-least-once with best-effort ordering; FIFO queues give ordering and deduplication), closest to Service Bus queues or Storage Queues.

SNS is pub/sub fan-out, similar to Service Bus topics; the common SNS-to-SQS fan-out gives each consumer its own queue. EventBridge is the event bus with rule-based routing and SaaS integrations, comparable to Event Grid.

Kinesis Data Streams (and Amazon MSK for Kafka) compare to Event Hubs. S3 is object storage, equivalent to Blob Storage, with storage classes, lifecycle rules, versioning and pre-signed URLs similar to SAS tokens.

Example: an order service publishes `OrderPlaced` to SNS, which fans out to separate SQS queues for billing, inventory and email, each with its own dead-letter queue. Mapping the concepts is useful, but check semantic differences such as delivery guarantees, ordering and maximum message size.

**Official documentation**

- [Azure Service Bus](https://learn.microsoft.com/en-us/azure/service-bus-messaging/)
- [Azure Blob Storage](https://learn.microsoft.com/en-us/azure/storage/blobs/)
- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html)

**Keywords:** `SQS, SNS, EventBridge, Kinesis, S3, fan-out, dead-letter queue, pre-signed URL`

**Follow-ups:**

-   SQS standard versus FIFO?
-   What is the visibility timeout?
-   When would you choose Kinesis over SQS?

## aws-006 --- What are AWS Lambda cold starts, limits and best practices for .NET?

**question_id:** `aws-006`\
**topic_id:** `aws`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are AWS Lambda cold starts, limits and best practices for .NET?

**Answer**

A cold start is the extra latency when Lambda creates a new execution environment, downloads your code, starts the runtime and runs initialization before the first request. .NET cold starts are noticeable because of JIT and assembly loading.

Mitigations: Native AOT or ReadyToRun compilation, smaller packages, trimming, doing expensive setup in static initializers (reused across warm invocations), provisioned concurrency for latency-critical paths, and SnapStart where supported.

Key limits include a 15 minute maximum duration, memory from 128 MB to 10 GB (CPU scales with memory), a payload cap of 6 MB synchronous, and account-level concurrency limits. Because the environment can be frozen between calls, do not rely on background threads or in-memory state for correctness.

Example: an API Gateway to Lambda endpoint that shows 2 second first-call latency can be brought under 300 ms with Native AOT and more memory. Use Lambda for spiky or event-driven work; steady high traffic is often cheaper on containers.

**Official documentation**

- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html)

**Keywords:** `Lambda, cold start, provisioned concurrency, Native AOT, SnapStart, concurrency, timeout`

**Follow-ups:**

-   Why does more memory sometimes make Lambda cheaper?
-   How do you handle partial batch failure from SQS?
-   How do you reuse database connections safely?

## aws-007 --- How do RDS, Aurora and DynamoDB differ, and how does a VPC keep them private?

**question_id:** `aws-007`\
**topic_id:** `aws`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do RDS, Aurora and DynamoDB differ, and how does a VPC keep them private?

**Answer**

RDS runs managed relational engines (SQL Server, PostgreSQL, MySQL) with backups, patching, Multi-AZ failover and read replicas. Aurora is AWS's cloud-native MySQL/PostgreSQL-compatible engine with shared distributed storage, fast failover, more read replicas and optional serverless scaling.

DynamoDB is a serverless key-value and document store with single-digit-millisecond latency; you model data around access patterns, choose partition and sort keys carefully to avoid hot partitions, and use secondary indexes, but you give up ad hoc joins.

A VPC is your private network: databases belong in private subnets with no public IP, security groups (stateful, per resource) allow only the application tier, network ACLs add stateless subnet rules, and VPC endpoints let services reach S3 or DynamoDB without internet exposure.

Example: ECS tasks in private subnets connect to Aurora through a security group that allows port 5432 only from the task's security group.

**Official documentation**

- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/framework.html)

**Keywords:** `RDS, Aurora, DynamoDB, VPC, security group, private subnet, Multi-AZ, hot partition`

**Follow-ups:**

-   When is DynamoDB a poor choice?
-   Security group versus network ACL?
-   How does Multi-AZ differ from a read replica?


## aws-incident-01 --- A queue redelivers long-running exports

**question_id:** `aws-incident-01`\
**topic_id:** `aws`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A queue redelivers long-running exports. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
VisibilityTimeout=30
```

**Answer**

**Cause.** A 90-second export outlives message invisibility.

**Correction.** Renew visibility while progressing and deduplicate by export ID.

**What happens.** SQS hides a received message for `VisibilityTimeout` = 30 s. The export takes 90 s, so at 30 s the message becomes visible again and a second worker starts the *same* export. At 60 s a third may start. Each worker deletes the message when it finishes, but duplicate files or emails have already been produced. Repeated receives can eventually push the message to the dead-letter queue even though the work succeeded.

**Evidence to collect first:** the `ApproximateReceiveCount` attribute on the messages, the `ApproximateAgeOfOldestMessage` metric, and export duration percentiles compared with the visibility timeout.

**Fixed design.**

```csharp
// heartbeat while working
using var cts = new CancellationTokenSource();
var heartbeat = Task.Run(async () => {
    while (!cts.IsCancellationRequested) {
        await Task.Delay(TimeSpan.FromSeconds(20), cts.Token);
        await sqs.ChangeMessageVisibilityAsync(queueUrl, msg.ReceiptHandle, 60);
    }});
await RunExportAsync(exportId);       // idempotent: skips if exportId already completed
cts.Cancel(); await sqs.DeleteMessageAsync(queueUrl, msg.ReceiptHandle);
```

Combine the heartbeat with an idempotency record keyed by `exportId`, because SQS standard queues are at-least-once even with correct timeouts.

**Regression check** — Simulate a slow export and a worker crash. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)

**Keywords:** `AWS and Multi-Cloud, scenario, running, exports`

**Follow-ups:**

- What changes if the worker loses visibility renewal?
- How would you detect configuration drift between two environments?

# TOPIC --- Docker

**topic_id:** `docker`\
**priority:** `Strong`\
**category:** `Interview`

## docker-001 --- Explain a production Dockerfile for .NET.

**question_id:** `docker-001`\
**topic_id:** `docker`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain a production Dockerfile for .NET.

**Answer**

Use a multi-stage build: an SDK image compiles and publishes the
application, while a smaller ASP.NET runtime image runs it. This reduces
the final image size and attack surface. I also consider non-root
execution, controlled base-image versions, vulnerability scanning,
.dockerignore, health checks and externalized configuration.

**Example.**

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY *.sln Directory.Packages.props ./
COPY src/Api/Api.csproj src/Api/
RUN dotnet restore src/Api/Api.csproj                    # cached unless project files change
COPY . .
RUN dotnet publish src/Api/Api.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final         # or the chiseled/distroless variant
WORKDIR /app
COPY --from=build /app .
USER $APP_UID                                             # non-root (built into .NET 8+ images)
EXPOSE 8080
ENTRYPOINT ["dotnet", "Api.dll"]                          # exec form: receives SIGTERM
```

The final image is about 220 MB (SDK images are about 800 MB), or under 120 MB with chiseled images. Pin the tag, or better the digest, rebuild regularly to pick up patches, and scan in CI. Use `.dockerignore` to exclude `bin/`, `obj/`, `.git` and secrets.

**Real-world example**

A typical .NET API Dockerfile copies the csproj first and
restores in its own layer so CI caches packages, publishes with the SDK
image, and then copies the output into the aspnet runtime or chiseled
image and runs as a non-root user. The final image is a fraction of the
SDK image's size and has far fewer packages for a scanner to flag.

**Official documentation**

- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/)
- [Docker build best practices](https://docs.docker.com/build/building/best-practices/)

**Keywords:** `Dockerfile, multi-stage build, .NET SDK image, runtime image, non-root user, layer caching`

**Follow-ups:**

-   Why copy the project files and restore before copying the source?
-   How do chiseled or distroless images reduce risk?
-   How would you run the container as a non-root user?

## docker-002 --- Image versus container?

**question_id:** `docker-002`\
**topic_id:** `docker`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Image versus container?

**Answer**

An image is an immutable package containing application files and
dependencies. A container is a running instance of that image with
runtime state and a writable layer. Multiple containers can run from one
image. Persistent business data should normally live outside the
container in a durable storage system.

**Concretely:** an image is a stack of read-only layers (base OS, runtime, your published files) identified by a content digest (`sha256:…`). `docker run` adds a thin **writable layer** on top and starts a process with its own namespaces (PID, network, filesystem) and cgroup limits.

```bash
docker run -d --name a myapi:1.4      # two containers, one image
docker run -d --name b myapi:1.4
docker exec a sh -c 'echo hi > /tmp/x'   # only exists in a's writable layer
docker rm -f a                          # /tmp/x is gone
```

This is why containers must be treated as **disposable**. Logs go to stdout, uploads and data go to a volume, blob storage or a database, and configuration comes from environment variables. Deploy by image digest so "the same image" really means the same bytes everywhere.

**Real-world example**

In CI, one
image tagged with the commit SHA is promoted from test to staging to
production. If a container running it is killed, a new container starts
from the same image, so anything the app wrote inside it, such as
uploaded files or a SQLite database, is lost unless a volume or storage
account is used.

**Worked example.** Start two containers from one image. A file written into one container’s writable layer will not appear in the other.

**Official documentation**

- [What is a container?](https://docs.docker.com/learn/content/what-is-a-container/)

**Keywords:** `Docker image, container, layers, writable layer, volumes, immutability`

**Follow-ups:**

-   Why should data not live in the container's writable layer?
-   How do image tags differ from image digests?
-   What happens to a running container when its image tag is updated?

## docker-003 --- Container works locally but fails in production. How do you troubleshoot?

**question_id:** `docker-003`\
**topic_id:** `docker`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Container works locally but fails in production. How do you
troubleshoot?

**Answer**

Compare the exact production image and environment. Inspect
configuration, ports, DNS, network access, mounted volumes, permissions,
health checks, CPU/memory limits, runtime versions and external
dependencies. Check container and application logs. Reproduce the
production image locally where possible. Do not debug a different image
and assume the findings apply.

**Concrete checks:**
- **Same image?** Compare the digest running in production (`docker inspect --format '{{.Image}}'` or the Pod `imageID`) with the one you tested.
- **Config:** `docker inspect` or `kubectl describe` for environment variables. Look for a missing connection string, `ASPNETCORE_ENVIRONMENT`, or `ASPNETCORE_URLS`/`ASPNETCORE_HTTP_PORTS` (.NET 8+ listens on **8080** by default, not 80).
- **Permissions:** .NET 8+ images run as non-root. Writing to `/app` or binding port 80 fails, while it worked locally as root.
- **Resources:** an exit code of 137 means it was OOMKilled. Check `kubectl describe pod`, and memory and CPU limits.
- **Network and DNS:** `kubectl exec -- curl -v http://orders-db:5432`, network policies, private endpoints, and firewall rules.
- **Architecture:** an arm64 image built on an M-series Mac but run on amd64 nodes fails with `exec format error`.
- **Logs:** `kubectl logs <pod> --previous` for the crashed instance.

Reproduce with `docker run --read-only --user 1000 -m 512m -e ...prod-like env... <same digest>`.

**Real-world example**

An API worked on a
developer machine but crashed in the cluster because an environment
variable for the connection string was missing and the non-root
container user could not write to the log folder. Running the exact
production image locally with the production environment file reproduced
it in minutes. Another common culprit is a container memory limit
causing OOMKilled while the laptop had plenty of RAM.

**Worked example.** Run the same digest with production-like environment variables and permissions. This isolates packaging from runtime configuration.

**Official documentation**

- [docker container logs](https://docs.docker.com/reference/cli/docker/container/logs/)

**Keywords:**
`container troubleshooting, environment differences, configuration, DNS, file permissions, resource limits`

**Follow-ups:**

-   How do you get a shell or logs from a container that exits immediately?
-   What environment differences most often break containers in production?
-   How would you check memory limits from inside the container?

## docker-004 --- How do multi-stage builds, layer caching and .dockerignore speed up and shrink .NET images?

**question_id:** `docker-004`\
**topic_id:** `docker`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do multi-stage builds, layer caching and .dockerignore speed up and shrink .NET images?

**Answer**

A multi-stage Dockerfile builds in a heavy SDK image and copies only the published output into a small ASP.NET runtime image, so compilers and source code never ship. Each instruction creates a cached layer, and a layer is rebuilt only if it or any earlier layer changed.

Copy the `.csproj` files and run `dotnet restore` first, then copy the source and publish, so NuGet restore stays cached until dependencies change. A `.dockerignore` excluding `bin`, `obj`, `.git` and `node_modules` shrinks the build context and stops stale artifacts from busting the cache.

Example: this typically cuts an image from over 700 MB to roughly 100-200 MB and a no-change rebuild from minutes to seconds. In CI, use BuildKit cache mounts or a registry cache so clean agents also benefit.

**Official documentation**

- [Multi-stage builds](https://docs.docker.com/build/building/multi-stage/)

**Keywords:** `multi-stage, layer cache, dockerignore, restore, sdk image, runtime image, BuildKit`

**Follow-ups:**

-   Why copy csproj files before the source?
-   How do you pass a NuGet feed credential without leaking it into a layer?
-   What is the difference between ENTRYPOINT and CMD?

## docker-005 --- How do Docker volumes, networks and Compose work together for a local .NET stack?

**question_id:** `docker-005`\
**topic_id:** `docker`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do Docker volumes, networks and Compose work together for a local .NET stack?

**Answer**

Containers have an ephemeral writable layer, so data that must survive restarts goes in a named volume (managed by Docker) or a bind mount (a host path, handy for source during development).

Containers on the same user-defined network resolve each other by service name through Docker's built-in DNS, so the API connects to `Host=db` rather than an IP, and only ports you publish with `ports:` are reachable from the host.

Docker Compose declares the whole stack (API, SQL Server or PostgreSQL, Redis, a message broker) in one YAML file with environment variables, health checks and `depends_on` with `condition: service_healthy` so the API waits for the database to be ready, not merely started.

Example: a SQL Server data volume lets you recreate the container without losing the dev database. Compose is for local and small deployments; production orchestration uses Kubernetes or a managed service.

**Official documentation**

- [Docker Compose](https://docs.docker.com/compose/)

**Keywords:** `volume, bind mount, network, compose, depends_on, healthcheck, service name, DNS`

**Follow-ups:**

-   Why is depends_on not enough on its own?
-   How do you persist SQL Server data in Docker?
-   Which ports should not be published?

## docker-006 --- How do you harden a container image and runtime for security?

**question_id:** `docker-006`\
**topic_id:** `docker`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you harden a container image and runtime for security?

**Answer**

Start with a minimal base: the official `aspnet` runtime image, a Chiseled (distroless-style) Ubuntu image or Alpine, which reduce the attack surface and vulnerability count. Run as a non-root user (Microsoft images provide a built-in `app` user; set `USER app` and listen on port 8080, not 80).

Pin base images by version or digest, scan images in CI (Trivy, Defender for Cloud, Grype) and fail the build on critical findings, and rebuild regularly to pick up patches. Keep secrets out of image layers and build args; inject them at runtime from Key Vault, Kubernetes secrets or environment.

At runtime drop capabilities, use a read-only root filesystem with a writable temp volume, and set resource limits. Sign images and verify them at admission. Example: a compromised app running as root in a writable container can install tools and persist, while a non-root read-only container makes that much harder.

**Official documentation**

- [Docker Engine security](https://docs.docker.com/engine/security/)

**Keywords:** `non-root, chiseled, distroless, image scanning, Trivy, read-only filesystem, secrets, digest`

**Follow-ups:**

-   Why should a container not run as root?
-   What does a read-only root filesystem break in .NET?
-   How do you sign and verify images?

## docker-007 --- How should a .NET container handle health checks and graceful shutdown?

**question_id:** `docker-007`\
**topic_id:** `docker`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How should a .NET container handle health checks and graceful shutdown?

**Answer**

Expose separate endpoints: a liveness check that only proves the process is not stuck, and a readiness check that verifies critical dependencies, using ASP.NET Core `MapHealthChecks` with tags.

Orchestrators stop a container by sending SIGTERM and, after a grace period, SIGKILL. The generic host handles SIGTERM, stops accepting new requests, waits for in-flight requests and `BackgroundService.StopAsync`, and then exits; make sure `HostOptions.ShutdownTimeout` fits inside the orchestrator's grace period.

Use the exec form of ENTRYPOINT (`["dotnet","App.dll"]`) so the .NET process is PID 1 and receives the signal; the shell form wraps it in `sh`, which does not forward signals. Example: on a rolling deploy, a request that takes 20 seconds is cut off when the default 30 second grace period is exceeded, producing 502 errors.

Also fail readiness first so the load balancer drains traffic before shutdown.

**Official documentation**

- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/)

**Keywords:** `SIGTERM, graceful shutdown, health checks, readiness, liveness, PID 1, ShutdownTimeout, exec form`

**Follow-ups:**

-   What does preStop sleep solve in Kubernetes?
-   How do you stop a BackgroundService cleanly?
-   What happens to messages being processed during shutdown?


## docker-incident-01 --- A container cannot receive graceful termination

**question_id:** `docker-incident-01`\
**topic_id:** `docker`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A container cannot receive graceful termination. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
ENTRYPOINT dotnet Api.dll
```

**Answer**

**Cause.** A shell wrapper can intercept termination intended for the application.

**Correction.** Use exec form to make the process receive container signals directly.

**What happens.** Shell-form `ENTRYPOINT dotnet Api.dll` actually runs `/bin/sh -c "dotnet Api.dll"`. `sh` becomes PID 1, and `dotnet` is its child. `docker stop` (and Kubernetes) send SIGTERM to PID 1, but `sh` doesn't forward it. The app never starts graceful shutdown. In-flight requests aren't drained and `IHostApplicationLifetime.ApplicationStopping` never fires. After the grace period (10 s in Docker, 30 s in Kubernetes) the container is SIGKILLed.

**Evidence to collect first:** `docker exec <c> ps -o pid,comm` shows `sh` as PID 1. `docker stop` takes the full timeout, and the shutdown log lines are missing.

**Fixed Dockerfile.**

```dockerfile
ENTRYPOINT ["dotnet", "Api.dll"]     # exec form: dotnet is PID 1 and receives SIGTERM
```

If a wrapper script is needed, end it with `exec dotnet Api.dll`, or run with `--init` (tini). Set `HostOptions.ShutdownTimeout` below the orchestrator's grace period.

**Regression check** — Stop the container and verify the shutdown hook. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Dockerfile reference](https://docs.docker.com/reference/dockerfile/)

**Keywords:** `Docker, scenario, graceful, termination`

**Follow-ups:**

- What changes if the app starts through a wrapper script?
- How would you detect configuration drift between two environments?

# TOPIC --- Kubernetes and AKS

**topic_id:** `kubernetes`\
**priority:** `Strong`\
**category:** `Interview`

## kubernetes-001 --- Explain Pod, Deployment and Service.

**question_id:** `kubernetes-001`\
**topic_id:** `kubernetes`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain Pod, Deployment and Service.

**Answer**

- **Pod:** the smallest schedulable unit, made of one or more containers that share a network namespace (one IP, `localhost` between them) and volumes. Pods are *disposable*. They get a new IP and name when rescheduled, so nothing should depend on a specific Pod. Sidecars such as a log shipper or service-mesh proxy share the Pod with the app container.
- **Deployment:** declares the *desired state* for stateless Pods: the image, replica count, resources and probes. Its controller creates a **ReplicaSet** per version and reconciles reality to the spec. Kill a Pod and it's replaced. Change the image and it performs a **rolling update** governed by `maxSurge` and `maxUnavailable`, gated by readiness probes. `kubectl rollout undo` returns to the previous ReplicaSet.
- **Service:** a stable virtual IP and DNS name, such as `orders.prod.svc.cluster.local`, that load-balances to Pods matched by a **label selector**. Only *ready* Pods are listed in its EndpointSlices. The types are `ClusterIP` (internal, the default), `NodePort`, `LoadBalancer` (a cloud load balancer) and headless (DNS returns the Pod IPs, used by StatefulSets).

```yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: orders }
spec:
  replicas: 3
  selector: { matchLabels: { app: orders } }
  template:
    metadata: { labels: { app: orders } }
    spec:
      containers:
      - name: api
        image: myacr.azurecr.io/orders:1.4.2
        ports: [{ containerPort: 8080 }]
        readinessProbe: { httpGet: { path: /health/ready, port: 8080 } }
---
apiVersion: v1
kind: Service
metadata: { name: orders }
spec:
  selector: { app: orders }          # must match the Pod labels
  ports: [{ port: 80, targetPort: 8080 }]
```

**Request path:** Ingress or Gateway (HTTP routing, TLS), then the Service (stable name and load balancing), then ready Pods managed by the Deployment.

**Classic failure:** the Service selector doesn't match the Pod labels, or the readiness probe never passes. The Service then has **no endpoints**, and the ingress returns 503 while the Pods look "Running". Check with `kubectl get endpointslices -l kubernetes.io/service-name=orders`.

**Real-world example**

A payments API runs as a
Deployment of three Pods; an Ingress routes the public hostname to a
ClusterIP Service that load-balances across those Pods. During a rolling
update Kubernetes starts new Pods and removes old ones, yet clients
never see Pod IPs, only the stable Service.

**Example walkthrough.** Compare desired replicas with ready replicas. Scheduling, image pulls and startup checks all occur between those counts.

**Official documentation**

- [Kubernetes concepts](https://kubernetes.io/docs/concepts/)

**Keywords:** `Pod, Deployment, ReplicaSet, Service, ClusterIP, labels, selectors`

**Follow-ups:**

-   Why do you rarely create Pods directly?
-   How does a Service find its Pods?
-   What happens during a rolling update of a Deployment?

## kubernetes-002 --- Readiness versus liveness probe?

**question_id:** `kubernetes-002`\
**topic_id:** `kubernetes`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Readiness versus liveness probe?

**Answer**

| Probe | Question it answers | On failure | Should check |
|---|---|---|---|
| **Startup** | Has the app finished booting? | Keeps liveness and readiness paused. Restarts after `failureThreshold × periodSeconds` | Slow init: migrations check, cache warm-up |
| **Readiness** | Can this Pod take traffic *right now*? | Pod removed from Service endpoints. **No restart** | Things this Pod needs to serve requests well: warmed cache, not overloaded, draining on shutdown |
| **Liveness** | Is the process stuck beyond self-recovery? | Container is **killed and restarted** | Only the process itself: event loop or thread-pool deadlock. **Never external dependencies** |

**The classic outage:** a liveness probe that checks SQL. The database blips, every Pod fails liveness, Kubernetes restarts them all at once, they all reconnect together on cold start, and a 30-second database hiccup becomes a 10-minute full outage. Dependencies belong in readiness at most, and often not even there. If *every* Pod goes unready because a shared dependency is down, you've removed all endpoints and turned a degraded response into a hard 503.

**ASP.NET Core setup:**

```csharp
builder.Services.AddHealthChecks()
    .AddCheck("self", () => HealthCheckResult.Healthy(), tags: ["live"])
    .AddCheck<CacheWarmCheck>("cache", tags: ["ready"]);

app.MapHealthChecks("/health/live",  new() { Predicate = r => r.Tags.Contains("live") });
app.MapHealthChecks("/health/ready", new() { Predicate = r => r.Tags.Contains("ready") });
```

**Tuning:** give liveness generous `failureThreshold` and `timeoutSeconds` values so GC pauses or CPU throttling don't trigger restarts. Use a startup probe instead of a huge `initialDelaySeconds`. On shutdown, fail readiness first, or rely on endpoint removal plus a short `preStop` sleep, so the load balancer stops sending traffic before Kestrel stops accepting it.

**Real-world example**

A team's liveness
probe called an endpoint that checked SQL; during a short database
outage every Pod failed liveness and restarted in a loop, turning a
brief blip into a full outage. After the fix, liveness only checked that
the process was responsive and readiness checked dependencies, so Pods
were removed from traffic rather than killed.

**Official documentation**

- [Kubernetes concepts](https://kubernetes.io/docs/concepts/)

**Keywords:** `readiness probe, liveness probe, startup probe, Kubernetes health checks, restarts`

**Follow-ups:**

-   Why should a liveness probe not check downstream dependencies?
-   When do you need a startup probe?
-   What happens to traffic when every pod fails readiness at once?

## kubernetes-003 --- How would you deploy a .NET API safely to AKS?

**question_id:** `kubernetes-003`\
**topic_id:** `kubernetes`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you deploy a .NET API safely to AKS?

**Answer**

Build and scan an immutable container image, push it to ACR, and deploy
through CI/CD with resource requests/limits, probes, configuration,
secrets, Service and Ingress. Use rolling or controlled canary
deployment and maintain rollback capability. Add logs, metrics, traces,
RBAC and image scanning. Verify database migrations are backward
compatible because old and new Pods can coexist during rollout.

**A concrete checklist:**
1. **Image:** build once in CI, scan with Trivy or Defender, push to ACR, and deploy by **digest**. Attach ACR to AKS (`az aks update --attach-acr`) so no pull secret is needed.
2. **Manifest:** `resources.requests` and `limits`, readiness, liveness and startup probes, `securityContext` (`runAsNonRoot`, `readOnlyRootFilesystem`), a PodDisruptionBudget, and topology spread across zones.
3. **Secrets:** Key Vault through the CSI Secrets Store driver and **Workload Identity**, not secrets in Git.
4. **Rollout:** `maxUnavailable: 0` and `maxSurge: 25%` for a rolling update, or Argo Rollouts or Flagger for a metric-gated canary. Keep `revisionHistoryLimit` so `kubectl rollout undo` works.
5. **Database:** run the migration as a Kubernetes Job *before* the rollout. It must be expand-only so old Pods keep working.
6. **Traffic:** an ingress controller or Application Gateway for Containers with TLS. A HorizontalPodAutoscaler on CPU or requests per second.
7. **Verify:** smoke tests after deploy, then watch error rate and p95 against the SLO, with automatic rollback if it degrades.

**Real-world example**

A bank deployed a new API version to AKS with
maxUnavailable set to zero, readiness probes and a small canary share of
traffic. The release added a column using expand and contract: first a
nullable column, then the new code, then a backfill and a constraint
later, so old Pods kept working during the rollout and a rollback stayed
safe.

**Official documentation**

- [Kubernetes concepts](https://kubernetes.io/docs/concepts/)

**Keywords:** `AKS deployment, readiness probes, rolling update, Helm, ACR, workload identity, PodDisruptionBudget`

**Follow-ups:**

-   How do readiness probes protect users during a rollout?
-   How would you roll back a bad release quickly?
-   How do you give pods access to Azure resources without secrets?

## kubernetes-004 --- Explain resource requests and limits, OOMKilled and CPU throttling for a .NET container.

**question_id:** `kubernetes-004`\
**topic_id:** `kubernetes`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain resource requests and limits, OOMKilled and CPU throttling for a
.NET container.

**Answer**

Requests are what the scheduler reserves; limits are the ceiling.
Exceeding the memory limit gets the container OOMKilled, while exceeding
a CPU limit only throttles it, which shows up as latency. The .NET
runtime reads container limits to size the GC heap and thread pool, so a
very low CPU limit can cause slow thread-pool growth and a tight memory
limit can cause frequent GCs.

**Real-world example**

an API with a 256 MB
limit was repeatedly OOMKilled during peak because the working set
reached 300 MB; the team profiled memory, raised the limit to 512 MB,
set the request near typical use and replaced a 200m CPU limit that was
causing p99 spikes with a larger request and no CPU limit.

**Official documentation**

- [Kubernetes concepts](https://kubernetes.io/docs/concepts/)

**Keywords:**
`resource requests, limits, OOMKilled, CPU throttling, GC heap limit, container-aware .NET`

**Follow-ups:**

-   How does .NET size its GC heap inside a container?
-   Why can a CPU limit increase latency even at low average usage?
-   How would you choose requests and limits for a new service?

## kubernetes-005 --- A Pod is in CrashLoopBackOff or ImagePullBackOff. How do you troubleshoot it?

**question_id:** `kubernetes-005`\
**topic_id:** `kubernetes`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

A Pod is in CrashLoopBackOff or ImagePullBackOff. How do you
troubleshoot it?

**Answer**

For CrashLoopBackOff, run kubectl describe pod to see events and exit
codes, kubectl logs with the previous flag to read the crashed
container's output, and check configuration, secrets, probes, resource
limits and startup dependencies. For ImagePullBackOff, check the image
name and tag, registry credentials or the AKS-to-ACR attachment, and
network access.

**Real-world example**

a release crashed on startup with
exit code 139 and no logs; kubectl describe showed an OOMKilled event,
and another team's ImagePullBackOff was a pipeline pushing tag 1.4.2
while the manifest referenced 1.4.20, which no registry search would
have found without comparing the exact tag.

**Official documentation**

- [Kubernetes concepts](https://kubernetes.io/docs/concepts/)

**Keywords:**
`CrashLoopBackOff, ImagePullBackOff, kubectl describe, kubectl logs --previous, events, probes`

**Follow-ups:**

-   What does kubectl logs --previous show and why is it useful here?
-   How can a failing liveness probe cause CrashLoopBackOff?
-   How do you debug a pull secret or registry permission problem?


## kubernetes-incident-01 --- A database outage restarts healthy pods

**question_id:** `kubernetes-incident-01`\
**topic_id:** `kubernetes`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A database outage restarts healthy pods. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
livenessProbe: {httpGet: {path: /ready, port: 8080}}
```

**Answer**

**Cause.** Dependency availability is being used to decide process liveness.

**Correction.** Separate readiness from local liveness checks.

**What happens.** The liveness probe points at `/ready`, which checks the database. When the database has an outage, `/ready` fails on every Pod, so the kubelet **kills and restarts** all of them. The restarted Pods fail the probe again, which gives CrashLoopBackOff with growing back-off delays. When the database recovers, every Pod is cold-starting at once and the reconnect storm overloads it. A dependency outage has become a full application outage that outlasts it.

**Evidence to collect first:** `kubectl describe pod` events showing "Liveness probe failed" and restart counts rising across *all* replicas at the same time as the database incident.

**Fixed probes.**

```yaml
livenessProbe:  { httpGet: { path: /health/live,  port: 8080 }, periodSeconds: 10, failureThreshold: 6 }   # process only
readinessProbe: { httpGet: { path: /health/ready, port: 8080 }, periodSeconds: 5 }                         # may include deps
```

Liveness should answer only "is this process wedged?". During a database outage, Pods should stay up, report errors or a degraded response, and recover instantly when the database returns.

**Regression check** — Disconnect the database and check readiness fails without restart storms. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Kubernetes concepts](https://kubernetes.io/docs/concepts/)

**Keywords:** `Kubernetes and AKS, scenario, healthy, pods`

**Follow-ups:**

- What changes if startup takes longer than the probe deadline?
- How would you detect configuration drift between two environments?

# TOPIC --- CI/CD and DevOps

**topic_id:** `devops`\
**priority:** `Core`\
**category:** `Interview`

## devops-001 --- Describe a production CI/CD pipeline.

**question_id:** `devops-001`\
**topic_id:** `devops`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Describe a production CI/CD pipeline.

**Answer**

A mature pipeline is commit -\> pull request/review -\> build -\> unit
tests -\> static/security checks -\> package -\> Docker build -\> image
scan -\> registry -\> deployment -\> integration tests -\> staging -\>
production -\> monitoring/rollback. The same immutable artifact should
be promoted rather than rebuilding different code for production.

**What "mature" means in concrete gates:**
- **PR:** build, unit tests, linting and analyzers, SAST (CodeQL), dependency scan, secret scan, and an ephemeral preview environment where affordable. Branch protection requires a review and green checks.
- **Main:** build **once**, then produce a versioned artifact or container (tagged with the commit SHA and pushed by digest), an SBOM and a signature (cosign or Notation).
- **Deploy to dev and test automatically.** Run integration and contract tests and database migration dry runs.
- **Staging:** the same artifact, production-like config, smoke and performance tests.
- **Production:** manual approval or automated policy, a canary or blue/green rollout, health and SLO checks, automatic rollback, and a release annotation on dashboards.

Track the **DORA metrics**: deployment frequency, lead time for changes, change failure rate, and time to restore. A good pipeline improves all four together.

**Real-world example**

In Azure DevOps, a pull request triggers build,
xUnit tests and a SonarQube quality gate; a merge to main builds a
Docker image tagged with the commit, scans it with Trivy, pushes it to
ACR and deploys to staging, runs smoke tests and then waits for approval
before production. Because the same image is promoted, what was tested
in staging is what runs in production.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `CI/CD pipeline, build once, quality gates, artifact promotion, environments, approvals`

**Follow-ups:**

-   Why build the artifact once and promote it through environments?
-   Which checks should block a merge and which should only report?
-   How do you deploy database changes in the same pipeline?

## devops-002 --- Blue/green versus canary?

**question_id:** `devops-002`\
**topic_id:** `devops`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Blue/green versus canary?

**Answer**

**Blue/green:** run two complete production environments. *Blue* serves traffic. You deploy to *green*, test it in place, then switch **100% of traffic at once** at the load balancer, DNS, or an App Service slot swap. Rollback is switching back, which takes seconds while blue is still running.
- *Pros:* instant, simple rollback, and you test the exact production environment before the switch.
- *Cons:* double the infrastructure during the release, and *every* user moves at once, so a bug that only shows up under real traffic hits everyone.
- *Hard part:* the **database is shared**. Schema changes must be backward compatible (expand, then migrate, then contract) so blue can still run after green migrates. Sessions and in-flight messages also need care.

**Canary:** release the new version to a **small slice of traffic**, such as 1%, then 10%, 50% and 100%. At each step compare its error rate, latency and business metrics against the baseline, and **automatically roll back** if it degrades. You do this with Kubernetes plus Argo Rollouts or Flagger, a service mesh with weighted routing, or App Service traffic percentages.
- *Pros:* a small blast radius, and real production validation.
- *Cons:* two versions run side by side for a long time, so APIs, messages and the schema must be compatible both ways. You also need good, automated metrics, and low-traffic services may not produce enough signal.

**How to choose:**
- Use blue/green when you need a clean cutover and fast rollback and you can afford the duplicate environment, for example a monolith or a regulated release window.
- Use canary for high-traffic services with strong observability, where limiting the blast radius matters most.
- Both are often combined with **feature flags**. Deployment then ships the code dark, and the flag controls *release*, which separates deploy risk from feature risk.
- Neither saves you from a breaking database migration. Use expand/contract either way.

**Real-world example**

A retailer swaps App
Service slots for a Sunday release so rollback is another swap, while a
streaming service might expose a new recommendation algorithm to one
percent of users, watch error rates and widen gradually. Knight
Capital's loss of about USD 440 million in 45 minutes in 2012, after a
deployment reached only some servers, is the cautionary tale for risky,
non-gradual releases.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `blue/green deployment, canary release, rollback, traffic shifting, database compatibility`

**Follow-ups:**

-   How do database changes affect blue/green rollback?
-   Which metrics decide whether a canary proceeds?
-   How do you run a canary when traffic is too low for meaningful statistics?

## devops-003 --- What is Infrastructure as Code?

**question_id:** `devops-003`\
**topic_id:** `devops`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is Infrastructure as Code?

**Answer**

IaC describes infrastructure declaratively in version-controlled files
using tools such as Bicep or Terraform. It provides repeatability,
reviewability, automation and reduced configuration drift. It also
introduces state and lifecycle concerns, so infrastructure changes
should be reviewed and promoted through controlled pipelines.

**Example (Bicep).**

```bicep
param location string = resourceGroup().location
resource plan 'Microsoft.Web/serverfarms@2023-12-01' = { name: 'orders-plan', location: location, sku: { name: 'P1v3' } }
resource app 'Microsoft.Web/sites@2023-12-01' = {
  name: 'orders-api'
  location: location
  identity: { type: 'SystemAssigned' }
  properties: { serverFarmId: plan.id, httpsOnly: true }
}
```

The workflow is: the PR runs `az deployment group what-if` (or `terraform plan`) and posts the diff for review. Merging applies it through the pipeline's identity. Nobody changes production in the portal. If an emergency change happens, it's back-ported into code immediately, and a scheduled drift check catches anything missed. The same templates with different parameter files create identical dev, test and production environments.

**Real-world example**

With Bicep or Terraform in Git, a team can rebuild a complete
test environment (VNet, App Service, SQL, Key Vault) from a pipeline and
see exactly what a pull request will change. Without IaC, a portal quick
fix to a production network rule typically creates drift that surfaces
as an outage during the next disaster-recovery drill.

**Worked example.** Apply the same declared infrastructure twice. Inspect the second plan for unexpected replacements.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `Infrastructure as Code, Bicep, Terraform, drift detection, state, idempotent deployments`

**Follow-ups:**

-   How do you handle drift caused by manual portal changes?
-   How do you manage Terraform state safely for a team?
-   How would you review an infrastructure change before it is applied?

## devops-004 --- What is trunk-based development, and how do feature flags enable continuous delivery?

**question_id:** `devops-004`\
**topic_id:** `devops`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is trunk-based development, and how do feature flags enable
continuous delivery?

**Answer**

Trunk-based development keeps short-lived branches (hours to a couple of
days) merged to main frequently, which avoids long-lived branch merge
pain and keeps CI meaningful. Unfinished features are hidden behind
feature flags so code can be deployed without being released, and flags
enable gradual rollout and instant disable. Flags need an owner and
removal date so they do not become permanent complexity.

**Real-world example**

a team on GitFlow spent two days per release merging branches;
moving to trunk-based with LaunchDarkly or Azure App Configuration flags
let them ship daily, enable a new checkout for 5 percent of users and
turn it off in seconds when error rates rose.

**Worked example.** Merge an unfinished path behind a disabled flag. Existing behavior must still pass the main branch tests.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:**
`trunk-based development, feature flags, short-lived branches, continuous delivery, dark launches`

**Follow-ups:**

-   How do you stop feature flags from becoming permanent technical debt?
-   How do you test code behind a flag that is off?
-   When is a long-lived release branch still justified?

## devops-005 --- How do you secure the software supply chain and CI/CD pipeline?

**question_id:** `devops-005`\
**topic_id:** `devops`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you secure the software supply chain and CI/CD pipeline?

**Answer**

Pin and audit dependencies (NuGet audit, Dependabot, SCA tools),
generate an SBOM, scan source (SAST), dependencies and container images,
sign artifacts, use short-lived credentials such as OIDC federation
instead of stored secrets, restrict who can change pipelines and protect
main with reviews. Real-world examples: the 2020 SolarWinds attack
inserted malicious code through the build process, and the 2021
Log4Shell vulnerability showed how a transitive dependency can expose
thousands of applications; a team that kept an SBOM could list affected
services within hours, while others searched repositories manually for
days.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:**
`software supply chain, SCA, SBOM, signed artifacts, pinned dependencies, least-privilege pipelines`

**Follow-ups:**

-   How would you respond to a newly published CVE in a transitive dependency?
-   Why should pipeline credentials be short-lived?
-   What does an SBOM give you during an incident?

## devops-006 --- How does Terraform manage state, and how do you avoid drift and state corruption?

**question_id:** `devops-006`\
**topic_id:** `devops`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How does Terraform manage state, and how do you avoid drift and state corruption?

**Answer**

Terraform compares the desired configuration with a state file that records the real resources it created, then plans and applies the difference. State often contains secrets, so store it remotely and encrypted (Azure Storage, S3 with DynamoDB locking or Terraform Cloud), enable state locking so two applies cannot run at once, and restrict access.

Drift occurs when resources are changed outside Terraform (a portal click); detect it with scheduled `terraform plan` runs, decide whether to import the change or revert it, and block manual changes with policy and least-privilege access.

Split state by environment and ownership (network, platform, application) to limit blast radius and speed up plans. Run `plan` in pull requests and `apply` only from the pipeline after approval.

Example: a developer manually widening an NSG rule is caught by the nightly plan, which shows a diff that is reviewed and reverted.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `Terraform, state, remote state, locking, drift, plan, apply, import, modules`

**Follow-ups:**

-   How do you refactor resources without destroying them?
-   What belongs in a module?
-   How do you manage provider and module versions?

## devops-007 --- How do Bicep, ARM templates and Terraform compare for Azure infrastructure?

**question_id:** `devops-007`\
**topic_id:** `devops`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do Bicep, ARM templates and Terraform compare for Azure infrastructure?

**Answer**

ARM templates are Azure's native JSON deployment format; Bicep is a cleaner domain-specific language that compiles to ARM, with modules, type checking and no separate state file because Azure Resource Manager tracks deployments.

Terraform is cloud-agnostic HCL with a plan/apply workflow and its own state, with a large provider ecosystem covering Azure, AWS, Kubernetes, Cloudflare and SaaS. Choose Bicep for an Azure-only estate that wants first-day support for new resource types and no state management; choose Terraform for multi-cloud, a wider ecosystem or when the team already knows it.

Either way, keep infrastructure in source control, review changes in pull requests, deploy through a pipeline with what-if or plan output, and parameterize per environment. Example: a team standardizes on Bicep modules for App Service, SQL and Key Vault and deploys them with `az deployment group what-if` before approval.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `Bicep, ARM, Terraform, IaC, what-if, modules, state, multi-cloud`

**Follow-ups:**

-   How do you manage secrets in IaC?
-   How do you test infrastructure code?
-   What is idempotency in IaC?

## devops-008 --- What are Helm charts and GitOps, and how do Argo CD or Flux change deployments?

**question_id:** `devops-008`\
**topic_id:** `devops`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are Helm charts and GitOps, and how do Argo CD or Flux change deployments?

**Answer**

Helm packages Kubernetes manifests as a chart with templates and a `values.yaml`, so one chart can be deployed to dev, test and production with different values, versioned, rolled back and shared.

GitOps takes the idea further: Git is the single source of truth for the desired cluster state, and an in-cluster controller (Argo CD or Flux) continuously reconciles the cluster to match it.

Deployments become pull requests that change the manifest or image tag, giving review, audit history, easy rollback by reverting a commit, and drift correction if someone edits the cluster by hand.

The CI pipeline builds and pushes the image and updates the tag in the config repo; it no longer needs cluster credentials, which improves security. Example: promoting a release from staging to production is a merged pull request on the environment folder, and Argo CD shows the sync status and diff.

Keep secrets out of Git with sealed secrets or an external secrets operator.

**Official documentation**

- [Helm](https://helm.sh/docs/)
- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `Helm, GitOps, Argo CD, Flux, reconciliation, values.yaml, rollback, drift`

**Follow-ups:**

-   Push versus pull deployment?
-   How do you handle secrets in GitOps?
-   Helm versus Kustomize?


## devops-incident-01 --- A rollback deploys the same broken image

**question_id:** `devops-incident-01`\
**topic_id:** `devops`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A rollback deploys the same broken image. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
docker pull registry/api:latest
```

**Answer**

**Cause.** A mutable tag no longer identifies the previously approved artifact.

**Correction.** Record the content digest in the release manifest and redeploy that digest.

**What happens.** Release 1.4 was deployed as `api:latest`. Release 1.5 was pushed as `latest` too and turned out to be broken. "Rollback" redeploys `api:latest`, which now **is** 1.5. The broken release comes straight back, while nodes that cached the old image may run a mix of versions.

**Evidence to collect first:** the image digest running on each Pod (`kubectl get pods -o jsonpath='{..imageID}'`) compared with the digest recorded at the last good deploy, and the registry push history for the tag.

**Fixed practice.**

```yaml
image: myacr.azurecr.io/api@sha256:4f1c...e9   # deploy by digest (or an immutable tag like 1.4.0+git.a1b2c3)
```

The pipeline records the digest in the release manifest or GitOps repository. Rollback means "redeploy the previous manifest", which pins the exact bytes that were approved. Enable tag immutability in the registry, for example ACR's lock on `write-enabled=false`, and never deploy `latest` to production.

**Regression check** — Move latest and confirm rollback uses the original digest. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `CI/CD and DevOps, scenario, broken, image`

**Follow-ups:**

- What changes if the registry removes old digests?
- How would you detect configuration drift between two environments?

# TOPIC --- Authentication, OAuth2, OIDC and JWT

**topic_id:** `security`\
**priority:** `Core`\
**category:** `Interview`

## security-001 --- Authentication versus authorization?

**question_id:** `security-001`\
**topic_id:** `security`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Authentication versus authorization?

**Answer**

- **Authentication (AuthN)** establishes *who* the caller is: a user, a service or a device. The output is a validated identity, which in ASP.NET Core is a `ClaimsPrincipal` populated from a cookie, a JWT bearer token, a client certificate or Windows auth.
- **Authorization (AuthZ)** decides *what that identity may do* with *this* resource right now.

They fail differently. **401 Unauthorized** really means "unauthenticated": no or invalid credentials, so try logging in. **403 Forbidden** means "I know who you are, and you may not do this."

**In ASP.NET Core:**

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o => { o.Authority = "https://login.microsoftonline.com/<tenant>/v2.0"; o.Audience = "api://orders"; });

builder.Services.AddAuthorization(o =>
{
    o.AddPolicy("orders.write", p => p.RequireClaim("scp", "Orders.Write"));      // scope from the token
    o.AddPolicy("finance", p => p.RequireRole("Finance"));                       // coarse role
});

app.UseAuthentication();   // builds HttpContext.User
app.UseAuthorization();    // evaluates [Authorize] / RequireAuthorization policies
```

**Layers of authorization:** roles for coarse access, claims or scopes for capabilities, policies to combine them, and **resource-based checks** for "can *this* user edit *this* invoice?". For the last one, load the resource and call `IAuthorizationService.AuthorizeAsync(User, invoice, "EditInvoice")`. Most real breaches are missing resource checks (IDOR), not broken login.

**Key points to state:**
- A JWT carries claims, but having a valid token is *not* authorization. The API must still check scope or role and ownership.
- Derive identity from the validated token or cookie on the server, never from a `userId` in the request body.
- Authorization belongs on the server even when the UI hides a button.

**Real-world example**

A user signs in with Entra ID (authentication); a policy
requires the cases.approve scope and membership in the supervisors group
(authorization). An API that validated the token but never checked that
the case belonged to the caller's tenant had an authorization bug, which
falls under Broken Access Control, the top item in the OWASP Top 10
(2021).

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:** `authentication, authorization, identity, claims, 401, 403, ASP.NET Core`

**Follow-ups:**

-   Which status code means 'not authenticated' and which means 'not allowed'?
-   Where in the ASP.NET Core pipeline does each step happen?
-   Why should authorization decisions not rely only on what the client UI shows?

## security-002 --- OAuth2 versus OpenID Connect?

**question_id:** `security-002`\
**topic_id:** `security`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

OAuth2 versus OpenID Connect?

**Answer**

**OAuth 2.0 is delegated authorization.** It lets a client get an **access token** to call an API on behalf of a user, or as itself, without handling the user's password. It deliberately says nothing standard about *who* the user is.

**OpenID Connect (OIDC) is an identity layer on top of OAuth 2.0.** It adds the **ID token**, a signed JWT about the authentication event and the user (`sub`, `iss`, `aud`, `nonce`, `auth_time`). It also standardises the `openid` scope, the UserInfo endpoint and discovery at `/.well-known/openid-configuration` with JWKS signing keys. Use OIDC to *sign users in*. Use OAuth access tokens to *call APIs*.

**Which flow for which client:**
- **Web app with a back end, SPA or mobile app:** *Authorization Code + PKCE*. The user signs in at the identity provider, the app receives a one-time code and exchanges it, with a code verifier, for tokens. PKCE stops a stolen code from being redeemed.
- **Service-to-service with no user:** *Client Credentials*, using a secret, a certificate or, better, a managed identity or workload identity federation.
- **An API calling another API as the user:** *On-Behalf-Of* in Entra ID, or token exchange.
- **CLI or TV:** *Device Code*.
- **Avoid** the Implicit flow and the Resource Owner Password grant. Both are deprecated in OAuth 2.1 guidance.

**Common confusions interviewers probe:**
- Sending the ID token to your API as a bearer token is wrong. APIs accept **access tokens** whose `aud` is that API.
- "We use OAuth for login" usually means OIDC.
- The access token's format is up to the provider. The client should treat it as opaque. Only the API, the audience, validates it.

**Real-world example**

A React SPA signing in
employees through Entra ID uses Authorization Code with PKCE, receives
an ID token to display the user's name and an access token for the API,
while a nightly reporting service calling the same API uses Client
Credentials with a certificate and no user. Signing in with Google is
OpenID Connect, whereas letting a third-party app read your Drive files
is OAuth2 scopes.

**Worked example.** An API permission answers what a client may do. A sign-in flow also needs validated evidence of who signed in.

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:** `OAuth 2.0, OpenID Connect, ID token, access token, authorization code flow, PKCE`

**Follow-ups:**

-   Why is the implicit flow no longer recommended?
-   What does the nonce protect against in OpenID Connect?
-   Which flow would you use for a service-to-service call?

## security-003 --- Access token versus refresh token versus ID token?

**question_id:** `security-003`\
**topic_id:** `security`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Access token versus refresh token versus ID token?

**Answer**

| | Access token | ID token | Refresh token |
|---|---|---|---|
| Audience | The **API** (`aud = api://orders`) | The **client app** | The **authorization server** only |
| Purpose | Authorise calls to the API | Tell the client who signed in | Get new access tokens without user interaction |
| Typical lifetime | Short: 5–60 minutes | Short, used once at sign-in | Long: hours to days. Often sliding and rotated |
| Who validates it | The API (signature, `iss`, `aud`, `exp`, scopes) | The client (signature, `nonce`, `aud`) | The authorization server |
| Sent to the API? | Yes, as `Authorization: Bearer` | **No** | **Never** |

**Why the split exists:** access tokens are short-lived because bearer tokens can't be recalled. Whoever holds one can use it until `exp`. Refresh tokens let you keep sessions long without long-lived access tokens. They're powerful, so they get stronger protection:
- **Rotation:** each use returns a new refresh token, and reuse of an old one revokes the whole family, which detects theft.
- **Sender-constraining** with DPoP or mTLS.
- **Never storing them where JavaScript can read them.**

**Revocation in practice:** you usually can't revoke an issued JWT access token, so you keep it short and revoke the *refresh token*, or the user's sessions, at the identity provider. For immediate cut-off, such as a disabled account or a role change, the API needs an extra check: a security-stamp or session-version claim compared with the database, Continuous Access Evaluation in Entra ID, or token introspection for opaque tokens.

**Storage for browser apps:** prefer the **Backend-for-Frontend** pattern. The server holds the tokens and the browser gets an HttpOnly, Secure, SameSite cookie. Tokens in `localStorage` are readable by any XSS.

**Real-world example**

The SPA sends the access token whose audience is the Orders
API, and the API must reject an ID token meant for the client. A mobile
banking app stores its refresh token in the operating system's secure
store and rotates it; if a refresh token is stolen the attacker can keep
minting access tokens, which is why rotation and revocation matter.

**Worked example.** An expired access token can prompt renewal. The resource API should never need the user’s refresh credential.

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:** `access token, refresh token, ID token, OAuth 2.0, OpenID Connect, token lifetime`

**Follow-ups:**

-   Why should an API not accept ID tokens?
-   How does refresh token rotation detect theft?
-   How short would you make access tokens, and what does that cost?

## security-004 --- How do you design authorization in ASP.NET Core: roles, claims, policies and resource-based checks?

**question_id:** `security-004`\
**topic_id:** `security`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you design authorization in ASP.NET Core: roles, claims, policies
and resource-based checks?

**Answer**

Roles are coarse, claims carry attributes, and policies combine
requirements in code. Resource-based authorization
(IAuthorizationService with the loaded resource) decides on a specific
object, such as whether a user can edit this case. Keep permissions in a
central place, check authorization on the server for every request and
prefer deny by default.

**Example.**

```csharp
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())   // deny by default
    .AddPolicy("Claims.Approve", p => p.RequireClaim("permission", "claims:approve"))
    .AddPolicy("EditClaim", p => p.AddRequirements(new SameTenantOwnerOrAdjusterRequirement()));

public sealed class EditClaimHandler : AuthorizationHandler<SameTenantOwnerOrAdjusterRequirement, Claim>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext ctx, SameTenantOwnerOrAdjusterRequirement req, Claim claim)
    {
        if (claim.TenantId == ctx.User.TenantId() && (claim.OwnerId == ctx.User.UserId() || ctx.User.IsInRole("Adjuster")))
            ctx.Succeed(req);
        return Task.CompletedTask;
    }
}

// endpoint: load, then authorize the specific resource
var claim = await db.Claims.FindAsync(id);
if (!(await auth.AuthorizeAsync(User, claim, "EditClaim")).Succeeded) return Forbid();
```

Prefer **permissions** (`claims:approve`) mapped from roles on the server over hard-coding role names everywhere. When the role model changes, only the mapping changes.

**Real-world example**

a case-management app with
roles Admin and Caseworker discovered that a Caseworker could open any
case by changing the ID in the URL (an IDOR); adding a resource-based
handler that checked the caller's office and assignment closed it, and a
policy tied to a cases.approve scope controlled the approval endpoint.

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:**
`authorization, roles, claims, policies, resource-based authorization, IAuthorizationHandler`

**Follow-ups:**

-   When are roles not enough and you need resource-based checks?
-   How do you test authorization policies?
-   Where should tenant checks live so no endpoint can forget them?

## security-005 --- What are common JWT validation mistakes and how do you handle revocation?

**question_id:** `security-005`\
**topic_id:** `security`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are common JWT validation mistakes and how do you handle
revocation?

**Answer**

Validate signature, issuer, audience, expiry and not-before with an
allowed algorithm list and a small clock skew; never accept alg none or
trust unsigned claims; fetch signing keys from the issuer's metadata and
handle key rotation. JWTs cannot be revoked once issued, so use short
lifetimes, refresh-token rotation, a deny list for emergencies or token
introspection for high-risk systems.

**Real-world example**

an API accepted
any valid token from the shared tenant because audience validation was
disabled, so a token meant for a different internal app worked; enabling
audience and issuer checks and cutting the access-token lifetime to 10
minutes fixed it, and a disabled employee's tokens were blocked by a
short-lived cache of revoked sessions.

**Worked example.** A correctly signed token issued for a different API must fail the audience check.

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:**
`JWT validation, issuer, audience, signature, alg none, key rotation, token revocation`

**Follow-ups:**

-   What happens if you skip audience validation?
-   How do you revoke a JWT before it expires?
-   How does your API pick up rotated signing keys?

## security-006 --- How do you design authentication and tenant isolation in a multi-tenant SaaS application?

**question_id:** `security-006`\
**topic_id:** `security`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you design authentication and tenant isolation in a multi-tenant
SaaS application?

**Answer**

Resolve the tenant from the token, domain or header, and then enforce it
everywhere: global EF query filters on TenantId, row-level security in
the database, tenant-scoped cache keys and storage paths, and tests that
try cross-tenant access. Decide between a shared database with a tenant
column, schema per tenant or database per tenant according to isolation,
cost and noisy-neighbor needs, and consider federated sign-in with each
customer's identity provider.

**Real-world example**

a legal-tech vendor
found that a cache key without a TenantId returned one law firm's search
results to another; after adding a tenant prefix to every key, SQL
row-level security as a second safety net and an automated cross-tenant
test in CI, the leak class was closed.

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:**
`multi-tenant SaaS, tenant isolation, authentication, global query filters, row-level security, tenant claims`

**Follow-ups:**

-   Where should the tenant ID come from, and why never from the request body?
-   How do EF Core global query filters help, and where can they be bypassed?
-   When would you use a database per tenant instead of a shared schema?

## security-007 --- How do you use an identity provider such as Microsoft Entra ID, Keycloak or Duende IdentityServer with an ASP.NET Core API?

**question_id:** `security-007`\
**topic_id:** `security`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you use an identity provider such as Microsoft Entra ID, Keycloak or Duende IdentityServer with an ASP.NET Core API?

**Answer**

Do not build your own login and token issuing for anything beyond a demo; delegate to an identity provider (IdP) that implements OpenID Connect and OAuth2. The web app registers as a client and signs users in with the authorization code flow plus PKCE, and the API is registered as a resource or audience and validates bearer tokens through `AddJwtBearer` or `Microsoft.Identity.Web`, checking issuer, audience, signature (via the IdP's JWKS metadata endpoint), lifetime and scopes or roles.

Entra ID is the managed choice in Microsoft shops (app registrations, app roles, groups, conditional access, B2B and B2C-style external identities). Keycloak is open source and self-hosted, and Duende IdentityServer is a commercial, highly customizable framework you host yourself.

Example: an Angular SPA signs in against Entra ID, calls the API with an access token carrying the `orders.read` scope, and the API enforces it with an authorization policy. Map IdP claims and roles into your own policies and keep authorization data close to the application.

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:** `Entra ID, Keycloak, Duende, OpenID Connect, PKCE, JwtBearer, app registration, scopes, JWKS`

**Follow-ups:**

-   Why validate the audience claim?
-   How do you handle key rotation?
-   Hosted IdP versus self-hosted trade-offs?

## security-008 --- How do machine-to-machine and downstream calls authenticate: client credentials, on-behalf-of and managed identity?

**question_id:** `security-008`\
**topic_id:** `security`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do machine-to-machine and downstream calls authenticate: client credentials, on-behalf-of and managed identity?

**Answer**

When a service calls another service without a user, it uses the OAuth2 client credentials flow: it authenticates with a secret, certificate or federated credential and receives an app-only token with application permissions.

Certificates or workload identity federation are better than long-lived secrets. When an API must call another API as the signed-in user, it uses the on-behalf-of (OBO) flow: it exchanges the incoming user token for a new token for the downstream audience, keeping the user's identity and consent.

In Azure, a managed identity removes stored credentials entirely because the platform issues tokens for Azure resources such as Key Vault and SQL. Do not simply forward the user's original token to every downstream service, because it has the wrong audience and widens the blast radius.

Example: a reporting API uses OBO to call the orders API as the user so row-level rules still apply, but uses client credentials for a nightly batch job.

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:** `client credentials, on-behalf-of, managed identity, app-only token, federated credential, audience`

**Follow-ups:**

-   Why not forward the access token downstream?
-   How do you cache tokens safely?
-   What are application versus delegated permissions?

## security-009 --- How should passwords be stored, and how do MFA and passkeys fit in?

**question_id:** `security-009`\
**topic_id:** `security`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How should passwords be stored, and how do MFA and passkeys fit in?

**Answer**

Never store passwords or encrypt them reversibly; store a salted hash from a slow, purpose-built algorithm. ASP.NET Core Identity uses PBKDF2 with a high iteration count by default; Argon2id and bcrypt are good alternatives.

A unique random salt per password defeats rainbow tables, and the slow work factor makes brute force expensive; plan for rehashing at login when you raise the cost. Add defenses around the hash: rate limiting and lockout or back-off, breached-password checks, and generic error messages that do not reveal whether the user exists.

Multi-factor authentication (TOTP apps, push or hardware keys) blocks most credential-stuffing attacks. Passkeys (WebAuthn/FIDO2) replace passwords with a device-bound public-key credential that cannot be phished, because the browser only signs challenges for the registered origin.

Example: after a leaked-password list appears, accounts with MFA stay safe while password-only accounts are taken over.

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:** `password hashing, PBKDF2, Argon2, bcrypt, salt, MFA, TOTP, passkeys, WebAuthn, lockout`

**Follow-ups:**

-   Why is SHA-256 alone wrong for passwords?
-   How do you migrate old hashes to a new algorithm?
-   How do you handle account recovery securely?


## security-incident-01 --- A role change leaves an old session active

**question_id:** `security-incident-01`\
**topic_id:** `security`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A role change leaves an old session active. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
return User.IsInRole("Admin");
```

**Answer**

**Cause.** Cookie claims reflect issuance time and may outlive revocation.

**Correction.** Invalidate the security stamp on role changes and validate it against current server state before authorization.

**What happens.** The admin role is written into the authentication cookie as a claim when the user signs in. The user is demoted in the database, but their browser still holds a cookie containing `role=Admin`, valid for its full lifetime (for example 14 days with sliding expiration). `User.IsInRole("Admin")` reads the cookie, not the database, so they keep admin access.

**Fixed code (ASP.NET Core Identity).**

```csharp
await userManager.RemoveFromRoleAsync(user, "Admin");
await userManager.UpdateSecurityStampAsync(user);         // invalidates existing cookies

builder.Services.Configure<SecurityStampValidatorOptions>(o =>
    o.ValidationInterval = TimeSpan.FromMinutes(1));      // how often cookies are re-checked against the DB
```

On each validation interval, the cookie's stamp is compared with the database. If it doesn't match, the user is signed out. For very sensitive actions, check the current role from the database directly at the time of the action rather than relying on cached claims.

**Regression check** — Replay the pre-demotion cookie against an admin action. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [ASP.NET Core security](https://learn.microsoft.com/en-us/aspnet/core/security/)

**Keywords:** `Authentication, OAuth2, OIDC and JWT, scenario, session, active`

**Follow-ups:**

- What changes if the account is disabled while a tab stays open?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Application Security and OWASP

**topic_id:** `appsec`\
**priority:** `Core`\
**category:** `Interview`

## appsec-001 --- Explain CORS, CSRF and XSS.

**question_id:** `appsec-001`\
**topic_id:** `appsec`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain CORS, CSRF and XSS.

**Answer**

These three are often confused. Only two of them are attacks.

**CORS (Cross-Origin Resource Sharing) is a browser relaxation, not a protection.** The same-origin policy stops script on `evil.com` from *reading* responses from `api.bank.com`. CORS lets your server opt specific origins *in* with `Access-Control-Allow-Origin` and related headers, plus preflight `OPTIONS` requests for non-simple calls. Key facts:
- It **does not authenticate** anything, and non-browser clients ignore it entirely.
- `AllowAnyOrigin()` together with credentials is not allowed, and reflecting any `Origin` header is a vulnerability.
- In ASP.NET Core, list explicit origins: `policy.WithOrigins("https://app.contoso.com").AllowCredentials()`.

**CSRF (Cross-Site Request Forgery)** exploits the fact that the browser **automatically attaches cookies**. A malicious page submits a form to `bank.com/transfer`, and the victim's session cookie goes with it. The attacker can't read the response, but the state change happens. Defences:
- `SameSite=Lax` or `Strict` cookies, which block most cross-site POSTs.
- **Anti-forgery tokens** for cookie-authenticated forms and APIs: ASP.NET Core `[ValidateAntiForgeryToken]`, or `IAntiforgery` with a header for SPAs.
- Never doing state changes on GET.
- APIs that use `Authorization: Bearer` headers aren't CSRF-prone, because the browser doesn't add those automatically.

**XSS (Cross-Site Scripting)** gets attacker script running *in your origin*. It can be stored (a malicious comment saved to the database), reflected (from a URL parameter) or DOM-based (`innerHTML = location.hash`). Once script runs, it can read the page, call your APIs as the user, and steal tokens from `localStorage`. Defences:
- **Contextual output encoding.** Razor and Angular encode by default. The danger is `Html.Raw`, `[innerHTML]` with `bypassSecurityTrust*`, and `MarkupString`.
- Sanitise any rich HTML you have to accept.
- A strict **Content-Security-Policy** (no `unsafe-inline`, nonces or hashes).
- HttpOnly cookies, so tokens and sessions can't be read by script.

**Interview one-liner:** CORS controls who can *read* responses cross-origin, CSRF makes the browser *send* an authenticated request the user didn't intend, and XSS *runs code* in your origin. XSS defeats CSRF tokens, so it's the most serious of the three.

**Real-world example**

A marketing site at one origin
calling an API at another needs CORS configured for that origin only;
reflecting any Origin header back with credentials allowed is a common
misconfiguration. A banking app using cookie authentication without
anti-forgery tokens or SameSite let an attacker's page post a transfer
(CSRF), while a comment box that rendered unencoded HTML let scripts
steal sessions, as in the 2005 Samy worm on MySpace.

**Worked example.** A browser can send a request even when another origin cannot read the response. Protect state changes independently of response sharing.

**Official documentation**

- [Cross-origin requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `CORS, CSRF, XSS, same-origin policy, SameSite cookies, Content Security Policy`

**Follow-ups:**

-   Why does CORS not protect your API from attackers?
-   How do SameSite cookies reduce CSRF risk?
-   How does a Content Security Policy limit XSS damage?

## appsec-002 --- How do you prevent SQL injection?

**question_id:** `appsec-002`\
**topic_id:** `appsec`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you prevent SQL injection?

**Answer**

Use parameterized queries. EF Core LINQ normally parameterizes values
when used correctly, and raw SQL should use parameterized APIs rather
than string concatenation. Additional controls include least-privilege
database permissions, validation, secure error handling and monitoring.
Stored procedures are not automatically safe if they dynamically
concatenate untrusted input.

**Examples.**

```csharp
// Vulnerable: input becomes SQL
db.Users.FromSqlRaw($"SELECT * FROM Users WHERE Email = '{email}'");      // email = "x' OR 1=1 --"

// Safe: interpolation is converted to a parameter (@p0)
db.Users.FromSql($"SELECT * FROM Users WHERE Email = {email}");
// Dapper: conn.Query<User>("SELECT * FROM Users WHERE Email = @email", new { email });
```

Values can always be parameters. **Identifiers can't**: for a dynamic `ORDER BY` or table name, map user input to an allow-list (`sort switch { "date" => "CreatedAt", "total" => "Total", _ => "Id" }`). Inside stored procedures, use `sp_executesql` with parameters, never `EXEC('...' + @input)`. Give the app's login only the permissions it needs, with no `db_owner`, so a successful injection can do less damage.

**Real-world example**

The 2008 Heartland
Payment Systems breach and the 2015 TalkTalk breach in the UK involved
SQL injection. In .NET, FromSqlInterpolated parameterizes values while
FromSqlRaw with a concatenated search term does not, and a legacy ORDER
BY built from a sortColumn parameter needs an allowlist because column
names cannot be parameters.

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `SQL injection, parameterized queries, EF Core, FromSql, dynamic SQL, least privilege`

**Follow-ups:**

-   Is FromSqlRaw with string interpolation safe? Why or why not?
-   How do you safely support a user-chosen sort column?
-   How does a least-privilege database account limit the damage?

## appsec-003 --- What is SSRF?

**question_id:** `appsec-003`\
**topic_id:** `appsec`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is SSRF?

**Answer**

Server-Side Request Forgery occurs when an attacker can cause the
backend to make requests to destinations the attacker should not
control, potentially reaching internal services. Defenses include
destination allowlists, scheme/host validation, restrictions on private
address ranges where appropriate, redirect controls and outbound network
policies. A URL-fetching component may need isolation when arbitrary
external destinations are a business requirement.

**Concrete example.** A "fetch image from URL" or webhook-test feature accepts `http://169.254.169.254/latest/meta-data/iam/security-credentials/` (cloud instance metadata). The server dutifully fetches it and returns cloud credentials. Other common targets are `http://localhost:8080/admin`, internal services such as `http://orders.internal`, and `file://` URLs.

**Defences that hold up:**
- Allow-list destinations by host where possible.
- Otherwise, **resolve DNS and check the IP** against private, loopback, link-local and metadata ranges (10/8, 172.16/12, 192.168/16, 127/8, 169.254/16, ::1, fc00::/7), and connect to that *checked IP*. This defeats DNS rebinding.
- Allow only `https`. Don't follow redirects, or re-validate every hop.
- Run fetchers in an isolated network segment with egress rules.
- On Azure and AWS, use IMDSv2 or require metadata headers, and never return the raw response body to the caller.

**Real-world example**

The 2019 Capital One breach involved SSRF against a misconfigured web
application firewall to reach the AWS instance metadata service and
obtain temporary credentials. An import-profile-picture-from-URL or
webhook-test feature in a SaaS app is a typical entry point; defenses
include resolving DNS and blocking private ranges and metadata addresses
such as 169.254.169.254, and using IMDSv2 on AWS.

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `SSRF, server-side request forgery, allow lists, metadata endpoint, URL validation, egress control`

**Follow-ups:**

-   Why is blocking 'localhost' in the URL not enough?
-   How do you protect the cloud metadata endpoint?
-   How would you design a safe 'fetch this URL' feature?

## appsec-004 --- What are IDOR and mass assignment, and how do you prevent them?

**question_id:** `appsec-004`\
**topic_id:** `appsec`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are IDOR and mass assignment, and how do you prevent them?

**Answer**

Insecure Direct Object Reference happens when a caller can access
another user's object by changing an identifier because the server does
not verify ownership. Mass assignment (overposting) happens when model
binding lets a client set properties it should not, such as IsAdmin or
Price. Prevent them with server-side ownership checks, DTOs that expose
only allowed fields, and not binding entities directly from requests.

**Real-world example**

a mobile app's GET /invoices/1001 returned any
invoice by incrementing the number, and a profile-update endpoint bound
the User entity directly so a client added role equals admin to the
JSON; both fixes were an ownership check and an UpdateProfileRequest
DTO. Both fall under OWASP's top category, Broken Access Control.

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:**
`IDOR, mass assignment, object-level authorization, DTOs, overposting, ownership checks`

**Follow-ups:**

-   How do you test for IDOR systematically?
-   Why do input DTOs prevent mass assignment?
-   Do random GUIDs fix IDOR? Why not?


## appsec-incident-01 --- A profile edit changes a protected flag

**question_id:** `appsec-incident-01`\
**topic_id:** `appsec`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A profile edit changes a protected flag. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
db.Update(postedAccount);
```

**Answer**

**Cause.** Binding a persistence entity lets submitted fields control sensitive state.

**Correction.** Load the account by authenticated claim and copy only allowed profile fields.

**What happens (mass assignment).** The endpoint binds the request body straight to the `Account` entity and calls `db.Update`. EF marks **every** property as modified. An attacker adds `"isAdmin": true` or `"tenantId": 42` to an ordinary profile edit, and those values are saved. If the body carries an `id`, they can also update *someone else's* account (IDOR).

**Fixed code.**

```csharp
public sealed record UpdateProfileRequest(string DisplayName, string? Phone);   // only editable fields

app.MapPut("/me/profile", async (UpdateProfileRequest req, ClaimsPrincipal user, AppDb db) =>
{
    var id = user.GetUserId();                                   // from the validated cookie/token, never the body
    var account = await db.Accounts.SingleAsync(a => a.Id == id);
    account.DisplayName = req.DisplayName;
    account.Phone = req.Phone;
    await db.SaveChangesAsync();                                 // only the changed columns are updated
    return Results.NoContent();
});
```

Use DTOs that expose only editable fields, take identity from claims, and load then modify the entity instead of calling `Update` with client data.

**Regression check** — Submit an extra role field and verify membership is unchanged. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Cross-origin requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)

**Keywords:** `Application Security and OWASP, scenario, protected, flag`

**Follow-ups:**

- What changes if the submitted account ID belongs to a colleague?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Observability and Production Engineering

**topic_id:** `observability`\
**priority:** `Strong`\
**category:** `Interview`

## observability-001 --- Logs versus metrics versus traces?

**question_id:** `observability-001`\
**topic_id:** `observability`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Logs versus metrics versus traces?

**Answer**

They are three complementary signals. Each one answers a different question, and you use them together.

| | Metrics | Logs | Traces |
|---|---|---|---|
| Answers | *Is something wrong, and how much?* | *What exactly happened in this case?* | *Where in the call chain did the time go or the failure happen?* |
| Shape | Numeric time series with low-cardinality labels | Discrete events with arbitrary detail | A tree of spans with timing and parent/child links |
| Cost | Cheap. Aggregated, so retention can be long | Expensive at volume | Medium. Usually sampled |
| Typical use | Dashboards, alerting, SLOs | Debugging, audit, error details | Latency breakdown, dependency maps |

**A real investigation flows across all three.** A metric alert fires because p95 latency is up. The trace exemplars for slow requests show 900 ms in one SQL span. The logs for that trace id show the query and its parameters, which reveals a missing index for one tenant.

**In .NET:** use `System.Diagnostics.Metrics` (`Meter`, `Counter`, `Histogram`) for metrics, `ILogger` with structured templates for logs, and `ActivitySource` / `Activity` for traces. OpenTelemetry collects all three and exports them to Azure Monitor, Prometheus/Grafana, Jaeger and similar backends. ASP.NET Core, `HttpClient` and EF Core emit spans automatically.

**Pitfalls:**
- High-cardinality labels on metrics, such as user id or order id, blow up series counts. Put those in logs or traces.
- String-concatenated logs can't be queried. Use `LogInformation("Order {OrderId} paid", id)`.
- Losing trace context across queues means the consumer starts a new trace. Propagate `traceparent` in message headers.
- Logging secrets or PII.

**Real-world example**

A customer reports that checkout failed at
10:42. Metrics show the checkout error rate jumped at 10:41, the
distributed trace shows 4.8 seconds spent in the tax-service call, and
the logs for that trace ID show a SQL timeout in that service. No single
signal would have located the cause.

**Official documentation**

- [Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/)

**Keywords:** `logs, metrics, traces, OpenTelemetry, correlation, cardinality`

**Follow-ups:**

-   Which signal would you use to alert, and why?
-   How do you link a log line to its trace?
-   What is high-cardinality data and where does it belong?

## observability-002 --- API latency suddenly increased. How do you investigate?

**question_id:** `observability-002`\
**topic_id:** `observability`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

API latency suddenly increased. How do you investigate?

**Answer**

Start with scope: endpoint, tenant, region and time window. Inspect
p95/p99 latency, error rate, throughput, CPU/memory, database latency,
dependency latency, connection pools, thread-pool behavior, queue depth
and recent changes. Distributed traces can identify whether time is
being spent in SQL, HTTP dependencies, application code or messaging.
Fix the measured bottleneck.

**A concrete path:**
1. **Scope:** did p95 rise for *all* endpoints, which suggests a shared resource, or for one route, tenant or region? Does the timing match a deploy, a config change, a traffic spike or a dependency incident?
2. **Saturation on the API:** CPU, GC pause percentage, thread-pool queue length (`dotnet-counters monitor System.Runtime`), and connection pool usage. A growing thread-pool queue with low CPU points to blocking (sync over async).
3. **Traces:** open slow traces and compare their span breakdown with normal traces. Is the extra time in a SQL span, an HTTP dependency, or a gap with no span (queueing, GC or lock waits)?
4. **Dependency side:** for SQL, use Query Store top queries and waits. For HTTP dependencies, check their latency and the retries you're making against them.
5. **Mitigate, then fix:** roll back, scale out, or switch off the feature flag. Then fix the measured cause.

A frequent real cause is retries adding latency: one call at a p99 of 2 s plus two retries can turn into 6 s with no errors showing at all.

**Real-world example**

After a release, p99 on
GET /orders rose from 300 ms to 3 seconds while CPU stayed low. The
trace showed time in a new N+1 EF query and waits for connection-pool
slots, correlated with a deployment annotation on the dashboard;
rollback restored latency and the fix added a projection and a
regression test. Average latency would have hidden the tail.

**Worked example.** Break a slow request into gateway, application and database spans. A long queue wait can coexist with fast SQL.

**Official documentation**

- [Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/)

**Keywords:**
`latency investigation, percentiles, traces, dependencies, deployments, saturation`

**Follow-ups:**

-   Why look at p99 rather than the average?
-   How do you tell whether the slowdown is in your code or a dependency?
-   What recent changes would you check first?

## observability-003 --- What are SLI, SLO, SLA and error budget?

**question_id:** `observability-003`\
**topic_id:** `observability`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are SLI, SLO, SLA and error budget?

**Answer**

- **SLI (indicator):** a measured ratio of good events to valid events. Examples: "the proportion of HTTP requests that return non-5xx within 300 ms", or "the proportion of orders confirmed within 1 minute". Measure close to the user, at the load balancer or gateway, not in CPU graphs.
- **SLO (objective):** the internal target for that SLI over a window, for example 99.9% over 30 rolling days. It is set by what users actually need, not by "as high as possible".
- **SLA (agreement):** an external, contractual promise with consequences such as service credits. It should be *looser* than the SLO, so you breach your own target before you breach the contract.
- **Error budget:** 100% minus the SLO, which is the unreliability you are *allowed* to spend.

**Worked numbers.** A 99.9% availability SLO over 30 days allows 0.1% failures. With 10 million requests a month that's 10,000 failed requests. In time it's about 43 minutes of full downtime (30 × 24 × 60 × 0.001 ≈ 43.2).

**How the budget drives decisions:**
- Budget remaining: ship features, run experiments and do risky migrations.
- Budget burning fast or exhausted: freeze risky releases and spend engineering time on reliability work.
- Alert on **burn rate**, not raw errors. A common pairing is a fast window (1 hour at 14.4× burn, which would exhaust the 30-day budget in about 2 days) to page someone, and a slow window (6 hours at 6×) to raise a ticket.

**Mistakes:**
- Choosing 99.99% without checking whether dependencies can support it. If your SQL tier offers 99.99%, you can't promise the same on top of it.
- Counting health-check traffic in the SLI.
- Having SLOs nobody acts on. The value is in the policy that ties the budget to release decisions.

**Real-world example**

A booking API defines its SLI as the percentage of requests
that succeed in under 500 ms, an SLO of 99.9 percent over 30 days (about
43 minutes of error budget), and a customer SLA of 99.5 percent with
service credits. When a risky migration burned half the monthly budget
in one day, the team paused feature releases, as Google's SRE practice
recommends.

**Worked example.** A 99.9% success objective allows 100 failures per 100,000 eligible requests.

**Official documentation**

- [Service level objectives](https://sre.google/sre-book/service-level-objectives/)

**Keywords:** `SLI, SLO, SLA, error budget, availability, latency objectives`

**Follow-ups:**

-   How do you choose an SLI that reflects the user experience?
-   What happens when the error budget is spent?
-   Why should an SLO be stricter than the SLA?

## observability-004 --- How do you implement structured logging and distributed tracing across services and messages in .NET?

**question_id:** `observability-004`\
**topic_id:** `observability`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you implement structured logging and distributed tracing across
services and messages in .NET?

**Answer**

Use structured logging (Serilog or Microsoft.Extensions.Logging with
message templates) so fields are searchable, include trace and
correlation IDs in a log scope, avoid logging secrets and personal data,
and set sampling and retention to control cost. OpenTelemetry propagates
the W3C traceparent header across HTTP calls and can carry context in
message headers so a trace continues through a queue.

**Real-world example**

after adding OpenTelemetry with the MassTransit and HttpClient
instrumentation, a single trace showed an API call, the Service Bus
message and the consumer's SQL query, which exposed a 6-second consumer
delay that had previously looked like an API problem; a log line that
accidentally printed a full request body with card data was removed
after a log review.

**Official documentation**

- [Distributed tracing](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/distributed-tracing)

**Keywords:**
`structured logging, distributed tracing, OpenTelemetry, W3C trace context, message propagation, correlation`

**Follow-ups:**

-   How does trace context travel through a message queue?
-   Which fields would you add to every log entry?
-   How do you keep sensitive data out of logs and traces?

## observability-005 --- How do you design alerting that avoids alert fatigue?

**question_id:** `observability-005`\
**topic_id:** `observability`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you design alerting that avoids alert fatigue?

**Answer**

Alert on symptoms users feel (error rate, latency, availability,
saturation) rather than every internal cause, tie alerts to SLOs with
burn-rate thresholds, route by severity, attach runbooks and dashboards,
and review noisy alerts regularly. Page only when a human must act now.

**Example of a good page versus a noisy one:**
- **Noisy:** "CPU > 80% on pod orders-7f9" pages at 3 a.m., auto-resolves in 4 minutes, and users never noticed.
- **Good:** "Checkout availability SLO burning 14× (2% errors for 5 min). Error budget exhausts in ~2 days." It links to the runbook, the dashboard and the recent deploys.

**Practices:**
- Use multi-window burn-rate alerts: fast burn pages someone, slow burn opens a ticket.
- Group or deduplicate related alerts, so one database outage produces one incident, not 200 alerts.
- Add `for: 5m` style durations to avoid flapping.
- Keep a weekly alert review: every page should have been *actionable*. If not, delete it, tune it or downgrade it to a ticket.
- Track pages per on-call shift. More than 2 per night is a reliability problem in itself.

**Real-world example**

a team paged on-call for every CPU spike above 80
percent and learned to ignore pages; replacing them with two alerts, one
for 5xx rate burning the monthly error budget quickly and one for p99
latency above target for 10 minutes, cut pages sharply and made the
remaining ones actionable.

**Worked example.** One failed dependency can trigger hundreds of downstream symptoms. Group notifications by shared impact.

**Official documentation**

- [Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/)

**Keywords:**
`alerting, alert fatigue, symptom-based alerts, SLO burn rate, runbooks, on-call`

**Follow-ups:**

-   What is a burn-rate alert and why is it better than a static threshold?
-   How do you decide that an alert should be deleted?
-   What should every page-worthy alert link to?


## observability-incident-01 --- A metric backend runs out of series

**question_id:** `observability-incident-01`\
**topic_id:** `observability`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A metric backend runs out of series. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
counter.Add(1, new KeyValuePair<string,object?>("user", userId));
```

**Answer**

**Cause.** Each distinct ID creates another series.

**Correction.** Use bounded operation labels and correlate individual calls through traces.

**What happens.** Each unique combination of label values creates a separate time series. Labelling a counter with `user` produces one series per user, so 2 million users means 2 million series for one metric, multiplied by any other labels. Prometheus or Azure Monitor runs out of memory, hits ingestion caps, drops samples or bills heavily. Dashboards stop loading.

**Fixed code.**

```csharp
requests.Add(1,
    new("operation", "checkout"),        // bounded: a few dozen values
    new("status_class", "2xx"),          // bounded: 1xx-5xx
    new("tenant_tier", tier));           // bounded: free/pro/enterprise
Activity.Current?.SetTag("user.id", userId);   // high-cardinality detail goes on the trace/log instead
```

The rule of thumb is that metric labels must come from a small, **known** set. User ids, order ids, URLs with ids and exception messages belong in logs or trace attributes. Use exemplars to link a metric point to a sample trace.

**Regression check** — Send 1000 unique users and check series count stays flat. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Azure Monitor](https://learn.microsoft.com/en-us/azure/azure-monitor/)

**Keywords:** `Observability and Production Engineering, scenario, runs, series`

**Follow-ups:**

- What changes if the label is a raw URL containing IDs?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Testing Strategy

**topic_id:** `testing`\
**priority:** `Strong`\
**category:** `Interview`

## testing-001 --- Unit versus integration versus end-to-end testing?

**question_id:** `testing-001`\
**topic_id:** `testing`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Unit versus integration versus end-to-end testing?

**Answer**

| | Unit | Integration | End-to-end |
|---|---|---|---|
| Scope | One class or function, dependencies replaced | Your code plus real infrastructure: DB, HTTP pipeline, broker | Whole deployed system through the UI or public API |
| Speed | Milliseconds | Hundreds of ms to seconds | Seconds to minutes |
| Catches | Logic and edge cases | Wiring, SQL/EF mapping, serialization, auth config, middleware order | Cross-service flows, deployment and config problems |
| Flakiness | Very low | Low if containerised | Highest: timing, test data, environments |
| .NET tools | xUnit/NUnit plus fakes or NSubstitute | `WebApplicationFactory<Program>`, Testcontainers (real SQL Server or Postgres), Respawn | Playwright, Selenium, smoke tests against staging |

**Example for a discount rule.** A *unit* test checks that `DiscountCalculator` gives 10% off above $100 and handles $99.99, $100.00 and negative amounts. An *integration* test POSTs to `/orders` through `WebApplicationFactory` against a Testcontainers SQL Server, and asserts the 201 response, the persisted row and that the discount survived EF mapping and JSON serialization. An *E2E* test has Playwright add items to the cart in staging and verifies that the checkout page shows the discounted total.

**Strategy:**
- Push each check to the **lowest level that can catch the bug**. Rules belong in unit tests, while "does EF translate this LINQ?" can only be proven against a real database. The EF InMemory provider gives false confidence because it doesn't behave like SQL.
- Keep E2E to a handful of critical user journeys, such as sign-in, checkout and payment.
- Use **contract tests** for service-to-service boundaries instead of broad E2E suites.
- The classic shape is a pyramid with many unit tests. Many .NET API teams now get the best return from a "trophy" shape that is heavy on in-process integration tests, because most bugs are in wiring and data access.

**Real-world example**

A
tax-calculator class gets hundreds of unit tests that run in
milliseconds; an integration test starts the API against a real SQL
container to prove the EF mappings and migrations work; and a handful of
Playwright tests cover register, pay and receive receipt. Teams that
rely mostly on slow browser tests (the ice-cream-cone anti-pattern) end
up with flaky, slow pipelines.

**Worked example.** Test a discount calculation alone, then with persisted prices, then through checkout. Each layer detects a different failure.

**Official documentation**

- [Unit testing in .NET](https://learn.microsoft.com/en-us/dotnet/core/testing/)

**Keywords:** `unit tests, integration tests, end-to-end tests, test pyramid, test speed, confidence`

**Follow-ups:**

-   How do you decide which layer should test a given behaviour?
-   Why do large end-to-end suites become flaky?
-   Where do contract tests fit?

## testing-002 --- How do you implement ASP.NET Core integration tests?

**question_id:** `testing-002`\
**topic_id:** `testing`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you implement ASP.NET Core integration tests?

**Answer**

WebApplicationFactory can host the application in a test environment and
let tests send real HTTP requests through the pipeline. Testcontainers
can provide disposable real databases or brokers. Tests can verify
routing, serialization, authentication, persistence and integration
behavior that mocks cannot prove.

**Example.**

```csharp
public sealed class ApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly MsSqlContainer _db = new MsSqlBuilder().Build();         // Testcontainers
    public Task InitializeAsync() => _db.StartAsync();
    public new Task DisposeAsync() => _db.DisposeAsync().AsTask();
    protected override void ConfigureWebHost(IWebHostBuilder b) =>
        b.ConfigureTestServices(s =>
        {
            s.RemoveAll<DbContextOptions<AppDb>>();
            s.AddDbContext<AppDb>(o => o.UseSqlServer(_db.GetConnectionString()));
            s.AddAuthentication("Test").AddScheme<AuthenticationSchemeOptions, TestAuthHandler>("Test", _ => { });
        });
}

public class OrdersTests(ApiFactory f) : IClassFixture<ApiFactory>
{
    [Fact] public async Task Create_returns_201_and_persists()
    {
        var res = await f.CreateClient().PostAsJsonAsync("/orders", new { sku = "A1", qty = 2 });
        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        Assert.NotNull(res.Headers.Location);
    }
}
```

`public partial class Program {}` makes `Program` visible to the test project. Reset data between tests with Respawn or transactions, and run migrations once per fixture.

**Real-world example**

A
WebApplicationFactory test replaces the real JWT scheme with a test
authentication handler, uses Testcontainers for SQL Server, calls POST
/orders and asserts a 201 and the row in the database. Tests like this
routinely catch problems mocks cannot, such as a missing enum-to-string
JSON converter or a wrong EF column mapping.

**Official documentation**

- [Unit testing in .NET](https://learn.microsoft.com/en-us/dotnet/core/testing/)

**Keywords:**
`ASP.NET Core integration tests, WebApplicationFactory, Testcontainers, test database, authentication in tests`

**Follow-ups:**

-   How do you replace one service for a single test?
-   Why test against a real database in a container rather than the in-memory provider?
-   How do you authenticate requests in integration tests?

## testing-003 --- What makes a good unit test?

**question_id:** `testing-003`\
**topic_id:** `testing`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What makes a good unit test?

**Answer**

It is deterministic, focused, readable and verifies behavior rather than
fragile implementation details. Arrange/Act/Assert is a useful
structure. Async code should be awaited, not blocked. Parameterized
tests help cover input variations. Mocking should be purposeful rather
than turning every dependency into a mock simply to achieve an
artificial unit-test count.

**Example.**

```csharp
[Theory]
[InlineData(99.99, 0)]       // just below threshold
[InlineData(100.00, 10.00)]  // boundary
[InlineData(250.00, 25.00)]
public void Discount_is_ten_percent_from_100(decimal subtotal, decimal expected)
{
    var calc = new DiscountCalculator();                 // Arrange
    var discount = calc.For(subtotal);                    // Act
    Assert.Equal(expected, discount);                     // Assert: one behavior, exact value
}
```

Qualities to name:
- The test name states the behavior.
- Boundary values are covered.
- There's no clock, randomness, network or shared state.
- It asserts **outcomes**, not calls: "returns 10.00", not "called `_repo.Save` once".
- It fails for one reason, with a clear message.

A test that breaks on every refactor even though behavior didn't change is testing implementation, and that usually means too many mocks.

**Real-world example**

A discount test is named
by scenario and outcome (gold customer with an order over 100 gets 10
percent), uses a fake clock so it does not depend on today's date, and
asserts the returned price rather than checking that a private method
was called. Tests that asserted exact call counts on mocks broke on
every refactor and were eventually deleted.

**Worked example.** Change the expected total by one cent. A useful assertion should identify the mismatch without inspecting private state.

**Official documentation**

- [Unit testing in .NET](https://learn.microsoft.com/en-us/dotnet/core/testing/)

**Keywords:** `unit test quality, Arrange Act Assert, determinism, test isolation, naming, mocks`

**Follow-ups:**

-   When does mocking make a test worse?
-   How do you test code that depends on the current time?
-   What makes a test flaky, and how do you fix it?

## testing-004 --- What is contract testing and when is it better than end-to-end tests?

**question_id:** `testing-004`\
**topic_id:** `testing`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is contract testing and when is it better than end-to-end tests?

**Answer**

Contract testing verifies that a consumer's expectations of an API match
what the provider delivers, usually with a tool such as Pact, without
deploying both services together. Consumers publish contracts, and
providers run them in CI so breaking changes fail before release. It is
faster and more reliable than shared end-to-end environments for
microservices.

**Real-world example**

a billing service renamed a field
from customerId to accountId and broke the invoicing service in
production because no one tested the pair; after adopting Pact, the
provider build failed on the same rename, and the team replaced a slow,
flaky 90-minute end-to-end suite for these interactions.

**Worked example.** Removing a required response property should fail a consumer contract before either service reaches production.

**Official documentation**

- [Unit testing in .NET](https://learn.microsoft.com/en-us/dotnet/core/testing/)

**Keywords:**
`contract testing, consumer-driven contracts, Pact, provider verification, API compatibility`

**Follow-ups:**

-   Who owns a consumer-driven contract?
-   How do contract tests fit into the provider's CI pipeline?
-   What can contract tests not catch?

## testing-005 --- How do you do load and performance testing for a .NET API?

**question_id:** `testing-005`\
**topic_id:** `testing`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you do load and performance testing for a .NET API?

**Answer**

Define realistic workloads and goals first (users, request mix, latency
percentiles, error budget), use a production-like environment and data
volume, and run load, stress, spike and soak tests with tools such as
k6, JMeter, Azure Load Testing or NBomber. Watch the whole system, not
just the API: database, connection pools, dependencies and autoscaling.
Run tests in CI for regressions.

**Real-world example**

before a sale an
e-commerce team load-tested 5 times expected traffic, found SQL
connection-pool exhaustion at about 60 percent of the target and a cache
stampede on the home page, and fixed both; a soak test over 8 hours also
exposed a slow memory leak that short tests had missed.

**Worked example.** Double arrival rate while holding the request mix fixed. Track throughput, queue depth and tail latency together.

**Official documentation**

- [Unit testing in .NET](https://learn.microsoft.com/en-us/dotnet/core/testing/)

**Keywords:**
`load testing, performance testing, k6, NBomber, percentiles, baselines, realistic workloads`

**Follow-ups:**

-   How do you build a realistic load profile?
-   What is the difference between load, stress and soak tests?
-   How do you avoid testing against an unrealistic warm cache?

## testing-006 --- What is the difference between mocks, stubs, fakes and spies, and when is mocking harmful?

**question_id:** `testing-006`\
**topic_id:** `testing`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is the difference between mocks, stubs, fakes and spies, and when is mocking harmful?

**Answer**

A stub returns canned answers, a fake is a working lightweight implementation (an in-memory repository), a mock is pre-programmed with expectations about the calls it should receive and fails if they do not happen, and a spy records calls for later assertion.

Use these to isolate a unit from slow or non-deterministic dependencies such as the clock, network, message broker and email sender. Mocking is harmful when tests assert the implementation instead of the behavior: heavy `Verify(x => x.Save(...))` checks break on every refactor while the behavior is unchanged, and mocking the database hides query and mapping bugs that only a real provider catches.

Prefer state-based assertions, fakes for simple collaborators, and integration tests with real infrastructure (Testcontainers) for data access. Do not mock types you do not own, such as `DbContext`; wrap them or use a real provider.

Example: testing a checkout service with a fake payment gateway and fake clock is more stable than twelve chained mock setups.

**Official documentation**

- [Unit testing in .NET](https://learn.microsoft.com/en-us/dotnet/core/testing/)

**Keywords:** `mock, stub, fake, spy, Moq, NSubstitute, Testcontainers, behavior verification, test double`

**Follow-ups:**

-   How do you test time-dependent code?
-   Why avoid mocking DbContext?
-   When is verifying a call actually appropriate?


## testing-incident-01 --- A midnight test fails intermittently

**question_id:** `testing-incident-01`\
**topic_id:** `testing`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A midnight test fails intermittently. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
Assert.Equal(DateTime.UtcNow.Date, service.Today());
```

**Answer**

**Cause.** The assertion and service sample a moving clock separately.

**Correction.** Inject TimeProvider and freeze the instant in the test.

**What happens.** The test reads `DateTime.UtcNow` once, and `service.Today()` reads it again a few microseconds later. If the test starts at 23:59:59.9999 UTC, the assertion captures day N while the service returns day N+1, and the test fails. This happens about once a day on CI, which makes the test look flaky.

**Fixed code (.NET 8+ `TimeProvider`).**

```csharp
public sealed class Calendar(TimeProvider clock) { public DateOnly Today() => DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime); }

[Fact]
public void Today_rolls_over_at_midnight()
{
    var clock = new FakeTimeProvider(new DateTimeOffset(2025, 3, 31, 23, 59, 59, TimeSpan.Zero));
    var sut = new Calendar(clock);
    Assert.Equal(new DateOnly(2025, 3, 31), sut.Today());
    clock.Advance(TimeSpan.FromSeconds(1));
    Assert.Equal(new DateOnly(2025, 4, 1), sut.Today());
}
```

Register `TimeProvider.System` in production DI. `FakeTimeProvider` comes from `Microsoft.Extensions.TimeProvider.Testing`. Also decide whether "today" means UTC or the user's time zone, which is a separate bug that often hides behind this one.

**Regression check** — Advance a fake clock one second across midnight. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Unit testing in .NET](https://learn.microsoft.com/en-us/dotnet/core/testing/)

**Keywords:** `Testing Strategy, scenario, fails, intermittently`

**Follow-ups:**

- What changes if today follows a tenant time zone?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Clean Architecture, SOLID and Design Patterns

**topic_id:** `architecture`\
**priority:** `Core`\
**category:** `Interview`

## architecture-001 --- Explain SOLID in practical terms.

**question_id:** `architecture-001`\
**topic_id:** `architecture`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain SOLID in practical terms.

**Answer**

SOLID is five design heuristics for keeping code **cheap to change**. Each one answers a practical question: *what breaks, and how many files do I touch, when a requirement changes?* Know each principle's meaning, the smell that shows it's being violated, the usual fix, and when *not* to apply it.

**S: Single Responsibility Principle.** A class should have one reason to change, meaning one actor or stakeholder whose requests change it. It's not "do one thing". A `ClaimService` that validates claims, writes SQL, sends emails and renders PDFs changes when the claims team, the DBA, marketing or legal ask for something. Every change risks the others, and the tests need a database and an SMTP server.
- *Smell:* a large class with many unrelated dependencies in its constructor, method names from different vocabularies (`Validate`, `SaveToDb`, `SendEmail`), or merge conflicts because several teams edit the same file.
- *Fix:* split along the reasons to change, so rules, persistence and notifications live in separate types.

**O: Open/Closed Principle.** Stable code should be open to extension but closed to modification. Adding a new variant shouldn't mean editing a tested `switch` in five places.
- *Smell:* the same `switch (paymentType)` or `if (country == ...)` repeated across the codebase. Each new case is a "shotgun" edit, and forgetting one is a bug.
- *Fix:* a polymorphic strategy. Each payment method is a class registered in DI, and adding UPI means adding a class, not editing checkout.
- *Caution:* apply it where variation has actually happened, or is clearly coming. Building extension points for imagined future needs is speculative generality.

**L: Liskov Substitution Principle.** Any implementation must be usable wherever its abstraction is expected *without the caller noticing*. That means no stronger preconditions, no weaker guarantees, and no surprise exceptions.
- *Classic violation:* `ReadOnlyRepository : IRepository` whose `Save` throws `NotSupportedException`. Another is `Square : Rectangle`, where setting `Width` also changes `Height` and breaks callers that set both. In .NET, `ReadOnlyCollection<T>` implementing `IList<T>.Add` by throwing is a known, deliberate LSP compromise.
- *Smell:* `if (x is SpecialType)` checks in callers, or implementations that throw `NotImplementedException`.
- *Fix:* change the abstraction (separate `IReader` and `IWriter`), or use composition instead of inheritance.

**I: Interface Segregation Principle.** Clients shouldn't depend on members they don't use. A fat `IUserService` with 30 methods forces every consumer, and every test fake, to know all of them, and any change recompiles and retests everyone.
- *Fix:* small, role-based interfaces shaped by the *client's* needs, for example `IUserLookup` for the header component and `IUserAdmin` for the admin screen. One class can implement both.

**D: Dependency Inversion Principle.** High-level policy (business rules) shouldn't depend on low-level details (SQL, HTTP, SendGrid). Both should depend on an abstraction *owned by the high-level side*. The domain defines `INotificationSender`, and infrastructure implements it. The DI container wires them together at the composition root.
- *Payoff:* rules can be unit-tested with fakes, and infrastructure can be swapped without touching them, for example SendGrid replaced by Azure Communication Services.
- *Note:* dependency *injection* is the mechanism. Dependency *inversion* is about who owns the interface and which way the project references point.

**Before and after (SRP + DIP + OCP).**

```csharp
// Before: one class, four reasons to change, untestable without SQL and SMTP
public class ClaimManager
{
    public void Submit(Claim c)
    {
        if (c.Amount <= 0) throw new ArgumentException("Amount");          // rules
        using var cn = new SqlConnection(_cs); /* INSERT ... */              // persistence
        new SmtpClient("smtp.corp").Send("claims@corp", c.Email, "Received", "..."); // notification
    }
}

// After: rules depend on abstractions they own; details plug in from outside
public interface IClaimRepository   { Task AddAsync(Claim c, CancellationToken ct); }
public interface INotificationSender { Task ClaimReceivedAsync(Claim c, CancellationToken ct); }

public sealed class SubmitClaimHandler(IClaimRepository claims, INotificationSender notify,
                                       IEnumerable<IClaimRule> rules)          // OCP: new rule = new class
{
    public async Task HandleAsync(Claim c, CancellationToken ct)
    {
        foreach (var rule in rules) rule.Validate(c);                           // SRP: rules only
        await claims.AddAsync(c, ct);
        await notify.ClaimReceivedAsync(c, ct);
    }
}

// Composition root (Program.cs): the only place that knows the concrete types
builder.Services.AddScoped<IClaimRepository, SqlClaimRepository>();
builder.Services.AddScoped<INotificationSender, AcsEmailSender>();
builder.Services.AddScoped<IClaimRule, PositiveAmountRule>();
builder.Services.AddScoped<IClaimRule, PolicyActiveRule>();
```

A unit test now builds `SubmitClaimHandler` with an in-memory repository and a fake sender, and needs no database or mail server. Adding a fraud check means registering one new `IClaimRule`.

**When SOLID makes code worse.** These are heuristics with costs. An interface for every class with exactly one implementation adds indirection with no benefit. Splitting a 40-line class into five "single responsibility" classes scatters one idea across many files. Open/Closed extension points for variation that never arrives are wasted complexity. A strong senior answer says: *apply a principle when you feel the pain it prevents* (repeated switches, untestable code, multi-team conflicts), and prefer the simplest design until then.

**Real-world example**

A claims service had a 3,000-line `ClaimManager` mixing validation, SQL, email and PDF generation, so changing an email template meant retesting claim rules (a Single Responsibility violation). Extracting `IClaimRepository` and `INotificationSender`, which are owned by the domain and implemented in infrastructure (Dependency Inversion), let the rules be unit-tested with fakes. Later the team swapped SendGrid for Azure Communication Services by writing one new class and changing one registration line. Claim rules became a list of `IClaimRule` implementations, so new regulatory checks were added without editing existing, tested code (Open/Closed).

**Official documentation**

- [Design principles](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles)
- [Dependency injection guidelines](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection-guidelines)

**Keywords:** `SOLID, single responsibility, open/closed, Liskov substitution, interface segregation, dependency inversion`

**Follow-ups:**

-   Give an example where applying SOLID too strictly made code worse.
-   How does dependency inversion make code testable?
-   What is a practical sign that a class violates single responsibility?

## architecture-002 --- Explain Factory, Strategy, Decorator and Adapter.

**question_id:** `architecture-002`\
**topic_id:** `architecture`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain Factory, Strategy, Decorator and Adapter.

**Answer**

Each of these patterns solves a specific, recognisable problem. Name the problem first, then the pattern.

**Factory: "which concrete type do I create?"** Use it when the decision depends on runtime data and you don't want `new` plus `switch` spread across callers. In .NET this is often a DI-backed factory: `IShippingClientFactory.Create(carrierCode)`, keyed services (`[FromKeyedServices("ups")]`), or `IHttpClientFactory` itself, which is a factory that pools handlers. *Smell it fixes:* `if (carrier == "UPS") client = new UpsClient(...)` copied in several places.

**Strategy: "which algorithm or policy applies?"** Interchangeable implementations behind one interface, chosen per call: tax rules per country, pricing per customer tier, retry policy per dependency. *Smell it fixes:* a growing `switch` inside a business method. Each new branch is a new class, which also keeps Open/Closed. A `Func<>` is often enough for a strategy; it doesn't always need a class hierarchy.

**Decorator: "add behaviour around something without changing it."** Wrap an implementation in another implementation of the *same* interface to add logging, caching, retry, metrics or authorization. ASP.NET Core middleware, `DelegatingHandler` in `HttpClient`, and Polly pipelines are all decorators in spirit.

```csharp
public sealed class CachingPriceService(IPriceService inner, IMemoryCache cache) : IPriceService
{
    public Task<decimal> GetAsync(string sku, CancellationToken ct) =>
        cache.GetOrCreateAsync(sku, _ => inner.GetAsync(sku, ct))!;
}
// services.AddScoped<IPriceService, SqlPriceService>();
// services.Decorate<IPriceService, CachingPriceService>();   // Scrutor
```

**Adapter: "the interface I have doesn't match the one I need."** Translate a third-party or legacy API (SOAP client, vendor SDK) into your own interface, so the rest of the code never sees vendor types. This is also your seam for testing and for swapping vendors later.

**How to tell them apart:** Decorator keeps the *same* interface and adds behaviour. Adapter *changes* the interface. Strategy swaps the *algorithm*. Factory decides *which object* to build. Avoid forcing a pattern: three lines of `if` that never change don't need a Strategy hierarchy.

**Real-world example**

Factory: choosing a
carrier client such as FedEx or UPS from a shipment's carrier code.
Strategy: country-specific tax or shipping-fee rules selected by key.
Decorator: wrapping an IPaymentGateway with logging, retry and caching
decorators, which libraries like Scrutor make easy in .NET DI. Adapter:
putting a legacy SOAP credit-check service behind a modern ICreditCheck
interface.

**Worked example.** A factory selects a payment implementation, a strategy calculates fees and a decorator records timing around it.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `design patterns, Factory, Strategy, Decorator, Adapter, composition`

**Follow-ups:**

-   How does ASP.NET Core use the Decorator pattern?
-   When would you replace a switch statement with Strategy?
-   How does an Adapter help when integrating a third-party SDK?

## architecture-003 --- Explain Clean Architecture.

**question_id:** `architecture-003`\
**topic_id:** `architecture`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain Clean Architecture.

**Answer**

Clean Architecture (and the closely related Onion and Hexagonal, or Ports and Adapters, styles) arranges code so that **dependencies point inward, toward the business rules**. The rules never reference frameworks, databases or UI.

**Typical .NET layout:**
- **Domain:** entities, value objects and invariants. It has no EF Core, no ASP.NET and no NuGet beyond the BCL.
- **Application:** use cases such as `PlaceOrderHandler`, plus the *interfaces it needs* (`IOrderRepository`, `IPaymentGateway`, `IClock`). It references only Domain.
- **Infrastructure:** EF Core `DbContext`, repositories, HTTP clients and message publishers. It implements Application's interfaces and references Application.
- **Presentation / API:** controllers or minimal APIs. It maps HTTP to use cases and is the composition root where DI wires interfaces to implementations.

The key idea is **dependency inversion at the project level**. Application *owns* `IPaymentGateway`, and Infrastructure *implements* it, so the compile-time reference points from the outside in. A build-time check, such as an architecture test using NetArchTest or project-reference rules, keeps it that way.

**What you gain:** use cases can be unit-tested with fakes, infrastructure can be replaced (SQL to Cosmos, SendGrid to ACS) without touching the rules, and the rules are readable without framework noise.

**Common mistakes:**
- Four projects for a CRUD app, where every call passes through a controller, a service, a repository and EF with no logic anywhere.
- Repository interfaces that simply mirror `DbSet` while still leaking `IQueryable`.
- An anemic Domain, where all rules live in handlers and entities are just property bags.
- Mapping the same object four times between layers.

A pragmatic variant is **vertical slices**: one folder per feature, still with domain rules free of infrastructure. Apply the full layering where the business logic is complex enough to deserve protection.

**Real-world example**

In an Order
service the Domain and Application layers define IOrderRepository and
know nothing about EF Core or HTTP, while Infrastructure implements it,
so moving from SQL Server to PostgreSQL touched only Infrastructure.
Over-applied to a simple CRUD admin tool, the same structure becomes
five projects of pass-through classes, which is waste.

**Official documentation**

- [Application architectures](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures)

**Keywords:** `Clean Architecture, dependency rule, domain layer, application layer, infrastructure, ports and adapters`

**Follow-ups:**

-   When is Clean Architecture too much structure for a service?
-   Where does EF Core belong, and can the domain reference it?
-   How do you stop the application layer turning into pass-through code?

## architecture-004 --- Is the Repository and Unit of Work pattern needed on top of EF Core, and what about MediatR?

**question_id:** `architecture-004`\
**topic_id:** `architecture`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Is the Repository and Unit of Work pattern needed on top of EF Core, and
what about MediatR?

**Answer**

DbContext already implements repository and unit-of-work behavior, so a
generic repository over it often adds no value and hides useful EF
features. A repository is worth it when it expresses domain-specific
queries or aggregate persistence and isolates infrastructure. Mediator
libraries help with vertical slices and pipeline behaviors but add
indirection, and some libraries have moved to commercial licensing, so
evaluate cost and need.

**Real-world example**

a team with a generic
IRepository of T wrapping DbContext still needed to write raw queries
and Include chains, spreading EF details through the services; replacing
it with focused query classes and an aggregate-specific IOrderRepository
reduced code and made tests clearer.

**Official documentation**

- [EF Core](https://learn.microsoft.com/en-us/ef/core/)
- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:**
`repository pattern, unit of work, EF Core, DbContext, MediatR, abstraction cost`

**Follow-ups:**

-   When does a repository over EF Core add real value?
-   What do you lose when you hide IQueryable behind a repository?
-   When is MediatR more ceremony than benefit?

## architecture-005 --- What are the twelve-factor app principles and common architecture anti-patterns to avoid?

**question_id:** `architecture-005`\
**topic_id:** `architecture`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are the twelve-factor app principles and common architecture
anti-patterns to avoid?

**Answer**

**The twelve factors, in practical terms for a .NET service:**
1. *One codebase* per deployable, tracked in Git, deployed to many environments.
2. *Explicit dependencies:* NuGet and package references with a lock file. Don't rely on something installed on the server, such as the GAC or a machine-wide tool.
3. *Config in the environment:* `IConfiguration` from environment variables or Key Vault, never a different build per environment.
4. *Backing services as attached resources:* SQL, Redis and Service Bus are URLs or connection strings that can be swapped without a code change.
5. *Build, release, run separated:* an immutable artifact (a container image digest) plus config makes a release.
6. *Stateless processes:* no in-memory session or local files that matter. State lives in a database or cache.
7. *Port binding:* Kestrel serves HTTP itself, without depending on IIS being configured.
8. *Concurrency:* scale out by adding processes or replicas.
9. *Disposability:* fast startup and graceful shutdown that honours SIGTERM and finishes in-flight work.
10. *Dev/prod parity:* the same backing service types locally, via Docker Compose or Aspire.
11. *Logs as event streams:* write structured logs to stdout and let the platform collect them.
12. *Admin processes as one-off tasks:* migrations run as a job using the same image, not as a manual script.

**Anti-patterns to name and explain:**
- **God class or god service:** one type that changes for every feature.
- **Anemic domain model:** entities with only getters and setters, and every rule in services.
- **Shared database between services:** schema changes become cross-team releases. This is a distributed monolith.
- **Premature abstraction:** interfaces and generic repositories with one implementation and no variation.
- **Golden hammer:** Kafka, microservices or Kubernetes for everything.
- **Big-bang rewrite:** prefer the strangler-fig pattern, migrating route by route.
- **Chatty, synchronous call chains** where availability multiplies downward: five services at 99.9% each give about 99.5% end to end.

**Real-world example**

an app storing user sessions and uploaded files on
local disk broke when it scaled to three instances; moving sessions to
Redis, uploads to Blob Storage and settings to environment variables
made it horizontally scalable and let Kubernetes restart instances
freely.

**Official documentation**

- [The Twelve-Factor App](https://12factor.net/)

**Keywords:**
`twelve-factor app, configuration, statelessness, disposability, anti-patterns, shared database`

**Follow-ups:**

-   Which twelve-factor principle is most often broken in .NET apps?
-   Why is a shared database between services an anti-pattern?
-   How do you make a web app disposable and quick to start?


## architecture-incident-01 --- Domain tests need a live email server

**question_id:** `architecture-incident-01`\
**topic_id:** `architecture`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Domain tests need a live email server. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
smtp.send(receipt)
```

**Answer**

**Cause.** Business decisions are coupled to transport availability.

**Correction.** Return a domain event and dispatch through an adapter after durable commit.

**What happens.** The domain method that approves a claim calls `smtp.send(receipt)` directly. Unit tests for the approval *rules* now need a reachable SMTP server, so they're slow and flaky, or skipped. Worse, in production an SMTP outage throws inside the business transaction. Either the approval rolls back because email is down, or the email is sent and then the transaction fails, so the customer gets a receipt for something that wasn't saved.

**Safer design.**

```csharp
// Domain: decides, records an event, no I/O
public void Approve() { Status = Approved; AddEvent(new ClaimApproved(Id, CustomerEmail)); }

// Application: commit, then dispatch through an adapter
await db.SaveChangesAsync(ct);                          // ClaimApproved written to the outbox in the same transaction
// Outbox relay -> ClaimApprovedHandler -> INotificationSender (SMTP / ACS adapter), with retries
```

Domain tests assert `claim.Events` contains `ClaimApproved` with no network access. Email failures are retried by the outbox relay and never roll back the approval.

**Regression check** — Exercise the decision with no network. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Design principles](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/architectural-principles)

**Keywords:** `Clean Architecture, SOLID and Design Patterns, scenario, email, server`

**Follow-ups:**

- What changes if the email provider rejects a committed receipt?
- What would the caller observe during partial failure?

# TOPIC --- CQRS, DDD, Saga and Event-Driven Architecture

**topic_id:** `ddd`\
**priority:** `Strong`\
**category:** `Interview`

## ddd-001 --- What is CQRS?

**question_id:** `ddd-001`\
**topic_id:** `ddd`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is CQRS?

**Answer**

**CQRS (Command Query Responsibility Segregation)** uses *different models* for changing state and for reading it.

- **Command side:** handles intentions such as `PlaceOrder` or `CancelOrder`. It loads an aggregate, enforces invariants and saves, so it's optimised for **consistency and business rules**. It returns little, such as an id or a success result.
- **Query side:** returns DTOs shaped for a screen or API, with no business rules, so it's optimised for **reads**. It can use Dapper, raw SQL, views or a denormalised read store, and it skips change tracking.

**Levels of CQRS, from cheap to expensive:**
1. *Separate code paths, same database:* command handlers use EF Core aggregates, and query handlers use `AsNoTracking` projections or Dapper. This is the most common form and costs almost nothing.
2. *Separate read tables or views* in the same database, updated in the same transaction or by triggers or indexed views.
3. *Separate read store* (Cosmos DB, Elasticsearch, a Redis projection) updated asynchronously from events. This brings **eventual consistency**: a user may not see their own write for a moment, so the UI needs to handle that, for example by returning the new state from the command or polling.

```csharp
// Command: rules + aggregate
public async Task Handle(PlaceOrder cmd, CancellationToken ct)
{
    var order = Order.Place(cmd.CustomerId, cmd.Lines);   // invariants inside the aggregate
    db.Orders.Add(order);
    await db.SaveChangesAsync(ct);
}
// Query: flat projection, no tracking, no rules
public Task<List<OrderSummaryDto>> Handle(GetMyOrders q, CancellationToken ct) =>
    db.Orders.AsNoTracking().Where(o => o.CustomerId == q.CustomerId)
      .Select(o => new OrderSummaryDto(o.Id, o.PlacedAt, o.Total, o.Status)).ToListAsync(ct);
```

**Misconceptions to correct:**
- CQRS does **not** require two databases, a message bus, MediatR or event sourcing. Event sourcing pairs well with CQRS but is a separate decision.
- It suits complex domains or very uneven read/write loads. It's overkill for simple CRUD, where one model is fine.

**Real-world example**

A retail order system uses an EF Core command model with
business rules for PlaceOrder and a denormalized read model (a SQL view,
or a document store) for the My Orders screen, updated through events;
no event sourcing is involved. Banks use event sourcing for ledgers
where an auditable history matters, but that is a separate decision from
CQRS.

**Official documentation**

- [CQRS pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs)
- [Domain-driven design](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/)

**Keywords:** `CQRS, commands, queries, read models, write model, eventual consistency`

**Follow-ups:**

-   When is CQRS overkill for a service?
-   Must CQRS use separate databases?
-   How do you handle a user reading their own write when the read model lags?

## ddd-002 --- Explain Saga.

**question_id:** `ddd-002`\
**topic_id:** `ddd`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain Saga.

**Answer**

A **saga** manages a business process that spans several services, each with its own database, where a single ACID transaction is impossible. Each step is a **local transaction**. If a later step fails, earlier steps are undone by **compensating actions**, which are *new* business operations such as a refund or a released reservation, not database rollbacks.

**Example, order placement:** reserve stock (Inventory), then charge the card (Payments), then create the shipment (Shipping). If payment is declined, the compensation is to *release the stock reservation*. If shipping fails after payment, the compensation is to *refund the payment, then release the stock*.

**Two coordination styles:**
- **Choreography:** each service reacts to events and emits its own: `OrderPlaced`, then Inventory reserves and publishes `StockReserved`, then Payments charges, and so on. There's no central coordinator and coupling is low, but the overall flow is implicit and hard to follow once there are more than 3–4 steps.
- **Orchestration:** a coordinator (a state machine) sends commands and tracks state: "reserve", wait for "reserved", then "charge". The flow is explicit, timeouts are handled in one place, and it's easier to monitor. In .NET you'd use MassTransit state machines, NServiceBus sagas, Durable Functions or Temporal.

**What makes sagas correct in production:**
- **Idempotent steps and compensations**, because messages are redelivered. Refunding twice is a real incident.
- The **outbox pattern**, so "save state + publish message" is atomic.
- **Timeouts:** if Payments never answers, the saga must decide whether to retry, compensate or escalate.
- **Semantic locks or pending states** (`Order.Status = PendingPayment`), because other operations can see intermediate state. Sagas give you no isolation.
- Some steps **can't be compensated**, such as an email already sent or goods already shipped. Order the steps so irreversible ones come last, and use "pivot" steps deliberately.
- Persist saga state, and have an operator dashboard or dead-letter path for sagas stuck in compensation.

**Real-world example**

A travel-booking saga reserves a flight,
then a hotel, then charges the card; if the hotel step fails it cancels
the flight reservation and releases the payment hold as compensations.
In MassTransit this is a state-machine saga with its state persisted in
SQL, and the airline's cancel call itself needs retries and idempotency.

**Worked example.** If payment fails after inventory reservation, release that reservation once even if compensation is retried.

**Official documentation**

- [Saga pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/saga)
- [Domain-driven design](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/)

**Keywords:** `saga, orchestration, choreography, compensating transactions, long-running workflows, state machine`

**Follow-ups:**

-   When would you choose orchestration over choreography?
-   What makes a compensating action different from a rollback?
-   How do you handle a saga step that times out with an unknown result?

## ddd-003 --- What is a bounded context?

**question_id:** `ddd-003`\
**topic_id:** `ddd`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is a bounded context?

**Answer**

A **bounded context** is an explicit boundary inside which one domain model and its language (the *ubiquitous language*) are consistent. The same word can mean different things in different contexts, and that's correct, not duplication to remove.

**Example: "Customer" in a retailer.**
- *Sales:* a buyer with a cart, a price tier and a credit limit.
- *Shipping:* a delivery address, delivery windows and a carrier preference.
- *Support:* tickets, contact history and an SLA tier.
- *Billing:* a legal entity, a tax id and payment methods.

One shared `Customer` class with 80 properties that every team edits is the classic failure. Every change becomes a cross-team negotiation. With bounded contexts, each context has its own `Customer` model keyed by the same `CustomerId`, and they exchange only what they need through events or APIs.

**How contexts relate (context mapping):**
- *Shared kernel:* a small, jointly owned model, used rarely.
- *Customer/supplier:* the upstream team accommodates the downstream team's needs.
- *Conformist:* downstream accepts the upstream model as it is.
- *Anti-corruption layer (ACL):* downstream translates an upstream or legacy model into its own terms, so the legacy model doesn't leak in. This is very common around ERP or mainframe integrations.
- *Published language:* well-defined integration events or contracts.

**Why it matters architecturally:** bounded contexts are the best starting point for **module or microservice boundaries**. Each context owns its data, and other contexts never join its tables. Boundaries are found through language: when the same term starts needing `if` statements per department, you're crossing a context. Event storming workshops are a practical way to discover them.

Apply full tactical DDD (aggregates, domain events) only inside complex core contexts. Supporting contexts can be plain CRUD.

**Real-world example**

In an e-commerce company, Product means a catalog entry with
images in Catalog, a stock-keeping unit with quantities in Inventory and
a priced line item in Billing. Forcing one shared Product class across
all three created coupling where every change needed every team; each
context owning its own model and exchanging events or APIs removed that.

**Worked example.** Sales can treat a customer as a buyer while shipping needs a delivery destination. The same ID need not imply the same model.

**Official documentation**

- [Domain-driven design](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/)

**Keywords:** `bounded context, ubiquitous language, context map, domain model, team boundaries`

**Follow-ups:**

-   How do you discover bounded contexts in an existing monolith?
-   How do two contexts with different meanings of 'customer' integrate?
-   What is an anti-corruption layer for?

## ddd-004 --- What is event sourcing and what are its trade-offs?

**question_id:** `ddd-004`\
**topic_id:** `ddd`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is event sourcing and what are its trade-offs?

**Answer**

Event sourcing stores the sequence of domain events as the source of
truth and rebuilds current state by replaying them, often with
snapshots. It gives a complete audit trail, temporal queries and natural
integration events, but adds complexity: event versioning, eventual
consistent read models, harder ad-hoc querying and a learning curve. Use
it where history is a business requirement.

**Real-world example**

a
trading ledger records Deposited and Withdrawn events so auditors can
reconstruct any balance at any moment, while a product catalog used
plain CRUD because nobody needs its history; a team that event-sourced
everything spent months managing schema changes for events that already
existed in production.

**Worked example.** Replay a deposit of 50 and withdrawal of 20 into an empty projection. The rebuilt balance should be 30.

**Official documentation**

- [Event sourcing](https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing)
- [Domain-driven design](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/)

**Keywords:**
`event sourcing, event store, projections, snapshots, event versioning, audit trail`

**Follow-ups:**

-   How do you change the schema of events that are already stored?
-   When do you need snapshots?
-   How do you fix a bug in historical data when events are immutable?

## ddd-005 --- How do you design aggregates, and what is the difference between domain events and integration events?

**question_id:** `ddd-005`\
**topic_id:** `ddd`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you design aggregates, and what is the difference between domain
events and integration events?

**Answer**

**Aggregate:** a cluster of objects treated as one unit for changes, with a single **aggregate root** that is the only entry point. The root enforces **invariants**, rules that must always be true after every transaction. Example: an `Order` with `OrderLines`, where the total must equal the sum of lines and you can't add lines after shipping.

**Design rules (Vernon's):**
1. **Model true invariants inside the boundary.** If two things must be consistent *immediately*, they belong in one aggregate.
2. **Keep aggregates small.** Big aggregates cause lock contention and concurrency conflicts, and they load huge object graphs.
3. **Reference other aggregates by id**, as in `CustomerId`, not a `Customer` navigation you can modify.
4. **Change one aggregate per transaction.** Other aggregates are updated *eventually* through domain events.

```csharp
public sealed class Order
{
    private readonly List<OrderLine> _lines = [];
    public IReadOnlyList<OrderLine> Lines => _lines;
    public OrderStatus Status { get; private set; }
    public void AddLine(Sku sku, int qty, Money price)
    {
        if (Status != OrderStatus.Draft) throw new DomainException("Order is not editable.");
        _lines.Add(new OrderLine(sku, qty, price));
        AddDomainEvent(new OrderLineAdded(Id, sku, qty));
    }
}
```

Use optimistic concurrency (`rowversion`) on the root so two concurrent edits don't silently overwrite each other.

**Domain events vs integration events:**

| | Domain event | Integration event |
|---|---|---|
| Scope | Inside one bounded context | Crosses contexts or services |
| Transport | In-process, often dispatched in `SaveChanges` | Message broker |
| Contract | Can change freely with the model | **Versioned, stable public contract** with minimal data |
| Consistency | Same transaction or right after it | Eventual, via the **outbox** so the publish can't be lost |
| Example | `OrderLineAdded`, which updates a loyalty counter | `OrderPlaced { OrderId, CustomerId, Total }` for Shipping and Billing |

A common flow is that a domain-event handler translates the event into an integration event written to the outbox in the same transaction, and a relay publishes it afterward.

**Real-world example**

an Order aggregate owns its OrderLines and enforces
a maximum total, while the Customer is referenced by CustomerId;
OrderPlaced is a domain event that updates loyalty points in-process and
is translated into a versioned OrderPlacedIntegrationEvent for Shipping,
so internal refactoring does not break other teams.

**Official documentation**

- [Domain-driven design](https://learn.microsoft.com/en-us/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/)

**Keywords:**
`aggregates, invariants, aggregate root, domain events, integration events, consistency boundary`

**Follow-ups:**

-   How large should an aggregate be?
-   How do you publish integration events reliably from an aggregate change?
-   Why should aggregates reference each other by ID?


## ddd-incident-01 --- A negative reservation increases availability

**question_id:** `ddd-incident-01`\
**topic_id:** `ddd`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A negative reservation increases availability. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
available -= requested
```

**Answer**

**Cause.** The aggregate accepts an invalid quantity.

**Correction.** Enforce positive quantity and available capacity before mutation.

**What happens.** `available -= requested` with `requested = -5` gives `available = 10 - (-5) = 15`. The "reservation" *creates* stock. With `requested = 50` against 10 available, the result is `-40`, which is oversold. Validation happens only in the UI, or not at all, so any API client, import or bug can break the invariant.

**Safer design.** The aggregate guards its own invariants:

```csharp
public Reservation Reserve(int requested)
{
    if (requested <= 0) throw new DomainException("Quantity must be positive.");
    if (requested > Available) throw new DomainException($"Only {Available} available.");
    Available -= requested;
    return new Reservation(Id, requested);
}
```

Consider a `Quantity` value object that can't be constructed with a value ≤ 0, so invalid values can't even reach the method. For concurrency, protect the aggregate with an optimistic concurrency token, or use a conditional update (`... WHERE Available >= @requested`), so two parallel reservations can't both pass the check.

**Regression check** — Try negative and excessive quantities and verify unchanged state. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [CQRS pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs)

**Keywords:** `CQRS, DDD, Saga and Event-Driven Architecture, scenario, increases, availability`

**Follow-ups:**

- What changes if two valid reservations race?
- What would the caller observe during partial failure?

# TOPIC --- System Design and Scalability

**topic_id:** `system-design`\
**priority:** `Core`\
**category:** `Interview`

## system-design-001 --- Design a .NET API capable of very high traffic.

**question_id:** `system-design-001`\
**topic_id:** `system-design`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Design a .NET API capable of very high traffic.

**Answer**

First clarify traffic shape and latency requirements. A generic
architecture can use an edge layer, API gateway, horizontally scaled
stateless .NET instances, Redis where justified, SQL/NoSQL, and a
message broker for asynchronous work. The database is often the limiting
resource, so query/index optimization, connection capacity, read scaling
and partitioning need consideration. Rate limiting, backpressure,
observability, autoscaling and failure isolation complete the design.

**Numbers that make the answer concrete.** For example, 50,000 requests per second at peak with a 100 ms p99 target:
- **Edge:** a CDN or Front Door for static content and cacheable GETs. Even an 80% cache hit rate removes most of the load.
- **API tier:** a stateless ASP.NET Core instance can do several thousand simple requests per second. Plan about 20–30 instances with headroom, autoscaled on requests per second or CPU, spread across zones.
- **Data:** a single SQL primary might handle 10–20k simple queries per second. Use Redis for hot reads (about 100k+ ops/s), read replicas for read-heavy queries, and partition or shard by tenant or customer once writes outgrow one node.
- **Async:** move non-critical work (emails, analytics, search indexing) to a queue so the request path stays short.
- **Protection:** rate limits per client, bounded queues with backpressure, timeouts and circuit breakers, and load shedding (return 503 early rather than timing out late).
- **Proof:** load test to 2× the expected peak, and watch p99, pool saturation and database CPU.

**Real-world example**

IRCTC's Tatkal rush and Flipkart's big sale events
illustrate the traffic shape such designs must survive: a virtual
waiting room or queue at the edge, a CDN for static content, autoscaled
stateless API instances, Redis for hot reads and strict rate limits.
Stack Overflow, by contrast, has publicly described serving huge traffic
from a small number of well-tuned servers, showing that efficiency
matters before scale-out.

**Official documentation**

- [Capacity planning](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/capacity-planning)

**Keywords:** `high traffic, horizontal scaling, caching, CDN, statelessness, database scaling, load balancing`

**Follow-ups:**

-   What is usually the first bottleneck when traffic grows tenfold?
-   How do you scale reads without changing the write path?
-   How do you load test before a known traffic peak?

## system-design-002 --- Horizontal versus vertical scaling?

**question_id:** `system-design-002`\
**topic_id:** `system-design`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Horizontal versus vertical scaling?

**Answer**

Vertical scaling increases resources on one instance; horizontal scaling
adds instances. Stateless APIs are usually easier to scale horizontally
because requests can be distributed across instances. Databases are
harder because consistency and transaction requirements complicate
distribution. Scaling should follow the bottleneck instead of applying
the same strategy to every component.

**Concrete trade-offs:**

| | Vertical (scale up) | Horizontal (scale out) |
|---|---|---|
| How | Bigger VM or SKU: 4 → 16 vCPU | More instances behind a load balancer |
| Code changes | None | App must be stateless (no in-memory session, local files or in-process locks) |
| Limit | The largest SKU, and cost rises steeply near the top | Shared bottlenecks: database, cache, locks |
| Availability | Still one box, which is a single point of failure | Survives instance loss, with rolling deploys |
| Downtime to scale | Often a restart | Usually none (autoscale) |

Databases usually scale **up first** (bigger SKU), then **out for reads** (replicas), and only then **out for writes** (sharding), because each step adds consistency complexity. A good answer names the bottleneck first. Adding API instances doesn't help if SQL is at 100% CPU, and can make it worse by opening more connections.

**Real-world example**

A stateless
catalog API is scaled horizontally from 3 to 30 Pods before a sale, but
the single SQL primary becomes the bottleneck, so the team adds read
replicas and caching and later partitions the heaviest tables by tenant.
Moving to a larger Azure SQL tier is the quick vertical fix for a
stateful database, but it has a ceiling.

**Worked example.** A larger server adds capacity to one instance. More replicas also require routing and shared state decisions.

**Official documentation**

- [Capacity planning](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/capacity-planning)

**Keywords:** `horizontal scaling, vertical scaling, stateless services, load balancing, database scaling`

**Follow-ups:**

-   Which parts of a typical web app cannot scale horizontally without redesign?
-   When is scaling up the cheaper and safer choice?
-   How do sticky sessions limit horizontal scaling?

## system-design-003 --- Explain CAP theorem correctly.

**question_id:** `system-design-003`\
**topic_id:** `system-design`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain CAP theorem correctly.

**Answer**

**The correct statement:** when a **network partition** happens, so nodes can't talk to each other, a distributed data store must choose between:
- **Consistency (C, meaning linearizability):** every read sees the latest write. Nodes on the minority side must **refuse** requests (return errors) rather than serve possibly stale data.
- **Availability (A):** every non-failed node still answers. Both sides keep accepting reads and writes, so they may **diverge** and must reconcile later.

**P isn't optional.** Networks *will* partition, so "CA" isn't a real choice for a distributed system. "Pick two of three" is the popular misreading.

**Examples:**
- *CP:* ZooKeeper, etcd and Consul (consensus via Raft or Paxos; the minority partition stops accepting writes), and a SQL Server Always On availability group with synchronous commit, where a failover needs quorum.
- *AP:* Cassandra and DynamoDB with eventually consistent reads, and DNS. They stay up, may return stale data, and resolve conflicts with last-writer-wins, vector clocks or CRDTs.
- Many systems are **tunable** per request. Cosmos DB offers five consistency levels from Strong to Eventual. Cassandra has `QUORUM` versus `ONE`.

**PACELC adds the everyday trade-off:** *if* there's a Partition, choose A or C; *Else*, choose **Latency or Consistency**. Even without failures, strong consistency across regions costs round-trips. Cosmos DB with Strong consistency across regions has higher write latency than with Session consistency.

**How to use this in a design answer:** decide *per operation*. Seat booking, account balances and unique usernames need consistency, so a partitioned node should reject rather than double-book. A product catalogue, view counts and recommendations can serve stale data and stay available. Then name the mechanism: quorum writes, a single-writer region, or conflict resolution.

**Real-world example**

GitHub's
October 2018 incident began with a very brief network partition between
its US East Coast data center and its East Coast hub; MySQL clusters
failed over to the West Coast and the two sides diverged, and restoring
consistent data took about a day. A bank's ledger chooses consistency
and rejects writes during a partition, while a social feed chooses
availability and shows slightly stale data.

**Official documentation**

- [Consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels)

**Keywords:** `CAP theorem, network partitions, consistency, availability, PACELC, trade-offs`

**Follow-ups:**

-   What does PACELC add to CAP?
-   Which systems you have used chose availability over consistency, and how did that show?
-   Why is 'pick two of three' a misleading summary of CAP?

## system-design-004 --- Design a URL shortener.

**question_id:** `system-design-004`\
**topic_id:** `system-design`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Design a URL shortener.

**Answer**

Clarify scale (for example 100 million new URLs per month and a 100 to 1
read to write ratio). Generate a short unique code, using a counter or
distributed ID service encoded in base62 or a random code with a
collision check, store the mapping in a key-value or SQL store, and
serve redirects through a CDN and cache because reads dominate. Add
expiry, analytics through asynchronous events, abuse and malware checks
and rate limiting.

**Real-world example**

Bitly-style services use a 301 or
302 redirect and aggregate click counts asynchronously through a queue
so the redirect path stays within milliseconds; a hot link that goes
viral is served from the cache and CDN rather than the database.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `URL shortener, ID generation, base62, key-value store, caching, redirects, analytics`

**Follow-ups:**

-   How do you generate short codes without collisions across servers?
-   Would you return 301 or 302, and how does that affect analytics?
-   How do you stop the service being used for phishing links?

## system-design-005 --- Design a notification system for email, SMS and push.

**question_id:** `system-design-005`\
**topic_id:** `system-design`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Design a notification system for email, SMS and push.

**Answer**

Accept notification requests through an API or events, store them with
an idempotency key, put them on queues per channel, and use workers that
apply user preferences, templates, rate limits and provider-specific
retries. Handle provider failover, delivery status callbacks,
dead-letter queues and opt-outs.

**Concrete design points:**
- **Data model:** `Notification(Id, UserId, TemplateId, Payload, Channel, Status, IdempotencyKey)` with a unique key on `IdempotencyKey`, so a repeated event doesn't send twice.
- **Fan-out:** one request becomes one message per channel on separate queues (`email`, `sms`, `push`), so an SMS provider outage doesn't block email.
- **Workers:** check preferences, opt-outs and quiet hours, render templates with localization, call the provider, and store the provider message id.
- **Provider resilience:** a retry with backoff on 5xx and 429, a circuit breaker per provider, and failover to a secondary provider (for example SendGrid to ACS, or Twilio to Vonage) for critical messages.
- **Rate limits:** per user (no more than 3 SMS an hour) and per provider quota.
- **Feedback:** delivery, bounce and complaint webhooks update the status. Hard bounces disable the address.
- **Priorities:** OTP and security messages go through a separate high-priority queue so marketing blasts can't delay them.

**Real-world example**

an e-commerce
order-shipped message goes to a topic, the email worker uses SendGrid
with a fallback provider, SMS is throttled per country, push uses FCM
and APNs, and marketing emails go through a separate lower-priority
queue so a campaign to 5 million users cannot delay one-time passwords.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:**
`notification system, email, SMS, push, queues, user preferences, retries, rate limits`

**Follow-ups:**

-   How do you avoid sending the same notification twice?
-   How do you respect quiet hours and user preferences?
-   How would you handle a provider outage for SMS?

## system-design-006 --- Design a flash-sale or ticket-booking system.

**question_id:** `system-design-006`\
**topic_id:** `system-design`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Design a flash-sale or ticket-booking system.

**Answer**

The main problems are a huge burst of traffic and contention on a small
amount of inventory. Use a virtual waiting room or queue at the edge,
cache static content, make inventory reservation atomic with short
expiring holds, process payment asynchronously with idempotency, protect
the database with rate limits and keep strong consistency only where
overselling matters.

**Concrete mechanics:**
- **Waiting room:** at 10:00, 500,000 users arrive for 10,000 tickets. An edge queue (Azure Front Door rules or a queue-it style token) admits users at the rate the backend can handle, for example 2,000 a minute, with signed admission tokens.
- **Atomic holds:** `UPDATE Seats SET HeldBy=@user, HoldExpires=now()+10min WHERE SeatId=@s AND (HeldBy IS NULL OR HoldExpires < now())`, then check rows affected. For general-admission counts, use Redis `DECR` or a Lua script on `stock:event42`, falling back if the result goes below 0.
- **Payment:** asynchronous, with an idempotency key. Confirm the seat on success. On timeout, the hold expires and the seat returns to the pool.
- **Read path:** cache event pages and seat maps (slightly stale is fine). Only the final reservation needs strong consistency.
- **Protection:** per-user and per-IP rate limits, bot protection, and one active hold per user.
- **Test:** load test with 10× the expected users, and assert that confirmed tickets never exceed capacity.

**Real-world example**

in large Indian sale events and
railway Tatkal windows, systems queue users and limit concurrent buyers;
a design that lets every request hit a single inventory row creates lock
contention, while pre-allocated stock buckets or a Redis counter
combined with a durable reservation record scale better.

**Worked example.** Two buyers can view the final seat. Only one conditional reservation should acquire it before the hold expires.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `flash sale, ticket booking, inventory reservation, queues, overselling, hot rows, fairness`

**Follow-ups:**

-   How do you stop a single hot row becoming the bottleneck?
-   How long should a reservation be held, and what releases it?
-   How do you keep bots from buying all the tickets?

## system-design-007 --- How would you do a back-of-the-envelope capacity estimate for a system?

**question_id:** `system-design-007`\
**topic_id:** `system-design`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you do a back-of-the-envelope capacity estimate for a system?

**Answer**

Convert business numbers into rates and sizes: daily users times actions
gives requests per day, divide by 86,400 for average requests per
second, multiply by a peak factor (often 3 to 10), and estimate payload
size and storage growth. Then compare with what one instance or database
can handle to size the system and find bottlenecks. State assumptions
and refine them.

**Real-world example**

2 million daily users making 20
requests each is 40 million requests per day, about 460 per second on
average and perhaps 2,000 at peak; with 10 KB responses that is about 20
MB per second outbound, which suggests a handful of API instances and a
database or cache design that can serve the read share.

**Worked example.** At 100 writes per second and 1 KB per write, raw storage grows by about 8.64 GB per day before replication.

**Official documentation**

- [Capacity planning](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/capacity-planning)

**Keywords:**
`capacity estimation, back-of-the-envelope, QPS, storage growth, bandwidth, peak factor`

**Follow-ups:**

-   Which numbers do you ask the interviewer for before estimating?
-   How do you turn daily volume into peak QPS?
-   Which estimate usually changes the design the most?


## system-design-incident-01 --- A short URL redirects to a different customer

**question_id:** `system-design-incident-01`\
**topic_id:** `system-design`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A short URL redirects to a different customer. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
links[short_code] = target
```

**Answer**

**Cause.** A random collision overwrites an existing mapping.

**Correction.** Use a unique key and retry collisions with a bounded attempt budget.

**What happens.** Short codes are random, for example 6 base-62 characters, about 56.8 billion values. By the birthday bound, a collision becomes likely after a few hundred thousand links. `links[short_code] = target` is an *upsert*, so a new link with a colliding code **overwrites** customer A's mapping, and A's printed QR codes now redirect to customer B's site.

**Safer design.**

```sql
CREATE TABLE Links (Code varchar(10) PRIMARY KEY, Target nvarchar(2048) NOT NULL, OwnerId int NOT NULL);
-- INSERT only; a duplicate-key error means collision -> generate a new code and retry (max ~5 attempts, then alert)
```

Alternatives that avoid collisions entirely: encode a unique sequence id as base-62, or hand out pre-generated id ranges to each app instance. Also make links immutable once created. Changing a target should be an explicit, authorized edit, not a side effect of creating a link.

**Regression check** — Force a repeated code and preserve the original link. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Capacity planning](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/capacity-planning)

**Keywords:** `System Design and Scalability, scenario, different, customer`

**Follow-ups:**

- What changes if the same user requests the same URL twice?
- What would the caller observe during partial failure?

# TOPIC --- Performance Engineering

**topic_id:** `performance`\
**priority:** `Strong`\
**category:** `Interview`

## performance-001 --- How do you systematically optimize a slow .NET application?

**question_id:** `performance-001`\
**topic_id:** `performance`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you systematically optimize a slow .NET application?

**Answer**

Measure first. Establish the affected workflow, load and latency
percentile, then determine whether the bottleneck is CPU, memory, I/O,
SQL, network or a dependency. Use traces, metrics, logs and profiling.
Common fixes include better SQL/indexes, fewer round trips, projection,
caching, async I/O, batching and reduced allocation. Re-test after the
change; an optimization without measurement is speculation.

**Concrete tools per question:**
- *Where is time spent across services?* Distributed traces (OpenTelemetry, Application Insights) with span breakdowns.
- *Is the process healthy?* `dotnet-counters monitor` for CPU, GC heap, Gen 2 count, thread-pool queue length and exceptions per second.
- *Which code is hot?* `dotnet-trace collect` viewed in PerfView or Speedscope, or the Visual Studio profiler, for CPU stacks and allocations.
- *Which SQL is slow?* Query Store, actual plans, and the EF Core logged SQL with timings.
- *Is a micro-optimization real?* BenchmarkDotNet with `[MemoryDiagnoser]`.

**Workflow:**
1. Define the target, for example p95 under 300 ms at 500 requests per second.
2. Reproduce under load with k6 or Azure Load Testing.
3. Fix the single biggest contributor.
4. Re-measure.
5. Stop when you hit the target.

Typical wins in order of frequency are fewer database round trips, better indexes, less data fetched, caching, async I/O, and only then code-level tuning.

**Real-world example**

A quote-generation API had a four-second p95. Application
Insights and dotnet-trace showed most of the time in one SQL query and
in serializing a large object graph, not in slow C#. A covering index
and a trimmed DTO delivered the main gain, and BenchmarkDotNet was used
only for the final hot path; micro-optimizing the C# first would have
changed nothing.

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:**
`performance tuning, profiling, measurement, hot paths, dotnet-counters, dotnet-trace, BenchmarkDotNet`

**Follow-ups:**

-   How do you decide what to optimise first?
-   Why should you measure in an environment close to production?
-   How do you prove an optimisation actually helped?

## performance-002 --- What is thread-pool starvation?

**question_id:** `performance-002`\
**topic_id:** `performance`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is thread-pool starvation?

**Answer**

Thread-pool starvation occurs when worker threads are occupied by
blocking work while more work waits for available threads. Common causes
include synchronous blocking on async operations with Result/Wait and
long-running synchronous work in request paths. The result can be severe
latency even without maximum CPU. Remove unnecessary blocking and use
asynchronous I/O where supported.

**Example and diagnosis.**

```csharp
// Each request blocks a pool thread for the full duration of the HTTP call
public IActionResult Get() => Ok(_client.GetStringAsync(url).Result);   // sync-over-async

// Fix: async all the way
public async Task<IActionResult> Get(CancellationToken ct) => Ok(await _client.GetStringAsync(url, ct));
```

**How it looks:** throughput collapses and latency jumps from 50 ms to many seconds, while **CPU stays low**. `dotnet-counters` shows `ThreadPool Queue Length` growing and `ThreadPool Thread Count` climbing slowly. The pool injects roughly one or two threads per second once it's starved. A dump (`dotnet-dump analyze`, `clrstack -all`) shows hundreds of threads waiting in `Task.Wait`, `.Result` or `Monitor.Enter`.

Raising `ThreadPool.SetMinThreads` is only a stopgap. The fix is to remove the blocking: make the call chain async end to end, avoid `lock` around I/O, and move long CPU work off request threads.

**Real-world example**

An ASP.NET Core
API calling a third-party service with GetAwaiter().GetResult() ran fine
in testing, but under load the thread pool injected threads slowly,
requests queued and latency rose to many seconds with CPU near idle.
dotnet-counters showed a growing ThreadPool queue length, and making the
call async end to end fixed it.

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `thread-pool starvation, sync over async, blocking calls, dotnet-counters, queue length`

**Follow-ups:**

-   Which counters show thread-pool starvation?
-   Why does .Result inside a request make starvation worse under load?
-   How does the thread pool's injection rate affect recovery?

## performance-003 --- How do you optimize a CPU-heavy API?

**question_id:** `performance-003`\
**topic_id:** `performance`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you optimize a CPU-heavy API?

**Answer**

Profile before changing code. Identify expensive algorithms,
serialization, repeated computations, allocations/GC and CPU-heavy
business logic. Improve algorithmic complexity or remove redundant work
first. If the workload is genuinely CPU-bound and horizontally scalable,
adding instances can increase throughput. Caching reusable computations
can also help.

**Concrete levers, roughly in order of payoff:**
- **Algorithm:** a nested loop over 10,000 × 10,000 items is 100 million operations. A `Dictionary` lookup makes it 10,000. Profile with `dotnet-trace` or the Visual Studio CPU profiler to find the hot path rather than guessing.
- **Serialization:** `System.Text.Json` with source generators (`JsonSerializerContext`), smaller payloads, and no serializing the same object twice.
- **Redundant work:** cache compiled regex (`[GeneratedRegex]`), reflection metadata and computed results that don't change per request.
- **Allocations:** they cost CPU through the GC. Use `Span<T>`, `ArrayPool<T>`, and avoid LINQ in tight loops.
- **Parallelism:** `Parallel.For` for genuinely CPU-bound batch work, but on a busy web server, parallelizing one request steals cores from the others.
- **Offload:** move long CPU jobs (PDF rendering, image processing, reports) to background workers fed by a queue so request latency stays predictable.
- **Scale:** after the code is efficient, scale out, and size CPU requests or limits so containers aren't throttled.

**Real-world example**

A report-rendering API was CPU-bound;
profiling showed repeated Regex construction and serializing the same
data many times. Using a static or source-generated Regex, caching
rendered templates and moving heavy jobs to a queue-fed worker pool
improved throughput, and scale-out was then driven by KEDA on queue
length rather than guesswork.

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `CPU-bound API, profiling, algorithms, parallelism, caching, offloading work`

**Follow-ups:**

-   When does Parallel.For help an API and when does it hurt?
-   How would you move heavy CPU work out of the request path?
-   Which profiler would you use, and what would you look for?

## performance-004 --- How do you diagnose a memory leak or high memory usage in a .NET application?

**question_id:** `performance-004`\
**topic_id:** `performance`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you diagnose a memory leak or high memory usage in a .NET
application?

**Answer**

Confirm the trend with metrics, then capture evidence: dotnet-counters
for GC and heap size, dotnet-gcdump or dotnet-dump to compare object
counts between two points, and a profiler or Visual Studio snapshot
analysis. Typical causes are static collections, event handlers never
unsubscribed, unbounded caches, undisposed objects and large object heap
fragmentation.

**Real-world example**

an API's memory climbed until the Pod
was OOMKilled each day; two gcdumps hours apart showed millions of
growing strings held by a static Dictionary used as a cache with no
expiry, and replacing it with a size-limited MemoryCache with expiration
flattened the graph.

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:**
`memory leak, heap dump, dotnet-gcdump, dotnet-dump, GC roots, event handler leaks, caches`

**Follow-ups:**

-   How do you tell a real leak from a growing cache?
-   What are the most common causes of leaks in .NET services?
-   How do you compare two heap snapshots?

## performance-005 --- How do you reduce allocations and GC pressure in hot paths?

**question_id:** `performance-005`\
**topic_id:** `performance`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you reduce allocations and GC pressure in hot paths?

**Answer**

Measure with BenchmarkDotNet and allocation profilers first. Then avoid
unnecessary LINQ and boxing in hot loops, reuse buffers through
ArrayPool, use Span and Memory for slicing without copying, use
StringBuilder or string.Create instead of repeated concatenation, pool
expensive objects and prefer struct types only when they are small and
not boxed.

**Real-world example**

a log-ingestion service parsing millions
of lines per minute spent 30 percent of CPU in GC because every line was
split into new strings; parsing with ReadOnlySpan of char and renting
buffers from ArrayPool cut allocations dramatically and removed the
latency spikes caused by gen-2 collections.

**Worked example.** Compare allocated bytes per request at equal throughput. Faster execution alone cannot prove fewer allocations.

**Official documentation**

- [Garbage collection](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals)
- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:**
`allocations, GC pressure, Span<T>, ArrayPool, pooling, string building, MemoryDiagnoser`

**Follow-ups:**

-   How do you find the allocation hot spots first?
-   When does pooling make code slower or riskier?
-   Which allocation would you remove first in a JSON-heavy endpoint?


## performance-incident-01 --- A report spends most CPU rebuilding strings

**question_id:** `performance-incident-01`\
**topic_id:** `performance`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A report spends most CPU rebuilding strings. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
foreach (var r in rows) csv += r.Line;
```

**Answer**

**Cause.** Each concatenation copies the accumulated prefix, producing quadratic work for fixed size rows.

**Correction.** Stream lines into a buffered writer.

**What happens.** `string` is immutable, so `csv += r.Line` allocates a new string and copies the *whole* accumulated text every iteration. For n rows of length L, total copying is about L·n²/2. With 100,000 rows of 100 chars that's around 500 GB of copying, and the large-object-heap allocations trigger repeated Gen 2 GCs. Doubling the rows quadruples the time, which is the signature of an O(n²) algorithm.

**Fixed code.**

```csharp
await using var writer = new StreamWriter(output, new UTF8Encoding(false), bufferSize: 64 * 1024);
foreach (var r in rows)
    await writer.WriteLineAsync(r.Line);     // streams to the response/file; O(n), no giant string
// If a string is truly needed: var sb = new StringBuilder(capacity: rows.Count * 100); foreach (...) sb.AppendLine(r.Line);
```

Streaming also means memory use stays flat regardless of report size. Verify with BenchmarkDotNet `[MemoryDiagnoser]` or `dotnet-counters`: allocations should grow linearly with row count.

**Regression check** — Double the rows and compare allocations and exact output. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `Performance Engineering, scenario, rebuilding, strings`

**Follow-ups:**

- What changes if the client disconnects halfway through the CSV?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Resilience, Rate Limiting and Backpressure

**topic_id:** `resilience`\
**priority:** `Strong`\
**category:** `Interview`

## resilience-001 --- Explain timeout, retry and circuit breaker.

**question_id:** `resilience-001`\
**topic_id:** `resilience`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain timeout, retry and circuit breaker.

**Answer**

Three policies that only work well **together**, applied in the right order:

- **Timeout:** caps how long you wait for one attempt. It guards against the worst failure mode, a dependency that *hangs* and ties up threads, sockets and connection-pool slots. Set it from the dependency's normal latency (for example p99 is 300 ms, so time out at 1–2 s), and keep it *below* the caller's own deadline. Also set an **overall** timeout that covers all retries.
- **Retry:** repeats an attempt that failed for a **transient** reason: a connection reset, 408, 429, 502, 503 or 504, or a SQL deadlock or transient error number. Rules:
  - Never retry 400 or 401 errors, or business failures.
  - Retry **only idempotent operations**, or ones protected by an idempotency key. Retrying a non-idempotent POST charges a customer twice.
  - Use **exponential backoff with jitter** (200 ms, 400 ms, 800 ms ± random) so clients don't retry in lockstep.
  - Keep attempts to 2–3, and honour `Retry-After`.
  - **Retry at one layer only.** Three layers retrying three times each means 27 calls per user request, which amplifies an outage.
- **Circuit breaker:** after the failure ratio crosses a threshold (for example 50% of at least 20 calls in 30 s), the circuit **opens** and calls **fail fast** without touching the dependency. After a break duration it goes **half-open**, lets a few trial calls through, and closes again on success. It protects the struggling dependency and frees your own threads. Pair it with a **fallback**, such as cached data or a degraded response.

**Order, outermost to innermost:** total timeout, then retry, then circuit breaker, then per-attempt timeout. That's the order `AddStandardResilienceHandler()` uses.

```csharp
builder.Services.AddHttpClient<ShippingClient>(c => c.BaseAddress = new("https://rates.carrier.com"))
    .AddResilienceHandler("rates", b => b
        .AddTimeout(TimeSpan.FromSeconds(5))                                   // total
        .AddRetry(new() { MaxRetryAttempts = 2, BackoffType = DelayBackoffType.Exponential, UseJitter = true })
        .AddCircuitBreaker(new() { FailureRatio = 0.5, MinimumThroughput = 20,
                                   SamplingDuration = TimeSpan.FromSeconds(30), BreakDuration = TimeSpan.FromSeconds(15) })
        .AddTimeout(TimeSpan.FromSeconds(2)));                                 // per attempt
```

Track circuit state changes and retry counts as metrics. A rising retry rate is an early warning.

**Real-world example**

A checkout calling a shipping-rate API sets a two-second
timeout, retries twice on 503 with jittered exponential backoff and
opens a circuit after half the calls fail within 30 seconds. Amazon's
Builders' Library explains why jitter prevents synchronized retry
storms, and Microsoft.Extensions.Http.Resilience (built on Polly)
provides these policies in .NET.

**Worked example.** A timeout bounds one attempt. Retries add attempts and an open circuit temporarily prevents new ones.

**Official documentation**

- [Circuit breaker](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker)
- [Retry pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)
- [Reliability](https://learn.microsoft.com/en-us/azure/well-architected/reliability/)

**Keywords:** `timeouts, retries, circuit breaker, exponential backoff, jitter, idempotency`

**Follow-ups:**

-   Why must retries only be used for idempotent operations?
-   How do you choose circuit breaker thresholds?
-   How do timeouts at different layers interact?

## resilience-002 --- What is backpressure?

**question_id:** `resilience-002`\
**topic_id:** `resilience`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is backpressure?

**Answer**

Backpressure prevents a producer from overwhelming a slower consumer. In
an API-to-queue-to-worker architecture, the queue can absorb bursts but
cannot grow indefinitely. The system needs bounded capacity, consumer
scaling, rate limits and controlled rejection/degradation. Without
backpressure, overload can cascade into memory exhaustion and dependency
failure.

**Example (bounded channel in .NET).**

```csharp
var channel = Channel.CreateBounded<Job>(new BoundedChannelOptions(1_000)
{
    FullMode = BoundedChannelFullMode.Wait          // producers await when full instead of growing memory
});
// API: try to enqueue quickly; if full, shed load instead of hanging
if (!channel.Writer.TryWrite(job)) return Results.StatusCode(503);   // + Retry-After
// Worker: await foreach (var j in channel.Reader.ReadAllAsync(ct)) await ProcessAsync(j, ct);
```

**Other forms of backpressure:** a broker's `prefetch` or `MaxConcurrentCalls` limits how much a consumer takes. HTTP 429 with `Retry-After` tells clients to slow down. Kafka consumers simply fall behind (lag) instead of being overwhelmed. Reactive streams signal demand upstream. The important design decision is **what happens when the buffer is full**: wait, drop the oldest, drop the newest, or reject. That's a business choice, for example dropping old telemetry but never dropping orders.

**Real-world example**

A ticket-sales API accepted bursts of
50,000 requests into a queue while consumers handled 2,000 per second;
unbounded, the broker's memory filled. With bounded queues, 429
responses or a waiting-room page for the excess, and autoscaled
consumers, the system degraded predictably. In-process, a bounded
System.Threading.Channels channel applies the same idea.

**Official documentation**

- [Reliability](https://learn.microsoft.com/en-us/azure/well-architected/reliability/)

**Keywords:** `backpressure, bounded queues, load shedding, flow control, rate limiting`

**Follow-ups:**

-   What should happen when a bounded queue is full?
-   How does HTTP 429 or 503 act as backpressure?
-   How do bounded Channels implement backpressure in .NET?

## resilience-003 --- How would you implement distributed API rate limiting?

**question_id:** `resilience-003`\
**topic_id:** `resilience`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you implement distributed API rate limiting?

**Answer**

Choose the limiting key---user, tenant, API key, IP or endpoint---based
on the business requirement. Token bucket and sliding-window algorithms
are common choices. In a multi-instance deployment, local counters
cannot enforce a global limit reliably; use an appropriate distributed
store or gateway. Return HTTP 429 and expose useful retry guidance when
appropriate.

**Single instance (built in, .NET 7+):**

```csharp
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddPolicy("per-api-key", ctx => RateLimitPartition.GetTokenBucketLimiter(
        ctx.Request.Headers["X-Api-Key"].ToString(),
        _ => new TokenBucketRateLimiterOptions { TokenLimit = 100, TokensPerPeriod = 50, ReplenishmentPeriod = TimeSpan.FromSeconds(1) }));
});
app.UseRateLimiter();
app.MapGet("/quotes", GetQuotes).RequireRateLimiting("per-api-key");
```

This limiter is **per instance**. With 4 replicas, a client effectively gets 4× the limit. For a global limit:
- Enforce it at the **gateway** (Azure API Management `rate-limit-by-key`, or an NGINX or Envoy rate-limit service).
- Or use **Redis** with an atomic Lua script implementing a token bucket or sliding window, keyed by `ratelimit:{apiKey}:{window}`.

Decide whether to fail open or closed if Redis is down. Return `Retry-After` and `RateLimit-*` headers so well-behaved clients can adapt.

**Real-world example**

A SaaS API limits each tenant to 100
requests per second with a token bucket; with five API instances, local
counters would allow five times the limit, so the counter lives in
Redis, in API Management or in a gateway. GitHub and Stripe publish
rate-limit headers, and a 429 with Retry-After helps well-behaved
clients back off.

**Worked example.** Send requests through two replicas with the same account ID. Their combined admissions must respect the shared allowance.

**Official documentation**

- [Reliability](https://learn.microsoft.com/en-us/azure/well-architected/reliability/)

**Keywords:**
`distributed rate limiting, token bucket, sliding window, Redis, quota keys, 429`

**Follow-ups:**

-   How do you keep the limiter fast enough not to add latency?
-   What should happen if Redis is unavailable: fail open or fail closed?
-   Which key would you limit on for an API with tenants and users?

## resilience-004 --- What is the bulkhead pattern and how do you use Polly or Microsoft.Extensions.Http.Resilience?

**question_id:** `resilience-004`\
**topic_id:** `resilience`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is the bulkhead pattern and how do you use Polly or
Microsoft.Extensions.Http.Resilience?

**Answer**

A bulkhead isolates resources so one failing dependency cannot consume
everything, for example separate connection pools, thread or concurrency
limits, queues or even separate deployments per dependency or tenant.
Polly strategies and the resilience handler combine timeout, retry,
circuit breaker, rate limiter and hedging in a pipeline.

**Example.** Reporting calls must never starve checkout:

```csharp
builder.Services.AddHttpClient<ReportingClient>()
    .AddResilienceHandler("reporting", b => b
        .AddConcurrencyLimiter(permitLimit: 10, queueLimit: 20)      // bulkhead: max 10 in flight, 20 waiting
        .AddTimeout(TimeSpan.FromSeconds(5)));

builder.Services.AddHttpClient<PaymentsClient>()
    .AddStandardResilienceHandler();                                  // separate handler, separate connection pool
```

When the reporting service slows down, at most 10 requests wait on it and the rest are rejected immediately with `RateLimiterRejectedException`. Threads, sockets and memory stay available for payments. The same idea applies at other levels: a separate SQL connection pool (a different connection string or Application Name) for reports, a separate queue and worker pool per tenant tier, or separate deployments or node pools for noisy workloads.

**Real-world example**

a retail API used one shared HTTP client for recommendations
and payments; when recommendations hung, all connections were busy and
payments failed too. Separate typed clients with their own concurrency
limits and timeouts kept payments working while recommendations degraded
to a default list.

**Worked example.** Exhaust the reporting pool and verify checkout still has available connections.

**Official documentation**

- [Reliability](https://learn.microsoft.com/en-us/azure/well-architected/reliability/)

**Keywords:** `bulkhead, Polly, Microsoft.Extensions.Http.Resilience, concurrency limiter, isolation`

**Follow-ups:**

-   How do you size a bulkhead?
-   What happens to requests rejected by a full bulkhead?
-   How does the standard resilience handler combine its strategies?

## resilience-005 --- How do you plan disaster recovery and test resilience with chaos engineering?

**question_id:** `resilience-005`\
**topic_id:** `resilience`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you plan disaster recovery and test resilience with chaos
engineering?

**Answer**

Define RPO and RTO per system, pick a strategy (backup and restore,
pilot light, warm standby, active-active) by cost versus tolerance,
automate infrastructure so a region can be rebuilt, and test regularly.
Chaos engineering injects controlled failures such as killed Pods,
latency or a dependency outage to verify assumptions.

**Real-world example**

Netflix popularized Chaos Monkey to terminate instances in
production so services would be built to tolerate loss, and a bank that
ran a game day by blocking its payment-gateway endpoint in staging
discovered that the app retried indefinitely and filled its queue, a bug
fixed before it could occur in production.

**Worked example.** If the last recoverable write is five minutes old and restoration takes twenty minutes, compare each number with its own recovery target.

**Official documentation**

- [Reliability](https://learn.microsoft.com/en-us/azure/well-architected/reliability/)

**Keywords:**
`disaster recovery, RPO, RTO, chaos engineering, failover drills, Azure Chaos Studio`

**Follow-ups:**

-   How do you run a chaos experiment safely in production?
-   What did your last failover drill reveal?
-   How do you keep DR runbooks up to date?


## resilience-incident-01 --- A retry policy amplifies a vendor outage

**question_id:** `resilience-incident-01`\
**topic_id:** `resilience`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A retry policy amplifies a vendor outage. Trace completion and failure through this fragment. Correct it and propose a test without sleeps.

```csharp
for (int i=0; i<5; i++)
    if (await TrySend()) break;
```

**Answer**

**Cause.** Five attempts per layer multiply across services and identical schedules synchronize bursts.

**Correction.** Choose one retry owner with jitter, transient filtering and an overall deadline.

**What happens.** The vendor starts returning 503s. This loop retries 5 times immediately, with no delay. If the gateway, the service and this client each retry 5 times, one user request becomes 5 × 5 × 5 = **125** calls to a vendor that's already failing. All instances retry on the same schedule, so the load arrives in synchronized waves, and the vendor can't recover. Non-transient errors such as 400 are retried too.

**Fixed code.**

```csharp
services.AddHttpClient<VendorClient>()
    .AddResilienceHandler("vendor", b => b
        .AddTimeout(TimeSpan.FromSeconds(10))                                            // overall deadline
        .AddRetry(new() { MaxRetryAttempts = 3, BackoffType = DelayBackoffType.Exponential, UseJitter = true,
                          ShouldHandle = new PredicateBuilder<HttpResponseMessage>()
                              .HandleResult(r => (int)r.StatusCode is 408 or 429 or >= 500) })
        .AddCircuitBreaker(new() { FailureRatio = 0.5, MinimumThroughput = 10, BreakDuration = TimeSpan.FromSeconds(30) }));
```

Only **one layer** owns retries. Callers further up fail fast. Test with a fake `HttpMessageHandler` that always returns 503 and a `FakeTimeProvider`, then assert exactly 4 attempts and an open circuit, with no real sleeping.

**Regression check** — Simulate persistent 503s and count bounded attempts. Control completion with a fake dependency. Assert the intermediate state while work is held, then release the gate or inject a failure and await the public operation. A fixed sleep makes the result depend on machine speed.

**Official documentation**

- [Retry pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)

**Keywords:** `Resilience, Rate Limiting and Backpressure, scenario, vendor, outage`

**Follow-ups:**

- What changes if the vendor returns Retry-After?
- Where would you inject a failure to prove cleanup runs?

# TOPIC --- Background Services and Async Processing

**topic_id:** `background`\
**priority:** `Strong`\
**category:** `Interview`

## background-001 --- BackgroundService versus Azure Function versus message consumer?

**question_id:** `background-001`\
**topic_id:** `background`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

BackgroundService versus Azure Function versus message consumer?

**Answer**

BackgroundService is useful for work hosted with an ASP.NET Core
process, but important work stored only in process memory can be lost
during restart. Functions fit event-driven/serverless triggers. Durable
message consumers are appropriate when work must survive application
restarts and be retried. The choice depends on durability, scaling,
trigger model and operational requirements.

**Side by side:**

| | `BackgroundService` in the API | Azure Functions | Message consumer (worker + broker) |
|---|---|---|---|
| Trigger | Timer or in-memory channel | Queue, timer, blob, HTTP, Event Grid… | Broker message |
| Durability | Lost on restart unless backed by a store | Trigger is durable (queue or blob) | Durable: peek-lock, retries, DLQ |
| Scaling | Scales with the web app (every instance runs it) | Per event, scale to zero | Scale consumers on queue length (KEDA) |
| Watch for | Duplicate runs across instances, competing for API resources | Execution time limits, cold starts | Idempotency, poison messages |
| Good for | Cache refresh, light housekeeping | Glue, event reactions, scheduled jobs | Business-critical processing such as orders and payments |

A useful rule: if losing the work on a deploy would be a business problem, the work must start from a durable message or record, not from memory.

**Real-world example**

A
BackgroundService sending welcome emails from an in-memory queue lost
emails when its Pod restarted during a deployment; moving to Service Bus
with a durable consumer made the work retriable. A nightly cleanup of
old temp files is fine as a timer-triggered Function or hosted service
because it can simply run again.

**Official documentation**

- [Hosted services](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/host/hosted-services)

**Keywords:**
`BackgroundService, Azure Functions, message consumers, hosted services, scaling, triggers`

**Follow-ups:**

-   How do you scale a BackgroundService across several instances?
-   When would a queue-triggered Function be simpler?
-   How do you handle a long job when the host shuts down?

## background-002 --- How do you implement graceful shutdown?

**question_id:** `background-002`\
**topic_id:** `background`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you implement graceful shutdown?

**Answer**

Stop accepting new work, signal cancellation, allow safe in-flight
operations to complete within a bounded shutdown period, and avoid
acknowledging durable messages until processing is successful. In
Kubernetes, readiness should be withdrawn before termination so traffic
drains. Long-running jobs should be resumable or safely retryable.

**In .NET:**

```csharp
builder.Services.Configure<HostOptions>(o => o.ShutdownTimeout = TimeSpan.FromSeconds(25));   // < k8s terminationGracePeriodSeconds (30)

protected override async Task ExecuteAsync(CancellationToken stoppingToken)
{
    await foreach (var msg in receiver.ReadAsync(stoppingToken))   // stops pulling new work on SIGTERM
    {
        await ProcessAsync(msg, CancellationToken.None);          // let the current item finish...
        await receiver.CompleteAsync(msg);                         // ...then acknowledge
    }
}
```

**Sequence on SIGTERM:**
1. Kubernetes removes the Pod from endpoints. Add a short `preStop` sleep of about 5 s so load balancers catch up.
2. The host triggers `ApplicationStopping`, and Kestrel stops accepting connections and drains in-flight requests.
3. Each `BackgroundService` gets `stoppingToken` cancelled.
4. After `ShutdownTimeout`, the host stops waiting.

Anything unfinished must be safe to redo: an unacknowledged message is redelivered, and a job checkpoints its progress. The container must run with exec-form `ENTRYPOINT` so the process actually receives SIGTERM.

**Real-world example**

During a Kubernetes rolling update the Pod receives
SIGTERM; the app reports not ready, finishes in-flight
invoice-generation jobs within terminationGracePeriodSeconds and does
not complete the Service Bus message until the invoice is stored, so a
killed Pod causes redelivery rather than lost work. In .NET,
IHostApplicationLifetime and HostOptions.ShutdownTimeout govern this.

**Official documentation**

- [Hosted services](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/host/hosted-services)

**Keywords:** `graceful shutdown, IHostApplicationLifetime, CancellationToken, ShutdownTimeout, SIGTERM, Kubernetes`

**Follow-ups:**

-   What happens when Kubernetes sends SIGTERM to your pod?
-   How do you stop taking new work before finishing current work?
-   How do you choose the shutdown timeout?

## background-003 --- Explain CancellationToken propagation.

**question_id:** `background-003`\
**topic_id:** `background`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain CancellationToken propagation.

**Answer**

CancellationToken is cooperative cancellation. A caller signals
cancellation and methods check it or pass it into APIs such as
database/HTTP operations. The token should propagate through layers
rather than being swallowed. Request cancellation can stop unnecessary
downstream work after a client disconnects. Cancellation is not the same
as forcibly terminating a thread.

**Example.**

```csharp
app.MapGet("/report", async (ReportService svc, CancellationToken ct) =>   // bound to HttpContext.RequestAborted
    await svc.BuildAsync(ct));

public async Task<Report> BuildAsync(CancellationToken ct)
{
    var rows = await db.Sales.Where(...).ToListAsync(ct);            // SQL command cancelled
    var fx = await http.GetFromJsonAsync<Rates>("rates", ct);         // HTTP request aborted
    foreach (var chunk in rows.Chunk(1000))
    {
        ct.ThrowIfCancellationRequested();                            // check in CPU loops
        Aggregate(chunk);
    }
    return Build(rows, fx);
}

using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
cts.CancelAfter(TimeSpan.FromSeconds(10));                            // add a timeout on top of the caller's token
```

When the user closes the tab, the SQL query and HTTP call stop instead of running to completion for nobody. Cancellation surfaces as `OperationCanceledException`. Don't log it as an error, and don't swallow it in generic `catch (Exception)` blocks. Don't cancel *after* a side effect has committed (such as a payment) in a way that leaves the caller unsure whether it happened.

**Real-world example**

A search endpoint
forwards HttpContext.RequestAborted to EF Core and an HttpClient call,
so when the user closes the tab the SQL query is cancelled instead of
burning CPU. Repositories that did not pass the token down kept long
reports running long after clients left. In a worker, linking the
stopping token with a timeout CancellationTokenSource gives each job a
deadline.

**Official documentation**

- [Cancellation](https://learn.microsoft.com/en-us/dotnet/standard/threading/cancellation-in-managed-threads)
- [Hosted services](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/host/hosted-services)

**Keywords:** `CancellationToken, cooperative cancellation, HttpContext.RequestAborted, timeouts, OperationCanceledException`

**Follow-ups:**

-   How do you combine a request token with a timeout?
-   Where should OperationCanceledException be caught, if anywhere?
-   What happens to an EF Core query when its token is cancelled?

## background-004 --- How do you run scheduled jobs reliably in a scaled-out environment with Hangfire, Quartz or Azure Functions?

**question_id:** `background-004`\
**topic_id:** `background`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you run scheduled jobs reliably in a scaled-out environment with
Hangfire, Quartz or Azure Functions?

**Answer**

When several instances run the same scheduler, a job may execute
multiple times unless there is coordination. Hangfire and Quartz persist
jobs in a store and use locks so only one node runs each job; Azure
Functions timer triggers use a storage lease for single execution;
Kubernetes CronJobs run one Pod per schedule. Jobs should still be
idempotent and resumable, with monitoring for missed or failed runs.

**Real-world example**

a nightly billing job ran on three web instances
using a naive timer and invoiced customers three times; moving it to
Hangfire with a SQL-backed distributed lock and an idempotency check on
invoice period fixed it, and a dashboard alert now fires if the job does
not complete by 3 a.m.

**Official documentation**

- [Azure Functions](https://learn.microsoft.com/en-us/azure/azure-functions/)
- [Hosted services](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/host/hosted-services)

**Keywords:**
`scheduled jobs, Hangfire, Quartz.NET, Azure Functions timer, distributed locks, idempotency`

**Follow-ups:**

-   How do you make sure only one instance runs a scheduled job?
-   What should happen to runs missed during an outage?
-   How do you monitor that scheduled jobs actually ran?


## background-incident-01 --- A worker loses its scoped repository

**question_id:** `background-incident-01`\
**topic_id:** `background`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A worker loses its scoped repository. Trace completion and failure through this fragment. Correct it and propose a test without sleeps.

```csharp
using var scope = factory.CreateScope(); _ = Process(scope);
```

**Answer**

**Cause.** Disposal can precede asynchronous database access.

**Correction.** Await the work within a fresh scope per batch.

**What happens.** `_ = Process(scope)` starts an async method and **doesn't await it**. The `using` ends immediately, so the scope and its scoped `DbContext` are disposed while `Process` is still at its first `await`. When the query resumes, it throws `ObjectDisposedException: Cannot access a disposed context instance`. Because the task is discarded, the exception is unobserved and the batch is silently lost.

**Fixed code.**

```csharp
protected override async Task ExecuteAsync(CancellationToken ct)
{
    while (!ct.IsCancellationRequested)
    {
        await using (var scope = factory.CreateAsyncScope())     // one scope per batch
        {
            var repo = scope.ServiceProvider.GetRequiredService<IOrderRepository>();
            await ProcessAsync(repo, ct);                         // awaited inside the scope
        }
        await Task.Delay(interval, ct);
    }
}
```

If batches should run in parallel, give each one its **own** scope and `await Task.WhenAll(...)` before the scopes are disposed. A test can hold the fake repository's query on a `TaskCompletionSource`, assert that the scope isn't disposed yet, then release it.

**Regression check** — Pause the query and verify disposal follows completion. Control completion with a fake dependency. Assert the intermediate state while work is held, then release the gate or inject a failure and await the public operation. A fixed sleep makes the result depend on machine speed.

**Official documentation**

- [Hosted services](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/host/hosted-services)

**Keywords:** `Background Services and Async Processing, scenario, scoped, repository`

**Follow-ups:**

- What changes if a batch starts parallel handlers?
- Where would you inject a failure to prove cleanup runs?

# TOPIC --- Legacy .NET and Modernization

**topic_id:** `legacy`\
**priority:** `Legacy/Specialized`\
**category:** `Interview`

## legacy-001 --- How would you modernize a large Web Forms application?

**question_id:** `legacy-001`\
**topic_id:** `legacy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you modernize a large Web Forms application?

**Answer**

I would avoid an immediate rewrite. First inventory modules,
dependencies, business rules, integrations and risk. Add
characterization tests around critical behavior, then identify seams for
incremental extraction. A Strangler Fig approach can route selected
functionality to ASP.NET Core while the old system continues to serve
the remainder. An anti-corruption layer can translate between legacy and
modern models.

**Concrete steps for Web Forms specifically:**
1. **Put YARP in front.** A new ASP.NET Core app becomes the entry point, and unmigrated routes are proxied to the old Web Forms site. Users see one site.
2. **Share authentication and session** using the `System.Web` adapters (`Microsoft.AspNetCore.SystemWebAdapters`), so a user logged in on one side is logged in on the other.
3. **Migrate page by page**, starting with high-value or high-churn screens. Web Forms code-behind logic is extracted into services (moved to .NET Standard or multi-targeted libraries) that both apps can call.
4. **Rebuild the UI** in Razor Pages or Blazor (closest to the Web Forms mental model), or as an SPA plus API.
5. **Retire** each `.aspx` once its route is fully served by the new app, and track the percentage of traffic on the new stack.

`ViewState`, postback events and server controls have no direct equivalent, so plan for a UI rewrite rather than a port, and use characterization tests to pin current behavior first.

**Real-world example**

A vendor with a large Web Forms
system can run a Strangler Fig migration: YARP or IIS URL rewriting
routes the documents API to a new ASP.NET Core service while other pages
stay in Web Forms, and a shared cookie or token bridge lets users move
between old and new screens. Characterization tests capture existing
behavior first, so the new module can be compared with the old one.

**Worked example.** Move one Web Forms workflow first and compare authorization and saved data through both routes.

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:**
`Web Forms modernization, strangler fig, YARP, ASP.NET Core, incremental migration`

**Follow-ups:**

-   How do you share login state between Web Forms and ASP.NET Core during migration?
-   Which pages would you migrate first, and why?
-   When is a rewrite justified instead of an incremental migration?

## legacy-002 --- WCF versus ASP.NET Core Web API migration?

**question_id:** `legacy-002`\
**topic_id:** `legacy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

WCF versus ASP.NET Core Web API migration?

**Answer**

First identify WCF contracts, bindings and non-HTTP behavior.
HTTP-oriented services may migrate to ASP.NET Core APIs, while
specialized messaging behavior may require another target architecture.
Use adapters/facades and contract tests, migrate clients incrementally
and monitor parity. Preserve business behavior while improving security,
observability and deployment.

**Concrete options by WCF usage:**

| WCF usage today | Typical target |
|---|---|
| `BasicHttpBinding` / SOAP for external partners who can't change | **CoreWCF** (a community port on .NET 6+) keeps the SOAP contract |
| `WSHttpBinding` with WS-Security | CoreWCF (partial support), or REST plus OAuth2 if clients can move |
| Internal `NetTcpBinding` RPC between your own services | **gRPC** (similar contract-first model, fast binary, streaming) |
| Duplex callbacks | gRPC streaming or SignalR |
| MSMQ binding | Azure Service Bus or RabbitMQ with a message consumer |
| New HTTP APIs | ASP.NET Core minimal APIs or controllers with OpenAPI |

Generate clients with `dotnet-svcutil` while migrating, put a facade in front so callers switch endpoints gradually, and run contract tests comparing old and new responses for the same requests.

**Real-world example**

A bank's WCF service
using wsHttpBinding with message security and transactions could not be
moved one-to-one; the team exposed an ASP.NET Core API (or used CoreWCF,
an open-source project Microsoft supports, for contract compatibility)
and ran contract tests comparing old and new responses while clients
migrated gradually.

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `WCF migration, CoreWCF, gRPC, ASP.NET Core Web API, contracts, client migration`

**Follow-ups:**

-   When is CoreWCF a better first step than rewriting to Web API?
-   How do you migrate clients you do not control?
-   How do you replace WS-* security features?

## legacy-003 --- Rehost, replatform, refactor, rewrite or retire?

**question_id:** `legacy-003`\
**topic_id:** `legacy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Rehost, replatform, refactor, rewrite or retire?

**Answer**

Rehost moves with minimal changes. Replatform makes limited changes to
use a better platform. Refactor changes internal architecture while
retaining the product. Rewrite creates a new implementation and carries
substantial functional/migration risk. Retire removes unnecessary
functionality. The decision should consider business value, security,
operational cost, technical risk and expected lifespan---not simply how
old the code is.

**Example for one application, a 12-year-old .NET Framework order portal:**
- **Rehost:** move the VMs to Azure as they are. This takes weeks and gets you out of the data center, but none of the technical debt changes.
- **Replatform:** move to App Service for Windows or containers, swap the local session for Redis, and the file share for Blob Storage. This gives modest effort and a lower operations cost.
- **Refactor:** migrate to .NET 8, extract modules and add tests. The product stays, and its internals improve incrementally.
- **Rewrite:** a new product on a new stack. It's justified only when the domain has fundamentally changed and the old code blocks the business. Expect it to take longer than estimated, and you must reach feature parity, including the undocumented features.
- **Retire:** usage data shows 3 of 40 modules are unused, so remove them first. It's the cheapest modernization there is.

Different modules can take different paths: retire 20%, rehost the stable back office, and refactor the customer-facing core.

**Real-world example**

A manufacturer rehosted a Windows
application to Azure VMs in weeks to exit a data center, replatformed
the database to Azure SQL Managed Instance, refactored the order module
into a service, retired an unused reporting module and rewrote only the
customer portal. The big-bang rewrite is the usual failure; Netscape's
rewrite, described in Joel Spolsky's well-known essay, is the cautionary
tale.

**Worked example.** Moving an unchanged binary changes hosting. Replacing its local session dependency changes application design.

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `rehost, replatform, refactor, rewrite, retire, migration strategy, 6 Rs`

**Follow-ups:**

-   How do you decide which applications to retire?
-   Why do rewrites so often take longer than planned?
-   What evidence would push you from rehost to refactor?

## legacy-004 --- How do you migrate a .NET Framework application to modern .NET?

**question_id:** `legacy-004`\
**topic_id:** `legacy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you migrate a .NET Framework application to modern .NET?

**Answer**

Inventory dependencies, run the .NET Upgrade Assistant and API
analyzers, find System.Web, WCF, Web Forms and other unsupported pieces,
upgrade shared libraries first by targeting .NET Standard or
multi-targeting, then move the application incrementally, often with a
reverse proxy such as YARP or the incremental System.Web adapters. Add
tests before changing behavior and plan hosting, authentication and
configuration changes.

**Real-world example**

a company with a 15-year-old
MVC 5 app on .NET Framework 4.8 moved shared domain libraries to
multi-target net48 and net8.0, then migrated controllers area by area
behind YARP, which allowed releases to continue and cut risk compared
with a single cutover weekend.

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:**
`.NET Framework migration, .NET Upgrade Assistant, multi-targeting, System.Web adapters, YARP`

**Follow-ups:**

-   How do you find APIs that are not available on modern .NET?
-   How do you migrate WCF services?
-   How do you keep releasing features during the migration?

## legacy-005 --- How do you remediate vulnerable NuGet packages in a legacy .NET Framework 4.8 solution?

**question_id:** `legacy-005`\
**topic_id:** `legacy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you remediate vulnerable NuGet packages in a legacy .NET
Framework 4.8 solution?

**Answer**

Identify the issues with tooling (NuGet audit warnings, dotnet list
package --vulnerable --include-transitive, Dependabot or a software
composition scanner), decide which direct or transitive package needs
upgrading, and migrate packages.config to PackageReference where
possible for better transitive control. Update, fix binding redirects,
run regression tests and verify the deployed bin output, since .NET
Framework can fail at runtime with assembly version conflicts.

**Real-world example**

a CVE in System.Text.Encodings.Web arrived
transitively through another library; the team added a direct reference
to the patched version, reviewed the generated binding redirects in
web.config, ran the full regression suite in staging and found one
assembly-load error that only appeared at runtime, before it reached
production.

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:**
`vulnerable NuGet packages, .NET Framework 4.8, binding redirects, dotnet list package --vulnerable, NuGet audit`

**Follow-ups:**

-   How do binding redirects interact with upgrading a vulnerable package?
-   What do you do when no patched version supports .NET Framework?
-   How would you prevent new vulnerable packages from being added?


## legacy-incident-01 --- A migration counts one transaction twice

**question_id:** `legacy-incident-01`\
**topic_id:** `legacy`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A migration counts one transaction twice. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
old.write(tx); new.write(tx)
```

**Answer**

**Cause.** Independent writes allow partial failures and unsafe retries.

**Correction.** Choose one authoritative writer and replicate committed operations by stable ID.

**What happens.** During a migration, code dual-writes each transaction: `old.write(tx); new.write(tx)`. If the new write times out *after committing*, a retry writes it again, giving a duplicate. If the process crashes between the two writes, the systems diverge. Reconciliation then finds the new system's totals higher than the ledger, because one transaction was counted twice.

**Safer design.**

```text
Old system (authoritative) --commit--> outbox / CDC stream --> migrator --> upsert into new system by TransactionId
```

- Only **one** system is the writer of record during migration.
- Changes reach the new system through change data capture (SQL Server CDC, Debezium) or an outbox.
- They're applied with an idempotent **upsert keyed by the stable `TransactionId`**, so a replay can't create a duplicate.
- Run a daily reconciliation of counts and sums per account and day. Cut over to the new system only when it shows zero differences for an agreed period.

**Regression check** — Interrupt replication and reconcile IDs and totals. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Modernizing .NET apps](https://learn.microsoft.com/en-us/dotnet/architecture/modernize-with-azure-containers/)

**Keywords:** `Legacy .NET and Modernization, scenario, transaction, twice`

**Follow-ups:**

- What changes if writes continue during reconciliation?
- What would the caller observe during partial failure?

# TOPIC --- SSRS, SSIS, Power BI and SharePoint

**topic_id:** `enterprise`\
**priority:** `Useful`\
**category:** `Interview`

## enterprise-001 --- How would you migrate SSRS reporting to Power BI?

**question_id:** `enterprise-001`\
**topic_id:** `enterprise`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you migrate SSRS reporting to Power BI?

**Answer**

Inventory reports, users, schedules, data sources, parameters and
security. Retire unused reports, recreate analytical dashboards in Power
BI, and retain document-style reporting where it remains appropriate.
Validate business calculations, security and performance, not just
visual appearance. Migrate incrementally and measure adoption.

**Concrete mapping:**
- **Paginated, pixel-perfect reports** (invoices, statements, regulatory forms) become **Power BI paginated reports** (`.rdl`), often migrated almost directly from SSRS. They need Fabric or Premium capacity.
- **Interactive analytics** (drill-downs, filters, trends) are rebuilt as Power BI reports on a **semantic model**: star schema, DAX measures and row-level security.
- **Data sources:** an on-premises SQL Server through the **on-premises data gateway**, or migrate to Azure SQL or a Fabric lakehouse.
- **Security:** SSRS folder permissions become workspace roles, app audiences and RLS roles.
- **Subscriptions:** SSRS email subscriptions become Power BI subscriptions or Power Automate.

Validate numbers by running the same parameters in SSRS and Power BI and comparing totals, row counts and RLS results per test user. Decommission an SSRS report only after its usage drops to zero for an agreed period.

**Real-world example**

A finance team with 400 SSRS reports found 150 had
not been run in 12 months and retired them, moved interactive dashboards
to Power BI with row-level security, and kept pixel-perfect statutory
invoices in paginated reports. Validation compared totals for the same
period between old and new and uncovered a time-zone difference in one
calculation.

**Worked example.** Compare report totals under the same date filters and user permissions before retiring the old report.

**Official documentation**

- [Power BI paginated reports](https://learn.microsoft.com/en-us/power-bi/paginated-reports/paginated-reports-report-builder-power-bi)

**Keywords:** `SSRS, Power BI, paginated reports, semantic models, migration, report inventory`

**Follow-ups:**

-   Which SSRS reports should stay paginated reports?
-   How do you migrate report security?
-   How would you validate that migrated reports show the same numbers?

## enterprise-002 --- What makes an ETL pipeline reliable?

**question_id:** `enterprise-002`\
**topic_id:** `enterprise`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What makes an ETL pipeline reliable?

**Answer**

A reliable ETL pipeline validates data, supports incremental processing,
handles errors, maintains checkpoints and can restart safely. It should
provide reconciliation, monitoring and lineage. Idempotent batch
processing is important so retries do not corrupt the destination. For
large sources, incremental extraction is usually preferable to
repeatedly processing the entire dataset.

**Concrete mechanisms:**
- **Incremental extract:** a watermark (`ModifiedAt > @lastWatermark`, or a `rowversion`), or CDC. Store the watermark only **after** the load commits.
- **Idempotent load:** `MERGE` or upsert by business key into staging and then the target. Rerunning a batch gives the same result rather than duplicates.
- **Validation:** schema and type checks, required fields and referential checks. Send failing rows to a quarantine table with the reason, rather than failing the whole run on one bad row.
- **Reconciliation:** compare source and target row counts and sums per batch, for example invoice total per day, and alert on any difference.
- **Restartability:** process in partitions (per day or per file) with checkpoints, so a failure at partition 37 of 60 resumes at 37.
- **Observability:** each run logs rows read, written and rejected, its duration and the watermark, with alerts for missed runs or unusual volume changes (±50%).
- **Lineage:** a record of where each target column came from, which is required for audits.

**Real-world example**

A nightly
import of 20 million vendor transactions uses a watermark for
incremental extraction, loads into a staging table, validates, and then
MERGEs into the warehouse in one transaction, so a rerun after a failure
gives the same result; a reconciliation report compares row counts and
totals with the source.

**Official documentation**

- [Integration Services](https://learn.microsoft.com/en-us/sql/integration-services/sql-server-integration-services)

**Keywords:** `ETL, idempotent loads, incremental loads, watermarks, data quality checks, reprocessing`

**Follow-ups:**

-   How do you make a load safe to rerun?
-   How do you detect bad source data before it reaches reports?
-   How do you backfill a month of data after a bug?

## enterprise-003 --- What should a .NET developer know about SharePoint integration?

**question_id:** `enterprise-003`\
**topic_id:** `enterprise`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What should a .NET developer know about SharePoint integration?

**Answer**

Understand supported APIs, authentication, permissions, document
metadata, versioning, concurrency and Microsoft 365 integration. Keep
SharePoint-specific logic behind an integration boundary so the rest of
the application is not coupled to implementation details. Sensitive
documents require strict authorization and auditing.

**Concrete knowledge:**
- **APIs:** use **Microsoft Graph** (`/sites/{id}/drives/{id}/items`) or the SharePoint REST API, and PnP Core SDK or PnP.Framework for richer operations. Avoid legacy CSOM for new code.
- **Authentication:** an Entra ID app registration. Use **delegated** permissions to act as the user, or **application** permissions with `Sites.Selected` scoped to specific sites. Avoid tenant-wide `Sites.ReadWrite.All`.
- **Large files:** use upload sessions for anything over 4 MB, in chunks.
- **Throttling:** handle 429 and 503 by honoring `Retry-After`, and batch requests with `$batch`.
- **Content:** metadata columns, content types, versioning and check-out, and permission inheritance on folders and items.
- **Events:** webhooks or Graph change notifications with delta queries instead of polling everything.

Keep this behind an `IDocumentStore` interface in your application, so business logic doesn't depend on SharePoint, and so tests and a later move to Blob Storage stay simple.

**Real-world example**

A contract-management app stores PDFs in SharePoint Online through
Microsoft Graph with app-only permissions limited to specific sites,
keeps SharePoint behind an IDocumentStore interface, handles throttling
(HTTP 429 with Retry-After) and logs every access for audit. A classic
pitfall is hitting the 5,000-item list view threshold with unfiltered
list queries.

**Worked example.** Test the integration with an ordinary user as well as an administrator. The latter can hide missing permission handling.

**Official documentation**

- [SharePoint development](https://learn.microsoft.com/en-us/sharepoint/dev/)

**Keywords:**
`SharePoint, Microsoft Graph, PnP, permissions, throttling, document libraries`

**Follow-ups:**

-   How do you handle Microsoft Graph throttling?
-   Which permissions model would you use for a background service?
-   How do you sync large document libraries efficiently?

## enterprise-004 --- When would you choose SSRS paginated reports versus Power BI dashboards?

**question_id:** `enterprise-004`\
**topic_id:** `enterprise`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

When would you choose SSRS paginated reports versus Power BI dashboards?

**Answer**

SSRS (paginated reports) is pixel-perfect, print- and export-oriented reporting: invoices, statements, regulatory forms and operational lists with exact layout, page breaks, headers, subreports and PDF or Excel subscriptions by email.

Power BI is interactive, exploratory analytics: dashboards, slicers, drill-through, a semantic model with DAX measures, and self-service for business users. Choose paginated reports when the document itself is the deliverable and must look identical every time, and Power BI when users explore trends and slice data.

They can coexist: Power BI Report Server hosts both, and the Power BI service also offers paginated reports. Example: month-end customer statements are generated as PDFs with SSRS, while the finance team explores revenue by region in Power BI.

In both cases, point reports at read-optimized views or replicas, not the live transactional tables.

**Official documentation**

- [Power BI paginated reports](https://learn.microsoft.com/en-us/power-bi/paginated-reports/paginated-reports-report-builder-power-bi)

**Keywords:** `SSRS, paginated report, Power BI, DAX, subscription, semantic model, dashboard`

**Follow-ups:**

-   How do you secure row-level data in each tool?
-   How do you embed a report in an ASP.NET Core app?
-   Why avoid reporting on the OLTP database?

## enterprise-005 --- How do you design a reliable, incremental SSIS ETL package?

**question_id:** `enterprise-005`\
**topic_id:** `enterprise`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you design a reliable, incremental SSIS ETL package?

**Answer**

Design for restartability and idempotency. Extract only changes using a watermark column, rowversion, change tracking or CDC rather than reloading everything. Land data in staging tables, validate and transform there, then merge into targets in a transaction so a failed run does not leave partial data.

Use lookup transforms for dimension keys, route bad rows to an error output table with the reason instead of failing the whole load, and log each run with row counts and start and end times in an audit table.

Parameterize connections through project parameters and environments in the SSIS catalog, and run packages from SQL Agent or Azure Data Factory with alerts. Example: a nightly sales load reads rows with a `ModifiedAt` greater than the stored watermark, upserts them into the warehouse and advances the watermark only after commit.

Test by re-running the same batch and confirming the result does not change.

**Official documentation**

- [Integration Services](https://learn.microsoft.com/en-us/sql/integration-services/sql-server-integration-services)

**Keywords:** `SSIS, ETL, incremental load, watermark, CDC, staging, idempotent, error output`

**Follow-ups:**

-   How do you handle late-arriving dimension data?
-   Change tracking versus CDC?
-   How do you monitor package failures?


## enterprise-incident-01 --- A partner receives invoices in the wrong currency

**question_id:** `enterprise-incident-01`\
**topic_id:** `enterprise`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A partner receives invoices in the wrong currency. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
send(total)
```

**Answer**

**Cause.** An implicit default differs across business units.

**Correction.** Version the external money contract and include currency and agreed minor units.

**What happens.** The adapter sends `{"total": 1299}`. Business unit A means 12.99 USD in cents. Business unit B's system assumed the amount was in its local currency, EUR, or in major units, so it posted 1,299.00. Nothing in the message says which. The partner receives and books invoices in the wrong currency, or 100× too large, and finance only notices at month-end reconciliation.

**Safer contract (versioned).**

```json
{ "schemaVersion": 2, "invoiceId": "INV-1042", "amount": { "value": "12.99", "currency": "USD" } }
```

Money is always a pair of amount and ISO 4217 currency, sent as a decimal string or as minor units with the currency's exponent stated (JPY has 0 decimals, KWD has 3). Version the contract so consumers can tell v1 messages from v2. The round-trip test sends 12.99 USD through both adapters and asserts the exact value and currency at the far end.

**Regression check** — Round-trip 12.99 USD through both adapters. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Power BI paginated reports](https://learn.microsoft.com/en-us/power-bi/paginated-reports/paginated-reports-report-builder-power-bi)

**Keywords:** `SSRS, SSIS, Power BI and SharePoint, scenario, wrong, currency`

**Follow-ups:**

- What changes if the currency uses three minor digits?
- What would the caller observe during partial failure?

# TOPIC --- AI-Assisted Development, RAG and MCP

**topic_id:** `ai`\
**priority:** `Strong`\
**category:** `Interview`

## ai-001 --- How should a senior developer use AI coding assistants?

**question_id:** `ai-001`\
**topic_id:** `ai`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How should a senior developer use AI coding assistants?

**Answer**

Treat AI as a productivity layer, not an authority. Provide precise
requirements and repository context, generate or refactor, then review,
test, security-check and benchmark where relevant. Be especially
cautious with authentication, authorization, concurrency, financial
logic, SQL and infrastructure. The developer remains responsible for
correctness, maintainability and production behavior.

**Concrete practices:**
- **Give context:** the relevant files, the conventions, the exact error output, and the acceptance criteria. Ask for small, reviewable changes.
- **Verify everything:** the code must compile, tests must pass, and you need to read the diff. Ask the assistant to write tests first, or to explain edge cases, and check those claims yourself.
- **Watch the high-risk areas:**
  - authorization checks that are missing or wrong
  - SQL built by string concatenation
  - `async void`, or blocking `.Result`
  - invented APIs or package names (check that each package exists before installing it)
  - outdated framework patterns
  - secrets pasted into prompts
- **Licensing and privacy:** use approved enterprise tools, keep proprietary code within the allowed boundaries, and don't paste customer data.
- **Use it for:** boilerplate, tests, refactors, explaining unfamiliar code, migration scripts and first drafts of documentation. Don't use it to decide security or architecture without your own analysis.

The developer who merges the code owns it, exactly as with any code from another person.

**Real-world example**

A developer asks Copilot or Claude Code to scaffold a
controller and its tests, and reviewers still check authorization, SQL
parameterization and edge cases, because assistants can suggest insecure
patterns; teams add SAST and mandatory review. Samsung's 2023
restriction on ChatGPT after employees pasted proprietary code shows the
data-leak side that policies must cover.

**Official documentation**

- [Copilot best practices](https://docs.github.com/en/copilot/get-started/best-practices)

**Keywords:**
`AI coding assistants, code review, verification, security, prompts, developer productivity`

**Follow-ups:**

-   How do you review AI-generated code differently, if at all?
-   What must never be pasted into an external AI tool?
-   How would you measure whether an assistant helps your team?

## ai-002 --- Explain RAG.

**question_id:** `ai-002`\
**topic_id:** `ai`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain RAG.

**Answer**

Retrieval-Augmented Generation retrieves relevant enterprise information
and supplies it as context to an LLM. A typical pipeline is user query
-\> embedding/search -\> authorized documents -\> context construction
-\> model -\> response. Production RAG needs ingestion, chunking,
retrieval quality, access control, evaluation and observability.
Authorization must be enforced during retrieval so a model cannot expose
documents the user cannot access.

**Production details that make RAG work:**
- **Ingestion:** extract text from PDFs and HTML, then **chunk** it at about 300–800 tokens with some overlap, on headings or paragraphs. Attach metadata (source, date, ACL groups, product) and embed each chunk.
- **Retrieval:** **hybrid search** (keyword BM25 plus vector) with metadata filters, and the user's permissions applied as a **filter in the query**, then a re-ranker. Azure AI Search, PostgreSQL pgvector or Cosmos DB vector search can all do this.
- **Generation:** a prompt with the retrieved chunks labelled by id: "Answer only from the sources. Cite ids. Say you don't know if they don't contain the answer."
- **Evaluation:** a fixed question set with expected sources and answers. Measure retrieval recall (was the right chunk in the top k?), groundedness and answer correctness on every change to chunking, embeddings, prompt or model.
- **Freshness:** re-index changed documents, and remove deleted ones and permission changes quickly.

Most RAG quality problems are **retrieval** problems (wrong chunks), not model problems.

**Real-world example**

An internal HR
assistant retrieves policy documents chunked into Azure AI Search
(hybrid vector and keyword), filters results by the caller's group
(security trimming) before sending context to Azure OpenAI, and shows
citations. Without trimming, an employee could receive confidential
compensation documents in an answer.

**Official documentation**

- [Retrieval augmented generation](https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview)
- [AI in .NET](https://learn.microsoft.com/en-us/dotnet/ai/)

**Keywords:** `RAG, retrieval-augmented generation, embeddings, vector search, chunking, grounding, permissions`

**Follow-ups:**

-   How do you enforce document permissions in retrieval?
-   How do you choose chunk size and overlap?
-   How do you evaluate whether answers are grounded in the retrieved sources?

## ai-003 --- What is MCP?

**question_id:** `ai-003`\
**topic_id:** `ai`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is MCP?

**Answer**

Model Context Protocol provides a standardized way for AI systems to
interact with external tools and data sources. It can connect an agent
to repositories, work tracking, documentation or other controlled
capabilities. Security remains critical: tools need least privilege,
authentication, authorization, auditing and safe execution boundaries.
An agent that can deploy or modify production should have much stronger
controls than a read-only assistant.

**More concretely:**
- **Architecture:** an MCP **host** (an IDE, a chat app or an agent) runs **clients** that connect to MCP **servers**. A server exposes **tools** (actions such as `create_ticket`), **resources** (readable context such as files or records) and **prompts** (reusable templates).
- **Protocol:** JSON-RPC 2.0 over **stdio**, for local servers launched as a process, or **Streamable HTTP**, for remote servers. Remote servers use OAuth 2.1 for authorization.
- **Why it matters:** you write one integration (an MCP server for your ticketing system or database) instead of a custom plugin per AI product. In .NET, the official `ModelContextProtocol` C# SDK provides `[McpServerTool]` attributes and hosting.

**Security specifics:**
- Tool descriptions and tool outputs are untrusted input, because a malicious server or document can attempt prompt injection.
- Scope tokens per server and per user.
- Require human confirmation for destructive tools.
- Log tool calls.
- Don't install unvetted servers, which are code running with your permissions.

**Real-world example**

An Azure DevOps
MCP server lets an agent read a work item and its linked repository;
read-only scopes are low risk, while a tool that can run SQL or trigger
deployments needs approvals and audit logs. Prompt injection hidden in a
ticket description, such as an instruction to reveal secrets, is a
practical attack path against agents that trust tool output.

**Official documentation**

- [MCP C# SDK](https://csharp.sdk.modelcontextprotocol.io/)

**Keywords:** `Model Context Protocol, MCP, tools, resources, AI agents, security`

**Follow-ups:**

-   What security risks come with giving an agent MCP tools?
-   How would you expose an internal API as an MCP server safely?
-   How does MCP differ from plain function calling?

## ai-004 --- What is prompt injection and how do you secure an LLM-powered application?

**question_id:** `ai-004`\
**topic_id:** `ai`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is prompt injection and how do you secure an LLM-powered
application?

**Answer**

Prompt injection is when untrusted text, such as a user message, web
page or document, contains instructions that override the application's
intent. Defend with least-privilege tools, separating trusted
instructions from untrusted data, input and output validation, human
approval for risky actions, content filtering, logging and no secrets in
prompts. Treat model output as untrusted input.

**Real-world example**

a
support chatbot with access to a refund tool was told in a customer
message to ignore its rules and issue refunds; restricting the tool to
amounts under a limit, requiring human approval above it and verifying
order ownership on the server removed the risk. The OWASP Top 10 for LLM
Applications lists this as a top risk.

**Example walkthrough.** Compare the input messages with the returned content. Model output still needs application validation before it becomes a business record.

**Official documentation**

- [OWASP GenAI project](https://genai.owasp.org/llm-top-10/)

**Keywords:**
`prompt injection, indirect injection, LLM security, tool permissions, output validation, least privilege`

**Follow-ups:**

-   What is indirect prompt injection?
-   Why can system prompts not fully prevent injection?
-   How do you limit damage if an injection succeeds?

## ai-005 --- How would you integrate Azure OpenAI or another LLM API into a .NET application in production?

**question_id:** `ai-005`\
**topic_id:** `ai`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you integrate Azure OpenAI or another LLM API into a .NET
application in production?

**Answer**

Use an abstraction such as Microsoft.Extensions.AI or Semantic Kernel,
authenticate with managed identity, keep prompts versioned, stream
responses, set timeouts, retries and token limits, cache where
appropriate, handle rate limits (429) and content-safety results, and
log usage and cost. Evaluate quality with test sets, not only manual
checks, and design for model changes.

**Real-world example**

a
document-summary feature behind a queue handled burst traffic with
per-tenant token quotas, fell back to a smaller model on 429s, stored
prompt and model version with each result and had a regression test set
of 200 sample documents run in CI whenever the prompt changed.

**Official documentation**

- [AI in .NET](https://learn.microsoft.com/en-us/dotnet/ai/)

**Keywords:**
`Azure OpenAI, LLM integration, Microsoft.Extensions.AI, rate limits, retries, cost control, evaluation`

**Follow-ups:**

-   How do you handle rate limits and retries for an LLM API?
-   How do you evaluate answer quality before release?
-   How do you keep token costs under control?


## ai-incident-01 --- A support bot invents a refund policy

**question_id:** `ai-incident-01`\
**topic_id:** `ai`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A support bot invents a refund policy. Explain how this fails on real inputs. Show the correction and a repeatable evaluation.

```text
answer = model(question)
```

**Answer**

**Cause.** The generator lacks current policy evidence.

**Correction.** Retrieve approved policy passages and abstain when evidence is insufficient.

**What happens.** `model(question)` answers "What is your refund window?" from its training data and general patterns. It confidently produces a plausible "30 days, no questions asked" that doesn't match your actual 14-day policy, or cites a discontinued policy. The model has no access to your current documents, and nothing forces it to say "I don't know".

**Fixed design (grounded RAG with abstention).**

```text
1. Retrieve top-k passages from the approved, current policy index (filtered by region/product, versioned).
2. Prompt: "Answer only from the sources below. Cite the source id. If they don't answer, say you can't help and offer a human."
3. Post-check: reject answers without a valid citation; route refund decisions to the policy API, not free text.
```

The evaluation set includes discontinued policies, out-of-scope questions and questions phrased to provoke an invention. It asserts on the *decision*, such as cited source id, abstained or escalated, rather than on wording, and runs on every prompt or model change.

**Regression check** — Ask about a discontinued policy and check citations. Use a fixed evaluation set and record the configuration and model revision with each run. Assert the application decision separately from generated wording so that paraphrases do not obscure a regression.

**Official documentation**

- [Copilot best practices](https://docs.github.com/en/copilot/get-started/best-practices)

**Keywords:** `AI-Assisted Development, RAG and MCP, scenario, refund, policy`

**Follow-ups:**

- What changes if two approved policies disagree?
- Which negative example belongs in the evaluation set?

# TOPIC --- IIS, Windows Hosting and Production Troubleshooting

**topic_id:** `iis`\
**priority:** `Legacy/Specialized`\
**category:** `Interview`

## iis-001 --- How does IIS hosting differ from ASP.NET Core hosting?

**question_id:** `iis-001`\
**topic_id:** `iis`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How does IIS hosting differ from ASP.NET Core hosting?

**Answer**

Traditional ASP.NET applications are deeply integrated with IIS hosting.
ASP.NET Core uses its own web server, Kestrel, and can run behind IIS as
a reverse proxy or with supported hosting integration. For legacy
enterprise systems, understanding application pools, bindings,
recycling, permissions and deployment behavior remains valuable.

**How ASP.NET Core runs under IIS:**
- The **ASP.NET Core Module (ANCM)**, installed with the Hosting Bundle, is a native IIS module that starts and manages the app.
- **In-process hosting** (the default since 3.0): the app runs *inside* `w3wp.exe` using `IISHttpServer`. It's faster because there's no proxy hop, and there's one app per app pool.
- **Out-of-process hosting:** IIS reverse-proxies to a separate `dotnet.exe` process running Kestrel. Use it when you need Kestrel features or several apps sharing a pool.
- `web.config` still exists, but only to configure ANCM (`hostingModel`, `processPath`, environment variables, `stdoutLogEnabled`). App settings live in `appsettings.json`.
- **Classic ASP.NET**, by contrast, runs on `System.Web` with the integrated pipeline, `Global.asax` and HTTP modules and handlers.

**Common gotchas:**
- Set the app pool to **No Managed Code** for ASP.NET Core.
- The app pool identity needs file permissions.
- Missing the Hosting Bundle gives **HTTP 500.19 or 500.30**.
- Startup errors show up in the Event Log or stdout logs.
- `PathBase` matters for virtual applications.

**Real-world example**

A Web Forms app on IIS works with Windows
authentication and the app pool identity connecting to SQL Server, while
an ASP.NET Core API on the same server runs in-process through the
ASP.NET Core Module. A common deployment failure is a missing hosting
bundle, which appears as HTTP 500.19 or 502.5 errors.

**Official documentation**

- [IIS hosting](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/iis/)

**Keywords:**
`IIS, ASP.NET Core Module, in-process hosting, out-of-process hosting, Kestrel, app pools`

**Follow-ups:**

-   What is the difference between in-process and out-of-process hosting under IIS?
-   How do app pool recycling settings affect an ASP.NET Core app?
-   Why might you still host ASP.NET Core on IIS?

## iis-002 --- An IIS application becomes slow over time but is fast after restart. What do you investigate?

**question_id:** `iis-002`\
**topic_id:** `iis`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

An IIS application becomes slow over time but is fast after restart.
What do you investigate?

**Answer**

Look for resource accumulation: memory retention, unbounded caches,
connection leaks, thread-pool starvation, long-running requests,
file/socket leaks or growing queues. Compare telemetry before and after
restart and capture diagnostics during degradation. Restarting may
mitigate symptoms but should not be treated as the root-cause fix.

**Concrete evidence to collect while it's slow, before restarting:**
- **Memory:** private bytes and the GC heap rising steadily (`dotnet-counters`, or perfmon `.NET CLR Memory`). Take a memory dump now and one later, and compare the top types. Typical causes are a static dictionary cache, event handlers never unsubscribed, or `HttpClient` created per request.
- **Threads:** the thread count climbing and requests queued (`W3SVC_W3WP` Requests Executing / Queue). Take a dump and look for threads blocked on locks or `.Result`.
- **Connections:** SQL user connections from this app growing (`sys.dm_exec_sessions` by `program_name`). That means connections aren't disposed, or a pool is exhausted.
- **Handles and sockets:** handle count growing, or many `TIME_WAIT` sockets (`netstat -ano`).
- **Recycling:** check whether app pool recycling is hiding the problem (default every 1,740 minutes) and whether overlapped recycles cause cold starts.

Use DebugDiag rules or `procdump -ma -m 2000 <pid>` to capture a dump automatically when memory exceeds 2 GB.

**Real-world example**

A legacy app slowed over several days until the
nightly app pool recycle; a memory dump analyzed with dotnet-dump or
WinDbg showed millions of retained objects in a static Dictionary cache
with no expiry, plus unclosed SqlDataReaders. The scheduled recycle was
the stopgap, and the real fix replaced the cache with a size-limited
MemoryCache.

**Official documentation**

- [IIS hosting](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/iis/)

**Keywords:**
`IIS slowdown, memory growth, thread-pool starvation, connection leaks, app pool recycling, dumps`

**Follow-ups:**

-   What would you capture before restarting the app pool?
-   Why is periodic recycling a workaround rather than a fix?
-   How do you find a database connection leak?

## iis-003 --- What causes database connection exhaustion?

**question_id:** `iis-003`\
**topic_id:** `iis`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What causes database connection exhaustion?

**Answer**

Connections can be held too long by slow queries, excessive concurrency,
incorrect disposal, blocked transactions or an undersized pool. Scaling
from one to many API instances can multiply the aggregate number of
connections against SQL. Increasing the pool blindly can worsen database
overload, so investigate query duration, connection usage, database
capacity and application concurrency first.

**Concrete numbers and signs:**
- The SqlClient pool defaults to **Max Pool Size = 100** per connection string per process. 8 instances means up to 800 connections against one database. Azure SQL tiers have worker and session limits, so this can hit the database limit before the app limit.
- The error is `InvalidOperationException: Timeout expired. The timeout period elapsed prior to obtaining a connection from the pool.` It's a *pool* wait (default 15 s), not a query timeout.
- **Leak pattern:** a connection opened without `using` or `await using`, an `SqlDataReader` not disposed, or a `DbContext` captured in a singleton. Pooled-connection counts in `dotnet-counters` (`Microsoft.Data.SqlClient.EventSource`) climb and never fall.
- **Not a leak:** slow queries or blocking hold connections longer. At 200 requests per second × 0.5 s per query, you need about 100 concurrent connections (Little's law).

The fixes: dispose deterministically, keep transactions short, fix slow queries and blocking, cap concurrency (bulkhead) for heavy endpoints, and only then tune pool size with database capacity in mind.

**Real-world example**

After
scaling an API from 2 to 20 instances, SQL Server ran out of connections
because each instance had a Max Pool Size of 100; the root cause was a
report holding a connection for 30 seconds inside a transaction while
awaiting an external call. Shortening the transaction and capping pool
size per instance fixed it; the classic symptom is the error saying the
timeout expired while obtaining a connection from the pool.

**Official documentation**

- [IIS hosting](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/iis/)

**Keywords:** `connection pool exhaustion, SqlConnection, disposal, long transactions, Max Pool Size, scaling out`

**Follow-ups:**

-   How do you see how many connections each instance holds?
-   Why can increasing Max Pool Size make the database problem worse?
-   How does async code affect how long connections are held?

## iis-004 --- How do you diagnose high CPU or hangs in a w3wp process?

**question_id:** `iis-004`\
**topic_id:** `iis`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you diagnose high CPU or hangs in a w3wp process?

**Answer**

Identify whether CPU is in managed code, native code or the GC; capture
dumps or traces during the problem with procdump, dotnet-dump, PerfView
or Application Insights Profiler, then analyze stacks for hot methods,
lock contention or blocked threads. Check IIS logs, request queue
length, app pool recycling and thread-pool settings.

**Real-world example**

a legacy site hit 100 percent CPU every morning; three dumps taken 30
seconds apart showed many threads in a Regex evaluation on a
user-supplied search string with catastrophic backtracking, similar to
the 2019 Cloudflare outage caused by a regular expression; adding a
regex match timeout and simplifying the pattern ended the spikes.

**Official documentation**

- [IIS hosting](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/iis/)

**Keywords:** `w3wp high CPU, hangs, DebugDiag, ProcDump, dotnet-dump, thread analysis`

**Follow-ups:**

-   How do you capture a dump at the right moment?
-   What do you look for in the threads of a hang dump?
-   How do you tell a CPU hotspot from a lock contention problem?

## iis-005 --- What is the Kerberos double-hop problem and how do you solve it?

**question_id:** `iis-005`\
**topic_id:** `iis`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is the Kerberos double-hop problem and how do you solve it?

**Answer**

With Windows authentication, a web server can impersonate the user to
reach resource A, but forwarding the same identity to a second server
such as SQL Server usually fails because delegation is not permitted;
the result is anonymous logon or access denied. Fixes include Kerberos
constrained delegation (preferably resource-based), using a service
account or managed identity with a trusted-subsystem model, or passing
identity as claims.

**Real-world example**

an intranet app worked locally
but returned login failed for NT AUTHORITY ANONYMOUS LOGON in production
when it queried a remote SQL Server on behalf of users; the team
configured SPNs and constrained delegation for the app pool account, and
later redesigned the app to use a service identity with user
authorization inside the application.

**Official documentation**

- [IIS hosting](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/iis/)

**Keywords:**
`Kerberos double hop, constrained delegation, resource-based delegation, impersonation, SPNs`

**Follow-ups:**

-   What is resource-based constrained delegation?
-   How do you check that SPNs are configured correctly?
-   When would you avoid delegation and use a service account instead?


## iis-incident-01 --- A deployment drops the application path

**question_id:** `iis-incident-01`\
**topic_id:** `iis`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A deployment drops the application path. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```csharp
return Redirect("/login");
```

**Answer**

**Cause.** A root-relative redirect loses the IIS virtual application prefix.

**Correction.** Generate a local URL relative to the application base.

**What happens.** The app is hosted as an IIS *virtual application* at `https://host/portal`. `Redirect("/login")` sends `Location: /login`, which the browser resolves to `https://host/login`, outside the application. Users get a 404, or a different site's login page. It worked locally because the app ran at the root.

**Evidence to collect first:** the `Location` header of the 302 response, `HttpContext.Request.PathBase` (which should be `/portal`), and the IIS site and application bindings.

**Fixed code.**

```csharp
return LocalRedirect(Url.Content("~/login"));          // "~/" includes PathBase -> /portal/login
// or: return RedirectToAction("Login", "Account");    // routing generates PathBase-aware URLs
```

In Razor, use `~/` or tag helpers (`asp-page`, `asp-action`) instead of hand-written absolute paths. `LocalRedirect` also blocks open redirects to external hosts.

**Regression check** — Host under /portal and check the Location header. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [IIS hosting](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/iis/)

**Keywords:** `IIS, Windows Hosting and Production Troubleshooting, scenario, application, path`

**Follow-ups:**

- What changes if a proxy rewrites the path prefix?
- How would you detect configuration drift between two environments?

# TOPIC --- Code Review, Mentoring and Architecture Decisions

**topic_id:** `leadership`\
**priority:** `Strong`\
**category:** `Interview`

## leadership-001 --- What do you look for in a senior-level code review?

**question_id:** `leadership-001`\
**topic_id:** `leadership`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What do you look for in a senior-level code review?

**Answer**

I check correctness, architecture, security, performance, concurrency,
reliability, observability, testing and operational impact. I
distinguish blockers from preferences and explain the principle behind
important comments. A good review improves the system and teaches
reusable engineering practices rather than becoming a personal style
argument.

**What I actually comment on, with examples:**
- **Correctness and edge cases:** "What happens when this list is empty or has 10,000 items?" "This compares a `DateTime` in local time with UTC."
- **Failure modes:** "If the publish fails after `SaveChanges`, the event is lost. Can we use the outbox here?" "This retry isn't idempotent."
- **Security:** a missing authorization check on a new endpoint, user input in SQL or logs, secrets in config.
- **Operability:** logs with enough context, metrics for the new queue, feature flag or rollback path, a migration that's safe during a rolling deploy.
- **Tests:** do they prove the behavior and the edge case that was fixed, or only call the code?
- **Design:** does this belong in this layer, and will the next feature require editing five places?

I label comments as **blocking**, **suggestion** or **nit**, I keep reviews small (under about 400 lines) and quick, and I let formatters and analyzers handle style so humans can focus on these points.

**Real-world example**

In a pull request adding an endpoint, a
senior reviewer flags blockers (a missing tenant check, an N+1 query, no
cancellation token), marks style nits as optional and links the team's
API guidelines. Google's published engineering practices say reviewers
should favor approving a change that definitely improves overall code
health even if it is not perfect.

**Worked example.** Review the failure between committing an order and publishing its event. Ask how the system recovers from that interruption.

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:**
`code review, design feedback, maintainability, security, tests, review culture`

**Follow-ups:**

-   How do you give critical feedback without blocking the author?
-   What would you never approve, regardless of deadlines?
-   How do you keep reviews fast on a busy team?

## leadership-002 --- How do you make an architecture decision when no option is perfect?

**question_id:** `leadership-002`\
**topic_id:** `leadership`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you make an architecture decision when no option is perfect?

**Answer**

Start with requirements and constraints, define decision criteria,
compare alternatives and document trade-offs. Criteria may include
reliability, scalability, security, cost, delivery time, operational
complexity and team capability. Record the decision and assumptions in
an ADR. Architecture is about choosing the best trade-off for the
business, not selecting the most fashionable technology.

**Concrete technique.** A weighted decision matrix plus an ADR:

| Criterion (weight) | Option A: Service Bus | Option B: Kafka (Event Hubs) |
|---|---|---|
| Fits workload: commands, per-order ordering (5) | 5 | 3 |
| Replay of history (3) | 2 | 5 |
| Team experience (3) | 4 | 2 |
| Operating cost (2) | 4 | 3 |

The ADR records the context, the options, the decision, the **consequences** (what we accept, such as "no replay; use an event store if needed"), and the **revisit triggers** ("if we need to reprocess more than 7 days of history, or exceed 1,000 messages/s per entity"). Prefer **reversible** decisions where possible, and spend the time on irreversible ones such as data models and public contracts. Disagree and commit: once decided, everyone supports it, and the triggers are the agreed way to reopen it.

**Real-world example**

Choosing between Kafka and Azure Service Bus for order events,
a team wrote an ADR scoring replay needs, operational skills, cost and
Azure integration, chose Service Bus and set a trigger to revisit if
analytics replay became a requirement. Amazon's two-way-door versus
one-way-door framing helps decide how much analysis a decision deserves.

**Worked example.** Record the workload assumption behind the choice and the threshold that would trigger reconsideration.

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:**
`architecture decisions, trade-offs, ADRs, reversibility, stakeholders, risk`

**Follow-ups:**

-   How do you record a decision so the next team understands it?
-   How do you tell a reversible decision from an irreversible one?
-   How do you handle a decision you disagreed with but must implement?

## leadership-003 --- How do you mentor developers without becoming a bottleneck?

**question_id:** `leadership-003`\
**topic_id:** `leadership`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you mentor developers without becoming a bottleneck?

**Answer**

Use a progression of explain -\> pair -\> review -\> delegate -\> trust.
Establish standards and examples, automate basic checks, and let
developers own increasingly difficult decisions. The goal is to increase
team capability rather than making every change dependent on the lead.
Mentoring should improve both technical skill and engineering judgment.

**Concrete mechanisms:**
- **Written standards** (coding guidelines, ADRs, "how we do migrations") and **templates** (service template, PR checklist), so answers don't depend on asking me.
- **Automation:** analyzers, formatters, architecture tests and CI checks catch the routine issues, so reviews can focus on design.
- **Delegated ownership:** each mid-level engineer owns a component, including its reviews and on-call. I review their reviews for a while, then step back.
- **Office hours and pairing** on hard problems, instead of being pinged on every PR.
- **Coaching questions** instead of answers: "What happens if this call times out?" The person finds the issue themselves and remembers it.
- **Visible growth:** agree one stretch goal per quarter with each person, for example "lead the design review for the billing change".

The measure of success is that work and decisions keep moving when I'm on holiday.

**Real-world example**

A lead pairs with a mid-level developer on the first
saga implementation, reviews their next design document, then lets them
present the ADR and own the rollout, while checklists, templates and a
CI analyzer remove repetitive review comments. A lead who approves every
pull request becomes the release bottleneck.

**Worked example.** Let the learner own the next change and explain the trade-off during review. Independent repetition reveals whether the lesson transferred.

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:**
`mentoring, delegation, pairing, knowledge sharing, ownership, growth`

**Follow-ups:**

-   How do you know a developer is ready for more ownership?
-   How do you share knowledge so you are not the only expert?
-   How do you balance mentoring with your own delivery work?

## leadership-004 --- How do you facilitate a design review so it leads to a decision rather than a debate?

**question_id:** `leadership-004`\
**topic_id:** `leadership`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you facilitate a design review so it leads to a decision rather than a debate?

**Answer**

Send a short design document in advance (problem, constraints, options considered, recommendation, risks) so the meeting is for decisions, not presentations. Name a decision owner and an expected deadline, and state which decision types need consensus and which are the owner's call after input.

In the meeting, separate clarifying questions from objections, ask reviewers to state the failure scenario behind a concern, and time-box open debates. Capture the outcome as an Architecture Decision Record with the context, decision and consequences, including dissent, so the reasoning survives staff changes.

Prefer reversible decisions made quickly and invest review time in the hard-to-reverse ones such as data models and public APIs. Example: two senior engineers disagreed on a message broker; a one-week spike with agreed success criteria resolved it with data, and the ADR recorded why.

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `design review, ADR, decision owner, trade-offs, disagree and commit, reversible decisions`

**Follow-ups:**

-   How do you handle a senior engineer who blocks consensus?
-   When is an ADR overkill?
-   How do you review a design you disagree with?

## leadership-005 --- How do you decide what to do about technical debt and how do you make the case to the business?

**question_id:** `leadership-005`\
**topic_id:** `leadership`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you decide what to do about technical debt and how do you make the case to the business?

**Answer**

First classify the debt: deliberate and prudent (shipped to hit a date, with a plan), accidental, and bit-rot. Then rank by cost of delay: how often the code is changed, how many incidents or bug fixes it causes, how much it slows delivery, and security or compliance risk.

Debt in code nobody touches is low priority. Express the case in business terms, such as fewer incidents, faster lead time or reduced onboarding time, backed by metrics like change failure rate and cycle time rather than "the code is ugly".

Fund it steadily instead of with a big rewrite: reserve a percentage of each sprint, pair debt fixes with feature work in the same area (the boy-scout rule), and use the strangler approach for large replacements.

Example: a flaky payment module that caused four incidents in a quarter justified two sprints of refactoring and tests with measurable incident reduction afterwards.

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `technical debt, prioritization, cost of delay, strangler, change failure rate, business case`

**Follow-ups:**

-   When is a rewrite justified?
-   How do you prevent new debt?
-   How do you track debt visibly?


## leadership-incident-01 --- A release review has no accountable decision maker

**question_id:** `leadership-incident-01`\
**topic_id:** `leadership`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A release review has no accountable decision maker. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
ship = votes_for > votes_against
```

**Answer**

**Cause.** A vote hides unresolved reliability concerns.

**Correction.** Name the release owner, gather dissent and agree measurable stop conditions before rollout.

**What happens.** The go/no-go meeting is a vote. Four people vote "ship" because the features are ready. Two SREs vote "no" because the rollback path is untested. The majority wins, nobody owns the outcome, and the SREs' concern is never resolved. When the release fails, there's no agreed trigger for stopping it and no one with the authority to call it.

**What to do first:**
- Name a single **release owner** with decision authority, and record it.
- Turn each dissenting concern into a concrete question with an owner: "Has rollback been tested in staging this week?"
- Agree measurable **stop conditions** before rollout, for example error rate above 1% or p95 latency above 800 ms for 10 minutes at the 5% canary stage, triggers an automatic halt.
- Inform support and on-call of the window and the rollback plan.

**Demonstrate the outcome:** a written decision record (the decision, owner, dissent and how it was addressed, stop conditions), plus a rehearsed rollback with its measured duration.

**Regression check** — Rehearse a failed rollback and document who pauses the release. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)

**Keywords:** `Code Review, Mentoring and Architecture Decisions, scenario, decision, maker`

**Follow-ups:**

- What changes if the designated approver is unavailable?
- Which outcome would you revisit with the team a week later?

# TOPIC --- High-Value Senior Comparisons

**topic_id:** `comparisons`\
**priority:** `Core`\
**category:** `Interview`

## comparisons-001 --- EF Core versus Dapper?

**question_id:** `comparisons-001`\
**topic_id:** `comparisons`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

EF Core versus Dapper?

**Answer**

EF Core is a full ORM providing LINQ, change tracking, relationship
mapping and migrations. Dapper is a lightweight mapper around SQL and
gives direct control over SQL. EF Core is productive for domain-heavy
applications; Dapper is useful for SQL-centric or carefully optimized
read paths. Both can coexist when there is a measured reason, but
multiple data-access approaches increase complexity.

**Same query in both.**

```csharp
// EF Core: LINQ, typed, provider-translated
var orders = await db.Orders.AsNoTracking()
    .Where(o => o.CustomerId == id && o.Status == OrderStatus.Open)
    .Select(o => new OrderDto(o.Id, o.Total))
    .ToListAsync();

// Dapper: you write the SQL, it maps the rows
var orders = await conn.QueryAsync<OrderDto>(
    "SELECT Id, Total FROM Orders WHERE CustomerId = @id AND Status = @status",
    new { id, status = (int)OrderStatus.Open });
```

With `AsNoTracking` and projections, modern EF Core is close to Dapper for typical queries. The gap shows mainly on very hot paths and in complex hand-tuned SQL: CTEs, window functions, hints, multiple result sets. A common pragmatic split is EF Core for writes, aggregates and migrations, and Dapper (or EF `SqlQuery<T>`) for heavy reporting reads, sharing the same connection and transaction when needed.

**Real-world example**

Dapper was created at Stack Overflow to make SQL-heavy read paths fast;
many systems use EF Core for write-side aggregates and migrations and
Dapper or a stored procedure for a complex reporting query. EF Core 7
added ExecuteUpdate and ExecuteDelete, which narrowed the gap for bulk
operations.

**Official documentation**

- [EF Core](https://learn.microsoft.com/en-us/ef/core/)

**Keywords:** `EF Core, Dapper, ORM, micro-ORM, change tracking, raw SQL, performance`

**Follow-ups:**

-   Can EF Core and Dapper share a connection and a transaction?
-   When does EF Core's generated SQL become a problem?
-   How do you keep Dapper SQL safe from injection?

## comparisons-002 --- RabbitMQ versus Kafka versus Azure Service Bus?

**question_id:** `comparisons-002`\
**topic_id:** `comparisons`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

RabbitMQ versus Kafka versus Azure Service Bus?

**Answer**

RabbitMQ is a flexible broker with rich routing and messaging patterns.
Kafka is a distributed event-streaming platform optimized for durable
high-throughput streams, partitions and replay. Azure Service Bus is a
managed enterprise messaging service with queues/topics, dead-lettering
and Azure integration. Choose based on delivery semantics, ordering,
replay, throughput, retention and operational model.

**Side by side:**

| | RabbitMQ | Kafka | Azure Service Bus |
|---|---|---|---|
| Model | Broker routes messages via exchanges to queues; deleted when acknowledged | Distributed append-only log; retained by time or size | Managed broker: queues and topics with subscriptions |
| Ordering | Per queue (with a single consumer) | Per partition | Per session (`SessionId`) |
| Replay | No (once acknowledged it's gone; streams add some) | Yes, re-read from any offset | No (except dead-letter and deferred messages) |
| Throughput | Tens of thousands of msg/s per node | Millions of msg/s per cluster | Thousands to tens of thousands (Premium) |
| Features | Flexible routing, priorities, TTL, DLX | Consumer groups, compaction, Kafka Streams | DLQ, duplicate detection, scheduled messages, transactions, sessions |
| Ops | Self-hosted, or a managed offering | Complex self-hosted; Confluent or Event Hubs managed | Fully managed |

Use **Service Bus or RabbitMQ** for business commands and workflows, **Kafka or Event Hubs** for high-volume event streams, analytics and replay, and RabbitMQ when you need fine-grained routing or are on-premises.

**Real-world example**

LinkedIn created Kafka for high-volume activity feeds and metrics; an
order workflow needing retries, dead-lettering and per-message
processing on Azure fits Service Bus; a task-routing system with rich
routing keys in a self-hosted environment fits RabbitMQ. Kafka's replay
lets a new analytics consumer rebuild its state from historical events.

**Worked example.** A new consumer needing last week’s history has different retention needs from a worker handling only outstanding jobs.

**Official documentation**

- [RabbitMQ tutorials](https://www.rabbitmq.com/tutorials)
- [Apache Kafka](https://kafka.apache.org/documentation/)
- [Azure Service Bus](https://learn.microsoft.com/en-us/azure/service-bus-messaging/)

**Keywords:** `RabbitMQ, Kafka, Azure Service Bus, message broker, event streaming, ordering, retention`

**Follow-ups:**

-   When does Kafka's log retention matter for your design?
-   Which of the three handles per-entity ordering best, and how?
-   What operational cost does each option carry?

## comparisons-003 --- Monolith versus modular monolith versus microservices?

**question_id:** `comparisons-003`\
**topic_id:** `comparisons`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Monolith versus modular monolith versus microservices?

**Answer**

- **Monolith:** one deployable and usually one database. Calls are in-process and transactions are ACID, so it's the simplest option to build, debug and run. The problem isn't the single deployable. It's the *lack of internal boundaries*: any code can call anything, so changes ripple and teams step on each other ("big ball of mud").
- **Modular monolith:** still one deployable, but split into **modules with enforced boundaries**: Orders, Billing, Catalog. Each has its own public API (interfaces or in-process messages), its own data (separate schemas or DbContexts, no cross-module joins) and internal types marked `internal`. Architecture tests enforce the boundaries. You keep in-process speed and simple operations while gaining the modularity that microservices promise.
- **Microservices:** modules become independently deployable services with **their own databases**, talking over HTTP or gRPC or messaging. You gain independent deploys, scaling and technology choices per service, and team autonomy. You pay with network failures, eventual consistency (sagas instead of transactions), distributed tracing, versioned contracts, more infrastructure (Kubernetes, a service mesh, many pipelines) and harder local development.

**Deciding:**
- Microservices mainly solve an **organisational** problem: many teams needing to ship independently. They also help with genuinely different scaling or availability needs per component.
- With one or two teams, or an unclear domain, start with a **modular monolith**. Clean module boundaries make it cheap to extract a service later. Badly drawn service boundaries are very expensive to fix.
- Warning signs of a **distributed monolith:** services that must deploy together, share a database, or make long synchronous call chains. You get the costs of both styles and the benefits of neither.
- Migration path: use the strangler fig. Put a gateway or YARP in front of the monolith, then extract one module at a time, starting with the one that has the clearest boundary and the strongest reason to be independent.

**Real-world example**

Shopify has publicly described
running a very large Rails application as a modular monolith with
enforced component boundaries rather than splitting it into hundreds of
services, while Amazon Prime Video's 2023 engineering article described
moving a video-quality monitoring component from distributed serverless
back into a single process to cut cost substantially.

**Official documentation**

- [Application architectures](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures)

**Keywords:**
`monolith, modular monolith, microservices, module boundaries, deployment, team size`

**Follow-ups:**

-   How do you enforce module boundaries in a modular monolith?
-   What signals tell you it is time to extract a service?
-   What does a modular monolith cost compared with a plain monolith?

## comparisons-004 --- Abstract class versus interface in modern C#, and Task versus ValueTask?

**question_id:** `comparisons-004`\
**topic_id:** `comparisons`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Abstract class versus interface in modern C#, and Task versus ValueTask?

**Answer**

An interface defines a contract and supports multiple implementation,
and since C# 8 can include default members; an abstract class can hold
state, constructors and shared behavior but allows single inheritance.
Use interfaces for capabilities and abstractions that vary, and abstract
classes for shared base behavior. Task allocates an object; ValueTask
can avoid allocation when a result is often synchronously available but
must be awaited once and not reused casually.

**Real-world example**

a
cache-backed GetPriceAsync that returns from memory 95 percent of the
time returned ValueTask to avoid allocations on a very hot path, while a
repository interface with several implementations stayed an interface so
unit tests could use fakes.

**Worked example.** Use an interface for unrelated implementations sharing an operation. A common base can also enforce one shared construction rule.

**Official documentation**

- [ValueTask](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.valuetask)

**Keywords:**
`abstract class, interface, default interface methods, Task, ValueTask, allocation`

**Follow-ups:**

-   What restrictions apply when consuming a ValueTask?
-   When would you add a default interface method instead of a new interface?
-   Why should most public APIs still return Task?


## comparisons-incident-01 --- A queue migration loses billing notifications

**question_id:** `comparisons-incident-01`\
**topic_id:** `comparisons`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A queue migration loses billing notifications. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
queue.receive_next()
```

**Answer**

**Cause.** Competing consumers share deliveries while billing and shipping each need every event.

**Correction.** Give each business capability its own durable subscription.

**What happens.** The team moved from a pub/sub topic to a single queue. Billing and Shipping both consume from that one queue, so they're **competing consumers**: each message goes to whichever one receives it first. About half the `InvoiceIssued` events reach only Shipping, which acknowledges them and discards what it doesn't need. Those billing notifications are lost permanently.

**Safer design.**

```text
Publisher --> topic "invoices" --+--> subscription "billing"  (own DLQ, own retry)
                                 +--> subscription "shipping" (own DLQ, own retry)
```

In Azure Service Bus, that's a topic with one subscription per capability. In RabbitMQ, it's a fanout or topic exchange bound to one queue per capability. Each capability then gets every event and acknowledges independently, so a slow or failing consumer doesn't affect the others. The test publishes one event and asserts that *both* subscriptions receive and acknowledge it exactly once.

**Regression check** — Publish one event and verify both independently acknowledge. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [EF Core](https://learn.microsoft.com/en-us/ef/core/)

**Keywords:** `High-Value Senior Comparisons, scenario, billing, notifications`

**Follow-ups:**

- What changes if shipping adds a second consumer instance?
- What would the caller observe during partial failure?

# TOPIC --- Senior/Lead Production Scenarios

**topic_id:** `scenarios`\
**priority:** `Core`\
**category:** `Interview`

## scenarios-001 --- Production API intermittently returns 500. What is your approach?

**question_id:** `scenarios-001`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Production API intermittently returns 500. What is your approach?

**Answer**

Establish scope and impact, then correlate error logs, trace IDs,
exceptions, deployment changes, dependency failures and resource
saturation. Determine whether one endpoint, tenant, region or instance
is affected. Apply a safe mitigation if necessary, but continue
root-cause analysis. After fixing, add regression coverage and
monitoring to prevent recurrence.

**Concrete steps:**
1. **Quantify:** error rate by route, instance, version and tenant in Application Insights or Grafana. "2% of POST /orders on instances running build 1.8, since 14:05" is already half the diagnosis.
2. **Get the exception:** search logs by trace id for one failing request. Typical findings are `DbUpdateConcurrencyException`, `TaskCanceledException` (a dependency timeout), `ObjectDisposedException` (a lifetime bug), or `InvalidOperationException` from a pool timeout.
3. **Correlate:** a deploy at 14:00? A dependency's error rate rising at the same time? One unhealthy instance (memory, disk, a bad node)?
4. **Mitigate:** roll back, turn off the feature flag, or remove the bad instance from rotation.
5. **Fix and prove it:** reproduce with a test, fix it, and add an alert on that error class.

Intermittent errors often come from concurrency (shared `DbContext` or non-thread-safe singletons), timeouts under load, one unhealthy replica, or retries surfacing as conflicts.

**Real-world example**

After a Tuesday
release, 2 percent of requests returned 500 for one tenant only.
Searching Application Insights by operation ID showed a
NullReferenceException on a new optional field that only that tenant
left empty; the team rolled forward with a null check, added a
regression test and an alert on exception rate per endpoint, and wrote a
short post-incident review.

**Worked example.** Group errors by deployment instance and route. A single unhealthy replica can produce intermittent failures across identical requests.

**Official documentation**

- [Incident management](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/incident-response)

**Keywords:**
`intermittent 500 errors, correlation IDs, logs, traces, recent deployments, dependency failures`

**Follow-ups:**

-   How do you find what the failing requests have in common?
-   What do you check if the errors started without any deployment?
-   How do you mitigate while the root cause is still unknown?

## scenarios-002 --- RabbitMQ backlog keeps increasing. What do you investigate?

**question_id:** `scenarios-002`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

RabbitMQ backlog keeps increasing. What do you investigate?

**Answer**

Check arrival rate versus processing rate, consumer count, processing
latency, retries, DLQ growth, broker health, CPU/memory, prefetch and
downstream latency. If work is safely parallelizable, scale consumers,
but first check whether SQL or another dependency is saturated.
Otherwise scaling consumers can amplify the bottleneck.

**Use the numbers.** If 120 messages per second arrive and consumers acknowledge 100, the backlog grows by 20/s, which is 72,000 an hour. Then ask why processing is 100/s:
- **Consumer side:** how many consumers, `prefetch` and concurrency settings, and average processing time per message. 10 consumers × 1 msg × 100 ms = 100/s.
- **Downstream:** if each message does a SQL write that now takes 300 ms because of blocking or a missing index, scaling consumers just creates more blocked SQL sessions.
- **Failures:** a high redelivery rate (`redelivered` flag, `nack` counts) means poison messages are being retried in a loop and eating capacity. Route them to a DLX after N attempts.
- **Broker health:** memory or disk alarms trigger publisher flow control, and a queue on one node is CPU-bound.

**Fix:** remove the downstream bottleneck first, then scale consumers (KEDA on queue length), tune prefetch (about 10–50), batch writes, and set a queue length limit or TTL with an alert, so a backlog can't grow without anyone noticing.

**Real-world example**

A queue of invoice-generation messages grew from 1,000 to
500,000 during month-end; consumers were fully busy but SQL showed lock
waits from one heavy update. Adding consumers worsened blocking; the fix
was batching the update and adding an index, then scaling consumers to
the new limit and tuning prefetch.

**Worked example.** At 120 arrivals and 100 acknowledgements per second, backlog grows by 1,200 messages per minute.

**Official documentation**

- [RabbitMQ tutorials](https://www.rabbitmq.com/tutorials)
- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:**
`RabbitMQ backlog, consumer throughput, prefetch, poison messages, scaling consumers, queue metrics`

**Follow-ups:**

-   How do you tell slow consumers from a poison message loop?
-   What prefetch setting would you start with, and why?
-   When does adding consumers not help?

## scenarios-003 --- Kubernetes Pods are healthy but users receive 503. What could be wrong?

**question_id:** `scenarios-003`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Kubernetes Pods are healthy but users receive 503. What could be wrong?

**Answer**

Trace the request path Ingress -\> Service -\> endpoints -\> Pods -\>
container. Inspect Service selectors, endpoint membership, readiness,
ports, ingress routing, DNS, TLS and network policies. A running process
can still be unavailable to traffic. Gateway and application logs should
be correlated with traces.

**Concrete checks, in order:**

```bash
kubectl get endpointslices -l kubernetes.io/service-name=orders   # empty? -> selector/label mismatch or Pods not Ready
kubectl describe svc orders                                        # selector, port -> targetPort mapping
kubectl get pods -l app=orders -o wide                             # Ready 0/1? readiness failing
kubectl describe ingress orders                                    # backend service name/port, path rules
kubectl logs -n ingress-nginx deploy/ingress-nginx-controller | grep 503
```

**Common causes:**
- The Service selector doesn't match the Pod labels.
- `targetPort` is 80 while the app listens on **8080**, the .NET 8+ default.
- The readiness probe fails, so there are no endpoints.
- The ingress points at the wrong service or port.
- A NetworkPolicy blocks the ingress namespace.
- The ingress has a TLS or host mismatch.
- During rollouts, Pods are terminated before the load balancer stops routing to them. Fix that with a `preStop` sleep and readiness gates.

"Healthy" in `kubectl get pods` only means the container runs. It says nothing about whether traffic can reach it.

**Real-world example**

After a Helm change the
Service selector said app orders-api while the Pods were labeled app
orders; kubectl get endpoints showed no endpoints, so the Ingress
returned 503 even though the Pods were Running and Ready. Other common
causes are a mismatched targetPort or a wrong readiness path.

**Official documentation**

- [Debug Kubernetes services](https://kubernetes.io/docs/tasks/debug/debug-application/debug-service/)

**Keywords:**
`503 errors, readiness probes, Service selectors, endpoints, ingress, Kubernetes networking`

**Follow-ups:**

-   How do you check that the Service actually has endpoints?
-   How can a wrong readiness probe cause 503s while pods look healthy?
-   What ingress controller logs would you check?

## scenarios-004 --- Memory usage grows until a Pod is OOMKilled. How do you investigate and mitigate?

**question_id:** `scenarios-004`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Memory usage grows until a Pod is OOMKilled. How do you investigate and
mitigate?

**Answer**

Confirm the growth pattern in metrics, check whether it is a leak or
simply an undersized limit, compare requests and limits with the GC heap
size, and capture dumps or gcdumps before the restart. Mitigate with a
higher limit or an extra replica, then fix the root cause such as
unbounded caches, static collections, large payload buffering or
undisposed resources.

**Real-world example**

an export endpoint loaded
entire result sets into a List and a MemoryStream before sending, so
three concurrent exports exceeded the limit; streaming rows directly to
the response and paginating the query kept memory flat and removed the
OOM events.

**Official documentation**

- [Debug a .NET memory leak](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/debug-memory-leak)

**Keywords:**
`OOMKilled, memory growth, heap dumps, GC settings, container limits, mitigation`

**Follow-ups:**

-   How do you capture a heap dump before the pod is killed?
-   When is raising the memory limit the right short-term fix?
-   How do you tell native memory growth from managed heap growth?

## scenarios-005 --- Customers report being charged twice. How do you investigate and prevent it?

**question_id:** `scenarios-005`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Customers report being charged twice. How do you investigate and prevent
it?

**Answer**

Check logs and the payment provider's records to see whether two
distinct requests or one retried request created the charges. Common
causes are client retries after timeouts, double submits, message
redelivery and consumers that are not idempotent. Refund affected
customers, add idempotency keys, unique constraints and a state machine
for payment attempts, and reconcile with the provider daily.

**Real-world example**

a mobile app retried a payment request after a slow response
while the first request was still processing, and the server lacked an
idempotency key; adding a key stored with a unique index, disabling the
Pay button after the first tap and a nightly reconciliation job against
the provider's settlement file closed the gap.

**Official documentation**

- [Idempotent requests](https://docs.stripe.com/api/idempotent_requests)

**Keywords:**
`double charge, idempotency keys, payment provider, reconciliation, retries, refunds`

**Follow-ups:**

-   What evidence do you collect from the payment provider?
-   How do you refund affected customers safely?
-   Which design change prevents this from happening again?

## scenarios-006 --- Database CPU hits 100 percent right after a deployment. What do you do?

**question_id:** `scenarios-006`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Database CPU hits 100 percent right after a deployment. What do you do?

**Answer**

Stabilize first: roll back or disable the new feature through a flag if
the correlation is clear. Then find the top queries by CPU or reads with
Query Store or DMVs, compare execution plans before and after, and look
for missing indexes, N+1 queries, parameter sniffing, implicit
conversions or a new unbounded query. Fix, test under load and add
monitoring.

**Real-world example**

after a release adding a search filter,
one EF query began scanning a 50-million-row table because the filter
used ToLower on the column; the team rolled back, rewrote the predicate
to use a case-insensitive collation with an index and added a
query-duration alert for that endpoint.

**Official documentation**

- [SQL Server high CPU](https://learn.microsoft.com/en-us/troubleshoot/sql/database-engine/performance/troubleshoot-high-cpu-usage-issues)

**Keywords:**
`database CPU, deployment regression, Query Store, execution plans, missing indexes, rollback`

**Follow-ups:**

-   How do you find the query that changed after the deployment?
-   When would you roll back rather than add an index?
-   How would you catch this kind of regression before release?

## scenarios-007 --- How would you migrate 500 million rows to a new schema or database with minimal downtime?

**question_id:** `scenarios-007`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you migrate 500 million rows to a new schema or database with
minimal downtime?

**Answer**

Plan an incremental migration: create the new structure, copy historical
data in batches or through bulk tools, capture ongoing changes with CDC,
triggers or dual writes, validate counts and checksums continuously, run
both paths in shadow mode, rehearse the cutover, keep a rollback plan
and then switch reads and finally writes. Keep batches small to avoid
lock and log growth.

**Real-world example**

an insurer moving claims
history to a partitioned schema copied data in 100,000-row batches over
a week, used Change Tracking to sync changes, compared row counts and
hashes per partition and cut over in a 15-minute window, keeping the old
database read-only for 30 days as a fallback.

**Worked example.** At 10,000 rows per second the initial copy alone takes about 13.9 hours. Allow time to reconcile concurrent writes.

**Official documentation**

- [Azure Database Migration Service](https://learn.microsoft.com/en-us/azure/dms/)

**Keywords:** `large data migration, backfill, dual writes, change data capture, cutover, verification`

**Follow-ups:**

-   How do you verify that every row was migrated correctly?
-   How do you keep the old and new stores in sync during the backfill?
-   What is your rollback plan after cutover?

## scenarios-008 --- Immigration and legal case management: how would you design document handling, deadlines and auditability?

**question_id:** `scenarios-008`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Immigration and legal case management: how would you design document handling, deadlines and auditability?

**Answer**

Treat every case as a long-lived aggregate with a strict status workflow (draft, filed, RFE, approved), and make state transitions explicit and validated so illegal jumps are impossible.

Documents are sensitive: store files in encrypted blob storage with metadata in the database, virus-scan uploads, serve via short-lived signed URLs, and apply role- and case-based access so only assigned staff and the client see them.

Deadlines (filing windows, response dates) are business-critical, so model them as data, compute them with time-zone and holiday awareness, and drive reminders from a durable scheduler, not in-memory timers.

Keep an append-only audit trail of who viewed or changed what and when, because disputes and compliance reviews depend on it. Integrate with government e-filing or form systems through an adapter with idempotent submissions and retries, and store versions of generated forms.

Example: a missed response date triggers escalating alerts at 30, 7 and 1 day before the deadline and a visible dashboard of at-risk cases.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `case management, workflow, audit trail, document security, deadlines, signed URL, retention`

**Follow-ups:**

-   How would you handle a client's right to deletion with legal retention duties?
-   How do you test deadline calculations across time zones?
-   How do you support multi-tenant law firms?

## scenarios-009 --- Supply chain integration: how do you handle partner EDI/API feeds, duplicates and inventory accuracy?

**question_id:** `scenarios-009`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Supply chain integration: how do you handle partner EDI/API feeds, duplicates and inventory accuracy?

**Answer**

Partners send orders, shipment notices and stock updates over EDI files, SFTP or APIs, often late, duplicated or out of order. Put an anti-corruption layer at the edge that validates and translates each partner format into your canonical model, and store the raw message first so you can replay and audit it.

Make processing idempotent using the partner's document number plus type as a natural key, and handle out-of-order updates with version numbers or timestamps so an old stock count never overwrites a newer one.

Publish internal events through an outbox, treat inventory as event-driven and eventually consistent, and run periodic reconciliation jobs against the partner's source of truth with alerts on discrepancies.

Isolate each partner's failures with queues, retries, a dead-letter queue and per-partner rate limits so one bad feed does not stall others. Example: a duplicated advance shipment notice is detected by its document number and ignored, while a late stock snapshot is stored but not applied because a newer one exists.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `EDI, anti-corruption layer, idempotency, ordering, outbox, reconciliation, dead-letter queue, inventory`

**Follow-ups:**

-   How do you onboard a new partner quickly?
-   What do you do when the partner's data is wrong?
-   How do you reserve stock across channels?

## scenarios-010 --- Oil and gas or IoT telemetry: how would you ingest and query high-volume time-series data?

**question_id:** `scenarios-010`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Oil and gas or IoT telemetry: how would you ingest and query high-volume time-series data?

**Answer**

Sensors push millions of small readings a second, so separate ingestion from storage. Devices or gateways publish to Azure IoT Hub, Event Hubs or Kafka, which absorb bursts and decouple producers from consumers.

Stream processors (Azure Stream Analytics, Functions, Flink or a .NET worker with batching) validate, deduplicate by device and timestamp, enrich, and write in large batches. Store time-series in a purpose-built engine (Azure Data Explorer, TimescaleDB, InfluxDB) or partitioned tables, with hot, warm and cold tiers: raw data for days, downsampled aggregates (1 min, 1 hour) for months and cheap archive in blob storage for years.

Handle late and out-of-order events with event-time windows and watermarks, and alert in the stream on threshold breaches rather than polling the database. Edge devices buffer during connectivity loss and replay later, so ingestion must tolerate duplicates.

Example: a pressure sensor outage triggers an alert within seconds from the stream while dashboards query downsampled data in milliseconds.

**Official documentation**

- [Azure IoT Hub](https://learn.microsoft.com/en-us/azure/iot-hub/)

**Keywords:** `time series, IoT Hub, Event Hubs, stream processing, downsampling, retention tiers, watermark, late events`

**Follow-ups:**

-   How do you size partitions for ingestion?
-   How do you detect missing sensor data?
-   How would you retain raw data cheaply?

## scenarios-011 --- Data archiving and compliance: how do you balance retention, audit and a right-to-erasure request?

**question_id:** `scenarios-011`\
**topic_id:** `scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Data archiving and compliance: how do you balance retention, audit and a right-to-erasure request?

**Answer**

Start by classifying data and mapping each class to a legal basis and retention period, because different rules apply (financial records for years, access logs for months, marketing data until consent is withdrawn).

Implement retention as automated policy: move cold data to cheaper, immutable archive storage (WORM or legal hold) and purge expired data on a schedule with an audit entry for each purge.

For erasure requests (GDPR Article 17), delete or anonymize personal fields, but keep records you must retain by law, documenting the exception. Design for it up front: keep personal data in a small number of identifiable places, use pseudonymous ids elsewhere, and avoid copying it into logs, caches, search indexes and analytics.

Event-sourced systems can use crypto-shredding, deleting the per-person encryption key so stored events become unreadable. Back up with retention aligned to policy, since deleted data lingering in backups needs a defined expiry.

Example: a closed customer is anonymized in the CRM after 30 days, while invoices are kept for seven years with the name replaced by a reference where the law permits.

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `retention, archive, GDPR, erasure, anonymization, crypto-shredding, legal hold, audit, WORM`

**Follow-ups:**

-   How do you handle erasure in backups?
-   How do you prove deletion happened?
-   What is pseudonymization versus anonymization?


## scenarios-incident-01 --- Feature rollback leaves queued jobs unreadable

**question_id:** `scenarios-incident-01`\
**topic_id:** `scenarios`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Feature rollback leaves queued jobs unreadable. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
decode_v1(message)
```

**Answer**

**Cause.** The producer introduced a new payload before rollback compatibility was established.

**Correction.** Deploy a version-aware consumer before enabling new producers.

**What happens.** Version 2 of the producer starts writing v2 job payloads, with a renamed field or a new required property. The release misbehaves and is rolled back to v1. Thousands of v2 messages are already in the queue, and v1's `decode_v1` can't parse them, so every job fails, retries and is dead-lettered. The rollback fixed the code but broke the backlog.

**Safer design (expand, then switch).**
1. Deploy consumers that read **both** v1 and v2, using an explicit `schemaVersion` field or tolerant reader rules (ignore unknown fields, default missing ones).
2. Only then enable v2 producers, behind a feature flag.
3. Keep v2 reading in place until the queue has no v2 messages left, even after a rollback.

The regression test replays a mixed v1/v2 fixture against the *rollback candidate* build and asserts that every message is processed. Run it in CI before any producer change ships.

**Regression check** — Replay mixed versions with the rollback candidate. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Incident management](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/incident-response)

**Keywords:** `Senior/Lead Production Scenarios, scenario, jobs, unreadable`

**Follow-ups:**

- What changes if a message version has no decoder?
- What would the caller observe during partial failure?

# TOPIC --- Modern .NET, Memory and Concurrency

**topic_id:** `modern-dotnet`\
**priority:** `Core`\
**category:** `Interview`

## modern-dotnet-001 --- Minimal APIs versus controllers: when would you use each?

**question_id:** `modern-dotnet-001`\
**topic_id:** `modern-dotnet`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Minimal APIs versus controllers: when would you use each?

**Answer**

Minimal APIs define endpoints with lambdas or handler methods and route
groups, with less ceremony and lower overhead; controllers give
conventions, filters, model-binding features and a familiar structure
for large teams. Both share the same middleware, DI, authentication and
OpenAPI support, and endpoint filters cover many filter needs. Choose
based on team size, API complexity and consistency.

**Real-world example**

a team building 15 small internal microservices used minimal APIs with
route groups and endpoint filters for validation, while a 300-endpoint
customer-facing monolith kept controllers because its conventions,
attribute filters and existing tests made onboarding easier.

**Official documentation**

- [ASP.NET Core APIs](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/apis)

**Keywords:**
`minimal APIs, controllers, route groups, endpoint filters, validation, OpenAPI`

**Follow-ups:**

-   How do you organise a large minimal API project?
-   What do controllers still give you that minimal APIs do not?
-   How do endpoint filters compare with MVC action filters?

## modern-dotnet-002 --- What are Native AOT and trimming, and when are they worth using?

**question_id:** `modern-dotnet-002`\
**topic_id:** `modern-dotnet`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are Native AOT and trimming, and when are they worth using?

**Answer**

Native AOT compiles the application ahead of time into a native
executable with fast startup and a small memory footprint, but it limits
runtime reflection and dynamic code, so libraries must be AOT-compatible
and source generators are used for JSON and DI-related needs. Trimming
removes unused code. They suit serverless, CLI tools and containers
where cold start and size matter, less so large reflection-heavy
applications.

**Real-world example**

an Azure Function-style webhook
receiver and an AWS Lambda handler benefited from AOT because cold
starts dropped from seconds to milliseconds-level, while an EF Core and
plugin-heavy line-of-business app stayed on the normal runtime because
AOT compatibility would have cost more than it saved.

**Worked example.** Run the published binary through reflection-heavy paths. A successful build alone cannot show whether dynamically discovered types survived.

**Official documentation**

- [Native AOT](https://learn.microsoft.com/en-us/dotnet/core/deploying/native-aot/)

**Keywords:**
`Native AOT, trimming, startup time, reflection, source generators, compatibility`

**Follow-ups:**

-   Which libraries commonly break under trimming or Native AOT?
-   How do source generators help AOT compatibility?
-   When is ReadyToRun a better choice than Native AOT?

## modern-dotnet-003 --- What is .NET Aspire and what problem does it solve?

**question_id:** `modern-dotnet-003`\
**topic_id:** `modern-dotnet`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What is .NET Aspire and what problem does it solve?

**Answer**

.NET Aspire is an opinionated stack for building observable, cloud-ready
distributed applications: an app host that models services and resources
(databases, caches, queues) for local orchestration, service defaults
for health checks, telemetry and resilience, and a developer dashboard
showing logs, traces and metrics. It simplifies local multi-service
development and can generate deployment manifests. It does not replace
Kubernetes or your production platform.

**Real-world example**

a team with
five services, SQL, Redis and RabbitMQ replaced a README of 12 setup
steps and a docker-compose file with an Aspire app host, so a new
developer ran one project and saw distributed traces for the whole flow
in the dashboard.

**Worked example.** Start the application with its dependencies and trace one request across services. Check how each endpoint was resolved.

**Official documentation**

- [Aspire](https://aspire.dev/)

**Keywords:**
`.NET Aspire, AppHost, service defaults, service discovery, local orchestration, OpenTelemetry`

**Follow-ups:**

-   What does the Aspire AppHost do at development time?
-   Is Aspire required in production?
-   How do service defaults standardise telemetry and health checks?

## modern-dotnet-004 --- How do you plan .NET version upgrades and choose between LTS and STS releases?

**question_id:** `modern-dotnet-004`\
**topic_id:** `modern-dotnet`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you plan .NET version upgrades and choose between LTS and STS
releases?

**Answer**

Microsoft releases a new .NET version every November; even-numbered
versions are LTS with three years of support, while STS versions get a
shorter window. Plan regular upgrades, keep dependencies current, run
the upgrade in CI early with analyzers and tests, and track
end-of-support dates because unsupported runtimes stop receiving
security patches.

**Real-world example**

a company still running .NET Core
3.1 after its end of support failed a customer security audit; it then
adopted a yearly cadence of moving production services to the current
LTS, with a canary service upgraded first, and used Dependabot to keep
NuGet packages from falling behind.

**Official documentation**

- [.NET support policy](https://dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core)

**Keywords:**
`.NET upgrades, LTS, STS, support lifecycle, breaking changes, upgrade planning`

**Follow-ups:**

-   How do you assess breaking changes before upgrading?
-   When would you choose an STS release for production?
-   How do you keep many services on supported versions?

## modern-dotnet-005 --- Explain how garbage collection works in .NET: generations, the large object heap, and Server versus Workstation GC.

**question_id:** `modern-dotnet-005`\
**topic_id:** `modern-dotnet`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Explain how garbage collection works in .NET: generations, the large
object heap, and Server versus Workstation GC.

**Answer**

The GC is generational: new objects go in generation 0, survivors move
to 1 and then 2, and most objects die young so gen-0 collections are
cheap. Objects of about 85,000 bytes or more go on the large object
heap, which is collected with gen 2 and can fragment. Server GC uses a
heap and thread per core and favors throughput, and Workstation GC
favors responsiveness for desktop apps; concurrent GC reduces pause
times.

**Real-world example**

a service building large byte arrays for
every export triggered frequent gen-2 collections and latency spikes;
pooling the buffers with ArrayPool and streaming the data cut LOH
allocations, and p99 latency stabilized. Calling GC.Collect manually was
the previous, ineffective workaround.

**Worked example.** A short-lived temporary usually becomes unreachable quickly. A reference held by a long-lived cache keeps its target alive.

**Official documentation**

- [Garbage collection](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals)

**Keywords:**
`garbage collection, generations, large object heap, server GC, workstation GC, DATAS`

**Follow-ups:**

-   What does DATAS change about Server GC?
-   Why are large objects allocated on a separate heap?
-   How do you tell that GC pauses are hurting latency?

## modern-dotnet-006 --- Which synchronization primitives do you use in C#: lock, SemaphoreSlim, Interlocked, ConcurrentDictionary and Channels?

**question_id:** `modern-dotnet-006`\
**topic_id:** `modern-dotnet`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Which synchronization primitives do you use in C#: lock, SemaphoreSlim,
Interlocked, ConcurrentDictionary and Channels?

**Answer**

lock gives mutual exclusion for synchronous critical sections but cannot
be held across await; SemaphoreSlim can limit concurrency asynchronously
with WaitAsync; Interlocked performs atomic counters and swaps;
ConcurrentDictionary supports thread-safe reads and writes but compound
operations such as check-then-add need GetOrAdd carefully; Channels
provide async producer-consumer queues with optional bounds for
backpressure.

**Real-world example**

a service calling a rate-limited
partner API used a SemaphoreSlim of 5 to cap concurrent calls, a Channel
with a bounded capacity to queue work from the HTTP layer to background
workers, and Interlocked counters for metrics, replacing a lock around
an await that had caused deadlocks.

**Worked example.** An asynchronous limit of four should leave a fifth caller waiting without occupying another protected slot.

**Official documentation**

- [Synchronization primitives](https://learn.microsoft.com/en-us/dotnet/standard/threading/overview-of-synchronization-primitives)

**Keywords:**
`lock, System.Threading.Lock, SemaphoreSlim, Interlocked, ConcurrentDictionary, synchronization`

**Follow-ups:**

-   Why can you not await inside a lock statement?
-   When is Interlocked enough without a lock?
-   What does GetOrAdd on ConcurrentDictionary not guarantee?

## modern-dotnet-007 --- What do ConfigureAwait and SynchronizationContext do, and why did .Result cause deadlocks in classic ASP.NET?

**question_id:** `modern-dotnet-007`\
**topic_id:** `modern-dotnet`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What do ConfigureAwait and SynchronizationContext do, and why did
.Result cause deadlocks in classic ASP.NET?

**Answer**

A SynchronizationContext tells await where to resume. Classic ASP.NET
and UI apps have a context that allows one thread of work at a time per
request or UI thread, so blocking with .Result or .Wait on an async
method waits for the context while the continuation needs that same
context, producing a deadlock. ASP.NET Core has no such context, so the
deadlock disappears but blocking still starves threads. Library code
often uses ConfigureAwait(false) to avoid capturing a context.

**Real-world example**

a shared library used by both a legacy Web Forms app
and a new API hung only in the Web Forms app when a developer called
GetAwaiter().GetResult(); adding ConfigureAwait(false) in the library
and making the page handler async removed the hang.

**Worked example.** After an await, UI updates can require the original context. Library calculations usually have no such dependency.

**Official documentation**

- [ConfigureAwait FAQ](https://devblogs.microsoft.com/dotnet/configureawait-faq/)

**Keywords:**
`ConfigureAwait, SynchronizationContext, deadlocks, sync over async, ASP.NET Core, library code`

**Follow-ups:**

-   Why does ASP.NET Core not have the classic .Result deadlock?
-   Should library code still use ConfigureAwait(false)?
-   What is still wrong with .Result in ASP.NET Core?


## modern-dotnet-incident-01 --- A timer overlaps monthly reconciliation

**question_id:** `modern-dotnet-incident-01`\
**topic_id:** `modern-dotnet`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A timer overlaps monthly reconciliation. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
new Timer(async _ => await Run(), null, 0, 1000);
```

**Answer**

**Cause.** The callback returns at the first await and another tick can start work.

**Correction.** Keep one awaited loop and dispose the timer on shutdown.

**What happens.** `System.Threading.Timer` takes a `TimerCallback` that returns `void`, so the `async` lambda becomes `async void`. The timer fires every second, but `Run()` takes 3 minutes. Each tick starts *another* reconciliation while the earlier ones are still running, so they overlap, double-post entries and fight over locks. Exceptions in `async void` can crash the process.

**Fixed code.**

```csharp
protected override async Task ExecuteAsync(CancellationToken ct)
{
    using var timer = new PeriodicTimer(TimeSpan.FromSeconds(1));
    while (await timer.WaitForNextTickAsync(ct))     // next tick is awaited only after Run completes
    {
        try { await RunAsync(ct); }
        catch (Exception ex) { logger.LogError(ex, "Reconciliation failed"); }
    }
}
```

`PeriodicTimer` never overlaps: ticks that elapse during a long run are coalesced into one. If several instances run, add a distributed lock or a database-level "run claimed" row, because this only prevents overlap within one process.

**Regression check** — Block one iteration across two ticks and track peak concurrency. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [ConfigureAwait FAQ](https://devblogs.microsoft.com/dotnet/configureawait-faq/)

**Keywords:** `Modern .NET, Memory and Concurrency, scenario, monthly, reconciliation`

**Follow-ups:**

- What changes if a reconciliation takes longer than three ticks?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- NoSQL, Cosmos DB, PostgreSQL and Polyglot Persistence

**topic_id:** `data-stores`\
**priority:** `Strong`\
**category:** `Interview`

## data-stores-001 --- When would you choose NoSQL over a relational database, and what is polyglot persistence?

**question_id:** `data-stores-001`\
**topic_id:** `data-stores`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

When would you choose NoSQL over a relational database, and what is
polyglot persistence?

**Answer**

Choose by access pattern and consistency need: relational databases suit
transactions, complex joins and evolving ad-hoc queries; document stores
suit aggregates read and written together; key-value stores suit fast
lookups; wide-column and time-series stores suit massive write volume;
search engines suit full-text relevance. Polyglot persistence means
using several stores, each for what it does best, at the cost of more
operations and consistency work.

**Real-world example**

an e-commerce
platform keeps orders and payments in SQL Server, product catalog
documents and search in Elasticsearch or Azure AI Search, sessions and
carts in Redis and clickstream in a data lake; a team that put financial
ledgers in a document store without multi-document transactions later
had to rebuild reconciliation.

**Official documentation**

- [Choosing a data store](https://learn.microsoft.com/en-us/azure/architecture/data-guide/technology-choices/understand-data-store-models)

**Keywords:**
`NoSQL, relational databases, polyglot persistence, document stores, consistency, access patterns`

**Follow-ups:**

-   Which access patterns push you towards a document database?
-   What do you lose when you leave a relational database?
-   How do you keep data consistent across two stores?

## data-stores-002 --- How do you choose a partition key in Cosmos DB, and what are request units and consistency levels?

**question_id:** `data-stores-002`\
**topic_id:** `data-stores`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you choose a partition key in Cosmos DB, and what are request
units and consistency levels?

**Answer**

A partition key should have high cardinality and distribute both storage
and request load evenly, and most queries should include it to avoid
cross-partition fan-out. Throughput is provisioned or consumed as
request units (RUs), and each operation has an RU cost. Consistency
levels range from strong through bounded staleness, session, consistent
prefix to eventual, trading latency and availability for consistency;
session is the common default.

**Real-world example**

an IoT platform
partitioned by tenantId and one large customer produced a hot partition
throttling with 429 errors; changing to a synthetic key of tenantId plus
deviceId and day spread the load, and queries by device remained
single-partition and cheap in RUs.

**Official documentation**

- [Azure Cosmos DB](https://learn.microsoft.com/en-us/azure/cosmos-db/)
- [Choosing a data store](https://learn.microsoft.com/en-us/azure/architecture/data-guide/technology-choices/understand-data-store-models)

**Keywords:** `Cosmos DB, partition key, request units, consistency levels, hot partitions, cross-partition queries`

**Follow-ups:**

-   How do you spot a hot partition?
-   What does session consistency guarantee?
-   How do you change a partition key after go-live?

## data-stores-003 --- What should a SQL Server developer know when moving to PostgreSQL?

**question_id:** `data-stores-003`\
**topic_id:** `data-stores`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What should a SQL Server developer know when moving to PostgreSQL?

**Answer**

PostgreSQL uses MVCC with VACUUM for cleanup, has rich types (JSONB,
arrays, ranges), extensions such as PostGIS and pg_trgm, and different
syntax and behaviors: lowercase unquoted identifiers, case-sensitive
text comparison by default, no clustered index concept, sequences, and
different transaction and locking semantics. In .NET, use Npgsql and the
EF Core PostgreSQL provider; stored procedures and T-SQL features need
translation.

**Real-world example**

a team migrating a multi-tenant SaaS
from SQL Server to PostgreSQL to reduce licensing cost used pgloader and
a schema conversion tool, then found that queries relying on
case-insensitive collation returned fewer rows until they used citext or
lower-cased comparisons, and that autovacuum tuning was needed for
high-churn tables.

**Official documentation**

- [PostgreSQL manual](https://www.postgresql.org/docs/current/)

**Keywords:**
`SQL Server to PostgreSQL, data types, case sensitivity, identity columns, transactions, Npgsql`

**Follow-ups:**

-   How does PostgreSQL's default case sensitivity affect queries?
-   What are the MVCC and VACUUM implications for write-heavy tables?
-   How do you migrate stored procedures?

## data-stores-004 --- What are table partitioning and sharding, and how do you choose a shard key?

**question_id:** `data-stores-004`\
**topic_id:** `data-stores`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What are table partitioning and sharding, and how do you choose a shard
key?

**Answer**

Partitioning splits a large table into parts within one database,
helping maintenance, archiving and some query pruning; sharding
distributes data across multiple database servers to scale writes and
storage. A shard key should distribute data and load evenly and keep
common queries within a shard; cross-shard transactions and joins become
hard, and resharding is costly.

**Real-world example**

a SaaS with 10,000
tenants used database-level tenant sharding with a catalog database
mapping tenant to shard, moved a very large customer to its own shard
when it became a noisy neighbor, and used monthly partitions on an audit
table so old months could be switched out and archived instantly.

**Official documentation**

- [Choosing a data store](https://learn.microsoft.com/en-us/azure/architecture/data-guide/technology-choices/understand-data-store-models)

**Keywords:**
`table partitioning, sharding, shard key, rebalancing, cross-shard queries, tenants`

**Follow-ups:**

-   What makes a good shard key?
-   How do you rebalance shards without downtime?
-   When is partitioning one database enough instead of sharding?

## data-stores-005 --- When would you use Elasticsearch, and how does its inverted index work?

**question_id:** `data-stores-005`\
**topic_id:** `data-stores`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

When would you use Elasticsearch, and how does its inverted index work?

**Answer**

Elasticsearch (and OpenSearch) is a distributed search engine built on Lucene. It stores documents as JSON and builds an inverted index: an analyzer tokenizes and normalizes text (lowercasing, stemming, stop words), and the index maps each term to the list of documents containing it, which makes full-text search, relevance scoring (BM25), fuzzy matching, faceted aggregation and log analytics fast.

Data is split into shards with replicas for scale and availability, and it is near-real-time because new documents become searchable after a periodic refresh, not instantly. It is a poor system of record: no multi-document ACID transactions, and eventual consistency with the source database.

Example: products live in SQL Server, and an outbox-driven indexer keeps an Elasticsearch index in sync to power typo-tolerant search with filters and counts. Design mappings explicitly, avoid unbounded field growth, and plan reindexing with aliases.

**Official documentation**

- [Elasticsearch](https://www.elastic.co/docs/solutions/search)

**Keywords:** `Elasticsearch, inverted index, analyzer, shards, BM25, near real-time, Lucene, aggregation`

**Follow-ups:**

-   How do you keep the index in sync with the database?
-   Why avoid deep pagination?
-   Keyword versus text field?

## data-stores-006 --- How do you model data in MongoDB: embed or reference?

**question_id:** `data-stores-006`\
**topic_id:** `data-stores`\
**difficulty:** `Mid-level`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you model data in MongoDB: embed or reference?

**Answer**

MongoDB stores flexible BSON documents, and schema design follows access patterns instead of normalization. Embed data that is read together, owned by the parent and bounded in size, such as order line items inside an order, so one read returns everything and updates to one document are atomic.

Reference data that is shared, large, unbounded or changes independently, such as the customer an order belongs to, then join with `$lookup` or a second query. Watch the 16 MB document limit and avoid arrays that grow without bound.

Multi-document transactions exist but are slower and used sparingly. Index fields used in filters and sorts, and use compound indexes that match query shape. Example: a blog post embeds its small set of tags but references its author, while comments, which can grow into thousands, go in their own collection with a post id.

**Official documentation**

- [MongoDB data modeling](https://www.mongodb.com/docs/manual/data-modeling/)

**Keywords:** `MongoDB, embed, reference, document, $lookup, access patterns, index, 16 MB`

**Follow-ups:**

-   How do you handle schema versioning?
-   When would you prefer SQL instead?
-   What is a shard key?

## data-stores-007 --- How do PostgreSQL and SQL Server differ in features that matter to a .NET team?

**question_id:** `data-stores-007`\
**topic_id:** `data-stores`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do PostgreSQL and SQL Server differ in features that matter to a .NET team?

**Answer**

Both are mature relational engines and EF Core supports both, so the choice is usually about licensing, tooling and features. PostgreSQL is open source with no per-core licensing, rich types (JSONB with GIN indexes, arrays, ranges, enums), extensions (PostGIS, pg_trgm, pgvector), partial and expression indexes, and MVCC where readers do not block writers by default.

SQL Server has strong tooling (SSMS, Profiler, Query Store), deep integration with Azure, SSRS/SSIS, columnstore indexes, Always On availability groups and built-in features that enterprise shops already own.

Differences to watch when migrating: identifier casing and quoting (Postgres folds to lowercase), `timestamp with time zone` handling, `SERIAL` or identity columns versus `IDENTITY`, T-SQL versus PL/pgSQL, and different isolation behavior (Postgres has no READ UNCOMMITTED).

Example: a team moving to Postgres on Azure Flexible Server saves licence cost but must rewrite stored procedures and re-tune queries using `EXPLAIN ANALYZE`.

**Official documentation**

- [PostgreSQL manual](https://www.postgresql.org/docs/current/)

**Keywords:** `PostgreSQL, SQL Server, JSONB, MVCC, extensions, Npgsql, EXPLAIN ANALYZE, licensing`

**Follow-ups:**

-   How does vacuum work?
-   How would you migrate with minimal downtime?
-   When would you pick JSONB instead of a document database?


## data-stores-incident-01 --- A replica read says a saved order is missing

**question_id:** `data-stores-incident-01`\
**topic_id:** `data-stores`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A replica read says a saved order is missing. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
replica.get(order_id)
```

**Answer**

**Cause.** Replication lag breaks immediate read-after-write expectations.

**Correction.** Read from the primary until a replica has caught up to the commit marker.

**What happens.** The order is committed on the primary, and the API returns 201. The client immediately GETs `/orders/42`, and the read is routed to a replica that is 800 ms behind. It returns 404, and the user thinks the order failed, so they place it again.

**Safer design (read-your-writes).**
- After a write, read from the **primary** for that user or session for a short window. Alternatively, return the created resource in the 201 response so no immediate read is needed.
- Or pass a commit marker: the write returns an LSN or session token, and replica reads wait until the replica has applied it. Cosmos DB's *Session* consistency does this automatically with the session token.
- Monitor replica lag, and fail reads over to the primary when lag exceeds a threshold.

The test pauses replication, writes, then reads through the API, and asserts that the writer sees the order while another client may not.

**Regression check** — Hold replication and verify the writer sees the new order. Keep the original input and the sequence of events in the test fixture. Check the visible outcome as well as durable state so that a successful response cannot mask inconsistent data.

**Official documentation**

- [Choosing a data store](https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/data-store-overview)

**Keywords:** `NoSQL, Cosmos DB, PostgreSQL and Polyglot Persistence, scenario, order, missing`

**Follow-ups:**

- What changes if the primary becomes unavailable?
- What would the caller observe during partial failure?

# TOPIC --- Behavioral and Situational Interviews

**topic_id:** `behavioral`\
**priority:** `Core`\
**category:** `Interview`

## behavioral-001 --- Tell me about a time you led a major technical initiative or migration. How do you answer using STAR?

**question_id:** `behavioral-001`\
**topic_id:** `behavioral`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Tell me about a time you led a major technical initiative or migration.
How do you answer using STAR?

**Answer**

Use Situation, Task, Action and Result: state the context and scale,
your specific responsibility, the decisions you made and why (including
trade-offs and alternatives considered), and measurable outcomes plus
lessons learned. Use I for your actions and we for the team, and show
influence beyond code. Real-world example answer: a 10-year developer
describes moving a legacy Web Forms module to ASP.NET Core with a
Strangler Fig approach: the situation was frequent production defects
and slow releases, the task was to extract the highest-risk module in
two quarters, the actions were characterization tests, a YARP routing
layer and a phased cutover, and the result was fewer defects, weekly
instead of monthly releases and a documented playbook the team reused.

**Worked example.** Identify the decision you personally made, the alternative considered and a measurable outcome the team observed.

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `STAR method, technical leadership, migration, stakeholders, outcomes, lessons learned`

**Follow-ups:**

-   What would you do differently if you led the same initiative again?
-   How did you measure success?
-   How did you keep stakeholders informed when things slipped?

## behavioral-002 --- Describe a production incident you owned. What happened, what did you do and what changed afterward?

**question_id:** `behavioral-002`\
**topic_id:** `behavioral`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Describe a production incident you owned. What happened, what did you do
and what changed afterward?

**Answer**

Interviewers look for calm prioritization, communication, root-cause
thinking and learning. Describe detection, impact, mitigation first
(rollback or feature flag), then diagnosis with evidence, communication
to stakeholders, the permanent fix and the follow-ups such as alerts,
tests and a blameless postmortem. Avoid blaming individuals. Real-world
example answer: an API's p99 latency rose after a release; you rolled
back within 20 minutes, found an N+1 query through traces, added a
projection and a performance regression test, set an alert on the
endpoint's latency and shared a postmortem that led the team to require
query-count checks in code review.

**Worked example.** Separate the action that restored service from the later change that prevented recurrence.

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:**
`incident ownership, postmortem, root cause, mitigation, blameless culture, follow-up actions`

**Follow-ups:**

-   What did you do in the first 15 minutes of the incident?
-   Which follow-up action had the biggest effect?
-   How did you communicate with customers during the incident?

## behavioral-003 --- Tell me about a time you disagreed with an architect, manager or stakeholder.

**question_id:** `behavioral-003`\
**topic_id:** `behavioral`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Tell me about a time you disagreed with an architect, manager or
stakeholder.

**Answer**

Show that you disagree respectfully with data, understand the other
side's constraints, propose options with trade-offs, escalate
appropriately and commit to the decision once made. The goal is a good
outcome for the business, not winning. Real-world example answer: a
stakeholder wanted to rewrite a reporting module in two weeks; you
prepared a short ADR comparing a rewrite, an incremental refactor and a
vendor product with estimates and risks, proposed a two-sprint spike to
test the riskiest assumption, accepted the stakeholder's choice of a
smaller scope and delivered it on time, which built trust for later
decisions.

**Worked example.** Describe which observation could have changed your position. That makes the disagreement testable.

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:**
`disagreement, influence, data-driven arguments, compromise, stakeholder management`

**Follow-ups:**

-   What evidence did you use to support your position?
-   What happened when the decision went against you?
-   How did the relationship change afterwards?

## behavioral-004 --- How do you balance technical debt against feature delivery, and how do you handle tight deadlines?

**question_id:** `behavioral-004`\
**topic_id:** `behavioral`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you balance technical debt against feature delivery, and how do
you handle tight deadlines?

**Answer**

Make debt visible and tied to business risk: track it in the backlog
with impact (incident frequency, delivery slowdown, security exposure),
reserve a regular share of capacity, and tackle debt alongside features
that touch the same code. For deadlines, negotiate scope rather than
quality, cut features not tests, communicate risks early and agree what
is out. Real-world example answer: a team lost two days per release to a
fragile deployment script, so the lead quantified the cost, secured 15
percent of each sprint for it and fixed it incrementally; before a
regulatory deadline the team shipped the mandatory fields first and
moved the nice-to-have reports to the next release, with the risk
documented.

**Worked example.** Compare recurring support hours with the cost of fixing the root cause over the next release cycle.

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:**
`technical debt, prioritisation, deadlines, trade-offs, scope negotiation, risk`

**Follow-ups:**

-   How do you make technical debt visible to product owners?
-   What did you cut to meet the deadline, and why that?
-   How do you stop shortcuts becoming permanent?

## behavioral-005 --- How do you explain a complex technical decision to non-technical stakeholders, and how do you handle an underperforming team member?

**question_id:** `behavioral-005`\
**topic_id:** `behavioral`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you explain a complex technical decision to non-technical
stakeholders, and how do you handle an underperforming team member?

**Answer**

For stakeholders, start with the business outcome, use plain language
and analogies, show options with cost, risk and timeline, and give a
clear recommendation. For an underperforming colleague, clarify
expectations privately, listen for causes, set specific goals and
support (pairing, smaller tasks, feedback), follow up regularly and
involve the manager if needed. Real-world example answer: explaining why
a database upgrade needed a maintenance window by comparing it to
repairing a bridge: closing it briefly avoids a collapse later; and with
a developer who repeatedly missed estimates, you discovered unclear
requirements, started pairing on estimation, and within two sprints the
estimates and confidence improved.

**Worked example.** Translate a retry budget into customer waiting time. Three two-second attempts can already consume six seconds before delays.

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:**
`stakeholder communication, non-technical audiences, underperformance, feedback, coaching`

**Follow-ups:**

-   How do you check that a non-technical audience understood the trade-off?
-   How do you set clear expectations with an underperforming developer?
-   When do you escalate a performance problem?


## behavioral-incident-01 --- A retrospective blames the last committer

**question_id:** `behavioral-incident-01`\
**topic_id:** `behavioral`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A retrospective blames the last committer. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
owner = last_committer
```

**Answer**

**Cause.** Commit history misses review gaps and contributing conditions.

**Correction.** Facilitate a factual timeline and assign preventive work with owners and dates.

**What happens.** The retrospective asks "who committed last?" and treats that person as the cause. That hides the actual contributing factors: the review approved a risky change without a test, the alert threshold was too loose, and the deploy had no canary. Engineers learn to avoid ownership and hide mistakes, and the same conditions cause the next incident.

**What I would do first:**
- Reset the meeting as **blameless**, focused on *what* allowed the failure rather than *who*.
- Build a factual timeline from logs, deploys and alerts.
- Ask "why did this make sense at the time?" at each decision point.
- Identify contributing conditions in process, tooling and detection.

**Who needs to know:** the team and the engineering manager. Stakeholders get the impact summary and the commitments.

**Demonstrate the outcome:** 3–5 preventive actions, each with an owner and a due date (for example "add a migration test to CI, owner Priya, due the 14th"), tracked to completion and reviewed at the next retrospective. The best evidence is a repeat of the same failure being caught by the new test.

**Regression check** — Replay the incident fixture in CI and report the outcome at the next review. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Interview preparation](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `Behavioral and Situational Interviews, scenario, last, committer`

**Follow-ups:**

- What changes if the same incident recurs next sprint?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Low-Level Design and Live Coding Rounds

**topic_id:** `lld-coding`\
**priority:** `Strong`\
**category:** `Interview`

## lld-coding-001 --- How would you implement a thread-safe LRU cache in C#?

**question_id:** `lld-coding-001`\
**topic_id:** `lld-coding`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you implement a thread-safe LRU cache in C#?

**Answer**

Use a dictionary from key to a node plus a doubly linked list ordered by
recency, so get and put are O(1): on access move the node to the front,
on insert add at the front and evict the tail when over capacity.
Protect operations with a lock (the operations are short and
synchronous), or use a concurrent design if contention is high. Discuss
capacity, eviction callbacks, expiry and how it differs from
MemoryCache.

**Real-world example**

a pricing service caches the 10,000
most recently requested currency-pair rates in a custom LRU to avoid
repeated vendor calls, while in production code most teams would use
MemoryCache with a size limit unless a specific policy is needed.

**Worked example.** With capacity two, access A after adding A and B. Adding C should evict B because A was recently used.

**Official documentation**

- [Framework design guidelines](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/)

**Keywords:**
`LRU cache, Dictionary, LinkedList, thread safety, O(1) operations, eviction`

**Follow-ups:**

-   How would you reduce lock contention under heavy reads?
-   How would you add per-entry expiry?
-   How do you test the cache for concurrency bugs?

## lld-coding-002 --- How would you implement a token bucket rate limiter in C#?

**question_id:** `lld-coding-002`\
**topic_id:** `lld-coding`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you implement a token bucket rate limiter in C#?

**Answer**

Keep tokens, capacity, refill rate and last-refill timestamp per key. On
each request compute elapsed time, add tokens up to capacity, and allow
the request if at least one token is available, then decrement;
otherwise reject with a retry-after estimate. Make the update atomic
with a lock per key or Interlocked, use a monotonic clock such as
Stopwatch, inject the clock for testing and evict idle keys. In a
distributed system, move state to Redis with a Lua script.

**Real-world example**

a public API allows 100 requests per minute per API key with a
burst of 20, using in-process buckets per instance behind a gateway
first and Redis once multiple instances made local counts inaccurate.

**Worked example.** A bucket holding five tokens permits five immediate calls. At one token per second a sixth call needs another second.

**Official documentation**

- [Framework design guidelines](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/)

**Keywords:**
`token bucket, rate limiter, refill rate, burst capacity, thread safety, TimeProvider`

**Follow-ups:**

-   How would you make the limiter work across several servers?
-   How do you test refill timing without sleeping?
-   How does a token bucket differ from a sliding window?

## lld-coding-003 --- How do you approach a low-level design problem such as a parking lot, elevator system or booking system?

**question_id:** `lld-coding-003`\
**topic_id:** `lld-coding`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How do you approach a low-level design problem such as a parking lot,
elevator system or booking system?

**Answer**

Clarify requirements and constraints, identify entities and
relationships, define responsibilities and interfaces, then apply
patterns only where they solve a real problem, such as Strategy for
pricing or allocation, State for lifecycle and Factory for creation.
Consider concurrency, extensibility, persistence and testing, and walk
through the main flows.

**Worked skeleton for a parking lot:**
- **Clarify:** spot types (motorcycle, car, van, EV), multiple floors, pricing (hourly, with a daily cap), entry and exit gates, payment, a concurrency requirement (two gates must not assign the same spot).
- **Entities:** `ParkingLot`, `Floor`, `Spot(Id, Type, IsFree)`, `Vehicle(Plate, Type)`, `Ticket(Id, Spot, EntryTime)`, `Payment`.
- **Interfaces:** `ISpotAllocator` (Strategy: nearest-to-entrance or by floor), `IPricingPolicy` (Strategy: hourly, weekend, EV surcharge), `IPaymentGateway` (Adapter).
- **Key flow:** `Enter(vehicle)`, then the allocator finds a compatible spot, reserves it **atomically** (a lock per floor, or `Interlocked.CompareExchange` on the spot state), and issues a `Ticket`. `Exit(ticket)` calculates the fee, takes payment and releases the spot.
- **State:** `Spot: Free → Reserved → Occupied → Free`.
- **Edge cases:** the lot is full, a ticket is lost, payment fails at exit, and two gates race for the last spot.

Walk through one success path and one failure path aloud, then discuss persistence and how you'd test the allocator in isolation.

**Real-world example**

for a parking lot you define
ParkingLot, Level, Spot (with types), Vehicle, Ticket and a
PricingStrategy; spot allocation is a strategy (nearest free or by
type), entry and exit flows generate and close tickets, concurrent entry
is protected by an atomic spot reservation, and adding electric-vehicle
spots needs a new spot type rather than a rewrite.

**Worked example.** Walk through one valid operation and one rejected transition. Identify the object that protects the invariant.

**Official documentation**

- [Framework design guidelines](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/)

**Keywords:**
`low-level design, object modelling, parking lot, elevator, booking system, concurrency`

**Follow-ups:**

-   Which requirements do you clarify before drawing classes?
-   How do you handle two users booking the same slot at once?
-   How would you extend the design for a new vehicle or room type?

## lld-coding-004 --- How would you implement retry with exponential backoff and jitter, and a producer-consumer pipeline, in C#?

**question_id:** `lld-coding-004`\
**topic_id:** `lld-coding`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How would you implement retry with exponential backoff and jitter, and a
producer-consumer pipeline, in C#?

**Answer**

For retry, loop up to a maximum attempts, catch only transient
exceptions, wait for a delay such as base times two to the power of the
attempt with random jitter, honor a CancellationToken and rethrow after
the last attempt; in production prefer a library like Polly. For a
producer-consumer pipeline, use a bounded Channel: producers write
asynchronously and wait when full, consumers read with ReadAllAsync and
process with a limited degree of parallelism, and completion is signaled
with Complete.

**Real-world example**

an email sender retries SMTP timeouts
three times with jitter and puts permanent failures into a dead-letter
table, while an import service reads rows into a bounded channel of
1,000 items so a fast reader cannot overwhelm the slower database
writer.

**Official documentation**

- [Retry pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/retry)
- [Framework design guidelines](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/)

**Keywords:**
`retry, exponential backoff, jitter, producer-consumer, Channel, cancellation`

**Follow-ups:**

-   Why add jitter to backoff?
-   How do you stop retries when the caller's deadline has passed?
-   How do you apply backpressure in the producer-consumer pipeline?


## lld-coding-incident-01 --- A FIFO dispatcher slows as backlog grows

**question_id:** `lld-coding-incident-01`\
**topic_id:** `lld-coding`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A FIFO dispatcher slows as backlog grows. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
var job = jobs[0]; jobs.RemoveAt(0);
```

**Answer**

**Cause.** A list shifts every remaining element on each dequeue.

**Correction.** Use a queue for single-consumer FIFO work.

**What happens.** `List<T>.RemoveAt(0)` shifts every remaining element one slot left, which is O(n). Draining a backlog of n jobs costs n + (n−1) + … ≈ n²/2 element moves. At 10,000 jobs that's about 50 million moves, and at 100,000 it's about 5 billion. Throughput collapses exactly when the backlog is largest.

**Fixed code.**

```csharp
var jobs = new Queue<Job>();          // circular buffer: Enqueue/Dequeue are O(1)
jobs.Enqueue(job);
if (jobs.TryDequeue(out var next)) Process(next);
// Multiple producers/consumers: Channel<Job> (bounded for backpressure) or ConcurrentQueue<Job>
```

`Queue<T>` keeps FIFO order with constant-time operations. For async producer/consumer pipelines, `System.Threading.Channels` adds awaiting and bounded capacity. The regression test enqueues 1..N, drains, asserts the exact order, and checks that doubling N roughly doubles the time.

**Regression check** — Drain a large queue and assert insertion order. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Framework design guidelines](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/)

**Keywords:** `Low-Level Design and Live Coding Rounds, scenario, backlog, grows`

**Follow-ups:**

- What changes if several producers enqueue concurrently?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Rapid-Fire Questions

**topic_id:** `rapid-fire`\
**priority:** `Core`\
**category:** `Interview`

## rapid-fire-001 --- How does a constructor expose a hidden dependency on the clock?

**question_id:** `rapid-fire-001`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How does a constructor expose a hidden dependency on the clock?

**Answer**

Inject a time provider and use a controlled clock in tests. A static read of the current time hides that dependency and makes deadline tests flaky.

**Related concept — Dependency injection:** A technique where an object's dependencies are supplied from outside
rather than constructed internally. It reduces coupling and improves
testing and configurability. Example: ASP.NET Core injects ILogger and
IOrderRepository into a controller so tests can pass fakes.

**Official documentation**

- [Dependency injection](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/overview)

**Keywords:** `hidden dependencies, DateTime.Now, TimeProvider, testability, constructors`

**Follow-ups:**

-   How would you test a token-expiry check with FakeTimeProvider?
-   Which other ambient dependencies hide in code like this (randomness, environment, file system)?

## rapid-fire-002 --- Why does a LINQ query see elements added after it was built?

**question_id:** `rapid-fire-002`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why does a LINQ query see elements added after it was built?

**Answer**

Building the iterator leaves the source live. A snapshot requires materializing the sequence before the mutation.

**Related concept — LINQ:** The query is defined without immediately executing it. Execution occurs
when the sequence is enumerated or materialized, such as with foreach or
ToList. Example: Defining db.Orders.Where(...) runs nothing until
ToListAsync or a foreach, so the SQL reflects the data at enumeration
time.

**Worked example.** Append an item after composing the query but before enumeration. A previously materialized snapshot should remain unchanged.

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)

**Keywords:** `LINQ, deferred execution, query evaluation, ToList, enumeration timing`

**Follow-ups:**

-   When would you deliberately rely on deferred execution?
-   What does ToList cost compared with keeping the query lazy?

## rapid-fire-003 --- Why can two short updates hang only when run together?

**question_id:** `rapid-fire-003`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why can two short updates hang only when run together?

**Answer**

Trace which resources each transaction holds and which it needs. Acquire shared resources in a consistent order and retry a rolled-back victim as a complete unit of work.

**Related concept — Deadlocks:** A cycle of waiting where concurrent operations hold resources needed by
each other and cannot progress. SQL Server detects and resolves
deadlocks by selecting a victim. Example: Two transactions update Orders
then Inventory and Inventory then Orders; SQL Server kills one with
error 1205.

**Worked example.** If A holds row 1 and waits for 2 while B holds 2 and waits for 1, neither can proceed without intervention.

**Official documentation**

- [Deadlocks](https://learn.microsoft.com/en-us/sql/relational-databases/sql-server-deadlocks-guide)

**Keywords:** `deadlocks, lock ordering, transactions, SQL Server, concurrent updates`

**Follow-ups:**

-   How do you capture and read a deadlock graph?
-   Why should the retry repeat the whole unit of work and not just the failed statement?

## rapid-fire-004 --- Can an idempotent request return a different status on retry?

**question_id:** `rapid-fire-004`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Can an idempotent request return a different status on retry?

**Answer**

Yes. Deleting an existing object and deleting it again can produce different responses even though the resource remains absent.

**Related concept — Idempotent requests:** Repeating an operation does not create additional unintended business
effects. It is essential for safe retries and at-least-once message
processing. Example: Stripe's Idempotency-Key header, or a PUT that sets
an order status to Shipped, can be repeated safely.

**Worked example.** A first DELETE may return success and the second may report absence. Both leave the resource absent.

**Official documentation**

- [Idempotent requests](https://docs.stripe.com/api/idempotent_requests)

**Keywords:** `idempotency, retries, status codes, POST, duplicate requests`

**Follow-ups:**

-   Should a second DELETE return 404 or 204? Defend your choice.
-   How do idempotency keys let a POST return the original response on retry?

## rapid-fire-005 --- Where can you consolidate six backend calls for a mobile screen?

**question_id:** `rapid-fire-005`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Where can you consolidate six backend calls for a mobile screen?

**Answer**

A gateway can aggregate the calls. Give optional branches short deadlines so a delayed recommendation cannot block the whole response.

**Related concept — API gateways:** A controlled entry point that can provide routing and cross-cutting API
concerns such as authentication integration, throttling,
transformations, caching and observability. Example: Azure API
Management validating JWTs, applying rate limits and routing to
different services; Kong, Ocelot and YARP are alternatives.

**Worked example.** If one of six calls times out, distinguish a partial view from a complete view with empty data.

**Official documentation**

- [API gateways](https://learn.microsoft.com/en-us/azure/architecture/microservices/design/gateway)

**Keywords:** `backend for frontend, API gateway aggregation, mobile clients, latency`

**Follow-ups:**

-   What are the risks of putting business logic in the gateway?
-   How would you return partial results when one backend is slow?

## rapid-fire-006 --- How can an instrumented service switch telemetry vendors without rewriting every span?

**question_id:** `rapid-fire-006`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How can an instrumented service switch telemetry vendors without rewriting every span?

**Answer**

Keep instrumentation independent of the exporter and route through a collector with a configurable destination.

**Related concept — OpenTelemetry:** A vendor-neutral framework for producing and exporting telemetry such as
traces, metrics and logs. Example: A .NET service exports traces to
Jaeger today and Azure Monitor tomorrow by changing only the exporter.

**Worked example.** Export the same span to a second backend and check that trace IDs and parent relationships survive.

**Official documentation**

- [OpenTelemetry](https://opentelemetry.io/docs/languages/dotnet/)

**Keywords:** `OpenTelemetry, vendor neutrality, exporters, OTLP, instrumentation`

**Follow-ups:**

-   What does the OpenTelemetry Collector add over exporting directly from the app?
-   How would you send the same traces to two vendors during a migration?

## rapid-fire-007 --- Why do logs from a queue consumer lose the original request context?

**question_id:** `rapid-fire-007`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why do logs from a queue consumer lose the original request context?

**Answer**

Carry correlation metadata in the message envelope and restore it at the consumer. A thread-local value cannot cross the broker.

**Related concept — Distributed tracing:** An identifier propagated across related operations so logs and
diagnostic records can be associated with the same business/request
flow. Example: A gateway generates X-Correlation-ID and every service
logs it, so support can search one ID across systems.

**Worked example.** Follow one message from producer to consumer. Its trace context must travel across the queue boundary.

**Official documentation**

- [Distributed tracing](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/distributed-tracing)

**Keywords:** `trace context propagation, queues, correlation, logging scopes, W3C traceparent`

**Follow-ups:**

-   Which header carries trace context in a message, and who adds it?
-   How do you start a consumer span that links to the producer span?

## rapid-fire-008 --- What would an HTTP 200 from a shallow status endpoint fail to prove?

**question_id:** `rapid-fire-008`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What would an HTTP 200 from a shallow status endpoint fail to prove?

**Answer**

A live process may still be unable to serve traffic. Check critical dependencies separately and bound the probe time.

**Related concept — Health checks:** A signal about application or dependency health for an operational
purpose. Readiness and liveness should answer different questions.
Example: A live endpoint returns 200 if the process runs, while a ready
endpoint also checks SQL and Service Bus before traffic arrives.

**Worked example.** A shallow probe can return 200 while the database is unavailable. Verify separately whether the instance can serve traffic.

**Official documentation**

- [Health checks](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks)

**Keywords:** `health checks, liveness, readiness, dependencies, shallow endpoints`

**Follow-ups:**

-   Which dependencies belong in a readiness check, and which do not?
-   How do you stop a health check from overloading a dependency?

## rapid-fire-009 --- What happens to a CPU utilization scaling target when resource requests are missing?

**question_id:** `rapid-fire-009`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What happens to a CPU utilization scaling target when resource requests are missing?

**Answer**

Utilization relative to requested CPU can be undefined. Check the autoscaler conditions and the pod requests before changing thresholds.

**Related concept — Horizontal Pod Autoscaling:** Kubernetes Horizontal Pod Autoscaler adjusts the number of Pod replicas
based on configured metrics. Example: Scale an orders API from 3 to 20
Pods when average CPU passes 70 percent, while KEDA scales queue workers
on queue length.

**Worked example.** A pod using 250m against a 500m request reports 50% utilization. Changing the request changes that denominator.

**Official documentation**

- [Horizontal Pod Autoscaling](https://kubernetes.io/docs/concepts/workloads/autoscaling/horizontal-pod-autoscale/)

**Keywords:** `Horizontal Pod Autoscaler, CPU utilization, resource requests, Kubernetes scaling`

**Follow-ups:**

-   How do you see why the HPA is not scaling?
-   When would you scale on queue length instead of CPU?

## rapid-fire-010 --- Why does a recovering service initially receive only a trickle of calls?

**question_id:** `rapid-fire-010`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why does a recovering service initially receive only a trickle of calls?

**Answer**

A half-open circuit permits a limited sample before restoring normal traffic. A failed probe can open it again.

**Related concept — Circuit breaker:** A resilience mechanism that temporarily stops calls to an unhealthy
dependency after repeated failures, allowing recovery and preventing
continued load. Example: When a credit-check API fails half its calls,
the breaker opens for 30 seconds and the loan app shows check pending
instead of hanging.

**Worked example.** Admit a small number of recovery calls first. A full burst can overwhelm a dependency that just restarted.

**Official documentation**

- [Circuit breaker](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker)

**Keywords:** `circuit breaker, half-open state, recovery, load balancing, slow start`

**Follow-ups:**

-   How many trial calls would you allow in the half-open state?
-   What should callers see while the circuit is open?

## rapid-fire-011 --- Does Task.WhenAll impose a concurrency limit on a large input?

**question_id:** `rapid-fire-011`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Does Task.WhenAll impose a concurrency limit on a large input?

**Answer**

No. Bound the creation of in-flight work explicitly, using a worker pool or a concurrency limiter.

**Related concept — Task.WhenAll:** WhenAll starts operations concurrently and waits for all of them, while
sequential awaits run one after another. Example: fetching a customer,
orders and invoices from three independent services with WhenAll takes
the time of the slowest call instead of the sum; limit concurrency when
calling a rate-limited dependency.

**Official documentation**

- [Task.WhenAll](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.task.whenall)

**Keywords:**
`Task.WhenAll, concurrency limits, Parallel.ForEachAsync, SemaphoreSlim, throttling`

**Follow-ups:**

-   How does Parallel.ForEachAsync limit concurrency?
-   How do you choose the concurrency limit for calls to a partner API?

## rapid-fire-012 --- How many queries can lazy loading issue for 40 parents with one unloaded collection each?

**question_id:** `rapid-fire-012`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How many queries can lazy loading issue for 40 parents with one unloaded collection each?

**Answer**

One parent query plus forty separate collection loads makes 41. Inspect the command trace because cached or previously loaded values change that count.

**Related concept — Efficient querying:** One query for parents plus one additional query per parent for related
data. Example: listing 100 orders and lazily loading each customer
produces 101 queries instead of one join or projection.

**Official documentation**

- [Efficient querying](https://learn.microsoft.com/en-us/ef/core/performance/efficient-querying)

**Keywords:** `lazy loading, N+1 queries, EF Core, query count, Include`

**Follow-ups:**

-   How would you rewrite the query to use one or two round trips?
-   How do you detect lazy-loading queries in logs?

## rapid-fire-013 --- Why can a relay publish twice after successfully sending a message?

**question_id:** `rapid-fire-013`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why can a relay publish twice after successfully sending a message?

**Answer**

It can fail after broker acceptance but before marking the outbox entry sent. Consumers need a stable message ID and an idempotent update.

**Related concept — Transactional outbox:** Storing an event in the same database transaction as the business change
and publishing it afterward from a background process, so the database
and broker do not diverge. Example: saving an Order and an OrderPlaced
outbox row together before a dispatcher sends it to Service Bus.

**Official documentation**

- [Transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)

**Keywords:** `transactional outbox, duplicate publishing, at-least-once delivery, relay crash`

**Follow-ups:**

-   Which message ID should the consumer use for deduplication?
-   How long must the consumer remember processed IDs?

## rapid-fire-014 --- Why might an authenticated user receive a forbidden response?

**question_id:** `rapid-fire-014`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why might an authenticated user receive a forbidden response?

**Answer**

A valid identity can still lack a required resource permission. Check the policy and ownership decision for that resource.

**Related concept — Authentication:** Authentication verifies who you are; authorization decides what you may
do. Example: logging in with Entra ID is authentication, while being
allowed to approve an invoice only if you hold the approver role is
authorization.

**Worked example.** A signed-in user can still lack permission for a particular resource. Check the authorization decision separately.

**Official documentation**

- [Authentication](https://learn.microsoft.com/en-us/aspnet/core/security/authentication/)

**Keywords:** `authentication, authorization, 401, 403, policies, forbidden`

**Follow-ups:**

-   How do you log authorization failures without leaking sensitive details?
-   How would you test ownership checks for every endpoint?

## rapid-fire-015 --- Why can a randomized expiry still overload one extremely popular key?

**question_id:** `rapid-fire-015`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why can a randomized expiry still overload one extremely popular key?

**Answer**

Jitter spreads expiry across different keys. For one hot entry, coalesce concurrent rebuilds and bound waiting callers.

**Related concept — HybridCache:** Many requests simultaneously rebuild an expired or missing cache entry
and overload the source. Example: a home-page cache expiring at midnight
during a sale sends thousands of identical queries to SQL; a per-key
lock coalesces these requests.

**Worked example.** Spreading cache expiry helps across keys. Many simultaneous requests for one missing key can still trigger duplicate work.

**Official documentation**

- [HybridCache](https://learn.microsoft.com/en-us/aspnet/core/performance/caching/hybrid)

**Keywords:** `cache stampede, hot keys, TTL jitter, request coalescing, popular keys`

**Follow-ups:**

-   How does HybridCache coalesce concurrent rebuilds?
-   When would you refresh a hot key before it expires?

## rapid-fire-016 --- Does a pending network task imply a dedicated blocked thread?

**question_id:** `rapid-fire-016`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Does a pending network task imply a dedicated blocked thread?

**Answer**

An asynchronous I/O completion can resume pending work without reserving a thread for the duration of the wait.

**Related concept — Tasks:** A process is an isolated running program, a thread is an execution path
within it, and a Task is a higher-level abstraction for asynchronous
work that may or may not use a dedicated thread. Example: awaiting an
HTTP call uses no thread while waiting, but a CPU-heavy Task.Run uses a
thread-pool thread.

**Worked example.** While a socket waits for bytes, the runtime can use the thread for other work and schedule a continuation when data arrives.

**Official documentation**

- [Tasks](https://learn.microsoft.com/en-us/dotnet/standard/parallel-programming/task-based-asynchronous-programming)

**Keywords:**
`async I/O, threads, I/O completion, thread pool, network calls`

**Follow-ups:**

-   Where does the continuation run when the network response arrives?
-   Why does blocking on that task with .Result waste a thread?

## rapid-fire-017 --- What can a disconnected replica promise if writes must remain linearizable?

**question_id:** `rapid-fire-017`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What can a disconnected replica promise if writes must remain linearizable?

**Answer**

A replica unable to coordinate with the required quorum must reject or defer conflicting operations.

**Related concept — Consistency levels:** During a network partition a distributed system must choose between
consistency and availability. Example: a bank ledger rejects writes on
the minority side to stay consistent, while a social feed keeps serving
possibly stale data.

**Worked example.** A disconnected replica can answer from its last known state but cannot confirm a newer write elsewhere.

**Official documentation**

- [Consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels)

**Keywords:** `linearizability, CAP theorem, network partition, replicas, consistency`

**Follow-ups:**

-   What can the minority side still serve safely, if anything?
-   How do quorum reads and writes provide linearizability?

## rapid-fire-018 --- Why can an accepted order briefly be missing from the order summary?

**question_id:** `rapid-fire-018`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why can an accepted order briefly be missing from the order summary?

**Answer**

Return the accepted order ID and expose the projection watermark so clients can distinguish lag from a missing write.

**Related concept — Consistency levels:** The write has committed, but the summary projection may still be processing the order event. If the authoritative store confirms the caller owns the order, return a pending status and a polling location while the projection catches up. A missing projection alone cannot distinguish a delayed order from an unknown ID. Monitor the age of pending orders so a stalled consumer does not look like normal delay.

**Worked example.** The command can commit before the read projection processes its event. Compare the write version with the projection checkpoint.

**Official documentation**

- [Consistency levels](https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels)
- [Asynchronous request-reply](https://learn.microsoft.com/en-us/azure/architecture/patterns/asynchronous-request-reply)

**Keywords:** `eventual consistency, read model, projection lag, polling`

**Follow-ups:**

-   How would the UI show that the summary is still catching up?
-   When must a read go to the write store instead of the projection?

## rapid-fire-019 --- How should an operator replay a quarantined message after a schema fix?

**question_id:** `rapid-fire-019`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How should an operator replay a quarantined message after a schema fix?

**Answer**

Validate the repaired payload, preserve its original identity and replay a small batch while watching for repeat failures.

**Related concept — Dead-letter queues:** A queue holding messages that could not be processed successfully after
retries or that expired. Example: an order message with invalid data
lands in the DLQ after five attempts so support can fix and replay it.

**Official documentation**

- [Dead-letter queues](https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues)

**Keywords:** `dead-letter replay, schema fixes, poison messages, quarantine, idempotency`

**Follow-ups:**

-   How do you stop the replay from processing the same message twice?
-   Who should approve a replay of financial messages?

## rapid-fire-020 --- How can one route move off a monolith with a reversible cutover?

**question_id:** `rapid-fire-020`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How can one route move off a monolith with a reversible cutover?

**Answer**

Put routing behind a stable entry point and retain the previous implementation until the replacement is verified. Plan data ownership before switching writes.

**Related concept — Strangler Fig:** Incrementally replacing a legacy system by routing selected
functionality to new components until the old system can be retired.
Example: routing the documents API to a new ASP.NET Core service while
Web Forms pages continue to serve the rest.

**Official documentation**

- [Strangler Fig](https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig)

**Keywords:** `strangler fig, routing, reversible cutover, YARP, monolith migration`

**Follow-ups:**

-   How do you keep data consistent while both old and new code can write?
-   What metrics tell you the new route is ready for all traffic?

## rapid-fire-021 --- Can SQL Server rowversion tell you when an invoice changed?

**question_id:** `rapid-fire-021`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Can SQL Server rowversion tell you when an invoice changed?

**Answer**

It is a version marker, not a clock. Store an explicit timestamp for audit history and use the original token for conflict detection.

**Related concept — Concurrency tokens:** A column or value that changes on every update and is used to detect
conflicting edits. Example: two users edit the same case record and the
second save fails with a concurrency exception instead of overwriting
the first.

**Worked example.** Two rowversion values establish a change in version. Their difference cannot be converted into elapsed seconds.

**Official documentation**

- [Concurrency tokens](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)

**Keywords:** `rowversion, SQL Server, concurrency tokens, timestamps, change tracking`

**Follow-ups:**

-   What type would you use for an audit timestamp, and why?
-   How is rowversion surfaced as a concurrency token in EF Core?

## rapid-fire-022 --- What should happen after an emergency portal edit diverges from the infrastructure template?

**question_id:** `rapid-fire-022`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

What should happen after an emergency portal edit diverges from the infrastructure template?

**Answer**

Review the difference before applying automation. Either encode the intended change in source or explicitly restore the declared configuration.

**Related concept — Detecting drift:** When the real environment differs from what the code describes, usually
after manual changes. Example: someone opens a firewall port in the
portal and the next Terraform plan shows an unexpected difference or the
change is silently lost.

**Worked example.** Reconcile the emergency change with the declared configuration before the next deployment overwrites it.

**Official documentation**

- [Detecting drift](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/using-cfn-stack-drift.html)

**Keywords:** `configuration drift, Infrastructure as Code, emergency changes, reconciliation`

**Follow-ups:**

-   How do you detect drift automatically?
-   How do you make emergency changes without bypassing review entirely?

## rapid-fire-023 --- Which probe should fail while a healthy process warms its cache?

**question_id:** `rapid-fire-023`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Which probe should fail while a healthy process warms its cache?

**Answer**

Keep liveness independent of warm-up. Hold readiness false until the instance can handle its assigned traffic.

**Related concept — Container probes:** Liveness asks whether the container should be restarted, readiness asks
whether it should receive traffic. Example: a Pod warming its cache is
alive but not ready.

**Official documentation**

- [Container probes](https://kubernetes.io/docs/concepts/workloads/pods/probes/)

**Keywords:**
`readiness probe, liveness probe, warm-up, Kubernetes probes, cache warming`

**Follow-ups:**

-   What happens if liveness fails during a long warm-up?
-   How would a startup probe change this setup?

## rapid-fire-024 --- How many of 10000 requests fall above p99 with unique durations and nearest-rank selection?

**question_id:** `rapid-fire-024`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

How many of 10000 requests fall above p99 with unique durations and nearest-rank selection?

**Answer**

The 9900th sorted observation defines that percentile. Exactly 100 observations lie above it under those assumptions.

**Related concept — Service level objectives:** The latency under which 99 percent of requests complete, showing tail
behavior that averages hide. Example: an average of 200 ms can coexist
with a p99 of 4 seconds that frustrates one in a hundred customers.

**Worked example.** One percent of 10,000 is 100. Ties at the percentile threshold can reduce the number strictly above it.

**Official documentation**

- [Service level objectives](https://sre.google/sre-book/service-level-objectives/)

**Keywords:** `p99, percentiles, nearest-rank method, latency, tail latency`

**Follow-ups:**

-   How do other percentile methods, such as interpolation, change the answer?
-   Why can you not average p99 values from several servers?

## rapid-fire-025 --- Why keep a verifier separate from the authorization code?

**question_id:** `rapid-fire-025`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical / Scenario`

**Question**

Why keep a verifier separate from the authorization code?

**Answer**

The token exchange must demonstrate possession of the original verifier corresponding to the challenge. Bind it to the initiating login session.

**Related concept — PKCE specification:** Proof Key for Code Exchange is an OAuth extension where the client
proves it started the authorization code flow, protecting against
intercepted codes. Example: a single-page or mobile app that cannot keep
a client secret uses it with Authorization Code flow.

**Worked example.** Have the verifier independently check a known incorrect result. Repeating the original decision process can reproduce its mistake.

**Official documentation**

- [PKCE specification](https://www.rfc-editor.org/rfc/rfc7636.html)

**Keywords:** `PKCE, code verifier, authorization code flow, OAuth 2.0, interception attacks`

**Follow-ups:**

-   What attack does PKCE prevent for public clients?
-   Why is the plain challenge method discouraged compared with S256?

## rapid-fire-incident-01 --- A search returns the first row for missing IDs

**question_id:** `rapid-fire-incident-01`\
**topic_id:** `rapid-fire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A search returns the first row for missing IDs. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
var pos = ids.FirstOrDefault(x => x == target);
```

**Answer**

**Cause.** The default integer is zero and zero is a valid ID.

**Correction.** Make absence explicit.

**What happens.** `ids.FirstOrDefault(x => x == target)` returns `default(int)`, which is `0`, when the target is missing. Zero is also a valid ID, so a search for 999, which doesn't exist, returns `0`. The caller then loads or edits record 0. "Not found" and "found ID 0" look identical.

**Fixed code.**

```csharp
int index = ids.IndexOf(target);            // -1 means absent
if (index < 0) return NotFound();

// or make absence explicit in the type:
int? match = ids.Cast<int?>().FirstOrDefault(x => x == target);    // null when absent
bool found = ids.Contains(target);
```

.NET 6+ also has `FirstOrDefault(predicate, defaultValue)`, so you can pass a sentinel such as `-1` that can never be a real ID. The test checks both a missing target, which must report absent, and a real `0`, which must report found.

**Regression check** — Compare a missing target with a real zero. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Dependency injection](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/overview)

**Keywords:** `Rapid-Fire Questions, scenario, first, missing`

**Follow-ups:**

- What changes if zero is reserved as a sentinel?
- What would a caller relying on the previous behavior need to change?
