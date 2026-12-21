# TOPIC --- Deployments and Release Pipelines
**topic_id:** `scn-deploy`
**priority:** `Core`

## scn-deploy-001 --- A release has just broken production. Do you roll back or fix forward?

**question_id:** `scn-deploy-001`\
**topic_id:** `scn-deploy`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A release has just broken production. Do you roll back or fix forward?

You deployed an orders API ten minutes ago. Error rate went from 0.1% to 8%, and the release also contained a database migration.

**Answer**

**Short answer:** restore service first, find the cause second. Roll back by default, and fix forward only when rolling back is unsafe or slower.

1. **Confirm the link.** Compare the error graph with the deployment marker. Did the errors start with the release?
2. **Check whether rollback is safe.** Can the old version run on the new schema? If the migration only added things, yes. If it dropped or renamed a column, no.
3. **Try the cheapest switch first:** turn off the feature flag, then swap the slot back, then redeploy the previous image.
4. **Tell people** what is happening, and freeze other deployments.
5. **Verify with data:** error rate, latency and one real order, not just "the pods are green".
6. **Afterwards,** reproduce the fault, add a test, and ask why the pipeline did not catch it.

**Real-world example** — rolling back by swapping App Service slots or by undoing a Kubernetes rollout. Both reuse an artifact that already worked, so nothing is rebuilt under pressure.

```bash
# App Service: the previous version is still warm in the staging slot
az webapp deployment slot swap -g rg-shop -n orders-api --slot staging --target-slot production

# Kubernetes: go back to the previous ReplicaSet and wait for it
kubectl rollout undo deployment/orders-api
kubectl rollout status deployment/orders-api --timeout=120s
```

**Example walkthrough.** Check the selected namespace and context when comparing output. Objects with the same name can belong to different deployments.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `rollback, fix forward, deployment slots, blue-green, release, incident`

**Follow-ups:**

-   When is fixing forward the better choice?
-   How do you make every migration safe to roll back past?
-   Who should be allowed to trigger a rollback?

## scn-deploy-002 --- A release must rename a database column, but old and new versions run side by side during deployment. How do you do it?

**question_id:** `scn-deploy-002`\
**topic_id:** `scn-deploy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

A release must rename a database column, but old and new versions run side by side during deployment. How do you do it?

The table has 40 million rows, and the service is deployed with a rolling update.

**Answer**

**Short answer:** never rename in one step. Use **expand and contract**, spread over several releases, so each version works with the schema before and after it.

1. **Expand:** add the new nullable column. The old code ignores it.
2. **Write both:** the new code writes both columns and still reads the old one.
3. **Backfill** existing rows in small batches, outside the deployment.
4. **Switch reads** to the new column once a check shows no differences.
5. **Contract:** stop writing the old column, and drop it in a later release.

An EF Core rename migration looks harmless, but it breaks every old instance that is still running. It also makes rollback impossible without another migration.

Run migrations as their own pipeline step, not with `Database.Migrate()` at startup on every instance. EF Core 9 and later take a migration lock, but the application would still need schema-change permissions.

**Real-world example** — backfilling in batches so that locks stay short and the transaction log does not explode.

```sql
-- Release 1 (expand)
ALTER TABLE dbo.Customers ADD EmailAddress nvarchar(256) NULL;
GO
-- After release 2 writes both columns: backfill in small batches
DECLARE @rows int = 1;
WHILE @rows > 0
BEGIN
    UPDATE TOP (5000) dbo.Customers
    SET    EmailAddress = Mail
    WHERE  EmailAddress IS NULL AND Mail IS NOT NULL;
    SET @rows = @@ROWCOUNT;
    WAITFOR DELAY '00:00:00.200';   -- let other work in
END
GO
-- Last release (contract), only when nothing reads Mail any more
ALTER TABLE dbo.Customers DROP COLUMN Mail;
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `expand and contract, zero downtime, EF Core migrations, backward compatible, rolling deployment`

**Follow-ups:**

-   How do you keep the two columns in sync while old instances still write only the old one?
-   How do you prove that nothing reads the old column?
-   What is an EF Core migration bundle, and why use one in a pipeline?

## scn-deploy-003 --- The build pipeline takes 50 minutes and 40 developers are waiting on it. How do you speed it up?

**question_id:** `scn-deploy-003`\
**topic_id:** `scn-deploy`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

The build pipeline takes 50 minutes and 40 developers are waiting on it. How do you speed it up?

**Answer**

**Short answer:** measure first, then cut the slowest stage. Aim for feedback in about ten minutes on a pull request, and move slow checks to a later stage.

1. **Measure each step** over the last few weeks. Usually two or three steps take most of the time.
2. **Stop repeating work:** restore once, build once, then use `--no-restore` and `--no-build`.
3. **Cache NuGet packages** with a key based on the lock files.
4. **Run jobs in parallel:** unit tests, integration tests and the frontend build do not depend on each other.
5. **Split slow suites** across agents.
6. **Run only what is affected** in a large repository, with a full run on main as a safety net.
7. **Cancel outdated runs** when a new commit arrives.

Translate the result for management: 40 developers who each wait 40 minutes less per day is a large saving compared with the cost of extra agents.

**Real-world example** — a GitHub Actions workflow with caching, cancellation and a split test suite.

```yaml
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        suite: [Unit, Api, Data]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with:
          dotnet-version: 10.0.x
          cache: true
          cache-dependency-path: '**/packages.lock.json'
      - run: dotnet restore --locked-mode
      - run: dotnet build -c Release --no-restore
      - run: dotnet test -c Release --no-build --filter "Category=${{ matrix.suite }}"
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `CI pipeline, caching, parallel jobs, test splitting, feedback time`

**Follow-ups:**

-   Which checks must block a pull request, and which can run after merge?
-   What can go wrong with a cache?
-   How do you stop the pipeline from getting slow again?

## scn-deploy-004 --- The release works in staging but fails in production. How do you find the difference?

**question_id:** `scn-deploy-004`\
**topic_id:** `scn-deploy`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

The release works in staging but fails in production. How do you find the difference?

**Answer**

**Short answer:** the code is the same, so compare everything else: configuration, identity, network, data and load.

| Area | Typical difference |
|---|---|
| Configuration | a missing key, or an old value in a variable group |
| Identity | the production managed identity lacks a role |
| Network | private endpoints, firewall rules, proxy, TLS inspection |
| Data | nulls, long strings and old records that staging never had |
| Scale | several instances instead of one, real traffic |

First confirm that production runs **the same artifact**, by digest or build number. Then read the first error after startup, not the last one. If customers are affected, roll back before you investigate.

**Prevent it:** build once and promote the same artifact, define environments as code, test with realistic masked data, and make the application refuse to start when its configuration is wrong.

**Real-world example** — validating options at startup. The new instance fails its health check, so the old version keeps serving traffic.

```csharp
builder.Services.AddOptions<PaymentOptions>()
    .BindConfiguration("Payment")
    .ValidateDataAnnotations()
    .Validate(o => o.BaseUrl?.Scheme == Uri.UriSchemeHttps, "Payment:BaseUrl must use https")
    .ValidateOnStart();   // fail during deployment, not on the first customer payment

public sealed class PaymentOptions
{
    [Required] public Uri? BaseUrl { get; init; }
    [Required, MinLength(8)] public string MerchantId { get; init; } = "";
    [Range(1, 30)] public int TimeoutSeconds { get; init; } = 10;
}
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `environment drift, configuration, options validation, infrastructure as code, staging`

**Follow-ups:**

-   How do you detect configuration drift automatically?
-   How do you give staging realistic data without exposing personal data?
-   Should a failed dependency check stop the application from starting?

## scn-deploy-005 --- Production needs an urgent hotfix, but main already contains unfinished work. What do you do?

**question_id:** `scn-deploy-005`\
**topic_id:** `scn-deploy`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

Production needs an urgent hotfix, but main already contains unfinished work. What do you do?

**Answer**

**Short answer:** branch from the exact commit that runs in production, make the smallest possible fix, send it through the normal pipeline, and bring the fix back to main.

1. **Find the deployed commit** from the release tag or from the version the application reports.
2. **Create a hotfix branch** from that tag.
3. **Write a failing test first,** then the fix. Leave refactoring for later.
4. **Get a quick review and run the pipeline.** Skipping tests is how one incident becomes two.
5. **Deploy, verify, tag.**
6. **Merge or cherry-pick into main the same day,** otherwise the bug returns in the next release.

**The longer-term fix** is to keep main releasable: short branches, with unfinished work hidden behind feature flags. Then a hotfix is only a normal small release.

**Real-world example** — patching version 2.14.0 while main already contains half of version 2.15.

```bash
git fetch --tags
git switch -c hotfix/2.14.1 v2.14.0     # exactly what runs in production
# add the failing test and the fix
git commit -am "Fix rounding of VAT on partial refunds"
git push -u origin hotfix/2.14.1        # pull request + full pipeline

git tag v2.14.1 && git push origin v2.14.1

git switch main && git pull
git cherry-pick v2.14.1                 # do not lose the fix in the next release
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `hotfix, branching, cherry-pick, trunk-based development, feature flags, release tag`

**Follow-ups:**

-   How does an application report which commit it was built from?
-   What if the hotfix conflicts with the new code on main?
-   When would you still use a release branch?

## scn-deploy-006 --- One in five builds fails because of flaky tests, and people just press "re-run". What do you do?

**question_id:** `scn-deploy-006`\
**topic_id:** `scn-deploy`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

One in five builds fails because of flaky tests, and people just press "re-run". What do you do?

**Answer**

**Short answer:** treat a flaky test as a bug. When people expect red builds, they also ignore the real failures.

1. **Find the worst ones.** Collect test results over time and rank tests that both pass and fail on the same commit.
2. **Quarantine them quickly** so they stop blocking, each with an owner and a deadline. Quarantine without a deadline is just deletion.
3. **Fix the cause:**
   - **Time:** `DateTime.Now`, time zones, `Task.Delay` used as a wait.
   - **Shared state:** static fields, or one database used by parallel tests.
   - **Order:** a test that relies on data from another test.
   - **Network:** calls to real external services.
4. **Do not hide it with automatic retries.** If you do retry, report the retry.

Also ask whether the test is flaky or the **code** is. A race condition often shows up first as a flaky test.

**Real-world example** — replacing the real clock with `FakeTimeProvider`, so a 30-minute expiry is tested instantly and always gives the same result.

```csharp
public sealed class CartExpiry(TimeProvider clock)
{
    public bool IsExpired(DateTimeOffset lastUsed) =>
        clock.GetUtcNow() - lastUsed > TimeSpan.FromMinutes(30);
}

public class CartExpiryTests
{
    [Fact]
    public void Cart_expires_after_thirty_minutes()
    {
        var clock = new FakeTimeProvider(new DateTimeOffset(2026, 3, 1, 12, 0, 0, TimeSpan.Zero));
        var expiry = new CartExpiry(clock);
        var lastUsed = clock.GetUtcNow();

        clock.Advance(TimeSpan.FromMinutes(30));
        Assert.False(expiry.IsExpired(lastUsed));

        clock.Advance(TimeSpan.FromSeconds(1));
        Assert.True(expiry.IsExpired(lastUsed));
    }
}
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `flaky tests, TimeProvider, test isolation, quarantine, CI trust`

**Follow-ups:**

-   How do you isolate tests that need a real database?
-   How do you replace `Thread.Sleep` in an asynchronous test?
-   How would you convince a team to spend a sprint on this?

## scn-deploy-007 --- You have to release a risky change to a service with two million users. How do you limit the damage?

**question_id:** `scn-deploy-007`\
**topic_id:** `scn-deploy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

You have to release a risky change to a service with two million users. How do you limit the damage?

**Answer**

**Short answer:** separate **deploying** the code from **releasing** the feature. Ship it switched off, then turn it on for a growing share of users while you watch the numbers.

1. **Deploy dark:** the new code is in production behind a flag.
2. **Start with staff,** then 1%, 10%, 50% and 100%.
3. **Decide the stop conditions in advance,** for example "error rate above 1%, or conversion down by 2%".
4. **Keep users sticky,** so one person does not switch between old and new on every request.
5. **Compare the two groups,** not today with yesterday.
6. **Keep a kill switch** that works without a deployment.
7. **Remove the flag** when the rollout is complete. Old flags become dead branches that nobody dares to touch.

For pure calculations you can also run the new code **in the shadow**: execute both, return the old result and log the differences.

**Real-world example** — rolling out a new pricing engine by percentage with `Microsoft.FeatureManagement`.

```csharp
builder.Services.AddFeatureManagement()
    .WithTargeting<CurrentUserTargeting>();   // same user, same answer

app.MapGet("/prices/{sku}", async (string sku, IVariantFeatureManager features,
    OldPricing oldPricing, NewPricing newPricing, CancellationToken ct) =>
    await features.IsEnabledAsync("NewPricing", ct)
        ? await newPricing.GetAsync(sku, ct)
        : await oldPricing.GetAsync(sku, ct));
```

```json
{
  "feature_management": {
    "feature_flags": [{
      "id": "NewPricing",
      "enabled": true,
      "conditions": { "client_filters": [{
        "name": "Microsoft.Targeting",
        "parameters": { "Audience": {
          "Groups": [{ "Name": "staff", "RolloutPercentage": 100 }],
          "DefaultRolloutPercentage": 10 } }
      }] }
    }]
  }
}
```

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `canary release, feature flags, progressive delivery, kill switch, monitoring`

**Follow-ups:**

-   How does a canary release differ from a blue-green deployment?
-   How do you test a system that has many feature flags?
-   What if the risky change is in the database and not in the code?


## scn-deploy-incident-01 --- A canary fails while the fleet stays green

**question_id:** `scn-deploy-incident-01`\
**topic_id:** `scn-deploy`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A canary fails while the fleet stays green. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
promote = fleet_error_rate < .01
```

**Answer**

**What happens.** The canary receives 2 % of traffic and its error rate jumps to 5 %, but the fleet-wide error rate barely moves (2 % × 5 % adds 0.1 percentage points). The promotion rule only checks the fleet average, so the bad version is promoted to everyone.

**What to do first.** Pause the rollout and roll the canary back. Then compare the canary with a *control* group: instances running the old version that receive the same kind of traffic over the same period. Look at error rate, latency percentiles and key business metrics, not just HTTP 5xx.

**Show the outcome.** Change the promotion rule to compare canary against control with a minimum sample size, for example promote only when there are enough requests and the canary error rate is no more than 0.2 points above control, and stop automatically on a significant regression. Tools like Argo Rollouts, Flagger or deployment gates in Azure Pipelines can automate this analysis. Share the incident timeline and the new rule with the team.

**Real-world example** — corrected fragment

```text
promote = enough_samples and canary_rate <= control_rate + .002
```

**Regression check** — Inject five percent failures in a one percent canary. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/)

**Keywords:** `Deployments and Release Pipelines, scenario, stays, green`

**Follow-ups:**

- What changes if the canary has almost no traffic?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Production Incidents and On-Call
**topic_id:** `scn-incident`
**priority:** `Core`

## scn-incident-001 --- You are on call, it is 2 a.m., and checkout is down. What do you do in the first 15 minutes?

**question_id:** `scn-incident-001`\
**topic_id:** `scn-incident`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

You are on call, it is 2 a.m., and checkout is down. What do you do in the first 15 minutes?

**Answer**

**Short answer:** confirm the impact, tell people, stop the damage, and only then look for the root cause.

1. **Minutes 0 to 2, acknowledge and confirm.** Is it real? Who is affected: everyone, one region, one payment method?
2. **Minutes 2 to 5, declare the incident.** Open one channel, set the severity and wake up help if you need it. Asking early is not a weakness.
3. **Minutes 5 to 10, ask "what changed?"** Look at deployments, configuration, flags, certificates, traffic and dependencies.
4. **Minutes 10 to 15, mitigate.** Roll back, turn off the feature, fail over, scale out or show a clear maintenance message.
5. **Update on a schedule,** for example every 20 minutes, even if the update is "still investigating".

**Keep evidence** before you restart anything: a memory dump, logs and the time of each action. Change one thing at a time, so you know what helped.

**Real-world example** — a first query that shows which operation fails and with which exception, and evidence taken before the restart.

```kusto
requests
| where timestamp > ago(30m) and success == false
| join kind=leftouter (exceptions
    | project operation_Id, exceptionType = type, outerMessage) on operation_Id
| summarize failures = count(), users = dcount(user_Id)
    by name, resultCode, exceptionType, outerMessage
| order by failures desc
```

```bash
dotnet-counters collect -p 1 --duration 00:00:30 -o /tmp/counters.csv   # 30 seconds of evidence
dotnet-dump collect -p 1 -o /tmp/checkout.dmp                           # then restart
```

**Official documentation**

- [Google SRE on managing incidents](https://sre.google/sre-book/managing-incidents/)

**Keywords:** `incident response, on-call, mitigation, communication, severity`

**Follow-ups:**

-   What do you write in the first status update?
-   When do you wake up someone else?
-   What should a good runbook contain?

## scn-incident-002 --- Every morning at 9 the API becomes slow, but CPU is only at 20%. What could it be?

**question_id:** `scn-incident-002`\
**topic_id:** `scn-incident`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

Every morning at 9 the API becomes slow, but CPU is only at 20%. What could it be?

**Answer**

**Short answer:** low CPU with high latency means requests are **waiting**, not working. The first suspects are thread pool starvation, an exhausted connection pool, blocking in the database, or a slow dependency.

1. **Follow one slow request** in the traces. Is the time spent in SQL, in HTTP, or in a gap where nothing is recorded? A gap often points to starvation.
2. **Look at the counters.** A thread count that climbs steadily and a growing queue mean starvation.
3. **Find the blocking code:** `.Result`, `.Wait()`, `Thread.Sleep`, or a synchronous database call.
4. **Ask why 9 a.m.** Everyone logs in at once, a scheduled job locks tables, or caches expired overnight.

The thread pool adds threads slowly, so a sudden burst hurts even if the same load later in the day is fine. Raising `ThreadPool.SetMinThreads` buys time, but the fix is asynchronous code from top to bottom.

**Real-world example** — one blocking call in a login filter that every request passes through.

```csharp
// Before: each request blocks a thread while it waits for the network
public User LoadUser(string id) => _http.GetFromJsonAsync<User>($"users/{id}").Result!;

// After: the thread is free while the request is in flight
public async Task<User> LoadUserAsync(string id, CancellationToken ct) =>
    await _http.GetFromJsonAsync<User>($"users/{id}", ct)
        ?? throw new UserNotFoundException(id);
```

```bash
dotnet-counters monitor -n Orders.Api --counters System.Runtime   # thread count and queue length
dotnet-stack report -n Orders.Api                                 # where are the threads waiting?
```

**Official documentation**

- [Google SRE on managing incidents](https://sre.google/sre-book/managing-incidents/)

**Keywords:** `thread pool starvation, sync over async, dotnet-counters, latency, blocking calls`

**Follow-ups:**

-   How would the picture differ if the connection pool was exhausted?
-   Why does adding more instances sometimes hide this problem?
-   Which analyzers can find blocking calls during the build?

## scn-incident-003 --- One customer reports an error that nobody can reproduce. How do you investigate?

**question_id:** `scn-incident-003`\
**topic_id:** `scn-incident`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

One customer reports an error that nobody can reproduce. How do you investigate?

**Answer**

**Short answer:** stop guessing and find that customer's exact request. Then compare what is different about their data, settings or environment.

1. **Ask for facts:** the time with time zone, the user or order number, the steps, a screenshot and the error reference.
2. **Find the request** in the logs by trace id, user id or time window.
3. **Look for what is special:** language and number format, time zone, a very old account, unusual permissions, a large amount of data, an old browser, a proxy.
4. **Reproduce with the same shape of data,** using a masked copy, never by logging in as the customer.
5. **If you still cannot find it, add logging** around the suspect code and ask the customer to try once more.
6. **Write a test** with the data that triggered the bug.

**Real-world example** — giving every error a reference that the customer can read out and support can search for. Here the cause was number parsing that depends on the culture.

```csharp
builder.Services.AddProblemDetails(options =>
    options.CustomizeProblemDetails = ctx =>
        ctx.ProblemDetails.Extensions["traceId"] =
            Activity.Current?.TraceId.ToString() ?? ctx.HttpContext.TraceIdentifier);

decimal wrong = decimal.Parse("1.250");                                // 1250 when the culture is de-DE
decimal right = decimal.Parse("1.250", CultureInfo.InvariantCulture);  // 1.250 everywhere
```

**Official documentation**

- [Google SRE on managing incidents](https://sre.google/sre-book/managing-incidents/)

**Keywords:** `correlation id, structured logging, reproduction, ProblemDetails, tracing`

**Follow-ups:**

-   How do you log enough to investigate without logging personal data?
-   How do you raise the log level for one user only?
-   When do you stop investigating?

## scn-incident-004 --- The on-call engineer receives 200 alerts a night and ignores most of them. How do you fix it?

**question_id:** `scn-incident-004`\
**topic_id:** `scn-incident`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

The on-call engineer receives 200 alerts a night and ignores most of them. How do you fix it?

**Answer**

**Short answer:** an alert must mean that a **customer is affected and a person must act now**. Everything else belongs on a dashboard or in a ticket.

1. **Export a month of alerts** and group them. A handful of rules usually cause most of the noise.
2. **For each rule ask:** what did we do when it fired? If the answer is "nothing", delete it.
3. **Alert on symptoms, not causes.** Alert on failed or slow checkouts, not on 80% CPU.
4. **Use a service level objective.** Page when the error budget is burning fast, and open a ticket when it burns slowly.
5. **Group related alerts,** so one database failure sends one page and not fifty.
6. **Give each alert a runbook link and an owner.**
7. **Review on-call every week** and protect time to fix the causes.

Deleting alerts feels dangerous. Missing a real one among 200 is more dangerous.

**Real-world example** — a Prometheus rule that pages only when the 99.9% objective is at risk. At a burn rate of 14.4, a 30-day budget is gone in about two days.

```yaml
groups:
  - name: checkout-slo
    rules:
      - alert: CheckoutErrorBudgetBurningFast
        expr: |
          sum(rate(http_server_request_duration_seconds_count{http_route="/checkout",http_response_status_code=~"5.."}[1h]))
            / sum(rate(http_server_request_duration_seconds_count{http_route="/checkout"}[1h])) > (14.4 * 0.001)
          and
          sum(rate(http_server_request_duration_seconds_count{http_route="/checkout",http_response_status_code=~"5.."}[5m]))
            / sum(rate(http_server_request_duration_seconds_count{http_route="/checkout"}[5m])) > (14.4 * 0.001)
        labels: { severity: page }
        annotations:
          summary: Customers cannot check out
          runbook: https://wiki.example.com/runbooks/checkout
```

**Official documentation**

- [Google SRE on managing incidents](https://sre.google/sre-book/managing-incidents/)

**Keywords:** `alert fatigue, SLO, error budget, burn rate, on-call`

**Follow-ups:**

-   Why does the rule use both a long and a short time window?
-   How do you choose an objective when the business says "it must always work"?
-   How do you get alerted when no traffic arrives at all?

## scn-incident-005 --- The payment provider is down and customers cannot pay. What can your system still do?

**question_id:** `scn-incident-005`\
**topic_id:** `scn-incident`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

The payment provider is down and customers cannot pay. What can your system still do?

**Answer**

**Short answer:** you cannot fix their outage, but you decide how your system behaves. Fail fast, keep the rest of the shop working, and offer an alternative where the business agrees.

1. **Confirm it is them,** using their status page and your own metrics. Then open a ticket with them.
2. **Fail fast** with a short timeout and a circuit breaker, so waiting requests do not take down browsing and search too.
3. **Offer something useful:** another payment method, a second provider, or "we saved your order and will email you a payment link".
4. **Tell customers the truth** on the page, and tell support.
5. **Recover carefully.** Process the waiting orders slowly and make every payment call idempotent.
6. **Reconcile afterwards.** Some payments that timed out did succeed.

Accepting orders without payment is a **business decision** about risk. Agree on it before the outage.

**Real-world example** — a resilience pipeline with a clear fallback. The breaker opens when at least half of 20 or more calls fail within 30 seconds.

```csharp
builder.Services.AddHttpClient<PaymentClient>(c => c.BaseAddress = new("https://api.pay.example"))
    .AddResilienceHandler("payments", p => p
        .AddCircuitBreaker(new HttpCircuitBreakerStrategyOptions
        {
            FailureRatio = 0.5,
            MinimumThroughput = 20,
            SamplingDuration = TimeSpan.FromSeconds(30),
            BreakDuration = TimeSpan.FromSeconds(15)
        })
        .AddTimeout(TimeSpan.FromSeconds(5)));

public async Task<CheckoutResult> PayAsync(Order order, CancellationToken ct)
{
    try
    {
        await _payments.ChargeAsync(order, idempotencyKey: order.Id, ct);
        return CheckoutResult.Paid;
    }
    catch (BrokenCircuitException)
    {
        // Nothing was sent, so an alternative is safe
        await _orders.MarkAwaitingPaymentAsync(order.Id, ct);
        return CheckoutResult.PayLater;
    }
    catch (Exception ex) when (ex is TimeoutRejectedException or HttpRequestException)
    {
        // Unknown result: the money may have been taken. Reconcile, do not charge elsewhere.
        await _orders.MarkPaymentUnknownAsync(order.Id, ct);
        return CheckoutResult.Checking;
    }
}
```

**Official documentation**

- [Google SRE on managing incidents](https://sre.google/sre-book/managing-incidents/)

**Keywords:** `graceful degradation, circuit breaker, fallback, third-party outage, queue`

**Follow-ups:**

-   Why is a timeout different from a clear rejection?
-   How do you test this behaviour before a real outage?
-   When is a second payment provider worth the cost?

## scn-incident-006 --- A TLS certificate expired and everything stopped. How do you recover, and how do you prevent it?

**question_id:** `scn-incident-006`\
**topic_id:** `scn-incident`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A TLS certificate expired and everything stopped. How do you recover, and how do you prevent it?

**Answer**

**Short answer:** renew and deploy the certificate, check every place that uses it, and then automate renewal with an independent alert.

1. **Find which certificate.** It may be the public site, an internal service, a client certificate for a partner, or a SAML signing certificate.
2. **Renew it and install the full chain,** including the intermediate certificate. Restart or reload processes that cache it.
3. **Verify from outside** the network, from a clean client.
4. **Never "fix" it by turning off validation.** That temporary change opens the door to interception and tends to stay for years.

**Prevent it:**
- Use managed certificates, or renew automatically with Key Vault or cert-manager.
- Keep one list of certificates with an owner for each.
- Alert at 30, 14 and 7 days, measured on the **live endpoint**. Renewal can succeed while the server still uses the old file.

**Real-world example** — a small health check that looks at the certificate customers really receive.

```csharp
public sealed class CertificateExpiryCheck(TimeProvider clock) : IHealthCheck
{
    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context, CancellationToken ct = default)
    {
        using var tcp = new TcpClient();
        await tcp.ConnectAsync("shop.example.com", 443, ct);
        await using var tls = new SslStream(tcp.GetStream());
        await tls.AuthenticateAsClientAsync(
            new SslClientAuthenticationOptions { TargetHost = "shop.example.com" }, ct);

        using var cert = new X509Certificate2(tls.RemoteCertificate!);
        var days = (cert.NotAfter.ToUniversalTime() - clock.GetUtcNow().UtcDateTime).TotalDays;
        return days < 14
            ? HealthCheckResult.Degraded($"Certificate expires in {days:F0} days")
            : HealthCheckResult.Healthy();
    }
}
```

**Official documentation**

- [Google SRE on managing incidents](https://sre.google/sre-book/managing-incidents/)

**Keywords:** `TLS certificate, expiry, Key Vault, health check, automation`

**Follow-ups:**

-   Why should this check not be part of the readiness probe?
-   How do you rotate a certificate that a partner has pinned?
-   What other things expire silently?

## scn-incident-007 --- A nightly job stopped running three days ago and nobody noticed. How do you make sure that cannot happen again?

**question_id:** `scn-incident-007`\
**topic_id:** `scn-incident`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A nightly job stopped running three days ago and nobody noticed. How do you make sure that cannot happen again?

**Answer**

**Short answer:** a job that does not run writes no errors, so you must alert on the **absence of success**.

1. **Recover first.** Find out which data is missing, and check that the job can safely process three days at once.
2. **Find out why it stopped.** Common causes are an exception outside the `try`, an expired password, a disabled schedule, or a run that has been hanging for days.
3. **Record every successful run,** including how many items were processed. Zero items may also be a failure.
4. **Alert when the last success is too old.** This is called a dead man's switch.
5. **Make it catch up:** process "everything since the last success", not "yesterday".

In .NET, an unhandled exception in a `BackgroundService` stops the whole host by default. If somebody changed this to `Ignore`, the job dies silently while the web application still looks healthy.

**Real-world example** — a job that survives errors, records its last success and continues from there.

```csharp
public sealed class InvoiceJob(IServiceScopeFactory scopes, TimeProvider clock, ILogger<InvoiceJob> log)
    : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromHours(1), clock);
        do
        {
            try
            {
                await using var scope = scopes.CreateAsyncScope();
                var runs = scope.ServiceProvider.GetRequiredService<JobRunStore>();
                var invoices = scope.ServiceProvider.GetRequiredService<InvoiceService>();

                var from = await runs.LastSuccessAsync("invoices", stop);
                var to = clock.GetUtcNow();
                int count = await invoices.CreateForPeriodAsync(from, to, stop);   // catches up
                await runs.RecordSuccessAsync("invoices", to, count, stop);        // monitored
            }
            catch (Exception ex) when (!stop.IsCancellationRequested)
            {
                log.LogError(ex, "Invoice job failed, will retry on the next tick");
            }
        } while (await timer.WaitForNextTickAsync(stop));
    }
}
```

**Official documentation**

- [Google SRE on managing incidents](https://sre.google/sre-book/managing-incidents/)

**Keywords:** `background job, heartbeat, dead man's switch, BackgroundService, monitoring`

**Follow-ups:**

-   What happens if the job runs on three instances at the same time?
-   How do you detect a job that is running but stuck?
-   When would you use Hangfire, Quartz.NET or a Kubernetes CronJob instead?


## scn-incident-incident-01 --- An outage update promises an unverified recovery time

**question_id:** `scn-incident-incident-01`\
**topic_id:** `scn-incident`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An outage update promises an unverified recovery time. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
eta = now + 15
```

**Answer**

**What happens.** An update during an outage says "fixed in 15 minutes", but nobody has a validated repair. The 15 minutes was just the interval until the next check. When the time passes and the service is still down, customers and leadership stop trusting updates, support can't plan, and the team is pressured into risky shortcuts to meet a promise it never made.

**What to do first.** Correct the update. Say what is affected (which users or features, since when), what is being done and by whom, any workaround, and *when the next update will come*, a commitment you control. Give a recovery estimate only when there is evidence for it, such as a rollback in progress with a known duration, and phrase it conditionally ("if the rollback completes as expected, around 14:30").

**Show the outcome.** Post updates on that schedule even when there's no news. Close with a clear resolution message and a link to the post-incident review. In the review, add "update cadence, not ETA" to the incident communication template so the next incident commander starts from it.

**Real-world example** — corrected fragment

```text
next_update = now + timedelta(minutes=15)
```

**Regression check** — Run a drill where mitigation fails before the promised update. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Google SRE on managing incidents](https://sre.google/sre-book/managing-incidents/)

**Keywords:** `Production Incidents and On-Call, scenario, recovery, time`

**Follow-ups:**

- What changes if the root cause remains unknown after recovery?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Server Load and Scaling
**topic_id:** `scn-load`
**priority:** `Core`

## scn-load-001 --- Marketing announces a campaign in two weeks that will bring 20 times the normal traffic. How do you prepare?

**question_id:** `scn-load-001`\
**topic_id:** `scn-load`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

Marketing announces a campaign in two weeks that will bring 20 times the normal traffic. How do you prepare?

**Answer**

**Short answer:** find out what breaks first with a load test, fix that, and prepare ways to reduce load on the day. Two weeks is too short for a new architecture.

1. **Turn "20 times" into numbers:** requests per second, which pages, how steep the start is.
2. **Load test** an environment like production, with realistic data and user behaviour. Raise the load until something fails.
3. **Fix the first bottleneck and repeat.** It is often the database, not the web servers.
4. **Take load away:** a CDN for the landing page, output caching for read-only pages, a queue for emails.
5. **Scale before the start.** Autoscaling reacts in minutes, and a TV spot brings people in seconds.
6. **Check the limits of others:** the payment provider, the email service, database connections, cloud quotas.
7. **Prepare switches:** turn off recommendations, limit search, show a waiting room.
8. **Freeze risky releases** and plan who is watching.

**Real-world example** — a k6 test that models a steep arrival rate and fails if the targets are missed.

```javascript
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    campaign: {
      executor: 'ramping-arrival-rate',
      startRate: 50, timeUnit: '1s', preAllocatedVUs: 500, maxVUs: 3000,
      stages: [
        { target: 1000, duration: '2m' },   // the TV spot
        { target: 1000, duration: '20m' },
        { target: 50, duration: '5m' },
      ],
    },
  },
  thresholds: { http_req_failed: ['rate<0.01'], http_req_duration: ['p(95)<500'] },
};

export default function () {
  const res = http.get('https://staging.shop.example.com/campaign');
  check(res, { ok: r => r.status === 200 });
}
```

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `load testing, capacity planning, CDN, autoscaling, rate limiting`

**Follow-ups:**

-   Why use an arrival rate instead of a fixed number of virtual users?
-   What do you do if the load test shows you can only reach eight times the traffic?
-   How do you test without calling the real payment provider?

## scn-load-002 --- When one popular cache entry expires, the database is flooded with the same query. How do you prevent it?

**question_id:** `scn-load-002`\
**topic_id:** `scn-load`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

When one popular cache entry expires, the database is flooded with the same query. How do you prevent it?

**Answer**

**Short answer:** this is a **cache stampede**. Hundreds of requests miss at the same moment and all rebuild the same value. Let one request rebuild it while the others wait.

- **Combine concurrent requests.** `HybridCache` does this for you within one instance: one caller runs the factory and the rest share the result.
- **Add random variation to the expiry,** so that thousands of keys do not expire together.
- **Refresh before expiry** in the background for the few very hot keys.
- **Serve slightly old data** while refreshing, if the business accepts it.
- **Warm the cache** after a deployment or a Redis restart.

`HybridCache` protects each instance, not the whole cluster. With 30 instances you can still get up to 30 queries. That is normally fine; if it is not, add a distributed lock.

**Real-world example** — a product page with a memory layer and Redis behind it.

```csharp
builder.Services.AddStackExchangeRedisCache(o =>
    o.Configuration = builder.Configuration.GetConnectionString("redis"));
builder.Services.AddHybridCache();

public sealed class ProductReader(HybridCache cache, ShopDb db)
{
    public ValueTask<ProductDto?> GetAsync(int id, CancellationToken ct) =>
        cache.GetOrCreateAsync(
            $"product:{id}",
            async token => await db.Products.AsNoTracking()
                .Where(p => p.Id == id)
                .Select(p => new ProductDto(p.Id, p.Name, p.Price))
                .SingleOrDefaultAsync(token),
            new HybridCacheEntryOptions
            {
                Expiration = TimeSpan.FromSeconds(300 + Random.Shared.Next(60)),  // jitter
                LocalCacheExpiration = TimeSpan.FromSeconds(30)
            },
            tags: ["products"],
            cancellationToken: ct);
}
```

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `cache stampede, HybridCache, Redis, request coalescing, jitter`

**Follow-ups:**

-   What happens to the database if Redis is restarted at peak time?
-   How do you remove an entry from the memory of all instances?
-   When is caching the wrong answer to a slow query?

## scn-load-003 --- You scaled the API from 2 to 20 instances and the database stopped responding. Why?

**question_id:** `scn-load-003`\
**topic_id:** `scn-load`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

You scaled the API from 2 to 20 instances and the database stopped responding. Why?

**Answer**

**Short answer:** you scaled the part that was not the bottleneck. Every instance has its own connection pool, so 20 instances with the default of 100 can open 2,000 connections and send far more parallel work to the same database.

**Right now:** scale the API back down, or reduce the pool size per instance.

**Then:**
1. **Do the maths:** instances x pools per instance x pool size must stay well below the database limit. Remember that a rolling deployment briefly runs extra instances.
2. **Find out why connections are held.** Slow queries, long transactions, or HTTP calls made while a transaction is open.
3. **Reduce the database work** with indexes, caching and read replicas.
4. **Put a limit in front.** Rejecting some requests with 503 is better than failing all of them.
5. **Cap the autoscaler** at a number that the database can handle.

More connections do not make a database faster. Beyond a certain point they only compete for the same CPU, locks and disks.

**Real-world example** — a small pool, and a limiter that sheds load before the database suffers.

```csharp
// 20 instances x 30 connections = 600 at most, below the database limit
// "Server=...;Database=Shop;Max Pool Size=30;Connect Timeout=5;Application Name=orders-api"

builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status503ServiceUnavailable;
    o.AddConcurrencyLimiter("database", l =>
    {
        l.PermitLimit = 30;     // as many as there are connections
        l.QueueLimit = 60;      // short queue, then reject quickly
    });
});

app.UseRateLimiter();
app.MapGroup("/orders").RequireRateLimiting("database").MapOrders();
```

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `connection pool, scaling, bottleneck, Max Pool Size, database limits`

**Follow-ups:**

-   How do you see which application holds the connections?
-   What does a connection proxy such as PgBouncer do?
-   Which metric would you use for autoscaling instead of CPU?

## scn-load-004 --- After adding a second server, users are randomly logged out and lose their cart. What happened?

**question_id:** `scn-load-004`\
**topic_id:** `scn-load`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

After adding a second server, users are randomly logged out and lose their cart. What happened?

**Answer**

**Short answer:** the application kept state on one machine. The load balancer sends the next request to the other server, which does not know that state.

There are usually two separate problems:
- **Login cookies.** ASP.NET Core encrypts them with **Data Protection keys**. If each server has its own keys, server B cannot read a cookie from server A.
- **The cart** is in memory, through `AddDistributedMemoryCache` or a static dictionary. Despite its name, the distributed memory cache is local to each process.

**Fix:** share the keys, and move the session to Redis or the cart to the database.

**Sticky sessions** hide the problem for a while. Users still lose everything on each deployment, and the load spreads unevenly. They are a quick fix, not a design.

The same question applies to files on the local disk, scheduled jobs, in-memory locks and SignalR connections.

**Real-world example** — sharing keys in Blob Storage, encrypted with Key Vault, and sessions in Redis.

```csharp
var credential = new ManagedIdentityCredential(ManagedIdentityId.SystemAssigned);

builder.Services.AddDataProtection()
    .SetApplicationName("shop")                       // must be identical on every server
    .PersistKeysToAzureBlobStorage(new Uri("https://shopkeys.blob.core.windows.net/dp/keys.xml"), credential)
    .ProtectKeysWithAzureKeyVault(new Uri("https://shop-kv.vault.azure.net/keys/dataprotection"), credential);

builder.Services.AddStackExchangeRedisCache(o =>
    o.Configuration = builder.Configuration.GetConnectionString("redis"));
builder.Services.AddSession(o => o.IdleTimeout = TimeSpan.FromMinutes(30));
```

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `data protection, sticky session, distributed cache, stateless, load balancer`

**Follow-ups:**

-   What happens to logged-in users when you introduce the shared keys?
-   What does SignalR need when you run several servers?
-   Why would you store a cart in the database and not in the session?

## scn-load-005 --- A customer exports two million rows and the API runs out of memory. How do you redesign the export?

**question_id:** `scn-load-005`\
**topic_id:** `scn-load`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A customer exports two million rows and the API runs out of memory. How do you redesign the export?

**Answer**

**Short answer:** do not build a huge file in memory inside a web request. Accept the request, do the work in the background, stream the rows to storage, and give the customer a download link.

1. **POST /exports** validates, stores a job and returns **202 Accepted** with a status URL.
2. **A worker** reads the rows as a stream and writes each one directly to blob storage.
3. **The customer** gets an email or polls the status, and downloads through a short-lived link.
4. **Limits** protect others: one export per customer at a time, run against a read replica.
5. **Clean up** old files, because they contain customer data.

For medium sizes, streaming the response directly is enough and much simpler. It stops being a good idea when the export outlives the proxy timeout or must survive a restart.

Remember formula injection: text that starts with `=`, `+`, `-` or `@` can run as a formula when a spreadsheet opens the CSV file.

**Real-world example** — constant memory, whether the export has 200 rows or 2 million.

```csharp
public async Task WriteCsvAsync(int customerId, BlobClient blob, CancellationToken ct)
{
    await using var stream = await blob.OpenWriteAsync(overwrite: true, cancellationToken: ct);
    await using var writer = new StreamWriter(stream);
    await writer.WriteLineAsync("Id,Date,Total");

    var rows = _db.Orders.AsNoTracking()
        .Where(o => o.CustomerId == customerId)
        .OrderBy(o => o.Id)
        .Select(o => new { o.Id, o.CreatedUtc, o.Total })
        .AsAsyncEnumerable();                          // one row at a time, not ToListAsync

    await foreach (var r in rows.WithCancellation(ct))
        await writer.WriteLineAsync(
            string.Create(CultureInfo.InvariantCulture, $"{r.Id},{r.CreatedUtc:O},{r.Total}"));
}

app.MapPost("/exports", async (ExportRequest request, ExportQueue queue, CancellationToken ct) =>
{
    var id = await queue.EnqueueAsync(request, ct);
    return Results.Accepted($"/exports/{id}");
});
```

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `streaming, background job, 202 Accepted, IAsyncEnumerable, large export, blob storage`

**Follow-ups:**

-   How does the worker continue after a restart halfway through?
-   How do you secure the download link?
-   What happens to other users while a long query runs on the main database?

## scn-load-006 --- One large customer sends so many requests that all the others become slow. What do you do?

**question_id:** `scn-load-006`\
**topic_id:** `scn-load`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

One large customer sends so many requests that all the others become slow. What do you do?

**Answer**

**Short answer:** this is the **noisy neighbour** problem. Limit each tenant now, then decide whether this tenant needs its own capacity.

1. **Prove it** with metrics per tenant: requests, database time and queue length.
2. **Limit per tenant,** not globally. A global limit lets the big customer use up everybody's share.
3. **Talk to the customer.** Often it is a loop that polls every second, and a webhook or a bulk endpoint solves it for both sides.
4. **Isolate by type of work.** Run heavy reports in a separate queue, so they cannot block normal clicks.
5. **Schedule background work fairly,** taking turns between tenants and not first come, first served.
6. **If they really need it,** move them to their own database or instances, and price it accordingly.

Return **429** with `Retry-After`, and document the limits. A limit that surprises a paying customer becomes an incident too.

**Real-world example** — a token bucket per tenant in ASP.NET Core. The limit is per instance, so a strict limit across the cluster needs the gateway or Redis.

```csharp
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(http =>
    {
        // From the authenticated token, never from a header that the caller can choose
        var tenant = http.User.FindFirstValue("tenant_id") ?? "anonymous";
        return RateLimitPartition.GetTokenBucketLimiter(tenant, _ => new TokenBucketRateLimiterOptions
        {
            TokenLimit = 200,                              // short bursts are fine
            TokensPerPeriod = 50,
            ReplenishmentPeriod = TimeSpan.FromSeconds(1), // 50 requests per second on average
            QueueLimit = 0
        });
    });
    o.OnRejected = (ctx, _) =>
    {
        if (ctx.Lease.TryGetMetadata(MetadataName.RetryAfter, out var wait))
            ctx.HttpContext.Response.Headers.RetryAfter = ((int)Math.Ceiling(wait.TotalSeconds)).ToString();
        return ValueTask.CompletedTask;
    };
});

app.UseAuthentication();
app.UseRateLimiter();      // after authentication, so the tenant is known
app.UseAuthorization();
```

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `noisy neighbour, multi-tenant, rate limiting, partitioning, fairness`

**Follow-ups:**

-   How do you find the expensive tenant when the problem is in the database?
-   Why can a plain request count be an unfair measure?
-   How do you move one tenant to its own database without downtime?

## scn-load-007 --- Since you scaled out, every customer receives the reminder email three times. Why, and how do you fix it?

**question_id:** `scn-load-007`\
**topic_id:** `scn-load`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

Since you scaled out, every customer receives the reminder email three times. Why, and how do you fix it?

**Answer**

**Short answer:** the reminder timer runs inside the web application, and there are now three copies of it. Each one sends the email.

**Options, from simple to robust:**
1. **Move the job out** of the web application: a Kubernetes CronJob, an Azure Functions timer or a separate worker.
2. **Use a scheduler with shared storage,** such as Hangfire or Quartz.NET in clustered mode.
3. **Take a distributed lock,** so only one instance runs the job.
4. **Claim each item in the database.** This is the most important one: it stays correct even if two jobs do run.

A lock alone is not enough. It can expire while the job is still running, or the process can crash between sending the email and saving the result. Design for **at least once**, and make a repeat harmless, for example with an idempotency key at the email provider.

**Real-world example** — claiming rows atomically. `READPAST` lets several workers share the work without waiting for each other.

```csharp
public async Task<List<Reminder>> ClaimAsync(CancellationToken ct) =>
    await _db.Reminders.FromSql($"""
        UPDATE TOP (100) r
        SET    r.Status = 'Sending', r.ClaimedUtc = SYSUTCDATETIME()
        OUTPUT inserted.*
        FROM   dbo.Reminders r WITH (UPDLOCK, READPAST, ROWLOCK)
        WHERE  r.Status = 'Pending' AND r.DueUtc <= SYSUTCDATETIME()
        """).AsNoTracking().ToListAsync(ct);

public async Task SendDueAsync(CancellationToken ct)
{
    foreach (var reminder in await ClaimAsync(ct))
    {
        await _email.SendAsync(reminder, idempotencyKey: $"reminder-{reminder.Id}", ct);
        await MarkSentAsync(reminder.Id, ct);
    }
}
```

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `scheduled job, distributed lock, multiple instances, idempotency, duplicate email`

**Follow-ups:**

-   What happens to rows that stay in the "Sending" status after a crash?
-   Why can a distributed lock expire at a bad moment?
-   What do you tell the customers who received three emails?

## scn-load-incident-01 --- A load test hides slow requests

**question_id:** `scn-load-incident-01`\
**topic_id:** `scn-load`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A load test hides slow requests. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
while ready: await send()
```

**Answer**

**What happens.** The load generator sends the next request only after the previous one returns (a *closed* model). When the system slows down, the generator slows down with it, so the arrival rate drops exactly when the system is struggling. Slow requests delay the requests that would have measured the slowness. This is *coordinated omission*, and the report shows good latency for a system that would fall over under real, independent traffic.

**What to do first.** Agree the goal with the service owners (for example 500 requests per second, p99 under 300 ms) and a safe environment and budget for the test. Use an *open* model: schedule each request's start time from the target rate (`start_at = origin + i / rps`), independent of responses, and record latency from the *intended* start time. Count missed or late starts as part of the result.

**Show the outcome.** Re-run and present both results side by side: the closed-loop test that looked fine and the open-loop one that shows the real tail. Tools like k6 (`constant-arrival-rate`), Gatling or wrk2 implement open models. Make that the default in the team's load test template.

**Real-world example** — corrected fragment

```text
start_at = origin + request_index / target_rps
```

**Regression check** — Double response time and compare scheduled versus actual arrivals. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Performance efficiency](https://learn.microsoft.com/en-us/azure/well-architected/performance-efficiency/)

**Keywords:** `Server Load and Scaling, scenario, slow, requests`

**Follow-ups:**

- What changes if the load generator saturates first?
- Which outcome would you revisit with the team a week later?
