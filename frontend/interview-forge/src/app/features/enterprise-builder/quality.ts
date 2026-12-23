import type {Course} from './course';
export function quality(course: Course) {
  const {api,ns,lesson,tickets} = course;
  const core = 'backend/Catalog.Core';
  lesson('Set up test and telemetry projects','','Stop A. Add a separate fast test project and instrument the existing ASP.NET host. Keep credentials and request bodies out of metrics.',
`dotnet new xunit -f net10.0 -o tests/Rules¦Use an independent test assembly so the domain tests need neither a database nor a running server.
dotnet add tests/Rules reference ${core}¦Reference only the inner layer that owns the inventory invariants.
dotnet add ${api} package OpenTelemetry.Extensions.Hosting --version 1.22.0¦Tie telemetry providers to the host lifetime.
dotnet add ${api} package OpenTelemetry.Instrumentation.AspNetCore --version 1.22.0¦Capture inbound requests and route-level durations.
dotnet add ${api} package OpenTelemetry.Instrumentation.Http --version 1.22.0¦Trace calls to delivery and other HTTP dependencies.
dotnet add ${api} package OpenTelemetry.Exporter.Console --version 1.22.0¦Inspect local traces and metrics before selecting a remote collector.`,
'Check both dotnet build tests/Rules and the host build.','Keep package versions aligned. Run dotnet list package --vulnerable --include-transitive and review any advisories before deployment.');
  domainTests(course);
  lesson('Instrument the process',api+'/Diagnostics.cs','Distinguish a running process from a database-ready one. Keep trace export opt-in on the developer machine.',
`using OpenTelemetry.Resources;¦Describe the originating service independently of individual spans.
using OpenTelemetry.Trace;¦Enable distributed tracing configuration.
using OpenTelemetry.Metrics;¦Enable the request metrics pipeline.
using ${ns};¦Use the active catalog database for the readiness probe.
public static class Diagnostics¦Group service registration and health endpoints.
{¦Open the diagnostics module.
    public static void AddSignals(this IServiceCollection services)¦Expose registration before the host is built.
    {¦Start the instrumentation configuration.
        if (Environment.GetEnvironmentVariable("LOCAL_TRACES") != "1") return;¦Keep detailed console export off unless a developer explicitly enables it.
        services.AddOpenTelemetry()¦Register a managed telemetry provider.
            .ConfigureResource(r => r.AddService("OrderFlow.Catalog"))¦Give traces and metrics a consistent service identity.
            .WithTracing(t => t.AddAspNetCoreInstrumentation().AddHttpClientInstrumentation().AddConsoleExporter())¦Correlate a checkout request with its downstream quote span.
            .WithMetrics(m => m.AddAspNetCoreInstrumentation().AddConsoleExporter());¦Export aggregate request counts and latency measurements.
    }¦Finish the service registration.
    public static void MapSignals(this WebApplication app)¦Expose narrowly scoped health responses to infrastructure.
    {¦Begin health routing.
        app.MapGet("/health/live", () => Results.Ok()).AllowAnonymous();¦Report that the process can answer requests. Do not restart it just because a dependency failed.
        app.MapGet("/health/ready", async (CatalogDb db, CancellationToken ct) =>¦Check the same configured store used by checkout.
            await db.Database.CanConnectAsync(ct) ? Results.Ok() : Results.StatusCode(503)).AllowAnonymous();¦Use status codes only. A reachable database does not by itself prove schema compatibility.
    }¦End the probe mapping.
}¦Close the module.`,
'Build the host and check that probes disclose no credentials, hostnames or exception text.','Check all four packages are in the API project.');
  lesson('Activate telemetry',api+'/Program.cs','Configure observability before finalizing the service provider.',
`builder.Services.AddSignals();¦Register metrics and tracing when LOCAL_TRACES is set.`,
'In A set $env:LOCAL_TRACES = "1" before starting the API.','Use the local console only for synthetic data.','var app = builder.Build();');
  lesson('Map independent probes',api+'/Program.cs','Map monitoring paths outside the public gateway API prefix.',
`app.MapSignals();¦Attach liveness and readiness checks directly to the host.`,
'Launch A. Check http://127.0.0.1:5088/health/ready returns 200. Observe a checkout trace and find the matching quote request.','Use port 5088 rather than the API-only gateway port.','app.Run();');
  lesson('Automate security regression checks','tests/access.ps1','Exercise public endpoints on the isolated local app without touching real user data. Use this smoke test after future releases.',
`$ErrorActionPreference = 'Stop'¦Fail the script if a request or assertion fails.
$base = 'http://127.0.0.1:5088'¦Restrict the test to the learner’s loopback process.
foreach ($probe in 'live','ready') {¦Check both process health and dependency availability.
    if ((Invoke-WebRequest "$base/health/$probe").StatusCode -ne 200) { throw $probe }¦Require both probes to pass in the normal state.
}¦Finish the healthy-path checks.
foreach ($path in 'products','orders','session/me') {¦Test three different authenticated reads without any session.
    $result = Invoke-WebRequest "$base/api/$path" -SkipHttpErrorCheck¦Keep the denied response available for inspection.
    if ($result.StatusCode -ne 401) { throw "Unexpected anonymous access on $path" }¦Reject redirects and any accidental successful response.
}¦Finish the anonymous read assertions.
$bad = Invoke-WebRequest "$base/api/session/logout" -Method Post -SkipHttpErrorCheck¦Send an unmarked write to verify middleware order.
if ($bad.StatusCode -ne 400) { throw 'Missing request marker was accepted' }¦Ensure the same-origin header guard runs before the handler.
Write-Output 'PASS: health and access'¦Print a clear acceptance marker only after all checks pass.`,
'Run ./tests/access.ps1. Record a baseline, stop Delivery during a checkout and observe the failed dependency span. Restore it, clear LOCAL_TRACES, restart A and commit.','The current sprint 3 header guard intentionally runs before authorization on writes. Never run this exercise against a deployed system.');
  return tickets;
}

/** Browser lessons shared by both architectures. */
export function domainTests({lesson}: Course) {
  lesson('Prove domain invariants','tests/Rules/UnitTest1.cs','Replace the generated placeholder test. Each invalid change should leave the original object unchanged.',
`using Catalog.Core;¦Load the same domain type used by the production command.
using Xunit;¦Import theory attributes and assertions.
public class ProductTests¦Group inventory behavior tests.
{¦Open the test fixture.
    [Theory]¦Exercise the same assertion with several invalid requests.
    [InlineData("", 1)]¦Check an empty product name.
    [InlineData("   ", 1)]¦Check a name composed only of spaces.
    [InlineData("Other", -1)]¦Reject a negative edit even when the replacement name is valid.
    public void Invalid_edits_are_atomic(string name, int stock)¦Name the behavior and accept the values from each test row.
    {¦Begin a fresh test instance.
        var p = new Product("Keyboard", 12);¦Arrange a known valid product.
        Assert.Throws<InvalidProduct>(() => p.Change(name, stock));¦Require the exact error type that HTTP middleware translates into 400.
        Assert.Equal("Keyboard", p.Name);¦Check no partial name update leaked through.
        Assert.Equal(12, p.Stock);¦Verify the failed command kept the old quantity.
    }¦Close the negative cases.
    [Fact]¦Define one deterministic positive case.
    public void Zero_stock_and_trimmed_names_are_valid()¦Document the sprint 1 behavior in executable form.
    {¦Begin the positive test.
        var p = new Product(" Mouse ", 0);¦Exercise normalization and the lowest valid stock level together.
        Assert.Equal("Mouse", p.Name);¦Check the surrounding spaces were removed.
        Assert.Equal(0, p.Stock);¦Assert that zero is retained.
        Assert.Throws<InvalidProduct>(() => p.Change(new string('x', 101), 1));¦Check the first disallowed name length.
    }¦End the boundary test.
}¦Finish the fixture.`,
'Run dotnet test tests/Rules. Expect four passing cases.','Remove the generated test body when replacing this file. Check your reference points to Catalog.Core.');
}
