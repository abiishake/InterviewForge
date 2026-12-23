import type { Course } from '../course';
import { workClient } from '../capstone';

export function capstone(course: Course) {
  const { lesson, migration, tickets, provider, stack } = course;
  const db = stack.databaseProvider;
  const connection = db === 'postgres' ? 'Host=db;Database=orderflow_work;Username=postgres;Password=${DB_PASSWORD}'
    : db === 'sqlserver' ? 'Server=db;Database=orderflow_work;User Id=sa;Password=${DB_PASSWORD};TrustServerCertificate=true'
    : 'Data Source=/data/work.db';
  lesson('Choose an independent brief','','Add a new business area without touching the existing services. Choose ServiceDesk for support tickets or WorkSphere for leave requests. One service supports both, because they share the same submit and decide flow. Try each ticket from its goal before you reveal the reference.',
`git switch -c feature/workflow-capstone¦Keep this work separate from the release checkpoint.
dotnet new web -f net10.0 -o services/Work¦Create a service for requests and decisions.
dotnet add services/Work package ${provider.add}¦Use the same engine with a separate database.
dotnet add services/Work package Microsoft.EntityFrameworkCore.Design --version 10.0.16¦Allow this service to generate migrations.
dotnet add services/Work reference services/Defaults¦Get security, health, telemetry and migrations at once.
npm.cmd exec --yes -- create-vite@8 console-ui --template react-ts --no-interactive¦Generate a second client with React and TypeScript.
npm.cmd install --prefix console-ui¦Install its dependencies and create a lockfile.`,
'Write down why this is a new service and not a module in Orders. If you cannot find a reason, a module would be the better choice.','Use npm on macOS or Linux. If prompted, choose React with TypeScript.');
  lesson('Model the two workflows','services/Work/WorkItem.cs','Use synthetic data only. A real HR system needs stricter reviewer permissions than this shared lab role.',
`public sealed class WorkItem¦Store one request.
{¦Open the request entity.
    public int Id { get; set; }¦Let the database create the key.
    public required string Owner { get; set; }¦Store the account ID from the token.
    public required string Kind { get; set; }¦Separate support tickets from leave requests.
    public required string Summary { get; set; }¦Store the text the requester typed.
    public string State { get; set; } = "Open";¦Start every request undecided.
}¦Close the request entity.
public sealed record SubmitWork(string Summary);¦Accept only the text. The server sets everything else.`,
'Explain why a caller cannot choose the owner or the state.','Keep this file in services/Work.');
  lesson('Create the work store','services/Work/WorkDb.cs','The fourth database in the system, owned by one service like the others.',
`using Microsoft.EntityFrameworkCore;¦Import the EF context.
public sealed class WorkDb(DbContextOptions<WorkDb> options) : DbContext(options)¦Give Work its own unit of work.
{¦Open the work context.
    protected override void OnModelCreating(ModelBuilder model) =>¦Describe the request table.
        model.Entity<WorkItem>().HasIndex(w => new { w.Kind, w.Owner, w.Id });¦Speed up one person's list within one queue.
}¦Close the work context.`,
'Work stores account IDs but no names or passwords.','Keep OnModelCreating protected.');
  lesson('Protect business decisions','services/Work/Workflows.cs','Members see their own requests. Managers decide requests from other people. One conditional update prevents two different decisions.',
`using System.Security.Claims;¦Read the account ID from the token.
using Microsoft.EntityFrameworkCore;¦Filter and update in the database.
public static class Workflows¦Group both workflows.
{¦Open the workflow endpoints.
    public static void MapWork(this WebApplication app)¦Register the routes with one call.
    {¦Open the workflow mapping.
        foreach (var kind in new[] { "support", "leave" })¦Create routes for exactly two queues.
        {¦Open one queue block.
            var group = app.MapGroup("/api/work/" + kind).RequireAuthorization();¦Require a signed-in user.
            group.MapGet("", async (ClaimsPrincipal actor, WorkDb db) =>¦List the newest requests.
            {¦Open the queue list.
                var user = actor.FindFirstValue("sub")!;¦Identify the caller from the token.
                var manager = actor.IsInRole("Manager");¦Read the role before building the query.
                return await db.Set<WorkItem>().Where(w => w.Kind == kind && (manager || w.Owner == user))¦Show managers the queue and members only their own requests.
                    .OrderByDescending(w => w.Id).Take(50).Select(w => new { w.Id, w.Summary, w.State }).ToListAsync();¦Limit the list and leave out account IDs.
            });¦Finish the queue list.
            group.MapPost("", async (SubmitWork input, ClaimsPrincipal actor, WorkDb db) =>¦Accept a new request.
            {¦Open the submission.
                if (string.IsNullOrWhiteSpace(input.Summary) || input.Summary.Length > 200) return Results.BadRequest();¦Check the text on the server, whatever the form allows.
                db.Add(new WorkItem { Kind = kind, Owner = actor.FindFirstValue("sub")!, Summary = input.Summary.Trim() });¦Set the queue and the owner on the server.
                await db.SaveChangesAsync();¦Save the open request.
                return Results.NoContent();¦Let the client refresh.
            });¦Finish the submission.
            group.MapPost("/{id:int}/{decision:bool}", async (int id, bool decision, ClaimsPrincipal reviewer, WorkDb db) =>¦Accept yes or no for one request.
            {¦Open the decision.
                var user = reviewer.FindFirstValue("sub")!;¦Identify the reviewer.
                var result = kind == "leave" ? (decision ? "Approved" : "Declined") : (decision ? "Resolved" : "Escalated");¦Use the right words for each queue.
                var count = await db.Set<WorkItem>().Where(w => w.Id == id && w.Kind == kind && w.Owner != user && w.State == "Open")¦Match only an open request from someone else.
                    .ExecuteUpdateAsync(s => s.SetProperty(w => w.State, result));¦Decide in one statement, so only the first reviewer succeeds.
                return count == 1 ? Results.NoContent() : Results.Conflict();¦Report a stale or forbidden decision without details.
            }).RequireAuthorization("Manage");¦Require the manager role in addition to signing in.
        }¦Finish one queue.
    }¦Finish the workflow mapping.
}¦Close the workflow endpoints.`,
'Show that two managers cannot both decide the same request.','The Manage policy comes from Defaults.');
  lesson('Compose the Work host','services/Work/Program.cs','Replace the generated file. Count how few lines a new service needs now.',
`using Defaults;¦Use the shared setup.
using Microsoft.EntityFrameworkCore;¦Enable the database provider.
var builder = WebApplication.CreateBuilder(args);¦Load configuration.
var connection = builder.Configuration.GetConnectionString("Work")¦Read the Work connection string.
    ?? throw new InvalidOperationException("Load env.ps1 before starting Work.");¦Stop early if it is missing.
builder.Services.AddDbContext<WorkDb>(o => o.${provider.use}(connection));¦Connect to the Work database only.
builder.AddDefaults("Work");¦Add token validation, permissions and telemetry.
var app = builder.Build();¦Finish registration.
if (await app.MigrateOnly<WorkDb>(args)) return;¦Support the release command.
app.UseDefaults<WorkDb>();¦Add security and health probes.
app.MapWork();¦Expose both queues.
app.Run();¦Listen on the address given at launch.`,
'Run dotnet build services/Work. Expect zero errors.','Check the reference to services/Defaults.');
  migration('Workflows','services/Work');
  lesson('Route work through Edge','services/Edge/Program.cs','Add one row to the route table.',
`    ("/api/work/{**rest}", "work", 5094),¦Send both queues to the new service.`,
'The row is inside the brackets.','Keep the trailing comma.','];');
  lesson('Start Work with the others','start.ps1','Add one row to the service list.',
`  Work = 5094¦Run the new service on its own port.`,
'Run ./start.ps1. GET http://127.0.0.1:5090/api/work/leave should return 401 without a session.','The row belongs inside the ordered list.','Edge = 5090');
  lesson('Add Work to the release','compose.yaml','Insert the new service above Delivery.',
`  work:¦Run the request service.
    build: { context: services, args: { SERVICE: Work } }¦Build it with the shared file.
    environment: { <<: *settings, ConnectionStrings__Work: "${connection}" }¦Give it only its own database.
    volumes: ["work:/data"]¦Keep its files separate.
    restart: on-failure¦Start again after a crash.`,
'The indentation matches the other services.','Insert directly above the delivery entry.','delivery:');
  lesson('Declare the Work volume','compose.yaml','Replace the last line of the file.',
`volumes: { identity: , catalog: , orders: , work: , broker: , blob: ${db === 'sqlite' ? '' : ', db: '}}¦Declare a volume for the new service beside the others.`,
'Run docker compose config -q and expect no output.','Only the last line starts with volumes at the left margin.',undefined,'volumes: { identity:');
  lesson('Give Edge the new address','compose.yaml','Replace the Edge environment line.',
`    environment: { Services__identity: "http://identity:8080/", Services__catalog: "http://catalog:8080/", Services__orders: "http://orders:8080/", Services__work: "http://work:8080/" }¦Add the container address of Work to the route table.`,
'All four services appear on the line.','Change only the line under edge.',undefined,'environment: { Services__identity');
  lesson('Migrate Work on release','release.ps1','Replace the line that lists the databases.',
`foreach ($name in 'identity','catalog','orders','work') {¦Update the new database in the same way.`,
'Run ./release.ps1 after stopping start.ps1, then docker compose down.','Keep the body of the loop.',undefined,"foreach ($name in 'identity'");
  workClient(course);
  return tickets;
}
