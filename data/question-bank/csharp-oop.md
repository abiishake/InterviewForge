# TOPIC --- Object-Oriented Programming in C#
**topic_id:** `csharp-oop`
**priority:** `Core`

## csharp-oop-001 --- Explain the four pillars of OOP with a C# example of each.

**question_id:** `csharp-oop-001`\
**topic_id:** `csharp-oop`\
**difficulty:** `Junior / Mid`\
**question_type:** `Conceptual / Practical`

**Question**

Explain encapsulation, abstraction, inheritance and polymorphism, and show how each one appears in real C# code.

**Answer**

- **Encapsulation** keeps an object's data and the rules that protect it together. Callers change state only through members that enforce the invariants. In C# that means `private` fields or `private set`, plus methods that validate.
- **Abstraction** exposes *what* an object does and hides *how*: an `abstract` class or an `interface` defines the contract, and callers depend on it rather than on a concrete type.
- **Inheritance** lets a derived class reuse and specialise a base class (`class SavingsAccount : Account`). C# allows one base class but many interfaces.
- **Polymorphism** means one call (`method.Fee(amount)`) runs different code depending on the object's run-time type, through `virtual`/`abstract` members and `override`.

A strong answer adds the trade-off: inheritance couples the derived class to the base class's implementation, so modern C# code often prefers interfaces and composition. It also uses `sealed` on classes that are not designed for extension.

**Real-world example** — a banking model where the balance can only change through validated methods, and fees vary by payment type.

```csharp
public abstract class Account(string number)                 // abstraction: callers use Account
{
    public string Number { get; } = number;
    public decimal Balance { get; private set; }              // encapsulation: no public setter

    public void Withdraw(decimal amount)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(amount);
        if (amount > Balance + OverdraftLimit)
            throw new InvalidOperationException($"Insufficient funds in {Number}");
        Balance -= amount;
    }
    public void Deposit(decimal amount) { ArgumentOutOfRangeException.ThrowIfNegativeOrZero(amount); Balance += amount; }
    protected virtual decimal OverdraftLimit => 0m;           // extension point for derived classes
    public abstract decimal MonthlyInterest();
}

public sealed class SavingsAccount(string number, decimal rate) : Account(number)   // inheritance
{
    public override decimal MonthlyInterest() => Math.Round(Balance * rate / 12, 2);
}

public abstract class PaymentMethod { public abstract decimal Fee(decimal amount); }
public sealed class CardPayment : PaymentMethod { public override decimal Fee(decimal a) => Math.Round(a * 0.029m + 0.30m, 2); }
public sealed class BankTransfer : PaymentMethod { public override decimal Fee(decimal a) => 0.50m; }

foreach (PaymentMethod m in new PaymentMethod[] { new CardPayment(), new BankTransfer() })
    Console.WriteLine($"{m.GetType().Name}: {m.Fee(200m)}");   // polymorphism
// CardPayment: 6.10
// BankTransfer: 0.50
```

`new SavingsAccount("ACC-1", 0.02m)` with a balance of 100 throws `Insufficient funds in ACC-1` for `Withdraw(500m)`. No caller can set `Balance` directly.

**Worked example.** Withdraw through an Account reference. The base method protects the balance while the concrete account determines any overridden fee.

**Official documentation**

- [Object-oriented programming (C#)](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/tutorials/oop)
- [Polymorphism](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/polymorphism)
- [Inheritance](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/inheritance)

**Keywords:** `OOP, encapsulation, abstraction, inheritance, polymorphism, abstract class, sealed`

**Follow-ups:**

- Why is a public setter on `Balance` a broken encapsulation even if every caller "behaves"?
- When would you make `Account` an interface instead of an abstract class?
- Why mark `SavingsAccount` as `sealed`?

## csharp-oop-002 --- What is the difference between method overloading and method overriding in C#?

**question_id:** `csharp-oop-002`\
**topic_id:** `csharp-oop`\
**difficulty:** `Junior / Mid`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between overloading and overriding? Which one is decided at compile time and which at run time, and what does this code print?

```csharp
var p = new Printer();
object boxed = "text";
p.Print("text"); p.Print(boxed); p.Print(42);

public class Printer
{
    public void Print(object o) => Console.WriteLine($"object: {o}");
    public void Print(string s) => Console.WriteLine($"string: {s}");
    public void Print(long n)   => Console.WriteLine($"long: {n}");
}
```

**Answer**

**Overloading** means several methods with the same name and different parameter lists in the same type. The **compiler** picks one from the **static (declared) types** of the arguments, so it is compile-time ("static") polymorphism. **Overriding** means a derived class replaces a `virtual`/`abstract` member with `override` and the same signature. The **runtime** picks the implementation from the object's **actual type**, which is run-time ("dynamic") polymorphism.

The code prints (observed on .NET 10):

```text
string: text
object: text
long: 42
```

`boxed` holds a string, but its declared type is `object`, so the `object` overload wins: overload resolution never looks at the run-time type. `42` is an `int`, and the implicit `int` to `long` conversion is a better match than boxing to `object`, so `Print(long)` is chosen.

**Real-world example** — the same mistake causes bugs in logging or validation helpers that have an `object` overload. Passing a value through an `object` variable silently switches to the generic path. Override, by contrast, follows the real type:

```csharp
Shape s = new Circle(1);
Console.WriteLine($"{s.Name}: {s.Area():F2}");     // Circle: 3.14 — Circle.Area runs although s is typed Shape

public abstract record Shape(string Name) { public abstract double Area(); }
public sealed record Circle(double Radius) : Shape("Circle") { public override double Area() => Math.PI * Radius * Radius; }
```

Keep overloads semantically identical (same meaning, different input shapes). If behaviour must depend on the run-time type, use `virtual`/`override`, pattern matching or a visitor, not overloads.

**Worked example.** Changing the argument type can select another overload at compile time. Changing the runtime receiver can select another override of the same signature.

**Official documentation**

- [Member overloading (design guidelines)](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/member-overloading)
- [override modifier](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/override)

**Keywords:** `overloading, overriding, overload resolution, virtual, override, static vs dynamic dispatch`

**Follow-ups:**

- Can two overloads differ only by return type? Why not?
- How do optional parameters interact with overload resolution?
- What does `dynamic` change about which overload is chosen?

## csharp-oop-003 --- What is the difference between new and override, and what does this code print?

**question_id:** `csharp-oop-003`\
**topic_id:** `csharp-oop`\
**difficulty:** `Mid`\
**question_type:** `Code Reading`

**Question**

Predict the output and explain the difference between `override` and the `new` modifier (method hiding).

```csharp
Base b = new Derived();
Derived d = (Derived)b;
Console.WriteLine(b.Virtual()); Console.WriteLine(d.Virtual());
Console.WriteLine(b.Hidden());  Console.WriteLine(d.Hidden());

public class Base
{
    public virtual string Virtual() => "Base.Virtual";
    public string Hidden() => "Base.Hidden";
}
public class Derived : Base
{
    public override string Virtual() => "Derived.Virtual";
    public new string Hidden() => "Derived.Hidden";
}
```

**Answer**

Output (observed on .NET 10):

```text
Derived.Virtual
Derived.Virtual
Base.Hidden
Derived.Hidden
```

`override` replaces the base implementation in the virtual method table, so **every** call ends up in `Derived.Virtual`, whatever the variable's type. `new` does not override anything: it declares a **second, unrelated** method that happens to share the name.

Which one runs depends on the **compile-time type of the variable**: `Base` gives `Base.Hidden`, `Derived` gives `Derived.Hidden`. Without the `new` keyword the code still compiles, but the compiler warns (CS0108) that the member hides an inherited one. `new` only silences that warning; it does not change the behaviour.

**Real-world example** — a library adds `Hidden()` to a base class in a later version while your subclass already has a method of that name. Calls made through the base type (for example by a framework that only knows `Base`) now skip your code. This bug only appears in production paths that use the base type.

```csharp
void Render(Base widget) => Console.WriteLine(widget.Hidden());   // framework code
Render(new Derived());                                          // prints Base.Hidden — your method is ignored
```

Use `new` only deliberately, for example to give a more specific return type on a non-virtual member, and treat CS0108 as a design question, not a warning to silence. If polymorphic behaviour is intended, the base member must be `virtual`.

**Official documentation**

- [Knowing when to use override and new keywords](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/knowing-when-to-use-override-and-new-keywords)
- [new modifier](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/keywords/new-modifier)

**Keywords:** `method hiding, new modifier, override, virtual dispatch, CS0108, polymorphism`

**Follow-ups:**

- What does `sealed override` do, and when would you use it?
- How can you call the base implementation from an override?
- Why does a static method not take part in overriding?

## csharp-oop-004 --- When should you prefer composition over inheritance in C#?

**question_id:** `csharp-oop-004`\
**topic_id:** `csharp-oop`\
**difficulty:** `Mid / Senior`\
**question_type:** `Design / Practical`

**Question**

What does "prefer composition over inheritance" mean, when is inheritance still the right tool, and how would you add retry behaviour to a notifier without subclassing it?

**Answer**

**Inheritance** models an *is-a* relationship and reuses the base class's implementation. That couples the subclass to the base class's internals: a change in the base (a new call order, a new virtual call) can break every subclass. This is the **fragile base class** problem. It is also fixed at compile time, and C# allows only one base class. **Composition** models *has-a*: an object holds other objects behind interfaces and delegates work to them. Behaviour can be combined and swapped at run time (or through dependency injection) and tested in isolation.

Use **inheritance** when there is a true, stable *is-a* relationship and the base class was designed for extension (template methods, framework types such as `ControllerBase`, `BackgroundService`, `DbContext`).

Use **composition** for adding cross-cutting behaviour (retries, caching, logging), for combining several capabilities, and whenever you are tempted to subclass a class only to reuse code.

**Real-world example** — retries as a decorator: it wraps any `INotifier` instead of creating `RetryingEmailNotifier`, `RetryingSmsNotifier` and so on.

```csharp
public interface INotifier { Task SendAsync(string message); }

public sealed class RetryingNotifier(INotifier inner, int attempts) : INotifier
{
    public async Task SendAsync(string message)
    {
        for (var i = 1; ; i++)
        {
            try { await inner.SendAsync(message); return; }
            catch (HttpRequestException) when (i < attempts) { }   // the last failure propagates
        }
    }
}

INotifier notifier = new RetryingNotifier(new SmsNotifier(), attempts: 3);
```

With a fake notifier that fails twice, this prints `sent 'order shipped' on attempt 3` (observed on .NET 10). The same decorator works for email, SMS and push without any of them knowing about retries. In ASP.NET Core you would register it through DI, or use `Microsoft.Extensions.Resilience` for production-grade policies.

**Official documentation**

- [Designing for extensibility](https://learn.microsoft.com/en-us/dotnet/standard/design-guidelines/designing-for-extensibility)
- [Interfaces](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/types/interfaces)

**Keywords:** `composition over inheritance, decorator, fragile base class, interfaces, dependency injection`

**Follow-ups:**

- What is the fragile base class problem? Give an example.
- How would you register the decorator with the built-in DI container?
- When does deep inheritance in a domain model become a problem?

## csharp-oop-005 --- What are the access modifiers in C#, and how do they support encapsulation?

**question_id:** `csharp-oop-005`\
**topic_id:** `csharp-oop`\
**difficulty:** `Junior / Mid`\
**question_type:** `Conceptual`

**Question**

List the C# access modifiers, explain `protected internal` versus `private protected`, and say which defaults apply when you write no modifier.

**Answer**

| Modifier | Accessible from |
|---|---|
| `public` | anywhere |
| `private` | the containing type only |
| `protected` | the containing type and derived types (in any assembly) |
| `internal` | any code in the same assembly |
| `protected internal` | the same assembly **or** derived types in any assembly (a union) |
| `private protected` | derived types **in the same assembly** only (an intersection) |
| `file` (C# 11) | the declaring source file only, for top-level types |

Defaults: members of classes and structs are `private`, top-level types are `internal`, and interface members are `public`. Encapsulation means choosing the **narrowest** access that works: keep state `private`, expose behaviour through methods, keep implementation types `internal`, and use `[InternalsVisibleTo]` for test assemblies instead of making things `public`.

A `private set` (or `init`) on a property keeps it readable while controlling who can change it.

**Real-world example** — a library whose extension point is open to subclasses everywhere, while a helper is only shared inside the assembly.

```csharp
public abstract class Exporter
{
    public void Export(Stream output) { Validate(); WriteBody(output); }   // public workflow
    protected abstract void WriteBody(Stream output);                     // subclasses in any assembly
    private protected virtual void Validate() { }                         // only subclasses inside this library
    internal static int ExportsStarted;                                   // shared inside the assembly
    private readonly List<string> _warnings = [];                         // implementation detail
}
```

A consumer can subclass `Exporter` and implement `WriteBody`, but cannot see or override `Validate`. Your own library's subclasses can.

**Official documentation**

- [Access modifiers](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/access-modifiers)
- [Classes, structs, and records](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/object-oriented/)

**Keywords:** `access modifiers, encapsulation, protected internal, private protected, internal, file, InternalsVisibleTo`

**Follow-ups:**

- Why is `protected` effectively part of your public API?
- When would you use `file` accessibility?
- Does `private` stop code in the same process from reading the field? What does?

## csharp-oop-006 --- What is the difference between static and instance members, and when do you use static classes?

**question_id:** `csharp-oop-006`\
**topic_id:** `csharp-oop`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

Explain static versus instance members, static classes and static constructors. What are the risks of static state, and what do static abstract interface members add?

**Answer**

**Instance members** belong to an object and operate on its state. **Static members** belong to the type itself: one copy per type (per closed generic type), shared by all callers and all threads. A **static class** cannot be instantiated or inherited and holds only static members; it fits stateless helpers and extension methods (`Math`, `Enumerable`). A **static constructor** runs once, before the type is first used. The runtime guarantees it is thread-safe, but if it throws, the type is unusable for the life of the process (`TypeInitializationException`).

Risks of **mutable static state**: it is global, so it needs thread-safety (`Interlocked`, locks), it leaks between unit tests, and it hides dependencies. Prefer instance services registered as singletons in DI. **Static abstract interface members** (C# 11) let an interface require static operations, which enables generic math: `T.Zero` and `+` on any `INumber<T>`.

**Real-world example** — a thread-safe counter, and generic math through a static abstract interface.

```csharp
public static class Counter
{
    private static int _value;
    static Counter() => Console.WriteLine("static constructor runs once");
    public static int Next() => Interlocked.Increment(ref _value);   // thread-safe shared state
}

static T Sum<T>(IEnumerable<T> xs) where T : INumber<T>
{
    var total = T.Zero;                          // static abstract member of INumber<T>
    foreach (var x in xs) total += x;
    return total;
}

Console.WriteLine(Counter.Next()); Console.WriteLine(Counter.Next());   // static constructor runs once, 1, 2
Console.WriteLine(Sum([1, 2, 3])); Console.WriteLine(Sum([1.5, 2.5])); // 6, 4
```

Output observed on .NET 10 as commented. Note that `Counter` keeps its value for the whole process, which is exactly what makes such classes awkward in tests.

**Worked example.** Two instances can carry different balances. A static balance would make the second account see the first account’s changes.

**Official documentation**

- [Static classes and static class members](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/static-classes-and-static-class-members)
- [Static constructors](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/static-constructors)

**Keywords:** `static members, instance members, static class, static constructor, TypeInitializationException, generic math`

**Follow-ups:**

- How would you replace a static `DateTime.Now` dependency to make code testable?
- Why does `List<int>` have different static fields from `List<string>`?
- When is a singleton service in DI better than a static class?

## csharp-oop-007 --- In what order do constructors and field initializers run in a C# class hierarchy?

**question_id:** `csharp-oop-007`\
**topic_id:** `csharp-oop`\
**difficulty:** `Senior`\
**question_type:** `Code Reading`

**Question**

Predict the output, and explain why calling a virtual method from a constructor is risky.

```csharp
_ = new Child();

public class Parent
{
    private readonly string _a = Log("Parent field initializer");
    public Parent() { Log("Parent constructor"); Describe(); }
    protected virtual void Describe() => Log("Parent.Describe");
    protected static string Log(string s) { Console.WriteLine(s); return s; }
}
public class Child : Parent
{
    private readonly string _name = Log("Child field initializer");
    public Child() { Log("Child constructor"); }
    protected override void Describe() => Log($"Child.Describe sees _name = {_name}");
}
```

**Answer**

Output (observed on .NET 10):

```text
Child field initializer
Parent field initializer
Parent constructor
Child.Describe sees _name = Child field initializer
Child constructor
```

C# runs **field initializers from the most derived class to the base** and then **constructor bodies from the base down**. `Child`'s initializers run first, then the `base(...)` call passes control to `Parent`: its initializers, then its constructor body.

Only then does the `Child` constructor body run. Because a virtual call already dispatches to the most derived override, `Parent`'s constructor runs `Child.Describe` **before the `Child` constructor body has executed**.

Here it happens to see the initialized `_name`. A field assigned in the `Child` constructor body would still be `null` or `0`. This is why the CA2214 analyzer rule says not to call overridable methods in constructors. (Java initialises derived fields later, so the same code there would print `null`, a common interview contrast.)

**Real-world example** — a base view model calls `virtual LoadDefaults()` in its constructor, and the derived class reads a service it only assigns in its own constructor body, so it gets a `NullReferenceException`. Fix it by passing dependencies to the base constructor, using a factory method, or initialising lazily:

```csharp
public abstract class ViewModel(ISettings settings)
{
    protected ISettings Settings { get; } = settings;
    public void Initialize() => LoadDefaults();      // called by the factory after construction
    protected abstract void LoadDefaults();
}
```

**Official documentation**

- [Constructors](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/classes-and-structs/constructors)
- [CA2214: Do not call overridable methods in constructors](https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca2214)
- [Primary constructors](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/tutorials/primary-constructors)

**Keywords:** `constructors, field initializers, constructor chaining, base, virtual call in constructor, CA2214`

**Follow-ups:**

- How do `this(...)` and `base(...)` constructor chaining change the order?
- When do primary constructor parameters get captured, and how does that differ from a field?
- What does the `required` modifier guarantee about object initialisation?

## csharp-oop-008 --- What are explicit interface implementations and default interface methods?

**question_id:** `csharp-oop-008`\
**topic_id:** `csharp-oop`\
**difficulty:** `Mid / Senior`\
**question_type:** `Conceptual / Practical`

**Question**

A class implements two interfaces that both declare `string Export()` with different meanings. How do you implement both? And what do default interface methods (C# 8) let you do?

**Answer**

**Explicit interface implementation** writes the member as `string IExportable.Export()`. It has no access modifier, is not part of the class's public surface, and is reachable only through a variable of the interface type. That lets one class give different implementations to same-named members, and also hide members that are only meaningful through the interface (for example `IDisposable.Dispose` on a type that exposes `Close`).

**Default interface methods** let an interface provide a body for a member. Implementers inherit it and can replace it. The main use is **evolving a published interface**: adding a member with a default does not break existing implementations. A default member is only callable through the interface type, not through the class variable. Interfaces still cannot hold instance state.

**Real-world example**

```csharp
public interface IExportable { string Export(); }
public interface IPrintable  { string Export(); }

public sealed class CsvReport : IExportable, IPrintable
{
    string IExportable.Export() => "id,total\n1,10";
    string IPrintable.Export()  => "Report #1: total 10";
}

public interface ILogSink
{
    void Write(string message);
    void WriteError(string message) => Write("ERROR: " + message);   // added in v2 without breaking implementers
}
public sealed class ConsoleSink : ILogSink { public void Write(string m) => Console.WriteLine(m); }

var r = new CsvReport();
Console.WriteLine(((IPrintable)r).Export());   // Report #1: total 10
ILogSink sink = new ConsoleSink();
sink.WriteError("boom");                       // ERROR: boom
// new ConsoleSink().WriteError("boom");       // does not compile: the default is only on the interface
```

Output observed on .NET 10. In interviews, say also when **not** to use default methods: as a substitute for abstract base classes holding shared logic, or when behaviour would differ surprisingly between calls through the class and through the interface.

**Worked example.** Cast the same object to each interface and invoke its member. The interface reference selects which explicit implementation is visible.

**Official documentation**

- [Explicit interface implementation](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/interfaces/explicit-interface-implementation)
- [Safely update interfaces with default interface methods](https://learn.microsoft.com/en-us/dotnet/csharp/advanced-topics/interface-implementation/default-interface-methods-versions)

**Keywords:** `explicit interface implementation, default interface methods, interfaces, API evolution, C# 8`

**Follow-ups:**

- Why can you not call a default interface method through the class variable?
- How does explicit implementation interact with struct boxing?
- What is the difference between an abstract class and an interface now that interfaces can have bodies?
