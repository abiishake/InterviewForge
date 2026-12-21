# TOPIC --- What's New in .NET 11
**topic_id:** `dn-whatsnew-11`
**priority:** `Strong`


## dn-whatsnew-11-001 --- What changed in the minimum hardware requirements for .NET 11?

**question_id:** `dn-whatsnew-11-001`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What changed in the minimum hardware requirements for .NET 11, and what happens on older CPUs?

**Answer**

.NET 11 raises its baseline instruction sets to reduce maintenance complexity and match what Windows 11 and supported Windows 10 CPUs already guarantee. On x86/x64 the JIT/AOT minimum moves from x86-64-v1 to **x86-64-v2** (adding CX16, POPCNT, SSE3, SSSE3, SSE4.1, SSE4.2), and the ReadyToRun target becomes **x86-64-v3** on Windows and Linux (AVX, AVX2, BMI1/2, F16C, FMA, LZCNT, MOVBE); Apple's R2R target is unchanged.

On Arm64, Windows now requires LSE, Linux and Apple keep their minimum, and R2R targets armv8.2-a + RCPC (Linux, Windows) or LSE. On hardware below the baseline, .NET 11 fails to start with "The current CPU is missing one or more of the baseline instruction sets", and R2R code on hardware below the R2R target can add start-up JIT overhead.

**Real-world example** detect the hardware tier at run time and fall back safely.

```csharp
Console.WriteLine($"{RuntimeInformation.ProcessArchitecture} AVX2={Avx2.IsSupported} Popcnt={Popcnt.IsSupported}");
// A net11.0 app on a CPU below x86-64-v2 fails at start-up: "The current CPU is missing one or more of the baseline instruction sets"
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `x86-64-v2, x86-64-v3, ReadyToRun, Arm64 LSE, baseline instruction sets, .NET 11`

**Follow-ups:**

-   Why does a higher R2R target improve steady-state speed?
-   What does `x86-64-v3` guarantee that v2 does not?

## dn-whatsnew-11-002 --- What is Runtime Async in .NET 11 and how does it differ from compiler-generated async state machines?

**question_id:** `dn-whatsnew-11-002`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

What is Runtime Async in .NET 11 and how does it differ from compiler-generated async state machines?

**Answer**

Runtime-native async (Runtime Async V2) moves suspension and resumption from compiler-generated state-machine classes to the runtime itself. Enable it with `<Features>runtime-async=on</Features>`; a `net11.0` project no longer needs `EnablePreviewFeatures`, and the runtime libraries themselves are compiled with it.

Benefits: **cleaner live stack traces** (13 frames with state-machine infrastructure drop to 5 real frames in the docs' example, which helps profilers, `new StackTrace()` and debugger call stacks), better debugging (breakpoints bind inside, stepping across `await` skips infrastructure), lower overhead (continuation reuse, fewer saved locals) and support for NativeAOT and ReadyToRun.

Exception stack traces already looked the same before. The old `DOTNET_RuntimeAsync` variables were removed; opt out per project with `<UseRuntimeAsync>false</UseRuntimeAsync>`.

**Real-world example** opt in to runtime async; the source stays ordinary `async`/`await`.

```csharp
// .csproj: <Features>runtime-async=on</Features>   (opt out: <UseRuntimeAsync>false</UseRuntimeAsync>)
static async Task<int> LoadAsync(HttpClient http, string url)
{
    var body = await http.GetStringAsync(url);   // suspension is handled by the runtime, not a generated state-machine class
    return body.Length;
}
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `Runtime Async, async state machine, await, stack traces, runtime-async=on, NativeAOT`

**Follow-ups:**

-   Why might an app with only library dependencies migrate easily?
-   What is covariant `Task<T>` override support in the same release?

## dn-whatsnew-11-003 --- How does .NET 11 reduce the cost of await with ExecutionContext?

**question_id:** `dn-whatsnew-11-003`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

How does .NET 11 reduce the cost of await with ExecutionContext?

**Answer**

`ExecutionContext` carries ambient state such as `AsyncLocal<T>` values across `await` points. Previously every continuation captured a snapshot and restored it, even when no ambient state existed.

In .NET 11 the runtime detects when a continuation has nothing to restore and skips the capture/restore cycle entirely; `Task`, `Task<T>`, `ValueTask`, `ValueTask<T>` and the runtime-async path all benefit.

Code that uses `AsyncLocal<T>` heavily still pays, and `ConfigureAwait(false)` remains about synchronisation context, not `ExecutionContext`.

**Real-world example** ambient state flows through `await`; no state means no capture cost.

```csharp
static readonly AsyncLocal<string?> Tenant = new();
Tenant.Value = "acme";
await Task.Delay(10);
Console.WriteLine(Tenant.Value);               // still "acme": ExecutionContext flowed across the await

await Task.Delay(10).ConfigureAwait(false);    // controls SynchronizationContext, not ExecutionContext
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `ExecutionContext, AsyncLocal, await, continuation, ConfigureAwait, async performance`

**Follow-ups:**

-   What does `ConfigureAwait(false)` actually skip?
-   Why is `AsyncLocal<T>` a hidden cost in hot async paths?

## dn-whatsnew-11-004 --- Which JIT optimizations arrive in .NET 11 and what do they enable?

**question_id:** `dn-whatsnew-11-004`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

Which JIT optimizations arrive in .NET 11 and what do they enable?

**Answer**

Highlights: **bounds-check elimination** for `i + cns < len` patterns, index-from-end (`values[^1]`) and after an `!span.IsEmpty` guard; **constant folding of `SequenceEqual`/`string.Equals`** when both operands are compile-time constants (after inlining, `role == "Admin"` with a literal folds to true/false); **devirtualization** of generic virtual methods, default interface methods on generic interfaces and `Activator.CreateInstance<T>()` results (exact type), which then allows inlining and constant folding; redundant branch/test elimination and switch-expression folding.

Also Arm SVE2 intrinsics, hardware FP16 for `Half`, AVX-VNNI-512, a single-`MUL` `Math.BigMul`, and specialised `Comparer<T>.Default`/`EqualityComparer<T>.Default` in ReadyToRun images (up to about 20x for collections that use the default comparer).

Optimizations compound after inlining.

**Real-world example** patterns the JIT can now optimise after inlining.

```csharp
static bool IsAdmin(string role) => role == "Admin";            // folds to true/false when inlined with a literal
static int Last(int[] values) => values[^1];                    // bounds check removed where the length is known
static int First(ReadOnlySpan<int> s) => !s.IsEmpty ? s[0] : 0; // guard lets the JIT drop the check
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `JIT, bounds check elimination, devirtualization, constant folding, inlining, ReadyToRun, comparers`

**Follow-ups:**

-   Why does inlining unlock the other optimizations?
-   What is guarded devirtualization?

## dn-whatsnew-11-005 --- What do the new in-process crash report and NativeAOT interface dispatch changes do?

**question_id:** `dn-whatsnew-11-005`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What do the new in-process crash report and NativeAOT interface dispatch changes do?

**Answer**

In-process crash reporting captures the managed stack trace and runtime state from inside the crashing process before it terminates, rather than relying only on an out-of-process monitor that can miss state only available in-process.

It began on mobile and now works on Linux and macOS; enable with `DOTNET_EnableCrashReport=1` (or `DOTNET_EnableCrashReportOnly=1`) when `DOTNET_DbgEnableMiniDump` isn't enabled, and existing `createdump` behaviour stays.

NativeAOT now routes interface calls through a shared dispatch helper that is patched to the right implementation after the call site warms up, shrinking binaries and speeding interface-heavy code; generic virtual method dispatch uses the same dispatch cells.

Cached interface dispatch gives up to 200x gains on platforms without a JIT such as iOS. The runtime can also initialise on machines with more than 1,024 logical processors.

**Real-world example** enable the in-process crash report.

```csharp
// environment: DOTNET_EnableCrashReport=1   (or DOTNET_EnableCrashReportOnly=1 when DOTNET_DbgEnableMiniDump is off)
// Interface calls on NativeAOT now go through a shared dispatch helper:
IShape shape = new Circle();
double a = shape.Area();   // call site is patched to the target after it warms up
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `crash report, createdump, NativeAOT, interface dispatch, dispatch cell, DOTNET_EnableCrashReport`

**Follow-ups:**

-   Why is an in-process crash reporter less safe than out-of-process?
-   What is the difference between virtual and interface dispatch cost?

## dn-whatsnew-11-006 --- What are C# union types and how does System.Text.Json serialize them in .NET 11?

**question_id:** `dn-whatsnew-11-006`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are C# union types and how does System.Text.Json serialize them in .NET 11?

**Answer**

C# 15 adds union types, for example `public union Reading(int, string);`, a value that holds exactly one of its case types. `System.Text.Json` writes the active case directly with no wrapper or `$type`: a string case writes `"hello"`, an int case writes `42`, and a default struct union with no case writes `null`.

On deserialization the case is selected from the JSON token kind (number, string, boolean, array, object). Two object cases share a token kind, so use `[JsonUnion(TypeClassifier = typeof(JsonUnionTypeStructuralClassifier))]`, which narrows cases by root-level property names and required properties; zero or multiple matches throw `JsonException`.

For other rules derive from `JsonTypeClassifierFactory`. F# discriminated unions are also supported (fieldless cases are strings, others objects with `$type`), through reflection only, not source generation or Native AOT.

**Real-world example** a union type and how it serialises.

```csharp
public union Reading(int, string);

string json1 = JsonSerializer.Serialize(new Reading("hello"));   // "hello"
string json2 = JsonSerializer.Serialize(new Reading(42));        // 42

[JsonUnion(TypeClassifier = typeof(JsonUnionTypeStructuralClassifier))]  // when two cases are both JSON objects
public union Shape(Circle, Square);
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)
- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `C# 15 union types, System.Text.Json, JsonUnion, type classifier, discriminated union, F#`

**Follow-ups:**

-   Why can't the default classifier choose between two record cases?
-   How does a union differ from an inheritance hierarchy?

## dn-whatsnew-11-007 --- What is JSON Lines support in System.Text.Json and how is it enabled?

**question_id:** `dn-whatsnew-11-007`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What is JSON Lines support in System.Text.Json and how is it enabled?

**Answer**

Four `JsonSerializer.SerializeAsyncEnumerable` overloads serialize an `IAsyncEnumerable<T>` to a `Stream` or `PipeWriter` (one overload with `JsonSerializerOptions`, one with `JsonTypeInfo<T>` per target).

By default the output is a single JSON array. Pass `topLevelValues: true` to write canonical JSON Lines: each value is written compactly and followed by LF (`\n`), including the last, regardless of `JsonSerializerOptions.NewLine` and ignoring `WriteIndented`, so one value occupies one line.

The serializer streams each entry rather than buffering the whole entry and supports nested asynchronous enumerables, which suits log shippers and LLM/streaming APIs.

**Real-world example** write JSON Lines from an async stream.

```csharp
await JsonSerializer.SerializeAsyncEnumerable(GetEvents(), stream, topLevelValues: true);
// {"id":1}\n{"id":2}\n  : one compact value per line, LF after each

await JsonSerializer.SerializeAsyncEnumerable(GetEvents(), stream);   // default: one JSON array
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)
- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `JSON Lines, JSONL, SerializeAsyncEnumerable, IAsyncEnumerable, topLevelValues, PipeWriter`

**Follow-ups:**

-   Why is JSONL easier to stream than a JSON array?
-   How do you read JSONL back?

## dn-whatsnew-11-008 --- How does .NET 11 let System.Text.Json infer polymorphism from closed hierarchies and open generic derived types?

**question_id:** `dn-whatsnew-11-008`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Expert`\
**question_type:** `Practical`

**Question**

How does .NET 11 let System.Text.Json infer polymorphism from closed hierarchies and open generic derived types?

**Answer**

For a C# 15 `closed` hierarchy, the serializer can infer the derived types (including generic specialisations) and assign deterministic discriminators, so you need no `[JsonDerivedType]` list.

Opt in at one hierarchy (`[JsonPolymorphic(InferClosedTypePolymorphism = true)]`, or `false` to opt out of a global setting), globally with `JsonSerializerOptions.InferClosedTypePolymorphism`, or for source generation with `JsonSourceGenerationOptionsAttribute.InferClosedTypePolymorphism`.

Nested closed hierarchies contribute their derived types; explicit `JsonDerivedType` registrations replace, not extend, the inferred list. Opting in on a type that is not closed throws `InvalidOperationException` (or a source-generation error).

Open generic registrations such as `[JsonDerivedType(typeof(Derived<>), "derived")]` on `Base<T>` resolve to exactly one closed type, supporting direct, reordered, partially concrete and nested type-argument patterns; ambiguity or constraint violations throw, and source gen reports SYSLIB1229.

**Real-world example** infer derived types from a closed hierarchy.

```csharp
[JsonPolymorphic(InferClosedTypePolymorphism = true)]
public closed class Payment;
public class Card : Payment;
public class Cash : Payment;                 // no [JsonDerivedType] list needed

var o = new JsonSerializerOptions { InferClosedTypePolymorphism = true };   // or enable globally
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)
- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `closed hierarchy, JsonPolymorphic, JsonDerivedType, open generic, InferClosedTypePolymorphism, source generation`

**Follow-ups:**

-   What happens if source-generated metadata lacks the inferred types?
-   Why are explicit registrations not merged with inference?

## dn-whatsnew-11-009 --- What new naming, ignore and contract controls does System.Text.Json add in .NET 11?

**question_id:** `dn-whatsnew-11-009`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What new naming, ignore and contract controls does System.Text.Json add in .NET 11?

**Answer**

`JsonNamingPolicy.PascalCase` is built in, and `JsonNamingPolicyAttribute` can be applied to a class, struct, interface, property or field. Precedence, highest to lowest: `[JsonPropertyName]`, member-level `[JsonNamingPolicy]`, type-level `[JsonNamingPolicy]`, `JsonSerializerOptions.PropertyNamingPolicy`, the original name. `[JsonIgnore(Condition = ...)]` now works on types: member-level wins over type-level, which wins over `DefaultIgnoreCondition`, and `Always` isn't valid at type level (reflection throws, source gen reports SYSLIB1226).

Also: built-in converters for `BFloat16` and the IEEE decimal types, open generic converters via `[JsonConverter(typeof(OptionConverter<>))]`, `IReadOnlyDictionary` extension data, `IReadOnlySet<T>` (serialized as an array, deserialized to `HashSet<T>`), generic `GetTypeInfo<T>()`/`TryGetTypeInfo<T>()`, and `Utf8JsonWriter.Reset(...)` to reuse a writer.

**Real-world example** naming and ignore rules at type and member level.

```csharp
[JsonNamingPolicy(JsonKnownNamingPolicy.SnakeCaseLower)]
[JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]    // type-level
public class Customer
{
    public string? FirstName { get; set; }                       // first_name
    [JsonPropertyName("mail")] public string? Email { get; set; }   // highest precedence
}
var o = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.PascalCase };   // lowest precedence
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)
- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `JsonNamingPolicyAttribute, PascalCase, JsonIgnore, open generic converter, IReadOnlySet, GetTypeInfo<T>, Utf8JsonWriter.Reset`

**Follow-ups:**

-   Why is `GetTypeInfo<T>()` friendlier for Native AOT code?
-   What happens to an omitted `init` property in the source-generated contract?

## dn-whatsnew-11-010 --- What do the new LINQ join methods (LeftJoin, RightJoin, FullJoin) do?

**question_id:** `dn-whatsnew-11-010`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What do the new LINQ join methods (LeftJoin, RightJoin, FullJoin) do?

**Answer**

.NET 11 completes the outer joins on `Enumerable`, `Queryable` and `AsyncEnumerable`. `LeftJoin` returns every outer element and `default` for the inner when nothing matches, `RightJoin` returns every inner element with `default` outer, and `FullJoin` returns all elements of both sides, using `default` on either side when unmatched.

They return tuples that you deconstruct (`foreach (var (product, category) in ...)`), instead of the old `GroupJoin` + `SelectMany` + `DefaultIfEmpty` pattern. There are also tuple-returning overloads of `Join` and `GroupJoin`.

Watch for null on the unmatched side, especially with nullable reference types.

**Real-world example** outer joins without `GroupJoin`/`DefaultIfEmpty`.

```csharp
foreach (var (product, category) in products.LeftJoin(categories,
    p => p.CategoryId, c => c.Id, (p, c) => (p, c)))
    Console.WriteLine($"{product.Name}: {category?.Name ?? "none"}");   // category is default when unmatched

var all = products.FullJoin(categories, p => p.CategoryId, c => c.Id, (p, c) => (p, c));
```

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)
- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `LINQ, LeftJoin, RightJoin, FullJoin, GroupJoin, DefaultIfEmpty, outer join`

**Follow-ups:**

-   How did you write a left outer join before .NET 11?
-   How does LINQ-to-EF translate (or not translate) these operators?

## dn-whatsnew-11-011 --- What are Decimal32/64/128 and why did decimal conversions change in .NET 11?

**question_id:** `dn-whatsnew-11-011`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What are Decimal32/64/128 and why did decimal conversions change in .NET 11?

**Answer**

`System.Numerics` adds `Decimal32`, `Decimal64` and `Decimal128`, IEEE 754-2019 decimal floating-point types with generic-math support, infinities and NaN, for cases that need IEEE decimal semantics instead of `System.Decimal`.

Their transcendental functions (`Asin`, `Acos`, logarithms, `Pow`, `RootN`, `SinPi`...) are more accurate, so last digits can differ from stored values. Conversions between `decimal` and binary floating-point, and from `BigInteger` to binary floating-point, now round the exact source value **once** to the nearest representable value; there's no compatibility switch.

So `(decimal)1.23` (a double literal) now preserves the exact binary double value instead of `1.23`; use `1.23m` for decimal values. Related additions: `INumberBase<TSelf>.TryParsePartial` for delimiter-aware parsing, generic `Complex<T>`, `BFloat16` in `BitConverter`.

**Real-world example** decimal conversions now round once from the exact binary value.

```csharp
decimal a = (decimal)1.23;    // now the exact double value, not 1.23
decimal b = 1.23m;            // use a decimal literal for decimal values

Decimal64 price = Decimal64.Parse("19.99", CultureInfo.InvariantCulture);   // IEEE 754-2019 decimal
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `Decimal128, IEEE 754 decimal, generic math, rounding, BigInteger, TryParsePartial, Complex<T>`

**Follow-ups:**

-   Why shouldn't you convert a double literal to decimal for money?
-   When would you use `Decimal64` instead of `decimal`?

## dn-whatsnew-11-012 --- What new Process APIs does .NET 11 add?

**question_id:** `dn-whatsnew-11-012`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What new Process APIs does .NET 11 add?

**Answer**

They replace manual `OutputDataReceived`/`ErrorDataReceived` wiring and P/Invoke. **Run and capture:** `Process.Run/RunAsync` and `Process.RunAndCaptureTextAsync("git", ["status"])` return stdout, stderr and exit status; `ReadAllText/ReadAllBytes/ReadAllLines(Async)` read child output, with `ProcessOutputLine` distinguishing stdout from stderr. **Fire-and-forget:** `Process.StartAndForget`, `ProcessStartInfo.StartDetached`, and Windows-only `KillOnParentExit`. **Handles:** `SafeProcessHandle.Start/Kill/Signal/WaitForExit(Async)`, `ProcessStartInfo.InheritedHandles` and `StandardInputHandle/OutputHandle/ErrorHandle`. **Control:** `StartSuspended` (Windows, macOS) with `SafeHandle.Resume()`, `Process.TryGetProcessById`, `Process.Signal(PosixSignal)` and `WaitForExitStatusAsync`, which returns a `ProcessExitStatus` distinguishing a normal exit from signal termination.

**Real-world example** run a process and capture its output.

```csharp
var result = await Process.RunAndCaptureTextAsync("git", ["status", "--short"]);
Console.WriteLine(result.StandardOutput);

ProcessExitStatus status = await process.WaitForExitStatusAsync();   // normal exit vs terminated by signal
process.Signal(PosixSignal.SIGTERM);
```

**Worked example.** Run a child that writes both output streams and exits unsuccessfully. Collect diagnostics independently of the exit code.

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `Process, RunAndCaptureTextAsync, SafeProcessHandle, StartSuspended, PosixSignal, ProcessExitStatus`

**Follow-ups:**

-   Why can redirecting both stdout and stderr deadlock with the old API?
-   When is `InheritedHandles` a security feature?

## dn-whatsnew-11-013 --- What compression and archive features were added in .NET 11?

**question_id:** `dn-whatsnew-11-013`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What compression and archive features were added in .NET 11?

**Answer**

**Zstandard** (`ZstandardStream`, `ZstandardEncoder`, dictionary training with `ZstandardDictionary.Train/Create`) is now in `System.IO.Compression`. **Span-based encoders/decoders** for Deflate, ZLib and GZip (`ZLibEncoder.Compress(...)`) work without a `Stream`, and the streamless coders gain `Reset()` for reuse. **ZIP:** `ZipArchive` validates CRC32 on read, so corrupted or truncated archives now throw `InvalidDataException`; `ZipArchiveEntry.Open(FileAccess)`, a `CompressionMethod` property (Stored, Deflate, Deflate64) and password-protected entries with `ZipEncryptionMethod`. `DeflateStream`/`GZipStream` now always write headers and footers even for empty payloads (valid output). **TAR:** `CreateFromDirectory` can pick `Pax`, `Ustar`, `GNU` or `V7` (it always produced Pax before) and `TarReader` reads GNU sparse format 1.0. Improved Base64 APIs (`EncodeToChars`, `DecodeFromUtf8`, ...) and the UTF validation helpers also arrive.

**Real-world example** Zstandard compression and a ZIP CRC check.

```csharp
await using var zs = new ZstandardStream(output, CompressionMode.Compress);
await input.CopyToAsync(zs);

try { using var zip = new ZipArchive(File.OpenRead(path)); zip.Entries[0].Open().CopyTo(Stream.Null); }
catch (InvalidDataException) { /* CRC32 mismatch: corrupted or truncated archive */ }
```

**Worked example.** Round-trip an archive containing an empty file and nested directories. Compare extracted bytes and paths.

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `Zstandard, GZipStream, ZipArchive, CRC32, TarFile, TarEntryFormat, Base64`

**Follow-ups:**

-   Why does CRC validation change the behaviour of existing code?
-   When would a trained Zstandard dictionary help?

## dn-whatsnew-11-014 --- What are the new in-memory Stream types in .NET 11?

**question_id:** `dn-whatsnew-11-014`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What are the new in-memory Stream types in .NET 11?

**Answer**

Four stream adapters expose in-memory data without copying into a `MemoryStream`: `ReadOnlyMemoryStream` (a `ReadOnlyMemory<byte>`), `WritableMemoryStream` (a fixed-size writable `Memory<byte>`), `ReadOnlySequenceStream` (a `ReadOnlySequence<byte>`, for example buffers from `System.IO.Pipelines`, without flattening) and `StringStream` (a string or `ReadOnlyMemory<char>` read through a chosen encoding).

Use them to pass buffers to APIs that require a `Stream`, such as `StreamContent` for an HTTP body or a config parser.

**Real-world example** hand a buffer to a `Stream`-only API without copying.

```csharp
ReadOnlyMemory<byte> payload = bytes;
using var s = new ReadOnlyMemoryStream(payload);
var content = new StreamContent(s);                       // HTTP body from memory
using var text = new StringStream("a=1", Encoding.UTF8);  // string as a Stream
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `ReadOnlyMemoryStream, ReadOnlySequenceStream, StringStream, MemoryStream, zero-copy, Pipelines`

**Follow-ups:**

-   Why does `ReadOnlySequenceStream` pair well with `PipeReader`?
-   When is a `MemoryStream` still the right choice?

## dn-whatsnew-11-015 --- What do RegexOptions.AnyNewLine and other regex changes do in .NET 11?

**question_id:** `dn-whatsnew-11-015`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What do RegexOptions.AnyNewLine and other regex changes do in .NET 11?

**Answer**

`RegexOptions.AnyNewLine` makes `^`, `$` and `.` treat all Unicode newline sequences as line terminators (`\r\n`, `\n`, `\u0085`, ` `, ` `), not just `\n`, which helps with text mixing line endings; combine with `RegexOptions.Multiline`.

The release also fixes the non-backtracking engine taking super-linear time on certain nested loops, `resumeAt` handling for a conditional inside a loop in the compiler and source generator, and the SYSLIB1045 code fixer duplicating class names across partial declarations.

**Real-world example** match across all newline styles.

```csharp
var rx = new Regex(@"^\w+$", RegexOptions.Multiline | RegexOptions.AnyNewLine);
var lines = rx.Matches("one\r\ntwo\u0085three");          // \r\n, \n and U+0085 all end a line
```

**Official documentation**

- [Regular expressions](https://learn.microsoft.com/en-us/dotnet/standard/base-types/regular-expressions)
- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `RegexOptions.AnyNewLine, Multiline, non-backtracking, GeneratedRegex, SYSLIB1045, line terminators`

**Follow-ups:**

-   What does `.` match by default?
-   How do you convert a `Regex` field to `[GeneratedRegex]`?

## dn-whatsnew-11-016 --- Which other library additions in .NET 11 are worth knowing (validation, diagnostics, networking, security)?

**question_id:** `dn-whatsnew-11-016`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

Which other library additions in .NET 11 are worth knowing (validation, diagnostics, networking, security)?

**Answer**

**Validation:** `AsyncValidationAttribute`, `IAsyncValidatableObject`, `Validator.ValidateObjectAsync`, and async options validation through `IAsyncStartupValidator`. **Diagnostics:** rule-based Activity tracing configuration in `Microsoft.Extensions.Diagnostics` (no manual `ActivityListener`) and built-in OpenTelemetry metrics for `MemoryCache`. **Networking:** HTTP request-body compression wrappers, configurable HTTP connection eviction, `DnsResolver` with typed DNS records, `SocketsHttpHandler.InitialHttp2MaxConcurrentStreams`, `QuicStream.Priority`, HTTP/2 automatic downgrade for Windows authentication, TLS handshake hardening and an experimental `TlsBufferSession`. **Security:** `X25519DiffieHellman`, unpadded AES Key Wrap, experimental ML-KEM and HPKE. **Other:** `EqualityComparer<T>.Create` from a key selector, generic `Random.NextInteger<T>`, `BitArray` span constructors, `CborReader` incremental reading, Console `FORCE_COLOR`.

**Real-world example** async validation and a key-selector comparer.

```csharp
public class UniqueEmail : AsyncValidationAttribute
{
    protected override async ValueTask<ValidationResult?> IsValidAsync(object? value, ValidationContext ctx, CancellationToken ct)
        => await Exists((string)value!) ? new ValidationResult("Taken") : ValidationResult.Success;
}
await Validator.ValidateObjectAsync(model, new ValidationContext(model), validateAllProperties: true);
var cmp = EqualityComparer<User>.Create(u => u.Id);
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `async validation, IAsyncStartupValidator, MemoryCache metrics, DnsResolver, ML-KEM, HPKE, EqualityComparer.Create`

**Follow-ups:**

-   Why did validation need an async version?
-   What is post-quantum ML-KEM used for?

## dn-whatsnew-11-017 --- What notable SDK and tooling changes ship with .NET 11?

**question_id:** `dn-whatsnew-11-017`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What notable SDK and tooling changes ship with .NET 11?

**Answer**

**CLI speed:** a NativeAOT CLI entry point serves the full command surface out of process from the AOT path, skipping managed CLI start-up, and the NativeAOT CLI and MSBuild server are enabled by default. **File-based apps:** `#:include` splits apps across files and references compiled DLLs, with Native AOT build-output reuse and `dotnet format` support. **Developer loop:** `dotnet run -e` passes environment variables, `dotnet watch` integrates with Aspire, recovers from crashes and picks MAUI devices, and `.slnf` solution filters can be edited from `dotnet sln`. **Testing:** `dotnet test` gains `--no-dependencies`, `--use-current-runtime`, `--timeout`, `--maximum-failed-tests`, JSON output for `--list-tests`, an experimental affected-test workflow, Android/iOS/macOS test templates and xUnit v3 (Microsoft.Testing.Platform) or NUnit templates. **Containers:** multi-arch builds with Podman, reproducible digests via `SOURCE_DATE_EPOCH`, and skipped duplicate layer uploads. **Other:** smaller Linux/macOS installers, OpenTelemetry replacing Application Insights for CLI telemetry, and `--min-publish-age-hours` for NuGet sources.

**Real-world example** day-to-day SDK commands.

```csharp
// dotnet run -e ASPNETCORE_ENVIRONMENT=Staging
// dotnet test --maximum-failed-tests 3 --timeout 5m --no-dependencies
// app.cs:  #:include helpers.cs     (file-based app split across files)
Console.WriteLine("hello from a file-based app");
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `dotnet CLI, file-based apps, dotnet test, Microsoft.Testing.Platform, container publishing, NativeAOT CLI, MSBuild server`

**Follow-ups:**

-   What are file-based apps and when would you use them?
-   Why is a minimum package age useful for supply-chain security?

## dn-whatsnew-11-018 --- What is new in C# 15 and where does it appear in .NET 11?

**question_id:** `dn-whatsnew-11-018`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What is new in C# 15 and where does it appear in .NET 11?

**Answer**

C# 15 is the default language version for projects that target .NET 11. The headline features are **collection expression arguments**, **union types**, **closed hierarchies**, **extension indexers**, **labeled `break` and `continue`**, and memory-safety improvements.

The runtime backs several of them: `UnionAttribute` and `IUnion` scaffolding live in `System.Runtime.CompilerServices`, `System.Text.Json` serializes unions and infers polymorphism from closed hierarchies, and the compiler/analysers (for example updated unsafe semantics) interact with source-generated accessors.

**Real-world example** C# 15 features together.

```csharp
public union Id(int, Guid);                       // union types
public closed class Shape;                        // closed hierarchy
List<int> xs = [with(capacity: 100), 1, 2, 3];    // collection expression arguments
outer: foreach (var a in rows) foreach (var b in a) { if (b < 0) continue outer; }   // labeled continue
```

**Official documentation**

- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `C# 15, union types, closed hierarchies, collection expression arguments, extension indexers, labeled break`

**Follow-ups:**

-   How do closed hierarchies help exhaustive `switch` expressions?
-   What does a labeled `continue` replace?

## dn-whatsnew-11-incident-01 --- A runtime upgrade benchmark compares different builds

**question_id:** `dn-whatsnew-11-incident-01`\
**topic_id:** `dn-whatsnew-11`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A runtime upgrade benchmark compares different builds. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
dotnet run -f net11.0
```

**Answer**

**What happens.** Someone runs the app once with `dotnet run -f net11.0` and compares it with a number from production on .NET 10. `dotnet run` defaults to the Debug configuration (no JIT optimisations from the compiler side, extra checks), one run mixes startup, JIT and tiered compilation with steady-state work, and the two measurements came from different machines and builds. The comparison measures noise, not the runtime upgrade. First evidence: build configuration, host and number of runs for each figure.

**Fix.** Compare like with like: multi-target the same project (`<TargetFrameworks>net10.0;net11.0</TargetFrameworks>`), build in Release, run on the same host, and separate warm-up from measurement. For micro-level code, use BenchmarkDotNet, which runs both runtimes with warm-up, many iterations and statistics (`--runtimes net10.0 net11.0`). For whole-application throughput, use a load test of each build against the same environment.

**Watch for.** Check that configuration (GC mode, tiered PGO, server GC) is the same for both. Report percentiles and variance, not a single number. The verification: repeat the run; results should be stable within the measured error.

**Real-world example** — corrected fragment

```text
dotnet run -c Release -f net10.0
dotnet run -c Release -f net11.0
```

**Regression check** — Alternate runtimes and compare allocation counts and latency distributions.

**Official documentation**

- [BenchmarkDotNet — comparing runtimes](https://benchmarkdotnet.org/articles/configs/toolchains.html)
- [What's new in .NET 11](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-11/overview)

**Keywords:** `What's New in .NET 11, scenario, different, builds`

**Follow-ups:**

- What changes if only cold-start time regresses?
- How would you detect configuration drift between two environments?
