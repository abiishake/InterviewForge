# TOPIC --- GraphQL on .NET with Hot Chocolate
**topic_id:** `res-hotchocolate`
**priority:** `Strong`

## res-hotchocolate-001 --- How do you set up a Hot Chocolate GraphQL server in ASP.NET Core, and what are the code-first, annotation-based and schema-first approaches?

**question_id:** `res-hotchocolate-001`\
**topic_id:** `res-hotchocolate`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you set up a Hot Chocolate GraphQL server in ASP.NET Core, and what are the code-first, annotation-based and schema-first approaches?

**Answer**

**Hot Chocolate** is the most widely used open-source GraphQL server for .NET. You register it with `AddGraphQLServer()`, add root types and map the endpoint with `MapGraphQL()`. Three ways to define a schema: **annotation-based** (plain C# classes and methods become types and resolvers; the least ceremony and the usual default), **code-first** (fluent `ObjectType<T>` classes where you configure fields explicitly), and **schema-first** (write SDL and bind resolvers). Resolvers get dependencies through method parameters, with services injected per request. Hot Chocolate validates queries against the schema, supports introspection (disable or restrict it in production if you do not want public discovery), and ships the Nitro (formerly Banana Cake Pop) IDE for exploration.

**Real-world example**

```csharp
builder.Services.AddGraphQLServer()
    .AddQueryType<Query>()
    .AddMutationType<Mutation>()
    .AddProjections().AddFiltering().AddSorting();
app.MapGraphQL();

public class Query
{
    [UsePaging, UseProjection, UseFiltering, UseSorting]
    public IQueryable<Order> GetOrders(AppDbContext db) => db.Orders;
}
```

**Worked example.** Request a single field and inspect the resolver execution. The schema defines the selection while the resolver supplies its data.

**Official documentation**

- [Hot Chocolate](https://chillicream.com/docs/hotchocolate)

**Keywords:** `Hot Chocolate, AddGraphQLServer, MapGraphQL, annotation-based, code-first, schema-first, resolvers, Nitro`

**Follow-ups:**

-   How does DI scoping work for resolvers?
-   Why is the order of the `[Use*]` attributes important?
-   How do you hide introspection in production?

## res-hotchocolate-002 --- How do you solve the N+1 problem in Hot Chocolate with DataLoaders?

**question_id:** `res-hotchocolate-002`\
**topic_id:** `res-hotchocolate`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you solve the N+1 problem in Hot Chocolate with DataLoaders?

**Answer**

Because each field is resolved independently, a query for 50 orders with their customers can fire 1 query for orders plus 50 for customers. A **DataLoader** collects all keys requested during one execution tick and fetches them in **one batch**, then hands each resolver its result, and also caches within the request.

Hot Chocolate offers `[DataLoader]` source-generated methods and base classes: `BatchDataLoader` (one value per key), `GroupedDataLoader` (many values per key, like orders per customer) and `CacheDataLoader`.

The batch function runs a single `WHERE Id IN (...)` query. Alternatively, `UseProjection` translates the selection set into one EF Core query with only the requested columns, which avoids both over-fetching and N+1 for simple graph shapes.

Remember a `DbContext` is not thread-safe, so use `IDbContextFactory` inside DataLoaders and parallel resolvers.

**Real-world example**

```csharp
[DataLoader]
internal static async Task<IReadOnlyDictionary<int, Customer>> GetCustomerByIdAsync(
    IReadOnlyList<int> ids, IDbContextFactory<AppDbContext> factory, CancellationToken ct)
{
    await using var db = await factory.CreateDbContextAsync(ct);
    return await db.Customers.Where(c => ids.Contains(c.Id)).ToDictionaryAsync(c => c.Id, ct);
}
```

**Official documentation**

- [Hot Chocolate](https://chillicream.com/docs/hotchocolate)

**Keywords:** `DataLoader, batching, N+1, GroupedDataLoader, IDbContextFactory, projection, caching per request`

**Follow-ups:**

-   Why can't resolvers share one scoped DbContext safely?
-   When would projections be better than DataLoaders?
-   How do you handle a missing key in a batch?

## res-hotchocolate-003 --- How do paging, filtering, sorting and projection work with EF Core in Hot Chocolate?

**question_id:** `res-hotchocolate-003`\
**topic_id:** `res-hotchocolate`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do paging, filtering, sorting and projection work with EF Core in Hot Chocolate?

**Answer**

When a resolver returns `IQueryable<T>`, Hot Chocolate's middleware **rewrites the expression tree** before execution so the database does the work. `[UsePaging]` implements the Relay **cursor connection** spec (`first`, `after`, `edges`, `pageInfo`, `totalCount` if enabled) using keyset-style cursors; `[UseFiltering]` generates a typed `where` argument (`eq`, `contains`, `gt`, `and`/`or`); `[UseSorting]` generates `order`; `[UseProjection]` selects only the requested columns.

The attributes are applied as a pipeline, so the documented order is paging, projection, filtering, sorting. Risks: clients can build expensive filters, so restrict the filterable fields explicitly (bind only the properties you want), index the columns that are allowed, enforce a **maximum page size**, and return an `IQueryable` only from a trusted data layer.

Do not enable `totalCount` on huge tables unless you need it.

**Real-world example**

```csharp
public class Query
{
    [UsePaging(IncludeTotalCount = true)]
    [UseProjection]
    [UseFiltering]
    [UseSorting]
    public IQueryable<Order> GetOrders(AppDbContext db) => db.Orders;
}
// query { orders(first: 10, where: { total: { gt: 100 } }, order: { createdAt: DESC }) { nodes { id total } totalCount } }
// Projection makes EF Core select only the requested columns.
```

**Official documentation**

- [EF Core](https://learn.microsoft.com/en-us/ef/core/)
- [Hot Chocolate](https://chillicream.com/docs/hotchocolate)

**Keywords:** `UsePaging, UseFiltering, UseSorting, UseProjection, cursor connection, IQueryable, expression tree`

**Follow-ups:**

-   Why are cursors preferable to page numbers for GraphQL?
-   How do you stop a client from filtering on an unindexed column?
-   What does `UseProjection` do to the generated SQL?

## res-hotchocolate-004 --- How do you handle mutations, subscriptions, authorization and query cost limits in Hot Chocolate?

**question_id:** `res-hotchocolate-004`\
**topic_id:** `res-hotchocolate`\
**difficulty:** `Senior / Lead`\
**question_type:** `Practical`

**Question**

How do you handle mutations, subscriptions, authorization and query cost limits in Hot Chocolate?

**Answer**

**Mutations** change data and return the changed object plus typed errors; the mutation conventions feature models input as one input object and errors as part of the payload, instead of throwing exceptions to the client. **Subscriptions** push events over WebSockets using a pub/sub backend (in-memory for one instance, Redis for several), so they follow the same scaling concerns as SignalR. **Authorization** reuses ASP.NET Core: `[Authorize]` and policies on types and fields, with the authenticated principal available in resolvers; apply authorisation at the data level too (a user must not read another tenant's rows just because the field is visible). **Abuse protection**: set a maximum execution depth, request and execution timeouts, **cost analysis** (field cost, maximum cost), page-size limits, disable introspection and use **persisted queries** in production so only registered operations run. Mask internal exception details in error responses and log them centrally.

**Real-world example**

```csharp
builder.Services.AddGraphQLServer()
    .AddQueryType<Query>().AddMutationType<Mutation>().AddSubscriptionType<Subscription>()
    .AddAuthorization()
    .AddInMemorySubscriptions()
    .ModifyRequestOptions(o => o.Complexity.Enable = true)
    .ModifyCostOptions(o => { o.MaxFieldCost = 1000; o.MaxTypeCost = 1000; });

public class Mutation
{
    [Authorize(Roles = new[] { "Admin" })]
    public async Task<Order> CancelOrder(Guid id, AppDbContext db, [Service] ITopicEventSender sender) { /* ... */ }
}
```

**Worked example.** Issue a mutation while two clients subscribe. Check the persisted result separately from the notifications each client receives.

**Official documentation**

- [Hot Chocolate](https://chillicream.com/docs/hotchocolate)

**Keywords:** `mutation conventions, subscriptions, Authorize, cost analysis, max depth, persisted queries, error masking`

**Follow-ups:**

-   Why is field-level authorization not enough for multi-tenant isolation?
-   How do subscriptions scale across several servers?
-   What are the benefits of persisted queries?

## res-hotchocolate-005 --- How do you consume a Hot Chocolate API from Angular, and when would you use federation or schema stitching?

**question_id:** `res-hotchocolate-005`\
**topic_id:** `res-hotchocolate`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

How do you consume a Hot Chocolate API from Angular, and when would you use federation or schema stitching?

**Answer**

From Angular, either use **Apollo Angular** (normalised cache, watch queries, cache policies) or a lightweight typed client. Use **GraphQL Code Generator** to generate TypeScript types and typed services from the schema and your operations, so a schema change fails the build instead of the user.

Send the auth cookie or bearer token through the HTTP link, handle partial results (`data` plus `errors`) and error codes, and reuse fragments for shared selections. In a microservice setup, **federation** (Hot Chocolate Fusion, or Apollo Federation) composes several subgraphs, each owned by a team, into one gateway schema, so clients see a single graph while services stay independent; **schema stitching** was the earlier approach of merging remote schemas in a gateway and is now generally replaced by Fusion.

Use a single schema when one team owns one service, and a federated gateway when many domain services need a unified API. Keep the gateway thin and watch latency from extra hops.

**Real-world example**

```ts
// Apollo Angular: typed query with variables
this.apollo.watchQuery<{ orders: { nodes: Order[] } }>({
  query: gql`query ($first: Int!) { orders(first: $first) { nodes { id total } } }`,
  variables: { first: 20 },
}).valueChanges.subscribe(r => (this.orders = r.data.orders.nodes));
// Federation: each service owns part of the graph behind a gateway (Fusion or Apollo Router).
// Schema stitching: one gateway merges schemas manually. Prefer federation for new designs.
```

**Official documentation**

- [Hot Chocolate](https://chillicream.com/docs/hotchocolate)

**Keywords:** `Apollo Angular, GraphQL Code Generator, Fusion, federation, schema stitching, gateway, typed client`

**Follow-ups:**

-   How do you manage cache invalidation after a mutation?
-   What are the downsides of a gateway for GraphQL?
-   How do you evolve a schema without breaking clients?


## res-hotchocolate-incident-01 --- A GraphQL schema publishes an internal property

**question_id:** `res-hotchocolate-incident-01`\
**topic_id:** `res-hotchocolate`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A GraphQL schema publishes an internal property. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
descriptor.BindFieldsImplicitly();
```

**Answer**

**What happens.** With implicit binding, Hot Chocolate exposes every public property of the CLR type as a GraphQL field. When a developer later adds a public property for internal use (`PasswordHash`, `InternalNotes`, `CostPrice`), it automatically appears in the schema and any client can query it. The API surface changes without anyone deciding it should.

**Fix.** Bind fields explicitly: `descriptor.BindFieldsExplicitly();` and then declare each field clients may see (`descriptor.Field(x => x.Name);`). Alternatively expose dedicated GraphQL types or DTOs rather than domain or EF entities, and use `[GraphQLIgnore]` only as a last resort.

**Watch for.** Field-level authorization (`[Authorize]` on fields) is still needed for sensitive fields that some users may see. Snapshot-test the schema (export the SDL and compare it in CI), so any schema change is visible in code review. The regression test: assert the exported schema for `User` contains `name` and doesn't contain `passwordHash`.

**Real-world example** — corrected fragment

```text
descriptor.BindFieldsExplicitly(); descriptor.Field(x=>x.Name);
```

**Regression check** — Snapshot the schema and assert an internal note field is absent. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Hot Chocolate — object types (binding behavior)](https://chillicream.com/docs/hotchocolate/v13/defining-a-schema/object-types)

**Keywords:** `GraphQL on .NET with Hot Chocolate, scenario, internal, property`

**Follow-ups:**

- What changes if a derived type exposes another field?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- SharePoint Online, SPFx and Microsoft 365 Integration
**topic_id:** `res-spfx`
**priority:** `Strong`

## res-spfx-001 --- What is the SharePoint Framework (SPFx), and how do web parts and extensions differ from old server-side solutions?

**question_id:** `res-spfx-001`\
**topic_id:** `res-spfx`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What is the SharePoint Framework (SPFx), and how do web parts and extensions differ from old server-side solutions?

**Answer**

**SPFx** is the client-side development model for SharePoint Online and recent on-premises versions: TypeScript, any front-end library (React, Vue, plain JS), built with Node, gulp or heft and the Yeoman generator, and **running in the browser inside the page** (not in an iframe by default) with the user's context. Types: **client-side web parts** (page content), **extensions** (application customisers inject header/footer scripts; field customisers change list column rendering; command sets add toolbar or context-menu actions), **library components** and Adaptive Card Extensions for Viva. Old **farm solutions** ran server-side .NET code inside SharePoint, which cannot be deployed to SharePoint Online; **sandbox solutions** were deprecated and removed; and **script editor web parts** and custom master pages are discouraged. SPFx code is hosted as a package, versioned and deployed through the app catalog, respects the permissions of the user and is isolated from the farm, so it cannot take SharePoint down.

**Real-world example**

```ts
export default class HelloWebPart extends BaseClientSideWebPart<IHelloProps> {
  public render(): void {
    const element = React.createElement(Hello, { name: this.context.pageContext.user.displayName });
    ReactDom.render(element, this.domElement);
  }
}
// Runs in the browser on the page, uses a manifest and gulp/heft tooling, and is deployed as an .sppkg.
// Extensions: Application Customizer (header/footer), Field Customizer, Command Set (toolbar buttons).
```

**Worked example.** Mount two web parts on the same page. Removing one should leave the other instance’s event handlers intact.

**Official documentation**

- [SharePoint Framework](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-framework-overview)

**Keywords:** `SPFx, web part, extension, application customizer, farm solution, sandbox solution, Yeoman, gulp`

**Follow-ups:**

-   Why were farm solutions impossible in SharePoint Online?
-   When would you pick an extension instead of a web part?
-   What are Node version constraints in SPFx?

## res-spfx-002 --- How do you plan a migration from SharePoint on-premises server-side web parts to SharePoint Online client-side web parts?

**question_id:** `res-spfx-002`\
**topic_id:** `res-spfx`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

How do you plan a migration from SharePoint on-premises server-side web parts to SharePoint Online client-side web parts?

**Answer**

Treat it as **assessment, redesign, then move**. (1) **Inventory**: scan the farm and sites (the PnP scanner or SharePoint Migration Assessment tooling) for custom solutions, web parts, workflows, InfoPath forms, master pages and usage. (2) **Decide per item**: retire (unused), replace with an out-of-the-box modern feature, rebuild as an SPFx web part or extension, or move the logic into an API (Azure Functions or ASP.NET Core) and keep the UI thin. (3) **Re-implement**: server-side code that read lists or wrote files becomes client code calling SharePoint REST, Microsoft Graph or PnPjs, and heavy server logic moves to an Azure service secured with Entra ID. (4) **Migrate content** with the SharePoint Migration Tool or Migration Manager, preserving metadata, permissions and versions, and map classic pages to modern pages. (5) Pilot with one site, run in parallel, train users, then cut over by wave with a rollback plan.

Typical issues: custom field types, event receivers (replace with webhooks, Power Automate or Azure Functions), full-trust code and hard-coded URLs.

**Real-world example**

```text
1. Inventory farm solutions (.wsp), web parts, event receivers, timer jobs, custom fields
2. Classify: replace with out-of-the-box, rebuild as SPFx, move server logic to Azure Functions or Power Automate
3. Replace server-side calls with Graph or SharePoint REST; replace event receivers with webhooks
4. Pilot one site collection, migrate content with the SharePoint Migration Tool
5. Run old and new in parallel, then cut over and decommission
```

**Official documentation**

- [SharePoint Framework](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-framework-overview)

**Keywords:** `SharePoint migration, assessment, PnP, SPFx rebuild, event receivers, modern pages, SharePoint Migration Tool`

**Follow-ups:**

-   How do you replace a remote event receiver?
-   How do you handle custom list forms?
-   How do you migrate permissions and metadata correctly?

## res-spfx-003 --- How do you build an SPFx web part with React, including the property pane and lifecycle?

**question_id:** `res-spfx-003`\
**topic_id:** `res-spfx`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you build an SPFx web part with React, including the property pane and lifecycle?

**Answer**

Generate the project with the Yeoman SPFx generator and choose React. The web part class (`BaseClientSideWebPart<IProps>`) is the host: `render()` creates a React element and calls `ReactDom.render`, `onInit()` runs once for setup (initialise PnPjs, get context), `onDispose()` unmounts the React tree, and `getPropertyPaneConfiguration()` defines the configurable properties (text boxes, toggles, dropdowns, list pickers) edited by authors in the page editor. `this.context` supplies the site URL, the current user, the page context, `spHttpClient` and `msGraphClientFactory`.

Pass context and properties as props to a functional React component, use hooks for state and data loading, use Fluent UI components for a native look, localise with the generated `strings` files, and test locally with the hosted workbench (`gulp serve`) before packaging.

Keep bundles small (externalise shared libraries), and handle loading, empty and error states.

**Real-world example**

```ts
public render(): void {
  const el = React.createElement(CaseList, { ctx: this.context, title: this.properties.title });
  ReactDom.render(el, this.domElement);
}
protected onDispose(): void { ReactDom.unmountComponentAtNode(this.domElement); }
```

**Official documentation**

- [SharePoint Framework](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-framework-overview)

**Keywords:** `SPFx, React, BaseClientSideWebPart, property pane, onInit, WebPartContext, Fluent UI, workbench`

**Follow-ups:**

-   How do you react to property changes in the pane?
-   Why must you unmount React in `onDispose`?
-   How do you reduce SPFx bundle size?

## res-spfx-004 --- How do you access SharePoint and Microsoft 365 data from client-side code: REST, PnPjs and Microsoft Graph?

**question_id:** `res-spfx-004`\
**topic_id:** `res-spfx`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you access SharePoint and Microsoft 365 data from client-side code: REST, PnPjs and Microsoft Graph?

**Answer**

For SharePoint data use the **SharePoint REST API** (`/_api/web/lists/getbytitle('Cases')/items`) through `spHttpClient`, or the **PnPjs** library, a fluent typed wrapper with batching, caching and paging.

For Microsoft 365 data (users, mail, calendar, Teams, OneDrive, groups) use **Microsoft Graph** through `msGraphClientFactory`. For your own backend APIs secured with Entra ID use `AadHttpClient`, which gets tokens for the API's app registration; the tenant admin must approve the requested **API permissions** in the SharePoint admin centre.

Good practice: ask for the least scope, select only needed fields (`$select`, `$expand`, `$filter`, `$top`), page results, batch requests to cut round trips, cache stable data, and handle throttling (HTTP 429 with `Retry-After`).

The code runs as the signed-in user, so delegated permissions apply and you cannot hide secrets in client code: anything needing a secret or elevated rights must go through a backend.

**Real-world example**

```ts
// PnPjs
const sp = spfi().using(SPFx(this.context));
const items = await sp.web.lists.getByTitle("Orders").items.select("Id", "Title").top(50)();

// Microsoft Graph from SPFx
const client = await this.context.msGraphClientFactory.getClient("3");
const me = await client.api("/me").select("displayName,mail").get();

// SharePoint REST
const res = await this.context.spHttpClient.get(
  `${this.context.pageContext.web.absoluteUrl}/_api/web/lists`, SPHttpClient.configurations.v1);
```

**Official documentation**

- [API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)
- [SharePoint Framework](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-framework-overview)

**Keywords:** `SharePoint REST, PnPjs, Microsoft Graph, AadHttpClient, delegated permissions, $select, batching, throttling`

**Follow-ups:**

-   Why can't an SPFx web part use an app secret?
-   How do you request and approve API permissions?
-   How does PnPjs batching reduce calls?

## res-spfx-005 --- How are SPFx solutions packaged, deployed and versioned through the app catalog?

**question_id:** `res-spfx-005`\
**topic_id:** `res-spfx`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How are SPFx solutions packaged, deployed and versioned through the app catalog?

**Answer**

Build in release mode (`gulp bundle --ship` then `gulp package-solution --ship`) to create a `.sppkg` package; upload it to the **tenant app catalog** (available to all sites, optionally with "make this solution available to all sites" so no per-site install) or to a **site collection app catalog** (limited scope and a good way to pilot).

The assets (JavaScript bundles) are hosted either inside the package (default, served from Microsoft 365 CDN-backed storage) or on your own CDN or Azure Storage. Versions are controlled by `package-solution.json`: increment the version to push an update, and users get the new code on the next page load, so a bad release affects everyone at once.

Use environments (dev, test, prod tenants or app catalogs), automate the build and deploy with a pipeline and the **CLI for Microsoft 365**, review required permission requests, and keep the ability to roll back by redeploying the previous package.

**Real-world example**

```bash
gulp bundle --ship
gulp package-solution --ship          # creates sharepoint/solution/orders.sppkg
# Upload to the tenant app catalog (or a site collection app catalog), then approve API permissions
# Version lives in config/package-solution.json: "version": "1.2.0.0" (four parts, always increase)
m365 spo app add --filePath sharepoint/solution/orders.sppkg --overwrite
m365 spo app deploy --name orders.sppkg
```

**Official documentation**

- [SharePoint Framework](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-framework-overview)

**Keywords:** `sppkg, app catalog, tenant-wide deployment, package-solution.json, CDN, CLI for Microsoft 365, versioning`

**Follow-ups:**

-   How do you stage a change to a production tenant?
-   What is the difference between a tenant and a site-collection app catalog?
-   How do you automate the deployment in CI/CD?

## res-spfx-006 --- What limits and throttling rules apply to SharePoint Online, and how do you design for them?

**question_id:** `res-spfx-006`\
**topic_id:** `res-spfx`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What limits and throttling rules apply to SharePoint Online, and how do you design for them?

**Answer**

SharePoint Online and Microsoft Graph protect the service by **throttling** (HTTP 429 or 503 with a `Retry-After` header) when an app, user or tenant makes too many requests; limits depend on tenant size and licence.

The most known list limit is the **list view threshold** of 5,000 items: queries and sorts that touch more than that without a suitable **index** fail or are blocked, although the list itself can store millions of items.

Design guidance: index columns used for filtering and sorting, filter with indexed columns first, page with `$top` and `nextLink`, use `$select` to limit payload, batch calls, use delta queries or webhooks instead of polling, and spread large jobs over time.

Honour `Retry-After` with exponential backoff, identify your traffic with a decorated `User-Agent` (`ISV|Company|App/1.0`), and avoid per-item loops. For big data volumes consider moving data to Azure SQL or Dataverse and keeping SharePoint as the document and collaboration layer.

**Real-world example**

```ts
// Honour Retry-After on 429/503 and keep requests small and batched
async function withRetry<T>(call: () => Promise<Response>): Promise<Response> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await call();
    if (res.status !== 429 && res.status !== 503) return res;
    const wait = Number(res.headers.get("Retry-After") ?? 2 ** attempt);
    await new Promise(r => setTimeout(r, wait * 1000));
  }
  throw new Error("Throttled too long");
}
// Also: avoid list view threshold (5,000) problems with indexed columns, and send a User-Agent decoration.
```

**Official documentation**

- [SharePoint Framework](https://learn.microsoft.com/en-us/sharepoint/dev/spfx/sharepoint-framework-overview)

**Keywords:** `throttling, 429, Retry-After, list view threshold, indexed columns, delta query, webhooks, batching`

**Follow-ups:**

-   How do you work with a list of 200,000 items?
-   Why are webhooks better than polling for changes?
-   How do you design a retry policy that does not worsen throttling?

## res-spfx-incident-01 --- A web part leaves handlers after removal

**question_id:** `res-spfx-incident-01`\
**topic_id:** `res-spfx`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A web part leaves handlers after removal. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```text
window.addEventListener("resize",this.resize.bind(this));
```

**Answer**

**What happens.** `this.resize.bind(this)` creates a *new* function each time it's called. The listener added in `onInit` is one function object, and `removeEventListener` in `onDispose` passes a different one, so nothing is removed. After the web part is removed (or the page navigates in SharePoint's single-page app), the old handler keeps running and keeps the disposed web part in memory.

**Fix.** Create the bound handler once and reuse it: store it in a field (`private readonly handler = this.resize.bind(this)` or an arrow-function property), add that reference in `onInit` and remove the same reference in `onDispose`.

**Watch for.** An `AbortController` and `addEventListener(..., { signal })` lets you remove many listeners with one `abort()` call. React-based web parts should also unmount their root in `onDispose`. The check: add and dispose the web part, then dispatch a `resize` event and assert the handler wasn't called.

**Real-world example** — corrected fragment

```text
private readonly handler=this.resize.bind(this); protected onDispose(){window.removeEventListener("resize",this.handler)}
```

**Regression check** — Mount twice with disposal between and dispatch resize.

**Official documentation**

- [SharePoint Framework — BaseClientSideWebPart.onDispose](https://learn.microsoft.com/en-us/javascript/api/sp-webpart-base/baseclientsidewebpart)
- [EventTarget.removeEventListener (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/removeEventListener)

**Keywords:** `SharePoint Online, SPFx and Microsoft 365 Integration, scenario, after, removal`

**Follow-ups:**

- What changes if the component remounts after navigation?
- How would you isolate this behavior from unrelated browser or network timing?
