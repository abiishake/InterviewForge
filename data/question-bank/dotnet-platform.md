# TOPIC --- SDK, Tooling and Diagnostics
**topic_id:** `dn-tooling`
**priority:** `Strong`

## dn-tooling-001 --- How do you manage SDK versions, shared build settings and central package management in a solution?

**question_id:** `dn-tooling-001`\
**topic_id:** `dn-tooling`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you manage SDK versions, shared build settings and NuGet versions across many projects in a solution?

**Answer**

Use repository-level files so every developer and CI build behaves identically. **`global.json`** pins the SDK (`version` + `rollForward` policy). **`Directory.Build.props`** (and `.targets`) apply common MSBuild settings to every project under it: `TargetFramework`, `Nullable`, `ImplicitUsings`, `LangVersion`, `TreatWarningsAsErrors`, analyzers, SourceLink and versioning. **Central Package Management**: `Directory.Packages.props` with `<ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>` and `<PackageVersion>` items so projects reference packages without versions - one place to upgrade.

Add **lock files** (`RestorePackagesWithLockFile`) and `--locked-mode` in CI for reproducible restores, **package source mapping** in `nuget.config` to prevent dependency confusion, `.editorconfig` for style and analyzers, and `dotnet list package --vulnerable` plus Dependabot/Renovate for updates.

Consider `.slnx` and `dotnet format` for consistency.

**Real-world example** — a minimal set of repo-level files.

```xml
<!-- global.json -->
{ "sdk": { "version": "10.0.100", "rollForward": "latestFeature" } }

<!-- Directory.Build.props -->
<Project>
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
    <AnalysisMode>Recommended</AnalysisMode>
    <RestorePackagesWithLockFile>true</RestorePackagesWithLockFile>
  </PropertyGroup>
</Project>

<!-- Directory.Packages.props -->
<Project>
  <PropertyGroup><ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally></PropertyGroup>
  <ItemGroup>
    <PackageVersion Include="Microsoft.Extensions.AI" Version="9.9.0" />
    <PackageVersion Include="xunit" Version="2.9.3" />
  </ItemGroup>
</Project>
```

**Official documentation**

- [.NET CLI](https://learn.microsoft.com/en-us/dotnet/core/tools/)

**Keywords:** `global.json, Directory.Build.props, Central Package Management, Directory.Packages.props, NuGet, lock file, package source mapping, analyzers`

**Follow-ups:**

-   What does package source mapping protect against?
-   How do you let one project override a centrally managed version?
-   Why use --locked-mode in CI?

## dn-tooling-002 --- Which diagnostic tools do you use for a hang, high CPU, memory growth or slow requests in .NET?

**question_id:** `dn-tooling-002`\
**topic_id:** `dn-tooling`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Which diagnostic tools do you use for high CPU, memory growth, a hang or slow requests in a running .NET service?

**Answer**

Use the cross-platform **diagnostics CLI tools**, which attach through the runtime's diagnostic IPC (EventPipe) without restarting. **`dotnet-counters`** shows live metrics (CPU, GC heap size, gen0/1/2 collections, thread-pool queue length, exceptions/sec, request rates) - the first look. **`dotnet-trace`** collects CPU sampling and event traces (open in PerfView, Visual Studio or speedscope) to find hot methods. **`dotnet-dump`** captures and analyses full process dumps (`dumpheap -stat`, `gcroot`, `clrstack`, `threads`) for hangs, deadlocks and memory leaks; **`dotnet-gcdump`** captures a lightweight managed heap snapshot to see what is retained.

For application-level insight use **System.Diagnostics.Metrics**, **ActivitySource** with OpenTelemetry, and Application Insights; in containers, run tools in a sidecar or `dotnet-monitor`, which exposes the same data over HTTP securely.

Always compare before/after, capture in a production-like environment, and watch for thread-pool starvation (growing queue length with low CPU).

**Real-world example** — the typical command sequence for a memory-growth investigation.

```bash
dotnet-counters ps
dotnet-counters monitor -p 1234 System.Runtime Microsoft.AspNetCore.Hosting

dotnet-gcdump collect -p 1234 -o before.gcdump
# ... drive load for a while ...
dotnet-gcdump collect -p 1234 -o after.gcdump
# compare in Visual Studio / PerfView: which types and roots grew?

dotnet-dump collect -p 1234 -o app.dmp
dotnet-dump analyze app.dmp
> dumpheap -stat
> gcroot 00007f8a1c0045a8
```

**Official documentation**

- [.NET CLI](https://learn.microsoft.com/en-us/dotnet/core/tools/)

**Keywords:** `dotnet-counters, dotnet-trace, dotnet-dump, dotnet-gcdump, EventPipe, dotnet-monitor, memory leak, thread pool starvation`

**Follow-ups:**

-   How do you tell thread-pool starvation from a CPU-bound service?
-   Which tool do you choose for a production container where you cannot install anything?
-   What does gcroot tell you?

## dn-tooling-003 --- How do you add custom metrics and traces with System.Diagnostics.Metrics and ActivitySource?

**question_id:** `dn-tooling-003`\
**topic_id:** `dn-tooling`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you add custom metrics and distributed traces using System.Diagnostics.Metrics and ActivitySource?

**Answer**

.NET has built-in telemetry primitives that OpenTelemetry (and dotnet-counters) consume. **`Meter`** creates instruments - `Counter<T>` (monotonic), `UpDownCounter<T>`, `Histogram<T>` (durations, sizes), observable gauges - with tags for dimensions (keep tag cardinality low!).

Create meters via `IMeterFactory` so they are DI-scoped and testable. **`ActivitySource`** creates **spans** (`Activity`) that propagate W3C trace context across HTTP calls and messaging; ASP.NET Core, HttpClient and EF Core already emit activities.

Register the sources/meters with OpenTelemetry (`AddSource`, `AddMeter`) and export via OTLP, Azure Monitor or Prometheus. Name things consistently, add business-relevant tags (not PII), record exceptions on spans, and use histograms with explicit bucket boundaries for latency.

**Real-world example** — an order metric and a span around payment authorisation.

```csharp
public sealed class PaymentMetrics
{
    public const string MeterName = "Shop.Payments";
    private readonly Counter<long> _authorised;
    private readonly Histogram<double> _latency;
    public PaymentMetrics(IMeterFactory factory)
    {
        var meter = factory.Create(MeterName);
        _authorised = meter.CreateCounter<long>("payments.authorised");
        _latency = meter.CreateHistogram<double>("payments.authorise.duration", unit: "ms");
    }
    public void Record(string provider, bool ok, double ms)
    {
        _authorised.Add(1, new KeyValuePair<string, object?>("provider", provider), new("success", ok));
        _latency.Record(ms, new KeyValuePair<string, object?>("provider", provider));
    }
}

static readonly ActivitySource Source = new("Shop.Payments");
using var activity = Source.StartActivity("Authorise payment");
activity?.SetTag("payment.provider", provider);

builder.Services.AddOpenTelemetry()
    .WithMetrics(m => m.AddMeter(PaymentMetrics.MeterName).AddAspNetCoreInstrumentation())
    .WithTracing(t => t.AddSource("Shop.Payments").AddAspNetCoreInstrumentation().AddHttpClientInstrumentation());
```

**Official documentation**

- [.NET CLI](https://learn.microsoft.com/en-us/dotnet/core/tools/)

**Keywords:** `System.Diagnostics.Metrics, Meter, ActivitySource, OpenTelemetry, histogram, trace context, IMeterFactory, cardinality`

**Follow-ups:**

-   Why is high tag cardinality a problem for metrics?
-   How does trace context flow through a message queue?
-   When do you use a histogram instead of a counter?

## dn-tooling-004 --- How do you use NuGet private feeds, package source mapping and Azure Artifacts securely?

**question_id:** `dn-tooling-004`\
**topic_id:** `dn-tooling`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you use NuGet private feeds, package source mapping and Azure Artifacts securely?

**Answer**

A **feed** is a NuGet source (nuget.org, Azure Artifacts, GitHub Packages, Artifactory, a file share). Configure sources in `nuget.config` (solution-level, committed), with credentials from environment variables or a credential provider - never commit tokens.

Risks: **dependency confusion** (an attacker publishes a public package with your internal package's name and a higher version) - mitigate with **package source mapping** (`packageSourceMapping`: `Shop.*` only from the private feed, everything else from nuget.org), reserved prefixes, lock files (`packages.lock.json` with `--locked-mode`), central package management and vulnerability auditing (`dotnet list package --vulnerable`, `NuGetAudit`).

Azure Artifacts **upstream sources** proxy and cache nuget.org so builds survive outages and you can block bad versions. In CI authenticate with `NuGetAuthenticate`/managed identity or a federated credential, push versioned packages from the pipeline, and keep a symbol server.

Prefer immutable versions and SemVer pre-releases for CI builds.

**Real-world example** — a nuget.config that maps internal packages to the private feed.

```xml
<configuration>
  <packageSources>
    <clear />
    <add key="nuget.org" value="https://api.nuget.org/v3/index.json" />
    <add key="shop-internal" value="https://pkgs.dev.azure.com/shop/_packaging/shop/nuget/v3/index.json" />
  </packageSources>
  <packageSourceMapping>
    <packageSource key="shop-internal"><package pattern="Shop.*" /></packageSource>
    <packageSource key="nuget.org"><package pattern="*" /></packageSource>
  </packageSourceMapping>
  <auditSources><add key="nuget.org" /></auditSources>
</configuration>
```

**Official documentation**

- [.NET CLI](https://learn.microsoft.com/en-us/dotnet/core/tools/)

**Keywords:** `NuGet, private feed, package source mapping, dependency confusion, Azure Artifacts, lock file, NuGetAudit, upstream sources`

**Follow-ups:**

-   What is a dependency confusion attack?
-   How do upstream sources help when nuget.org is down?
-   How do you authenticate to a private feed from CI without a stored password?

## dn-tooling-005 --- How do xUnit, MSTest and NUnit compare, and how do you measure code coverage in .NET?

**question_id:** `dn-tooling-005`\
**topic_id:** `dn-tooling`\
**difficulty:** `Intermediate`\
**question_type:** `Comparison / Practical`

**Question**

How do xUnit, MSTest and NUnit compare, and how do you measure code coverage in .NET?

**Answer**

All three are mature and run with `dotnet test` and Test Explorer. **xUnit**: constructor per test (new instance each test, so no shared state by default), `IClassFixture<T>`/`ICollectionFixture` for shared setup, `[Fact]`, `[Theory]` + `[InlineData]/[MemberData]`, parallel by collection; favoured by the .NET team and the ecosystem. **NUnit**: attribute-rich (`[SetUp]`, `[TestCase]`, constraint model `Assert.That`), parameterised tests, popular in older code. **MSTest**: Microsoft's framework (`[TestMethod]`, `[DataRow]`, `[TestInitialize]`), integrated with Visual Studio; v3/v4 modernised.

Choose one per solution and add **Microsoft.Testing.Platform** support (the new lightweight runner). Add a mocking library (NSubstitute/Moq), FluentAssertions-style asserts, `WebApplicationFactory`, Testcontainers. **Coverage**: `coverlet.collector` (`--collect:"XPlat Code Coverage"`) or `dotnet-coverage`, rendered by ReportGenerator in CI; use coverage to find untested code, not as a target to game - combine with mutation testing (Stryker.NET) for assertion quality, and set a sane gate on changed code.

**Real-world example** — a theory test and the coverage command used in CI.

```csharp
public class PricingTests
{
    [Theory]
    [InlineData(100, 0.10, 90)]
    [InlineData(100, 0.00, 100)]
    [InlineData(59.99, 0.50, 30.00)]
    public void Discount_is_applied(decimal price, decimal rate, decimal expected) =>
        Assert.Equal(expected, new PricingService().ApplyDiscount(price, rate), precision: 2);
}
// CI:
// dotnet test --collect:"XPlat Code Coverage" --results-directory ./coverage
// reportgenerator -reports:"coverage/**/coverage.cobertura.xml" -targetdir:coverage/report -reporttypes:HtmlInline_AzurePipelines
```

**Official documentation**

- [.NET CLI](https://learn.microsoft.com/en-us/dotnet/core/tools/)

**Keywords:** `xUnit, MSTest, NUnit, code coverage, coverlet, Microsoft.Testing.Platform, mutation testing, Theory`

**Follow-ups:**

-   Why does xUnit create a new class instance per test?
-   What does mutation testing reveal that line coverage does not?
-   How do you share an expensive fixture between tests?


## dn-tooling-incident-01 --- CI selects a different SDK from the workstation

**question_id:** `dn-tooling-incident-01`\
**topic_id:** `dn-tooling`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

CI selects a different SDK from the workstation. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
dotnet build
```

**Answer**

**What happens.** Without a `global.json`, `dotnet` uses the newest SDK installed on the machine. The CI agent has a different set of SDKs from developers' workstations, so builds use a different compiler, analyzers and default behaviour. A build passes locally and fails in CI (or the reverse) for reasons unrelated to the code. First evidence: `dotnet --info` output in both environments.

**Fix.** Pin the SDK in `global.json` at the repository root, for example `"version": "8.0.400"` with `"rollForward": "latestPatch"` so patch updates in the same feature band are accepted but major or feature-band changes aren't. Install that version on the CI agents explicitly (`actions/setup-dotnet` reading `global.json`, or `UseDotNet@2` in Azure Pipelines).

**Watch for.** Too strict a roll-forward policy breaks every time a patch ships, and too loose defeats the purpose. Update the pin deliberately in its own PR. The verification: CI prints `dotnet --version` and fails if it doesn't match the pinned band.

**Real-world example** — corrected fragment

```text
{"sdk":{"version":"8.0.400","rollForward":"latestPatch"}}
```

**Regression check** — Compare dotnet --version in both build directories. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [global.json overview](https://learn.microsoft.com/en-us/dotnet/core/tools/global-json)

**Keywords:** `SDK, Tooling and Diagnostics, scenario, from, workstation`

**Follow-ups:**

- What changes if the approved SDK patch is absent?
- How would you detect configuration drift between two environments?

# TOPIC --- Modern C# 14 and .NET 10 Features
**topic_id:** `dn-modern`
**priority:** `Strong`

## dn-modern-001 --- How can a C# 14 property enforce validation without a manually named backing field?

**question_id:** `dn-modern-001`\
**topic_id:** `dn-modern`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

An invoice class needs a public decimal Amount property. Every assignment must reject a negative value and leave the previous amount intact. How can you implement this with C# 14 and what could break during migration?

**Answer**

Use the contextual keyword `field` inside the setter. The compiler supplies storage for the property and a generated getter reads it. Evaluate the validation before assigning so a failed update preserves the previous value. Zero is a valid initial value here. If the domain requires explicit initialization, handle that separately in construction.

**Real-world example**

An invoice can be created with a zero balance and updated later. Test that assigning a negative value throws and that a subsequent read still returns the last valid amount.

```csharp
public sealed class Invoice
{
    public decimal Amount
    {
        get;
        set => field = value >= 0
            ? value
            : throw new ArgumentOutOfRangeException(nameof(value));
    }
}
```

Review accessors that already refer to an identifier named `field`. Qualify an existing instance member with `this.field` when that is the intended target.

**Worked example.** Assign a valid value followed by an invalid one. Validation should reject the second assignment before overwriting the stored value.

**Official documentation**

- [C# 14 features](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-14)

**Keywords:** `C# 14, field keyword, backing field, property validation, .NET 10`

**Follow-ups:**

-   What problem does the field keyword solve compared with a manual backing field?
-   How do extension members differ from classic extension methods?
-   Which C# 12 and 13 features would you also mention?

## dn-modern-002 --- What are file-based apps and top-level statements, and when are they useful?

**question_id:** `dn-modern-002`\
**topic_id:** `dn-modern`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

What are file-based apps (`dotnet run app.cs`) and top-level statements, and where are they useful?

**Answer**

**Top-level statements** (C# 9+) remove the `Program`/`Main` boilerplate: the compiler generates the entry point from statements at the top of a single file. .NET 10 adds **file-based apps**: a single `.cs` file can be run directly with `dotnet run app.cs` without a `.csproj`, using `#:` directives for the SDK, package and property settings (for example `#:package Humanizer@2.14.1`, `#:sdk Microsoft.NET.Sdk.Web`, `#:property PublishAot=false`); `dotnet publish app.cs` produces an executable and you can convert to a project (`dotnet project convert`). Useful for scripts, tooling, experiments, demos, build automation and onboarding - a C# alternative to Python/PowerShell scripts with strong typing. For anything that grows, move to a normal project: multi-file structure, tests, shared build props and CI belong in projects. Combine with `Console.ReadLine`/`System.CommandLine` for tools.

**Real-world example** — a one-file maintenance script.

```csharp
#:package Spectre.Console@0.49.1
#:property PublishAot=false

using Spectre.Console;

var folder = args.Length > 0 ? args[0] : ".";
var largest = new DirectoryInfo(folder)
    .EnumerateFiles("*", SearchOption.AllDirectories)
    .OrderByDescending(f => f.Length)
    .Take(10);

var table = new Table().AddColumn("File").AddColumn("MB");
foreach (var f in largest) table.AddRow(f.Name, (f.Length / 1_048_576.0).ToString("F1"));
AnsiConsole.Write(table);

// run: dotnet run largest.cs -- C:\\data
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `file-based apps, dotnet run, top-level statements, #:package, scripting, .NET 10, single file`

**Follow-ups:**

-   When should a file-based app become a project?
-   How does it resolve NuGet packages without a csproj?
-   Compare it with PowerShell or Python scripts for a .NET team.

## dn-modern-003 --- How do LTS and STS releases work, and how do you handle breaking changes when upgrading .NET?

**question_id:** `dn-modern-003`\
**topic_id:** `dn-modern`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

How do you read the .NET release cadence and handle breaking changes when moving from .NET 8 to 9 to 10?

**Answer**

.NET ships a major version every November. **Even-numbered releases are LTS** (3 years of support: .NET 8, 10), odd-numbered are **STS** (2 years of support: .NET 9, 11) - verify dates on the official support policy, because STS support windows have changed.

Plan: run on a supported release, upgrade LTS to LTS for conservative systems and track STS where you want new features quickly. Upgrade process: read the **What's new** and **Breaking changes** pages per version (categorised as binary, source and behavioural), update `global.json`/`TargetFramework`, update NuGet packages (EF Core, ASP.NET, third party) together, enable analyzers, run the full test suite plus load tests, watch for behavioural changes (serialization defaults, HTTP stack, trimming warnings, `HttpClient` and EF translation changes), canary deploy, and keep a rollback path.

Use the **.NET Upgrade Assistant** or GitHub Copilot modernization for large code bases, and adopt new features gradually.

**Real-world example** — multi-targeting a library during a transition and gating features by framework.

```xml
<PropertyGroup>
  <TargetFrameworks>net8.0;net10.0</TargetFrameworks>
</PropertyGroup>

<ItemGroup Condition="'$(TargetFramework)' == 'net8.0'">
  <PackageReference Include="System.Collections.Immutable" Version="8.0.0" />
</ItemGroup>
```

```csharp
public static string Hash(ReadOnlySpan<byte> data)
{
#if NET10_0_OR_GREATER
    return Convert.ToHexStringLower(SHA256.HashData(data));
#else
    return Convert.ToHexString(SHA256.HashData(data)).ToLowerInvariant();
#endif
}
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `LTS, STS, .NET 10, breaking changes, upgrade, multi-targeting, support policy, Upgrade Assistant`

**Follow-ups:**

-   How do you convince stakeholders to schedule a runtime upgrade?
-   What would you verify first in the breaking-changes list for a web API?
-   How do you keep libraries compatible with several .NET versions?

## dn-modern-004 --- How do records, pattern matching, primary constructors, collection expressions and nullable reference types change everyday C#?

**question_id:** `dn-modern-004`\
**topic_id:** `dn-modern`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do records, pattern matching, primary constructors, collection expressions and nullable reference types change everyday C#?

**Answer**

**Records** give concise immutable types with value equality, `with` copies and deconstruction (`record` for DTOs/value objects, `record struct` for small values). **Pattern matching** (`is`, `switch` expressions with type, property, relational, list and `and/or/not` patterns) replaces long if/else and casting chains and lets the compiler check exhaustiveness. **Primary constructors** (C# 12) put parameters on classes/structs, captured as fields - ideal for DI (`class Svc(IRepo repo)`), but captured parameters are mutable fields and not readonly, so copy to readonly fields when it matters. **Collection expressions** (`[1, 2, ..other]`) create arrays, lists and spans with spread, using the target type. **Nullable reference types** (`<Nullable>enable</Nullable>`) make nullability part of the type system: `string` is non-null, `string?` may be null, with flow analysis, `[NotNullWhen]` attributes and the null-forgiving `!` as a last resort. Treat nullable warnings as errors in new code, and combine with `required` members and `init` setters for safe construction.

**Real-world example** — a switch expression over a record hierarchy with a nullable-aware result.

```csharp
public abstract record Shipment(string Id);
public sealed record Parcel(string Id, decimal WeightKg, string Country) : Shipment(Id);
public sealed record Pallet(string Id, int Units) : Shipment(Id);

public sealed class ShippingCalculator(IRateTable rates)               // primary constructor
{
    public decimal Cost(Shipment s) => s switch
    {
        Parcel { WeightKg: <= 1 } => 4.50m,
        Parcel { Country: "US" or "CA", WeightKg: var w } => rates.Domestic * w,
        Parcel p => rates.International * p.WeightKg,
        Pallet { Units: > 20 } => 250m,
        Pallet pl => 12m * pl.Units,
        _ => throw new ArgumentOutOfRangeException(nameof(s))
    };
}
List<string> tags = ["new", .. existingTags, "eu"];                     // collection expression with spread
```

**Official documentation**

- [What's new in .NET 10](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-10/overview)

**Keywords:** `records, pattern matching, primary constructors, collection expressions, nullable reference types, switch expression, required members`

**Follow-ups:**

-   What does a primary-constructor parameter compile to?
-   How do record equality and with-expressions work for reference-type members?
-   How do you migrate a large code base to nullable reference types gradually?

## dn-modern-incident-01 --- A required property still contains whitespace

**question_id:** `dn-modern-incident-01`\
**topic_id:** `dn-modern`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A required property still contains whitespace. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
public required string Name {get;init;}
```

**Answer**

**What happens.** The `required` modifier only forces callers to *set* `Name` in an object initializer at compile time. It says nothing about the value: `new Customer { Name = "   " }` and even `Name = null!` compile fine. The domain rule "a customer has a real name" isn't enforced.

**Fix.** Validate the invariant where the value enters the object: in a constructor, or in an `init` accessor that calls `ArgumentException.ThrowIfNullOrWhiteSpace(value)` before storing it (C# 14 `field` keyword makes this concise). Trim the input if whitespace around the name isn't meaningful. For API input, validate at the boundary too (data annotations or FluentValidation) so the client gets a 400 rather than a 500.

**Watch for.** Deserializers like System.Text.Json honour `required` (missing property fails) but bypass constructor validation in some configurations, so test that path. The regression test: assert that creating a customer with `"   "` throws `ArgumentException`, and that `"Ada"` succeeds.

**Real-world example** — corrected fragment

```text
ArgumentException.ThrowIfNullOrWhiteSpace(name);
```

**Regression check** — Pass spaces and expect rejection. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [C# 14 features](https://learn.microsoft.com/en-us/dotnet/csharp/whats-new/csharp-14)

**Keywords:** `Modern C# 14 and .NET 10 Features, scenario, contains, whitespace`

**Follow-ups:**

- What changes if the name arrives through JSON deserialization?
- What would a caller relying on the previous behavior need to change?
