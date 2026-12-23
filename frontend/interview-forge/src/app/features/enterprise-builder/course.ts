import type { Stack, Ticket, Line } from './roadmap';
import type { Provider } from './backend';

export type ProjectStack = Stack & {databaseProvider: Provider};
export interface Exercise extends Ticket {
  file?: string;
  before?: string;
  replace?: string;
}
export const releases = [
  'Inventory', 'Backend', 'Identity and Angular', 'Order processing', 'Service extraction',
  'Messaging and caching', 'Integrations', 'Cloud functions', 'Quality and observability',
  'Deployment and recovery', 'Independent projects', 'OAuth and single sign-on'
];

export function course(stack: ProjectStack) {
  const service = stack.architecture === 'services';
  const api = service ? 'services/Catalog' : 'backend/OrderFlow';
  const ns = service ? 'Catalog.Products' : 'OrderFlow.Modules.Catalog';
  const db = api + (service ? '/Products' : '/Modules/Catalog') + '/CatalogDb.cs';
  const launch = 'dotnet run --project '+api+' --no-launch-profile --urls http://127.0.0.1:5088';
  const tickets: Exercise[] = [];
  function lesson(title:string, file:string, goal:string, body:string, check:string, fix:string, before?:string, replace?:string) {
    const lines: Line[] = body.trimEnd().split('\n').map(row => {
      const [code,why] = row.split('¦');
      if (!why || !code.trim()) throw new Error('Missing teaching text in '+title);
      return [code,why];
    });
    const target = file || 'PowerShell 7 · repository root';
    const instruction = !file ? '' : replace ? 'Replace only the line starting with '+replace+'. ' : before ? 'Insert immediately before '+before+' in '+file+'. Keep the existing line. ' : 'Create or replace the entire file. ';
    tickets.push({title, file, before, replace, target, goal: instruction + goal, lines, check, fix});
  }
  function migration(name:string, project = api) {
    if (service) {
      const label = project.split('/').at(-1);
      lesson('Migrate '+label+' · '+name,'','Stop start.ps1 first. Terminal A must still hold your Catalog connection string. This changes only the '+label+' database.',
        `. ./env.ps1¦Load the connection strings for every service into this terminal. The leading dot runs the script in the current scope.
dotnet ef migrations add ${name} --project ${project}¦Compare the ${label} model with its own snapshot. No other service has these tables. Read Up and Down before continuing.
dotnet ef database update --project ${project}¦Apply pending changes to the ${label} database, creating it on first use.
dotnet ef migrations list --project ${project}¦Confirm the migration is applied. Each service keeps a separate history so it can be released on its own.`,
        'Check that '+name+' is listed without a pending marker.','If the connection string is missing, repeat the assignment under Restart commands, then load env.ps1 again.');
      return;
    }
    lesson('Apply '+name,'','Use terminal A with the same sprint 2 connection. Stop the host before generating the migration.',
      `dotnet ef migrations add ${name} --project ${api}¦Compute a delta from the previous snapshot. Review Up and Down before continuing. Stop if existing product data would be removed.
dotnet ef database update --project ${api}¦Apply pending changes once using the history table. Keep the generated migration, designer and snapshot together.
dotnet ef migrations list --project ${api}¦Confirm the new migration is recorded and there are no pending entries.`,
      'Check the previous migrations still appear alongside '+name+'.','Restore the connection variable in A. Do not create a second initial migration or delete the database.');
  }
  const p = stack.databaseProvider;
  const provider = p === 'postgres' ? {use: 'UseNpgsql', add: 'Npgsql.EntityFrameworkCore.PostgreSQL --version 10.0.0'}
    : p === 'sqlserver' ? {use: 'UseSqlServer', add: 'Microsoft.EntityFrameworkCore.SqlServer --version 10.0.16'}
    : {use: 'UseSqlite', add: 'Microsoft.EntityFrameworkCore.Sqlite --version 10.0.16'};
  // Browser traffic enters the monolith directly and the microservices through Edge.
  const gateway = service ? 5090 : 5088;
  return {api, ns, db, service, launch, tickets, lesson, migration, stack, provider, gateway};
}
export type Course = ReturnType<typeof course>;
