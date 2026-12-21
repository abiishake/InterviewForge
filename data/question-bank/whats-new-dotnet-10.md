# TOPIC --- What's New in .NET 10
**topic_id:** `dn-whatsnew-10`
**priority:** `Core`


## dn-whatsnew-10-001 --- What is the support policy for .NET 10 and what are its headline areas?

**question_id:** `dn-whatsnew-10-001`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What is the support policy for .NET 10 and what are its headline areas?

**Answer**

.NET 10 is a long-term support (LTS) release, supported for three years, and succeeds .NET 9. Headlines: runtime/JIT work on inlining, devirtualization, stack allocation and loop optimisation, AVX10.2 intrinsics (disabled by default until hardware exists), NativeAOT improvements; libraries for cryptography (post-quantum ML-KEM, ML-DSA, SLH-DSA, Composite ML-DSA), globalization, numerics, JSON, collections, diagnostics, ZIP and WebSockets; SDK changes for `dotnet test` with Microsoft.Testing.Platform, native shell tab-completion, container images for console apps, `dotnet tool exec`/`dnx`, `--cli-schema` and file-based app publishing; and C# 14.

It was released on 11 November 2025, and package feeds or distro repos may lag.

**Real-world example** pin and check the runtime in a project.

```csharp
// .csproj: <TargetFramework>net10.0</TargetFramework>  (LTS, C# 14 by default)
Console.WriteLine(Environment.Version);
Console.WriteLine(RuntimeInformation.FrameworkDescription);   // .NET 10.x
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `.NET 10, LTS, C# 14, JIT, post-quantum, SDK, support policy`

**Follow-ups:**

-   What is the difference between LTS and STS support windows?
-   Which language version does a .NET 10 project use by default?

## dn-whatsnew-10-002 --- Which new C# 14 features ship with .NET 10?

**question_id:** `dn-whatsnew-10-002`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

Which new C# 14 features ship with .NET 10?

**Answer**

(1) **Field-backed properties** with the `field` contextual keyword to reach the compiler-generated backing field; (2) `nameof` on unbound generics (`nameof(List<>)`); (3) first-class implicit conversions between `Span<T>`, `ReadOnlySpan<T>` and arrays; (4) lambda parameters with `ref`, `in` or `out` modifiers without types; (5) partial instance constructors and partial events (after partial methods and properties in C# 13); (6) **extension blocks**: static extension methods plus static and instance extension properties; (7) null-conditional assignment (`obj?.Prop = value`); (8) user-defined compound assignment (`+=`) and increment/decrement operators.

Note the span conversions change overload resolution, which is listed as a behavioural breaking change.

**Real-world example** C# 14 in a few lines.

```csharp
public string Name { get => field; set => field = value?.Trim() ?? ""; }   // field-backed property
customer?.Name = "Ada";                                                    // null-conditional assignment
Type t = typeof(List<>); string n = nameof(List<>);                        // nameof on unbound generics

public static class StringExt { extension(string s) { public bool IsBlank => string.IsNullOrWhiteSpace(s); } }  // extension block
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `C# 14, field keyword, extension blocks, null-conditional assignment, Span implicit conversion, partial constructors`

**Follow-ups:**

-   What problem does the `field` keyword solve?
-   Why can first-class span conversions change which overload is called?

## dn-whatsnew-10-003 --- What is physical promotion and how did .NET 10 improve struct argument passing?

**question_id:** `dn-whatsnew-10-003`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

What is physical promotion and how did .NET 10 improve struct argument passing?

**Answer**

Physical promotion places a struct's members in registers rather than on the stack, avoiding memory accesses, which matters when a calling convention passes struct members in registers.

Before .NET 10, if several small members had to be packed into one register (for example a struct of two `int`s on x64, where registers are eight bytes), the JIT first stored the values to memory and then loaded the eight-byte chunk.

The .NET 10 JIT can place promoted members directly into a shared register (a single `mov rdi, 0x140000000A` in the docs' example), eliminating the intermediate memory traffic. Small hot structs passed by value therefore cost less.

**Real-world example** a small struct passed by value.

```csharp
readonly record struct Point(int X, int Y);          // two ints fit one 8-byte register
static int Sum(Point p) => p.X + p.Y;                // .NET 10 can load both members into one register
int total = 0; for (int i = 0; i < 1000; i++) total += Sum(new(i, i));
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `physical promotion, struct arguments, calling convention, JIT, registers, x64`

**Follow-ups:**

-   When is passing a struct by `in` better than by value?
-   What other struct optimisations does the JIT do?

## dn-whatsnew-10-004 --- What is loop inversion and why did .NET 10 change how loops are recognised?

**question_id:** `dn-whatsnew-10-004`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

What is loop inversion and why did .NET 10 change how loops are recognised?

**Answer**

Loop inversion hoists a `while` loop's condition and rewrites the body as a `do-while` guarded by an initial `if`, so the condition is tested at the bottom and the loop needs no branch back to the top just to test it.

This improves code layout and is a prerequisite shape for loop cloning, unrolling and induction-variable optimisations. .NET 10 replaces the lexical-analysis implementation with graph-based loop recognition that considers all natural loops (loops with a single entry) and ignores previously misidentified false positives, giving more precise and more frequent optimisation of `for` and `while` statements.

A related change models basic-block ordering as an asymmetric Travelling Salesman problem solved with a 3-opt heuristic to improve hot-path density and shorten branches.

**Real-world example** a `while` loop that benefits from inversion.

```csharp
int i = 0;
while (i < n) { sum += data[i]; i++; }
// inverted shape:  if (i < n) { do { sum += data[i]; i++; } while (i < n); }
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `loop inversion, do-while, natural loops, loop cloning, block layout, 3-opt, JIT`

**Follow-ups:**

-   What is loop cloning?
-   How does profile data (PGO) influence code layout?

## dn-whatsnew-10-005 --- What is "de-abstraction" in .NET 10, and how does array interface devirtualization help?

**question_id:** `dn-whatsnew-10-005`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

What is "de-abstraction" in .NET 10, and how does array interface devirtualization help?

**Answer**

De-abstraction aims to remove the run-time cost of convenient abstractions such as interfaces, enumerators, delegates and boxed values so they perform like hand-written code. A concrete case: `IEnumerable<int> temp = array; foreach (var n in temp)` previously kept its enumerator calls virtual because array interfaces are implemented differently from normal interfaces, which blocked inlining and stack allocation.

In .NET 10 the JIT can devirtualize and inline array interface methods, so enumerating an array through `IEnumerable<T>` approaches the speed of a plain `for` loop, and conditional escape analysis can stack-allocate the enumerator.

Inlining also gains: methods that become devirtualizable after earlier inlining, some methods with `try/finally`, better handling of small fixed-size array returns, precise return-type information, and profile-aware size tolerance (the JIT no longer marks unprofitable inlinees `NoInlining`).

**Real-world example** array enumerated through an interface.

```csharp
int[] array = [1, 2, 3];
IEnumerable<int> temp = array;
int sum = 0;
foreach (int n in temp) sum += n;      // .NET 10 devirtualizes and inlines, close to a plain for loop
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `de-abstraction, devirtualization, array enumeration, inlining, escape analysis, PGO`

**Follow-ups:**

-   Why does `foreach` over `IEnumerable<T>` allocate an enumerator?
-   What blocks inlining of methods with exception handling?

## dn-whatsnew-10-006 --- What does .NET 10 stack-allocate, and how does escape analysis work?

**question_id:** `dn-whatsnew-10-006`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What does .NET 10 stack-allocate, and how does escape analysis work?

**Answer**

Stack allocation reduces objects the GC must track and unlocks scalar replacement. .NET 9 stack-allocated some small objects and arrays of value types; .NET 10 adds **small fixed-size arrays of value types without GC pointers** and **small arrays of reference types** (such as `string[] words = {"Hello","World!"}`) when they cannot outlive the method.

Escape analysis decides whether an object can outlive its creator: it escapes if assigned to non-local variables or passed to a callee that isn't inlined. .NET 10 extends it to **local struct fields** (an array referenced from a non-escaping struct local no longer forces a heap allocation) and **delegates**: a non-escaping `Func` delegate object can be stack-allocated, though the closure class still allocates on the heap (future work).

**Real-world example** arrays and delegates that don't escape can live on the stack.

```csharp
static void Print()
{
    string[] words = { "Hello", "World!" };    // may be stack allocated if it doesn't escape
    foreach (var w in words) Console.WriteLine(w);
}
Func<int, int> twice = x => x * 2;             // delegate object can be stack allocated when it doesn't escape
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `stack allocation, escape analysis, struct fields, delegates, closure, GC pressure`

**Follow-ups:**

-   Why does a captured variable create a closure object?
-   What is `stackalloc` and how does it differ from this JIT optimisation?

## dn-whatsnew-10-007 --- What changed for NativeAOT and the GC on Arm64 in .NET 10?

**question_id:** `dn-whatsnew-10-007`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

What changed for NativeAOT and the GC on Arm64 in .NET 10?

**Answer**

NativeAOT's type preinitializer now supports all variants of the `conv.*` and `neg` IL opcodes, so more static initialisers (those that cast or negate) run at build time. On the GC side, a write barrier is code inserted before an object-reference store so the generational GC learns that an old object now points at a younger one without scanning the old generation.

On x64 the runtime can switch between write-barrier implementations to balance write speed and collection efficiency; .NET 10 brings that to Arm64, with a new default that tracks GC regions more precisely, at a small cost in barrier throughput.

The docs report GC pause improvements from 8% to over 20% with the new defaults.

**Real-world example** the store that triggers a write barrier.

```csharp
class Node { public Node? Next; }
var old = new Node();
GC.Collect();                    // old is now in an older generation
old.Next = new Node();           // reference store into an old object runs the write barrier
```

**Official documentation**

- [Garbage collection](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals)
- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `write barrier, generational GC, Arm64, NativeAOT, type preinitializer, GC regions, pause time`

**Follow-ups:**

-   Why does a generational GC need a card table or write barrier?
-   What does preinitialisation buy at start-up?

## dn-whatsnew-10-008 --- What JSON serialization options were added in .NET 10 for strictness and safety?

**question_id:** `dn-whatsnew-10-008`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What JSON serialization options were added in .NET 10 for strictness and safety?

**Answer**

(1) `JsonSerializerOptions.AllowDuplicateProperties = false` throws `JsonException` when a payload repeats a property (the spec doesn't define the behaviour, and last-wins can hide attacks); it works for POCOs, `JsonObject`, dictionaries and `JsonDocumentOptions`. (2) `JsonSerializerOptions.Strict` is a preset that disallows unmapped members, disallows duplicates, keeps case-sensitive binding, and enables `RespectNullableAnnotations` and `RespectRequiredConstructorParameters`; it is read-compatible with `Default`, so output written by `Default` can be read by `Strict`. (3) `ReferenceHandler` can be set in `JsonSourceGenerationOptions` (for example `JsonKnownReferenceHandler.Preserve`) so source-generated contexts handle cycles instead of throwing. (4) `JsonSerializer.Deserialize` accepts a `PipeReader`, so you no longer convert to a `Stream`.

Also, System.Text.Json now checks for property-name conflicts.

**Real-world example** strict deserialisation and duplicate handling.

```csharp
var o = new JsonSerializerOptions(JsonSerializerOptions.Strict) { AllowDuplicateProperties = false };
try { JsonSerializer.Deserialize<Dto>("""{"a":1,"a":2}""", o); }
catch (JsonException) { /* duplicate property rejected */ }
Dto? d = await JsonSerializer.DeserializeAsync<Dto>(pipeReader, o);
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `AllowDuplicateProperties, JsonSerializerOptions.Strict, ReferenceHandler, source generation, PipeReader, JsonException`

**Follow-ups:**

-   Why are duplicate JSON properties a security concern?
-   What is the effect of `RespectNullableAnnotations`?

## dn-whatsnew-10-009 --- What is numeric string ordering in .NET 10?

**question_id:** `dn-whatsnew-10-009`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What is numeric string ordering in .NET 10?

**Answer**

`CompareOptions.NumericOrdering` makes string comparison treat digit sequences as numbers instead of lexicographically, so `"2"` sorts before `"10"` and `"2"` equals `"02"`. Create a comparer with `StringComparer.Create(CultureInfo.CurrentCulture, CompareOptions.NumericOrdering)` and use it in `Order(...)`, `HashSet<string>` (so `"007"` contains check matches `"7"`) and dictionaries.

It does not apply to index-based operations: `IndexOf`, `LastIndexOf`, `StartsWith`, `EndsWith`, `IsPrefix` and `IsSuffix`. Related .NET 10 additions: `ISOWeek` overloads for `DateOnly`, span-based Unicode normalization (`TryNormalize`, `IsNormalized`, `GetNormalizedLength`), UTF-8 hex conversion in `Convert`, and a single-parameter `TimeSpan.FromMilliseconds` (so it works inside LINQ expression trees, which can't use optional parameters).

**Real-world example** numeric string ordering.

```csharp
var cmp = StringComparer.Create(CultureInfo.CurrentCulture, CompareOptions.NumericOrdering);
string[] files = ["file10", "file2", "file1"];
Array.Sort(files, cmp);               // file1, file2, file10
bool same = cmp.Equals("2", "02");    // true
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `NumericOrdering, CompareOptions, StringComparer, natural sort, ISOWeek, string normalization`

**Follow-ups:**

-   Why does "10" sort before "2" with ordinal comparison?
-   How did you implement natural sort before?

## dn-whatsnew-10-010 --- What does WebSocketStream add and which collection and ZIP APIs changed in .NET 10?

**question_id:** `dn-whatsnew-10-010`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What does WebSocketStream add and which collection and ZIP APIs changed in .NET 10?

**Answer**

`WebSocketStream.Create(webSocket, WebSocketMessageType.Text, ownsWebSocket: true)` wraps a `WebSocket` as a `Stream`, so you can use `StreamReader`, `StreamWriter`, `System.Text.Json` and pipeline code instead of hand-written buffering, framing, message reassembly and encoding for text or binary protocols (for example STOMP). `OrderedDictionary<TKey,TValue>.TryAdd`/`TryGetValue` gain overloads that return the entry index for `GetAt`/`SetAt` (already used in `JsonObject` for a 10–20% update speed-up).

ZIP gets async APIs (`ZipFile.CreateFromDirectoryAsync`, `ExtractToDirectoryAsync`, `OpenAsync`, `ZipFileExtensions.CreateEntryFromFileAsync`) and memory/performance improvements, and `GZipStream` is faster on concatenated streams.

Other: Windows process groups for signal isolation, TLS 1.3 for macOS clients via Network.framework.

**Real-world example** treat a WebSocket as a Stream.

```csharp
using Stream s = WebSocketStream.Create(webSocket, WebSocketMessageType.Text, ownsWebSocket: true);
using var reader = new StreamReader(s);
string? line = await reader.ReadLineAsync();
await ZipFile.CreateFromDirectoryAsync("src", "src.zip");
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `WebSocketStream, OrderedDictionary, ZipFile async, GZipStream, process group, TLS 1.3`

**Follow-ups:**

-   Why is a `Stream` abstraction convenient for message protocols?
-   Which problems does `ownsWebSocket` solve?

## dn-whatsnew-10-011 --- What post-quantum and cryptography features arrived in .NET 10?

**question_id:** `dn-whatsnew-10-011`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What post-quantum and cryptography features arrived in .NET 10?

**Answer**

Post-quantum cryptography expanded: `MLKem` (key encapsulation), `MLDsa` and `SlhDsa` (signatures), Windows CNG support, simplified ML-DSA APIs, HashML-DSA support and Composite ML-DSA (a classical plus post-quantum signature combined, updated to draft-08 in a later breaking change).

Others: find certificates by thumbprints other than SHA-1, `PemEncoding` that works on ASCII/UTF-8 bytes, a choice of encryption algorithm for PKCS#12/PFX export, and AES Key Wrap with Padding.

Later changes also rename `MLDsa`/`SlhDsa` `SecretKey` members, require OpenSSL 1.1.1+ on Unix, make `X500DistinguishedName` validation stricter and allow some certificate key parameters to be null.

**Real-world example** ML-KEM key encapsulation.

```csharp
if (MLKem.IsSupported)
{
    using MLKem key = MLKem.GenerateKey(MLKemAlgorithm.MLKem768);
    key.Encapsulate(out byte[] cipherText, out byte[] sharedSecret);
    byte[] same = key.Decapsulate(cipherText);
}
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `ML-KEM, ML-DSA, SLH-DSA, post-quantum, Composite ML-DSA, PKCS#12, AES Key Wrap`

**Follow-ups:**

-   Why does "harvest now, decrypt later" motivate post-quantum key exchange?
-   What is the difference between a KEM and a signature scheme?

## dn-whatsnew-10-012 --- What are the main .NET 10 SDK and tooling changes?

**question_id:** `dn-whatsnew-10-012`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What are the main .NET 10 SDK and tooling changes?

**Answer**

`dotnet test` supports Microsoft.Testing.Platform. CLI command order is standardised to noun-first forms (with aliases for the old ones) and the CLI generates native tab-completion scripts for popular shells.

Tools: platform-specific .NET tools with the `any` RuntimeIdentifier, one-shot execution with `dotnet tool exec` and the new `dnx` script, and `--cli-schema` for CLI introspection. Containers: console apps can natively create container images and a property sets the image format explicitly.

File-based apps gain publish support and Native AOT, project references and better shebang support. Other: .NET MSBuild tasks can be used with the .NET Framework MSBuild, framework-provided package references are pruned, and `dotnet new sln` now defaults to the SLNX format.

**Real-world example** new CLI features.

```csharp
// dotnet tool exec dotnet-ef --help        (one-shot, no install)   or:  dnx dotnet-ef
// dotnet test                                (Microsoft.Testing.Platform)
// dotnet new sln                             (creates .slnx)
// app.cs with "#!/usr/bin/env dotnet" shebang:  dotnet publish app.cs
Console.WriteLine("file-based app");
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `dotnet test, Microsoft.Testing.Platform, dnx, dotnet tool exec, cli-schema, file-based apps, container images, SLNX`

**Follow-ups:**

-   What does `dnx` do?
-   Why prune framework-provided package references?

## dn-whatsnew-10-013 --- Which .NET 10 breaking changes affect hosting, configuration and DI code?

**question_id:** `dn-whatsnew-10-013`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

Which .NET 10 breaking changes affect hosting, configuration and DI code?

**Answer**

(1) **`BackgroundService` now runs all of `ExecuteAsync` as a `Task`**; previously the synchronous part before the first `await` ran on the host start-up path, blocking other hosted services. (2) **Null values are preserved in configuration** (not dropped). (3) `GetKeyedService()` (singular) with `KeyedService.AnyKey` now throws `InvalidOperationException`. (4) Console logger output no longer duplicates the message, `ProviderAliasAttribute` moved to `Microsoft.Extensions.Logging.Abstractions`, and a trim annotation was removed from configuration code.

Also: the .NET runtime no longer provides default termination signal handlers, named mutexes default to user scope on Unix, and `BufferedStream.WriteByte` no longer flushes implicitly.

**Real-world example** `ExecuteAsync` now runs entirely as a Task.

```csharp
public class Worker : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        await Task.Yield();          // keep any long synchronous prelude off the start-up path
        while (!ct.IsCancellationRequested) await Task.Delay(1000, ct);
    }
}
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `breaking changes, BackgroundService, ExecuteAsync, configuration null, AnyKey, signal handlers, named mutex`

**Follow-ups:**

-   How should a long synchronous prelude in `ExecuteAsync` be written now?
-   What does a binary-incompatible change mean versus source-incompatible?

## dn-whatsnew-10-014 --- What other notable .NET 10 breaking changes should you know about?

**question_id:** `dn-whatsnew-10-014`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What other notable .NET 10 breaking changes should you know about?

**Answer**

The article classifies changes as binary incompatible, source incompatible or behavioural. Examples: default container images are now based on **Ubuntu**; C# 14 overload resolution with span parameters can pick a different overload; `System.Linq.AsyncEnumerable` is included in the core libraries (source incompatible if you referenced the `System.Linq.Async` package); consistent shift behaviour in generic math; the default trace-context propagator follows the W3C standard; `DriveInfo.DriveFormat` returns Linux filesystem types; HTTP/3 is disabled by default with `PublishTrimmed`; `Uri` length limits were removed; `dotnet restore` audits transitive packages and NuGet audit rejects insecure HTTP; `dotnet tool install --local` creates a manifest by default; `dotnet watch` logs to stderr; and `XmlSerializer` no longer ignores `Obsolete` properties.

**Real-world example** check how a breaking change affects you.

```csharp
// dotnet new console -f net10.0 ; build with <TreatWarningsAsErrors>
ReadOnlySpan<int> a = new[] { 1, 2 };   // overload resolution may now pick a ReadOnlySpan<T> overload
await foreach (var x in source.ToAsyncEnumerable()) { }   // System.Linq.AsyncEnumerable is now in the BCL
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `breaking changes, Ubuntu images, AsyncEnumerable, span overloads, W3C trace context, NuGet audit, HTTP/3 trimming`

**Follow-ups:**

-   How do you find out whether an upgrade hits a breaking change?
-   What is the effect of the `System.Linq.AsyncEnumerable` move on projects referencing `System.Linq.Async`?

## dn-whatsnew-10-incident-01 --- A left join drops empty categories during modernization

**question_id:** `dn-whatsnew-10-incident-01`\
**topic_id:** `dn-whatsnew-10`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A left join drops empty categories during modernization. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
categories.Join(items,c=>c.Id,i=>i.CategoryId,(c,i)=>c.Name)
```

**Answer**

**What happens.** `Enumerable.Join` is an *inner* join: it emits a row only when both sides match. Categories with no items produce nothing, so the modernised report silently drops empty categories that the old SQL `LEFT JOIN` report showed.

**Fix.** Use a left join. .NET 10 adds `LeftJoin` to LINQ: `categories.LeftJoin(items, c => c.Id, i => i.CategoryId, (c, i) => new { c.Name, Item = i?.Name })`. The result selector receives `null` for the right side when there's no match, so handle it. On earlier versions, the equivalent is `GroupJoin` plus `SelectMany(... .DefaultIfEmpty())`.

**Watch for.** EF Core 10 translates `LeftJoin` to SQL `LEFT JOIN`. For object graphs, a navigation property with `Include` or a projection like `c.Items.Select(...)` is often clearer than an explicit join. Decide whether a category with no items should appear once with a null item (left join) or be counted as zero (group and count). The regression test: categories A (two items) and B (none) give three rows, one of which is `B` with a null item.

**Real-world example** — corrected fragment

```text
categories.LeftJoin(items,c=>c.Id,i=>i.CategoryId,(c,i)=>new {c.Name, Item=i?.Name})
```

**Regression check** — Include one empty category and expect a null item. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [What's new in .NET 10 libraries (LINQ LeftJoin)](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/libraries)
- [EF Core 10 — LeftJoin and RightJoin](https://learn.microsoft.com/en-us/ef/core/what-is-new/ef-core-10.0/whatsnew)

**Keywords:** `What's New in .NET 10, scenario, during, modernization`

**Follow-ups:**

- What changes if a category has several matching items?
- What would a caller relying on the previous behavior need to change?
