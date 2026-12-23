import type { Course } from '../course';
import { domainTests } from '../quality';

export function quality(course: Course) {
  const { ns, lesson, tickets } = course;
  lesson('Set up test and telemetry projects','','Stop start.ps1. Add fast tests for the product rules and the stock rules. Telemetry goes into Defaults once, so every service gets it.',
`dotnet new xunit -f net10.0 -o tests/Rules¦Test the domain rules without a database or a server.
dotnet add tests/Rules reference services/Catalog.Core¦Reference only the inner layer.
dotnet new xunit -f net10.0 -o tests/Stock¦Test reservations against a real relational database in memory.
dotnet add tests/Stock reference services/Catalog¦Reference the service that owns the rule.
dotnet add tests/Stock package Microsoft.EntityFrameworkCore.Sqlite --version 10.0.16¦Use an in-memory database, whichever engine the service uses.
dotnet add services/Defaults package OpenTelemetry.Extensions.Hosting --version 1.22.0¦Start and stop telemetry with each service.
dotnet add services/Defaults package OpenTelemetry.Instrumentation.AspNetCore --version 1.22.0¦Measure incoming requests.
dotnet add services/Defaults package OpenTelemetry.Instrumentation.Http --version 1.22.0¦Follow calls from one service to another.
dotnet add services/Defaults package OpenTelemetry.Exporter.Console --version 1.22.0¦Print traces locally before you choose a collector.`,
'Run dotnet build services/Defaults. Expect zero errors.','Keep the OpenTelemetry versions equal. Run dotnet list package --vulnerable before a release.');
  domainTests(course);
  lesson('Prove that stock changes once','tests/Stock/UnitTest1.cs','Messages can repeat and buyers can ask for too much. Test both rules directly, without a broker.',
`using ${ns};¦Use Catalog's context.
using Microsoft.Data.Sqlite;¦Keep an in-memory database open.
using Microsoft.EntityFrameworkCore;¦Create the context by hand.
using Xunit;¦Use facts and assertions.
public sealed class ReservationTests : IDisposable¦Create a fresh database for every test.
{¦Open the test class.
    private readonly SqliteConnection connection = new("Data Source=:memory:");¦The database exists while this connection is open.
    private readonly CatalogDb db;¦Hold the context under test.
    public ReservationTests()¦Run before each test.
    {¦Open the test setup.
        connection.Open();¦Create the empty database.
        db = new CatalogDb(new DbContextOptionsBuilder<CatalogDb>().UseSqlite(connection).Options);¦Connect the real context to it.
        db.Database.EnsureCreated();¦Create the tables and the two sample products. Tests need no migration history.
    }¦Finish the test setup.
    private Task<int> Stock() => db.Products.Where(p => p.Id == 1).Select(p => p.Stock).SingleAsync();¦Read the keyboard stock, which starts at 12.
    [Fact]¦Check a repeated request.
    public async Task Repeated_reservation_takes_stock_once()¦Name the promise that retries rely on.
    {¦Open the repeat test.
        var order = Guid.NewGuid();¦Use one order for both calls.
        Assert.Equal("Keyboard", await Reservations.Reserve(db, order, 1, 2, default));¦Expect the first call to hold two units.
        Assert.Equal("Keyboard", await Reservations.Reserve(db, order, 1, 2, default));¦Expect the same answer again.
        Assert.Equal(10, await Stock());¦Expect only two units to be gone.
    }¦Finish the repeat test.
    [Fact]¦Check a request that is too large.
    public async Task Too_large_reservation_changes_nothing()¦Name the overselling rule.
    {¦Open the limit test.
        Assert.Null(await Reservations.Reserve(db, Guid.NewGuid(), 1, 13, default));¦Expect a refusal for 13 of 12 units.
        Assert.Equal(12, await Stock());¦Expect the stock to stay the same.
    }¦Finish the limit test.
    [Fact]¦Check a repeated release.
    public async Task Repeated_release_restocks_once()¦Name the refund rule.
    {¦Open the release test.
        var order = Guid.NewGuid();¦Use one order for the whole test.
        await Reservations.Reserve(db, order, 1, 5, default);¦Hold five units.
        await Reservations.Release(db, order, default);¦Return them to stock.
        await Reservations.Release(db, order, default);¦Repeat the release, as a duplicate message would.
        Assert.Equal(12, await Stock());¦Expect the original stock, not 17.
        Assert.Null(await Reservations.Reserve(db, order, 1, 5, default));¦Expect a late reservation for a closed order to be refused.
    }¦Finish the release test.
    public void Dispose() { db.Dispose(); connection.Dispose(); }¦Remove the database after each test.
}¦Close the test class.`,
'Run dotnet test tests/Stock. Expect three passing tests. Remove the Released check from Reservations.cs, watch one test fail, then restore it.','Replace the generated test. Check the project reference to services/Catalog.');
  lesson('Describe telemetry once','services/Defaults/Signals.cs','One browser request now crosses several processes. A shared trace ID connects their records. The trace ends at the broker, so use the order ID to follow an event.',
`using Microsoft.AspNetCore.Builder;¦Extend the application builder.
using Microsoft.Extensions.DependencyInjection;¦Register the telemetry services.
using OpenTelemetry.Metrics;¦Collect counts and durations.
using OpenTelemetry.Resources;¦Name the service that produced a record.
using OpenTelemetry.Trace;¦Collect request traces.
namespace Defaults;¦Keep it with the other plumbing.
public static class Signals¦Group the telemetry setup.
{¦Open the telemetry setup.
    public static void AddSignals(this WebApplicationBuilder builder, string name)¦Accept the name each service already passes.
    {¦Open the registration.
        if (builder.Configuration["LOCAL_TRACES"] != "1") return;¦Stay quiet unless you ask for traces.
        builder.Services.AddOpenTelemetry().ConfigureResource(r => r.AddService("OrderFlow." + name))¦Label every record with its service.
            .WithTracing(t => t.AddAspNetCoreInstrumentation().AddHttpClientInstrumentation().AddConsoleExporter())¦Connect an incoming request to the calls it makes.
            .WithMetrics(m => m.AddAspNetCoreInstrumentation().AddConsoleExporter());¦Report request counts and durations.
    }¦Finish the registration.
}¦Close the telemetry setup.`,
'Confirm that no request body, password or token is recorded.','Check that all four packages are in Defaults.');
  lesson('Turn telemetry on everywhere','services/Defaults/ServiceHost.cs','One line in the shared setup covers every service. This is why Defaults exists.',
`        builder.AddSignals(name);¦Use the service name that each host has passed since sprint 3.`,
'Build one service and set $env:LOCAL_TRACES = "1" in A before start.ps1. Reserve an item and find the same trace ID under Orders.','Insert at the start of AddDefaults.','var identity = builder.Configuration');
  lesson('Automate security regression checks','tests/access.ps1','Check the public address and each service behind it. Run this after every release.',
`$ErrorActionPreference = 'Stop'¦Stop at the first failure.
foreach ($port in 5088,5092,5093) {¦Visit every service that owns a database.
    foreach ($probe in 'live','ready') {¦Check the process and its database separately.
        if ((Invoke-WebRequest "http://127.0.0.1:$port/health/$probe").StatusCode -ne 200) { throw "$port $probe" }¦Require both to be healthy.
    }¦Finish the two probes.
}¦Finish the services.
$edge = 'http://127.0.0.1:5090/api'¦Use the address that browsers use.
$forged = @{ Cookie = 'OrderFlow.Session=eyJhbGciOiJub25lIn0.eyJyb2xlIjoiTWFuYWdlciJ9.' }¦Prepare an unsigned token that claims to be a manager.
foreach ($path in 'products','orders','session/me') {¦Test one read in each service.
    foreach ($headers in @{}, $forged) {¦Try without a token and with the forged one.
        $result = Invoke-WebRequest "$edge/$path" -Headers $headers -SkipHttpErrorCheck¦Keep the refusal for inspection.
        if ($result.StatusCode -ne 401) { throw "Unexpected access on $path" }¦Accept nothing except 401.
    }¦Finish both attempts.
}¦Finish the reads.
$bad = Invoke-WebRequest "$edge/session/logout" -Method Post -SkipHttpErrorCheck¦Send a write without the marker header.
if ($bad.StatusCode -ne 400) { throw 'Missing request marker was accepted' }¦Require the shared write check to run.
$hidden = Invoke-WebRequest 'http://127.0.0.1:5090/v1/quote/1' -SkipHttpErrorCheck¦Ask Edge for an internal service.
if ($hidden.StatusCode -ne 404) { throw 'Edge exposes an internal route' }¦Require internal routes to stay private.
Write-Output 'PASS: health and access'¦Print success only after every check.`,
'Run ./tests/access.ps1 in C while start.ps1 runs. Commit the tests and telemetry.','A connection error means a service is not running. Never run this against a public system.');
  return tickets;
}
