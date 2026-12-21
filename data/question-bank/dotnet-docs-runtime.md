# TOPIC --- Runtime, Assemblies and Deployment
**topic_id:** `dn-runtime`
**priority:** `Strong`

## dn-runtime-001 --- What happens from "dotnet run" to machine code: CLR, JIT, tiered compilation, PGO and ReadyToRun?

**question_id:** `dn-runtime-001`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What happens from compiled C# to machine code: CLR, JIT, tiered compilation, dynamic PGO and ReadyToRun?

**Answer**

The C# compiler (Roslyn) emits **IL** plus metadata into an assembly. The **CLR** loads it, verifies and manages execution (type loading, garbage collection, exceptions, threading).

The **JIT** compiles IL to native code per method on first call. **Tiered compilation** starts each method with quick, unoptimised **tier-0** code for fast startup; methods that run hot (30 calls, background timer) are re-JITted at **tier-1** with full optimisation. **Dynamic PGO** (default since .NET 8) instruments tier-0 code, then uses the collected data to optimise tier-1 (guarded devirtualisation, hot/cold layout, inlining). **ReadyToRun (R2R)** pre-compiles to native code in the assembly to cut startup time (code can still be rejitted at tier-1). **Native AOT** compiles everything ahead of time into a standalone native binary with no JIT (fastest startup, smallest footprint; no dynamic code loading, limited reflection).

Implication: first requests are slow, benchmarks need warm-up, and publishing options trade startup versus peak throughput.

**Real-world example** — choosing publish settings for a short-lived CLI versus a long-running API.

```xml
<!-- CLI tool or serverless function: favour startup -->
<PropertyGroup>
  <PublishReadyToRun>true</PublishReadyToRun>
  <TieredPGO>true</TieredPGO>
  <InvariantGlobalization>true</InvariantGlobalization>
</PropertyGroup>

<!-- Long-running API: default tiering + PGO gives best steady-state throughput -->
<PropertyGroup>
  <TieredCompilation>true</TieredCompilation>
  <TieredPGO>true</TieredPGO>
  <ServerGarbageCollector>true</ServerGarbageCollector>
</PropertyGroup>
```

**Official documentation**

- [.NET runtime](https://learn.microsoft.com/en-us/dotnet/standard/clr)

**Keywords:** `CLR, JIT, IL, tiered compilation, dynamic PGO, ReadyToRun, Native AOT, startup time, Roslyn`

**Follow-ups:**

-   Why do first requests after a deploy run slower?
-   What does ReadyToRun not give you compared with Native AOT?
-   How would you warm up an API before taking traffic?

## dn-runtime-002 --- How do assemblies, versioning, AssemblyLoadContext and dependency loading work?

**question_id:** `dn-runtime-002`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do assemblies, versioning and AssemblyLoadContext work, and how would you build a plugin system?

**Answer**

An **assembly** is the unit of deployment: IL, metadata, a manifest (name, version, culture, references) and resources. .NET (Core) resolves dependencies through `*.deps.json` and the **`AssemblyLoadContext` (ALC)**: the default context loads the app's dependencies; you can create additional contexts to **isolate** plugins, so two plugins can load different versions of the same library, and collectible contexts can **unload** plugins (all references must be released).

Strong names no longer provide security and are mostly for compatibility. Version policies: assembly version (binding), file version, informational/NuGet version (SemVer). Runtime roll-forward is controlled by `global.json` (SDK) and `runtimeconfig.json` (`rollForward`).

A plugin host typically scans a folder, creates an ALC per plugin with `AssemblyDependencyResolver`, shares the contract assembly from the default context (so type identity matches) and instantiates implementations via an interface.

Beware of type-identity mismatches, leaked static references blocking unload, and untrusted plugin code (no sandbox in .NET Core).

**Real-world example** — a collectible plugin load context that resolves the plugin's own dependencies.

```csharp
public sealed class PluginLoadContext(string pluginPath) : AssemblyLoadContext(isCollectible: true)
{
    private readonly AssemblyDependencyResolver _resolver = new(pluginPath);

    protected override Assembly? Load(AssemblyName name)
    {
        // The shared contract assembly must come from the default context.
        if (name.Name == "Shop.Plugins.Contracts") return null;
        var path = _resolver.ResolveAssemblyToPath(name);
        return path is null ? null : LoadFromAssemblyPath(path);
    }
}

var alc = new PluginLoadContext(pluginDllPath);
var asm = alc.LoadFromAssemblyPath(pluginDllPath);
var plugin = asm.GetTypes().Where(t => typeof(IPlugin).IsAssignableFrom(t) && !t.IsAbstract)
                .Select(t => (IPlugin)Activator.CreateInstance(t)!).First();
plugin.Run();
alc.Unload();   // succeeds once no references remain
```

**Official documentation**

- [AssemblyLoadContext](https://learn.microsoft.com/en-us/dotnet/core/dependency-loading/understanding-assemblyloadcontext)

**Keywords:** `assembly, AssemblyLoadContext, plugin, deps.json, versioning, roll-forward, collectible, type identity`

**Follow-ups:**

-   Why must the contract assembly be loaded from the default context?
-   What commonly prevents a collectible context from unloading?
-   What replaced AppDomains and .NET Remoting in .NET Core?

## dn-runtime-003 --- Compare framework-dependent, self-contained, single-file, trimmed and Native AOT deployment.

**question_id:** `dn-runtime-003`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Comparison / Practical`

**Question**

Compare framework-dependent, self-contained, single-file, trimmed and Native AOT deployment, and explain when to use each.

**Answer**

**Framework-dependent** (default): small output, needs the matching runtime installed - best for servers where the runtime is managed (containers use the runtime image) and for quick security patching of the runtime. **Self-contained**: bundles the runtime, so no install prerequisite and version control per app, but a larger package you must patch yourself. **Single-file**: packs the app (and optionally runtime) in one executable - convenient for tools. **Trimming** removes unused framework/library code to shrink size; reflection-heavy code needs annotations or source generators to survive. **ReadyToRun** improves startup. **Native AOT**: native executable without JIT - fastest startup, lowest memory, small containers; but no `Assembly.Load`/`Reflection.Emit`, limited reflection, and only AOT-compatible libraries (publish analyzers warn). Pick by constraints: Kubernetes/serverless cold-start-sensitive APIs -> Native AOT or R2R; ordinary enterprise API -> framework-dependent in a container; desktop/CLI distribution -> self-contained single-file.

**Real-world example** — publish commands for three deployment shapes.

```bash
# container API: framework-dependent
dotnet publish -c Release -o out --no-self-contained

# CLI tool shipped to users: self-contained, single-file, trimmed
dotnet publish -c Release -r win-x64 --self-contained -p:PublishSingleFile=true -p:PublishTrimmed=true

# serverless / sidecar: Native AOT (needs <PublishAot>true</PublishAot> and AOT-safe code)
dotnet publish -c Release -r linux-x64 -p:PublishAot=true
```

**Official documentation**

- [.NET deployment](https://learn.microsoft.com/en-us/dotnet/core/deploying/)

**Keywords:** `self-contained, framework-dependent, single-file, trimming, ReadyToRun, Native AOT, publish, runtime identifier`

**Follow-ups:**

-   Why does trimming break reflection-based libraries and how do you fix it?
-   What changes in patching when you go self-contained?
-   Which ASP.NET Core features are not AOT-compatible?

## dn-runtime-004 --- What are reflection, attributes, source generators and Roslyn analyzers, and when do you use each?

**question_id:** `dn-runtime-004`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are reflection, attributes, source generators and Roslyn analyzers, and when do you use each?

**Answer**

**Reflection** inspects and invokes types at runtime (`Type`, `MethodInfo`, `Activator`, `GetCustomAttributes`): flexible (plugins, serializers, DI, ORMs) but slow, not trim/AOT-friendly and not checked by the compiler; cache `MethodInfo`/delegates or use expression trees. **Attributes** attach metadata read by the compiler, runtime or your code. **Source generators** run during compilation (`IIncrementalGenerator`), inspect the syntax/semantic model and **emit extra C# files** - replacing reflection with compile-time code (System.Text.Json, `[GeneratedRegex]`, `[LoggerMessage]`, `[JsonSerializable]`, Options validation); results are fast, trimmer-safe and debuggable. **Roslyn analyzers and code fixes** report diagnostics (and offer fixes) for rule violations in the IDE and build - style, security, API misuse; ship them as NuGet packages and set severity in `.editorconfig`. Rule: if the set of types is known at compile time prefer a generator; use reflection only for truly dynamic discovery; use analyzers to enforce team rules.

**Real-world example** — an attribute-driven registration done by reflection once at startup, and the generator-based alternative.

```csharp
// reflection: discover handlers once at startup and cache them (not per call)
var handlerTypes = typeof(Program).Assembly.GetTypes()
    .Where(t => !t.IsAbstract && t.GetInterfaces().Any(i => i.IsGenericType && i.GetGenericTypeDefinition() == typeof(IEventHandler<>)));
foreach (var t in handlerTypes)
    foreach (var i in t.GetInterfaces().Where(i => i.IsGenericType))
        services.AddScoped(i, t);

// source-generated alternative: no runtime scanning, AOT safe
[LoggerMessage(Level = LogLevel.Information, Message = "Order {OrderId} shipped")]
static partial void LogShipped(ILogger logger, Guid orderId);
```

**Official documentation**

- [Reflection](https://learn.microsoft.com/en-us/dotnet/fundamentals/reflection/overview)

**Keywords:** `reflection, attributes, source generators, IIncrementalGenerator, Roslyn analyzers, editorconfig, trimming, Native AOT`

**Follow-ups:**

-   Why is reflection a problem for Native AOT?
-   What does an incremental generator do that an older ISourceGenerator did not?
-   How would you enforce a team rule with an analyzer?

## dn-runtime-005 --- How do global.json, runtimeconfig.json and roll-forward choose the SDK and runtime that run your app?

**question_id:** `dn-runtime-005`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do global.json, runtimeconfig.json and roll-forward choose the SDK and runtime that run your app?

**Answer**

Two separate selections happen. The **SDK** used by `dotnet build` comes from `global.json` (`sdk.version`, `rollForward` such as `latestFeature`/`latestPatch`/`disable`, `allowPrerelease`) searched upward from the current folder; without it the latest installed SDK is used.

The **runtime** is chosen at launch from `[app].runtimeconfig.json`: the app's target framework (`net10.0` -> `Microsoft.NETCore.App 10.0.0`) plus a **roll-forward policy** (`Minor` default: use the lowest installed higher minor/patch; `Major`, `LatestMajor`, `LatestPatch`, `Disable`).

Settings also live there: `System.GC.Server`, `System.GC.Concurrent`, thread-pool limits, `System.Globalization.Invariant`, `TieredPGO`, which you can override via environment variables (`DOTNET_gcServer=1`) or MSBuild properties.

Frameworks resolve from the machine's shared runtime (framework-dependent) or are bundled (self-contained). Pin the SDK for reproducible builds; in containers pin the runtime image tag; use `DOTNET_ROLL_FORWARD` carefully because silently running on a newer major hides compatibility bugs.

**Real-world example** — pinning the SDK and tuning the GC through the project file.

```json
// global.json
{ "sdk": { "version": "10.0.100", "rollForward": "latestFeature", "allowPrerelease": false } }

// Shop.Api.runtimeconfig.json (generated from the csproj: <ServerGarbageCollector>, <ConcurrentGarbageCollection>, <RollForward>)
{
  "runtimeOptions": {
    "tfm": "net10.0",
    "rollForward": "Minor",
    "framework": { "name": "Microsoft.NETCore.App", "version": "10.0.0" },
    "configProperties": {
      "System.GC.Server": true,
      "System.GC.Concurrent": false,
      "System.Runtime.TieredPGO": true
    }
  }
}
```

**Official documentation**

- [Version selection](https://learn.microsoft.com/en-us/dotnet/core/versions/selection)

**Keywords:** `global.json, runtimeconfig.json, roll-forward, SDK selection, shared framework, GC settings, DOTNET environment variables`

**Follow-ups:**

-   Why can an app run on a different runtime minor than the one it was built against?
-   How do you check which SDKs and runtimes are installed?
-   Where would you set Server GC for a container?

## dn-runtime-101 --- Walk through the managed execution process from C# source to running native code.

**question_id:** `dn-runtime-101`\
**topic_id:** `dn-runtime`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

Walk through the managed execution process from C# source to running native code.

**Answer**

A language compiler (C#, F#, VB) emits common intermediate language (CIL) plus metadata into an assembly (a PE `.dll`/`.exe`). At run time the CLR verifies the CIL is type-safe, then the JIT compiles each method to native code for the current CPU the first time it is called, and later calls reuse the compiled code.

Because the JIT runs on demand, startup pays a cost; ahead-of-time options reduce it: ReadyToRun (precompiled native code plus CIL) and Native AOT (fully native, no JIT). JIT output is tied to the process, which is why precompilation also helps share code and reduce working set.

The CLR also provides services during execution: garbage collection, exception handling, type safety, security and thread management.

**Real-world example** inspect the build output and the JIT hint.

```csharp
// C# -> compiler -> IL + metadata in an assembly (.dll) -> CLR loads it -> JIT compiles each method on first call
// <TieredCompilation>, ReadyToRun (<PublishReadyToRun>true</PublishReadyToRun>) or Native AOT change when native code is generated
Console.WriteLine(typeof(Program).Assembly.Location);
Console.WriteLine(System.Runtime.InteropServices.RuntimeInformation.FrameworkDescription);
```

**Official documentation**

- [.NET runtime](https://learn.microsoft.com/en-us/dotnet/standard/clr)

**Keywords:** `CLR, CIL, JIT, metadata, ReadyToRun, Native AOT, type safety, managed execution`

**Follow-ups:**

-   What does tiered compilation change about the JIT?
-   Why can Native AOT not use dynamic code generation?

## dn-runtime-102 --- What is an assembly, what does its manifest contain, and what makes up its identity?

**question_id:** `dn-runtime-102`\
**topic_id:** `dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What is an assembly, what does its manifest contain, and what makes up its identity?

**Answer**

An assembly is the unit of deployment, versioning, reuse, activation scope and security in .NET, produced as an `.exe` or `.dll`. A static assembly contains four elements: the manifest, type metadata, CIL code and resources.

The manifest is its table of contents: assembly name, version, culture, strong-name information (together the identity), the list of files in the assembly, type reference information and the referenced assemblies.

To the runtime a type does not exist outside the context of an assembly, and the file name is not part of the identity: two assemblies with different versions are completely different assemblies.

Dynamic assemblies run from memory (via `AssemblyBuilder`) and need not be saved to disk.

**Real-world example** read the identity of an assembly.

```csharp
AssemblyName name = typeof(Program).Assembly.GetName();
Console.WriteLine($"{name.Name} {name.Version} {name.CultureName} {BitConverter.ToString(name.GetPublicKeyToken() ?? [])}");
foreach (var r in typeof(Program).Assembly.GetReferencedAssemblies()) Console.WriteLine(r.FullName);
```

**Official documentation**

- [Assemblies](https://learn.microsoft.com/en-us/dotnet/standard/assembly/)

**Keywords:** `assembly, manifest, metadata, assembly identity, culture, version, PE file, dynamic assembly`

**Follow-ups:**

-   What is a satellite assembly and when does the runtime treat an assembly as one?
-   How do reference assemblies differ from implementation assemblies?

## dn-runtime-103 --- What is the difference between AssemblyVersion, FileVersion and InformationalVersion?

**question_id:** `dn-runtime-103`\
**topic_id:** `dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What is the difference between AssemblyVersion, FileVersion and InformationalVersion?

**Answer**

**AssemblyVersion** is part of the assembly identity (`major.minor.build.revision`); the runtime uses it for binding, so changing it makes it a different assembly to referencing code. **FileVersion** is the Win32 file version shown in Explorer and is not used for binding. **InformationalVersion** is free text for product or marketing information (for example `1.2.3-beta.4+abc123`) and is ignored at run time. In SDK-style projects `GenerateAssemblyInfo` is true by default and these attributes are generated from project properties: `AssemblyVersion` and `FileVersion` default to `$(Version)` without the suffix, and `InformationalVersion` defaults to `$(Version)`; the .NET 8 SDK appends the source revision id (Source Link). Add custom attributes with `<AssemblyAttribute>` items. When migrating from .NET Framework, delete the old `AssemblyInfo.cs` or you get duplicate-attribute errors.

**Real-world example** the three version attributes.

```csharp
// .csproj: <AssemblyVersion>2.0.0.0</AssemblyVersion> <FileVersion>2.0.5.123</FileVersion>
//          <InformationalVersion>2.0.5+a1b2c3d</InformationalVersion>
var asm = typeof(Program).Assembly;
var info = asm.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion;
```

**Worked example.** Two patches can keep the same assembly identity while exposing different file versions for troubleshooting.

**Official documentation**

- [Assemblies](https://learn.microsoft.com/en-us/dotnet/standard/assembly/)

**Keywords:** `AssemblyVersion, FileVersion, InformationalVersion, GenerateAssemblyInfo, SourceRevisionId, semantic versioning`

**Follow-ups:**

-   Why do some libraries freeze `AssemblyVersion` and only bump `FileVersion`?
-   How can you stamp a git commit hash into a build?

## dn-runtime-104 --- What are strong-named assemblies and are they a security feature?

**question_id:** `dn-runtime-104`\
**topic_id:** `dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What are strong-named assemblies and are they a security feature?

**Answer**

Strong-naming signs an assembly with a private key; the assembly identity then includes name, version, culture and the public key token, giving a unique identity that prevents name conflicts and guarantees that assemblies with the same strong name are identical.

It was most useful for the .NET Framework global assembly cache and side-by-side versioning. It is not a security mechanism: Microsoft explicitly says not to rely on strong names for security because they only provide identity (the key is usually public).

Delay signing uses the public key at build and signs later. Use Authenticode, package signing and supply-chain controls for trust.

**Real-world example** strong naming gives identity, not trust.

```csharp
// .csproj: <SignAssembly>true</SignAssembly> <AssemblyOriginatorKeyFile>key.snk</AssemblyOriginatorKeyFile>
[assembly: InternalsVisibleTo("MyApp.Tests, PublicKey=...")]   // signed friends need the full public key
// Strong naming does not authenticate the publisher: use Authenticode / package signing for that
```

**Official documentation**

- [Assemblies](https://learn.microsoft.com/en-us/dotnet/standard/assembly/)

**Keywords:** `strong name, public key token, delay signing, GAC, identity, signing`

**Follow-ups:**

-   Why does a strong-named assembly force its dependencies to be strong-named too?
-   Does .NET (Core) use the GAC?

## dn-runtime-105 --- How does side-by-side execution work, and how can you control assembly resolution with AssemblyResolve?

**question_id:** `dn-runtime-105`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does side-by-side execution work, and how can you control assembly resolution with AssemblyResolve?

**Answer**

Side-by-side execution lets several versions of the runtime and of components coexist on one machine, with each app using the versions it was built and tested with unless explicit policy says otherwise.

When binding by name fails, the runtime raises `AppDomain.AssemblyResolve`; the handler receives the display name in `ResolveEventArgs.Name`, may load an assembly from a non-standard path, choose among versions or return an emitted dynamic assembly, and must return `null` for names it does not recognise.

Inside the handler use `Assembly.LoadFrom`/`LoadFile`; calling `Assembly.Load` with the same name raises the event again and ends in a `StackOverflowException`.

**Real-world example** hook assembly resolution.

```csharp
AppDomain.CurrentDomain.AssemblyResolve += (_, e) =>
{
    var path = Path.Combine(AppContext.BaseDirectory, "plugins", new AssemblyName(e.Name).Name + ".dll");
    return File.Exists(path) ? Assembly.LoadFrom(path) : null;
};
```

**Official documentation**

- [Assemblies](https://learn.microsoft.com/en-us/dotnet/standard/assembly/)

**Keywords:** `side-by-side, AssemblyResolve, ResolveEventArgs, Assembly.LoadFrom, binding, probing`

**Follow-ups:**

-   What is `AssemblyLoadContext` and why is it preferred over `AppDomain` in .NET Core?
-   What does the default probing path look like for a .NET app?

## dn-runtime-106 --- How do collectible AssemblyLoadContexts allow unloading, and what stops an unload?

**question_id:** `dn-runtime-106`\
**topic_id:** `dn-runtime`\
**difficulty:** `Expert`\
**question_type:** `Conceptual / Practical`

**Question**

How do collectible AssemblyLoadContexts allow unloading, and what stops an unload?

**Answer**

.NET (Core) supports a single default app domain, so plugin unloading uses a collectible `AssemblyLoadContext` (`isCollectible: true`) that you derive from and override `Load` to resolve dependencies.

You load the plugin, run its entry point, then call `Unload()`; unloading is cooperative and completes only after every reference is gone, which you can observe with a `WeakReference` and a GC loop.

The `Unloading` event lets loaded code stop threads and free strong GC handles. Typical blockers: references from outside the context to its types or instances, running threads, static fields, strong GC handles, and thread-local or timer/event registrations.

To debug, use WinDbg/LLDB with the SOS plugin: `!dumpheap -type LoaderAllocator`, then `!gcroot <address>` to see the root keeping the `LoaderAllocator` alive.

**Real-world example** load a plugin in a collectible context and unload it.

```csharp
var alc = new AssemblyLoadContext("plugin", isCollectible: true);
var asm = alc.LoadFromAssemblyPath(pluginPath);
var weak = new WeakReference(alc);
alc.Unload();
for (int i = 0; weak.IsAlive && i < 10; i++) { GC.Collect(); GC.WaitForPendingFinalizers(); }   // a live reference blocks unload
```

**Official documentation**

- [AssemblyLoadContext](https://learn.microsoft.com/en-us/dotnet/core/dependency-loading/understanding-assemblyloadcontext)

**Keywords:** `AssemblyLoadContext, collectible, Unload, WeakReference, LoaderAllocator, gcroot, plugins`

**Follow-ups:**

-   Why must you not hold a strong reference to a plugin type outside the context?
-   How do you load a plugin with its own dependency versions?

## dn-runtime-107 --- How is .NET versioned and how do roll-forward and self-contained deployments choose a runtime?

**question_id:** `dn-runtime-107`\
**topic_id:** `dn-runtime`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

How is .NET versioned and how do roll-forward and self-contained deployments choose a runtime?

**Answer**

The runtime follows semantic versioning (MAJOR.MINOR.PATCH); a new MAJOR ships each year and may contain breaking changes, though there is a high bar for them, and the SDK is updated more often than the runtime.

Preview builds carry `-preview.n`, servicing builds carry `-servicing-n`. The CLI uses the latest installed SDK unless `global.json` pins one (check with `dotnet sdk check`). The target framework moniker defines build-time APIs; .NET Standard matters mainly for targeting both .NET and .NET Framework.

A framework-dependent app runs on the dotnet host and rolls forward to the latest patch of its required runtime; `RollForward` (`Minor`, `Major`, `LatestPatch`, `LatestMinor`, `LatestMajor`, `Disable`) changes that.

A self-contained app bundles the runtime, so version selection happens at publish time.

**Real-world example** roll-forward and self-contained.

```csharp
// runtimeconfig.json: "rollForward": "Minor" (default) | "Major" | "LatestMinor" | "Disable"
// dotnet publish -r linux-x64 --self-contained   -> bundles the runtime, ignores machine installs
// global.json: { "sdk": { "version": "10.0.100", "rollForward": "latestFeature" } }
Console.WriteLine(Environment.Version);
```

**Official documentation**

- [Version selection](https://learn.microsoft.com/en-us/dotnet/core/versions/selection)

**Keywords:** `semantic versioning, global.json, RollForward, TFM, framework-dependent, self-contained, .NET Standard`

**Follow-ups:**

-   When would you set `RollForward=Disable`?
-   What are the trade-offs of self-contained versus framework-dependent deployment?

## dn-runtime-108 --- How can .NET runtime settings be configured and which source wins?

**question_id:** `dn-runtime-108`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How can .NET runtime settings be configured and which source wins?

**Answer**

Three mechanisms: `runtimeconfig.json` (per app, under `runtimeOptions.configProperties`; authored via `runtimeconfig.template.json`), MSBuild properties in the project file (per app, written into runtimeconfig), and environment variables (`DOTNET_*`, apply to every .NET app on the machine).

MSBuild properties override the template file, and since .NET 9 environment variables take precedence over both MSBuild properties and runtimeconfig.json. Settings with no dedicated MSBuild property can be added with a `RuntimeHostConfigurationOption` item.

Use runtimeconfig for per-app tuning when several apps share a host, environment variables for quick overrides in containers.

**Real-world example** the same setting from several sources.

```csharp
// runtimeconfig.json:  "configProperties": { "System.GC.Server": true }
// environment:         DOTNET_gcServer=1
// project file:        <ServerGarbageCollector>true</ServerGarbageCollector>
AppContext.TryGetSwitch("System.GC.Server", out bool server);
Console.WriteLine(System.Runtime.GCSettings.IsServerGC);
```

**Official documentation**

- [Runtime configuration](https://learn.microsoft.com/en-us/dotnet/core/runtime-config/)

**Keywords:** `runtimeconfig.json, MSBuild property, DOTNET_ environment variable, RuntimeHostConfigurationOption, precedence`

**Follow-ups:**

-   What changed in .NET 9 about precedence?
-   Which settings can you only change by environment variable?

## dn-runtime-109 --- What do tiered compilation, quick JIT and dynamic PGO do?

**question_id:** `dn-runtime-109`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What do tiered compilation, quick JIT and dynamic PGO do?

**Answer**

Tiered compilation moves methods through two tiers: tier 0 is compiled quickly with little optimisation to cut startup time, and hot methods are recompiled at tier 1 with full optimisation.

Quick JIT applies to methods without loops (and, if enabled, quick JIT for loops, which helps startup but can leave long-running loops stuck in unoptimised code; on-stack replacement mitigates that).

Dynamic (tiered) profile-guided optimisation, on by default since .NET 8, instruments tier-0 code and uses the collected data for tier-1 decisions such as guarded devirtualisation and hot/cold layout.

Setting `RuntimeFeature.IsDynamicCodeSupported` can be forced false to test fallbacks for Native AOT.

**Real-world example** opt a method out of tier 0 and enable PGO settings.

```csharp
[MethodImpl(MethodImplOptions.AggressiveOptimization)]   // straight to fully optimised code (skips tiering and PGO)
static int Hot(int[] a) => a.Sum();
// <TieredCompilation>true</TieredCompilation> <TieredPGO>true</TieredPGO> <TieredCompilationQuickJitForLoops>true</TieredCompilationQuickJitForLoops>
```

**Official documentation**

- [Runtime compilation](https://learn.microsoft.com/en-us/dotnet/core/runtime-config/compilation)

**Keywords:** `tiered compilation, quick JIT, OSR, dynamic PGO, ReadyToRun, startup, tier 1`

**Follow-ups:**

-   What does `TieredCompilation=false` trade off?
-   How does ReadyToRun interact with tiering?

## dn-runtime-110 --- Compare workstation and server GC and name the main GC configuration knobs.

**question_id:** `dn-runtime-110`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

Compare workstation and server GC and name the main GC configuration knobs.

**Answer**

Workstation GC (the default) uses one heap and is tuned for responsiveness on client apps; server GC creates a heap and dedicated GC thread per logical core and favours throughput for multi-core server workloads, at the cost of more memory.

Background (concurrent) GC lets gen2 collections run concurrently with the app and is on by default. Key settings: `System.GC.Server`, `System.GC.Concurrent`, `System.GC.HeapCount`, `HeapAffinitizeMask`/`HeapAffinitizeRanges`, `System.GC.HeapHardLimit` and `HeapHardLimitPercent` (including per-heap SOH/LOH/POH limits), `System.GC.ConserveMemory` (0 to 9), `System.GC.HighMemoryPercent` (default 90), `System.GC.RetainVM`, `LOHThreshold` (default 85,000 bytes) and `System.GC.Path` for a standalone GC.

Containers: the heap hard limit percent is relative to the container memory limit.

**Real-world example** GC settings in runtimeconfig.

```csharp
// "configProperties": { "System.GC.Server": true, "System.GC.Concurrent": false,
//                       "System.GC.HeapHardLimit": 2147483648, "System.GC.ConserveMemory": 5 }
Console.WriteLine($"{GCSettings.IsServerGC} {GCSettings.LatencyMode}");
GCSettings.LatencyMode = GCLatencyMode.SustainedLowLatency;
```

**Official documentation**

- [GC configuration](https://learn.microsoft.com/en-us/dotnet/core/runtime-config/garbage-collector)

**Keywords:** `workstation GC, server GC, background GC, HeapHardLimit, ConserveMemory, LOHThreshold, containers`

**Follow-ups:**

-   Why can server GC be a bad fit for a container with a small CPU quota?
-   What puts an object on the large object heap?

## dn-runtime-111 --- What is DATAS and what are regions in the .NET GC?

**question_id:** `dn-runtime-111`\
**topic_id:** `dn-runtime`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

What is DATAS and what are regions in the .NET GC?

**Answer**

DATAS (Dynamic Adaptation To Application Sizes), enabled by default for server GC since .NET 9, adapts the heap count and gen0 budget to the application's live-data size so heap memory stays roughly proportional to long-lived data rather than scaling with core count.

It targets a throughput cost percentage (`System.GC.DTargetTCP`) that approximates time spent paused in GC plus allocation waits, and caps the gen0 budget with settings such as `DGen0GrowthPercent`/`DGen0GrowthMaxFactor` (.NET 10).

Since .NET 7, 64-bit Windows and Linux use **regions** instead of segments: the GC reserves a virtual-memory range at start-up and commits regions on demand (4 MB for SOH by default, eight times that for LOH/POH), which lets memory move between generations and heaps and be returned more easily.

**Real-world example** DATAS configuration and GC info.

```csharp
// runtimeconfig: "System.GC.DynamicAdaptationMode": 1   (DATAS on; default on for server GC since .NET 9)
// DOTNET_GCDynamicAdaptationMode=0 turns it off
var info = GC.GetGCMemoryInfo();
Console.WriteLine($"{info.HeapSizeBytes} {GC.CollectionCount(2)}");
```

**Official documentation**

- [GC configuration](https://learn.microsoft.com/en-us/dotnet/core/runtime-config/garbage-collector)

**Keywords:** `DATAS, regions, segments, gen0 budget, server GC, TCP, memory footprint`

**Follow-ups:**

-   Why is DATAS useful for services running in small containers?
-   How do you turn DATAS off?

## dn-runtime-incident-01 --- A plugin type is loaded from the wrong assembly

**question_id:** `dn-runtime-incident-01`\
**topic_id:** `dn-runtime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A plugin type is loaded from the wrong assembly. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
Type.GetType(shortName)
```

**Answer**

**What happens.** `Type.GetType("Orders.Exporter")` with a name that isn't assembly-qualified searches only the calling assembly and CoreLib. With plugins loaded into their own `AssemblyLoadContext`, it either returns `null` or resolves a same-named type from a different assembly, so the wrong implementation runs or plugin activation fails intermittently.

**Fix.** Resolve against the specific assembly you loaded and trust: `pluginAssembly.GetType(fullName, throwOnError: true)`, then check that the type implements the expected plugin interface (from a shared contract assembly loaded in the default context) before creating it.

**Watch for.** If the contract interface is loaded twice (once per load context), the cast fails even though the names match, because type identity includes the assembly. Load plugin assemblies only from a trusted directory, and use the assembly-qualified name if you must store type names. The regression test: two plugins with the same short type name, and an assertion that each resolves its own type.

**Real-world example** — corrected fragment

```text
assembly.GetType(fullName,throwOnError:true)
```

**Regression check** — Load two plugins exposing the same namespace and type. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [AssemblyLoadContext](https://learn.microsoft.com/en-us/dotnet/core/dependency-loading/understanding-assemblyloadcontext)

**Keywords:** `Runtime, Assemblies and Deployment, scenario, wrong, assembly`

**Follow-ups:**

- What changes if the plugin must be unloaded?
- What would a caller relying on the previous behavior need to change?
