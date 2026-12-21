# TOPIC --- What Does It Print?
**topic_id:** `read-output`
**priority:** `Core`

## read-output-001 --- What does this print: closures created in a for loop and a foreach loop?

**question_id:** `read-output-001`\
**topic_id:** `read-output`\
**difficulty:** `Mid`\
**question_type:** `Code reading`

**Question**

What does this print: closures created in a for loop and a foreach loop?

```csharp
var actions = new List<Action>();
for (int i = 0; i < 3; i++) actions.Add(() => Console.Write(i + " "));
foreach (int n in new[] { 0, 1, 2 }) actions.Add(() => Console.Write(n + " "));
foreach (var action in actions) action();
```

**Answer**

```text
3 3 3 0 1 2
```

**Why:** a lambda captures the **variable**, not its value.

- The `for` loop has **one** variable `i`, shared by all three lambdas. They run after the loop, when `i` is 3.
- The `foreach` loop has a **new** variable `n` for each iteration (since C# 5), so each lambda keeps its own value.

**Fix:** copy the value inside the loop body.

```csharp
for (int i = 0; i < 3; i++)
{
    int copy = i;
    actions.Add(() => Console.Write(copy + " "));
}
```

**Real-world example** — starting work with `Task.Run(() => Process(i))` in a `for` loop. Several tasks process the same index, others are skipped, and the result changes between runs.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `C#, closures, captured variable, for, foreach`

**Follow-ups:**

-   What does the compiler generate for a captured variable?
-   How can a captured variable keep a large object in memory?
-   What does the `static` keyword on a lambda do?

## read-output-002 --- What does this print: a LINQ query whose source changes later?

**question_id:** `read-output-002`\
**topic_id:** `read-output`\
**difficulty:** `Mid`\
**question_type:** `Code reading`

**Question**

What does this print: a LINQ query whose source changes later?

```csharp
var numbers = new List<int> { 1, 2, 3 };
int factor = 10;
var query = numbers.Where(n => n > 1).Select(n => n * factor);
var snapshot = query.ToList();

numbers.Add(4);
factor = 100;

Console.WriteLine(string.Join(",", snapshot));
Console.WriteLine(string.Join(",", query));
```

**Answer**

```text
20,30
200,300,400
```

**Why:** `Where` and `Select` only **describe** the work. It runs each time somebody enumerates the query.

- `ToList()` ran immediately, with 3 items and a factor of 10.
- The second `Join` enumerates `query` again, so it sees the new item **and** the new value of the captured variable `factor`.

**Rule of thumb:** call `ToList` or `ToArray` when you need a snapshot, or when you will enumerate more than once. Keep the query deferred while you are still composing it.

```csharp
IEnumerable<Order> late = orders.Where(o => o.IsLate);
if (late.Any()) Notify(late.Count());     // enumerates twice; with EF Core this is two database queries
```

**Real-world example** — a method that returns a deferred query over a `DbContext`. By the time the caller enumerates it, the context has been disposed and it throws `ObjectDisposedException`.

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)
- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `C#, LINQ, deferred execution, ToList, multiple enumeration`

**Follow-ups:**

-   Which LINQ operators run immediately?
-   What happens if you modify a list while enumerating it?
-   How do `Count()` and `Count` differ in cost?

## read-output-003 --- What does this print: changing a struct through a copy?

**question_id:** `read-output-003`\
**topic_id:** `read-output`\
**difficulty:** `Mid`\
**question_type:** `Code reading`

**Question**

What does this print: changing a struct through a copy?

```csharp
var holder = new Holder();
holder.Field.Increment();
holder.ReadOnlyField.Increment();
holder.Property.Increment();

var array = new Counter[1]; array[0].Increment();
var copy = array[0]; copy.Increment();

Console.WriteLine($"{holder.Field.Value} {holder.ReadOnlyField.Value} {holder.Property.Value} {array[0].Value} {copy.Value}");

struct Counter { public int Value; public void Increment() => Value++; }
class Holder
{
    public Counter Field;
    public readonly Counter ReadOnlyField;
    public Counter Property { get; set; }
}
```

**Answer**

```text
1 0 0 1 2
```

**Why:** structs are copied when they are assigned, passed or returned. The question is always "am I changing the original or a copy?"

- **`Field`**: a normal field is a variable, so the original changes.
- **`ReadOnlyField`**: the compiler makes a hidden **defensive copy** before calling a method that might change it. The copy becomes 1 and is thrown away.
- **`Property`**: the getter **returns a copy**, with the same effect.
- **Array element**: an array gives direct access to the element. `List<T>` does not, because its indexer returns a copy.
- **`copy`** started at 1 and became 2, without touching the array.

There is no warning by default. The compiler only reports an error for a direct assignment such as `holder.Property.Value = 1`.

**Fix:** make structs immutable, so there is nothing to lose.

```csharp
public readonly record struct Counter(int Value)
{
    public Counter Increment() => this with { Value = Value + 1 };   // the caller must use the result
}
```

**Real-world example** — a `SpinLock` stored in a `readonly` field. Each call locks a copy, so the lock protects nothing.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `C#, struct, value type, defensive copy, readonly`

**Follow-ups:**

-   When is a struct the right choice?
-   What does marking a struct method as `readonly` change?
-   How does `ref` return let you change an element in place?

## read-output-004 --- What does this print: return inside try with a finally block?

**question_id:** `read-output-004`\
**topic_id:** `read-output`\
**difficulty:** `Mid`\
**question_type:** `Code reading`

**Question**

What does this print: return inside try with a finally block?

```csharp
Console.WriteLine(Number());
Console.WriteLine(Text().ToString());

int Number()
{
    int x = 1;
    try { return x; }
    finally { x = 2; Console.Write("finally "); }
}

System.Text.StringBuilder Text()
{
    var sb = new System.Text.StringBuilder("a");
    try { return sb; }
    finally { sb.Append("b"); }
}
```

**Answer**

```text
finally 1
ab
```

**Why:** `return x` evaluates the value **first** and saves it. Then `finally` runs, and then the method returns the saved value.

- In `Number`, the saved value is the integer 1. Changing `x` afterwards has no effect on it.
- In `Text`, the saved value is a **reference**. `finally` changes the object it points to, so the caller sees "ab".

**Other facts worth knowing**

- C# does not allow `return` inside `finally`. Java and JavaScript do, and there it replaces the result and hides exceptions.
- An exception thrown in `finally` replaces the original one, which makes the real cause hard to find.
- `finally` does not run after `Environment.FailFast`, a stack overflow or a killed process. Never depend on it for data safety.

```csharp
await using var transaction = await db.Database.BeginTransactionAsync(ct);   // disposal rolls back
await db.SaveChangesAsync(ct);
await transaction.CommitAsync(ct);                                           // if this line is not reached
```

**Real-world example** — a method that returned a pooled buffer in `try` and gave it back to the pool in `finally`. The caller received a buffer that was already being used by another request.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `C#, try, finally, return value, exceptions`

**Follow-ups:**

-   What is the order when `using`, `catch` and `finally` are combined?
-   What does an exception filter (`when`) do differently from a check inside `catch`?
-   How does `finally` behave in an `async` method?

## read-output-005 --- What does this print: a virtual method called from a constructor?

**question_id:** `read-output-005`\
**topic_id:** `read-output`\
**difficulty:** `Senior`\
**question_type:** `Code reading`

**Question**

What does this print: a virtual method called from a constructor?

```csharp
_ = new Child();

class Parent
{
    private readonly string _p = Log("Parent field");
    public Parent() { Console.WriteLine("Parent ctor"); Describe(); }
    public virtual void Describe() => Console.WriteLine("Parent describe");
    protected static string Log(string message) { Console.WriteLine(message); return message; }
}

class Child : Parent
{
    private readonly string _c = Log("Child field");
    private readonly string _name;
    public Child() { _name = "Kid"; Console.WriteLine("Child ctor"); }
    public override void Describe() => Console.WriteLine($"Child describe: c={_c != null}, name={_name ?? "null"}");
}
```

**Answer**

```text
Child field
Parent field
Parent ctor
Child describe: c=True, name=null
Child ctor
```

**Why**

1. Field **initializers** run from the derived class **down to the base**.
2. Constructor **bodies** run from the base **up to the derived** class.
3. A virtual call uses the real type of the object, even inside the base constructor. So `Child.Describe` runs **before** the body of the `Child` constructor, when `_name` is still `null`.

The C# order of initializers protects `_c`, which is already set. It cannot protect anything assigned in the constructor body, even though `_name` is `readonly` and not nullable.

**Fix:** do not call virtual methods from constructors (analyzer rule CA2214). Pass what the base needs as a parameter, or use a factory method that creates the object and then initializes it.

```csharp
abstract class Report
{
    protected Report(string title) => Title = title;     // the derived class passes the value in
    public string Title { get; }
}
sealed class SalesReport() : Report("Sales");
```

**Real-world example** — a base test class whose constructor calls a virtual `Configure()`. One derived class reads a field set in its own constructor and fails with a `NullReferenceException`, although the field is clearly assigned.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `C#, constructor order, virtual call, field initializer, inheritance`

**Follow-ups:**

-   When do static constructors run?
-   How is the order different in Java?
-   How does a primary constructor affect this?

## read-output-006 --- What does this print: comparing boxed numbers and strings with ==?

**question_id:** `read-output-006`\
**topic_id:** `read-output`\
**difficulty:** `Mid`\
**question_type:** `Code reading`

**Question**

What does this print: comparing boxed numbers and strings with ==?

```csharp
object a = 5, b = 5;
Console.WriteLine($"{a == b} {a.Equals(b)}");

object c = 5, d = 5L;
Console.WriteLine($"{c.Equals(d)} {5 == 5L}");

string s1 = "net", s2 = new string("net".ToCharArray());
object o1 = s1, o2 = s2;
Console.WriteLine($"{s1 == s2} {o1 == o2} {o1.Equals(o2)}");
```

**Answer**

```text
False True
False True
True False True
```

**Why:** `==` is chosen by the compiler from the **declared** types. `Equals` is virtual, so it uses the **real** type at run time.

- **Line 1:** both variables are `object`, so `==` compares references. Each 5 was boxed separately, so they are different objects. `Equals` compares the values.
- **Line 2:** `int.Equals(object)` returns false unless the other value is also an `int`. `5 == 5L` converts the `int` to `long` first.
- **Line 3:** for two `string` variables, `==` compares the text. Declared as `object`, the same strings are compared by reference. `s2` was created at run time, so it is a different object. Two identical **literals** would be the same interned object and hide the bug.

**Rule:** for `object` or an unconstrained generic `T`, use `Equals` or `EqualityComparer<T>.Default`.

```csharp
static bool Same<T>(T x, T y) => EqualityComparer<T>.Default.Equals(x, y);   // handles null, avoids boxing
```

**Real-world example** — a change tracker that stored old and new values as `object` and compared them with `!=`. Each save looked like a change, and the audit table filled up with "changed 5 to 5".

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `C#, equality, boxing, reference equality, string interning`

**Follow-ups:**

-   What must you override together with `Equals`, and why?
-   How do records change the meaning of `==`?
-   When would you compare strings with `OrdinalIgnoreCase`?

## read-output-007 --- What is the output order of this async code?

**question_id:** `read-output-007`\
**topic_id:** `read-output`\
**difficulty:** `Senior`\
**question_type:** `Code reading`

**Question**

What is the output order of this async code?

```csharp
Console.WriteLine("1 main");
Task work = WorkAsync();
Console.WriteLine("2 main");
await work;
Console.WriteLine("3 main");

async Task WorkAsync()
{
    Console.WriteLine("A before");
    await Task.CompletedTask;
    Console.WriteLine("B after completed");
    await Task.Delay(50);
    Console.WriteLine("C after delay");
}
```

**Answer**

```text
1 main
A before
B after completed
2 main
C after delay
3 main
```

**Why**

1. Calling an async method does **not** start a new thread. It runs on the caller's thread, like any method, until it awaits something that is **not finished**.
2. `Task.CompletedTask` is already finished, so `await` continues immediately. That is why B comes before "2 main".
3. `Task.Delay` is not finished, so the method returns a `Task` to its caller and the main code continues.
4. `await work` waits for the rest.

**What follows from this**

- CPU-heavy code before the first real `await` blocks the caller, even though the method is called "Async".
- `async` gives you non-blocking waiting, not parallel work. Use `Task.Run` to move CPU work to another thread in a desktop app. In ASP.NET Core that rarely helps.
- An exception before the first `await` is still stored in the task. It appears when you await the task, not when you call the method.

```csharp
Task<User> user = GetUserAsync(id);          // both are started here
Task<Cart> cart = GetCartAsync(id);
var page = new Page(await user, await cart); // total time is about the slower one, not the sum
```

**Real-world example** — a `BackgroundService` that runs a long loop in `ExecuteAsync` before its first await. Before .NET 10 this stopped the whole host from starting, because startup ran that part synchronously.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `C#, async, await, execution order, Task, synchronous completion`

**Follow-ups:**

-   What does `await Task.Yield()` do?
-   What would change if `work` were never awaited and threw an exception?
-   When would you return the task directly instead of using `async` and `await`?

## read-output-008 --- What does this print: comparing and copying records?

**question_id:** `read-output-008`\
**topic_id:** `read-output`\
**difficulty:** `Senior`\
**question_type:** `Code reading`

**Question**

What does this print: comparing and copying records?

```csharp
var a = new Order(1, new List<string> { "pen" });
var b = new Order(1, new List<string> { "pen" });
var c = a with { Id = 2 };
c.Items.Add("ink");

Console.WriteLine(a == b);
Console.WriteLine(a == a with { });
Console.WriteLine(a.Items.Count);

record Order(int Id, List<string> Items);
```

**Answer**

```text
False
True
2
```

**Why**

- **Line 1:** a record compares each member with that member's own equality. `List<T>` compares by **reference**, and these are two different lists, even though the content is the same.
- **Line 2:** the copy has the same `Id` and points to the **same list**, so it is equal.
- **Line 3:** `with` makes a **shallow** copy. `a` and `c` share one list, so adding to `c` also changes `a`.

A record looks like an immutable value, but it is only as immutable as its members.

**Fix:** use an immutable collection to stop the shared change. It still compares by reference, so write your own equality if you need to compare the content.

```csharp
using System.Collections.Immutable;

public sealed record Order(int Id, ImmutableArray<string> Items)
{
    public bool Equals(Order? other) => other is not null && Id == other.Id && Items.SequenceEqual(other.Items);
    public override int GetHashCode()
    {
        var hash = new HashCode(); hash.Add(Id);
        foreach (var item in Items) hash.Add(item);
        return hash.ToHashCode();
    }
}
```

**Real-world example** — records used as cache keys with a list inside. Each lookup misses, because an equal-looking key is never equal, and the cache only grows.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `C#, record, value equality, with expression, shallow copy`

**Follow-ups:**

-   When would you choose a class rather than a record for an entity?
-   What is different about a `record struct`?
-   Why is a mutable property in a dictionary key dangerous?

## read-output-009 --- What does this print: rounding, floating point and overflow?

**question_id:** `read-output-009`\
**topic_id:** `read-output`\
**difficulty:** `Junior`\
**question_type:** `Code reading`

**Question**

What does this print: rounding, floating point and overflow?

```csharp
Console.WriteLine(Math.Round(2.5) + " " + Math.Round(3.5));
Console.WriteLine(0.1 + 0.2 == 0.3);
Console.WriteLine(0.1m + 0.2m == 0.3m);
Console.WriteLine(7 / 2 + " " + -7 / 2 + " " + -7 % 2);
int max = int.MaxValue;
Console.WriteLine(max + 1);
```

**Answer**

```text
2 4
False
True
3 -3 -1
-2147483648
```

**Why**

- **Rounding:** .NET rounds a half to the nearest **even** number by default (banker's rounding). This avoids always rounding up in large sums. Use `MidpointRounding.AwayFromZero` when the rule is the one from school.
- **Floating point:** `double` stores binary fractions, and 0.1 has no exact binary form. `decimal` stores decimal digits, so it is exact for money.
- **Integer division** cuts off towards zero, so -7 / 2 is -3 and not -4. The remainder takes the sign of the left side.
- **Overflow** wraps around silently by default. Use `checked` to get an `OverflowException`.

```csharp
decimal price = Math.Round(2.345m, 2, MidpointRounding.AwayFromZero);   // 2.35
bool close = Math.Abs(0.1 + 0.2 - 0.3) < 1e-9;                          // compare doubles with a tolerance
int total = checked(max + 1);                                           // throws instead of going negative
```

**Real-world example** — an invoice that differs by one cent between two systems, because one uses banker's rounding and the other rounds halves up.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `C#, Math.Round, floating point, decimal, integer overflow`

**Follow-ups:**

-   Should you round each invoice line or only the total?
-   Why does `int x = int.MaxValue + 1;` not compile?
-   How would you store money in a database?


## read-output-incident-01 --- A deferred query prints a later threshold

**question_id:** `read-output-incident-01`\
**topic_id:** `read-output`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A deferred query prints a later threshold. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
var q=xs.Where(x=>x>limit); limit=10;
```

**Answer**

**What happens.** LINQ queries are deferred: `Where` builds a pipeline but runs nothing until you enumerate it. The lambda `x => x > limit` captures the *variable* `limit`, not its current value. When the query is enumerated after `limit = 10`, it uses 10, so the output reflects the later threshold.

**Fix.** Either capture a value that never changes (`var initial = limit;` and use `initial` in the lambda), or materialise the query immediately with `.ToList()` / `.ToArray()` if you want a snapshot of the results at that point.

**Watch for.** Each enumeration of a deferred query runs it again, so enumerating twice can give different results if the source or captured variables change, and it repeats expensive work (or database round-trips with `IQueryable`). The regression test: build the query with `limit = 5`, change `limit` to 10, enumerate, and assert the results still use the threshold of 5.

**Real-world example** — corrected fragment

```csharp
var initial=limit; var q=xs.Where(x=>x>initial);
```

**Regression check** — Start at 5 with [6,11] then raise the threshold to 10. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Deferred execution and lazy evaluation (LINQ)](https://learn.microsoft.com/en-us/dotnet/standard/linq/deferred-execution-lazy-evaluation)
- [Lambda expressions: capture of outer variables](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/lambda-expressions#capture-of-outer-variables-and-variable-scope-in-lambda-expressions)

**Keywords:** `What Does It Print?, scenario, later, threshold`

**Follow-ups:**

- What changes if the collection changes after query construction?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Find the Bug: Async and Concurrency
**topic_id:** `read-async`
**priority:** `Core`

## read-async-001 --- Find the bug: this action hangs and never returns.

**question_id:** `read-async-001`\
**topic_id:** `read-async`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Debugging`

**Question**

Find the bug: this action hangs and never returns. It runs on ASP.NET on .NET Framework, or in a WPF click handler.

```csharp
public ActionResult Index()
{
    var price = GetPriceAsync().Result;
    return View(price);
}

private async Task<decimal> GetPriceAsync()
{
    var json = await _http.GetStringAsync("/price");
    return decimal.Parse(json);
}
```

**Answer**

**The bug is sync over async**, which causes a deadlock:

1. `.Result` blocks the request thread until the task finishes.
2. When the HTTP call completes, `await` wants to continue on the captured `SynchronizationContext`, which allows **one thread at a time**.
3. That thread is blocked by `.Result`. Each side waits for the other, forever.

**The fix: async all the way up.**

```csharp
public async Task<ActionResult> Index()
{
    var price = await GetPriceAsync();
    return View(price);
}

private async Task<decimal> GetPriceAsync()
{
    var json = await _http.GetStringAsync("/price").ConfigureAwait(false);   // useful in library code
    return decimal.Parse(json, CultureInfo.InvariantCulture);
}
```

**Does ASP.NET Core have this problem?** It has no `SynchronizationContext`, so there is no deadlock of this kind. Blocking is still harmful: each waiting request holds a thread, the pool runs out under load, and response times jump from milliseconds to seconds. It looks like a slow dependency while the CPU is almost idle.

`ConfigureAwait(false)` alone is a weak fix. It must be present on **every** await in the whole chain, including libraries you do not control.

**A second, smaller bug:** `decimal.Parse` uses the server's culture. On a German server "12.50" becomes 1250.

**Real-world example** — an application that worked for years, until someone replaced one synchronous call with `.Result` on an async SDK, and the site froze with the first request.

**Official documentation**

- [Async programming](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/)

**Keywords:** `C#, deadlock, sync over async, Result, SynchronizationContext`

**Follow-ups:**

-   What if an interface forces you to have a synchronous method?
-   How would you prove thread pool starvation in production?
-   What is the difference between `.Result` and `.GetAwaiter().GetResult()`?

## read-async-002 --- Find the bug: an exception here crashes the whole process.

**question_id:** `read-async-002`\
**topic_id:** `read-async`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

Find the bug: an exception here crashes the whole process, although there is a try/catch.

```csharp
public void OnOrderPlaced(Order order)
{
    try
    {
        SendConfirmation(order);
    }
    catch (Exception ex)
    {
        _logger.LogError(ex, "Email failed");
    }
}

private async void SendConfirmation(Order order)
{
    await _email.SendAsync(order.Email, "Thank you!");
}
```

**Answer**

**The bug is `async void`.** The method returns to its caller at the first `await`, so the `try` block is finished before the email fails. There is no `Task` that could carry the exception, so it is raised on the thread pool, where nobody can catch it. The process ends.

There are two more problems: the caller cannot know when the work is done, and tests cannot wait for it.

**Fix 1: return a `Task` and await it.**

```csharp
public async Task OnOrderPlacedAsync(Order order, CancellationToken ct)
{
    try { await SendConfirmationAsync(order, ct); }
    catch (Exception ex) when (ex is not OperationCanceledException)
    {
        _logger.LogError(ex, "Confirmation email failed for order {OrderId}", order.Id);
    }
}

private Task SendConfirmationAsync(Order order, CancellationToken ct) => _email.SendAsync(order.Email, "Thank you!", ct);
```

**Fix 2: if the user should not wait for the email,** do not replace it with `_ = SendAsync()`. That hides errors and loses the work when the server restarts. Write the message to a queue or outbox, and let a background service send it.

**When `async void` is allowed:** only for UI event handlers, whose signature requires it. Put a `try/catch` around the whole body.

**Hidden version:** `list.ForEach(async x => await SaveAsync(x))` creates `async void` lambdas, because `ForEach` expects an `Action`. Use a `foreach` loop or `Task.WhenAll`.

**Real-world example** — an API that restarted several times a day whenever the email provider had a short outage.

**Official documentation**

- [Async programming](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/)

**Keywords:** `C#, async void, unhandled exception, fire and forget, BackgroundService`

**Follow-ups:**

-   What happens to an exception in a `Task` that nobody awaits?
-   How do you find `async void` methods automatically?
-   Why is `Task.Run` inside a request not a reliable background job?

## read-async-003 --- Find the bug: the stream is sometimes closed before it is read.

**question_id:** `read-async-003`\
**topic_id:** `read-async`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Debugging`

**Question**

Find the bug: callers sometimes get an ObjectDisposedException from this method.

```csharp
public Task<string> ReadReportAsync(string path)
{
    using var stream = File.OpenRead(path);
    using var reader = new StreamReader(stream);
    return reader.ReadToEndAsync();
}
```

**Answer**

**The bug:** the task is **returned without awaiting it**. `ReadToEndAsync` starts reading and returns an unfinished task. The method then ends, `using` disposes the reader and the file, and the read that is still running fails.

It works for small files, because the read may finish before disposal. That is why it passes on a developer's machine and fails in production.

**Fix:** await inside the method, so disposal happens after the read.

```csharp
public async Task<string> ReadReportAsync(string path, CancellationToken ct)
{
    await using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read, 4096, useAsync: true);
    using var reader = new StreamReader(stream);
    return await reader.ReadToEndAsync(ct);
}
```

`useAsync: true` makes the file access really asynchronous. Otherwise a pool thread blocks while reading.

**When is returning the task directly correct?** Only for a simple pass-through: no `using`, no `try/catch`, no `lock` and nothing after the call. It saves a tiny amount of time. When in doubt, write `await`.

**The same bug in a `try`:** `try { return DoAsync(); } catch { ... }` never catches asynchronous errors, because the method has already left the `try` block.

**Real-world example** — returning an EF Core query task from a method that creates its own `DbContext` with `using`. It fails with "Cannot access a disposed context instance", but only when the database is slow.

**Official documentation**

- [Async programming](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/)

**Keywords:** `C#, using, disposal, missing await, ObjectDisposedException`

**Follow-ups:**

-   How would you write a test that fails reliably with the old code?
-   How does `IAsyncEnumerable` affect the lifetime of the stream?
-   What does `await using` do that `using` does not?

## read-async-004 --- Find the bug: a thread-safe dictionary that still gives wrong counts.

**question_id:** `read-async-004`\
**topic_id:** `read-async`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Debugging`

**Question**

Find two bugs: this class uses a thread-safe dictionary, but counts are too low and the client is sometimes created twice.

```csharp
private readonly ConcurrentDictionary<string, int> _hits = new();
private readonly ConcurrentDictionary<string, ApiClient> _clients = new();

public void Hit(string page)
{
    if (_hits.ContainsKey(page)) _hits[page] = _hits[page] + 1;
    else _hits[page] = 1;
}

public ApiClient ClientFor(string tenant) => _clients.GetOrAdd(tenant, t => new ApiClient(t));
```

**Answer**

A concurrent dictionary makes **each call** safe. It does not make a **sequence** of calls safe.

**Bug 1: check, then act.** Two threads both read 5 and both write 6, so one hit is lost. Two threads can also both see "no key" and both write 1. Use one atomic operation:

```csharp
public void Hit(string page) => _hits.AddOrUpdate(page, 1, (_, current) => current + 1);
```

**Bug 2: `GetOrAdd` can run the factory more than once.** It does not hold a lock while calling your code. Two threads may each create a client. Only one is stored, and the other is dropped **without being disposed**. If creating it is cheap and has no side effects, that is fine. Otherwise store a `Lazy<T>`:

```csharp
private readonly ConcurrentDictionary<string, Lazy<ApiClient>> _clients = new();

public ApiClient ClientFor(string tenant) =>
    _clients.GetOrAdd(tenant, t => new Lazy<ApiClient>(() => new ApiClient(t))).Value;
```

Several `Lazy` objects may be created, which is cheap, but only the stored one is ever asked for its value.

**The `Lazy` trap:** by default it also **remembers an exception**. One failed start would break that tenant until the next restart. Remove the entry on failure if creation can fail temporarily.

The update function of `AddOrUpdate` can also run several times, so it must have no side effects.

**Real-world example** — usage-based billing that charged too little under load, and the difference grew with the number of threads.

**Official documentation**

- [Async programming](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/)

**Keywords:** `C#, race condition, ConcurrentDictionary, AddOrUpdate, GetOrAdd, Lazy`

**Follow-ups:**

-   How would you test for a race condition?
-   How would you count if there were ten servers?
-   When is a plain `lock` the better choice?

## read-async-005 --- Find the bug: results go missing in this parallel loop.

**question_id:** `read-async-005`\
**topic_id:** `read-async`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

Find the bug: some results go missing in this parallel loop, and sometimes it throws.

```csharp
var results = new List<Invoice>();
int failed = 0;

await Parallel.ForEachAsync(ids, async (id, ct) =>
{
    var invoice = await _api.GetInvoiceAsync(id, ct);
    if (invoice is null) failed++;
    else results.Add(invoice);
});
```

**Answer**

**Two shared variables are changed without protection.**

- `List<T>` is not thread-safe. Two `Add` calls can write to the same slot, so an item disappears. If the list grows at that moment, it can throw `IndexOutOfRangeException` or leave `null` entries.
- `failed++` is three steps: read, add, write. Updates get lost.

**Fix:** use thread-safe types, and set a limit that the other service can handle.

```csharp
var results = new ConcurrentBag<Invoice>();
int failed = 0;

await Parallel.ForEachAsync(ids, new ParallelOptions { MaxDegreeOfParallelism = 8, CancellationToken = ct }, async (id, token) =>
{
    var invoice = await _api.GetInvoiceAsync(id, token);
    if (invoice is null) Interlocked.Increment(ref failed);
    else results.Add(invoice);
});
```

**Often better: share nothing.** Let each task return its result.

```csharp
Invoice?[] all = await Task.WhenAll(ids.Select(id => _api.GetInvoiceAsync(id, ct)));
var found = all.OfType<Invoice>().ToList();          // order is kept, no locks needed
var failedCount = all.Length - found.Count;
```

`Task.WhenAll` starts everything at once. That is fine for 20 ids and an accidental attack for 20,000, so limit it with a `SemaphoreSlim` or use `Parallel.ForEachAsync`.

`ConcurrentBag` has no order. If the order matters, write to an array by index, which is safe because every iteration uses its own slot.

**Real-world example** — a nightly export that contained 9,998 of 10,000 invoices on some nights, with no error in the log.

**Official documentation**

- [Async programming](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/)

**Keywords:** `C#, Parallel.ForEachAsync, List thread safety, shared state, Task.WhenAll`

**Follow-ups:**

-   Can several parallel tasks share one `DbContext`?
-   How do you collect errors without stopping the whole loop?
-   How do you choose the degree of parallelism?


## read-async-incident-01 --- A nested task completes before the file arrives

**question_id:** `read-async-incident-01`\
**topic_id:** `read-async`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A nested task completes before the file arrives. Trace completion and failure through this fragment. Correct it and propose a test without sleeps.

```csharp
await Task.Factory.StartNew(async ()=>await Download());
```

**Answer**

**What happens.** `Task.Factory.StartNew` doesn't understand async lambdas. Given `async () => await Download()`, it returns a `Task<Task>`: the outer task completes as soon as the lambda reaches its first `await`, and the inner task represents the download. `await` on the outer task gets the inner task back and drops it, so the code continues before the file arrives, and any download exception is never observed.

**Fix.** Await the asynchronous I/O directly: `await Download();`. I/O-bound work doesn't need a thread pool thread at all. If you really need to offload CPU-bound work, use `Task.Run`, which unwraps async lambdas correctly, or call `.Unwrap()` on the `StartNew` result.

**Watch for.** `StartNew` also uses `TaskScheduler.Current` by default, which can surprise you inside UI or custom schedulers. Test without sleeps: make `Download` return a `TaskCompletionSource` task, start the method, assert it has not completed, then complete the source and assert the method finished with the file.

**Real-world example** — corrected fragment

```csharp
await Download();
```

**Regression check** — Gate the download and assert the caller remains incomplete. Control completion with a fake dependency. Assert the intermediate state while work is held, then release the gate or inject a failure and await the public operation. A fixed sleep makes the result depend on machine speed.

**Official documentation**

- [Async programming](https://learn.microsoft.com/en-us/dotnet/csharp/asynchronous-programming/)

**Keywords:** `Find the Bug: Async and Concurrency, scenario, file, arrives`

**Follow-ups:**

- What changes if the inner task faults after the outer completes?
- Where would you inject a failure to prove cleanup runs?

# TOPIC --- Find the Bug: Data Access, DI and APIs
**topic_id:** `read-data`
**priority:** `Core`

## read-data-001 --- Find the performance bug: this endpoint runs 501 queries.

**question_id:** `read-data-001`\
**topic_id:** `read-data`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

Find the performance bug: this endpoint runs 501 queries for 500 orders. Lazy loading is enabled.

```csharp
app.MapGet("/orders", async (ShopContext db) =>
{
    var orders = await db.Orders.Where(o => o.Status == "Open").ToListAsync();
    return orders.Select(o => new OrderDto(o.Id, o.Customer.Name, o.Lines.Sum(l => l.Price * l.Quantity)));
});
```

**Answer**

**The bug is N+1.** One query loads the orders. Then each `o.Customer` and `o.Lines` triggers another query. 501 is the good case, where all customers were already loaded. It could be more than 1,000. Each lazy load is also **synchronous**, so it blocks a thread.

**Fix: select exactly what you need in one query.**

```csharp
app.MapGet("/orders", async (ShopContext db, CancellationToken ct) =>
    await db.Orders
        .Where(o => o.Status == "Open")
        .OrderBy(o => o.Id)
        .Take(100)
        .Select(o => new OrderDto(o.Id, o.Customer.Name, o.Lines.Sum(l => l.Price * l.Quantity)))
        .ToListAsync(ct));
```

SQL Server now calculates the sum and sends only three columns. A projection needs no `Include` and no `AsNoTracking`, because no entities are created.

**Why not `Include`?** It fixes the number of queries, but it loads every column of every line. It is right when you want to **change** the entities. Including two collections also multiplies the rows (cartesian explosion), and `AsSplitQuery` avoids that.

**Also wrong in the original:** no paging, so the response grows without limit, and no cancellation token.

**How to prevent it:** switch off lazy loading, log SQL during development, and add an integration test that counts the commands with a `DbCommandInterceptor`.

**Real-world example** — a page that took 80 ms with test data and 14 seconds in production. Every query was fast on its own, so the database monitoring showed nothing unusual.

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)

**Keywords:** `EF Core, N+1, projection, Include, lazy loading`

**Follow-ups:**

-   How would you spot N+1 in production from traces?
-   What does EF Core do if the order has no customer?
-   When is `AsSplitQuery` the worse choice?

## read-data-002 --- Find the bug: the second request fails with a DbContext error.

**question_id:** `read-data-002`\
**topic_id:** `read-data`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Debugging`

**Question**

Find the bug: the second request fails with "A second operation was started on this context instance", and users sometimes see old data.

```csharp
builder.Services.AddDbContext<ShopContext>(o => o.UseSqlServer(connectionString));
builder.Services.AddSingleton<PriceService>();

public class PriceService(ShopContext db)
{
    public Task<decimal> GetAsync(int productId) =>
        db.Products.Where(p => p.Id == productId).Select(p => p.Price).SingleAsync();
}
```

**Answer**

**The bug is a captive dependency.** `PriceService` is a singleton, so it is created once and keeps its `ShopContext` **for the whole life of the application**. The context was meant to live for one request.

- **Concurrent use:** a `DbContext` is not thread-safe, so two requests at the same moment cause the exception.
- **Old data and growing memory:** a context that tracks entities keeps returning the values it loaded first, and never releases them.

In Development, ASP.NET Core checks scopes and throws "Cannot consume scoped service from singleton" at startup. In other environments this check is **off** by default, so it may only fail in production.

**Fix 1: make the service scoped.** This is the right answer in most cases.

```csharp
builder.Services.AddScoped<PriceService>();
builder.Host.UseDefaultServiceProvider(o => { o.ValidateScopes = true; o.ValidateOnBuild = true; });   // check everywhere
```

**Fix 2: if it must be a singleton,** for example because it holds a cache, create a context for each operation.

```csharp
builder.Services.AddDbContextFactory<ShopContext>(o => o.UseSqlServer(connectionString));

public class PriceService(IDbContextFactory<ShopContext> factory)
{
    public async Task<decimal> GetAsync(int productId, CancellationToken ct)
    {
        await using var db = await factory.CreateDbContextAsync(ct);
        return await db.Products.Where(p => p.Id == productId).Select(p => p.Price).SingleAsync(ct);
    }
}
```

**The same problem elsewhere:** hosted services are singletons and need `IServiceScopeFactory`. Conventional middleware is created once, so take scoped services as parameters of `InvokeAsync`, not of the constructor.

**Real-world example** — a service changed to a singleton "for performance". Load tests with one user passed, and the first busy hour did not.

**Official documentation**

- [DbContext lifetime](https://learn.microsoft.com/en-us/ef/core/dbcontext-configuration/)
- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)

**Keywords:** `dependency injection, captive dependency, singleton, scoped, DbContext`

**Follow-ups:**

-   Which lifetime can safely depend on which?
-   Why are transient disposable services dangerous in the root container?
-   How does `AddDbContextPool` change the picture?

## read-data-003 --- Find the bug: the discount is applied, then disappears.

**question_id:** `read-data-003`\
**topic_id:** `read-data`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Debugging`

**Question**

Find the bug: two employees edit the same product, and one change silently disappears.

```csharp
app.MapPut("/products/{id}", async (int id, Product input, ShopContext db) =>
{
    input.Id = id;
    db.Products.Update(input);
    await db.SaveChangesAsync();
    return Results.NoContent();
});
```

**Answer**

**The bug is a lost update.** Ana and Ben open the product at the same time. Ana sets a discount and saves. Ben corrects the description and saves his form, which still contains the **old** discount. `Update` marks **every column** as changed, so Ana's discount is overwritten.

**There is a second bug: over-posting.** The entity itself is the request body. A caller can set any column, such as `CostPrice` or `OwnerId`, and fields missing from the JSON are reset to default values.

**Fix:** accept a DTO, change only what is allowed and check a version.

```csharp
app.MapPut("/products/{id}", async (int id, UpdateProduct input, ShopContext db, CancellationToken ct) =>
{
    var product = await db.Products.FindAsync([id], ct);
    if (product is null) return Results.NotFound();

    product.Description = input.Description;
    product.Discount = input.Discount;
    db.Entry(product).Property(p => p.RowVersion).OriginalValue = input.RowVersion;   // the version the user saw

    try { await db.SaveChangesAsync(ct); }
    catch (DbUpdateConcurrencyException) { return Results.Conflict("Changed by someone else. Reload and try again."); }
    return Results.NoContent();
});

public record UpdateProduct(string Description, decimal Discount, byte[] RowVersion);
// Product: [Timestamp] public byte[] RowVersion { get; set; } = [];
```

EF Core adds `AND RowVersion = @original` to the `UPDATE`. If no row matches, it throws, and the client gets a 409.

**The common mistake:** loading the entity and comparing it with the version you **just loaded** protects only the few milliseconds between load and save. You must use the version the user had on their screen, which is why it travels with the form or in an `If-Match` header.

**Real-world example** — price corrections that "undid themselves" every few weeks. The support team blamed a nightly job, but the cause was two people with the same page open.

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)

**Keywords:** `EF Core, lost update, optimistic concurrency, rowversion, disconnected entity`

**Follow-ups:**

-   How would you show the user what changed?
-   When is last-write-wins acceptable?
-   How would you do this with SQLite or PostgreSQL, which have no `rowversion`?

## read-data-004 --- Find the bug: customers are charged twice when the network is slow.

**question_id:** `read-data-004`\
**topic_id:** `read-data`\
**difficulty:** `Senior / Lead`\
**question_type:** `Code reading / Debugging`

**Question**

Find the bug: customers are sometimes charged twice when the network is slow.

```csharp
public async Task ChargeAsync(Order order)
{
    for (int attempt = 0; attempt < 3; attempt++)
    {
        try
        {
            var response = await _http.PostAsJsonAsync("/charges", new { order.CustomerId, order.Total });
            response.EnsureSuccessStatusCode();
            return;
        }
        catch (Exception)
        {
            await Task.Delay(1000);
        }
    }
}
```

**Answer**

**The bug: retrying an operation that is not idempotent.** A timeout does not mean that the charge failed. It means you **do not know**. The provider may have charged the card while the response was lost. The retry then charges it again.

**Three more problems**

- After three failures the method **returns normally**, so the order looks paid.
- It catches everything, so it also retries a 400 or 402, which can never succeed.
- The delay is fixed. When the provider recovers, all servers call it at the same moment.

**Fix:** send an idempotency key that belongs to the **payment**, not to the attempt, and retry only temporary errors.

```csharp
public async Task ChargeAsync(Order order, CancellationToken ct)
{
    for (int attempt = 1; ; attempt++)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "/charges")
        {
            Content = JsonContent.Create(new { order.CustomerId, order.Total })
        };
        request.Headers.Add("Idempotency-Key", order.PaymentId.ToString());     // saved before the first attempt

        try
        {
            using var response = await _http.SendAsync(request, ct);
            if (response.IsSuccessStatusCode) return;
            bool temporary = (int)response.StatusCode is 408 or 429 or >= 500;
            if (!temporary || attempt == 3) throw new PaymentFailedException(response.StatusCode);
        }
        catch (Exception ex) when (attempt < 3 && !ct.IsCancellationRequested && ex is HttpRequestException or TaskCanceledException) { }

        await Task.Delay(TimeSpan.FromSeconds(Math.Pow(2, attempt) + Random.Shared.NextDouble()), ct);
    }
}
```

`PaymentId` must be stored **before** the first call. If it is created inside the method, a restarted job gets a new key and charges again.

In a real project use `Microsoft.Extensions.Http.Resilience` instead of your own loop. Its standard handler retries **every** HTTP method by default, so call `DisableForUnsafeHttpMethods()` unless you send an idempotency key.

**If the last attempt times out,** keep the payment as "unknown", and ask the provider for its status. Do not tell the customer that it failed.

**Real-world example** — duplicate charges found by customers rather than monitoring, because both charges were successful requests.

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)

**Keywords:** `idempotency, retry, HttpClient, timeout, payments, Polly`

**Follow-ups:**

-   How would you implement idempotency on the provider's side?
-   What do you do with a provider that has no idempotency keys?
-   How would you find customers who were already charged twice?

## read-data-005 --- Find the bug: the filter works, but the server runs out of memory.

**question_id:** `read-data-005`\
**topic_id:** `read-data`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

Find the bug: the results are correct, but the server runs out of memory.

```csharp
public class OrderRepository(ShopContext db)
{
    public IEnumerable<Order> GetAll() => db.Orders;
}

public class OrderService(OrderRepository orders)
{
    public List<Order> RecentFor(int customerId) =>
        orders.GetAll()
              .Where(o => o.CustomerId == customerId)
              .OrderByDescending(o => o.CreatedAt)
              .Take(10)
              .ToList();
}
```

**Answer**

**The bug is the return type `IEnumerable<Order>`.** The object is still an EF Core query, but the compiler now chooses `Enumerable.Where`, which takes a compiled delegate, instead of `Queryable.Where`, which takes an expression tree. EF Core cannot translate a delegate. So the SQL is

```sql
SELECT * FROM Orders;   -- no WHERE, no TOP, every row is sent to the application
```

and the filter, sort and `Take(10)` run in the memory of your server. All entities are tracked as well, which makes it worse. The result is right, so tests with 20 rows pass.

**Fix:** let the repository answer the actual question.

```csharp
public class OrderRepository(ShopContext db)
{
    public Task<List<Order>> GetRecentAsync(int customerId, int count, CancellationToken ct) =>
        db.Orders.AsNoTracking()
          .Where(o => o.CustomerId == customerId)
          .OrderByDescending(o => o.CreatedAt)
          .Take(count)
          .ToListAsync(ct);
}
```

Returning `IQueryable<Order>` is a one-word fix and works. The disadvantage is that any caller can then build any query, so nobody knows which indexes are needed, and the data layer is no longer hidden.

**Other ways to move work into memory by accident:** calling `ToList()` or `AsEnumerable()` too early, and passing a `Func<Order, bool>` parameter instead of `Expression<Func<Order, bool>>`.

**Real-world example** — a generic repository with `IEnumerable<T> Find(Func<T, bool> predicate)`. It was used in 60 places, and every one of them read a complete table.

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)

**Keywords:** `EF Core, IEnumerable, IQueryable, client evaluation, memory`

**Follow-ups:**

-   How does EF Core behave if part of a `Where` cannot be translated?
-   How would you find this problem in a large code base?
-   When is it right to continue in memory with `AsEnumerable()`?


## read-data-incident-01 --- A missing optional price throws during mapping

**question_id:** `read-data-incident-01`\
**topic_id:** `read-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A missing optional price throws during mapping. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
var amount=row.Price.Value;
```

**Answer**

**What happens.** `row.Price` is `decimal?` because the price is optional. `.Value` on a null nullable throws `InvalidOperationException: Nullable object must have a value`. One product without a price stops the entire mapping, for example a whole catalogue export.

**Fix.** Keep the nullability through the mapping (`decimal? amount = row.Price;`) when "unknown price" is a meaningful state different from "free". Only use `row.Price ?? 0m` if the business really defines a missing price as zero. Make the decision explicit in the target model rather than hiding it in the mapping.

**Watch for.** Use `GetValueOrDefault()` or `??` deliberately, not to silence the exception. Enable nullable reference types so similar issues with reference types are flagged at compile time. Downstream code (totals, sorting) has to handle null too, so `Sum` skips nulls, which may or may not be what you want. The regression test: map a row with `Price = null` and assert the result has `Amount == null` and no exception.

**Real-world example** — corrected fragment

```text
decimal? amount=row.Price;
```

**Regression check** — Distinguish a missing price from zero. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Nullable value types](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/nullable-value-types)

**Keywords:** `Find the Bug: Data Access, DI and APIs, scenario, during, mapping`

**Follow-ups:**

- What changes if a missing price should block checkout?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Review This Pull Request
**topic_id:** `read-review`
**priority:** `Strong`

## read-review-001 --- Review this pull request: an endpoint that returns and cancels orders.

**question_id:** `read-review-001`\
**topic_id:** `read-review`\
**difficulty:** `Senior / Lead`\
**question_type:** `Code reading / Code review`

**Question**

Review this pull request: an endpoint that returns and cancels orders. List the problems, most important first.

```csharp
[ApiController, Route("api/orders")]
public class OrdersController(ShopContext db, ILogger<OrdersController> logger) : ControllerBase
{
    [HttpGet("{id}")]
    public async Task<IActionResult> Get(int id)
    {
        var order = await db.Orders.Include(o => o.Customer).FirstOrDefaultAsync(o => o.Id == id);
        return Ok(order);
    }

    [HttpGet("cancel/{id}")]
    public async Task<IActionResult> Cancel(int id, string reason)
    {
        try
        {
            await db.Database.ExecuteSqlRawAsync($"UPDATE Orders SET Status='Cancelled', Reason='{reason}' WHERE Id={id}");
            logger.LogInformation("Cancelled by " + User.Identity.Name + " " + Request.Headers["Authorization"]);
            return Ok();
        }
        catch (Exception ex) { return Ok(new { error = ex.ToString() }); }
    }
}
```

**Answer**

**Must fix: security**

1. **SQL injection.** `reason` goes straight into the SQL text. `ExecuteSqlRawAsync` with `$"..."` does not create parameters. `ExecuteSqlAsync` with the same string does.
2. **No authentication or ownership check (IDOR).** Anyone can read or cancel any order by changing the number.
3. **The access token is written to the log.** Everyone who can read logs can act as that user. Tokens already logged should be treated as leaked.
4. **Entities are returned directly.** `Customer` may contain email addresses, notes or password hashes, and the two-way navigation can cause a serialization cycle.

**Must fix: correctness**

5. **A GET that changes data.** Browsers, crawlers and link previews may call it. With cookie authentication it is also open to CSRF. Use POST.
6. **No business rule.** An order that was already shipped can be cancelled.
7. **Errors return 200**, along with a stack trace. Monitoring sees no failures, and attackers see internal details.
8. A missing order returns an empty success (204) rather than 404.

**Should improve:** structured logging, a cancellation token, `AsNoTracking` for reads, and tests for "someone else's order".

```csharp
[Authorize, ApiController, Route("api/orders")]
public class OrdersController(ShopContext db, ILogger<OrdersController> logger) : ControllerBase
{
    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id, CancelOrderRequest request, CancellationToken ct)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var order = await db.Orders.SingleOrDefaultAsync(o => o.Id == id && o.CustomerId == userId, ct);
        if (order is null) return NotFound();                          // also hides that the order exists
        if (order.Status != "Open") return Conflict("Only open orders can be cancelled.");

        order.Status = "Cancelled"; order.Reason = request.Reason;
        await db.SaveChangesAsync(ct);
        logger.LogInformation("Order {OrderId} cancelled by {UserId}", id, userId);
        return NoContent();
    }
}
public record CancelOrderRequest([Required, StringLength(500)] string Reason);
```

**How to present a review:** start with what could cause damage, explain the reason and suggest a fix. Say clearly what blocks the merge. Leave formatting to the tools.

**Real-world example** — an insurance portal where changing the number in the address bar showed other people's documents. The code looked tidy, and every test used the owner's account.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `code review, IDOR, authorization, SQL injection, status codes, API`

**Follow-ups:**

-   Which of these problems could tools find automatically?
-   How would you word the comment about SQL injection to a junior developer?
-   The author says "it's only an internal API". What do you answer?

## read-review-002 --- Review this pull request: a caching service.

**question_id:** `read-review-002`\
**topic_id:** `read-review`\
**difficulty:** `Senior / Lead`\
**question_type:** `Code reading / Code review`

**Question**

Review this pull request: a caching service for customer dashboards. What can go wrong in production?

```csharp
public class DashboardService(ShopContext db)
{
    private static readonly Dictionary<string, Dashboard> Cache = new();

    public async Task<Dashboard> GetAsync(int tenantId, string userId, string period)
    {
        var key = $"dashboard-{period}";
        if (!Cache.ContainsKey(key))
        {
            var dashboard = await BuildAsync(tenantId, userId, period);   // about 4 seconds
            Cache[key] = dashboard;
        }
        return Cache[key];
    }
}
```

**Answer**

**1. Data leak, blocks the merge.** The key contains only the period. The first tenant to ask for "2026-Q1" fills the cache, and **every other tenant sees that data**. The key needs everything that affects the result: tenant, user (if permissions matter), period and language.

**2. Not thread-safe.** A static `Dictionary` changed by several requests can lose entries, throw or become corrupted.

**3. Never expires, never shrinks.** Figures stay the same until the next deployment, and memory grows with each new key.

**4. Cache stampede.** The entry is missing and 200 users arrive. All of them see "not found", and all start the 4-second query. The cache fails exactly when it is needed most.

**5. Shared mutable object.** All requests receive the same `Dashboard` instance. If one of them sorts a list inside it, everyone is affected.

**6. Several servers** each have their own copy, so a user sees different numbers after each refresh.

`HybridCache` solves 2, 3, 4 and, together with a distributed cache, most of 6:

```csharp
builder.Services.AddHybridCache();      // add Redis as IDistributedCache for a shared second level

public class DashboardService(ShopContext db, HybridCache cache)
{
    public async Task<Dashboard> GetAsync(int tenantId, string userId, string period, CancellationToken ct) =>
        await cache.GetOrCreateAsync(
            $"dashboard:v1:{tenantId}:{userId}:{period}",
            async token => await BuildAsync(tenantId, userId, period, token),     // one caller builds, the others wait
            new HybridCacheEntryOptions { Expiration = TimeSpan.FromMinutes(5), LocalCacheExpiration = TimeSpan.FromMinutes(1) },
            tags: [$"tenant:{tenantId}"],
            cancellationToken: ct);
}
```

**Questions to ask before approving**

- Why does it take 4 seconds? An index or a prepared summary table may remove the need for a cache.
- How old may the data be? That is a product decision.
- Is there a test with **two tenants**? That test would have found the worst bug.

**Real-world example** — a cached response without the tenant in the key is a well-known way for SaaS products to show one customer's data to another.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `code review, caching, cache stampede, HybridCache, expiry, tenant isolation`

**Follow-ups:**

-   How would you invalidate the cache when an order changes?
-   How does `HybridCache` behave if Redis is down?
-   How would you measure whether this cache is worth it?

## read-review-003 --- Review this pull request: a background worker that processes messages.

**question_id:** `read-review-003`\
**topic_id:** `read-review`\
**difficulty:** `Senior / Lead`\
**question_type:** `Code reading / Code review`

**Question**

Review this pull request: a background worker that processes uploaded documents. What can go wrong in production?

```csharp
public class DocumentWorker(IDocumentQueue queue, ShopContext db, IOcrClient ocr) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (true)
        {
            var message = await queue.ReceiveAsync();
            if (message == null) continue;

            await queue.DeleteAsync(message);
            var text = await ocr.ReadAsync(message.DocumentId);
            db.DocumentTexts.Add(new DocumentText { DocumentId = message.DocumentId, Text = text });
            await db.SaveChangesAsync();
        }
    }
}
```

**Answer**

**1. Messages are lost.** The message is deleted **before** the work is done. A crash or deployment in between means the document is never processed, and nothing reports it. Delete it after saving.

**2. The first exception stops the worker.** By default an unhandled exception in a `BackgroundService` stops the **whole host**. With `BackgroundServiceExceptionBehavior.Ignore` it is worse: the application looks healthy, but nothing is processed.

**3. One `DbContext` for ever.** The worker is a singleton, so it captures the scoped context. It grows without end, and one failed save is repeated with every later save.

**4. It burns a CPU core** when the queue is empty, if `ReceiveAsync` returns immediately.

**5. No clean shutdown.** The token is ignored, so each deployment stops the work in the middle.

**6. Duplicates and poison messages.** After fixing point 1, a message can arrive twice, so processing must be idempotent. A document that always fails would be retried forever, so limit the attempts.

```csharp
public class DocumentWorker(IDocumentQueue queue, IServiceScopeFactory scopes, ILogger<DocumentWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            QueueMessage? message = null;
            try
            {
                message = await queue.ReceiveAsync(stoppingToken);
                if (message is null) { await Task.Delay(TimeSpan.FromSeconds(2), stoppingToken); continue; }

                await using var scope = scopes.CreateAsyncScope();              // a fresh DbContext for each message
                await scope.ServiceProvider.GetRequiredService<DocumentProcessor>().ProcessAsync(message.DocumentId, stoppingToken);
                await queue.DeleteAsync(message, stoppingToken);                // only after success
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { break; }
            catch (Exception ex)
            {
                logger.LogError(ex, "Document {DocumentId} failed on attempt {Attempt}", message?.DocumentId, message?.Attempts);
                if (message is { Attempts: >= 5 }) await queue.MoveToDeadLetterAsync(message, stoppingToken);
                else await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);  // the message becomes visible again later
            }
        }
    }
}
```

`DocumentProcessor` should skip documents that already have a text, and a **unique index** on `DocumentId` covers two workers at the same moment.

**Ask for monitoring too:** the age of the oldest message and the number of dead letters. "Is the process running?" does not tell you whether work is getting done.

**Real-world example** — a worker that stopped after one corrupt PDF on a Friday evening. The health check stayed green, and customers found the problem on Monday.

**Official documentation**

- [C# operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/)

**Keywords:** `code review, BackgroundService, scope, graceful shutdown, poison message, idempotency`

**Follow-ups:**

-   How long may the host take to shut down, and how do you change it?
-   The OCR call takes longer than the queue's visibility timeout. What happens?
-   How would you process ten documents at once?

## read-review-incident-01 --- A broad catch hides invalid configuration

**question_id:** `read-review-incident-01`\
**topic_id:** `read-review`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A broad catch hides invalid configuration. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
catch(Exception){return Defaults; }
```

**Answer**

**What happens.** The intent is "if the optional config file doesn't exist, use defaults". But `catch (Exception)` also catches malformed JSON, access denied, a locked file and bugs in the parsing code. A typo in production config silently falls back to defaults, the service starts with the wrong settings, and nobody is told.

**Fix.** Catch only the expected condition, `FileNotFoundException` (and maybe `DirectoryNotFoundException`), or check `File.Exists` first. Let parse errors and permission errors fail loudly at startup, ideally with options validation (`ValidateOnStart`) so a bad configuration stops the deployment instead of running with defaults.

**Watch for.** `File.Exists` followed by reading is a race in theory, which is why catching the specific exception is often cleaner. Log which source the configuration came from. The regression test: three cases. A missing file returns defaults, a malformed file throws (`JsonException`), and an unreadable file throws `UnauthorizedAccessException`.

**Real-world example** — corrected fragment

```text
catch(FileNotFoundException){return Defaults;}
```

**Regression check** — Supply invalid JSON and require a visible parse failure. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Best practices for exceptions](https://learn.microsoft.com/en-us/dotnet/standard/exceptions/best-practices-for-exceptions)

**Keywords:** `Review This Pull Request, scenario, invalid, configuration`

**Follow-ups:**

- What changes if the default file itself is missing?
- What would a caller relying on the previous behavior need to change?
