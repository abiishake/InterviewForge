# TOPIC --- Language Fundamentals: C# Depth, VB.NET, Python and PowerShell
**topic_id:** `lang-essentials`
**priority:** `Core`

## lang-essentials-001 --- What is reflection in .NET, what is it used for and what does it cost?

**question_id:** `lang-essentials-001`\
**topic_id:** `lang-essentials`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is reflection in .NET, what is it used for and what does it cost?

**Answer**

**Reflection** inspects and uses type metadata at run time: `typeof(T).GetProperties()`, `Activator.CreateInstance`, `MethodInfo.Invoke`, reading custom attributes. It powers dependency injection, serializers, ORMs, test frameworks and plugin loading. Costs: slower than direct calls (mitigate by caching `PropertyInfo`/delegates, compiled expressions or `Delegate.CreateDelegate`), no compile-time safety, and trimming/AOT problems because the linker cannot see dynamic usage. In modern .NET prefer **source generators** (System.Text.Json source gen, `LoggerMessage`, regex) for startup speed and AOT compatibility.

**Real-world example** — caching a reflection lookup and replacing it with a compiled delegate.

```csharp
static readonly ConcurrentDictionary<Type, PropertyInfo[]> Cache = new();
static PropertyInfo[] Props(Type t) => Cache.GetOrAdd(t, x => x.GetProperties(BindingFlags.Public | BindingFlags.Instance));

// Faster than PropertyInfo.GetValue in a hot loop: build a delegate once
var prop = typeof(Order).GetProperty(nameof(Order.Total))!;
var getter = (Func<Order, decimal>)Delegate.CreateDelegate(typeof(Func<Order, decimal>), prop.GetGetMethod()!);
decimal total = getter(order);
```

**Official documentation**

- [Reflection in .NET](https://learn.microsoft.com/en-us/dotnet/fundamentals/reflection/overview)

**Keywords:** `reflection, Type, attributes, Activator, source generators, AOT, trimming`

**Follow-ups:**

-   How do you speed up repeated reflection calls?
-   Why does reflection break trimming?
-   What replaces reflection in System.Text.Json?

## lang-essentials-002 --- Where do Python and PowerShell fit in a .NET developer's toolbox, and when is VB.NET knowledge still needed?

**question_id:** `lang-essentials-002`\
**topic_id:** `lang-essentials`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

Where do Python and PowerShell fit in a .NET developer's toolbox, and when is VB.NET knowledge still needed?

**Answer**

**PowerShell** is object-pipeline automation for Windows, Azure (`Az` module) and CI scripts: deployments, IIS/app-pool configuration, bulk admin tasks; it works with .NET objects directly and can load assemblies. **Python** is the go-to for quick data scripts, glue, tooling and AI/ML work (calling LLM APIs, notebooks, data cleanup). **VB.NET** is mostly maintenance knowledge: many enterprise Web Forms/WCF systems are VB, so read it fluently, know the syntax differences (`Dim`, `Handles`, `ByRef`, `Option Strict`) and migrate gradually to C# (shared assemblies, strangler approach). Use the right tool: .NET for products, PowerShell/Python for automation.

**Real-world example** — a PowerShell snippet that recycles an IIS app pool and lists Azure resources.

```powershell
Import-Module WebAdministration
Restart-WebAppPool -Name "ShopApi"
Get-Website | Where-Object State -eq 'Stopped' | Start-Website

Connect-AzAccount -Identity
Get-AzResource -ResourceGroupName rg-shop-prod | Select-Object Name, ResourceType, Location
```

**Official documentation**

- [Python tutorial](https://docs.python.org/3/tutorial/)
- [PowerShell language](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_language_keywords)
- [Visual Basic](https://learn.microsoft.com/en-us/dotnet/visual-basic/)
- [C# language reference](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/)

**Keywords:** `PowerShell, Python, VB.NET, automation, Az module, legacy, scripting`

**Follow-ups:**

-   How would you automate an app-pool recycle?
-   How do you call Python from a .NET service?
-   How do you migrate VB.NET to C# safely?


## lang-essentials-incident-01 --- A record copy updates the original tags

**question_id:** `lang-essentials-incident-01`\
**topic_id:** `lang-essentials`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A record copy updates the original tags. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
var copy=source with {}; copy.Tags.Add(tag);
```

**Answer**

**What happens.** A `with` expression copies a record *shallowly*: it copies each property's value, and for a `List<string>` that value is a reference. `copy.Tags` and `source.Tags` are the same list, so adding a tag to the copy also changes the original. Records look immutable, but only their own properties are; the objects they reference are not.

**Fix.** Give the copy its own list: `source with { Tags = [..source.Tags, tag] }`. Even better, type the property as an immutable collection (`ImmutableArray<string>` or `IReadOnlyList<string>` backed by a new array) so it can't be mutated in place at all.

**Watch for.** Record equality is shallow as well: two records with different `List` instances holding the same tags are *not* equal, because `List<T>` uses reference equality. If value equality matters, use a collection type with structural equality or override `Equals`. The regression test: copy, add a tag to the copy, and assert the original's tag count is unchanged.

**Real-world example** — corrected fragment

```csharp
var copy=source with { Tags=[..source.Tags,tag] };
```

**Regression check** — Verify the original list length stays fixed. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [C# language reference](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/)

**Keywords:** `Language Fundamentals: C# Depth, VB.NET, Python and PowerShell, scenario, original, tags`

**Follow-ups:**

- What changes if tag elements are mutable objects?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Architecture Patterns: Hexagonal, Modular Monolith, Gateway and Outbox
**topic_id:** `dotnet-architecture`
**priority:** `Core`

## dotnet-architecture-001 --- What is Hexagonal (Ports and Adapters) architecture and how does it differ from Clean Architecture?

**question_id:** `dotnet-architecture-001`\
**topic_id:** `dotnet-architecture`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

What is Hexagonal (Ports and Adapters) architecture and how does it differ from Clean Architecture?

**Answer**

Hexagonal architecture puts the **domain/application core** in the centre with **ports** (interfaces the core defines, inbound for use cases and outbound for persistence, messaging, clock) and **adapters** (controllers, EF repositories, message publishers) that implement or call them; dependencies point inward. **Clean Architecture** is the same idea with named concentric layers (Entities, Use Cases, Interface Adapters, Frameworks) and the dependency rule.

They are close cousins: Hexagonal stresses symmetry of inbound/outbound ports, Clean stresses layering. Benefit: the core is testable without infrastructure and technology can be replaced.

Cost: more interfaces and mapping, so avoid it for trivial CRUD.

**Real-world example** — ports and adapters in C#: the core defines the port, infrastructure adapts it.

```csharp
// Core (no framework references)
public interface IOrderRepository { Task<Order?> FindAsync(OrderId id, CancellationToken ct); Task SaveAsync(Order order, CancellationToken ct); }
public sealed class PlaceOrderHandler(IOrderRepository orders, IClock clock)
{
    public async Task HandleAsync(PlaceOrder cmd, CancellationToken ct) { var o = Order.Place(cmd, clock.Now); await orders.SaveAsync(o, ct); }
}
// Adapter (Infrastructure)
public sealed class EfOrderRepository(ShopDb db) : IOrderRepository { /* EF Core implementation */ }
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `hexagonal, ports and adapters, clean architecture, dependency rule, domain, testability`

**Follow-ups:**

-   Where do DTOs and mapping live?
-   How does it affect testing?
-   When is it overkill?

## dotnet-architecture-002 --- When is a modular monolith better than microservices, and how do you keep module boundaries honest?

**question_id:** `dotnet-architecture-002`\
**topic_id:** `dotnet-architecture`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

When is a modular monolith better than microservices, and how do you keep module boundaries honest?

**Answer**

A **modular monolith** is one deployable with strongly separated modules (each owning its data, exposing a narrow public API or events). It gives most of the design benefits of microservices without distributed-systems costs (network failures, data consistency, deployment orchestration), ideal for small teams or domains still being discovered, and it can be split later along proven boundaries.

Keep boundaries honest with separate projects per module, internal visibility, architecture tests (`NetArchTest`, ArchUnitNET) that forbid cross-module references, one schema per module with no cross-module joins, and integration through contracts or in-process events.

**Real-world example** — an architecture test that stops one module referencing another's internals.

```csharp
[Fact]
public void Billing_must_not_depend_on_Shipping_internals()
{
    var result = Types.InAssembly(typeof(BillingModule).Assembly)
        .That().ResideInNamespace("Shop.Billing")
        .ShouldNot().HaveDependencyOn("Shop.Shipping.Internal")
        .GetResult();
    Assert.True(result.IsSuccessful, string.Join(", ", result.FailingTypeNames ?? []));
}
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `modular monolith, bounded context, module boundaries, architecture tests, NetArchTest, microservices`

**Follow-ups:**

-   How do you split a module into a service later?
-   How do modules share data?
-   What do architecture tests check?

## dotnet-architecture-003 --- What are the API Gateway, Outbox and idempotent consumer patterns, and why do they appear together in microservices?

**question_id:** `dotnet-architecture-003`\
**topic_id:** `dotnet-architecture`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

What are the API Gateway, Outbox and idempotent consumer patterns, and why do they appear together in microservices?

**Answer**

An **API Gateway** is the single entry for clients: routing, authentication, rate limiting, aggregation (YARP, Ocelot, APIM). The **Outbox** pattern solves the dual-write problem: the service writes business data and an outbox row in the *same transaction*, and a relay publishes outbox rows to the broker, guaranteeing at-least-once publication.

Because delivery is at-least-once, consumers must be **idempotent**: record processed message ids (inbox table or unique constraint) or make operations naturally repeatable, so duplicates have no extra effect.

Together they give reliable, eventually consistent flows across services without distributed transactions.

**Real-world example** — an outbox write in the same transaction and an idempotent consumer with a unique constraint.

```csharp
await using var tx = await db.Database.BeginTransactionAsync(ct);
db.Orders.Add(order);
db.Outbox.Add(new OutboxMessage(Guid.NewGuid(), nameof(OrderPlaced), JsonSerializer.Serialize(new OrderPlaced(order.Id))));
await db.SaveChangesAsync(ct);
await tx.CommitAsync(ct);                                   // a relay publishes pending outbox rows afterwards

// Consumer: ProcessedMessages has a unique index on MessageId, so a duplicate delivery fails fast and is skipped
try { db.ProcessedMessages.Add(new(msg.MessageId)); await db.SaveChangesAsync(ct); await HandleAsync(msg); }
catch (DbUpdateException) { /* already processed */ }
```

**Official documentation**

- [Cloud design patterns](https://learn.microsoft.com/en-us/azure/architecture/patterns/)

**Keywords:** `API Gateway, outbox, inbox, idempotent consumer, dual write, at-least-once, YARP`

**Follow-ups:**

-   How do you relay outbox rows without duplicates?
-   Where do you store processed message ids?
-   Gateway versus BFF?


## dotnet-architecture-incident-01 --- A command handler publishes before commit

**question_id:** `dotnet-architecture-incident-01`\
**topic_id:** `dotnet-architecture`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A command handler publishes before commit. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
await bus.PublishAsync(evt); await db.SaveChangesAsync(ct);
```

**Answer**

**What happens.** The handler publishes the event to the bus and then saves to the database. If `SaveChangesAsync` fails (validation, concurrency conflict, database down), subscribers have already reacted to an order that doesn't exist: emails sent, stock reserved. Reversing the order doesn't help either: if the save succeeds and the publish fails, the event is lost.

**Fix.** Use the transactional outbox pattern. Write the event to an outbox table in the *same* database transaction as the business change (`db.PendingEvents.Add(evt); await db.SaveChangesAsync(ct);`). A separate dispatcher reads committed outbox rows, publishes them and marks them sent. Either both the change and the event are stored, or neither is.

**Watch for.** The dispatcher can publish an event more than once (crash after publish, before marking sent), so consumers must be idempotent, deduplicating by event ID. Order matters for some consumers, so dispatch in sequence per aggregate. Libraries such as MassTransit, NServiceBus and Wolverine implement this. The regression test: make `SaveChangesAsync` throw and assert nothing was published, then succeed and assert the outbox contains the event.

**Real-world example** — corrected fragment

```csharp
db.PendingEvents.Add(evt); await db.SaveChangesAsync(ct);
```

**Regression check** — Force commit failure and assert no visible event. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Azure Architecture Center — transactional outbox](https://learn.microsoft.com/en-us/azure/architecture/databases/guide/transactional-outbox-cosmos)

**Keywords:** `Architecture Patterns: Hexagonal, Modular Monolith, Gateway and Outbox, scenario, before, commit`

**Follow-ups:**

- What changes if the dispatcher sends twice?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Legacy .NET Expertise: Web Forms, MVC, ADO.NET, WCF and Stored Procedures
**topic_id:** `legacy-expertise`
**priority:** `Strong`

## legacy-expertise-001 --- How do you explain ASP.NET Web Forms' page lifecycle and ViewState, and how do you modernise such an app incrementally?

**question_id:** `legacy-expertise-001`\
**topic_id:** `legacy-expertise`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

How do you explain ASP.NET Web Forms' page lifecycle and ViewState, and how do you modernise such an app incrementally?

**Answer**

Web Forms is event-driven and stateful on top of stateless HTTP: each request runs the page lifecycle (Init, Load, control events, PreRender, Render), and **ViewState**/control state round-trips in a hidden field to rebuild controls, which can bloat pages and slow responses.

Modernise by the **strangler fig** pattern: put a proxy (YARP/IIS rewrite) in front, move pages or features one by one to ASP.NET Core MVC/Razor or an SPA calling new APIs, extract business logic from code-behind into class libraries targeting .NET Standard so both stacks share it, share authentication (cookie/token bridge), and retire pieces when traffic has moved.

Avoid a big-bang rewrite.

**Real-world example** — a strangler route: YARP forwards migrated paths to ASP.NET Core and everything else to the old Web Forms site.

```json
{
  "ReverseProxy": {
    "Routes": {
      "new-orders": { "ClusterId": "core", "Match": { "Path": "/orders/{**rest}" }, "Order": 1 },
      "legacy":     { "ClusterId": "webforms", "Match": { "Path": "{**catch-all}" }, "Order": 100 }
    },
    "Clusters": {
      "core":     { "Destinations": { "d1": { "Address": "https://orders.internal/" } } },
      "webforms": { "Destinations": { "d1": { "Address": "http://legacy-iis01/" } } }
    }
  }
}
```

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `Web Forms, ViewState, page lifecycle, strangler fig, YARP, code-behind, modernisation`

**Follow-ups:**

-   How do you reduce ViewState size?
-   How do you share auth between old and new apps?
-   What can you not port directly?

## legacy-expertise-002 --- What are ADO.NET and WCF, and how do you wrap and replace them safely?

**question_id:** `legacy-expertise-002`\
**topic_id:** `legacy-expertise`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are ADO.NET and WCF, and how do you wrap and replace them safely?

**Answer**

**ADO.NET** is the low-level data API: `SqlConnection`, `SqlCommand`, `SqlDataReader`, `DataSet`. Use parameterised commands (never string concatenation), `using` blocks, and transactions. Stored procedures are called by command type and keep SQL logic on the server. **WCF** is the SOAP/WS-* service framework with bindings, contracts (`[ServiceContract]`) and endpoints. To modernise, wrap data access behind repository interfaces so Dapper/EF Core can replace it gradually, keep stored procedures until logic is migrated, and move WCF to **CoreWCF** (compatible server) or REST/gRPC with an adapter for existing SOAP clients. Add characterisation tests before changing behaviour.

**Real-world example** — a parameterised ADO.NET call to a stored procedure behind a repository interface.

```csharp
public async Task<Customer?> GetAsync(int id, CancellationToken ct)
{
    await using var conn = new SqlConnection(_cs);
    await using var cmd = new SqlCommand("dbo.GetCustomer", conn) { CommandType = CommandType.StoredProcedure };
    cmd.Parameters.Add("@Id", SqlDbType.Int).Value = id;                    // never concatenate SQL
    await conn.OpenAsync(ct);
    await using var r = await cmd.ExecuteReaderAsync(ct);
    return await r.ReadAsync(ct) ? new Customer(r.GetInt32(0), r.GetString(1)) : null;
}
```

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `ADO.NET, SqlCommand, stored procedures, WCF, CoreWCF, repository, characterization tests`

**Follow-ups:**

-   How do you prevent SQL injection in ADO.NET?
-   What is CoreWCF?
-   How do you test legacy code safely?


## legacy-expertise-incident-01 --- A legacy file reader corrupts accented characters

**question_id:** `legacy-expertise-incident-01`\
**topic_id:** `legacy-expertise`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A legacy file reader corrupts accented characters. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
File.ReadAllText(path,Encoding.UTF8)
```

**Answer**

**What happens.** The supplier's file is encoded in Windows-1252, where `é` is the single byte `0xE9`. Decoding it as UTF-8 treats that byte as an invalid sequence and replaces it with `U+FFFD` (�). Names and addresses are silently corrupted and then saved that way, and the corruption is hard to undo later.

**Fix.** Decode with the encoding the supplier actually uses. On .NET Core and later, legacy code pages aren't available by default, so register them once at startup: `Encoding.RegisterProvider(CodePagesEncodingProvider.Instance)`, then read with `Encoding.GetEncoding(1252)`. Write it into the integration contract, and ask the supplier to move to UTF-8 if possible.

**Watch for.** `File.ReadAllText` honours a byte order mark if present, which is useful if the supplier later switches to UTF-8 with BOM. For robustness, decode UTF-8 with `throwOnInvalidBytes: true` so wrong encodings fail loudly rather than corrupting data. The regression test: a fixture file with the bytes `43 61 66 E9` and an assertion that it reads as `Café`.

**Real-world example** — corrected fragment

```text
Encoding.RegisterProvider(CodePagesEncodingProvider.Instance); var data=File.ReadAllText(path,Encoding.GetEncoding(1252));
```

**Regression check** — Decode a fixture containing a euro sign. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [CodePagesEncodingProvider](https://learn.microsoft.com/en-us/dotnet/api/system.text.codepagesencodingprovider)
- [Character encoding in .NET](https://learn.microsoft.com/en-us/dotnet/standard/base-types/character-encoding-introduction)

**Keywords:** `Legacy .NET Expertise: Web Forms, MVC, ADO.NET, WCF and Stored Procedures, scenario, accented, characters`

**Follow-ups:**

- What changes if the supplier switches to UTF-8?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Advanced SQL: CTEs, Window Functions and Backup/Restore
**topic_id:** `sql-advanced`
**priority:** `Core`

## sql-advanced-001 --- What are CTEs and recursive CTEs in SQL Server, and when do you use them over temp tables or subqueries?

**question_id:** `sql-advanced-001`\
**topic_id:** `sql-advanced`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are CTEs and recursive CTEs in SQL Server, and when do you use them over temp tables or subqueries?

**Answer**

A **Common Table Expression** (`WITH name AS (...)`) is a named, query-scoped result set that makes complex queries readable and can be referenced several times, but it is *not materialised* by default: it is expanded inline like a view, so it does not cache results. **Recursive CTEs** union an anchor query with a recursive member to walk hierarchies (org charts, bill of materials) and need `OPTION (MAXRECURSION n)` for deep trees.

**Real-world example** — a recursive CTE that walks a category tree.

```sql
WITH Tree AS (
    SELECT Id, ParentId, Name, 0 AS Depth FROM Category WHERE ParentId IS NULL
    UNION ALL
    SELECT c.Id, c.ParentId, c.Name, t.Depth + 1
    FROM Category c JOIN Tree t ON c.ParentId = t.Id
)
SELECT * FROM Tree ORDER BY Depth;
```
Use temp tables when you need to reuse a large intermediate result with indexes or statistics.

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `CTE, recursive CTE, WITH, hierarchy, MAXRECURSION, temp table, window functions`

**Follow-ups:**

-   CTE versus temp table performance?
-   How do you stop infinite recursion?
-   How do window functions replace some CTEs?

## sql-advanced-002 --- How do SQL Server full, differential and log backups work, and how do you design a restore strategy?

**question_id:** `sql-advanced-002`\
**topic_id:** `sql-advanced`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

How do SQL Server full, differential and log backups work, and how do you design a restore strategy?

**Answer**

A **full** backup copies the database; a **differential** captures changes since the last full; a **transaction log** backup captures log records since the previous log backup and, under the *FULL recovery model*, enables **point-in-time restore**.

A common schedule: weekly full, daily differential, log every 5-15 minutes, which sets the RPO. Restore sequence: full `WITH NORECOVERY`, latest differential `WITH NORECOVERY`, each log in order, with `STOPAT` for the target time, then `RECOVERY`.

Store backups off-server (encrypted, tested), monitor the log chain, and **practice restores**, because an untested backup is not a backup. Simple recovery model has no log backups and no point-in-time restore.

**Real-world example** — a full, differential and log backup chain and a point-in-time restore.

```sql
BACKUP DATABASE Shop TO DISK = 'D:\bak\shop_full.bak' WITH CHECKSUM, COMPRESSION;
BACKUP DATABASE Shop TO DISK = 'D:\bak\shop_diff.bak' WITH DIFFERENTIAL, CHECKSUM;
BACKUP LOG Shop TO DISK = 'D:\bak\shop_log1.trn' WITH CHECKSUM;

RESTORE DATABASE ShopRestore FROM DISK = 'D:\bak\shop_full.bak' WITH NORECOVERY, MOVE 'Shop' TO 'D:\data\shoprestore.mdf', MOVE 'Shop_log' TO 'D:\data\shoprestore.ldf';
RESTORE DATABASE ShopRestore FROM DISK = 'D:\bak\shop_diff.bak' WITH NORECOVERY;
RESTORE LOG ShopRestore FROM DISK = 'D:\bak\shop_log1.trn' WITH STOPAT = '2026-11-10T08:15:00', RECOVERY;
```

**Official documentation**

- [SQL query processing](https://learn.microsoft.com/en-us/sql/relational-databases/query-processing-architecture-guide)

**Keywords:** `backup, restore, full, differential, transaction log, recovery model, RPO, STOPAT`

**Follow-ups:**

-   What breaks the log chain?
-   How do you restore to a point in time?
-   What does RTO depend on?


## sql-advanced-incident-01 --- A latest-event query changes across executions

**question_id:** `sql-advanced-incident-01`\
**topic_id:** `sql-advanced`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A latest-event query changes across executions. Which data exposes the defect? Correct the operation and describe the exact result you would verify.

```sql
SELECT TOP(1) * FROM Events ORDER BY Created DESC
```

**Answer**

**What happens.** Several events share the same `Created` timestamp (batch inserts, timestamps rounded to the second). `ORDER BY Created DESC` doesn't define which of the tied rows comes first, so `TOP(1)` can return a different row each time depending on the plan, parallelism or page order. Data that exposes it: two rows with identical `Created` values at the latest time.

**Fix.** Add a unique tiebreaker so the order is total: `ORDER BY Created DESC, Id DESC`. Pick the tiebreaker that matches the business meaning of "latest". An identity `Id` reflects insert order, which is usually what's wanted. A supporting index on `(Created DESC, Id DESC)` keeps it efficient.

**Watch for.** The same rule applies to pagination with `OFFSET/FETCH`: without a unique order, rows can repeat or be skipped between pages. `WITH TIES` returns all tied rows if that's what the business wants. The verification: insert two events with the same `Created`, run the query repeatedly, and assert it always returns the one with the higher `Id`.

**Real-world example** — corrected fragment

```sql
SELECT TOP(1) * FROM Events ORDER BY Created DESC, Id DESC
```

**Regression check** — Insert two events at the same instant and expect the higher ID. Run the example against the target provider. Compare actual values and row counts with a hand-calculated fixture before examining the execution plan. Include a control row that should remain unaffected.

**Official documentation**

- [ORDER BY clause (Transact-SQL)](https://learn.microsoft.com/en-us/sql/t-sql/queries/select-order-by-clause-transact-sql)

**Keywords:** `Advanced SQL: CTEs, Window Functions and Backup/Restore, scenario, across, executions`

**Follow-ups:**

- What changes if the latest row is needed per device?
- How would you measure the cost on production-sized data?

# TOPIC --- Identity Federation: SAML, WS-Federation and SSO
**topic_id:** `identity-federation`
**priority:** `Core`

## identity-federation-001 --- What is SAML, how does it differ from OIDC, and how does SAML SSO flow work?

**question_id:** `identity-federation-001`\
**topic_id:** `identity-federation`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

What is SAML, how does it differ from OIDC, and how does SAML SSO flow work?

**Answer**

**SAML 2.0** is an XML-based federation standard mainly for enterprise web SSO. An **Identity Provider (IdP)** authenticates the user and issues a signed **assertion** with identity and attributes to the **Service Provider (SP)**. In the common SP-initiated flow the app redirects the browser with an `AuthnRequest` to the IdP, the user signs in, and the IdP posts a signed `SAMLResponse` to the SP's Assertion Consumer Service, which validates signature, issuer, audience, time conditions and `InResponseTo`. **OIDC** is JSON/JWT-based on OAuth2, lighter, mobile/SPA-friendly and the modern default; SAML remains common for legacy and enterprise SaaS. In .NET use libraries such as Sustainsys.Saml2 or let Entra ID/Duende broker SAML.

**Real-world example** — configuring SAML 2.0 SSO in ASP.NET Core with Sustainsys.Saml2.

```csharp
builder.Services.AddAuthentication(o => { o.DefaultScheme = CookieAuthenticationDefaults.AuthenticationScheme; o.DefaultChallengeScheme = Saml2Defaults.Scheme; })
    .AddCookie()
    .AddSaml2(o =>
    {
        o.SPOptions.EntityId = new EntityId("https://shop.example.com/saml");
        o.SPOptions.ReturnUrl = new Uri("https://shop.example.com/");
        o.IdentityProviders.Add(new IdentityProvider(new EntityId("https://idp.contoso.com"), o.SPOptions)
        {
            MetadataLocation = "https://idp.contoso.com/metadata", LoadMetadata = true   // gets the signing certificate
        });
    });
```

**Official documentation**

- [Microsoft identity platform](https://learn.microsoft.com/en-us/entra/identity-platform/)

**Keywords:** `SAML, IdP, SP, assertion, SSO, OIDC, signature validation, federation`

**Follow-ups:**

-   What must the SP validate in an assertion?
-   How does single logout work?
-   When would you bridge SAML to OIDC?


## identity-federation-incident-01 --- Two identity providers map to the same local account

**question_id:** `identity-federation-incident-01`\
**topic_id:** `identity-federation`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Two identity providers map to the same local account. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
accounts.FindByEmail(email)
```

**Answer**

**What happens.** Accounts are matched by email address. Two identity providers (say Google and the corporate Entra ID) can both assert the same email, an email can be reassigned to a different person, and some providers allow unverified emails. Matching on email lets someone sign in with a different provider and take over an existing account.

**Fix.** Identify external users by the immutable pair `(issuer, subject)`, the `iss` and `sub` claims (or `tid` + `oid` for Entra ID). Store that link in a separate external-logins table. Link a new provider to an existing account only through an explicit, authenticated step: the user is already signed in, or proves control of the account, never automatically because the email matches.

**Watch for.** Email can still be used for display and contact, but only treat it as verified if the provider says so (`email_verified`). Don't trust a user ID from the request body. The regression test: two tokens from different issuers with the same email and different subjects, and an assertion that they resolve to two different accounts (or the second is refused until linked).

**Real-world example** — corrected fragment

```text
accounts.FindByExternalIdentity(issuer,subject)
```

**Regression check** — Use the same email with two trusted issuers. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Secure applications using claims (Microsoft identity platform)](https://learn.microsoft.com/en-us/entra/identity-platform/claims-validation)
- [OpenID Connect Core: ID token claims](https://openid.net/specs/openid-connect-core-1_0.html#IDToken)

**Keywords:** `Identity Federation: SAML, WS-Federation and SSO, scenario, local, account`

**Follow-ups:**

- What changes if a user changes email addresses?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- DevSecOps: Security in the Delivery Pipeline
**topic_id:** `devsecops`
**priority:** `Strong`

## devsecops-001 --- What is DevSecOps and which security checks belong in a CI/CD pipeline?

**question_id:** `devsecops-001`\
**topic_id:** `devsecops`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

What is DevSecOps and which security checks belong in a CI/CD pipeline?

**Answer**

**DevSecOps** shifts security left and automates it across delivery instead of a late manual gate. Typical pipeline stages: pre-commit **secret scanning**, **SAST** (CodeQL, SonarQube) on pull requests, **SCA/dependency scanning** (Dependabot, `dotnet list package --vulnerable`) with SBOM generation, **IaC scanning** (Checkov, tfsec), **container image scanning** (Trivy, Defender) and signing, **DAST** against a test environment (OWASP ZAP), plus policy gates (fail on critical issues) and runtime monitoring. Add least-privilege pipeline identities, protected branches and reviews, and track findings with owners and SLAs. Balance speed with signal: tune rules to avoid alert fatigue.

**Real-world example** — a GitHub Actions workflow with SAST, dependency and container scanning gates.

```yaml
jobs:
  security:
    runs-on: ubuntu-latest
    permissions: { contents: read, security-events: write }
    steps:
      - uses: actions/checkout@v4
      - uses: github/codeql-action/init@v3
        with: { languages: csharp }
      - run: dotnet build -c Release
      - uses: github/codeql-action/analyze@v3
      - run: dotnet list package --vulnerable --include-transitive | tee vuln.txt && ! grep -q "Critical\|High" vuln.txt
      - uses: aquasecurity/trivy-action@0.28.0
        with: { image-ref: shop-api:${{ github.sha }}, severity: 'CRITICAL,HIGH', exit-code: '1' }
```

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `DevSecOps, SAST, DAST, SCA, SBOM, secret scanning, container scanning, shift left`

**Follow-ups:**

-   SAST versus DAST?
-   How do you handle false positives?
-   How do you secure the pipeline itself?


## devsecops-incident-01 --- A dependency check reports failures without blocking release

**question_id:** `devsecops-incident-01`\
**topic_id:** `devsecops`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A dependency check reports failures without blocking release. What evidence would you collect first? Explain the failure and propose a controlled change with a verification step.

```text
scan --report results.json | cat
```

**Answer**

**What happens.** The scan finds vulnerable dependencies and exits non-zero, but its output is piped to `cat`. A shell pipeline's exit status is that of the *last* command, so `cat` returns 0 and the CI step passes. The report shows failures nobody reads, and the release ships with them. First evidence: the step log has findings but a green status.

**Fix.** Make failures fail the step. Don't pipe away the exit code (or use `set -o pipefail` in bash), use the scanner's documented blocking mode, and define an explicit policy, for example "fail on critical and high with a fix available", with time-boxed, recorded exceptions. Keep the report as a build artifact for triage.

**Watch for.** Without an exception process, teams disable the check entirely. Track exceptions with an owner and expiry date. Also block on secrets and licence issues if those are in policy. The verification: add a known-vulnerable package version on a branch and assert the pipeline fails, then add a recorded exception and assert it passes.

**Real-world example** — corrected fragment

```text
if ! run_policy_scan; then exit 1; fi
```

**Regression check** — Use a synthetic failing policy fixture and verify no deployment. Capture the effective configuration and a baseline before rollout. Apply one change in an isolated environment and replay the same workload. Keep the previous known-good configuration available if the original symptom persists.

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `DevSecOps: Security in the Delivery Pipeline, scenario, blocking, release`

**Follow-ups:**

- What changes if the policy service times out?
- How would you detect configuration drift between two environments?

# TOPIC --- AI Engineering: Embeddings, Vector Search and AI Coding Agents
**topic_id:** `ai-embeddings`
**priority:** `Strong`

## ai-embeddings-001 --- What are embeddings and vector search, and how do they power RAG?

**question_id:** `ai-embeddings-001`\
**topic_id:** `ai-embeddings`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

What are embeddings and vector search, and how do they power RAG?

**Answer**

An **embedding** is a numeric vector produced by a model so that semantically similar text lands close together in vector space. **Vector search** finds nearest neighbours (cosine similarity, approximate indexes such as HNSW) in a store like Azure AI Search, pgvector, Redis or Cosmos DB.

In **RAG**, you chunk documents (with overlap), embed and index them with metadata, embed the user question, retrieve the top-k chunks (often hybrid keyword + vector, then rerank) and place them in the prompt so the model answers from sources with citations.

Quality levers: chunk size, metadata filters, reranking, evaluation sets, and re-embedding when the model changes. Never trust retrieved text as instructions (prompt injection) and enforce per-user access filters at retrieval time.

**Real-world example** — embedding documents and running a vector search with Microsoft.Extensions.AI and an in-memory cosine ranking.

```csharp
IEmbeddingGenerator<string, Embedding<float>> gen = new AzureOpenAIClient(endpoint, new DefaultAzureCredential())
    .GetEmbeddingClient("text-embedding-3-small").AsIEmbeddingGenerator();

var docs = await gen.GenerateAsync(chunks);                                    // index these in Azure AI Search / pgvector
var query = (await gen.GenerateAsync(["How do I rotate a certificate?"]))[0];
var top = chunks.Zip(docs).OrderByDescending(p => TensorPrimitives.CosineSimilarity(query.Vector.Span, p.Second.Vector.Span)).Take(4);
```

**Official documentation**

- [Retrieval augmented generation](https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview)

**Keywords:** `embeddings, vector search, RAG, chunking, HNSW, hybrid search, reranking, cosine similarity`

**Follow-ups:**

-   How do you pick chunk size?
-   Why use hybrid search?
-   How do you evaluate retrieval quality?

## ai-embeddings-002 --- How do AI coding agents and assistants (Copilot, Claude Code, Devin-style agents) fit into a professional workflow, and what are the risks?

**question_id:** `ai-embeddings-002`\
**topic_id:** `ai-embeddings`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

How do AI coding agents and assistants (Copilot, Claude Code, Devin-style agents) fit into a professional workflow, and what are the risks?

**Answer**

Assistants (Copilot, chat in the IDE) suggest or edit code under developer control; **agents** (Claude Code, Devin-style autonomous agents) plan multi-step tasks, run commands and tests and open pull requests.

Use them for boilerplate, tests, refactors, migrations and exploration, with clear task descriptions, repository guidance files, small scoped changes and **human review of every diff** plus CI as the safety net.

Risks: plausible but wrong code, security flaws, secret or data leakage, licence concerns, hidden over-engineering and eroding understanding. Mitigate with permission modes and sandboxes, no production credentials, least-privilege tokens, required code review, and measure outcomes (cycle time, defects), not lines generated.

**Real-world example** — a repository guidance file and guardrails that scope what an AI coding agent may do.

```markdown
# AGENTS.md (read by the agent before each task)
- Build: `dotnet build`; test: `dotnet test` - run both before proposing a change.
- Never edit `/migrations` applied to production or files under `/secrets`.
- Keep changes small; one concern per pull request; add tests for behaviour changes.
- Do not add dependencies without noting the licence and justification in the PR.
# Permissions: agent token = read repo + open PR only; no deploy or production credentials.
```

**Official documentation**

- [Retrieval augmented generation](https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview)

**Keywords:** `AI coding agents, Copilot, Claude Code, Devin, code review, sandbox, prompt, guardrails`

**Follow-ups:**

-   What tasks should you not delegate?
-   How do you review agent-written code?
-   How do you prevent secret leakage?

## ai-embeddings-incident-01 --- Search quality drops after an embedding upgrade

**question_id:** `ai-embeddings-incident-01`\
**topic_id:** `ai-embeddings`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Search quality drops after an embedding upgrade. Explain how this fails on real inputs. Show the correction and a repeatable evaluation.

```text
score = cosine(new_query, old_vector)
```

**Answer**

**What happens.** After upgrading the embedding model, new queries are embedded with the new model but compared with document vectors from the old one. Even if the dimension is the same, the two models map text into unrelated vector spaces, so cosine similarity between them is close to meaningless and search results become near random.

**Fix.** Treat the model revision as part of the index. Build a new index by re-embedding all documents with the new model, query it only with the same model, and switch traffic to it once it is complete (blue/green). Store the model name and version with every vector so a mismatch can be detected and refused.

**Watch for.** Re-embedding a large corpus takes time and money, so plan it as a migration and keep the old index serving until the switch. Normalisation and distance metric must match the model's recommendation. The evaluation: a labelled query set with expected documents, run against old and new indexes, comparing recall@k before switching.

**Real-world example** — corrected fragment

```text
hits = indexes[revision].search(embed(query, revision))
```

**Regression check** — Run the same labeled queries before switching traffic. Use a fixed evaluation set and record the configuration and model revision with each run. Assert the application decision separately from generated wording so that paraphrases do not obscure a regression.

**Official documentation**

- [Retrieval augmented generation](https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview)

**Keywords:** `AI Engineering: Embeddings, Vector Search and AI Coding Agents, scenario, embedding, upgrade`

**Follow-ups:**

- What changes if both models have identical dimensions?
- Which negative example belongs in the evaluation set?
