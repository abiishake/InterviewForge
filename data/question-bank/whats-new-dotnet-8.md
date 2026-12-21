# TOPIC --- What's New in .NET 8
**topic_id:** `dn-whatsnew-8`
**priority:** `Core`


## dn-whatsnew-8-001 --- Why is .NET 8 significant and what were its main themes?

**question_id:** `dn-whatsnew-8-001`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

Why is .NET 8 significant and what were its main themes?

**Answer**

.NET 8 is a long-term support (LTS) release (Nov 2023). Main themes: performance (dynamic PGO on by default, JIT throughput, Arm64 and SIMD work, AVX-512), cloud-native improvements (GC memory-limit refresh, metrics), Native AOT expansion, `System.Text.Json` source-generator improvements, time abstraction (`TimeProvider`), performance-focused collection and string types, keyed dependency injection, hosted lifecycle services, and C# 12.

It also made the configuration-binding and options-validation source generators available for trimming and Native AOT scenarios.

**Real-world example** LTS target and keyed DI together.

```csharp
// .csproj: <TargetFramework>net8.0</TargetFramework>
builder.Services.AddKeyedSingleton<ICache, MemoryCache>("local");
var now = TimeProvider.System.GetUtcNow();
```

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `.NET 8, LTS, Native AOT, TimeProvider, keyed services, dynamic PGO, C# 12`

**Follow-ups:**

-   Which .NET versions are LTS and which STS?
-   What does Native AOT trade away for faster start-up?

## dn-whatsnew-8-002 --- How does GC.RefreshMemoryLimit help cloud-native services?

**question_id:** `dn-whatsnew-8-002`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does GC.RefreshMemoryLimit help cloud-native services?

**Answer**

Services that scale up and down want to adjust their memory limit as demand changes, but before .NET 8 the GC read the limit at start-up and wouldn't notice a change, so scaling down could still let it allocate past the new limit. `GC.RefreshMemoryLimit()` tells the GC to re-read the limit (for example after `AppContext.SetData("GCHeapHardLimit", (ulong)100 * 1_024 * 1_024)` or after the container limit changes).

Caveats: on 32-bit platforms a new hard limit cannot be established if none existed; it can return a non-zero status when scaling down too aggressively (try `GC.Collect(2, GCCollectionMode.Aggressive)` and retry); and scaling up beyond what the GC assumed at start-up succeeds but cannot use more memory than it perceives.

It throws `InvalidOperationException` for an invalid limit, such as a negative percentage or one below the committed memory.

**Real-world example** shrink the memory limit on the fly.

```csharp
AppContext.SetData("GCHeapHardLimit", (ulong)100 * 1_024 * 1_024);
try { GC.RefreshMemoryLimit(); }
catch (InvalidOperationException) { /* limit invalid or below committed memory */ }
```

**Official documentation**

- [Garbage collection](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/fundamentals)
- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `GC.RefreshMemoryLimit, GCHeapHardLimit, containers, scale down, AppContext.SetData, cloud-native`

**Follow-ups:**

-   How does the GC derive its limit inside a container?
-   What is the effect of `GCHeapHardLimitPercent`?

## dn-whatsnew-8-003 --- What JIT/runtime performance improvements shipped in .NET 8?

**question_id:** `dn-whatsnew-8-003`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What JIT/runtime performance improvements shipped in .NET 8?

**Answer**

Arm64 and SIMD improvements; JIT throughput gains; loop and general optimisations; faster `[ThreadStatic]` field access; the JIT/NativeAOT can unroll and auto-vectorise some memory operations (copies, clears); and **physical struct promotion**, which removes earlier limits (previously only structs with four or fewer fields and only primitive or simple wrapper fields were promoted). `Vector256<T>` was reimplemented as two `Vector128<T>` operations where possible, and **`Vector512<T>`** plus the `Avx512F/BW/CD/DQ/Vbmi` classes add AVX-512 support, with `Vector512.IsHardwareAccelerated` reporting availability; even code using only `Vector128/256` benefits from the extra registers and instructions, as does `Span<T>`-based BCL code.

Hardware intrinsics are annotated with `ConstExpected`, and `Lerp` was added to `IFloatingPointIeee754<TSelf>`.

**Real-world example** portable SIMD with a feature check.

```csharp
if (Vector512.IsHardwareAccelerated)
{
    var v = Vector512.Create(1f); var sum = Vector512.Sum(v * v);
}
[ThreadStatic] static int _counter;   // faster thread-static access in .NET 8
```

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `JIT, struct promotion, Vector512, AVX-512, ThreadStatic, ConstExpected, auto-vectorization, dynamic PGO`

**Follow-ups:**

-   What does `IsHardwareAccelerated` mean for portable SIMD code?
-   Why does AVX-512 usage sometimes downclock CPUs?

## dn-whatsnew-8-004 --- What is TimeProvider and how does it help testing?

**question_id:** `dn-whatsnew-8-004`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What is TimeProvider and how does it help testing?

**Answer**

`TimeProvider` (with `ITimer`) is an abstraction of time added in .NET 8. It provides local and UTC time (`GetUtcNow`, `GetLocalNow`), a high-resolution timestamp for measuring elapsed time (`GetTimestamp`, `GetElapsedTime`), a time zone (`LocalTimeZone`) and timers (`CreateTimer`), and it also drives time-based `Task` APIs such as `Task.Delay` and `Task.WaitAsync`.

In production use `TimeProvider.System`; tests inject a fake (the `FakeTimeProvider` in `Microsoft.Extensions.TimeProvider.Testing`) to advance time deterministically. You can subclass it, for example to supply a different time zone.

Older targets can use the `Microsoft.Bcl.TimeProvider` package.

**Real-world example** inject `TimeProvider`.

```csharp
public class Cache(TimeProvider time)
{
    public bool Expired(DateTimeOffset at) => time.GetUtcNow() >= at;
}
long t0 = TimeProvider.System.GetTimestamp();
TimeSpan elapsed = TimeProvider.System.GetElapsedTime(t0);
await Task.Delay(TimeSpan.FromSeconds(1), time);   // fake time advances this in tests
```

**Official documentation**

- [TimeProvider](https://learn.microsoft.com/en-us/dotnet/standard/datetime/timeprovider-overview)
- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `TimeProvider, ITimer, FakeTimeProvider, Task.Delay, GetTimestamp, deterministic tests`

**Follow-ups:**

-   Why is injecting `TimeProvider` better than a custom `IClock`?
-   How do you test a `PeriodicTimer` loop?

## dn-whatsnew-8-005 --- What are FrozenDictionary, FrozenSet, SearchValues and CompositeFormat for?

**question_id:** `dn-whatsnew-8-005`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What are FrozenDictionary, FrozenSet, SearchValues and CompositeFormat for?

**Answer**

All trade extra work at creation for faster repeated use. `FrozenDictionary<TKey,TValue>` and `FrozenSet<T>` (`System.Collections.Frozen`) cannot change after creation (`ToFrozenDictionary()`), which lets the implementation choose the best lookup strategy and make reads (`TryGetValue`) faster; ideal for data loaded once and read for the life of a service. `SearchValues<T>` precomputes the optimal search algorithm for a fixed set of values, passed to `IndexOfAny`/`ContainsAny` overloads. `CompositeFormat` parses a format string that isn't known at compile time (for example from a resource file) once, so `string.Format` doesn't reparse it each call. `XxHash3` and `XxHash128` add fast non-cryptographic hashes.

Do not use frozen collections for data that changes.

**Real-world example** build once, read many times.

```csharp
static readonly FrozenDictionary<string, bool> Flags = LoadFlags().ToFrozenDictionary();
static readonly SearchValues<char> Vowels = SearchValues.Create("aeiou");
static readonly CompositeFormat Msg = CompositeFormat.Parse("Value {0} must be between {1} and {2}");

int idx = text.AsSpan().IndexOfAny(Vowels);
string m = string.Format(CultureInfo.InvariantCulture, Msg, 5, 1, 3);
```

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `FrozenDictionary, FrozenSet, SearchValues, CompositeFormat, XxHash3, read-heavy lookups`

**Follow-ups:**

-   Why is creating a frozen collection more expensive?
-   Are `ImmutableDictionary` and `FrozenDictionary` interchangeable?

## dn-whatsnew-8-006 --- What do Random.GetItems and Random.Shuffle do?

**question_id:** `dn-whatsnew-8-006`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Junior`\
**question_type:** `Practical`

**Question**

What do Random.GetItems and Random.Shuffle do?

**Answer**

`Random.GetItems<T>(choices, length)` returns an array of `length` items chosen randomly **with replacement** from the input set (for example generating a 31-colour sequence for a "Simon" game from four buttons with `Random.Shared.GetItems(s_allButtons, 31)`). `Random.Shuffle<T>(Span<T>)` randomises the order of a span in place (for example to shuffle training data before a train/test split so the first and last items aren't always the same kind).

Both also exist on `RandomNumberGenerator` for cryptographically secure randomness, and `Random.Shared` is the thread-safe shared instance. Never use `Random` for secrets or tokens.

**Real-world example** pick with replacement and shuffle.

```csharp
Button[] round = Random.Shared.GetItems(s_allButtons, 31);
int[] data = [1, 2, 3, 4, 5];
Random.Shared.Shuffle(data);
byte[] secure = RandomNumberGenerator.GetBytes(32);    // use this for secrets
```

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `Random.GetItems, Random.Shuffle, Random.Shared, RandomNumberGenerator, with replacement`

**Follow-ups:**

-   What algorithm does a good shuffle use?
-   When must you use `RandomNumberGenerator` instead of `Random`?

## dn-whatsnew-8-007 --- How do keyed DI services work in .NET 8?

**question_id:** `dn-whatsnew-8-007`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do keyed DI services work in .NET 8?

**Answer**

.NET 8 added keyed services to `Microsoft.Extensions.DependencyInjection`: register with `AddKeyedSingleton/Scoped/Transient<TService, TImplementation>(key)`, and resolve with `[FromKeyedServices("key")]` on a constructor or minimal-API parameter, `IKeyedServiceProvider.GetKeyedService<T>(key)` or `GetRequiredKeyedService`. `[ServiceKey]` injects the key into the service itself.

The key can be any object that implements `Equals`. This replaces hand-written factories or `Dictionary<string, IService>` lookups for multiple implementations of one interface. .NET 9/10 add `KeyedService.AnyKey` fallbacks (and a .NET 10 breaking change for singular lookups with `AnyKey`).

**Real-world example** keyed registration and injection.

```csharp
services.AddKeyedScoped<IPayment, StripePayment>("stripe");
services.AddKeyedScoped<IPayment, PaypalPayment>("paypal");

app.MapPost("/pay", ([FromKeyedServices("stripe")] IPayment p) => p.ChargeAsync());
var pp = provider.GetRequiredKeyedService<IPayment>("paypal");
```

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `keyed services, FromKeyedServices, IKeyedServiceProvider, ServiceKey, AddKeyedSingleton, DI`

**Follow-ups:**

-   How is this different from registering multiple implementations and injecting `IEnumerable<T>`?
-   What happens when a requested key isn't registered?

## dn-whatsnew-8-008 --- What are IHostedLifecycleService and the new options-validation source generator?

**question_id:** `dn-whatsnew-8-008`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What are IHostedLifecycleService and the new options-validation source generator?

**Answer**

`IHostedLifecycleService` extends `IHostedService` with extra hooks that run before and after the existing points: `StartingAsync`, `StartAsync`, `StartedAsync` and `StoppingAsync`, `StopAsync`, `StoppedAsync`, so you can run initialisation before any service starts or cleanup after all have stopped.

For options, a **source generator** can emit `IValidateOptions<T>` implementations from data-annotation attributes at compile time, which avoids reflection and works with trimming and Native AOT (it substitutes AOT-friendly attributes for those that rely on reflection); `ValidateOptionsResultBuilder` helps compose results.

New validation attributes for config and cloud scenarios: `Length`, `Base64String`, `AllowedValues`, `DeniedValues`, and `RangeAttribute` exclusivity (`MinimumIsExclusive`, `MaximumIsExclusive`).

**Real-world example** lifecycle hooks and generated validation.

```csharp
public class Warmup : IHostedLifecycleService
{
    public Task StartingAsync(CancellationToken ct) => Task.CompletedTask;   // before all StartAsync
    public Task StartAsync(CancellationToken ct) => Task.CompletedTask;
    public Task StartedAsync(CancellationToken ct) => Task.CompletedTask;    // after all started
    public Task StoppingAsync(CancellationToken ct) => Task.CompletedTask;
    public Task StopAsync(CancellationToken ct) => Task.CompletedTask;
    public Task StoppedAsync(CancellationToken ct) => Task.CompletedTask;
}
[OptionsValidator] public partial class MailValidator : IValidateOptions<MailOptions>;
```

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `IHostedLifecycleService, StartingAsync, options validation, source generator, AllowedValues, ValidateOptionsResultBuilder`

**Follow-ups:**

-   Why is `ValidateOnStart` important with the options pattern?
-   What can go wrong running work in the constructor of a hosted service?

## dn-whatsnew-8-009 --- What did .NET 8 add for metrics?

**question_id:** `dn-whatsnew-8-009`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What did .NET 8 add for metrics?

**Answer**

You can attach key-value tags when creating a `Meter` (`MeterOptions { Version, Tags }` with `meterFactory.Create(options)`) and when creating instruments (`CreateCounter<int>(name, unit, description, tags)`), so aggregators can differentiate measurements.

The `IMeterFactory` interface is registered in DI (the default factory) so meters are scoped to the container, avoiding static meter state in tests. `MetricCollector<T>` records measurements together with a `TimeProvider` timestamp, which makes metric code testable.

These APIs build on `System.Diagnostics.Metrics`, which is OpenTelemetry-compatible.

**Real-world example** tagged meters.

```csharp
var options = new MeterOptions("shop") { Version = "1", Tags = new TagList { { "team", "orders" } } };
Meter meter = meterFactory.Create(options);
Counter<int> orders = meter.CreateCounter<int>("orders", "count", "Orders placed", new TagList { { "region", "eu" } });
orders.Add(1);
```

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `Meter, MeterOptions, IMeterFactory, MetricCollector, tags, OpenTelemetry`

**Follow-ups:**

-   What is the difference between a Counter, Histogram and Gauge?
-   Why avoid static `Meter` instances?

## dn-whatsnew-8-010 --- What cryptography and networking changes arrived in .NET 8?

**question_id:** `dn-whatsnew-8-010`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What cryptography and networking changes arrived in .NET 8?

**Answer**

**SHA-3:** `SHA3_256/384/512`, `HMACSHA3_*`, `HashAlgorithmName.SHA3_*` and RSA OAEP SHA-3 padding where SHA-2 exists; supported on Linux with OpenSSL 1.1.1+ and Windows 11 build 25324+, so check `SHA3_256.IsSupported`. Higher-level protocols (X.509, SignedXml, COSE) don't fully support SHA-3 at first. **HTTPS proxy:** `HttpClient` can talk to an HTTPS proxy over an encrypted channel (set `all_proxy=https://...` or use `WebProxy`), so a man-in-the-middle can't see which site you connect to. **ZIP:** stream-based `ZipFile.CreateFromDirectory(sourceDir, Stream)` and `ExtractToDirectory(Stream, destination)`. **Reflection:** function-pointer type information (`Type.IsFunctionPointer`).

**Real-world example** guard SHA-3 and use an HTTPS proxy.

```csharp
if (SHA3_256.IsSupported) { byte[] h = SHA3_256.HashData(data); }
var http = new HttpClient(new HttpClientHandler { Proxy = new WebProxy("https://proxy.example:3218") });
ZipFile.CreateFromDirectory("src", outputStream);
```

**Worked example.** Check connectivity with a supported test endpoint and distinguish a connection failure from application response handling.

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `SHA-3, IsSupported, HTTPS proxy, all_proxy, ZipFile, function pointers`

**Follow-ups:**

-   Why check `IsSupported` before using SHA-3?
-   What does an HTTPS proxy protect that an HTTP proxy doesn't?

## dn-whatsnew-8-011 --- What are the key System.Text.Json improvements in .NET 8?

**question_id:** `dn-whatsnew-8-011`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What are the key System.Text.Json improvements in .NET 8?

**Answer**

Built-in support for `Half`, `Int128`, `UInt128`, `Memory<T>`/`ReadOnlyMemory<T>` (bytes as Base64, others as arrays). **Source generator:** supports `required` and `init` members, better formatting, parity of `JsonSourceGenerationOptions` with `JsonSerializerOptions`, `JsonStringEnumConverter<TEnum>` (the non-generic converter isn't Native AOT-compatible), and chaining source generators. **Contracts:** interface hierarchies, built-in naming policies (snake_case, kebab-case), populating read-only properties, `[JsonInclude]`/`[JsonConstructor]` on non-public members, `JsonSerializer.IsReflectionEnabledByDefault` to disable the reflection fallback, new `JsonNode` methods, streaming deserialization to `IAsyncEnumerable<T>`, `WithAddedModifier` for resolvers, new `JsonContent.Create` overloads and freezing options with `MakeReadOnly`/`IsReadOnly`.

**Real-world example** strict source-generated JSON.

```csharp
[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.SnakeCaseLower)]
[JsonSerializable(typeof(Order))]
partial class AppJson : JsonSerializerContext;

var options = new JsonSerializerOptions { TypeInfoResolver = AppJson.Default };
options.MakeReadOnly();                       // freeze
// <JsonSerializerIsReflectionEnabledByDefault>false</JsonSerializerIsReflectionEnabledByDefault>
```

**Worked example.** Compare serialized names and values across versions with the same input fixture. A valid JSON document can still break a client.

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)
- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `System.Text.Json, source generator, JsonStringEnumConverter<T>, snake_case, IAsyncEnumerable, MakeReadOnly, Native AOT`

**Follow-ups:**

-   How do you stop the serializer silently falling back to reflection?
-   Why freeze `JsonSerializerOptions`?

## dn-whatsnew-8-012 --- What is Native AOT's status in .NET 8 and what are the trade-offs?

**question_id:** `dn-whatsnew-8-012`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What is Native AOT's status in .NET 8 and what are the trade-offs?

**Answer**

.NET 8 extends Native AOT: x64 and Arm64 on macOS, apps up to about 50% smaller on Linux (for example a hello-world on Windows x64 dropped from 2.85 MB to 1.77 MB), the `OptimizationPreference` property to trade size against speed, targeting iOS-like platforms, AOT compilation for Android apps (with `AndroidStripILAfterAOT` to shrink further) and cross-built Windows apps on non-Windows hosts.

Trade-offs: no JIT, so no dynamic code generation or unrestricted reflection; trimming removes unreferenced code; some libraries are incompatible; debugging managed code is only supported with Mono on mobile; ASP.NET Core supports it through a minimal-API subset.

In exchange you get fast start-up, small size and lower memory. Source generators (JSON, configuration, logging, regex, COM) are the AOT-friendly replacements for reflection.

**Real-world example** publish settings for Native AOT.

```csharp
// .csproj: <PublishAot>true</PublishAot> <OptimizationPreference>Size</OptimizationPreference>
// dotnet publish -r linux-x64 -c Release
if (!RuntimeFeature.IsDynamicCodeSupported) Console.WriteLine("Running under Native AOT: no JIT, no Reflection.Emit");
```

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `Native AOT, trimming, OptimizationPreference, start-up time, reflection limits, source generators`

**Follow-ups:**

-   Which .NET features don't work under Native AOT?
-   How do you find AOT-incompatible code in your own project?

## dn-whatsnew-8-013 --- What SDK and tooling changes shipped with .NET 8?

**question_id:** `dn-whatsnew-8-013`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What SDK and tooling changes shipped with .NET 8?

**Answer**

CLI-based project evaluation (`dotnet msbuild -getProperty/-getItem/-getTargetResult` returns JSON), a new terminal build output (the structured Terminal Logger), simplified output paths with the "artifacts output layout" (`UseArtifactsOutput`), `dotnet workload clean` (garbage-collects workload packs; `--all` is more aggressive), improvements to the template engine, and the source-build SDK.

Notably `dotnet publish` and `dotnet pack` now default to the Release configuration (when targeting .NET 8+), and `dotnet build` still defaults to Debug. These affect CI scripts that relied on the previous defaults.

**Real-world example** new SDK defaults and queries.

```csharp
// dotnet msbuild -getProperty:OutputPath -getItem:Compile        (JSON output)
// dotnet publish      -> Release by default in .NET 8+
// Directory.Build.props: <UseArtifactsOutput>true</UseArtifactsOutput>
// dotnet workload clean
Console.WriteLine("hello");
```

**Official documentation**

- [What's new in .NET 8](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-8/overview)

**Keywords:** `.NET 8 SDK, artifacts output layout, Terminal Logger, dotnet msbuild -getProperty, Release default, workload clean`

**Follow-ups:**

-   Why would a team adopt the artifacts output layout?
-   How do you make `dotnet build` use Release by default?

## dn-whatsnew-8-incident-01 --- A time-based retry test sleeps for a minute

**question_id:** `dn-whatsnew-8-incident-01`\
**topic_id:** `dn-whatsnew-8`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A time-based retry test sleeps for a minute. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
await Task.Delay(TimeSpan.FromMinutes(1),ct);
```

**Answer**

**What happens.** The retry policy waits one minute between attempts, using `Task.Delay` on the real clock. Testing it means a test that really waits a minute (or several), so the suite is slow and people skip or delete the test, or shorten the delay just for tests and stop testing the real policy.

**Fix.** Inject `TimeProvider` (.NET 8+) and use the overload `Task.Delay(TimeSpan.FromMinutes(1), timeProvider, ct)`. Production code uses `TimeProvider.System`. Tests use `FakeTimeProvider` (from `Microsoft.Extensions.TimeProvider.Testing`) and call `clock.Advance(TimeSpan.FromMinutes(1))` to complete the delay instantly and deterministically.

**Watch for.** Every time source in the code under test must come from the same provider: `GetUtcNow()`, timers (`CreateTimer`) and `CancellationTokenSource` timeouts. A stray `DateTime.UtcNow` breaks determinism. Polly v8 and `Microsoft.Extensions.Resilience` accept a `TimeProvider`. The regression test: start the retry, assert one attempt, advance the fake clock by one minute, and assert the second attempt ran, all in milliseconds.

**Real-world example** — corrected fragment

```csharp
await Task.Delay(TimeSpan.FromMinutes(1),clock,ct);
```

**Regression check** — Advance 59 seconds then one more. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [TimeProvider](https://learn.microsoft.com/en-us/dotnet/standard/datetime/timeprovider-overview)
- [FakeTimeProvider](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.time.testing.faketimeprovider)

**Keywords:** `What's New in .NET 8, scenario, sleeps, minute`

**Follow-ups:**

- What changes if the timer is cancelled at its deadline?
- What would a caller relying on the previous behavior need to change?
