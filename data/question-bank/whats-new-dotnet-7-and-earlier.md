# TOPIC --- What's New in .NET 7, 6, 5 and .NET Core 3.x
**topic_id:** `dn-whatsnew-legacy`
**priority:** `Strong`


## dn-whatsnew-legacy-001 --- What is on-stack replacement (OSR) and how does it relate to tiered compilation and PGO in .NET 7?

**question_id:** `dn-whatsnew-legacy-001`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

What is on-stack replacement (OSR) and how does it relate to tiered compilation and PGO in .NET 7?

**Answer**

Tiered compilation first compiles a method quickly (tier 0) and recompiles hot methods with full optimisation later. Before OSR, a long-running method that was entered once (for example a `Main` with a hot loop) stayed in unoptimised tier-0 code, because replacement happened only on the next call. **OSR** lets the runtime switch the code executed by a currently running method mid-execution, while "on stack", to a more optimised version.

This allows methods with loops to start at tier 0 and still reach optimised code. In .NET 7, **profile-guided optimisation (PGO)** works with OSR and is easier to enable (`<TieredPGO>true</TieredPGO>`); it instruments tier-0 code and can optimise additional things such as delegates.

It became the default in .NET 8 (dynamic PGO).

**Real-world example** a hot loop in `Main` benefits from OSR.

```csharp
// .csproj: <TieredPGO>true</TieredPGO>
static void Main()
{
    long sum = 0;
    for (int i = 0; i < 1_000_000_000; i++) sum += i;   // starts at tier 0, switches to optimised code mid-loop
    Console.WriteLine(sum);
}
```

**Official documentation**

- [.NET 7](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-7)

**Keywords:** `OSR, on-stack replacement, tiered compilation, TieredPGO, tier 0, hot loops`

**Follow-ups:**

-   Why does tier-0 code start fast but run slowly?
-   What does `MethodImplOptions.AggressiveOptimization` do?

## dn-whatsnew-legacy-002 --- What does RegexOptions.NonBacktracking do and what other Regex improvements shipped in .NET 7?

**question_id:** `dn-whatsnew-legacy-002`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What does RegexOptions.NonBacktracking do and what other Regex improvements shipped in .NET 7?

**Answer**

`RegexOptions.NonBacktracking` matches without backtracking and guarantees processing time linear in the input length, which defends against regular-expression denial of service (ReDoS) from catastrophic backtracking; it can't be used for right-to-left searches and has other restrictions (for example, no lookarounds or backreferences).

Also in .NET 7: **regex source generators** (`[GeneratedRegex]`) that emit an engine optimised for the pattern at compile time (viewable and debuggable, AOT friendly), with the SYSLIB1045 diagnostic that points to `Regex` usages convertible to it; faster case-insensitive matching because casing work is done once at construction instead of calling `ToLower` per character; and span-based APIs such as `Regex.EnumerateMatches`, `Regex.Count` and `Regex.IsMatch(ReadOnlySpan<char>)`.

**Real-world example** linear-time and generated regex.

```csharp
var linear = new Regex(@"^(\w+\s?)*$", RegexOptions.NonBacktracking);
[GeneratedRegex(@"\d+", RegexOptions.IgnoreCase)] static partial Regex Digits();
int n = Digits().Count("a1 b22 c333");
foreach (var m in Digits().EnumerateMatches("a1 b22".AsSpan())) Console.WriteLine(m.Index);
```

**Official documentation**

- [Regular expressions](https://learn.microsoft.com/en-us/dotnet/standard/base-types/regular-expressions)
- [.NET 7](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-7)

**Keywords:** `NonBacktracking, ReDoS, GeneratedRegex, SYSLIB1045, EnumerateMatches, linear time`

**Follow-ups:**

-   What is catastrophic backtracking and what pattern causes it?
-   How would you protect a service that accepts user-supplied regexes?

## dn-whatsnew-legacy-003 --- What is generic math and which language features enable it?

**question_id:** `dn-whatsnew-legacy-003`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What is generic math and which language features enable it?

**Answer**

Generic math (.NET 7 with C# 11) lets you write one method that works on any number-like type, instead of an overload per numeric type. It is built on **static abstract members in interfaces**, previewed in .NET 6 and released in .NET 7, plus interfaces such as `INumber<T>`, `IAdditionOperators<TSelf,TOther,TResult>`, `IParsable<T>` and `IFloatingPointIeee754<T>` that the primitives implement.

You constrain `T` to the interface and use operators directly (`static T Add<T>(T a, T b) where T : INumber<T> => a + b`). Related breaking-change items in .NET 6/7 concern static abstract members in interfaces and a changed `Equals` for NaN.

**Real-world example** one generic method for all numeric types.

```csharp
static T Sum<T>(IEnumerable<T> values) where T : INumber<T>
{
    T total = T.Zero;
    foreach (var v in values) total += v;
    return total;
}
int a = Sum([1, 2, 3]); double b = Sum([1.5, 2.5]);
```

**Official documentation**

- [.NET 7](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-7)

**Keywords:** `generic math, static abstract members, INumber, IAdditionOperators, C# 11, operators on generics`

**Follow-ups:**

-   Why couldn't operators be used on generic types before?
-   What is the difference between a static virtual and a static abstract member?

## dn-whatsnew-legacy-004 --- What System.Text.Json features arrived in .NET 7?

**question_id:** `dn-whatsnew-legacy-004`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What System.Text.Json features arrived in .NET 7?

**Answer**

**Contract customisation** (a type-info resolver and modifiers let you change how types are serialised and deserialised), **polymorphic serialisation** for user-defined hierarchies (`[JsonDerivedType]`, `[JsonPolymorphic]` with a type discriminator), and **required members** (the C# `required` keyword and `[JsonRequired]`), so deserialisation fails if a property is missing from the payload. Breaking-change notes in the same release: the options copy constructor includes the `JsonSerializerContext`, polymorphic serialisation for `object` types changed, and the source-generator fallback behaviour changed.

**Real-world example** polymorphism and required members.

```csharp
[JsonPolymorphic(TypeDiscriminatorPropertyName = "$type")]
[JsonDerivedType(typeof(Dog), "dog")] [JsonDerivedType(typeof(Cat), "cat")]
public abstract class Pet { public required string Name { get; init; } }
string json = JsonSerializer.Serialize<Pet>(new Dog { Name = "Rex" });   // {"$type":"dog","name":"Rex"}
```

**Worked example.** Round-trip a payload with absent and explicit null fields. Compare the resulting object and serialized property names.

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)
- [.NET 7](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-7)

**Keywords:** `System.Text.Json, JsonDerivedType, JsonPolymorphic, contract customization, required members, JsonRequired`

**Follow-ups:**

-   How do you serialise a base-class-typed property so derived properties appear?
-   What does the type discriminator look like in the JSON?

## dn-whatsnew-legacy-005 --- Why were Stream.ReadExactly and Stream.ReadAtLeast added in .NET 7?

**question_id:** `dn-whatsnew-legacy-005`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

Why were Stream.ReadExactly and Stream.ReadAtLeast added in .NET 7?

**Answer**

`Stream.Read` may return fewer bytes than are available, or fewer than requested, even when more data would arrive later (network and compressed streams commonly do this), so correct code must loop. `ReadExactly(buffer)` reads exactly the requested number of bytes and throws `EndOfStreamException` if the stream ends first; `ReadAtLeast(buffer, minimumBytes)` reads at least that many (possibly more, up to the buffer length).

Both remove the hand-written read loop, a classic source of truncated-data bugs. The .NET 6 breaking-change list also mentions partial and zero-byte reads in `DeflateStream`, `GZipStream` and `CryptoStream`.

**Real-world example** read an exact-size header.

```csharp
byte[] header = new byte[16];
await stream.ReadExactlyAsync(header, ct);       // throws EndOfStreamException if short
int got = await stream.ReadAtLeastAsync(buffer, minimumBytes: 4, throwOnEndOfStream: false, ct);
```

**Official documentation**

- [.NET 7](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-7)

**Keywords:** `Stream.Read, ReadExactly, ReadAtLeast, partial reads, EndOfStreamException, buffer loops`

**Follow-ups:**

-   What does a return value of zero from `Read` mean?
-   How does `PipeReader` simplify this kind of parsing?

## dn-whatsnew-legacy-006 --- What other notable .NET 7 library and SDK additions should you know?

**question_id:** `dn-whatsnew-legacy-006`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What other notable .NET 7 library and SDK additions should you know?

**Answer**

Libraries: microsecond and nanosecond support in `DateTime`, `DateTimeOffset`, `TimeOnly`, `TimeSpan`; `System.Formats.Tar`; the `System.Threading.RateLimiting` package (`RateLimiter` for protecting a resource, used by ASP.NET Core rate-limiting middleware); type converters for `DateOnly`, `TimeOnly`, `Int128`, `UInt128`, `Half`; `MemoryCache.GetCurrentStatistics()`; Unix file mode APIs (`UnixFileMode`, `File.SetUnixFileMode`); `[StringSyntax]` to say a string holds a regex or similar; JavaScript interop for WebAssembly; `Activity.CurrentChanged` and cheap `EnumerateTags/Links/Events`.

SDK: tab completion and constraints for `dotnet new`, built-in **container publishing** (`dotnet publish` produces an image), **central package management** (`Directory.Packages.props` with `ManagePackageVersionsCentrally`), and **P/Invoke source generation** with `[LibraryImport]` instead of `[DllImport]`, which removes run-time IL stubs and works with AOT. .NET 7 was an STS release supported for 18 months.

**Real-world example** rate limiting and central package management.

```csharp
using var limiter = new TokenBucketRateLimiter(new() { TokenLimit = 10, TokensPerPeriod = 5, ReplenishmentPeriod = TimeSpan.FromSeconds(1), QueueLimit = 0 });
using RateLimitLease lease = await limiter.AcquireAsync();
if (!lease.IsAcquired) return;
// Directory.Packages.props: <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally> <PackageVersion Include="Serilog" Version="4.0.0" />
[LibraryImport("libc", EntryPoint = "getpid")] static partial int GetPid();
```

**Official documentation**

- [.NET 7](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-7)

**Keywords:** `RateLimiter, System.Formats.Tar, central package management, LibraryImport, container publish, StringSyntax, STS`

**Follow-ups:**

-   Why does `LibraryImport` help Native AOT?
-   What does central package management solve in a large repo?

## dn-whatsnew-legacy-007 --- What did .NET 6 unify and what were its support terms?

**question_id:** `dn-whatsnew-legacy-007`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What did .NET 6 unify and what were its support terms?

**Answer**

.NET 6 delivered the final parts of the unification plan that began with .NET 5: one SDK, one set of base libraries and one runtime across mobile, desktop, IoT and cloud apps. It was an LTS release supported for three years (end of life in November 2024). .NET 5 had started the unification: it skipped version 4 to avoid confusion with .NET Framework 4.x and dropped "Core" from the name, and the `net5.0` target framework moniker combined and replaced `netcoreapp` and `netstandard` for new code (use `netstandard2.0` only to share code with .NET Framework).

It doesn't replace .NET Framework: Web Forms, Windows Workflow and original WCF weren't ported (CoreWCF, the WCF client libraries, gRPC and Blazor are alternatives).

**Real-world example** target frameworks after unification.

```csharp
// App or library for modern .NET:      <TargetFramework>net6.0</TargetFramework>
// Share with .NET Framework as well:   <TargetFramework>netstandard2.0</TargetFramework>
// Multiple targets:                    <TargetFrameworks>net8.0;netstandard2.0</TargetFrameworks>
Console.WriteLine(RuntimeInformation.FrameworkDescription);
```

**Official documentation**

- [.NET 6](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-6)

**Keywords:** `.NET 5, .NET 6, unification, LTS, net5.0 TFM, netstandard, CoreWCF`

**Follow-ups:**

-   When should a library still target `netstandard2.0`?
-   What replaced Web Forms in the modern .NET stack?

## dn-whatsnew-legacy-008 --- What performance and runtime features did .NET 6 introduce?

**question_id:** `dn-whatsnew-legacy-008`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What performance and runtime features did .NET 6 introduce?

**Answer**

A rewritten `FileStream` (never blocks when opened for async I/O on Windows, but it no longer synchronises the file offset with the OS, a breaking change); **dynamic PGO** working with tiered compilation (instrumenting at tier 0), off by default and enabled with `DOTNET_TieredPGO`; **Crossgen2**, the C#-written successor to Crossgen for ahead-of-time ReadyToRun compilation; macOS and Windows Arm64 support; **hot reload** (Visual Studio 2022 and `dotnet watch`); IL trimming of unused types and members (not only whole assemblies) with trim warnings enabled by default; preview security mitigations CET shadow stacks (explicit opt-in on Windows x64) and **W^X** (write xor execute; default only on Apple Silicon); and SDK **workloads** (`dotnet workload install/list/update`) that keep optional components like MAUI out of the SDK.

**Real-world example** hot reload and PGO switches.

```csharp
// dotnet watch                              (hot reload)
// DOTNET_TieredPGO=1                         (dynamic PGO, .NET 6 opt-in)
// <PublishReadyToRun>true</PublishReadyToRun> (Crossgen2) ; <PublishTrimmed>true</PublishTrimmed>
// dotnet workload install maui
await using var fs = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read, 4096, useAsync: true);
```

**Official documentation**

- [.NET 6](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-6)

**Keywords:** `dynamic PGO, Crossgen2, ReadyToRun, hot reload, trimming, W^X, CET, workloads, FileStream`

**Follow-ups:**

-   What is ReadyToRun and what does it trade for faster startup?
-   Why might W^X slow start-up slightly?

## dn-whatsnew-legacy-009 --- What C# 10 and project template changes came with .NET 6?

**question_id:** `dn-whatsnew-legacy-009`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What C# 10 and project template changes came with .NET 6?

**Answer**

C# 10 added global `using` directives, file-scoped namespaces and record structs. The C# templates were modernised to use async `Main`, top-level statements (a C# 9 feature), target-typed `new`, implicit global usings (enabled by `<ImplicitUsings>`), file-scoped namespaces and nullable reference types.

The new features apply to new projects only; existing code isn't affected on upgrade. Minimal APIs in ASP.NET Core 6 build on top-level statements, and Windows Forms templates call the source-generated `ApplicationConfiguration.Initialize()`.

**Real-world example** C# 10 style program.

```csharp
global using System.Text;                 // global using
namespace Shop;                           // file-scoped namespace
public record struct Money(decimal Amount, string Currency);
var items = new List<string>();           // implicit usings + top-level statements + target-typed new: List<string> x = new();
```

**Official documentation**

- [.NET 6](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-6)

**Keywords:** `C# 10, global using, file-scoped namespace, record struct, implicit usings, top-level statements, minimal API`

**Follow-ups:**

-   What is the downside of implicit usings in a big codebase?
-   What is the difference between a record class and a record struct?

## dn-whatsnew-legacy-010 --- Which new LINQ methods were added in .NET 6?

**question_id:** `dn-whatsnew-legacy-010`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

Which new LINQ methods were added in .NET 6?

**Answer**

`TryGetNonEnumeratedCount` (count without forcing enumeration), `Chunk(size)` (split into arrays of a given size, useful for batching), `MaxBy`/`MinBy` (return the element by key instead of the key), `DistinctBy`, `ExceptBy`, `IntersectBy`, `UnionBy` (set operations with a key selector), `ElementAt(Index)` (so `Range(1,10).ElementAt(^2)` is 9), `FirstOrDefault/LastOrDefault/SingleOrDefault` with a default value, `Max/Min` with a comparer, `Take(Range)` (so `source.Take(2..7)`), and a three-sequence `Zip`.

Most have `Queryable` counterparts; adding `Queryable` overloads was itself a source-level breaking-change note. .NET 9 later added `CountBy`, `AggregateBy` and `Index`, and .NET 10 `System.Linq.AsyncEnumerable`.

**Real-world example** the .NET 6 LINQ additions.

```csharp
foreach (var batch in ids.Chunk(100)) Process(batch);
var oldest = people.MinBy(p => p.BirthDate);
var unique = people.DistinctBy(p => p.Email);
int second = Enumerable.Range(1, 10).ElementAt(^2);   // 9
var slice = source.Take(2..7);
```

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)
- [.NET 6](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-6)

**Keywords:** `LINQ, Chunk, DistinctBy, MaxBy, TryGetNonEnumeratedCount, Take(Range), Zip`

**Follow-ups:**

-   How would you batch 10,000 records into groups of 100 with LINQ?
-   Why is `DistinctBy` clearer than `GroupBy(...).Select(g => g.First())`?

## dn-whatsnew-legacy-011 --- What new System.Text.Json features did .NET 6 add?

**question_id:** `dn-whatsnew-legacy-011`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What new System.Text.Json features did .NET 6 add?

**Answer**

A **source generator** (with `JsonSerializerContext`) that improves performance, reduces memory and enables trimming; a **writable DOM** (`JsonNode`, `JsonObject`, `JsonArray`, `JsonValue`) for cases where POCOs aren't practical; `IAsyncEnumerable<T>` serialisation and `DeserializeAsyncEnumerable`; serialisation callbacks (`IJsonOnSerializing`, `IJsonOnDeserialized`, etc.); `[JsonPropertyOrder]`; `Utf8JsonWriter.WriteRawValue`; synchronous stream overloads of `Serialize`/`Deserialize`; and `ReferenceHandler.IgnoreCycles` to ignore a reference loop instead of throwing. .NET 5 had added `ReferenceHandler.Preserve`, `HttpClient` extensions (`GetFromJsonAsync`), quoted numbers, records and immutable types, fields, conditional ignore, non-string dictionary keys, null-handling converters and `JsonSerializerOptions.Web` defaults.

**Real-world example** writable DOM and async enumerable.

```csharp
JsonNode root = JsonNode.Parse("""{"user":{"name":"Ann"}}""")!;
root["user"]!["name"] = "Bob";
await foreach (var o in JsonSerializer.DeserializeAsyncEnumerable<Order>(stream)) Handle(o);
var opts = new JsonSerializerOptions { ReferenceHandler = ReferenceHandler.IgnoreCycles };
```

**Worked example.** Use one supported payload and one malformed payload. Check the failure path as well as the successful conversion.

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)
- [.NET 6](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-6)

**Keywords:** `System.Text.Json, source generator, JsonNode, IAsyncEnumerable, IgnoreCycles, JsonPropertyOrder, ReferenceHandler`

**Follow-ups:**

-   When do you prefer `JsonNode` over a POCO?
-   Why is reflection-based serialisation a problem for trimming?

## dn-whatsnew-legacy-012 --- What are the new date/time, collection and logging types in .NET 6?

**question_id:** `dn-whatsnew-legacy-012`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What are the new date/time, collection and logging types in .NET 6?

**Answer**

`DateOnly` and `TimeOnly` represent just a date (birthdays, anniversaries) or a time of day (alarms, business hours). Time zone lookup works with either IANA or Windows IDs on any OS, and `TimeZoneInfo.TryConvertIanaIdToWindowsId`/`TryConvertWindowsIdToIanaId` convert explicitly. `PriorityQueue<TElement,TPriority>` is a min-heap that dequeues the lowest priority value first. `Microsoft.Extensions.Logging` gained a compile-time **logging source generator** triggered by `[LoggerMessage]` on a partial method, which is faster than `ILogger.LogInformation` with a message template; dependency injection got `CreateAsyncScope` for scopes holding `IAsyncDisposable` services (use `await using`). .NET 6 also added `System.Diagnostics.Metrics` with `Counter<T>`, `Histogram<T>`, `ObservableCounter<T>`, `ObservableGauge<T>`, implementing the OpenTelemetry metrics API.

**Real-world example** date types, queue and generated logging.

```csharp
DateOnly due = new(2025, 3, 31); TimeOnly open = new(9, 0);
TimeZoneInfo.TryConvertIanaIdToWindowsId("Europe/London", out string? windowsId);
var pq = new PriorityQueue<string, int>(); pq.Enqueue("low", 5); pq.Enqueue("high", 1);   // "high" first
[LoggerMessage(Level = LogLevel.Warning, Message = "Retry {Attempt}")] static partial void Retry(ILogger l, int attempt);
await using var scope = provider.CreateAsyncScope();
```

**Worked example.** Include a leap-day input and an empty collection when comparing the newer helpers with the previous implementation.

**Official documentation**

- [.NET 6](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-6)

**Keywords:** `DateOnly, TimeOnly, PriorityQueue, LoggerMessage, CreateAsyncScope, IANA time zone, Metrics`

**Follow-ups:**

-   Why does `LoggerMessage` avoid allocations?
-   How would you use `PriorityQueue` for a scheduler?

## dn-whatsnew-legacy-013 --- What did .NET 5 add to the language, runtime and tooling?

**question_id:** `dn-whatsnew-legacy-013`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What did .NET 5 add to the language, runtime and tooling?

**Answer**

C# 9: **records** (reference types with value equality and non-destructive mutation using `with`), relational and logical patterns (`and`, `or`, `not`), top-level statements and function pointers; plus **source generators** that run during compilation to add files.

Runtime and tooling: single-file apps, trimming, Windows Arm64 and Arm64 intrinsics, dump-debugging tooling, runtime libraries about 80% annotated for nullable reference types, and performance work in the GC, `System.Text.Json`, `Regex`, async `ValueTask` pooling and container sizes.

Breaking changes included the obsolescence of `BinaryFormatter` serialisation methods, code access security and remoting APIs, `Thread.Abort`, the default `ActivityIdFormat` becoming W3C, and `Environment.OSVersion` returning the correct version.

**Real-world example** C# 9 records and patterns.

```csharp
public record Person(string Name, int Age);
var older = person with { Age = person.Age + 1 };
string band = age switch { < 13 => "child", >= 13 and < 20 => "teen", _ => "adult" };
if (obj is not null and not "") { }
```

**Official documentation**

- [.NET 5](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-5)

**Keywords:** `.NET 5, C# 9, records, source generators, pattern matching, single-file, nullable annotations, W3C ActivityIdFormat`

**Follow-ups:**

-   What does a record's compiler-generated `Equals` compare?
-   What problem does `Thread.Abort` being obsolete push you towards?

## dn-whatsnew-legacy-014 --- What did .NET Core 3.0 add for deployment and the runtime?

**question_id:** `dn-whatsnew-legacy-014`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What did .NET Core 3.0 add for deployment and the runtime?

**Answer**

**Default executables** (an `appHost` for framework-dependent apps; on macOS it's off by default, enable with `UseAppHost`), **single-file executables** (`PublishSingleFile`, initially self-extracting), **assembly trimming** with the IL Trimmer (`PublishTrimmed`; a self-contained hello-world dropped from about 70 MB to 30 MB, but reflection-heavy code can break so test afterwards), **tiered compilation on by default** (Quick JIT for methods without loops; configure `TieredCompilation`/`TieredCompilationQuickJit`), and **ReadyToRun** images (`PublishReadyToRun`, self-contained with a RID, built on the target OS family). Also **major-version roll-forward** (`RollForward` with `LatestPatch`, `Minor`, `Major`, `LatestMinor`, `LatestMajor`, `Disable`; default `Minor`), `dotnet build` copying dependencies, **local tools** (`dotnet-tools.json` manifest), new `global.json` options (`rollForward`, `allowPrerelease`), smaller default GC heap sizes, GC large pages, Windows desktop (WPF, WinForms), COM-callable components, MSIX, and C# 8 (nullable references, async streams, ranges and indices) with .NET Standard 2.1.

**Real-world example** deployment switches from .NET Core 3.0.

```csharp
// dotnet publish -r win-x64 -p:PublishSingleFile=true -p:PublishTrimmed=true -p:PublishReadyToRun=true
// runtimeconfig.json: "rollForward": "LatestMajor"
// dotnet new tool-manifest ; dotnet tool install dotnetsay   (local tool, dotnet-tools.json)
// global.json: { "sdk": { "version": "3.0.100", "rollForward": "latestFeature", "allowPrerelease": false } }
Console.WriteLine("hello");
```

**Official documentation**

- [.NET Core 3](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-core-3-0)

**Keywords:** `appHost, PublishSingleFile, PublishTrimmed, tiered compilation, ReadyToRun, RollForward, local tools, global.json`

**Follow-ups:**

-   Which roll-forward policy would you choose for a framework-dependent production service?
-   What are the downsides of single-file self-extracting apps?

## dn-whatsnew-legacy-015 --- What was notable about .NET Core 3.1 and its breaking changes?

**question_id:** `dn-whatsnew-legacy-015`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What was notable about .NET Core 3.1 and its breaking changes?

**Answer**

.NET Core 3.1 was a small LTS release (support ended 13 December 2022). Its important changes: **SameSite cookies**: browsers changed defaults to `Lax` and added `SameSite=None` (needed for cross-site flows such as OpenID Connect and WS-Federation), but old clients (iOS 12, Safari 12, old Chrome) treat unknown values as `Strict`, so apps need `UseCookiePolicy` with `OnAppendCookie` browser-sniffing logic and `SameSiteMode.Unspecified`/`None` handling (`SameSiteMode.Unspecified` omits the attribute and became the cookie API default); legacy Windows Forms controls (`DataGrid`, `ToolBar`, `ContextMenu`, `MainMenu`, `MenuItem`) removed in favour of `DataGridView`, `ToolStrip`, `ContextMenuStrip`, `MenuStrip`, `ToolStripMenuItem`; C++/CLI support; `RunResolvePackageDependencies` returning only top-level packages in SDK 3.1.400 (opt back in with `EmitLegacyAssetsFileItems`) to speed up solution load.

**Real-world example** SameSite handling for older browsers.

```csharp
services.Configure<CookiePolicyOptions>(o =>
{
    o.MinimumSameSitePolicy = SameSiteMode.Unspecified;
    o.OnAppendCookie = c => { if (c.CookieOptions.SameSite == SameSiteMode.None && IsOldIos(c.Context)) c.CookieOptions.SameSite = SameSiteMode.Unspecified; };
});
app.UseCookiePolicy();   // before UseAuthentication
```

**Worked example.** Run the same representative request before and after migration. Attribute changes to the runtime only when dependencies stay fixed.

**Official documentation**

- [.NET Core 3](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-core-3-0)

**Keywords:** `.NET Core 3.1, SameSite, cookie policy, OpenID Connect, DataGridView, C++/CLI, LTS`

**Follow-ups:**

-   How does SameSite mitigate CSRF?
-   Why can't ASP.NET Core do the user-agent sniffing for you?

## dn-whatsnew-legacy-incident-01 --- A .NET 6 batch allocates thousands of pending tasks

**question_id:** `dn-whatsnew-legacy-incident-01`\
**topic_id:** `dn-whatsnew-legacy`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A .NET 6 batch allocates thousands of pending tasks. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
await Task.WhenAll(ids.Select(Fetch));
```

**Answer**

**What happens.** `ids.Select(Fetch)` calls `Fetch` for every ID immediately, and `Task.WhenAll` then waits for all of them. With 10,000 IDs, that starts 10,000 HTTP requests at once: thousands of pending tasks and buffers in memory, socket and connection-pool exhaustion, and the downstream service is flooded, often triggering throttling (429) and failures.

**Fix.** Bound the concurrency. `Parallel.ForEachAsync` (.NET 6+) processes the sequence with at most `MaxDegreeOfParallelism` operations in flight and passes a cancellation token to each: `await Parallel.ForEachAsync(ids, new ParallelOptions { MaxDegreeOfParallelism = 8, CancellationToken = ct }, async (id, t) => await Fetch(id, t));`. Choose the limit from what the downstream service can handle.

**Watch for.** `Parallel.ForEachAsync` doesn't return results, so collect them in a `ConcurrentBag` or write them as you go. The first exception cancels the remaining work. A `SemaphoreSlim` with `WhenAll` is the alternative when you need results in order. The regression test: a fake `Fetch` that tracks the current number in flight, and an assertion that the maximum never exceeds 8.

**Real-world example** — corrected fragment

```csharp
await Parallel.ForEachAsync(ids,new ParallelOptions{MaxDegreeOfParallelism=8,CancellationToken=ct},async (id,t)=>{await Fetch(id,t);});
```

**Regression check** — Block responses and verify at most eight active calls.

**Official documentation**

- [Parallel.ForEachAsync](https://learn.microsoft.com/en-us/dotnet/api/system.threading.tasks.parallel.foreachasync)

**Keywords:** `What's New in .NET 7, 6, 5 and .NET Core 3.x, scenario, pending, tasks`

**Follow-ups:**

- What changes if the vendor caps requests per second?
- What would a caller relying on the previous behavior need to change?
