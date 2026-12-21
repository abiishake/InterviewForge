# TOPIC --- What's New in .NET 9
**topic_id:** `dn-whatsnew-9`
**priority:** `Core`


## dn-whatsnew-9-001 --- What kind of release is .NET 9 and what were its focus areas?

**question_id:** `dn-whatsnew-9-001`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What kind of release is .NET 9 and what were its focus areas?

**Answer**

.NET 9 succeeded .NET 8 and is a standard-term support (STS) release supported for two years (unlike LTS releases, supported for three). Its focus was cloud-native apps and performance.

Key themes: a new attribute model for feature switches that helps trimming and Native AOT, DATAS-based GC adaptation, loop optimisation, inlining and Arm64 work, a new exception-handling implementation, System.Text.Json (nullable annotations, schema export, indentation options, multiple root values), LINQ `CountBy`/`AggregateBy`, `OrderedDictionary<TKey,TValue>`, `PriorityQueue.Remove`, `PersistedAssemblyBuilder`, and C# 13 with the new `Lock` type.

**Real-world example** target the release and read the runtime.

```csharp
// .csproj: <TargetFramework>net9.0</TargetFramework>   (STS, supported 2 years; C# 13)
private readonly Lock _gate = new();
lock (_gate) { counter++; }          // C# 13 System.Threading.Lock
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `.NET 9, STS, cloud-native, performance, support policy, C# 13`

**Follow-ups:**

-   When would you choose an STS release over an LTS one?
-   When does support for a release end relative to its successor?

## dn-whatsnew-9-002 --- How do FeatureSwitchDefinition and FeatureGuard help trimming and Native AOT?

**question_id:** `dn-whatsnew-9-002`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Expert`\
**question_type:** `Practical`

**Question**

How do FeatureSwitchDefinition and FeatureGuard help trimming and Native AOT?

**Answer**

.NET 9 adds two attributes so libraries can define feature switches the trimmer understands. `[FeatureSwitchDefinition("Feature.IsSupported")]` on a static property tells the trimmer to treat it as a constant: when the app sets `<RuntimeHostConfigurationOption Include="Feature.IsSupported" Value="false" Trim="true" />`, the guarded code (`if (Feature.IsSupported) Feature.Implementation();`) is removed as dead code, shrinking the app. `[FeatureGuard(typeof(RequiresDynamicCodeAttribute))]` marks a property as a guard for code annotated with `RequiresUnreferencedCode`, `RequiresAssemblyFiles` or `RequiresDynamicCode`, so a call protected by `RuntimeFeature.IsDynamicCodeSupported` no longer produces analyzer warning IL3050 and the code is removed with `PublishAot`.

This is how library features such as reflection-based serialization can be switched off.

**Real-world example** a feature switch the trimmer treats as a constant.

```csharp
public static class Feature
{
    [FeatureSwitchDefinition("Feature.IsSupported")]
    internal static bool IsSupported => AppContext.TryGetSwitch("Feature.IsSupported", out bool on) ? on : true;
    [FeatureGuard(typeof(RequiresDynamicCodeAttribute))]
    internal static bool DynamicOk => RuntimeFeature.IsDynamicCodeSupported;
}
if (Feature.IsSupported) Implementation();   // removed when trimmed with Value="false" Trim="true"
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `FeatureSwitchDefinition, FeatureGuard, trimming, Native AOT, RuntimeHostConfigurationOption, IL3050`

**Follow-ups:**

-   What is the difference between trimming and Native AOT compilation?
-   How do you turn off a framework feature switch in a project file?

## dn-whatsnew-9-003 --- What changed about DATAS and Control-flow Enforcement Technology (CET) in .NET 9?

**question_id:** `dn-whatsnew-9-003`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What changed about DATAS and Control-flow Enforcement Technology (CET) in .NET 9?

**Answer**

**DATAS** (Dynamic Adaptation To Application Sizes), introduced opt-in in .NET 8, is enabled by default for server GC in .NET 9 after significant updates; it adapts GC heap size so it's roughly proportional to the long-lived data size instead of scaling with core count. **CET** is enabled by default for apps on Windows: hardware-enforced shadow-stack protection against return-oriented programming (ROP) exploits. It adds some limitations to CET-enabled processes (for example, some in-process hooking or code-patching approaches) and a small performance regression, and there are controls to opt out. Also new: apps can configure how they search for the .NET runtime (private installs, stricter execution environments).

**Real-world example** DATAS and CET settings.

```csharp
// runtimeconfig.json: "System.GC.DynamicAdaptationMode": 1     (DATAS; 0 disables)
// CET opt-out: <CetCompat>false</CetCompat> in the project file
Console.WriteLine(GCSettings.IsServerGC);
```

**Worked example.** Printing server GC status confirms the collector mode. Measure heap size under changing load to assess adaptation.

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `DATAS, CET, shadow stack, ROP, server GC, security mitigation, runtime search`

**Follow-ups:**

-   How does a shadow stack stop return-oriented programming?
-   Why might a profiler or injector be affected by CET?

## dn-whatsnew-9-004 --- How did exception handling change in .NET 9, and how do you revert it?

**question_id:** `dn-whatsnew-9-004`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

How did exception handling change in .NET 9, and how do you revert it?

**Answer**

CoreCLR adopted the managed exception-handling model from NativeAOT, dropping reliance on Windows structured exception handling (SEH) and its emulation on Unix. It is 2–4 times faster in exception micro-benchmarks and enabled by default on all environments except 32-bit Windows x86.

To revert, set `System.Runtime.LegacyExceptionHandling` to `true` in `runtimeconfig.json` or `DOTNET_LegacyExceptionHandling=1`. It doesn't make exceptions free: throwing is still far costlier than returning an error, so use `TryParse`-style APIs for expected failures.

**Real-world example** revert to legacy exception handling.

```csharp
// runtimeconfig.json: "System.Runtime.LegacyExceptionHandling": true      or  DOTNET_LegacyExceptionHandling=1
if (!int.TryParse(input, out var n)) return;   // still cheaper than catching FormatException
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `exception handling, SEH, NativeAOT model, LegacyExceptionHandling, performance, try-catch cost`

**Follow-ups:**

-   Why are exceptions expensive even with the faster implementation?
-   How would you benchmark exception cost?

## dn-whatsnew-9-005 --- Which JIT optimizations were added in .NET 9?

**question_id:** `dn-whatsnew-9-005`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

Which JIT optimizations were added in .NET 9?

**Answer**

Loops: **induction-variable widening** (use a 64-bit counter to avoid repeated sign-extension on array index), **strength reduction** (replace costly per-iteration address calculation with an increment), **post-indexed addressing** on Arm64, and better loop counter direction.

Inlining improvements, including shared generics that need run-time lookups, and PGO for type checks and casts. **Code layout:** the block-reordering algorithm was replaced by a more global approach that keeps execution likelihood on every edge and maintains profile data through transformations, to maximise fall-through.

Also reduced address exposure, AVX10v1 support, hardware-intrinsic codegen, constant folding for floating-point and SIMD operations, experimental Arm64 SVE support, and **object stack allocation for boxes** (boxed value types that don't escape).

**Real-world example** a loop the JIT can widen and strength-reduce.

```csharp
static int Sum(int[] a)
{
    int s = 0;
    for (int i = 0; i < a.Length; i++) s += a[i];   // index widened to 64-bit, address increment strength-reduced
    return s;
}
object boxed = 42; int x = (int)boxed;               // non-escaping box can be stack allocated
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `induction variable widening, strength reduction, code layout, PGO, AVX10v1, SVE, box stack allocation`

**Follow-ups:**

-   What is strength reduction in a loop?
-   Why does boxing normally cost a heap allocation?

## dn-whatsnew-9-006 --- How do Dictionary alternate lookups avoid string allocations?

**question_id:** `dn-whatsnew-9-006`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do Dictionary alternate lookups avoid string allocations?

**Answer**

Lookup tables like `Dictionary<string,int>` and `HashSet<string>` are often used as caches, but looking up with a `ReadOnlySpan<char>` required creating a string first. With C# 13's `allows ref struct` anti-constraint and .NET 9, you call `dictionary.GetAlternateLookup<ReadOnlySpan<char>>()` to get an `AlternateLookup<TAlternate>` that supports indexer, `TryGetValue`, `Add` and so on directly with spans (the comparer must implement `IAlternateEqualityComparer`, which `StringComparer` does).

Example: counting words by slicing the input with `Regex.EnumerateSplits` and updating counts without allocating a string per word. `HashSet<T>` has the same feature.

**Real-world example** allocation-free word counting.

```csharp
var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
var lookup = counts.GetAlternateLookup<ReadOnlySpan<char>>();
ReadOnlySpan<char> word = text.AsSpan(0, 5);
lookup[word] = lookup.TryGetValue(word, out int c) ? c + 1 : 1;   // no string allocated for the probe
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `GetAlternateLookup, AlternateLookup, ReadOnlySpan<char>, allows ref struct, Dictionary, allocation-free`

**Follow-ups:**

-   Which comparer must the dictionary use for this to work?
-   How does `Regex.EnumerateSplits` avoid allocations?

## dn-whatsnew-9-007 --- What are OrderedDictionary<TKey,TValue>, PriorityQueue.Remove and ReadOnlySet<T> in .NET 9?

**question_id:** `dn-whatsnew-9-007`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What are OrderedDictionary<TKey,TValue>, PriorityQueue.Remove and ReadOnlySet<T> in .NET 9?

**Answer**

`OrderedDictionary<TKey,TValue>` is a generic dictionary that keeps insertion order and also supports index operations (`Insert`, `RemoveAt`, `GetAt`/`SetAt`) with fast key lookup; before .NET 9 only the non-generic, object-typed version existed. `PriorityQueue<TElement,TPriority>.Remove(element, out removedElement, out priority, comparer)` removes a specific element, which makes it possible to **update an item's priority** (remove then enqueue), something that was impossible before. `ReadOnlySet<T>` is a read-only wrapper over a set.

Together with span lookups they fill gaps in the BCL collections.

**Real-world example** ordered dictionary and re-prioritising a queue item.

```csharp
var d = new OrderedDictionary<string, int> { ["a"] = 1, ["b"] = 2 };
d.Insert(0, "z", 0); d.RemoveAt(1);

var pq = new PriorityQueue<string, int>();
pq.Enqueue("job", 5);
if (pq.Remove("job", out _, out _, EqualityComparer<string>.Default)) pq.Enqueue("job", 1);   // update priority
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `OrderedDictionary, PriorityQueue.Remove, ReadOnlySet, insertion order, update priority, generic collections`

**Follow-ups:**

-   What is the cost of `RemoveAt` in `OrderedDictionary`?
-   How would you implement Dijkstra's decrease-key with `PriorityQueue`?

## dn-whatsnew-9-008 --- What was added to System.Text.Json in .NET 9?

**question_id:** `dn-whatsnew-9-008`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What was added to System.Text.Json in .NET 9?

**Answer**

(1) **Indentation options:** `JsonSerializerOptions.IndentCharacter` and `IndentSize` (and the matching `JsonWriterOptions`). (2) **`JsonSerializerOptions.Web`**, a singleton with web defaults (camelCase, case-insensitive, quoted numbers allowed). (3) **`JsonSchemaExporter`** to generate JSON Schema from .NET types. (4) **`RespectNullableAnnotations`** to enforce non-nullable reference types, and **`RespectRequiredConstructorParameters`** so constructor parameters without defaults are required. (5) Ordering of `JsonObject` properties. (6) **`[JsonStringEnumMemberName]`** for custom enum member names. (7) **Reading multiple root-level JSON values** from one buffer or stream (`AllowMultipleValues`), useful for JSON Lines or concatenated streams.

**Real-world example** web defaults, schema export and nullable checks.

```csharp
var o = new JsonSerializerOptions(JsonSerializerOptions.Web) { RespectNullableAnnotations = true, IndentSize = 4, IndentCharacter = ' ', WriteIndented = true };
JsonNode schema = JsonSchemaExporter.GetJsonSchemaAsNode(o, typeof(Order));
enum Status { [JsonStringEnumMemberName("in-progress")] InProgress }
```

**Worked example.** Round-trip the same DTO through the configured serializer and verify both required properties and their accepted spellings.

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)
- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `System.Text.Json, JsonSchemaExporter, RespectNullableAnnotations, JsonSerializerOptions.Web, IndentSize, AllowMultipleValues`

**Follow-ups:**

-   Why export a JSON schema from types, for example for LLM tool definitions?
-   What did the deserializer do with a missing constructor parameter before?

## dn-whatsnew-9-009 --- What do LINQ CountBy and AggregateBy do and why are they cheaper than GroupBy?

**question_id:** `dn-whatsnew-9-009`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What do LINQ CountBy and AggregateBy do and why are they cheaper than GroupBy?

**Answer**

`CountBy(keySelector)` returns `KeyValuePair<TKey,int>` for each key's frequency, so `words.CountBy(w => w).MaxBy(p => p.Value)` finds the most frequent word. `AggregateBy(keySelector, seed, func)` is the general version, folding items into an accumulator per key, for example summing scores by id.

Both compute the result in a single pass with a dictionary of state, without materialising a `IGrouping` for every key as `GroupBy(...).Select(g => g.Count())` does, so they allocate less. .NET 9 also added `Index()` to get `(index, item)` pairs.

**Real-world example** frequency and keyed aggregation without `GroupBy`.

```csharp
var top = words.CountBy(w => w).MaxBy(p => p.Value);
var totals = scores.AggregateBy(s => s.Id, seed: 0, (acc, s) => acc + s.Score);
foreach (var (index, item) in names.Index()) Console.WriteLine($"{index}: {item}");
```

**Official documentation**

- [LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/linq/)
- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `LINQ, CountBy, AggregateBy, GroupBy, Index, allocation`

**Follow-ups:**

-   What is the difference between `Aggregate` and `AggregateBy`?
-   When is `GroupBy` still the better choice?

## dn-whatsnew-9-010 --- What changed for HttpClientFactory, Server-Sent Events and WebSockets in .NET 9?

**question_id:** `dn-whatsnew-9-010`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What changed for HttpClientFactory, Server-Sent Events and WebSockets in .NET 9?

**Answer**

`HttpClientFactory` now uses `SocketsHttpHandler` by default (previously `HttpClientHandler`, which wraps it) and sets its connection lifetime limits to match the factory's handler rotation lifetime, so DNS changes are picked up.

It also **stops logging header values by default**; opt specific headers in with `RedactLoggedHeaders`. `System.Net.ServerSentEvents` provides `SseParser.Create(stream).EnumerateAsync()` yielding `SseItem<string>`, used to consume SSE streams (for example streamed LLM output). `WebSocket` gets keep-alive ping and timeout settings, and TLS session resume now works with client certificates on Linux.

Also new: `TimeSpan.FromSeconds/FromMilliseconds/FromMicroseconds` overloads taking integers to avoid floating-point imprecision, and `Base64Url`.

**Real-world example** SSE parsing and header redaction.

```csharp
await foreach (SseItem<string> e in SseParser.Create(stream).EnumerateAsync())
    Console.WriteLine(e.Data);

builder.Services.AddHttpClient("api").RedactLoggedHeaders(["Authorization", "Cookie"]);
TimeSpan t = TimeSpan.FromSeconds(30);   // int overload, no floating-point error
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `HttpClientFactory, SocketsHttpHandler, ServerSentEvents, SseParser, WebSocket keep-alive, RedactLoggedHeaders, Base64Url`

**Follow-ups:**

-   Why is logging header values risky?
-   How does SSE differ from WebSockets?

## dn-whatsnew-9-011 --- What is PersistedAssemblyBuilder and the new TypeName parser in .NET 9?

**question_id:** `dn-whatsnew-9-011`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Expert`\
**question_type:** `Conceptual / Practical`

**Question**

What is PersistedAssemblyBuilder and the new TypeName parser in .NET 9?

**Answer**

`System.Reflection.Emit.PersistedAssemblyBuilder` finally lets you **save** an assembly generated at run time (the old `AssemblyBuilder` in .NET Core could only run, not save), including PDB support so you can emit symbol information and debug the generated code. `System.Reflection.Metadata.TypeName` is a parser for ECMA-335 type names with static `Parse`/`TryParse` over `ReadOnlySpan<char>` and properties such as `IsConstructedGenericType`, `GetGenericArguments`, `IsArray`, `IsByRef`, `IsNested`, `DeclaringType` and an `AssemblyNameInfo`.

Because it is a parser, not a loader, it is safer for untrusted type-name strings (serializers, binders), and it is available from the `System.Reflection.Metadata` NuGet package for older targets.

**Real-world example** save a generated assembly.

```csharp
var ab = new PersistedAssemblyBuilder(new AssemblyName("Gen"), typeof(object).Assembly);
var tb = ab.DefineDynamicModule("Gen").DefineType("Hello", TypeAttributes.Public);
// ...define members, tb.CreateType()
ab.Save("Gen.dll");

TypeName tn = TypeName.Parse("System.Collections.Generic.List`1[[System.Int32]]".AsSpan());
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `PersistedAssemblyBuilder, Reflection.Emit, TypeName, ECMA-335, assembly saving, PDB`

**Follow-ups:**

-   Why is resolving an arbitrary type name from input dangerous?
-   Where would you use run-time code generation instead of source generators?

## dn-whatsnew-9-012 --- What are the notable observability and diagnostics additions in .NET 9?

**question_id:** `dn-whatsnew-9-012`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What are the notable observability and diagnostics additions in .NET 9?

**Answer**

`Activity.AddLink` adds a link to another trace after the activity started, aligned with OpenTelemetry. `Metrics.Gauge<T>` is a new instrument for recording a non-additive current value (such as a temperature or room occupancy) that you set directly.

Out-of-process `Meter` listening supports wildcards, so tools like `dotnet-counters` can listen to meters by pattern. `Debug.Assert` now reports the condition text by default when no message is supplied.

The logging source generator also gained improvements.

**Real-world example** gauge and activity link.

```csharp
var meter = new Meter("MyApp");
var occupancy = meter.CreateGauge<int>("room.occupancy");
occupancy.Record(17);
activity?.AddLink(new ActivityLink(otherContext));
Debug.Assert(items.Count > 0);   // failure message now includes the condition text
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `Activity.AddLink, Gauge, Meter, OpenTelemetry, dotnet-counters, Debug.Assert`

**Follow-ups:**

-   When do you use a Gauge instead of a Counter?
-   How do traces, metrics and logs differ?

## dn-whatsnew-9-013 --- What other notable .NET 9 library and SDK changes should you know?

**question_id:** `dn-whatsnew-9-013`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What other notable .NET 9 library and SDK changes should you know?

**Answer**

**Removals:** `BinaryFormatter` is removed: the APIs still exist but always throw, regardless of project type (see the migration guide). **Cryptography:** a one-shot `CryptographicOperations.HashData`, KMAC classes, `X509CertificateLoader` for loading certificates with format-specific methods (the old `X509Certificate2` constructors guess formats, a protocol deviation and security risk), OpenSSL provider support, Windows CNG virtualisation-based-security key flags, and AES-GCM/ChaCha20Poly1305 on iOS/tvOS/Mac Catalyst. **Performance:** `SearchValues` expansion (strings), `String.Create` with `allows ref struct`, `Regex.EnumerateSplits`, span-based `Split` overloads, `File.WriteAllText/WriteAllBytes` span overloads, zlib-ng for compression, and a `BigInteger` upper limit. **Numerics/AI:** `TensorPrimitives` (many new ops), experimental `Tensor<T>`. **SDK:** workload sets, tools that can opt into running on a newer runtime, Terminal Logger on by default, MSBuild build checks, parallel test runs, and `dotnet workload history`.

**Real-world example** removed and new APIs.

```csharp
byte[] hash = CryptographicOperations.HashData(HashAlgorithmName.SHA256, data);
var cert = X509CertificateLoader.LoadPkcs12FromFile(path, password);   // replaces guessing constructors
string s = Base64Url.EncodeToString(bytes);
// BinaryFormatter.Serialize(...) now always throws PlatformNotSupportedException
```

**Worked example.** Build and publish the same project in a clean directory. Compare the SDK used for compilation with the runtime executing it.

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `BinaryFormatter removal, X509CertificateLoader, SearchValues, zlib-ng, workload sets, Terminal Logger, TensorPrimitives`

**Follow-ups:**

-   Why was `BinaryFormatter` considered unfixable?
-   What problem do workload sets solve?

## dn-whatsnew-9-014 --- What are the main C# 13 features that shipped with the .NET 9 SDK?

**question_id:** `dn-whatsnew-9-014`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What are the main C# 13 features that shipped with the .NET 9 SDK?

**Answer**

A new **`System.Threading.Lock` type** with its own `lock` statement semantics (`lock (myLock)` uses `EnterScope`), the `\e` escape sequence for the ESC character, natural-type improvements for method groups, implicit indexer access (`^`) in object initialisers, `ref` locals and unsafe contexts in iterators and async methods, `ref struct` types that implement interfaces and can be generic type arguments (`allows ref struct`), partial properties and indexers in partial types, and `params` collections (including `ReadOnlySpan<T>`).

Field-backed properties (`field`) were only a preview in C# 13 and became final in C# 14.

**Real-world example** C# 13 features.

```csharp
public partial class C { public partial string Name { get; set; } }          // partial properties
static void Log(params ReadOnlySpan<string> parts) { }                         // params collections
Console.WriteLine("\e[1mBold\e[0m");                                           // \e escape
```

**Official documentation**

- [What's new in .NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)

**Keywords:** `C# 13, System.Threading.Lock, params collections, allows ref struct, partial properties, field keyword`

**Follow-ups:**

-   How is `Lock` different from locking on an `object`?
-   Why can a `ref struct` implementing an interface not be boxed?

## dn-whatsnew-9-incident-01 --- A lock migration allows two writers inside

**question_id:** `dn-whatsnew-9-incident-01`\
**topic_id:** `dn-whatsnew-9`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A lock migration allows two writers inside. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
lock((object)gate){Write();}
```

**Answer**

**What happens.** .NET 9 added `System.Threading.Lock`, and in C# 13 `lock (gate)` on a `Lock`-typed variable uses its dedicated `EnterScope()` API. But `lock ((object)gate)` is a lock statement on an `object`, so the compiler uses `Monitor.Enter` on the object instead. Code that locks the same instance through both paths uses two different, unrelated locking mechanisms, so two writers can be inside the "locked" section at the same time.

**Fix.** Keep the precise static type `Lock` at every acquisition: `lock (gate) { Write(); }`. Don't store the gate in `object`-typed fields or pass it as `object`, because the compiler decides which mechanism to use from the *static* type. The compiler warns (CS9216) when a `Lock` is converted to `object` or a type parameter.

**Watch for.** Treat that warning as an error. Libraries that take an `object` lock parameter can't use the new type correctly. The regression test: two writers synchronised with a `Barrier` repeatedly enter the section and record the maximum number inside at once, and the assertion is that it never exceeds 1.

**Real-world example** — corrected fragment

```text
lock(gate){Write();}
```

**Regression check** — Coordinate two writers with a barrier and record maximum occupancy. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [System.Threading.Lock](https://learn.microsoft.com/en-us/dotnet/api/system.threading.lock)
- [The lock statement](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/statements/lock)

**Keywords:** `What's New in .NET 9, scenario, writers, inside`

**Follow-ups:**

- What changes if another library locks the same gate as object?
- What would a caller relying on the previous behavior need to change?
