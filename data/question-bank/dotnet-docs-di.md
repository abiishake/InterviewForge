# TOPIC --- Dependency Injection Troubleshooting
**topic_id:** `dn-di-lab`
**priority:** `Strong`

## dn-di-lab-001 --- Why are there two copies of a singleton cache?

**question_id:** `dn-di-lab-001`\
**topic_id:** `dn-di-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A startup extension calls BuildServiceProvider to warm a singleton. The first request sees an empty cache. Where did the entries go?

**Answer**

Each root provider owns its own cache of singleton instances created from type registrations. Building a temporary root during registration creates a separate object graph. Disposing that root loses the warmed cache, and leaving it open retains its resources. Finish registrations first and resolve from the host that will actually serve traffic.

**Real-world example**

A product catalog needs to be ready before the server accepts requests. Fail startup if loading the catalog fails.

```csharp
builder.Services.AddSingleton<Catalog>();
var app = builder.Build();
await app.Services.GetRequiredService<Catalog>().LoadAsync();
await app.RunAsync();
```

**Official documentation**

- [Dependency injection guidelines](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines)

**Keywords:** `singleton, root provider, startup`

**Follow-ups:**

- What if the loader needs a scoped context?
- How would you put a time limit on startup?

## dn-di-lab-002 --- Why do disposable transient instances survive every job?

**question_id:** `dn-di-lab-002`\
**topic_id:** `dn-di-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A root provider resolves a new disposable exporter per file. Memory and file handles grow even after the loop releases its local variables. Who still owns the exporters?

**Answer**

The built-in provider tracks disposable objects it creates until the owning scope ends. A transient registration controls reuse during resolution. It does not shorten that ownership period. Resolving at the root can retain every exporter until shutdown. Use a short scope per file or let a factory create an explicitly caller-owned object.

**Real-world example**

This loop disposes each exporter and its scoped dependencies before opening the next file. The asynchronous scope also supports dependencies implementing only IAsyncDisposable.

```csharp
foreach (var file in files)
{
    await using var scope = root.CreateAsyncScope();
    var exporter = scope.ServiceProvider.GetRequiredService<Exporter>();
    await exporter.WriteAsync(file, ct);
}
```

**Worked example.** Resolve two disposable transients from one scope. They have separate identities but both can remain referenced until that scope ends.

**Official documentation**

- [Dependency injection guidelines](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines)

**Keywords:** `transient, ownership, disposal`

**Follow-ups:**

- Who disposes an instance supplied to AddSingleton(instance)?
- How could a test count live exporters?

## dn-di-lab-003 --- How can a factory mix runtime arguments with injected dependencies?

**question_id:** `dn-di-lab-003`\
**topic_id:** `dn-di-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A report needs an output path chosen at runtime and a scoped formatter. How can you create it without registering a mutable path string or passing a service provider into the report?

**Answer**

Use ActivatorUtilities.CreateInstance in the factory. Supply the path explicitly and let the current scope resolve the formatter. The caller owns the newly constructed report and disposes it before its dependencies go out of scope. The report should leave injected dependencies for their original owner to release.

**Real-world example**

Two reports with different paths can share a formatter within one export batch. Here Report implements IDisposable and takes a string and an IFormatter in its constructor.

```csharp
using var batch = services.CreateScope();
foreach (string path in paths)
{
    using var report = ActivatorUtilities.CreateInstance<Report>(
        batch.ServiceProvider, path);
    report.Render();
}
```

**Worked example.** Pass two filenames through the factory. Each object gets its own runtime filename while the container supplies the registered dependencies.

**Official documentation**

- [ActivatorUtilities](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.dependencyinjection.activatorutilities.createinstance)
- [Dependency injection guidelines](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines)

**Keywords:** `ActivatorUtilities, factory, runtime arguments`

**Follow-ups:**

- What happens if two constructors match?
- How would you keep activation outside the business layer?

## dn-di-lab-004 --- Why did startup validation miss a broken open generic registration?

**question_id:** `dn-di-lab-004`\
**topic_id:** `dn-di-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

An application builds with ValidateOnBuild enabled but resolving IRepository<Order> fails because its implementation needs an unregistered dependency. How do you catch this in a test?

**Answer**

The built-in provider skips open generic descriptors during build validation. It cannot enumerate every type argument the application might request. Exercise representative closed services in a test scope using the real registration extension.

A successful resolution checks construction for that combination, but says nothing about the SQL it might execute later.

**Real-world example**

Resolve the combinations used by checkout and refunds. Run this test against isolated configuration because constructors and factories can execute during resolution.

```csharp
using var provider = services.BuildServiceProvider(
    new ServiceProviderOptions { ValidateOnBuild = true, ValidateScopes = true });
using var scope = provider.CreateScope();
_ = scope.ServiceProvider.GetRequiredService<IRepository<Order>>();
_ = scope.ServiceProvider.GetRequiredService<IRepository<Refund>>();
```

**Official documentation**

- [ValidateOnBuild](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.dependencyinjection.serviceprovideroptions.validateonbuild)
- [Dependency injection guidelines](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines)

**Keywords:** `open generic, validation, registration tests`

**Follow-ups:**

- What could a factory delegate hide from build validation?
- How would you cover a new aggregate type?

## dn-di-lab-005 --- Why do two interfaces see different state in one request?

**question_id:** `dn-di-lab-005`\
**topic_id:** `dn-di-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A request writes through IDraftWriter and immediately reads through IDraftReader. Both map to DraftStore with AddScoped, yet the read is empty. How do you preserve a single instance?

**Answer**

Separate service registrations cache separate instances even when they name the same implementation. Register the concrete store once and forward both interfaces to that registration.

This preserves the shared instance within one request and keeps other requests independent. For a disposable implementation, account for multiple disposal captures when forwarding through factories.

**Real-world example**

This in-memory DraftStore has no disposable resources. A test should assert reference equality inside one scope and inequality between scopes.

```csharp
services.AddScoped<DraftStore>();
services.AddScoped<IDraftWriter>(p => p.GetRequiredService<DraftStore>());
services.AddScoped<IDraftReader>(p => p.GetRequiredService<DraftStore>());
```

**Official documentation**

- [Dependency injection guidelines](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines)

**Keywords:** `scoped, shared state, interface mapping`

**Follow-ups:**

- What changes if DraftStore is transient?
- Why would a singleton break request isolation?

## dn-di-lab-006 --- Why does a nested scope lose the current request's work?

**question_id:** `dn-di-lab-006`\
**topic_id:** `dn-di-lab`\
**difficulty:** `Senior`\
**question_type:** `Debugging / Practical`

**Question**

A helper opens a scope inside an HTTP request and saves changes through a scoped repository. The outer unit of work rolls back, but the helper's changes remain. Why?

**Answer**

Scopes created by the default provider are independent. The helper gets a different scoped context and may commit a separate transaction. For one atomic business operation pass the current unit of work into the helper or inject both collaborators in the original scope. Ensure both use the same context and delay saving until the operation succeeds.

**Real-world example**

An order and its audit entry are staged on one relational context. One SaveChanges call commits both changes together on a provider supporting transactions.

```csharp
db.Orders.Add(order);
StageAudit(db, order);
await db.SaveChangesAsync(ct);

static void StageAudit(AppDb db, Order order) =>
    db.AuditEntries.Add(new AuditEntry { Order = order });
```

**Official documentation**

- [Dependency injection guidelines](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection/guidelines)

**Keywords:** `scope boundaries, unit of work, transaction`

**Follow-ups:**

- How would you verify rollback with a real database?
- When is an independent scope desirable?

## dn-di-lab-incident-01 --- A singleton captures the first request context

**question_id:** `dn-di-lab-incident-01`\
**topic_id:** `dn-di-lab`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A singleton captures the first request context. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
services.AddSingleton<ReportBuilder>();
```

**Answer**

**What happens.** `ReportBuilder` is a singleton but depends on scoped services (a `DbContext`, the current user, `IHttpContextAccessor` data captured at construction). The first request creates the singleton with *that request's* scoped instances, and every later request reuses them: wrong user, a disposed `DbContext`, or a context shared across threads. This is a captive dependency.

**Fix.** Give the service a lifetime no longer than its dependencies, here `AddScoped<ReportBuilder>()`. If it really must be a singleton (for example it holds an expensive cache), inject `IServiceScopeFactory` and create a scope per operation, or split it into a singleton part and a scoped part.

**Watch for.** Turn on scope validation: `ValidateScopes = true` and `ValidateOnBuild = true` (on by default in Development) make the container throw at startup for this mistake. The regression test: build the provider with validation enabled and assert it throws for the singleton registration, or resolve in two scopes and assert the builder sees the second scope's user.

**Real-world example** — corrected fragment

```csharp
services.AddScoped<ReportBuilder>();
```

**Regression check** — Resolve from two scopes and compare request IDs. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Dependency injection guidelines](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection-guidelines)

**Keywords:** `Dependency Injection Troubleshooting, scenario, request, context`

**Follow-ups:**

- What changes if a singleton must schedule scoped work?
- What would a caller relying on the previous behavior need to change?
