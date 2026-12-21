# TOPIC --- Customers and Stakeholders
**topic_id:** `scn-customer`
**priority:** `Core`

## scn-customer-001 --- An angry customer is on a call after an outage and asks you what happened. What do you say?

**question_id:** `scn-customer-001`\
**topic_id:** `scn-customer`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

An angry customer is on a call after an outage and asks you what happened. What do you say?

**Answer**

**Short answer:** acknowledge the impact, say what you know, say what you do not know yet, and promise only what you can keep.

1. **Listen first** and write down the impact on their business. "Our warehouse stood still for two hours" matters more than your error rate.
2. **Apologise for the effect** without excuses and without blaming a colleague or a supplier.
3. **State the facts in plain language:** what happened, from when to when, and whether their data is safe.
4. **Separate facts from guesses.** "We are still investigating the cause. You will have a written report by Thursday."
5. **Say what changes** so that it does not happen again.
6. **Leave contracts and compensation** to the account manager. Do not promise money or admit liability.

**Avoid** "it was only a small bug", technical jargon, and a root cause that you have to correct tomorrow.

**Real-world example** — a short written summary after the call. It is specific and honest about what is still open.

```prose
Subject: Order import outage on 4 March, 08:10 to 09:55 CET

What happened: new orders were not imported for 1 hour 45 minutes.
Effect on you: 214 orders arrived late. None were lost. All were processed by 10:20.
Cause: a software update used more database connections than the system allows.
Fixed: we returned to the previous version at 09:55.
Still open: why our test did not detect this. We will tell you by 6 March.
Next steps: (1) a load test before each release, from 10 March.
            (2) an automatic alert when the import stops for 5 minutes, live since yesterday.
Contact: Maria Keller, on weekdays from 8:00 to 18:00.
```

**Official documentation**

- [Postmortem culture](https://sre.google/sre-book/postmortem-culture/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `customer communication, outage, root cause, trust, status update`

**Follow-ups:**

-   What do you do if the customer asks for the name of the person who caused it?
-   What if the cause was a mistake by the customer?
-   How does a report for a customer differ from an internal one?

## scn-customer-002 --- Sales has promised a customer a feature by Friday, but it needs three weeks. What do you do?

**question_id:** `scn-customer-002`\
**topic_id:** `scn-customer`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

Sales has promised a customer a feature by Friday, but it needs three weeks. What do you do?

**Answer**

**Short answer:** do not simply say no, and do not secretly try to do it by Friday. Find out what the customer really needs on Friday, and offer options with clear consequences.

1. **Ask why Friday.** Is there an event, a contract or an audit? Often only a small part is needed by that date.
2. **Break down the three weeks** so that people can see where the time goes.
3. **Offer two or three options:**
   - By Friday: a CSV export, created by us on request.
   - In one week: the export button for that customer, behind a flag.
   - In three weeks: the complete feature for everyone.
4. **Say what will be delayed** if this jumps the queue, and let the product owner decide.
5. **Let Sales tell the customer** with a date that you support. Offer to join the call.
6. **Afterwards,** agree that dates are checked with the team before they are promised.

Do not drop security checks or tests to save time. Reduce the **scope**, not the quality.

**Real-world example** — shipping the smallest useful version to a single customer behind a flag, while the full feature is still being built.

```csharp
app.MapGet("/reports/stock.csv", async (ClaimsPrincipal user, IVariantFeatureManager features,
    StockReport report, CancellationToken ct) =>
{
    var tenant = new TargetingContext { UserId = user.FindFirstValue("tenant_id") };
    if (!await features.IsEnabledAsync("StockExport", tenant, ct))
        return Results.NotFound();                 // invisible for everyone else

    // Version 1: fixed columns and no filters. Agreed with the customer.
    return Results.File(await report.CreateCsvAsync(tenant.UserId!, ct), "text/csv", "stock.csv");
});
```

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `scope negotiation, stakeholder management, MVP, deadline, expectations`

**Follow-ups:**

-   What if management says "just do it"?
-   How do you handle a temporary solution that becomes permanent?
-   How do you work with Sales so that this happens less often?

## scn-customer-003 --- You must make a breaking change to an API that 200 customers use. How do you do it?

**question_id:** `scn-customer-003`\
**topic_id:** `scn-customer`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

You must make a breaking change to an API that 200 customers use. How do you do it?

**Answer**

**Short answer:** first try to avoid the break. If it is necessary, run both versions side by side, measure who still uses the old one, and help customers to move.

1. **Can it be an addition?** New optional fields and new endpoints break nobody.
2. **Publish version 2 next to version 1.** Let version 1 translate to the new code, so you do not maintain the logic twice.
3. **Announce it early,** with a date, a migration guide and examples. Six to twelve months is common for business customers, and contracts may demand more.
4. **Mark the old version** in the documentation and with `Deprecation` and `Sunset` headers.
5. **Measure usage per customer.** Emails are ignored, but a list of 12 remaining customers can be called.
6. **Do short planned shutdowns** of the old version, announced in advance, to find the customers who did not read anything.
7. **Switch it off** only when you know who will be affected.

Things that also break customers: a new required field, a new enum value, a changed error format, a different sort order or a stricter validation.

**Real-world example** — marking version 1 and recording which customers still use it.

```csharp
var v1 = app.MapGroup("/v1").AddEndpointFilter(async (ctx, next) =>
{
    var http = ctx.HttpContext;
    http.Response.Headers["Deprecation"] = "@1767225600";                   // 1 January 2026
    http.Response.Headers["Sunset"] = "Fri, 01 Jan 2027 00:00:00 GMT";
    http.Response.Headers.Append("Link",
        "<https://docs.example.com/migrate-v2>; rel=\"deprecation\"");

    ApiMetrics.V1Calls.Add(1,
        new KeyValuePair<string, object?>("customer", http.User.FindFirstValue("client_id")),
        new KeyValuePair<string, object?>("route", http.GetEndpoint()?.DisplayName));
    return await next(ctx);
});

// v1 is only a thin translation on top of the current logic
v1.MapGet("/orders/{id:int}", async (int id, OrderService orders, CancellationToken ct) =>
    await orders.GetAsync(id, ct) is { } o ? Results.Ok(OrderV1.From(o)) : Results.NotFound());
```

**Official documentation**

- [API design and versioning](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `API versioning, deprecation, Sunset header, backward compatibility, migration`

**Follow-ups:**

-   What are the pros and cons of versions in the URL and in a header?
-   What do you do if your biggest customer refuses to migrate?
-   How do you detect breaking changes automatically in the pipeline?

## scn-customer-004 --- Your largest customer wants special behaviour that nobody else needs. How do you build it?

**question_id:** `scn-customer-004`\
**topic_id:** `scn-customer`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

Your largest customer wants special behaviour that nobody else needs. How do you build it?

**Answer**

**Short answer:** first challenge the need, then build it as a **general setting or extension point**. Never create a separate code copy for one customer, and never write the customer's name in an `if`.

1. **Understand the problem behind the wish.** "We need a red button" may mean "our staff overlook urgent orders".
2. **Ask whether others would use it.** Then it is a normal feature that this customer gets first.
3. **If it is truly special, choose the smallest mechanism:**
   - a setting per tenant,
   - a rule chosen by configuration,
   - webhooks or an API, so that they build it themselves.
4. **Calculate the full cost:** tests, support and every future change. Agree who pays, and whether it can be removed later.
5. **Write down the decision.** In three years nobody will know why this exists.

A separate branch per customer looks quick. With five customers, each security fix must be made five times.

**Real-world example** — approval rules selected by a tenant setting. The code knows capabilities, not customer names.

```csharp
// Bad: if (tenant.Name == "Contoso") { ... }

public interface IApprovalRule { bool NeedsApproval(Order order); }

public sealed class NoApproval : IApprovalRule
{
    public bool NeedsApproval(Order order) => false;
}
public sealed class AmountApproval(decimal limit) : IApprovalRule
{
    public bool NeedsApproval(Order order) => order.Total > limit;
}

public sealed class ApprovalRules(ITenantSettings settings)
{
    public async Task<IApprovalRule> ForAsync(string tenantId, CancellationToken ct)
    {
        var s = await settings.GetAsync(tenantId, ct);
        return s.ApprovalMode switch
        {
            "amount" => new AmountApproval(s.ApprovalLimit),
            "none" or null => new NoApproval(),
            var unknown => throw new InvalidOperationException($"Unknown approval mode '{unknown}'")
        };
    }
}
```

**Official documentation**

- [Feature management](https://learn.microsoft.com/en-us/azure/azure-app-configuration/feature-management-dotnet-reference)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `multi-tenant, customisation, entitlements, strategy pattern, product decisions`

**Follow-ups:**

-   How do you test all combinations of settings?
-   When would you decline the request?
-   How do feature flags differ from entitlements?

## scn-customer-005 --- A customer says "your application is slow" and gives no details. What is your next step?

**question_id:** `scn-customer-005`\
**topic_id:** `scn-customer`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

A customer says "your application is slow" and gives no details. What is your next step?

**Answer**

**Short answer:** turn a feeling into a measurement. Find out **who**, **which action**, **when** and **how slow**, then compare with your own data for that customer.

1. **Ask short questions.** Which page? All users or one office? Always or at certain times? Since when? What would be fast enough?
2. **Look at their percentiles,** not at the average of all customers. An average of 200 ms can hide a customer who waits for 9 seconds.
3. **Split the time:** browser, network, server, database. If the server needs 100 ms and the user waits 6 seconds, the problem is in front of the server.
4. **Look for what is special about them:** far more data, a slow VPN, an office on another continent, an old browser.
5. **Fix it, then show the before and after numbers.**
6. **Set a target,** so next time you notice it before they do.

Take the complaint seriously even if your dashboards are green. Then the dashboards are measuring the wrong thing.

**Real-world example** — response times per customer and operation, which quickly shows one tenant with a large amount of data.

```kusto
requests
| where timestamp > ago(7d)
| extend tenant = tostring(customDimensions["tenant_id"])
| summarize calls = count(),
            p50 = percentile(duration, 50),
            p95 = percentile(duration, 95)
    by tenant, name
| where calls > 50
| order by p95 desc
| take 20
```

```csharp
// Put the tenant on each trace, so that the query above is possible
app.Use(async (ctx, next) =>
{
    Activity.Current?.SetTag("tenant_id", ctx.User.FindFirstValue("tenant_id"));
    await next();
});
```

**Official documentation**

- [Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `performance, percentiles, real user monitoring, tracing, customer support`

**Follow-ups:**

-   Why do averages hide performance problems?
-   What if the cause is the customer's own network?
-   How do you measure what the user experiences in the browser?

## scn-customer-006 --- A customer claims that your system changed their data by itself. How do you find out what happened?

**question_id:** `scn-customer-006`\
**topic_id:** `scn-customer`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A customer claims that your system changed their data by itself. How do you find out what happened?

**Answer**

**Short answer:** answer with evidence. An audit trail shows who changed what, when, from which value and through which channel. If you do not have one, be honest and add it.

1. **Do not argue.** Say that you will check, and ask for the record and the approximate time.
2. **Collect the evidence:** the audit table, temporal tables, request logs, import files, API calls.
3. **Think of "the system" as several actors:** a colleague of theirs, an integration with their API key, an import, a nightly job, our support team, or a real bug.
4. **Report neutrally.** "The address was changed on 4 March at 10:12 through the API key named *ERP sync*."
5. **If it was our bug,** say so, repair the data and look for other affected customers.

**A useful audit trail** has the actor (person, key or job), the time in UTC, the old and new values and the trace id. Nobody can edit it, it is stored in the same transaction as the change, and it does not contain passwords or other secrets.

**Real-world example** — an EF Core interceptor that records changes in the same transaction.

```csharp
public sealed class AuditInterceptor(ICurrentActor actor, TimeProvider clock) : SaveChangesInterceptor
{
    public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
        DbContextEventData data, InterceptionResult<int> result, CancellationToken ct = default)
    {
        var db = data.Context!;
        var changes = db.ChangeTracker.Entries<IAudited>()
            .Where(e => e.State == EntityState.Modified)
            .SelectMany(e => e.Properties
                .Where(p => p.IsModified && !Equals(p.OriginalValue, p.CurrentValue))
                .Select(p => new AuditRow
                {
                    Entity = e.Metadata.ClrType.Name,
                    EntityId = e.Entity.Id,
                    Field = p.Metadata.Name,
                    OldValue = p.OriginalValue?.ToString(),
                    NewValue = p.CurrentValue?.ToString(),
                    Actor = actor.Name,            // "user:42", "apikey:ERP sync", "job:import"
                    TraceId = Activity.Current?.TraceId.ToString(),
                    AtUtc = clock.GetUtcNow()
                }))
            .ToList();                             // finish reading before adding new entries

        db.AddRange(changes);
        return base.SavingChangesAsync(data, result, ct);
    }
}
```

**Official documentation**

- [Postmortem culture](https://sre.google/sre-book/postmortem-culture/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `audit trail, SaveChangesInterceptor, temporal tables, traceability, dispute`

**Follow-ups:**

-   Which changes does this interceptor miss?
-   How do SQL Server temporal tables compare?
-   How long may you keep an audit trail with personal data?


## scn-customer-incident-01 --- A customer sees errors absent from internal dashboards

**question_id:** `scn-customer-incident-01`\
**topic_id:** `scn-customer`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A customer sees errors absent from internal dashboards. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
healthy = api_status == 200
```

**Answer**

**What happens.** A customer reports errors, but the dashboards show the API returning 200 for everything. "Healthy" is defined as the API status code, so failures that happen in the browser after a successful response (a JavaScript exception rendering the data, a blocked third-party script, a CDN serving an old bundle) are invisible to the team. Telling the customer "we see no errors" is wrong and damages trust.

**What to do first.** Take it seriously and get evidence: the time, account, browser, steps, and with their consent a screenshot, console output or HAR file with sensitive data removed. Correlate it with the exact release and request IDs. Don't sign in as the customer. Reproduce with the same browser and data shape instead.

**Show the outcome.** Fix the bug, and fix the blind spot: add real-user monitoring or client-side error reporting, and measure success as the user sees it (`response_ok and receipt_visible`), for example a synthetic test that completes the flow and checks the confirmation is shown. Tell the customer what was found and fixed.

**Real-world example** — corrected fragment

```text
success = response_ok and receipt_visible
```

**Regression check** — Return valid HTTP with a missing display field. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Postmortem culture](https://sre.google/sre-book/postmortem-culture/)

**Keywords:** `Customers and Stakeholders, scenario, internal, dashboards`

**Follow-ups:**

- What changes if the problem occurs only on one browser version?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Working in a Large Team or Enterprise
**topic_id:** `scn-large-team`
**priority:** `Core`

## scn-large-team-001 --- Your feature needs an API from another team, and it will not be ready for six weeks. How do you avoid waiting?

**question_id:** `scn-large-team-001`\
**topic_id:** `scn-large-team`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

Your feature needs an API from another team, and it will not be ready for six weeks. How do you avoid waiting?

**Answer**

**Short answer:** agree on the **contract** now, build against a fake version, and test the real connection as early as possible.

1. **Write the contract together** as an OpenAPI file: addresses, fields, errors, limits and authentication. One workshop saves weeks.
2. **Put your own interface in front of it,** so their model does not spread through your code.
3. **Build against a fake** that also returns slow answers, errors and empty lists, not only the good case.
4. **Ask for a thin real version early,** even with fixed data. It proves that network, login and firewall work.
5. **Add contract tests** to both pipelines, so that a change on either side is noticed.
6. **Hide the feature behind a flag,** so your code can be merged now.
7. **Make the dependency visible** in both plans, with a name and a date, and talk every week.

If six weeks is too late for the business, show that early. A manager can change priorities, but not in week five.

**Real-world example** — your own interface with a fake that can be switched by configuration and is never used in production.

```csharp
public interface ICreditCheck
{
    Task<CreditResult> CheckAsync(string customerNo, decimal amount, CancellationToken ct);
}

public sealed class FakeCreditCheck : ICreditCheck
{
    public async Task<CreditResult> CheckAsync(string customerNo, decimal amount, CancellationToken ct)
    {
        await Task.Delay(Random.Shared.Next(50, 800), ct);          // realistic waiting time
        return customerNo switch
        {
            "TIMEOUT" => throw new TimeoutException(),
            "ERROR" => throw new HttpRequestException("503 from credit service"),
            _ => new CreditResult(Approved: amount <= 5_000m, Limit: 5_000m)
        };
    }
}

if (builder.Configuration.GetValue<bool>("UseFakeCreditCheck") && !builder.Environment.IsProduction())
    builder.Services.AddSingleton<ICreditCheck, FakeCreditCheck>();
else
    builder.Services.AddHttpClient<ICreditCheck, CreditCheckClient>();
```

**Official documentation**

- [Contract testing](https://docs.pact.io/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `contract-first, OpenAPI, mock, cross-team dependency, integration risk`

**Follow-ups:**

-   What do you do if the real API differs from the contract?
-   How do consumer-driven contract tests work?
-   What if the other team does not reply?

## scn-large-team-002 --- You own a shared NuGet package used by 30 services and need to make a breaking change. How do you proceed?

**question_id:** `scn-large-team-002`\
**topic_id:** `scn-large-team`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

You own a shared NuGet package used by 30 services and need to make a breaking change. How do you proceed?

**Answer**

**Short answer:** offer the old and the new way together, warn at compile time, help teams to move, and remove the old way in a later major version.

1. **Add the new method** and keep the old one, which calls the new one.
2. **Mark the old one** with `[Obsolete]`, with a clear message and a link.
3. **Release a minor version.** Nobody breaks.
4. **Find the users** by searching all repositories, and offer ready-made pull requests for the simple cases.
5. **Remove it in the next major version,** with release notes.
6. **Support the old major version** with security fixes for an agreed time.

**The diamond problem:** service A uses library B and your package. If B was compiled against version 2 and A loads version 3, you get a `MissingMethodException` while the program runs, not while it compiles.

Also ask whether the code should be shared at all. Technical helpers such as logging suit a package. Shared business logic ties 30 services together.

**Real-world example** — an obsolete method, and package validation that fails the build when a change breaks the previous version by accident.

```csharp
public static class ServiceDefaultsExtensions
{
    [Obsolete("Use AddCompanyDefaults(options => ...). Removed in 5.0. https://wiki.example.com/defaults-5",
        DiagnosticId = "CMP001")]
    public static IServiceCollection AddCompanyDefaults(this IServiceCollection services, string serviceName) =>
        services.AddCompanyDefaults(o => o.ServiceName = serviceName);

    public static IServiceCollection AddCompanyDefaults(
        this IServiceCollection services, Action<CompanyOptions> configure) =>
        services.Configure(configure);
}
```

```xml
<PropertyGroup>
  <Version>4.3.0</Version>
  <EnablePackageValidation>true</EnablePackageValidation>
  <PackageValidationBaselineVersion>4.2.0</PackageValidationBaselineVersion>
</PropertyGroup>
```

**Official documentation**

- [NuGet versioning](https://learn.microsoft.com/en-us/nuget/concepts/package-versioning)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `NuGet, semantic versioning, Obsolete, shared library, package validation`

**Follow-ups:**

-   Is adding an optional parameter a breaking change?
-   What do you do with teams that never update?
-   What do central package management and Renovate or Dependabot add?

## scn-large-team-003 --- A feature branch is six weeks old and merging it is painful. How do you get out, and how do you avoid it next time?

**question_id:** `scn-large-team-003`\
**topic_id:** `scn-large-team`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

A feature branch is six weeks old and merging it is painful. How do you get out, and how do you avoid it next time?

**Answer**

**Short answer:** bring main into the branch, split the work into small parts and merge them one by one. From then on, merge daily and hide unfinished work behind a flag.

**Getting out:**
1. **Stop adding features** to the branch.
2. **Merge main into it now** and solve the conflicts together with the people who wrote the other code. `git rerere` remembers solutions that you would otherwise repeat.
3. **Take out independent parts first:** refactoring, new tables, new classes that nothing uses yet. Each becomes a small pull request.
4. **What remains** is the real feature, now much smaller.

**Avoiding it:**
- **Trunk-based development:** branches live for one or two days.
- **Feature flags** keep unfinished work invisible.
- **Branch by abstraction** for large replacements: put an interface in front, build the new version beside the old one, then switch.

Long branches feel safe because nothing breaks today. In fact they only postpone the integration and make it bigger.

**Real-world example** — replacing the tax engine step by step on main. Both versions exist, and a setting decides.

```csharp
public interface ITaxEngine { decimal Calculate(Cart cart); }

// Pull request 1: introduce the interface, no change in behaviour
// Pull requests 2 to 6: build NewTaxEngine in small steps, not yet used
// Pull request 7: the switch, off by default
builder.Services.AddKeyedScoped<ITaxEngine, OldTaxEngine>("old");
builder.Services.AddKeyedScoped<ITaxEngine, NewTaxEngine>("new");
builder.Services.AddScoped<ITaxEngine>(sp =>
{
    var key = sp.GetRequiredService<IOptionsSnapshot<TaxOptions>>().Value.UseNewEngine ? "new" : "old";
    return sp.GetRequiredKeyedService<ITaxEngine>(key);
});
// Last pull request: delete OldTaxEngine, the keys and the setting
```

**Official documentation**

- [Trunk-based development](https://dora.dev/capabilities/trunk-based-development/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `trunk-based development, merge conflict, feature flags, small pull requests, branch by abstraction`

**Follow-ups:**

-   What does a team need before trunk-based development works?
-   When do you rebase and when do you merge?
-   How do you review a feature that is spread over ten pull requests?

## scn-large-team-004 --- Every production change needs approval from a board that meets once a week. How do you release faster without breaking the rules?

**question_id:** `scn-large-team-004`\
**topic_id:** `scn-large-team`\
**difficulty:** `Lead`\
**question_type:** `Scenario`

**Question**

Every production change needs approval from a board that meets once a week. How do you release faster without breaking the rules?

**Answer**

**Short answer:** find out which **risk** the board controls, and show that your pipeline controls it better. Then ask for small, routine changes to be pre-approved.

1. **Talk to the people behind the rule.** Auditors usually want proof of review, testing, separation of duties and traceability. They rarely demand a weekly meeting.
2. **Collect numbers:** how often changes fail, how quickly you recover, how small they are. Large weekly packages are riskier than small daily ones.
3. **Suggest categories.** *Standard* changes are low-risk, repeatable and pre-approved. *Normal* changes go to the board. *Emergency* changes are done first and reviewed afterwards.
4. **Create the evidence automatically:** who wrote it, who reviewed it, which tests passed, what was deployed and when.
5. **Start with one low-risk service** as a trial, and report after two months.

Do not work around the process in secret. One discovered shortcut destroys the trust that you need.

**Real-world example** — a deployment job that requires an approved environment and stores the change record by itself.

```yaml
deploy-production:
  needs: [test, security-scan]
  runs-on: ubuntu-latest
  environment: production            # required reviewers are set on the environment
  permissions: { id-token: write, contents: read }
  steps:
    - uses: azure/login@v2
      with:
        client-id: ${{ vars.AZURE_CLIENT_ID }}
        tenant-id: ${{ vars.AZURE_TENANT_ID }}
        subscription-id: ${{ vars.AZURE_SUBSCRIPTION_ID }}
    - name: Deploy the tested image by digest
      run: az containerapp update -n orders -g rg-shop --image "$IMAGE"
      env:
        IMAGE: registry.example.com/orders@${{ needs.test.outputs.digest }}
    - name: Create the change record
      run: ./scripts/create-change.sh "$GITHUB_SHA" "$GITHUB_ACTOR" "$RUN_URL"
      env:
        RUN_URL: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}
```

**Official documentation**

- [Change approval](https://dora.dev/capabilities/streamlining-change-approval/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `change management, CAB, compliance, separation of duties, deployment automation, audit evidence`

**Follow-ups:**

-   What does separation of duties mean in a small team?
-   Which changes should always need a person's approval?
-   Which DORA metrics would you show?

## scn-large-team-005 --- You are asked to review a pull request with 4,000 changed lines by tomorrow. What do you do?

**question_id:** `scn-large-team-005`\
**topic_id:** `scn-large-team`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

You are asked to review a pull request with 4,000 changed lines by tomorrow. What do you do?

**Answer**

**Short answer:** do not approve it unread, and do not block it without help. Talk to the author, split what can be split, and review the risky parts carefully.

1. **Find out what is in it.** Often 3,000 lines are generated code, renamed files or formatting.
2. **Ask for a walkthrough** of 20 minutes. It is faster than reading without context.
3. **Suggest a split:** pure renames, refactoring without changed behaviour, then the feature. Offer to help with it.
4. **If it cannot be split,** review in order of risk: security, data changes, money, concurrency, public interfaces. Then the tests. Style comes last.
5. **Say what you did not check.** "I reviewed the payment part and the migration, but not the CSS."
6. **Discuss the deadline openly.** If it must go out tomorrow, put it behind a flag.

**Prevent it:** agree on the design before coding, aim for a few hundred lines at most, and let tools handle formatting. People find fewer faults in a huge change, not more.

**Real-world example** — Git commands that show the real size, and settings that hide generated files in the review.

```bash
git fetch origin
git diff --stat -M origin/main...feature/new-billing -- . ':!*.Designer.cs' ':!*/packages.lock.json'
git diff -w -M --color-moved=dimmed-zebra origin/main...feature/new-billing   # moved code is greyed out
git log --oneline origin/main..feature/new-billing                           # review commit by commit
```

```text
# .gitattributes: GitHub collapses these files in pull requests
**/Migrations/*.Designer.cs  linguist-generated=true
**/*.g.cs                    linguist-generated=true
```

**Official documentation**

- [Code review guidance](https://google.github.io/eng-practices/review/reviewer/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `code review, pull request size, review quality, generated code, collaboration`

**Follow-ups:**

-   What do you do if the author is more senior and under pressure?
-   Which review comments should a tool make instead of a person?
-   Who is responsible if a reviewed change breaks production?

## scn-large-team-006 --- Five teams work in one large application and keep breaking each other's code. How do you bring order?

**question_id:** `scn-large-team-006`\
**topic_id:** `scn-large-team`\
**difficulty:** `Lead`\
**question_type:** `Scenario`

**Question**

Five teams work in one large application and keep breaking each other's code. How do you bring order?

**Answer**

**Short answer:** give each part an owner and a small public interface, and let the build enforce it. You need clear **boundaries** first, and not necessarily microservices.

1. **Draw the modules** by business area, such as Orders, Billing and Customers, and give each one to a team.
2. **Hide the internals.** Other modules see only a `Contracts` project. Everything else is `internal`.
3. **Separate the data.** Each module has its own schema, and nobody joins the tables of another module. This is the hardest step and the most valuable.
4. **Enforce it with architecture tests.** A rule on a wiki page is broken within a month.
5. **Set up CODEOWNERS,** so that changes are reviewed by the team that owns the code.
6. **Communicate with events** where an immediate answer is not needed.
7. **Improve step by step.** Record existing violations and allow no new ones.

Later, a clean module can become its own service if it needs independent scaling or releases. With unclear boundaries, you would only build a distributed version of the same mess.

**Real-world example** — an architecture test with NetArchTest that stops the build when a team uses another team's internals.

```csharp
public class ModuleRules
{
    public static TheoryData<string, string> Pairs => new()
    {
        { "Shop.Orders", "Shop.Billing" },
        { "Shop.Billing", "Shop.Orders" },
    };

    [Theory, MemberData(nameof(Pairs))]
    public void Modules_only_use_contracts_of_other_modules(string module, string other)
    {
        var result = Types.InAssembly(Assembly.Load(module))
            .ShouldNot()
            .HaveDependencyOnAny($"{other}.Domain", $"{other}.Data")
            .GetResult();

        Assert.True(result.IsSuccessful,
            $"{module} uses internals of {other}: {string.Join(", ", result.FailingTypeNames ?? [])}");
    }
}
```

```text
# .github/CODEOWNERS
/src/Shop.Orders/    @example-org/team-orders
/src/Shop.Billing/   @example-org/team-billing
```

**Official documentation**

- [Working agreements](https://www.atlassian.com/team-playbook/plays/working-agreements)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `modular monolith, architecture tests, CODEOWNERS, module boundaries, team ownership`

**Follow-ups:**

-   How do you separate two modules that share a table?
-   When is it time to turn a module into a service?
-   Who owns the code that everybody uses?


## scn-large-team-incident-01 --- A shared contract change breaks three teams

**question_id:** `scn-large-team-incident-01`\
**topic_id:** `scn-large-team`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A shared contract change breaks three teams. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
publish(schema)
```

**Answer**

**What happens.** A team publishes a change to a shared schema (an event or API contract) that looked compatible to them, but three consuming teams break: one parses strictly, one relied on a field that was removed, one on an enum value that changed. The producer had no evidence about how consumers actually use the contract.

**What to do first.** Roll back or restore compatibility first so the consumers recover, and tell the affected teams what happened and the plan. Then collect real consumer expectations: each consumer contributes contract tests or sample fixtures (consumer-driven contracts, for example with Pact, or schema-registry compatibility rules).

**Show the outcome.** Make compatibility a release gate: the producer can publish only when every required consumer's checks pass. Release breaking changes as additive steps instead: add the new field, let consumers migrate (each with a named owner and date), then remove the old field. Report the new process and the time to detect a breaking change, which should now be "in the producer's CI" rather than "in production".

**Real-world example** — corrected fragment

```text
publish_allowed = all(check(c,schema) for c in required_consumers)
```

**Regression check** — Remove a required property and demonstrate a blocked release. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Contract testing](https://docs.pact.io/)

**Keywords:** `Working in a Large Team or Enterprise, scenario, three, teams`

**Follow-ups:**

- What changes if a consumer team misses the migration date?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Working in a Small Team or Startup
**topic_id:** `scn-small-team`
**priority:** `Strong`

## scn-small-team-001 --- The only developer has left, there is no documentation, and the system is yours from today. Where do you start?

**question_id:** `scn-small-team-001`\
**topic_id:** `scn-small-team`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

The only developer has left, there is no documentation, and the system is yours from today. Where do you start?

**Answer**

**Short answer:** secure access first, then make sure you can build, deploy and restore. Only after that do you change code.

1. **Day 1, access:** source code, cloud accounts, domain names, certificates, app stores and the password manager. Change the credentials that the former colleague knew.
2. **Week 1, safety:** Is there a backup, and have you **restored** it? Can you build the running version from the source? Can you deploy it without a change?
3. **Week 1, what runs where:** list the servers, jobs, integrations and monthly invoices. The invoices reveal forgotten services.
4. **Week 2, knowledge:** ask users what they do every day and what breaks often. Read the Git history for the files that change most.
5. **Then add** basic monitoring, a README and tests for the two or three most important processes.
6. **Make only small changes** for a while, and tell management honestly about the risks.

Resist the wish to rewrite everything. At this point you do not know why the strange parts are there.

**Real-world example** — commands that quickly show where the important and fragile code is.

```bash
# The files that change most often: start reading here
git log --since="18 months ago" --format= --name-only -- '*.cs' | sort | uniq -c | sort -rn | head -20

# What is outdated or known to be vulnerable?
dotnet list package --vulnerable --include-transitive
dotnet list package --outdated

# Which external systems does it talk to?
grep -rnE "https?://|Server=|AddHttpClient" --include=*.cs --include=*.json --include=*.config . | head -50
```

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `legacy takeover, onboarding, documentation, risk, access`

**Follow-ups:**

-   What do you do if the source code does not match the running version?
-   How do you explain the risks to a manager without technical knowledge?
-   What do you write down first?

## scn-small-team-002 --- The product has no automated tests and is released every week. Where do you begin?

**question_id:** `scn-small-team-002`\
**topic_id:** `scn-small-team`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

The product has no automated tests and is released every week. Where do you begin?

**Answer**

**Short answer:** do not stop for three months to write tests. Start with a few tests for the processes that earn money, and add a test with each bug fix and each change.

1. **Choose the five most important processes** together with the business: log in, place an order, pay, send the invoice.
2. **Test them through the API** with a real database. Such tests need no change to the old code, and each one covers a lot.
3. **Run them on each pull request,** otherwise they will be out of date in a month.
4. **For each bug,** first write a test that fails.
5. **Before changing old code,** record its present behaviour with a *characterization test*, even if that behaviour looks strange.
6. **Add unit tests** where the logic is complicated, such as prices and dates.

Do not set a target such as "80% coverage". You will get many tests for simple properties and none for the payment.

**Real-world example** — one test that checks routing, login, validation, database and JSON together, using Testcontainers.

```csharp
public sealed class ShopFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly MsSqlContainer _sql =
        new MsSqlBuilder("mcr.microsoft.com/mssql/server:2022-latest").Build();

    public async Task InitializeAsync() => await _sql.StartAsync();
    async Task IAsyncLifetime.DisposeAsync() => await _sql.DisposeAsync();

    protected override void ConfigureWebHost(IWebHostBuilder builder) =>
        builder.UseSetting("ConnectionStrings:Shop", _sql.GetConnectionString());
}

public class OrderTests(ShopFactory factory) : IClassFixture<ShopFactory>
{
    [Fact]
    public async Task Customer_can_place_an_order()
    {
        var client = factory.CreateClient();
        var response = await client.PostAsJsonAsync("/orders", new { sku = "A-1", quantity = 2 });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var order = await client.GetFromJsonAsync<OrderDto>(response.Headers.Location);
        Assert.Equal(2, order!.Quantity);
    }
}
```

**Official documentation**

- [Testing in .NET](https://learn.microsoft.com/en-us/dotnet/core/testing/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `characterization test, WebApplicationFactory, Testcontainers, test strategy, legacy code`

**Follow-ups:**

-   Why not use the EF Core in-memory provider here?
-   How do you test code that sends emails or charges cards?
-   How do you convince a manager who sees tests as a waste of time?

## scn-small-team-003 --- The founder wants microservices "like Netflix", but the team has four developers. What do you recommend?

**question_id:** `scn-small-team-003`\
**topic_id:** `scn-small-team`\
**difficulty:** `Lead`\
**question_type:** `Scenario`

**Question**

The founder wants microservices "like Netflix", but the team has four developers. What do you recommend?

**Answer**

**Short answer:** recommend a **modular monolith**: one deployment with clear internal boundaries. Microservices mainly solve problems of many teams, and four people do not have those problems.

1. **Ask what the wish is about.** Scaling? Investors? Hiring? Faster releases? Each has a cheaper answer.
2. **Name the price of microservices:** several pipelines, network errors, distributed transactions, tracing, versioned interfaces and more on-call work. For four people this can take a large part of the week.
3. **Show what one application can do.** A well-built ASP.NET Core application on a few instances serves many more users than most young companies have.
4. **Keep the option open.** With clear modules, separate schemas and events inside the process, you can take out one part later.
5. **Agree on triggers** to review the decision: more than about three teams, one part with a very different load, or different security rules.

Record the decision, so that the discussion does not start again every quarter.

**Real-world example** — modules in one process. They know each other only through events, so a module could become a service later.

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services
    .AddCatalogModule(builder.Configuration)     // own DbContext, schema "catalog"
    .AddOrdersModule(builder.Configuration)      // own DbContext, schema "orders"
    .AddBillingModule(builder.Configuration);    // own DbContext, schema "billing"

var app = builder.Build();
app.MapCatalog();
app.MapOrders();
app.MapBilling();
app.Run();

// Billing reacts to an event from the contracts of Orders and never touches the orders tables
internal sealed class CreateInvoiceWhenOrderPlaced(BillingDb db) : IEventHandler<OrderPlaced>
{
    public async Task HandleAsync(OrderPlaced e, CancellationToken ct)
    {
        db.Invoices.Add(Invoice.For(e.OrderId, e.Total));
        await db.SaveChangesAsync(ct);
    }
}
```

**Official documentation**

- [Common architectures](https://learn.microsoft.com/en-us/dotnet/architecture/modern-web-apps-azure/common-web-application-architectures)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `modular monolith, microservices, architecture decision, team size, operational cost`

**Follow-ups:**

-   What would make you change your mind?
-   How do you disagree with a founder without losing their trust?
-   Which part would you take out first, and why?

## scn-small-team-004 --- You have no operations team and no budget for expensive tools. What is the minimum monitoring you set up?

**question_id:** `scn-small-team-004`\
**topic_id:** `scn-small-team`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

You have no operations team and no budget for expensive tools. What is the minimum monitoring you set up?

**Answer**

**Short answer:** you need to learn about a failure before the customers do, and find the reason within minutes. Four things are enough to start.

1. **A check from outside** every minute that calls a health endpoint and sends a message to your phone.
2. **Central, structured logs** that you can search, with a trace id.
3. **Three numbers per endpoint:** how many requests, how many errors, how long they take. OpenTelemetry delivers these almost for free.
4. **A backup that is tested.** An alert should tell you if the last backup is older than a day.

Then add one or two **business alerts**, such as "no order in the last hour between 9:00 and 18:00". They find problems that no technical metric shows.

Keep the number of alerts small. Agree on who reacts at night and whether anybody does. For many young products "from 7 in the morning" is a fair answer, as long as the customers know it.

**Real-world example** — health endpoints and OpenTelemetry in a few lines. The exporter works with many free and paid tools.

```csharp
builder.Services.AddHealthChecks()
    .AddDbContextCheck<ShopDb>(tags: ["ready"]);

builder.Services.AddOpenTelemetry()
    .ConfigureResource(r => r.AddService("shop"))
    .WithTracing(t => t.AddAspNetCoreInstrumentation().AddHttpClientInstrumentation())
    .WithMetrics(m => m.AddAspNetCoreInstrumentation().AddRuntimeInstrumentation())
    .WithLogging()
    .UseOtlpExporter();      // target from OTEL_EXPORTER_OTLP_ENDPOINT

var app = builder.Build();
// Alive: the process answers. A failed database must not cause a restart loop.
app.MapHealthChecks("/health/live", new() { Predicate = _ => false });
// Ready: the external check calls this one
app.MapHealthChecks("/health/ready", new() { Predicate = c => c.Tags.Contains("ready") });
```

**Official documentation**

- [Monitoring distributed systems](https://sre.google/sre-book/monitoring-distributed-systems/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `health checks, OpenTelemetry, uptime monitoring, small team, alerts`

**Follow-ups:**

-   Why should the liveness check not test the database?
-   How do you keep the costs for logs low?
-   What do you tell customers about your support hours?

## scn-small-team-005 --- Should a small team build its own login, background jobs and billing, or buy them?

**question_id:** `scn-small-team-005`\
**topic_id:** `scn-small-team`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

Should a small team build its own login, background jobs and billing, or buy them?

**Answer**

**Short answer:** build what makes your product special, and buy or reuse the rest. Login and payment are almost never special, and mistakes there are expensive.

| Part | Usual advice | Reason |
|---|---|---|
| Login | a hosted identity provider or ASP.NET Core Identity | passwords, MFA, account recovery and attacks are hard |
| Card payments | a payment provider | card data brings strict security rules |
| Background jobs | an open-source library | retries and dashboards are already solved |
| Your core process | build | this is why customers pay you |

**Compare honestly:**
- Building costs more than the first version: maintenance, security, on-call work and training.
- Buying costs more than the price: integration, limits, price increases and the risk that the supplier disappears.

**Questions to ask before buying:** Can we export our data? What does it cost with ten times as many users? Where is the data stored? Is the licence suitable? Some .NET libraries have moved to commercial licences in recent years, so check this when you update.

Put your own small interface in front of suppliers that you may want to replace.

**Real-world example** — using Hangfire for background work instead of writing your own queue table, retry logic and dashboard.

```csharp
builder.Services.AddHangfire(c => c
    .UseRecommendedSerializerSettings()
    .UseSqlServerStorage(builder.Configuration.GetConnectionString("Shop")));
builder.Services.AddHangfireServer(o => o.WorkerCount = 5);

var app = builder.Build();
app.MapHangfireDashboardWithAuthorizationPolicy("AdminsOnly", "/jobs");

// Survives restarts and is retried automatically, so the job must be safe to repeat
app.MapPost("/orders/{id:int}/confirm", (int id, IBackgroundJobClient jobs) =>
{
    jobs.Enqueue<ConfirmationEmail>(x => x.SendAsync(id, CancellationToken.None));
    return Results.Accepted();
});
```

**Official documentation**

- [DACI decision framework](https://www.atlassian.com/team-playbook/plays/daci)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `build vs buy, identity provider, Hangfire, total cost, vendor lock-in`

**Follow-ups:**

-   How do you leave a supplier again?
-   When is it right to build something that you could buy?
-   How do you check an open-source library before you depend on it?


## scn-small-team-incident-01 --- Only one person can restore production

**question_id:** `scn-small-team-incident-01`\
**topic_id:** `scn-small-team`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Only one person can restore production. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
can_restore = backup_exists
```

**Answer**

**What happens.** Backups exist, so the team assumes it can restore. But only one person has ever done a restore, the steps live in their head, and nobody has checked that the backups are actually restorable within the required time. When that person is on holiday during an incident, the team discovers how fragile this is.

**What to do first.** Raise it as a risk with the team lead and product owner, then schedule a restore drill in an isolated environment. The experienced person *pairs* with someone else, who does the typing, while they write a runbook as they go: where backups are, credentials and permissions needed, commands, and how to verify.

**Show the outcome.** Define "ready" measurably: the restored data passes a checksum or row-count check, the application passes smoke tests against it, and the restore finishes within the target recovery time. Then rotate: a different person performs the drill each quarter using only the runbook, and fixes the runbook where it was wrong. Report the measured restore time against the target.

**Real-world example** — corrected fragment

```text
ready = checksum_ok and smoke_passed and minutes <= target
```

**Regression check** — Have the secondary operator recover a sanitized snapshot. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)

**Keywords:** `Working in a Small Team or Startup, scenario, restore, production`

**Follow-ups:**

- What changes if the recovery target is missed by ten minutes?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Planning, Quality and Delivery
**topic_id:** `scn-delivery`
**priority:** `Core`

## scn-delivery-001 --- You must estimate a feature, but the requirement is one vague sentence. What do you do?

**question_id:** `scn-delivery-001`\
**topic_id:** `scn-delivery`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

You must estimate a feature, but the requirement is one vague sentence. What do you do?

The ticket says only: "Customers should be able to import their products from Excel."

**Answer**

**Short answer:** do not give a number yet. Ask the questions that change the size, give a **range** with your assumptions, and use a short time-limited test to remove the largest uncertainty.

1. **Ask what drives the size:** How many rows? One fixed format, or any file? What happens with errors? Who may do it? Are existing products updated?
2. **Write down examples.** A real file from a real customer answers more than an hour of discussion.
3. **Name the largest unknown** and test it for one or two days. This is a **spike**. Its result is knowledge, not finished code.
4. **Cut a first version** that is useful: one template, at most 5,000 rows, a list of errors, no updates.
5. **Give a range:** "The first version takes 5 to 8 days if we use one template. Free column mapping would add about 3 weeks."
6. **Include the rest:** tests, security, documentation, support and release.
7. **Correct the estimate early** when you learn something new.

An estimate is not a promise. If somebody needs a fixed date, talk about which scope fits.

**Real-world example** — turning the sentence into examples that can be discussed, and that later become tests.

```gherkin
Feature: Import products from Excel (first version)

  Scenario: All rows are valid
    Given a file based on the template with 120 valid products
    When the customer imports the file
    Then 120 products are created
    And the customer sees "120 imported, 0 rejected"

  Scenario: Some rows are wrong
    Given a file with 118 valid products and 2 without a price
    When the customer imports the file
    Then no product is created            # decided with the product owner on 4 March
    And the customer sees the row numbers and reasons of both errors

  Scenario: Too many rows
    Given a file with 5001 products
    When the customer imports the file
    Then the file is rejected with "At most 5000 rows are possible"
```

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `estimation, requirements, spike, vertical slice, uncertainty`

**Follow-ups:**

-   What do you do if the product owner insists on one number?
-   How do you handle an estimate that turns out to be far too low?
-   What do you think about story points?

## scn-delivery-002 --- A tester finds a serious bug one hour before the release. Do you release or not?

**question_id:** `scn-delivery-002`\
**topic_id:** `scn-delivery`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

A tester finds a serious bug one hour before the release. Do you release or not?

**Answer**

**Short answer:** decide by **impact, probability and the way back**, together with the product owner. The question is not "is there a bug?" but "is it better for customers to release or to wait?".

1. **Understand it quickly:** Who is affected, how often, and how badly? Is data lost? Is there a workaround?
2. **Check whether it is new.** If production already has the same bug, the release does not make it worse.
3. **Look for a third way:** switch off only this feature with a flag, remove one change, or release to 5% of users.
4. **Clear reasons to stop:** lost or wrong data, wrong amounts of money, security holes, or no way back.
5. **Do not rush a fix** in the last hour without a test. A quick fix is often the cause of the next incident.
6. **Let the responsible person decide,** and write down the decision and the reason.
7. **If you postpone,** say immediately to whom, why and until when.

Small, frequent releases make this question much easier. Waiting a day is then no problem.

**Real-world example** — releasing without the faulty part. The flag is off, and the server refuses the action as well, not only the button.

```csharp
app.MapPost("/orders/{id:int}/split", async (int id, SplitOrder input, IVariantFeatureManager features,
    OrderService orders, CancellationToken ct) =>
{
    // BUG-2291: split orders lose their discount. Off until it is fixed.
    if (!await features.IsEnabledAsync("SplitOrders", ct))
        return Results.Problem("Splitting orders is not available at the moment.", statusCode: 503);

    return Results.Ok(await orders.SplitAsync(id, input, ct));
});
```

**Official documentation**

- [Safe deployment](https://learn.microsoft.com/en-us/azure/well-architected/operational-excellence/safe-deployments)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `go/no-go, risk assessment, release decision, feature flag, quality`

**Follow-ups:**

-   Who should make the final decision?
-   What do you do if you are overruled?
-   How could the bug have been found a week earlier?

## scn-delivery-003 --- Support work takes up half of every sprint, and planned features are always late. What do you change?

**question_id:** `scn-delivery-003`\
**topic_id:** `scn-delivery`\
**difficulty:** `Lead`\
**question_type:** `Scenario`

**Question**

Support work takes up half of every sprint, and planned features are always late. What do you change?

**Answer**

**Short answer:** make the work visible, protect part of the team from interruptions, and remove the most frequent causes permanently.

1. **Measure for two or three sprints.** Record every support case with its cause and the time it took.
2. **Plan honestly.** If 50% is support, plan only 50% for features. The plan becomes smaller, but it becomes true.
3. **Use a rotation.** One person per week takes all the interruptions, and the others can concentrate. This also spreads knowledge.
4. **Sort the causes.** A few usually create most of the cases. Each needs its own answer:
   - a bug: fix it properly,
   - an unclear screen: improve the text,
   - a task only developers can do: build a small tool for support,
   - the same question again and again: write a help page.
5. **Reserve time** for this, such as 20%, and show the falling number of cases.
6. **Define what is urgent** together with support, so that not everything is.

**Real-world example** — support asks developers ten times a week to unlock a user or send an invoice again. A small, safe tool with an audit trail removes these cases.

```csharp
var support = app.MapGroup("/support").RequireAuthorization("SupportStaff");

support.MapPost("/invoices/{id:int}/resend", async (int id, SupportAction action, ClaimsPrincipal user,
    ShopDb db, IOutbox outbox, TimeProvider clock, CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(action.TicketNumber))
        return Results.ValidationProblem(new Dictionary<string, string[]>
            { ["ticketNumber"] = ["A ticket number is required."] });
    if (!await db.Invoices.AnyAsync(i => i.Id == id, ct)) return Results.NotFound();

    outbox.Add(new ResendInvoice(id));
    db.SupportAudit.Add(new SupportAuditRow(
        user.FindFirstValue(ClaimTypes.NameIdentifier)!, "resend-invoice", id, action.TicketNumber, clock.GetUtcNow()));
    await db.SaveChangesAsync(ct);               // action and audit row together
    return Results.Accepted();
});
```

**Official documentation**

- [Eliminating toil](https://sre.google/sre-book/eliminating-toil/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `interrupt work, capacity planning, support rotation, root cause, self-service`

**Follow-ups:**

-   What do you do if one customer causes most of the cases?
-   How do you prevent the best developer from getting all the hard cases?
-   Which numbers would you show to management?

## scn-delivery-004 --- A developer submits AI-generated code that works but that they cannot explain. How do you handle it?

**question_id:** `scn-delivery-004`\
**topic_id:** `scn-delivery`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

A developer submits AI-generated code that works but that they cannot explain. How do you handle it?

**Answer**

**Short answer:** the rule is the same as for code from any other source: whoever submits it must understand it and is responsible for it. Help the person to understand it, and do not turn it into a discussion about tools.

1. **Ask real questions** in the review: "What happens if two requests arrive at the same time?" "Why this package?"
2. **Do not approve it** while nobody can answer. Somebody must be able to repair it at night.
3. **Go through it together.** Often half of it can be removed.
4. **Check typical weaknesses:** invented or unknown packages, missing authorisation, swallowed exceptions, old APIs, tests that only confirm what the code does, and copied licences.
5. **Talk in private,** not in the comments, if it happens again. Ask about the reason. It is often time pressure or uncertainty.
6. **Agree on team rules:** which tools are allowed, which data may not be entered, small changes, and the same tests and reviews for everyone.

Do not forbid the tools. People would then use them secretly, with the same problems and less openness.

**Real-world example** — the code looks good and all tests are green, but the review question "what if two requests arrive at the same time?" reveals the fault.

```csharp
// Generated: works in each test with a single user
public async Task<bool> RedeemAsync(string code, int customerId, CancellationToken ct)
{
    var voucher = await _db.Vouchers.SingleOrDefaultAsync(v => v.Code == code, ct);
    if (voucher is null || voucher.RedeemedBy is not null) return false;
    voucher.RedeemedBy = customerId;             // two requests can both reach this line
    await _db.SaveChangesAsync(ct);
    return true;
}

// After the review: the database decides, and only one request can win
public async Task<bool> RedeemOnceAsync(string code, int customerId, CancellationToken ct) =>
    await _db.Vouchers
        .Where(v => v.Code == code && v.RedeemedBy == null)
        .ExecuteUpdateAsync(s => s.SetProperty(v => v.RedeemedBy, customerId), ct) == 1;
```

**Official documentation**

- [Code review guidance](https://google.github.io/eng-practices/review/reviewer/)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `AI-generated code, code review, ownership, mentoring, team rules`

**Follow-ups:**

-   Which tasks would you not give to an AI assistant?
-   How do juniors still learn the basics?
-   How do you check a package that an assistant suggests?

## scn-delivery-005 --- The finished feature does exactly what the ticket says, but the customer says it is not what they wanted. What went wrong?

**question_id:** `scn-delivery-005`\
**topic_id:** `scn-delivery`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

The finished feature does exactly what the ticket says, but the customer says it is not what they wanted. What went wrong?

**Answer**

**Short answer:** the misunderstanding was found at the end instead of at the beginning. Solve the present case without looking for someone to blame, then shorten the time until the customer sees something.

**Now:**
1. **Let the customer show you** their real work. Do not defend the ticket.
2. **Find the smallest change** that makes it useful. Often the logic is right and only the process is wrong.
3. **Agree openly** what is a correction and what is a new wish, together with the product owner.

**Next time:**
1. **Write the goal,** not only the solution: "The warehouse wants to see late orders before 8 o'clock."
2. **Discuss examples** before coding, with development, test and the business. Half an hour is enough.
3. **Show something early:** a sketch after one day, a first working version after a few days.
4. **Turn the examples into tests,** so that everybody means the same thing by "done".
5. **Measure the use** after the release. A feature that nobody opens was not a success, even if it has no bugs.

As a developer you may and should ask "what do you need this for?".

**Real-world example** — the ticket said "show late orders". Only an example made clear that weekends do not count. The test keeps this knowledge.

```csharp
public static class Delivery
{
    /// <summary>Late = more than two working days after the order date (agreed with the warehouse).</summary>
    public static bool IsLate(DateOnly ordered, DateOnly today)
    {
        int workingDays = 0;
        for (var d = ordered.AddDays(1); d <= today; d = d.AddDays(1))
            if (d.DayOfWeek is not (DayOfWeek.Saturday or DayOfWeek.Sunday)) workingDays++;
        return workingDays > 2;
    }
}

public class LateOrderTests
{
    [Theory]
    [InlineData("2026-03-06", "2026-03-09", false)]   // Friday to Monday: 1 working day
    [InlineData("2026-03-06", "2026-03-10", false)]   // Friday to Tuesday: 2 working days
    [InlineData("2026-03-06", "2026-03-11", true)]    // Friday to Wednesday: 3 working days
    public void Weekends_do_not_count(string ordered, string today, bool late) =>
        Assert.Equal(late, Delivery.IsLate(DateOnly.Parse(ordered, CultureInfo.InvariantCulture),
                                           DateOnly.Parse(today, CultureInfo.InvariantCulture)));
}
```

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)
- [National Careers Service interview guidance](https://nationalcareers.service.gov.uk/careers-advice/interview-advice)

**Keywords:** `acceptance criteria, feedback loop, demo, requirements, example mapping`

**Follow-ups:**

-   What do you do if the customer changes their mind after each demo?
-   How do you work when you never meet the end users?
-   What about public holidays in this example?

## scn-delivery-incident-01 --- A deadline depends on an unfinished optional feature

**question_id:** `scn-delivery-incident-01`\
**topic_id:** `scn-delivery`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A deadline depends on an unfinished optional feature. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
release = core_ready and extras_ready
```

**Answer**

**What happens.** The release is defined as "core flow *and* the optional extras". The core flow is ready, but the extras aren't, so the whole release, including the part customers urgently need, is about to slip past the deadline.

**What to do first.** Talk to the stakeholders early with facts: what is done, what isn't, and the options with their trade-offs. Usually the best option is to ship the complete, tested core on time and the extras later. Agree the scope change explicitly rather than quietly cutting it.

**Show the outcome.** Separate the release from the feature: merge the extras behind a feature flag that is *off by default*, test that the core works with the flag off, and turn the extras on (perhaps for a pilot group first) when they're ready. Release on the date, then report the follow-up date for the extras and whether it was met. Mention removing the flag once it's fully rolled out, so flags don't pile up.

**Real-world example** — corrected fragment

```text
show_extras = enabled and extras_ready
```

**Regression check** — Disable extras and exercise every core acceptance path. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Atlassian Team Playbook](https://www.atlassian.com/team-playbook/plays)

**Keywords:** `Planning, Quality and Delivery, scenario, optional, feature`

**Follow-ups:**

- What changes if the optional feature requires a shared schema change?
- Which outcome would you revisit with the team a week later?
