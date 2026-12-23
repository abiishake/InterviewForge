import type {Course} from './course';
export function capstone(course: Course) {
  const {api,db,ns,lesson,migration,tickets} = course;
  lesson('Choose an independent brief','','Create a second client for the same authenticated API. Choose ServiceDesk for support tickets or WorkSphere for leave requests. Both use a submission and decision workflow with distinct outcomes. Try writing each ticket from its goal before revealing the reference.',
`git switch -c feature/workflow-capstone¦Keep this experiment separate from the deployment checkpoint.
npm.cmd exec --yes -- create-vite@8 console-ui --template react-ts --no-interactive¦Generate a standalone React and TypeScript workspace alongside Angular, using Node 24.
npm.cmd install --prefix console-ui¦Install dependencies and produce a lockfile for repeatable builds.`,
'Keep Angular intact. Record a decision explaining which business brief you chose and why the same approval flow fits it.','Use npm on non-Windows systems. If prompted, choose React with TypeScript and skip experimental options.');
  lesson('Model the two workflows',api+'/WorkItem.cs','Represent support tickets and leave requests without exposing account selection. Use synthetic data only. An HR production system needs dedicated reviewer permissions beyond this shared lab role.',
`public sealed class WorkItem¦Store a durable business request independently of purchases.
{¦Start the entity.
    public int Id { get; set; }¦Let the relational provider generate a key.
    public required string Owner { get; set; }¦Set ownership from the authenticated subject at submission time.
    public required string Kind { get; set; }¦Discriminate help desk work from leave applications.
    public required string Summary { get; set; }¦Store the bounded explanation typed by the requester.
    public string State { get; set; } = "Open";¦New requests cannot start in a terminal state.
}¦Close the persistent shape.
public sealed record SubmitWork(string Summary);¦Allow only a description from the requester.`,
'Explain why a caller cannot choose the owner or final state.','Keep this file in the same host as Purchase.cs.');
  lesson('Index personal work',db,'Apply the query filter order to the composite index.',
`        model.Entity<WorkItem>().HasIndex(w => new { w.Kind, w.Owner, w.Id });¦Support retrieval by template and authenticated owner with ordered IDs.`,
'Verify the new model is registered once.','Insert inside OnModelCreating.','var product = model.Entity<Product>();');
  migration('Workflows');
  lesson('Protect business decisions',api+'/Workflows.cs','Members submit requests and see only their own history. Managers decide open items submitted by other accounts. A conditional SQL update prevents two conflicting outcomes.',
`using Microsoft.EntityFrameworkCore;¦Enable database-side filtering and atomic decision updates.
using System.Security.Claims;¦Read the authenticated Identity key.
using ${ns};¦Use the same scoped catalog context.
public static class Workflows¦Encapsulate both workflow templates in a small route module.
{¦Begin the shared module.
    public static void MapWork(this WebApplication app)¦Expose a single registration method for Program.cs.
    {¦Begin route registration.
        foreach (var kind in new[] { "support", "leave" })¦Register only the two permitted business templates, each with a literal route.
        {¦Keep the iteration variable captured for its own handlers.
            var group = app.MapGroup("/api/work/" + kind).RequireAuthorization();¦Require a valid session for every action in this group.
            group.MapGet("", async (ClaimsPrincipal actor, CatalogDb db) =>¦List work for this template and caller.
            {¦Start the history query.
                var user = actor.FindFirstValue(ClaimTypes.NameIdentifier)!;¦Extract the trusted submitter ID.
                var manager = actor.IsInRole("Manager");¦Evaluate the reviewer role before constructing the database predicate.
                return await db.Set<WorkItem>().Where(w => w.Kind == kind && (manager || w.Owner == user))¦Limit regular users to their own work and managers to the selected queue.
                    .OrderByDescending(w => w.Id).Take(50).Select(w => new { w.Id, w.Summary, w.State }).ToListAsync();¦Project the newest fifty items without leaking account identifiers.
            });¦Finish the list endpoint.
            group.MapPost("", async (SubmitWork input, ClaimsPrincipal actor, CatalogDb db) =>¦Accept a bounded request from a signed-in user.
            {¦Begin submission.
                if (string.IsNullOrWhiteSpace(input.Summary) || input.Summary.Length > 200) return Results.BadRequest();¦Validate independently of the React field limits.
                db.Add(new WorkItem { Kind = kind, Owner = actor.FindFirstValue(ClaimTypes.NameIdentifier)!, Summary = input.Summary.Trim() });¦Bind the template and owner at the server boundary and normalize the text.
                await db.SaveChangesAsync();¦Persist the new open request.
                return Results.NoContent();¦Let the client refresh its queue.
            });¦Finish submission.
            group.MapPost("/{id:int}/{decision:bool}", async (int id, bool decision, ClaimsPrincipal reviewer, CatalogDb db) =>¦Represent a positive or negative review for one specific request.
            {¦Begin the review workflow.
                var user = reviewer.FindFirstValue(ClaimTypes.NameIdentifier)!;¦Use the reviewer identity to prevent self-approval.
                var result = kind == "leave" ? (decision ? "Approved" : "Declined") : (decision ? "Resolved" : "Escalated");¦Translate a boolean into the correct domain vocabulary.
                var count = await db.Set<WorkItem>().Where(w => w.Id == id && w.Kind == kind && w.Owner != user && w.State == "Open")¦Require the right template, a different submitter and an undecided row.
                    .ExecuteUpdateAsync(s => s.SetProperty(w => w.State, result));¦Make the decision in a single conditional statement.
                return count == 1 ? Results.NoContent() : Results.Conflict();¦Report stale, missing or ineligible work without leaking other queues.
            }).RequireAuthorization("Manage");¦Add the named server-side manager requirement to the signed-in group.
        }¦Finish registering one template.
    }¦End route registration.
}¦Close the adapter.`,
'Review whether two concurrent managers can both decide the same row.','Check that the named Manage policy from sprint 3 is present.');
  lesson('Connect the work queues',api+'/Program.cs','Retain all existing routes.',
`app.MapWork();¦Publish both authenticated request queues alongside the original OrderFlow routes.`,
'Restart A. GET /api/work/leave must return 401 without a session.','Check the latest migration was applied before launching.','app.Run();');
  workClient(course);
  return tickets;
}

/** Browser lessons shared by both architectures. */
export function workClient({lesson, gateway}: Course) {
  lesson('Share the development origin','console-ui/vite.config.ts','Use the same localhost hostname as the Angular session. Cookies are scoped by host and path, not by port. Only use trusted local applications on this development host.',
`import { defineConfig } from 'vite';¦Load Vite’s typed configuration helper.
import react from '@vitejs/plugin-react';¦Enable React JSX transformation and fast refresh.
export default defineConfig({¦Export the configuration used by the separate client.
  plugins: [react()],¦Register the React build integration.
  server: { host: 'localhost', port: 5173, proxy: { '/api': 'http://127.0.0.1:${gateway}' } }¦Keep browser requests relative and forward API calls to the authenticated host.
});¦Finish the local development settings.`,
'Sign in at localhost:4200 before opening localhost:5173 in the same browser profile.','Do not mix localhost and the numeric IP in the browser address bar.');
  lesson('Deliver a second frontend','console-ui/src/App.tsx','Implement React queue switching, creation and manager review. Start with the selected brief and run the other one as a proof of reuse.',
`import { useEffect, useState } from 'react';¦Use React hooks for local state and refresh on template changes.
type Row = { id: number; summary: string; state: string };¦Represent only the fields returned by the projection.
export default function App() {¦Export the component already imported by the Vite starter.
  const [kind, choose] = useState('support');¦Select ServiceDesk initially and let the user switch to leave management.
  const [rows, setRows] = useState<Row[]>([]);¦Hold the current queue as a typed array.
  const [manager, setManager] = useState(false);¦Hide decision buttons until the session confirms a manager.
  const [summary, edit] = useState('');¦Use a controlled input for the next request.
  const [note, report] = useState('');¦Display server failures and submission results accessibly.
  const [version, refresh] = useState(0);¦Trigger another list request after each successful write.
  const path = '/api/work/' + kind;¦Bind all operations to the selected template.
  useEffect(() => {¦Refresh the session and queue when the request path or version changes.
    const controller = new AbortController();¦Cancel stale responses when switching templates.
    const options = { signal: controller.signal };¦Share cancellation across both reads.
    setRows([]);¦Remove previously displayed work while the next queue loads.
    Promise.all([fetch('/api/session/me', options), fetch(path, options)]).then(async ([me, list]) => {¦Load the current role and data concurrently.
      if (!me.ok || !list.ok) throw new Error('Sign in through Angular and reload');¦Do not treat failed authorization as an empty queue.
      const user = await me.json();¦Decode the server-confirmed role.
      const data: Row[] = await list.json();¦Deserialize the projected requests.
      if (!controller.signal.aborted) { setManager(user.manager); setRows(data); }¦Ignore results from an abandoned template.
    }).catch(() => { if (!controller.signal.aborted) report('Check your Angular sign-in and reload.'); });¦Surface network and sign-in failures while ignoring cancellations.
    return () => controller.abort();¦Cancel both reads when leaving the page or changing queues.
  }, [path, version]);¦Rerun only for a new template or explicit refresh.
  async function post(suffix: string) {¦Share the write logic between submissions and decisions.
    const r = await fetch(path + suffix, {¦Use the current template route.
      method: 'POST', headers: { 'X-OrderFlow': '1', 'Content-Type': 'application/json' },¦Supply the same marker as Angular and declare JSON.
      body: JSON.stringify(suffix ? {} : { summary })¦Send no identity, role or initial state.
    });¦Wait for the server decision.
    if (r.ok) edit('');¦Clear a successful submission, preserving failed text for correction.
    report(r.ok ? 'Saved' : 'Check permissions and request state');¦Distinguish failed writes from successful completion.
    refresh(v => v + 1);¦Reload authoritative state even after a conflict.
  }¦End the POST helper.
  return <main>¦Begin the JSX screen.
    <h1>{kind === 'support' ? 'ServiceDesk' : 'WorkSphere'}</h1>¦Use the appropriate application title.
    <select aria-label="Workspace" value={kind} onChange={e => { choose(e.target.value); edit(''); report(''); }}>¦Reset draft text and feedback when crossing business contexts.
      <option value="support">Support tickets</option><option value="leave">Leave requests</option>¦Offer both server-approved workflows.
    </select>¦Close the switcher.
    <input aria-label="Summary" maxLength={200} value={summary} onChange={e => edit(e.target.value)} />¦Bind the bounded request description.
    <button disabled={!summary.trim()} onClick={() => post('')}>Submit</button>¦Prevent empty requests before the server also validates them.
    <p role="status">{note}</p>¦Announce the result of the last action.
    {rows.map(row => <article key={row.id}>{row.summary} · {row.state}¦Render each projected row with a stable React key.
      {manager && row.state === 'Open' && [true,false].map(ok =>¦Offer decisions only for currently open work in a manager session.
        <button key={String(ok)} onClick={() => post('/' + row.id + '/' + ok)}>¦Submit a single outcome for the chosen work item.
          {kind === 'leave' ? (ok ? 'Approve' : 'Decline') : (ok ? 'Resolve' : 'Escalate')}¦Use vocabulary specific to each business domain.
        </button>)}¦Close each action and the decision list.
    </article>)}¦Finish a card and the queue loop.
  </main>;¦End the rendered screen.
}¦Close the React component.`,
'Run npm.cmd run build --prefix console-ui and npm.cmd run dev --prefix console-ui. Submit one item per queue. Use the other browser profile to review them. Confirm self-approval fails.','Sign out and reload the second client before switching accounts on a shared machine. For production, coordinate sign-out across clients and add independent application roles.');
  lesson('Defend the design','','Independent challenge. Add an overdue filter for ServiceDesk or overlapping-date validation for WorkSphere. Write the failing test before implementation, then document the choices. The commands below validate your own work.',
`dotnet test tests/Rules¦Extend the domain suite for your rule and verify both invalid and valid cases.
npm.cmd run build --prefix console-ui¦Compile the independent client after adding the new behavior.
git diff --check¦Find whitespace mistakes and conflict markers before sharing a patch.
git status --short¦Review every new file. Exclude credentials, local databases, build directories and node_modules.
git log -5 --oneline¦Use real commits to walk an interviewer through one business rule, one failure and one recovery.`,
'Demonstrate two isolated users, a rejected self-review and a competing decision. Write an architecture decision record, a recovery runbook and a portfolio summary that distinguishes simulations from deployed features. Commit reviewed files.','If the challenge is too large, start with a failing test for one boundary and one acceptance example. The independent extension has no prewritten solution.');
}
