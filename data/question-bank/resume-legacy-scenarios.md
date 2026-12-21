# TOPIC --- Legacy .NET Data Access and Web Stack: ADO.NET, MVC 5, Web API 2, EF6, Silverlight and AngularJS
**topic_id:** `res-legacy-net`
**priority:** `Strong`

## res-legacy-net-001 --- What are the core ADO.NET objects, and how do the connected and disconnected models differ?

**question_id:** `res-legacy-net-001`\
**topic_id:** `res-legacy-net`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

What are the core ADO.NET objects, and how do the connected and disconnected models differ?

**Answer**

ADO.NET is the base data access layer in .NET. The **connected** model uses `SqlConnection`, `SqlCommand` and `SqlDataReader`: a forward-only, read-only stream that holds the connection open while you read; it is fast and memory-light and ideal for large result sets.

The **disconnected** model uses `SqlDataAdapter`, `DataSet` and `DataTable`: the adapter fills an in-memory copy, the connection is released, you edit rows (each tracks its state and original values), and `adapter.Update` pushes the changes back with generated or custom insert, update and delete commands.

DataSets suit older UI binding and offline editing but are heavyweight and untyped unless you use typed datasets. ORMs such as Entity Framework and Dapper sit on top of these types.

Use `ExecuteScalar` for single values, `ExecuteNonQuery` for DML, and `ExecuteReader` for result sets, and always use async variants in web code.

**Real-world example**

```csharp
using var conn = new SqlConnection(cs);
using var cmd = new SqlCommand("SELECT Id, Name FROM Customers WHERE Region = @r", conn);
cmd.Parameters.Add("@r", SqlDbType.NVarChar, 20).Value = region;
await conn.OpenAsync();
using var rd = await cmd.ExecuteReaderAsync();
while (await rd.ReadAsync()) { /* rd.GetInt32(0), rd.GetString(1) */ }
```

**Official documentation**

- [ADO.NET](https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/)

**Keywords:** `ADO.NET, SqlDataReader, DataSet, SqlDataAdapter, connected model, disconnected model, ExecuteScalar`

**Follow-ups:**

-   When would you choose a DataReader over a DataSet?
-   How does a DataSet track concurrency conflicts?
-   Why is Dapper often a good compromise?

## res-legacy-net-002 --- How does ADO.NET connection pooling work, and what causes pool exhaustion?

**question_id:** `res-legacy-net-002`\
**topic_id:** `res-legacy-net`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does ADO.NET connection pooling work, and what causes pool exhaustion?

**Answer**

Opening a physical database connection is expensive, so ADO.NET keeps a **pool** per distinct connection string (and identity). `Open()` takes an idle connection from the pool, and `Close()` or `Dispose()` returns it rather than closing the socket; the default maximum is 100 connections.

If code opens connections and does not close them (missing `using`, an exception path that skips disposal, a `DataReader` left open, long transactions), the pool empties and new requests wait until the timeout, producing "Timeout expired.

The timeout period elapsed prior to obtaining a connection from the pool". Prevention: always wrap connections, commands and readers in `using`, open late and close early, do not hold a connection while calling slow services or while rendering the page, avoid creating connection strings with different text per user (that creates separate pools), and tune `Max Pool Size` only after fixing leaks.

Diagnose with performance counters or `sys.dm_exec_sessions`/`sp_who2` showing many sleeping connections from the app.

**Real-world example**

```csharp
// Pooling is keyed by the exact connection string; Close or Dispose returns the connection to the pool
using (var conn = new SqlConnection(cs))     // "Max Pool Size=100;Connection Timeout=15"
{
    conn.Open();
    // use it briefly
}   // leaked connections (no using, open readers) cause: "timeout expired ... all pooled connections were in use"

SqlConnection.ClearAllPools();   // last resort, e.g. after a failover
```

**Official documentation**

- [Connection pooling](https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/sql-server-connection-pooling)

**Keywords:** `connection pooling, pool exhaustion, using, Max Pool Size, connection leak, sys.dm_exec_sessions`

**Follow-ups:**

-   Why do different connection strings create different pools?
-   How does `async` code affect pool usage?
-   How would you find the code that leaks connections?

## res-legacy-net-003 --- How do you call stored procedures and manage transactions safely from ADO.NET?

**question_id:** `res-legacy-net-003`\
**topic_id:** `res-legacy-net`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you call stored procedures and manage transactions safely from ADO.NET?

**Answer**

Set `CommandType.StoredProcedure`, use **parameters** (never string concatenation, to prevent SQL injection and to allow plan reuse), give each parameter an explicit type and size, and read output parameters and return values after execution.

For multi-statement work use a **local transaction** (`conn.BeginTransaction()`, assign it to each command, `Commit`/`Rollback`) or `TransactionScope`, which can escalate to a distributed transaction (MSDTC) if more than one resource manager or connection is involved, so keep scopes small and on one connection when possible.

Choose the isolation level deliberately and keep transactions short to reduce blocking. Handle `SqlException` by number: deadlock (1205) can be retried, duplicate key (2627, 2601) maps to a business conflict, and timeouts (-2) need investigation, not blind retry.

Benefits of stored procedures are plan reuse, permissions at the procedure level and fewer round trips, but logic spread between the database and the app is harder to test and version, so keep business rules in one place.

**Real-world example**

```csharp
using var conn = new SqlConnection(cs);
conn.Open();
using var tx = conn.BeginTransaction();
try
{
    using var cmd = new SqlCommand("dbo.PlaceOrder", conn, tx) { CommandType = CommandType.StoredProcedure };
    cmd.Parameters.Add("@CustomerId", SqlDbType.Int).Value = customerId;
    var id = (int)cmd.ExecuteScalar();
    tx.Commit();
}
catch { tx.Rollback(); throw; }
```

**Example walkthrough.** If a later write fails, read the earlier row from a separate connection after rollback. Its absence is the evidence that the writes shared a transaction.

**Official documentation**

- [Local transactions](https://learn.microsoft.com/en-us/dotnet/framework/data/adonet/local-transactions)

**Keywords:** `stored procedure, SqlParameter, output parameter, SqlTransaction, TransactionScope, MSDTC, deadlock 1205`

**Follow-ups:**

-   When does `TransactionScope` become distributed?
-   Which SQL errors are safe to retry?
-   What are the downsides of putting business logic in stored procedures?

## res-legacy-net-004 --- How does ASP.NET MVC 5 with Razor work, and how does it differ from ASP.NET Core MVC?

**question_id:** `res-legacy-net-004`\
**topic_id:** `res-legacy-net`\
**difficulty:** `Senior`\
**question_type:** `Comparison`

**Question**

How does ASP.NET MVC 5 with Razor work, and how does it differ from ASP.NET Core MVC?

**Answer**

ASP.NET MVC 5 runs on .NET Framework and IIS through `System.Web`. A request goes through routing (`RouteConfig`, attribute routes), a controller factory, **filters** (authorization, action, result, exception), **model binding and validation** (data annotations, `ModelState`), the action, and a **Razor** view rendered with HTML helpers, partial views and layouts, with bundling and minification through `System.Web.Optimization`.

Configuration is in `Web.config` and `Global.asax`. **ASP.NET Core MVC** is a rewrite: cross-platform, a middleware pipeline, built-in dependency injection, `appsettings.json` and the options pattern, tag helpers and view components, Kestrel hosting, no `System.Web`, much better performance, and side-by-side deployment.

Migrating means replacing `HttpContext.Current`, `Global.asax`, bundling, `Web.config` settings, `HttpModule`/`HttpHandler` code with middleware, and swapping libraries that target only .NET Framework.

Use the .NET Upgrade Assistant and incremental strangler techniques (YARP) for large apps.

**Real-world example**

```csharp
// ASP.NET MVC 5 (System.Web, Global.asax, web.config, IIS only)
public class OrdersController : Controller
{
    public ActionResult Index() => View(db.Orders.ToList());
}
// ASP.NET Core MVC: no System.Web, Program.cs and DI built in, Kestrel, middleware pipeline
public class OrdersController : Controller
{
    private readonly AppDbContext _db;
    public OrdersController(AppDbContext db) => _db = db;
    public async Task<IActionResult> Index() => View(await _db.Orders.ToListAsync());
}
```

**Official documentation**

- [ASP.NET MVC](https://learn.microsoft.com/en-us/aspnet/mvc/)

**Keywords:** `ASP.NET MVC 5, Razor, filters, model binding, Global.asax, System.Web, ASP.NET Core, migration`

**Follow-ups:**

-   What replaces `HttpContext.Current` in Core?
-   How would you run MVC 5 and Core side by side?
-   What are tag helpers?

## res-legacy-net-005 --- How does ASP.NET Web API 2 work (routing, message handlers, OWIN) and how does it differ from Web API in ASP.NET Core?

**question_id:** `res-legacy-net-005`\
**topic_id:** `res-legacy-net`\
**difficulty:** `Senior`\
**question_type:** `Comparison`

**Question**

How does ASP.NET Web API 2 work (routing, message handlers, OWIN) and how does it differ from Web API in ASP.NET Core?

**Answer**

Web API 2 (.NET Framework) offers **attribute routing** (`[Route]`, `[RoutePrefix]`), **content negotiation** with formatters (JSON.NET, XML), `IHttpActionResult` return types, **message handlers** (`DelegatingHandler`, a request/response pipeline similar to middleware), **filters** for authentication, authorisation and exceptions, and it can be self-hosted or hosted on IIS. **OWIN/Katana** decouples the app from `System.Web` with a middleware pipeline (`Startup.Configuration(IAppBuilder)`) used for authentication (cookies, OAuth bearer, OpenID Connect) and SignalR.

ASP.NET Core unifies MVC and Web API into one framework with `ControllerBase`, `[ApiController]` (automatic model validation, binding inference, ProblemDetails), minimal APIs, built-in DI and middleware, `System.Text.Json`, and Kestrel.

Differences to remember when migrating: `HttpResponseMessage` and `IHttpActionResult` become `ActionResult<T>`, `HttpConfiguration` registration becomes `Program.cs`, `ApiController` becomes `ControllerBase`, and message handlers become middleware or filters.

**Real-world example**

```csharp
// Web API 2: attribute routing and a message handler, hosted by OWIN
public class ApiKeyHandler : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage req, CancellationToken ct)
    {
        if (!req.Headers.Contains("X-Api-Key")) return req.CreateResponse(HttpStatusCode.Unauthorized);
        return await base.SendAsync(req, ct);
    }
}
config.MapHttpAttributeRoutes();
config.MessageHandlers.Add(new ApiKeyHandler());
// ASP.NET Core: the same idea is middleware (app.Use) or endpoint filters; controllers return IActionResult.
```

**Official documentation**

- [ASP.NET Web API](https://learn.microsoft.com/en-us/aspnet/web-api/)

**Keywords:** `Web API 2, attribute routing, DelegatingHandler, OWIN, Katana, content negotiation, ApiController, migration`

**Follow-ups:**

-   How would you convert a `DelegatingHandler` to Core?
-   How was authentication configured in OWIN?
-   What does `[ApiController]` do automatically?

## res-legacy-net-006 --- How do Entity Framework 6 and EF Core differ, and what must change when migrating?

**question_id:** `res-legacy-net-006`\
**topic_id:** `res-legacy-net`\
**difficulty:** `Senior`\
**question_type:** `Comparison`

**Question**

How do Entity Framework 6 and EF Core differ, and what must change when migrating?

**Answer**

EF6 targets .NET Framework (and runs on .NET Core 3.0+ in compatibility mode) with an EDMX designer or Code First; EF Core is a rewrite that is lighter, faster, cross-platform and actively developed.

Differences: **no EDMX** in Core, no automatic lazy loading unless you add proxies, **no implicit many-to-many** until EF Core 5 (now supported with skip navigations), **different query translation** (client evaluation is restricted, so some LINQ that silently ran in memory now throws), split queries and `AsNoTrackingWithIdentityResolution`, global query filters, owned types, value converters, compiled queries, bulk `ExecuteUpdate`/`ExecuteDelete`, and different migration tooling (`dotnet ef`) and model-building APIs (`OnModelCreating` Fluent API changes, `HasKey`, `HasColumnType`).

Migration plan: switch to Code First or reverse-engineer the model, run tests, rewrite the queries that fail translation, review performance with logging, and consider moving gradually through the **EF6-on-.NET-Core** bridge before porting fully.

Existing migrations history cannot be reused unchanged.

**Real-world example**

```csharp
// EF6                                           // EF Core
public class Ctx : DbContext                     public class Ctx : DbContext {
{ public Ctx() : base("name=Default") {}           public Ctx(DbContextOptions<Ctx> o) : base(o) {}
  public DbSet<Order> Orders { get; set; } }       public DbSet<Order> Orders => Set<Order>(); }
// Changes to plan for: configuration moves to DI, EDMX and ObjectContext are gone, lazy loading is opt-in,
// Include syntax and many-to-many mapping differ, and some queries translate differently (test them).
```

**Official documentation**

- [Porting from EF6](https://learn.microsoft.com/en-us/ef/efcore-and-ef6/porting/)

**Keywords:** `EF6, EF Core, EDMX, lazy loading, query translation, global query filters, migration, ExecuteUpdate`

**Follow-ups:**

-   Why do some LINQ queries fail in EF Core that worked in EF6?
-   How do you port an EDMX model?
-   How do you test that results are unchanged after the move?

## res-legacy-net-007 --- How did AJAX work in ASP.NET Web Forms (UpdatePanel, ScriptManager, page methods) and in jQuery, and how would you modernise it?

**question_id:** `res-legacy-net-007`\
**topic_id:** `res-legacy-net`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Scenario`

**Question**

How did AJAX work in ASP.NET Web Forms (UpdatePanel, ScriptManager, page methods) and in jQuery, and how would you modernise it?

**Answer**

In Web Forms, **UpdatePanel** with `ScriptManager` performs **partial-page postbacks**: the browser still submits the whole form including **ViewState**, the server runs the full page lifecycle, and only the HTML of the updated panels is sent back and swapped in.

It is easy to adopt but heavy, couples UI to the lifecycle, can lose client-side state and breaks scripts bound to replaced elements (re-bind after `endRequest`). **Page methods** and `[WebMethod]` endpoints or ASMX/WCF services return JSON without the page lifecycle and are called with `$.ajax` or `fetch`. jQuery `$.ajax` calls to MVC actions or Web API give much leaner payloads.

Modernise by moving data operations to JSON APIs (Web API or Core), replacing `UpdatePanel` areas with small client components (Vue, Angular, or plain `fetch`), shrinking ViewState (disable it where unused), and protecting endpoints with anti-forgery or token authentication and validation.

Add progress and error handling for each call, because the postback model hid network errors.

**Real-world example**

```js
// Old: UpdatePanel posts the whole form and the server re-renders the panel
// Modern: call a JSON endpoint and update only what changed
const res = await fetch("/api/orders/42/status", {
  method: "POST",
  headers: { "Content-Type": "application/json", "RequestVerificationToken": token },
  body: JSON.stringify({ status: "Shipped" })
});
if (!res.ok) { showError(await res.text()); return; }   // the postback model hid network errors
document.getElementById("status").textContent = (await res.json()).status;
```

**Official documentation**

- [ASP.NET Web Forms](https://learn.microsoft.com/en-us/aspnet/web-forms/)

**Keywords:** `UpdatePanel, ScriptManager, partial postback, ViewState, WebMethod, $.ajax, fetch, modernisation`

**Follow-ups:**

-   Why does an UpdatePanel still send the entire ViewState?
-   How do you secure a page method against CSRF?
-   How do you migrate one UpdatePanel at a time?

## res-legacy-net-008 --- Why were Silverlight and AngularJS retired, and how do you migrate applications built on them?

**question_id:** `res-legacy-net-008`\
**topic_id:** `res-legacy-net`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

Why were Silverlight and AngularJS retired, and how do you migrate applications built on them?

**Answer**

**Silverlight** depended on a browser plug-in; modern browsers dropped plug-in (NPAPI) support, mobile never supported it, and Microsoft ended support on **12 October 2021**. **AngularJS (1.x)** reached end of life on **31 December 2021** (a long-term-support extension ended then), meaning no more security fixes, and it cannot be used with modern tooling. Both are risks for security and hiring. A migration approach: **inventory and prioritise** screens by usage and risk; move the business logic that lives in the client or in WCF/RIA services into a proper API (ASP.NET Core Web API) first; then rebuild UI screens in a supported framework (Angular, React, Vue, or Blazor WebAssembly for teams that want to stay in C# and XAML-like thinking). For AngularJS, **`ngUpgrade`** lets Angular and AngularJS run in one hybrid app, and you convert component by component (`downgradeComponent`/`upgradeModule`), starting with leaf components and services. Keep behaviour tests (end-to-end) as the safety net, run the old and new screens side by side behind a flag, and retire the old ones when the traffic is gone.

**Real-world example**

```text
Silverlight   Plugin removed from browsers (end of support 2021). Migrate to HTML5: Blazor WebAssembly, Angular, React or WPF/WinUI.
AngularJS     End of life in January 2022. Migrate to Angular with ngUpgrade (run both side by side) or rewrite by feature.
Approach      Inventory screens and services, extract the business logic into APIs first, migrate vertical slices,
              keep the old and new UI running together behind a reverse proxy until the last page moves.
```

**Worked example.** Inventory the browser features and dependencies each legacy screen requires before choosing its replacement.

**Official documentation**

- [AngularJS support](https://docs.angularjs.org/misc/version-support-status)

**Keywords:** `Silverlight, AngularJS, end of life, ngUpgrade, hybrid app, Blazor WebAssembly, WCF RIA services, strangler`

**Follow-ups:**

-   How do you migrate shared services in a hybrid AngularJS and Angular app?
-   What can you do with a Silverlight screen no one is willing to rewrite?
-   How do you decide between Angular and Blazor for the replacement?


## res-legacy-net-incident-01 --- A classic ASP.NET request deadlocks on a task

**question_id:** `res-legacy-net-incident-01`\
**topic_id:** `res-legacy-net`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A classic ASP.NET request deadlocks on a task. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
var data=LoadAsync().Result;
```

**Answer**

**What happens.** In classic ASP.NET (System.Web), requests run with an `AspNetSynchronizationContext` that allows only one thread in the request context at a time. `.Result` blocks that thread waiting for `LoadAsync`. When `LoadAsync`'s `await` completes, its continuation tries to resume on the request context, which is held by the blocked thread. Each waits for the other, and the request hangs until it times out.

**Fix.** Go async all the way: make the controller action `async Task<ActionResult>` and `await LoadAsync()`. In library code, `ConfigureAwait(false)` avoids capturing the context and makes it more robust, but it doesn't fix callers that block.

**Watch for.** ASP.NET Core has no synchronization context, so this exact deadlock doesn't happen there, but blocking still causes thread pool starvation. `Task.Run(() => LoadAsync()).Result` "works" but wastes threads. The regression test: run the action in a test with a single-threaded synchronization context and a timeout, and assert it completes.

**Real-world example** — corrected fragment

```csharp
var data=await LoadAsync();
```

**Regression check** — Run with a context-bound incomplete operation. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Async/await best practices (don't block on async code)](https://learn.microsoft.com/en-us/archive/msdn-magazine/2013/march/async-await-best-practices-in-asynchronous-programming)
- [ConfigureAwait FAQ](https://devblogs.microsoft.com/dotnet/configureawait-faq/)

**Keywords:** `Legacy .NET Data Access and Web Stack: ADO.NET, MVC 5, Web API 2, EF6, Silverlight and AngularJS, scenario, deadlocks, task`

**Follow-ups:**

- What changes if the library runs under ASP.NET Core?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Resume-Based Scenarios: Scheduling, Archiving, Cloud Migration, AI Tooling and Test Automation
**topic_id:** `res-scenarios`
**priority:** `Core`

## res-scenarios-001 --- How would you design a production-time estimation and scheduling system like PMPM?

**question_id:** `res-scenarios-001`\
**topic_id:** `res-scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `System Design / Scenario`

**Question**

How would you design a production-time estimation and scheduling system like PMPM, which estimates the total production time and records manufacturing and delivery milestones?

**Answer**

**Model the domain**: orders, products with a **bill of operations** (routing), work centres with capacity and calendars (shifts, holidays), setup and run times, and dependencies between operations. **Estimate** by walking the dependency graph: each operation's earliest start is the maximum of its predecessors' finish times and its work centre's availability; the **critical path** gives the minimum lead time, and delivery adds transport time. **Schedule** with forward scheduling (start now, find the finish) or backward scheduling (from the due date, find the latest start), then resolve capacity conflicts with simple priority rules (earliest due date, critical ratio) or constraint solvers if needed. Keep the scheduling logic **pure and deterministic** (a domain service with no I/O) so it is unit-testable with tables of inputs and expected plans. Expose it as an ASP.NET Core API that accepts a scenario and returns a plan, store actual milestones to compare plan with reality, and recalculate when a delay is recorded. Cache static master data, make long recalculations asynchronous with a background job, store results as versioned snapshots, and show the plan in an Angular Gantt-style UI.

**Real-world example**

```text
Inputs        Machine, material, mould, order quantity, set-up and cycle times, shift calendar, maintenance windows
Estimator     time = setup + (quantity x cycle time) / efficiency, with historical efficiency per machine and product
Scheduler     Forward scheduling by priority and due date, rebuild on change, flag conflicts instead of hiding them
Architecture  Web UI -> API -> scheduling worker (queue) -> relational DB; audit every manual override
Risks         Bad master data, optimistic estimates, long recalculation: cache and recalculate incrementally
```

**Worked example.** Compare an estimate with observed completion time for a small and a large batch. Fixed setup time affects the smaller batch more.

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `scheduling, critical path, forward scheduling, backward scheduling, bill of operations, capacity, domain service, deterministic`

**Follow-ups:**

-   How do you handle a delay on one operation?
-   How would you test the algorithm?
-   When would an optimisation solver (OR-Tools) be justified?

## res-scenarios-002 --- How would you design a data archiving platform like Viewbox for legacy systems under legal retention rules?

**question_id:** `res-scenarios-002`\
**topic_id:** `res-scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `System Design / Scenario`

**Question**

How would you design a data archiving platform like Viewbox that preserves data from legacy systems in compliance with legal storage requirements?

**Answer**

The priorities are **integrity, retention, and read-only access** over time. Pipeline: **extract** from each legacy source (database exports, files, ERP tables) with connectors, **validate** (row counts, checksums, referential checks), **transform** into a stable, documented archive format (normalised tables plus the original structure and metadata, so the data stays understandable without the old system), and **load** into immutable storage (write-once, WORM blob or database with restricted write access).

Keep an **audit trail** of every import and access, hash the data to prove it has not changed, and apply **retention policies** per data class with legal-hold support and defensible deletion when the period ends.

Provide a read-only **search and reporting** layer with fine-grained permissions (for auditors and tax authorities), data export in standard formats, and encryption at rest and in transit.

Design for **long-term readability**: avoid proprietary formats, version the schema, and test restores regularly. In .NET, use an ASP.NET Web API and background workers for imports, MySQL or SQL Server for the archive catalogue, and queue-based processing so large loads can resume after failure.

**Real-world example**

```text
Ingest        Extract from the legacy system into immutable files plus metadata (checksum, source, extract date)
Store         Write-once storage (WORM / immutable blob), encrypted, in a retention-aware folder structure
Retention     Policy per document class: keep 10 years, then review, legal hold overrides deletion
Search        Index metadata and OCR text separately from the files; read-only viewer with access audit
Proof         Reconcile row counts and hashes after every load; keep the migration report as evidence
```

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `data archiving, retention policy, legal hold, immutability, WORM, audit trail, checksums, ETL, read-only access`

**Follow-ups:**

-   How do you prove to an auditor that archived data has not been altered?
-   How do you handle a legacy schema nobody understands?
-   How do you delete data when the retention period expires?

## res-scenarios-003 --- How would you plan a phased migration of VMs, databases, a corporate website and file storage from on-premises to Azure?

**question_id:** `res-scenarios-003`\
**topic_id:** `res-scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

How would you plan a phased migration of VMs, databases, a corporate website and file storage from on-premises to Azure?

**Answer**

**Discover and assess** first: inventory servers, dependencies and traffic with Azure Migrate, check database compatibility (Data Migration Assistant), and estimate cost. Build the **landing zone**: subscription and resource-group structure, networking (VNet, VPN or ExpressRoute), identity (Entra ID, RBAC), policies, monitoring and backup. Group workloads into **waves**, starting with low-risk ones: (1) file storage with AzCopy or Azure File Sync, (2) the corporate website (App Service or a VM, with DNS TTL lowered before cutover), (3) databases via backup/restore, DMS online migration or transactional replication into Azure SQL Managed Instance or Azure SQL Database, (4) VMs by lift-and-shift with Azure Site Recovery or Migrate replication, then modernise later. For each wave: run a pilot, **test** in Azure, schedule a cutover window, keep the source intact as the rollback path, validate (data checks, performance, security), then decommission after a stabilisation period. Automate the repeatable steps with PowerShell, ARM or Bicep templates and the CI/CD pipeline, and communicate downtime and responsibilities to the business.

**Real-world example**

```text
Phase 0  Discover: inventory VMs, dependencies, databases, sizes, licences (Azure Migrate)
Phase 1  Landing zone: network, identity, policy, monitoring, cost controls
Phase 2  Files and website: storage sync, static content to Blob/CDN, web app to App Service
Phase 3  Databases: Azure DMS or backup/restore, continuous sync, cut over in a maintenance window
Phase 4  VMs: replicate (Azure Site Recovery), test failover, cut over, keep a rollback path
Phase 5  Optimise: right-size, reservations, decommission on-premises
```

**Worked example.** Move one workflow behind a routing switch. Rehearse returning traffic to the old path before migrating the next workflow.

**Official documentation**

- [Cloud Adoption Framework — migration readiness](https://learn.microsoft.com/en-us/azure/cloud-adoption-framework/migration/readiness-discovery-inventory)

**Keywords:** `Azure Migrate, landing zone, waves, DMS, Azure Site Recovery, AzCopy, cutover, rollback, lift and shift`

**Follow-ups:**

-   How do you migrate a large database with minimal downtime?
-   How do you handle on-premises dependencies that cannot move yet?
-   How do you control cost after migrating?

## res-scenarios-004 --- How do you use AI coding assistants such as Claude Code, GitHub Copilot and Devin to analyse and change a large legacy codebase responsibly?

**question_id:** `res-scenarios-004`\
**topic_id:** `res-scenarios`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

How do you use AI coding assistants such as Claude Code, GitHub Copilot and Devin to analyse and change a large legacy codebase responsibly?

**Answer**

Use each tool for what it is good at. **Copilot** (inline completion and chat) speeds up routine code and tests inside the IDE; **agentic tools such as Claude Code** read many files, run commands and tests, and can map unfamiliar code (entry points, call chains, data flow), explain a stack trace, and propose multi-file changes; **Devin-style autonomous agents** take a ticket and produce a pull request, which needs the strictest review.

A responsible workflow: give the agent **context** (a project instruction file describing architecture, conventions, how to build and test), start with read-only exploration and ask for a written plan, make small scoped changes on a branch, require **tests** (characterisation tests around legacy behaviour before refactoring), run the build and the suite, and review every diff as if a junior wrote it.

Guardrails: never paste secrets or customer data, check organisational policy on code leaving the network, restrict tool permissions and network access, treat content from tickets or web pages as untrusted input, and own the result: the engineer is accountable for correctness and licence compliance.

You can extend the tools with **custom skills, sub-agents and MCP servers** (for example Azure DevOps) to encode team procedures such as bug triage. Measure value (time to fix, defect rate, review effort), not volume of code.

**Real-world example**

```text
1. Give the assistant context: architecture notes, build and test commands, coding standards (a CLAUDE.md or similar)
2. Ask for analysis first (map the module, list callers, find dead code); read the answers against the code
3. Change in small steps, one commit per step, with tests run after each (characterisation tests for legacy code)
4. Review every diff yourself; never paste secrets or customer data; use enterprise tools with data controls
5. Keep humans responsible for design, security and merge decisions
```

**Official documentation**

- [Copilot best practices](https://docs.github.com/en/copilot/get-started/best-practices)

**Keywords:** `Claude Code, GitHub Copilot, Devin, agentic coding, characterisation tests, MCP, skills, guardrails, code review`

**Follow-ups:**

-   How do you verify AI-proposed changes in code you do not understand?
-   What tasks should you not delegate to an agent?
-   How would you build a reusable skill for a team procedure?

## res-scenarios-005 --- How would you design a maintainable Selenium test suite for a legacy web application?

**question_id:** `res-scenarios-005`\
**topic_id:** `res-scenarios`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

How would you design a maintainable Selenium test suite for a legacy web application, and how does it compare with Playwright?

**Answer**

Use **Selenium WebDriver** (C# with NUnit or xUnit) and keep tests maintainable with the **Page Object pattern**: each page or component class exposes intention-revealing methods (`LoginAs`, `SearchCase`) and hides locators, so a UI change is fixed in one place.

Prefer stable locators (`data-testid` or ids; with Web Forms set `ClientIDMode="Static"` or locate by a stable suffix because generated ids change), avoid brittle XPath and index-based selectors, and use **explicit waits** (`WebDriverWait` with `ExpectedConditions`) rather than `Thread.Sleep`, since legacy postbacks and UpdatePanels make timing unpredictable.

Make tests independent: create their own data through API calls or database seeds, clean up afterwards, and never depend on order. Run in headless mode on CI (Selenium Grid or cloud providers for browser coverage), capture screenshots and logs on failure, retry only known infrastructure flakiness, and keep the suite **small and focused on critical journeys** because UI tests are slow; cover business rules with unit and API tests (the test pyramid). **Playwright** adds auto-waiting, tracing, built-in parallelism and multi-browser support, so it is often more reliable for new work, but Selenium remains common in established enterprise suites and has broad language and grid support.

**Real-world example**

```csharp
// Page Object keeps selectors in one place; tests read like the user journey
public class LoginPage(IWebDriver driver)
{
    private By User => By.Id("username");
    private By Submit => By.CssSelector("[data-test=login]");
    public OrdersPage SignIn(string name, string password)
    {
        driver.FindElement(User).SendKeys(name);
        driver.FindElement(By.Id("password")).SendKeys(password);
        driver.FindElement(Submit).Click();
        return new OrdersPage(driver);
    }
}
// Use explicit waits (WebDriverWait), data-test attributes, isolated test data and parallel-safe tests.
```

**Official documentation**

- [Selenium testing practices](https://www.selenium.dev/documentation/test_practices/)

**Keywords:** `Selenium, Page Object, WebDriverWait, explicit waits, flaky tests, test pyramid, Selenium Grid, Playwright`

**Follow-ups:**

-   How do you reduce flakiness in a postback-heavy application?
-   How do you handle test data and authentication?
-   When would you migrate a Selenium suite to Playwright?

## res-scenarios-006 --- How would you triage a production bug by correlating the bug report, logs and the code, and what makes a root-cause analysis credible?

**question_id:** `res-scenarios-006`\
**topic_id:** `res-scenarios`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

How would you triage a production bug by correlating the bug report, logs and the code, and what makes a root-cause analysis credible?

**Answer**

Work from evidence to hypothesis. (1) **Understand the report**: expected vs actual behaviour, who, when, which tenant or case, build version, and how to reproduce. (2) **Collect runtime evidence** for that time window: application logs, ELMAH or similar error logs, database log tables, APM traces (Datadog, New Relic, Application Insights), and correlate by timestamp, user, request or correlation id. (3) **Trace the stack** to the exact code and read the lines, callers and recent changes (`git blame`, `git log`, linked pull requests). (4) **Form hypotheses** and test them: reproduce locally or in a lower environment, add a failing test, check data conditions (nulls, duplicates, encoding, time zones). (5) **Write the finding**: root cause, evidence (log lines, code reference), impact, scope (who else is affected), proposed fix and test, and the confidence level, separating facts from assumptions.

A credible analysis can be verified by someone else from the evidence, and distinguishes the **trigger** from the **underlying defect**. After the fix, add monitoring or a regression test so the class of issue is caught earlier.

**Real-world example**

```text
Report     Orders page shows a 500 for tenant 42 since build 1.8.3
Logs       14:02:11 System.NullReferenceException at OrderMapper.Map(Order o) line 88  (ELMAH id 7f3c...)
Code       Line 88 reads o.Customer.Address.City; git blame: change in PR 512 removed the default address
Hypothesis Tenant 42 has customers without an address
Evidence   SELECT COUNT(*) FROM Customers WHERE TenantId = 42 AND AddressId IS NULL  -> 17
Fix        Null-safe mapping plus a regression test; add an alert on this exception
Confidence High (reproduced locally with the failing record)
```

**Official documentation**

- [Postmortem culture](https://sre.google/sre-book/postmortem-culture/)

**Keywords:** `bug triage, root cause analysis, ELMAH, correlation id, logs, git blame, reproduction, regression test`

**Follow-ups:**

-   How do you handle a bug you cannot reproduce?
-   How do you decide whether a hotfix or a proper fix is needed?
-   How do you communicate a root cause to non-technical stakeholders?

## res-scenarios-incident-01 --- An interview panel challenges a migration claim

**question_id:** `res-scenarios-incident-01`\
**topic_id:** `res-scenarios`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An interview panel challenges a migration claim. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
coverage = migrated_rows / source_rows
```

**Answer**

**What happens.** You claim "we migrated 4 million rows with 100 % accuracy", and the panel asks how you know. If the only evidence is equal row counts, the claim doesn't hold: counts can match while values are truncated, encodings are corrupted, dates shift by a time zone, or a duplicate hides a missing row.

**What to do first.** Explain your actual reconciliation method and your role in it. For example: compare row counts per table *and* key sets (rows missing on either side), compare checksums or hashes of normalised column values per key, run business-level checks (balances, totals per customer), and sample records manually. Show how exceptions were handled: logged, investigated, fixed and re-run.

**Show the outcome.** Give anonymised, specific numbers ("38 mismatches found in the dry run, all from a date-format issue, fixed before cutover, zero in production"). Be precise about what you did and what the team did. Admitting a limit ("we didn't compare audit columns") is more credible than claiming perfection.

**Real-world example** — corrected fragment

```text
mismatch = source_by_id.keys() ^ target_by_id.keys()
```

**Regression check** — Change one amount with equal counts and add a field-level comparison. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Modernizing .NET apps](https://learn.microsoft.com/en-us/dotnet/architecture/modernize-with-azure-containers/)

**Keywords:** `Resume-Based Scenarios: Scheduling, Archiving, Cloud Migration, AI Tooling and Test Automation, scenario, migration, claim`

**Follow-ups:**

- What changes if customer data cannot leave production?
- Which outcome would you revisit with the team a week later?
