# TOPIC --- Security and Compliance
**topic_id:** `scn-security`
**priority:** `Core`

## scn-security-001 --- A penetration test shows that customers can open other customers' invoices by changing the number in the URL. What do you do?

**question_id:** `scn-security-001`\
**topic_id:** `scn-security`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A penetration test shows that customers can open other customers' invoices by changing the number in the URL. What do you do?

**Answer**

**Short answer:** this is broken access control, also called IDOR. Fix it today, find out whether it was used, and then make the mistake impossible in the whole application.

1. **Fix the endpoint now:** load the invoice **together with the owner**, who comes from the login and never from the request.
2. **Check the logs.** Did anybody open invoices that are not theirs? If so, it may be a data breach with a legal deadline for reporting. Inform security and legal **immediately**.
3. **Look for the same mistake elsewhere:** downloads, exports, GraphQL, background endpoints.
4. **Solve it centrally** with a global query filter per tenant, so that a forgotten check returns nothing instead of too much.
5. **Write tests:** customer A asks for an object of customer B and gets 404, for each endpoint.

**Random ids (GUIDs) are not a solution.** They make guessing harder, but links are shared and logged. `[Authorize]` alone is not enough either. It proves who you are, not what you may see.

**Real-world example** — the tenant filter as a safety net, plus the test that proves it.

```csharp
public sealed class ShopDb(DbContextOptions<ShopDb> options, ICurrentTenant tenant) : DbContext(options)
{
    public DbSet<Invoice> Invoices => Set<Invoice>();

    protected override void OnModelCreating(ModelBuilder model) =>
        model.Entity<Invoice>().HasQueryFilter(i => i.TenantId == tenant.Id);   // from the login
}

app.MapGet("/invoices/{id:int}", async (int id, ShopDb db, CancellationToken ct) =>
    await db.Invoices.SingleOrDefaultAsync(i => i.Id == id, ct) is { } invoice
        ? Results.Ok(InvoiceDto.From(invoice))
        : Results.NotFound())                        // 404: do not confirm that it exists
    .RequireAuthorization();

public class InvoiceAccessTests(ShopFactory factory) : IClassFixture<ShopFactory>
{
    [Fact]
    public async Task Customer_cannot_read_invoice_of_another_customer()
    {
        var response = await factory.ClientFor("tenant-a").GetAsync("/invoices/2001");   // tenant-b
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
```

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `IDOR, broken access control, resource-based authorization, global query filter, security incident`

**Follow-ups:**

-   When does a global query filter not protect you?
-   Why 404 and not 403?
-   How do you give support staff access to all customers safely?

## scn-security-002 --- A critical vulnerability is announced in a NuGet package that you use only indirectly. How do you react?

**question_id:** `scn-security-002`\
**topic_id:** `scn-security`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

A critical vulnerability is announced in a NuGet package that you use only indirectly. How do you react?

**Answer**

**Short answer:** find out where it is, whether you can be attacked through it, and update it. For an indirect package, you can set a safe version yourself without waiting for the library in between.

1. **Find all uses** in all services, including the ones nobody works on. `dotnet nuget why` shows how the package gets in.
2. **Judge the risk for you.** Is the vulnerable function reachable from outside? A critical score for an unused function is less urgent than a medium one in your login.
3. **Update.** Either the direct package, or set a safe version of the indirect one with **transitive pinning**.
4. **Test and deploy,** most exposed services first.
5. **If there is no fix yet,** reduce the risk: turn off the function, add a firewall rule or remove the package.
6. **Check whether it has already been used against you,** and document the decision.

**Prepare for the next time:** audit in each build, automatic update requests, and a list of components (SBOM), so the question "are we affected?" takes minutes.

**Real-world example** — NuGet audit as a build error, with a safe version set centrally.

```xml
<!-- Directory.Build.props -->
<PropertyGroup>
  <NuGetAudit>true</NuGetAudit>
  <NuGetAuditMode>all</NuGetAuditMode>          <!-- direct and indirect packages -->
  <NuGetAuditLevel>high</NuGetAuditLevel>
  <WarningsAsErrors>$(WarningsAsErrors);NU1903;NU1904</WarningsAsErrors>
</PropertyGroup>

<!-- Directory.Packages.props -->
<Project>
  <PropertyGroup>
    <ManagePackageVersionsCentrally>true</ManagePackageVersionsCentrally>
    <CentralPackageTransitivePinningEnabled>true</CentralPackageTransitivePinningEnabled>
  </PropertyGroup>
  <ItemGroup>
    <PackageVersion Include="System.Text.Json" Version="8.0.5" />   <!-- fixed version -->
  </ItemGroup>
</Project>
```

```bash
dotnet nuget why Shop.sln System.Text.Json      # who brings it in?
```

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `CVE, transitive dependency, NuGetAudit, central package management, patching`

**Follow-ups:**

-   What can go wrong when you force a newer indirect version?
-   What do you do when a new advisory breaks every build on a Friday?
-   What is an SBOM, and who asks for it?

## scn-security-003 --- A colleague pushed a database password to Git. What do you do, and in which order?

**question_id:** `scn-security-003`\
**topic_id:** `scn-security`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

A colleague pushed a database password to Git. What do you do, and in which order?

**Answer**

**Short answer:** change the password **first**. Deleting the commit is not enough, because the secret must be treated as known from the moment it was pushed.

1. **Make the secret useless:** create a new password, switch the applications over, and disable the old one. Minutes count in a public repository, where bots search all the time.
2. **Check for misuse:** database logins from unknown addresses, and the cloud access logs.
3. **Inform security.** This is an incident, even in a private repository.
4. **Then clean the history** if you want to, with `git filter-repo`. Everybody must clone again, and forks and caches keep the old version. This step is cosmetic compared with step 1.
5. **Prevent it:** block secrets when pushing, use user secrets on developer machines, and Key Vault in the cloud.
6. **Best of all, have no password.** With a managed identity there is nothing to leak.

Thank the colleague for reporting it. If people are afraid, the next one stays hidden.

**Real-world example** — a connection without any password in Azure, and user secrets for local development.

```json
{
  "ConnectionStrings": {
    "Shop": "Server=shop-sql.database.windows.net;Database=Shop;Authentication=Active Directory Managed Identity;Encrypt=True"
  }
}
```

```bash
# Local development: stored in the user profile, outside the repository
dotnet user-secrets init
dotnet user-secrets set "ConnectionStrings:Shop" "Server=localhost;Database=Shop;Integrated Security=True;TrustServerCertificate=True"

# Find secrets in the whole history, and before each commit
gitleaks git .
gitleaks git --pre-commit --staged .
```

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `secret leak, rotation, git history, secret scanning, managed identity`

**Follow-ups:**

-   How do you rotate a password without downtime?
-   Are user secrets encrypted?
-   What do you do with a leaked key that signs customer tokens?

## scn-security-004 --- Thousands of login attempts per minute arrive from many different addresses. How do you respond?

**question_id:** `scn-security-004`\
**topic_id:** `scn-security`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

Thousands of login attempts per minute arrive from many different addresses. How do you respond?

**Answer**

**Short answer:** this looks like **credential stuffing**: attackers try passwords stolen from other sites. Slow them down, protect accounts that were already opened, and make a stolen password insufficient.

1. **Confirm the pattern:** many user names, few attempts for each, a very low success rate.
2. **Slow it down now:** limits per address **and** per account, bot protection in the web application firewall, and an additional challenge for suspicious logins.
3. **Find the successful logins** in the attack. End those sessions, force a new password and inform the users.
4. **Add MFA or passkeys.** This is the real solution.
5. **Check new passwords** against lists of leaked passwords.
6. **Do not reveal anything.** The answer, and the time it takes, must be the same for an unknown user and a wrong password.

**Be careful with account lockout.** Attackers can use it to lock out real customers. Short, growing delays are usually better than a permanent lock.

Limits per address alone do not help here, because the attack comes from thousands of addresses.

**Real-world example** — combining both limits. The IP limit is in the middleware, and ASP.NET Core Identity counts failures per account.

```csharp
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddPolicy("login", http => RateLimitPartition.GetSlidingWindowLimiter(
        http.Connection.RemoteIpAddress?.ToString() ?? "unknown",   // needs ForwardedHeaders behind a proxy
        _ => new SlidingWindowRateLimiterOptions
        {
            PermitLimit = 10, Window = TimeSpan.FromMinutes(1), SegmentsPerWindow = 6
        }));
});

builder.Services.Configure<IdentityOptions>(o =>
{
    o.Lockout.MaxFailedAccessAttempts = 8;
    o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);     // short: lockout can be abused
});

app.MapPost("/login", async (LoginRequest r, SignInManager<AppUser> signIn) =>
{
    var result = await signIn.PasswordSignInAsync(r.Email, r.Password, false, lockoutOnFailure: true);
    if (result.Succeeded) return Results.Ok();
    if (result.RequiresTwoFactor) return Results.Ok(new { next = "two-factor" });
    return Results.Problem("Email or password is incorrect.", statusCode: 401);   // always the same
}).RequireRateLimiting("login");
```

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `credential stuffing, brute force, MFA, rate limiting, account lockout`

**Follow-ups:**

-   How can the response time reveal whether an account exists?
-   Why is the real client address often wrong behind a proxy?
-   What do you tell the affected users?

## scn-security-005 --- You discover names, email addresses and tokens in the application logs. What do you do?

**question_id:** `scn-security-005`\
**topic_id:** `scn-security`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

You discover names, email addresses and tokens in the application logs. What do you do?

**Answer**

**Short answer:** stop writing the data, limit and clean what is already stored, and report it. Logs are copied to many places and are usually less protected than the database.

1. **Stop the source** with a small fix. Typical causes are logging a whole request body, an `Authorization` header, or an object with `{@User}`.
2. **Treat tokens as leaked:** revoke or rotate them.
3. **Find out who had access,** and where the logs were sent: search tools, backups, suppliers.
4. **Inform the data protection officer.** They decide whether it must be reported. Under the GDPR the deadline can be 72 hours.
5. **Delete or shorten the retention** of the affected logs.
6. **Prevent it** with classification and automatic redaction, and with a test that searches the logs for sample personal data.

Log **ids instead of names**. `CustomerId 4711` is enough to investigate. It can still be personal data, so access and retention matter too.

**Real-world example** — marking sensitive properties once, so the logging library removes them everywhere.

```csharp
public static class Taxonomy
{
    public static DataClassification Personal => new("Shop", "Personal");
}
public sealed class PersonalDataAttribute() : DataClassificationAttribute(Taxonomy.Personal);

public sealed record Registration(int CustomerId, [property: PersonalData] string Email);

public static partial class Log
{
    [LoggerMessage(LogLevel.Information, "Customer registered")]
    public static partial void Registered(ILogger logger, [LogProperties] Registration registration);
}

builder.Logging.EnableRedaction();
builder.Services.AddRedaction(r =>
    r.SetRedactor<ErasingRedactor>(new DataClassificationSet(Taxonomy.Personal)));
// Written: registration.CustomerId = 4711, registration.Email = ""
```

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `PII, log redaction, GDPR, retention, data classification`

**Follow-ups:**

-   How do you investigate a problem if the email address is hidden?
-   What is the difference between erasing, masking and hashing?
-   How do you handle personal data in crash dumps?

## scn-security-006 --- An auditor asks who can access production data and who did so last month. How do you prepare the system to answer?

**question_id:** `scn-security-006`\
**topic_id:** `scn-security`\
**difficulty:** `Lead`\
**question_type:** `Scenario`

**Question**

An auditor asks who can access production data and who did so last month. How do you prepare the system to answer?

**Answer**

**Short answer:** give nobody permanent access, give people temporary access with a reason, and record every use. Then the answer is a report and not a guess.

1. **List the present access:** people, applications, shared accounts, suppliers. The first list is usually a surprise.
2. **Remove shared accounts.** "The admin user did it" is no answer for an auditor.
3. **Applications use managed identities** with only the rights they need. The web application must not be allowed to delete tables.
4. **People get access just in time:** a request, a reason, an approval and automatic removal after a few hours.
5. **Record access** in a log that the same people cannot change or delete.
6. **Review the list every three months** with the team leads, and remove access on the day somebody leaves.
7. **Reduce the need for access** with good logs, support tools and reviewed scripts in the pipeline.

This also protects the developers. Nobody can be suspected of something that they could not do.

**Real-world example** — database rights for an application and a group in Azure SQL. Membership of the group is granted for a limited time.

```sql
-- The web application: reads and writes, but cannot change the schema
CREATE USER [orders-api] FROM EXTERNAL PROVIDER;
ALTER ROLE db_datareader ADD MEMBER [orders-api];
ALTER ROLE db_datawriter ADD MEMBER [orders-api];
DENY DELETE ON dbo.AuditLog TO [orders-api];
DENY UPDATE ON dbo.AuditLog TO [orders-api];

-- The migration step of the pipeline has its own identity
CREATE USER [orders-migrations] FROM EXTERNAL PROVIDER;
ALTER ROLE db_ddladmin ADD MEMBER [orders-migrations];

-- People: only through a group with time-limited membership
CREATE USER [sg-orders-prod-readers] FROM EXTERNAL PROVIDER;
ALTER ROLE db_datareader ADD MEMBER [sg-orders-prod-readers];

-- Evidence: who has which role today?
SELECT r.name AS role_name, m.name AS member_name, m.type_desc
FROM   sys.database_role_members rm
JOIN   sys.database_principals r ON r.principal_id = rm.role_principal_id
JOIN   sys.database_principals m ON m.principal_id = rm.member_principal_id;
```

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `audit, least privilege, just-in-time access, managed identity, access review`

**Follow-ups:**

-   What happens in an emergency when nobody can approve?
-   How do you hide personal data from people who only need to see that a row exists?
-   How do you make an audit log that cannot be changed?


## scn-security-incident-01 --- An incident report contains private request details

**question_id:** `scn-security-incident-01`\
**topic_id:** `scn-security`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An incident report contains private request details. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
logger.info(request.body)
```

**Answer**

**What happens.** To debug an incident, someone logged full request bodies, and an incident report now contains customers' personal data (and possibly passwords, tokens or card data) in shared logs and documents that many people can access. That is a data exposure in its own right, possibly with legal notification obligations.

**What to do first.** Stop the collection: remove or disable the logging and deploy. Restrict access to the logs and documents that already contain the data, and tell the security or privacy owner straight away, since they decide on purging, scope and whether regulators or customers must be notified. Don't delete evidence yourself without their direction.

**Show the outcome.** Purge the data from logs, exports and the report as agreed, and replace it with safe metadata (trace IDs, field names, sizes, error codes). Prevent recurrence: structured logging with an allow-list of fields, redaction for known sensitive fields, and a code review checklist item. Report what was exposed, to whom, for how long, and what changed.

**Real-world example** — corrected fragment

```text
logger.info("request rejected",extra={"trace":trace_id})
```

**Regression check** — Submit a sentinel secret and verify absence from all log sinks.

**Official documentation**

- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/)

**Keywords:** `Security and Compliance, scenario, request, details`

**Follow-ups:**

- What changes if copies of the logs reached a vendor?
- Which outcome would you revisit with the team a week later?

# TOPIC --- Modernization, Upgrades and Cost
**topic_id:** `scn-legacy`
**priority:** `Strong`

## scn-legacy-001 --- You have to move a large .NET Framework application to modern .NET, and new features cannot stop. How do you plan it?

**question_id:** `scn-legacy-001`\
**topic_id:** `scn-legacy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

You have to move a large .NET Framework application to modern .NET, and new features cannot stop. How do you plan it?

**Answer**

**Short answer:** do not rewrite everything at once. Put a new ASP.NET Core application **in front**, move one area at a time, and send everything else to the old application. This is the strangler fig pattern.

1. **Take stock:** Web Forms, WCF, `System.Web`, old packages without a modern version, Windows-only functions.
2. **Move shared libraries first.** Target `netstandard2.0`, or both frameworks, so old and new use the same business code.
3. **Put a new application in front** with YARP. At first it forwards every request.
4. **Move one small area completely,** including login and deployment. That proves the way.
5. **Share the login and session** during the transition, with the System.Web adapters.
6. **Continue by value and risk.** Move areas that change often first. Rarely used pages may be removed instead.
7. **Measure progress,** for example the share of requests served by the new application.

**The largest risk** is stopping halfway and having two systems forever. Reserve fixed time in each sprint, and write new features only in the new application.

**Real-world example** — the new application answers the moved routes itself and forwards the rest to the old one.

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
builder.Services.AddHttpForwarder();
var app = builder.Build();

app.MapControllers();                     // areas that have been moved, such as /orders

// Everything else still goes to the .NET Framework application
app.MapForwarder("/{**path}", app.Configuration["LegacyApp:Url"]!)
   .WithOrder(int.MaxValue);              // always checked last
app.Run();
```

```xml
<!-- Shared business code runs in both worlds during the migration -->
<TargetFrameworks>net48;net10.0</TargetFrameworks>
```

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `strangler fig, YARP, migration, System.Web, incremental modernisation`

**Follow-ups:**

-   What do you do with Web Forms pages?
-   What replaces WCF?
-   How do you explain the value to the business?

## scn-legacy-002 --- You must change a 3,000-line class without tests that everybody is afraid of. How do you proceed?

**question_id:** `scn-legacy-002`\
**topic_id:** `scn-legacy`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

You must change a 3,000-line class without tests that everybody is afraid of. How do you proceed?

**Answer**

**Short answer:** first record what it does today, then make the smallest possible opening for your change, and improve only the part you touch.

1. **Understand the area** you need. Read the history, ask users, and do not try to understand all 3,000 lines.
2. **Write characterization tests.** Run the code with many realistic inputs and store the results as the expected ones. Keep strange results as well, because somebody may rely on them.
3. **Create a seam,** a place where you can replace something for the test, such as the clock, the database or the email service. Extracting an interface with the tools of the IDE is fairly safe.
4. **Put new logic in a new class** with proper tests, and call it from the old one.
5. **Separate refactoring and changes** in different commits. A reviewer can then check each of them.
6. **Roll out carefully** with a flag and a comparison of old and new results.

Leave it a little better, but do not clean everything up at once. That is how a two-day change becomes two months.

**Real-world example** — a snapshot test with Verify that records the present behaviour for many combinations.

```csharp
public class PriceCalculatorCharacterization
{
    [Fact]
    public Task Current_behaviour_is_recorded()
    {
        var results =
            from country in new[] { "DE", "CH", "US" }
            from quantity in new[] { 0, 1, 99, 100 }
            from type in new[] { "retail", "partner", null }
            select new { country, quantity, type, price = TryCalculate(country, quantity, type) };

        // The first run creates the file, and later runs compare with it
        return Verifier.Verify(results.ToList());
    }

    private static string TryCalculate(string country, int quantity, string? type)
    {
        try
        {
            return new PriceCalculator().Calculate(country, quantity, type).ToString(CultureInfo.InvariantCulture);
        }
        catch (Exception ex) { return ex.GetType().Name; }      // errors are behaviour too
    }
}
```

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `characterization test, refactoring, seam, snapshot test, legacy code`

**Follow-ups:**

-   What do you do if you find a bug while recording the behaviour?
-   How do you test a class that creates its own database connection?
-   When is it better to replace the class completely?

## scn-legacy-003 --- The team wants to rewrite the system from scratch. How do you decide?

**question_id:** `scn-legacy-003`\
**topic_id:** `scn-legacy`\
**difficulty:** `Lead`\
**question_type:** `Scenario`

**Question**

The team wants to rewrite the system from scratch. How do you decide?

**Answer**

**Short answer:** be sceptical. A rewrite takes longer than expected, delivers nothing new for a long time, and loses knowledge that is hidden in the old code. Prefer replacing it step by step, unless there is a strong reason.

**Ask first:**
1. **What exactly hurts?** Slow releases, errors, missing skills, high costs? Many of these can be solved without a rewrite.
2. **Who knows all the rules** in the old system? If nobody does, the rewrite will miss them.
3. **Can the business wait?** The old system still needs fixes, so you pay for two.
4. **What will be different this time?** The same team, time pressure and habits produce the same result.

**Good reasons for a rewrite:** the platform is no longer supported, the system is small, or the business has changed completely.

**A middle way:** define clear borders, replace the worst part first, and measure. After three months you know your real speed and can decide again.

Write down the options and the decision in a short record, so that it can be understood later.

**Real-world example** — a decision record that fits on one page.

```markdown
# ADR 12: Replace the billing module step by step

Status: accepted, 4 March 2026

## Context
Changes in billing take 3 weeks on average. 60% of our incidents start there.
The rest of the system is stable. Two of six developers know the billing rules.

## Options
1. Rewrite everything: 12 to 18 months, two systems in parallel.
2. Replace billing only, behind an interface: about 4 months.
3. Improve billing where it is: cheap, but the database design stays a problem.

## Decision
Option 2. Orders and Customers stay as they are.

## Consequences
- Old and new billing run in parallel for 2 months, and we compare the results.
- We review after 3 months. If fewer than 40% of invoices use the new module, we reconsider.
```

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `rewrite, refactoring, technical debt, decision record, risk`

**Follow-ups:**

-   How do you tell a motivated team that there will be no rewrite?
-   How do you make technical debt visible to management?
-   What do you do with a rewrite that is already a year late?

## scn-legacy-004 --- Your .NET version reaches end of support in six months and you have 25 services. How do you organise the upgrade?

**question_id:** `scn-legacy-004`\
**topic_id:** `scn-legacy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

Your .NET version reaches end of support in six months and you have 25 services. How do you organise the upgrade?

**Answer**

**Short answer:** upgrade one simple service first, turn what you learn into a template, then do the rest in groups with as much automation as possible. Make it a yearly routine and not a project.

1. **Explain why.** After the end of support there are no security fixes, and auditors and customers ask about this.
2. **List the services** with their version, owner and importance. Some may be switched off instead.
3. **Choose the target.** New versions appear each November. Even-numbered versions have long-term support (LTS).
4. **Begin with a pilot** and read the list of breaking changes.
5. **Automate:** one central place for the version, a script that creates pull requests, and the same base image.
6. **Roll out in groups,** less important services first. Compare errors, memory and response times.
7. **Order within a service:** build image and SDK, target framework, Microsoft packages, other packages, warnings.

Typical surprises are changed default behaviour, packages without support for the new version, and different container images, for example the change of the default port to 8080 and to a user without root rights in .NET 8.

**Real-world example** — the version is defined in one place per repository, so the upgrade is a small change.

```xml
<!-- Directory.Build.props: inherited by all projects -->
<Project>
  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <TreatWarningsAsErrors>true</TreatWarningsAsErrors>
  </PropertyGroup>
</Project>
```

```json
{ "sdk": { "version": "10.0.100", "rollForward": "latestFeature" } }
```

```powershell
# Create one pull request per repository
foreach ($repo in Get-Content ./repos.txt) {
    gh repo clone $repo work -- --depth 1
    Push-Location work
    git switch -c upgrade/net10
    (Get-Content Directory.Build.props -Raw).Replace('net8.0', 'net10.0') | Set-Content Directory.Build.props
    git commit -am 'Upgrade to .NET 10'
    git push -u origin upgrade/net10
    gh pr create --title 'Upgrade to .NET 10' --body 'See the checklist in the wiki.'
    Pop-Location
    Remove-Item work -Recurse -Force
}
```

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `.NET upgrade, LTS, STS, end of support, global.json, automation`

**Follow-ups:**

-   Would you use versions with standard support (STS) in production?
-   What do you do if an important package does not support the new version?
-   How do you keep 25 services up to date all the time?

## scn-legacy-005 --- The cloud bill has doubled in three months. How do you find the reason and reduce it?

**question_id:** `scn-legacy-005`\
**topic_id:** `scn-legacy`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

The cloud bill has doubled in three months. How do you find the reason and reduce it?

**Answer**

**Short answer:** look at **which service** grew and since **when**, compare that date with your changes, and begin with the largest item. Often it is logs, forgotten resources or oversized databases.

1. **Break down the bill** by service, resource and day. A sudden step points to a change, and a slow rise points to growth.
2. **Compare with usage.** Twice the cost with twice the customers is fine. Look at the **cost per order**.
3. **Check the usual suspects:**
   - logs with debug level, or every request stored twice,
   - test environments that run at night and at weekends,
   - databases and servers with 5% usage,
   - old disks, snapshots and test resources,
   - data transfer between regions.
4. **Quick wins first,** then reservations for the load that is always there.
5. **Prevent it:** budgets with alerts, a tag with the owner on each resource, and cost as a topic in design reviews.

Do not save at the wrong place. Removing the second instance saves a little each month, until the first outage.

**Real-world example** — finding the noisiest log sources, then reducing the volume without losing the errors.

```kusto
union withsource = TableName *
| where TimeGenerated > ago(7d) and _IsBillable == true
| summarize GB = round(sum(_BilledSize) / 1e9, 1) by TableName, AppRoleName = column_ifexists("AppRoleName", "")
| order by GB desc
| take 15
```

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning",
      "Microsoft.EntityFrameworkCore.Database.Command": "Warning",
      "System.Net.Http.HttpClient": "Warning"
    }
  }
}
```

**Official documentation**

- [Upgrade .NET apps overview](https://learn.microsoft.com/en-us/dotnet/core/porting/)

**Keywords:** `FinOps, cloud cost, right-sizing, autoscaling, log volume, tagging`

**Follow-ups:**

-   How do you reduce traces without losing the interesting ones?
-   How do you make teams feel responsible for their costs?
-   When is a reservation a bad idea?

## scn-legacy-incident-01 --- A rewrite passes unit tests but changes invoices

**question_id:** `scn-legacy-incident-01`\
**topic_id:** `scn-legacy`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A rewrite passes unit tests but changes invoices. You own the decision. What would you do first, who needs to know, and how would you demonstrate the outcome?

```text
if new_total > 0: accept()
```

**Answer**

**What happens.** The rewritten invoicing code passes its unit tests, but those tests were written from the new code's understanding of the rules. The legacy system had years of rules that nobody documented: rounding per line rather than per total, tax exemptions for certain customer types, special cases for credit notes. "Total is positive" says nothing about whether it is *correct*, and some invoices now differ.

**What to do first.** Stop the cutover (or route invoices back to the legacy system) and tell finance which invoices may be affected. Then run the new calculation in *shadow mode*: for representative real inputs, compute both and compare (`delta = new_total − legacy_total`), without the new system writing or sending anything.

**Show the outcome.** Review every non-zero delta with finance and decide for each whether the legacy behaviour is a real rule (port it and add a test) or a legacy bug (document the change and get sign-off). Cut over only when the deltas are zero or all explained. Report the number of discrepancies found and resolved.

**Real-world example** — corrected fragment

```text
delta = new_total - legacy_total
```

**Regression check** — Replay tax exemptions and midpoint rounding before enabling a cohort. In the handoff, separate observed impact from the working hypothesis. Record the owner, the next decision point and the evidence needed to close the issue.

**Official documentation**

- [Modernizing .NET apps](https://learn.microsoft.com/en-us/dotnet/architecture/modernize-with-azure-containers/)

**Keywords:** `Modernization, Upgrades and Cost, scenario, changes, invoices`

**Follow-ups:**

- What changes if finance confirms the legacy calculation was wrong?
- Which outcome would you revisit with the team a week later?
