export type Stack = { architecture: 'modular' | 'services'; apiStyle: 'minimal' | 'controllers' };
export type Line = [code: string, why: string];
export interface Ticket {
  title: string;
  goal: string;
  target: string;
  lines: Line[];
  check: string;
  fix: string;
}

export function roadmap(stack: Stack): Ticket[] {
  const service = stack.architecture === 'services';
  const minimal = stack.apiStyle === 'minimal';
  const api = service ? 'services/Catalog' : 'backend/OrderFlow';
  const folder = service ? 'Products' : 'Modules/Catalog';
  const ns = service ? 'Catalog.Products' : 'OrderFlow.Modules.Catalog';
  const db = service ? 'catalog.db' : 'orderflow.db';
  return [
    {
      title: 'Prepare your workstation',
      goal: 'Work in PowerShell 7 on your machine. Install the .NET 10 SDK, Node.js 24 LTS, Git and VS Code from their official installers. Include the editor in PATH. Restart your terminal and start in a writable parent folder outside InterviewForge. Use a fresh folder for each run.',
      target: 'PowerShell · terminal A',
      lines: [
        ['dotnet --list-sdks', 'Find a 10.0.x SDK. A runtime alone cannot compile the API. Newer SDKs can coexist with 10.'],
        ['node --version', 'Expect v24.x. Node runs the Angular build tools locally.'],
        ['npm.cmd --version', 'Expect a version number. npm installs the frontend dependencies. On macOS or Linux use npm and npx without .cmd throughout.'],
        ['git --version', 'Check that you can record changes locally. No remote repository is needed.'],
        ['mkdir OrderFlow', 'Create an empty repository folder. If it exists, choose a fresh name. Your InterviewForge project label is independent of the folder name.'],
        ['cd OrderFlow', 'This is the repository root. Keep terminal A here unless instructed otherwise.'],
        ['git init', 'Start tracking history for both applications in one repository so an API change and its UI can travel together.'],
        ['dotnet new gitignore', 'Exclude .NET build products and editor state before staging files.'],
        ["Add-Content .gitignore '*.db*'", 'Append a rule for local SQLite files and their journal files. Commit reproducible seed code instead of local data.'],
        ['code .', 'Open the root in VS Code. Alternatively use File → Open Folder. Save each file before running its checks.']
      ],
      check: 'The editor shows a new .gitignore with *.db* on its own line.',
      fix: 'If a command is missing, reopen PowerShell after installation. Use Get-Location to confirm the working directory.'
    },
    {
      title: service ? 'Scaffold the catalog service' : 'Scaffold the shared host',
      goal: service ? 'The catalog owns its process and database. Future order services will call its HTTP contract. This first slice needs only one service.' : 'Use one deployable host. Keep catalog code behind a module boundary so future order code can share the process without owning the product table.',
      target: 'PowerShell · terminal A · root',
      lines: [
        [`dotnet new web -f net10.0 -o ${api}`, 'Create the empty ASP.NET Core project. The web SDK supplies the server, dependency injection and JSON support. The output folder sets the project name.'],
        [`dotnet add ${api} package Microsoft.EntityFrameworkCore.Sqlite --version 10.0.16`, 'Install the EF Core provider that translates C# queries into SQLite SQL. Pin the version so another developer gets the same provider.'],
        [`mkdir ${api}/${folder}`, 'Group the catalog model, database context and endpoint together. If necessary create the intermediate folders in the editor.'],
        [`dotnet build ${api}`, 'Restore packages and compile the generated host before adding our code. This isolates setup errors.']
      ],
      check: 'Build succeeded. Locate Program.cs inside ' + api + '.',
      fix: 'For a framework error check dotnet --list-sdks. For a restore failure check access to NuGet and retry the package command.'
    },
    {
      title: 'Model the product table',
      goal: 'As a warehouse operator I need to see the name and available units of each product. Create the file below. Type every line in order, including braces. Save it before continuing.',
      target: api + '/' + folder + '/CatalogDb.cs',
      lines: [
        ['using Microsoft.EntityFrameworkCore;', 'Bring EF Core types into scope so we can refer to DbContext and DbSet by short names.'],
        [`namespace ${ns};`, 'A file-scoped namespace gives all types below it the same catalog boundary. Folders alone do not create namespaces.'],
        ['public sealed class Product', 'One instance represents one row. Public makes it accessible to the endpoint. Sealed rules out subclassing here.'],
        ['{', 'Start the product definition. The next three properties become columns by convention.'],
        ['    public int Id { get; set; }', 'EF recognizes Id as the primary key. SQLite will generate a value when we insert a new product.'],
        ['    public required string Name { get; set; }', 'Require C# callers to initialize the non-null product name. This alone would not reject a blank string from a future input form.'],
        ['    public int Stock { get; set; }', 'Count whole units. Zero is meaningful and should remain visible. A future write API will need to reject negative stock.'],
        ['}', 'Close the entity so the context below is a separate type.'],
        ['public sealed class CatalogDb(DbContextOptions<CatalogDb> options) : DbContext(options)', 'Accept provider settings through a primary constructor and pass them to EF. The host chooses the database location.'],
        ['{', 'Open the context. Each request will get its own context instance.'],
        ['    public DbSet<Product> Products => Set<Product>();', 'Expose a queryable set mapped to Products. Calling this property does not load all rows.'],
        ['}', 'Close the context. Save the file and build from the repository root.']
      ],
      check: `Run dotnet build ${api}. Expect zero errors. No database file is needed yet.`,
      fix: 'If DbContext is unknown, confirm the provider was installed in the project containing this file. Check the namespace and braces.'
    },
    {
      title: minimal ? 'Map a read endpoint' : 'Create the catalog controller',
      goal: 'Expose GET /api/products. Return a predictable array sorted by ID and limit the JSON contract to the three fields the operator needs. Create this file alongside CatalogDb.cs.',
      target: api + '/' + folder + (minimal ? '/CatalogEndpoints.cs' : '/ProductsController.cs'),
      lines: [
        ['using Microsoft.EntityFrameworkCore;', 'Import the async database query extensions. They let the request yield while waiting on providers that support async I/O.'],
        ...(!minimal ? [['using Microsoft.AspNetCore.Mvc;', 'Import the controller base class and routing attributes.'] as Line] : []),
        [`namespace ${ns};`, 'Use the same namespace as CatalogDb so the endpoint can refer to it directly.'],
        ...endpoint(minimal)
      ],
      check: `Save and run dotnet build ${api}. The endpoint compiles but the host still needs to register it.`,
      fix: 'Check capitalization, the parentheses around the query and the final semicolon. An extension method must live in a static class.'
    },
    {
      title: 'Connect the host and seed data',
      goal: 'Replace the entire generated Program.cs. Configure services before building the host, then create a disposable scope for startup work. This single-process exercise uses EnsureCreated with a fresh local database. Use migrations for evolving production schemas.',
      target: api + '/Program.cs',
      lines: [
        ['using Microsoft.EntityFrameworkCore;', 'Import UseSqlite and the asynchronous query helpers.'],
        [`using ${ns};`, 'Make our catalog types available to the composition root, where we connect the application pieces.'],
        ['var builder = WebApplication.CreateBuilder(args);', 'Load hosting defaults, configuration and command-line arguments. The run command will supply a local URL.'],
        ['builder.Services.AddDbContext<CatalogDb>(options =>', 'Register the context as scoped. The container creates one per request and disposes it after the request ends.'],
        [`    options.UseSqlite("Data Source=${db}"));`, 'Select SQLite and a file relative to the running project. No database server or password is required.'],
        ...(!minimal ? [['builder.Services.AddControllers();', 'Register controller discovery, model binding and response serialization before the container is built.'] as Line] : []),
        ['var app = builder.Build();', 'Finish service registration and create the request pipeline.'],
        ['using (var scope = app.Services.CreateScope())', 'Startup has no HTTP request scope. Create one explicitly and release its context at the closing brace.'],
        ['{', 'Keep startup database work inside this lifetime.'],
        ['    var db = scope.ServiceProvider.GetRequiredService<CatalogDb>();', 'Ask the container for a configured context. Missing registration fails immediately.'],
        ['    await db.Database.EnsureCreatedAsync();', 'Create the file and tables on first run. This helper cannot upgrade an existing schema.'],
        ['    if (!await db.Products.AnyAsync())', 'Seed only an empty table so a normal restart does not duplicate the sample rows. This check assumes one startup process.'],
        ['    {', 'Only execute the inserts and save when the table is empty.'],
        ['        db.Products.AddRange(', 'Stage two inserts in the change tracker. No SQL insert has run yet.'],
        ['            new Product { Name = "Keyboard", Stock = 12 },', 'Provide a positive inventory example. Omit Id so the database assigns the key.'],
        ['            new Product { Name = "Mouse", Stock = 0 });', 'Add an out-of-stock example. Close AddRange after the final argument.'],
        ['        await db.SaveChangesAsync();', 'Persist both tracked changes. Without this call the examples disappear when the scope ends.'],
        ['    }', 'End conditional seeding. Existing data survives the next launch.'],
        ['}', 'Dispose the startup scope before accepting requests.'],
        minimal ? ['app.MapCatalog();', 'Call our extension method to attach the catalog route to this host.'] : ['app.MapControllers();', 'Expose the routes declared on the controller. Registration alone does not map a URL.'],
        ['app.Run();', 'Start listening and keep the process alive until you stop it with Ctrl+C.']
      ],
      check: `Save, then run dotnet build ${api}. Expect zero errors.`,
      fix: 'If the compiler reports duplicate top-level statements, make sure you replaced the template including its Hello World endpoint.'
    },
    {
      title: 'Run the API and test its contract',
      goal: 'Start the API with the first command in A. Wait for Now listening on port 5088. Open a second PowerShell terminal B in the repository root. Create the remaining lines in a new file called check.ps1 at the root, omitting the launch command.',
      target: 'Terminal A (first line) → check.ps1 (remaining lines)',
      lines: [
        [`dotnet run --project ${api} --no-launch-profile --urls http://127.0.0.1:5088`, 'Bypass random template ports and bind only to this machine. Keep A running while testing in B. This HTTP setup is for local development.'],
        ["$rows = Invoke-RestMethod 'http://127.0.0.1:5088/api/products' -ErrorAction Stop", 'Start check.ps1 here. PowerShell decodes the JSON array. A failed HTTP call should stop the test.'],
        ["if ($rows.Count -ne 2) { throw 'Expected two seeded rows' }", 'Fail loudly if startup inserted duplicates or failed to seed this fresh database.'],
        ["if ($rows[0].name -cne 'Keyboard' -or $rows[0].stock -ne 12) { throw 'First product changed' }", 'Index zero is the first row. Assert its exact name and quantity to catch sorting or projection errors.'],
        ["if ($rows[1].name -cne 'Mouse' -or $null -eq $rows[1].stock -or $rows[1].stock -ne 0) { throw 'Missing zero stock' }", 'Ensure the API preserves a real zero instead of dropping empty inventory.'],
        ["Write-Output 'PASS: catalog contract'", 'Print success only after all assertions pass. Save this repeatable test alongside the code.']
      ],
      check: 'Run ./check.ps1 in B. Expect PASS: catalog contract. Restart A with Ctrl+C and the same launch command, then repeat the test in B to check for duplicate seeds.',
      fix: 'If scripts are restricted, run the individual test lines in B. For a 404 check the mapped route. If the port is occupied, choose a free one and update the check and proxy together.'
    },
    {
      title: 'Create a separate Angular app',
      goal: 'Keep A running. Use terminal B from the root. Let Angular generate its workspace configuration and dependencies. We will replace its entry point with our own component.',
      target: 'PowerShell · terminal B',
      lines: [
        ['npx.cmd --yes @angular/cli@21 new storefront --directory frontend --standalone --routing=false --style=css --skip-git --skip-tests --ssr=false --defaults --package-manager=npm', 'Run the Angular 21 generator locally. Use one standalone browser app with plain CSS. Skip a second Git repository and generated template tests. Wait for npm installation to finish.'],
        ['cd frontend', 'Work next to angular.json and package.json. All npm commands below run here.'],
        ['npm.cmd run build', 'Compile the template once to verify Node and the generated dependencies before editing.']
      ],
      check: 'Application bundle generation complete. Find frontend/src/main.ts and frontend/src/index.html.',
      fix: 'Check that Node is version 24 and npm can reach its registry. If installation failed after generation, run npm.cmd install in frontend and rebuild.'
    },
    {
      title: 'Route browser requests locally',
      goal: 'Create a proxy file next to angular.json. The browser can use a relative URL while the development server forwards API requests to the other process. Production needs its own routing configuration.',
      target: 'frontend/proxy.conf.json',
      lines: [
        ['{', 'Start a JSON object. JSON requires double quotes and disallows trailing commas.'],
        ['  "/api/**": {', 'Match nested API paths including /api/products while leaving Angular assets alone.'],
        ['    "target": "http://127.0.0.1:5088"', 'Send matched paths to the loopback address used in terminal A. The original path is retained.'],
        ['  }', 'End the settings for this pattern.'],
        ['}', 'Close the file and save. Restart the Angular dev server whenever this file changes.']
      ],
      check: 'In B run Get-Content ./proxy.conf.json -Raw | ConvertFrom-Json. Expect an /api/** entry.',
      fix: 'Check the file is inside frontend and the name ends with .json, without a hidden .txt suffix.'
    },
    {
      title: 'Render live inventory',
      goal: 'Replace all of frontend/src/main.ts. This small screen uses a signal for products and another for load status. Leave the generated app files unused. The new entry point boots our component directly.',
      target: 'frontend/src/main.ts',
      lines: [
        ["import { Component, inject, signal } from '@angular/core';", 'Import component metadata, dependency injection and reactive state. Signals notify the view when data arrives.'],
        ["import { bootstrapApplication } from '@angular/platform-browser';", 'Import the browser startup function for a standalone component.'],
        ["import { HttpClient, provideHttpClient } from '@angular/common/http';", 'Import both the request client and its provider. Without the provider Angular cannot construct the client.'],
        ['interface Product {', 'Describe the JSON shape for TypeScript. This helps catch misspellings at build time and does not validate network data at runtime.'],
        ['  id: number;', 'Use the stable API key to track rows across renders.'],
        ['  name: string;', 'ASP.NET Core uses camel case for web JSON by default, so Name becomes name.'],
        ['  stock: number;', 'Use a number so a strict comparison with zero works.'],
        ['}', 'End the client contract. It contains only fields returned by the endpoint.'],
        ['@Component({', 'Attach Angular metadata to the class below. Angular 21 components are standalone by default.'],
        ["  selector: 'app-root',", 'Mount in the app-root element already present in src/index.html.'],
        ['  template: `', 'Open a multiline template using a backtick, not a single quote.'],
        ['    <main>', 'Define the primary content landmark for assistive technology.'],
        ['      <h1>Warehouse inventory</h1>', 'Name the screen so the operator knows which data they are viewing.'],
        ['      <p role="status">{{ status() }}</p>', 'Read the signal by calling it. A status region lets screen readers announce changes without moving focus.'],
        ['      <ul>', 'Group the results into a semantic list.'],
        ['        @for (p of products(); track p.id) {', 'Render each product once. Tracking its ID lets Angular reuse existing elements.'],
        ['          <li>{{ p.name }} — {{ p.stock === 0 ? "Out of stock" : p.stock + " available" }}</li>', 'Interpolate text safely. Give zero a clear business meaning and otherwise display the quantity.'],
        ['        }', 'End the repeated block. The list itself stays on the page.'],
        ['      </ul>', 'Close the product list.'],
        ['    </main>', 'Close the main landmark.'],
        ['  `', 'End the template string with the matching backtick.'],
        ['})', 'Finish the decorator immediately before the component class.'],
        ['class Inventory {', 'Declare the root component. Each instance owns its own signals.'],
        ['  products = signal<Product[]>([]);', 'Start with an empty typed array so the loop is safe before the response arrives.'],
        ["  status = signal('Loading inventory…');", 'Show immediate feedback while the network request is in flight.'],
        ['  constructor() {', 'Initialization runs once per component creation and provides an injection context.'],
        ["    inject(HttpClient).get<Product[]>('/api/products').subscribe({", 'Resolve the client and subscribe to start one GET request. The development proxy forwards this path. HTTP completes after a response.'],
        ['      next: rows => {', 'Handle the decoded response array on success.'],
        ['        this.products.set(rows);', 'Replace the signal value so the loop displays the server data.'],
        ["        this.status.set(rows.length + ' products');", 'Report a count so an empty response is distinguishable from a pending request.'],
        ['      },', 'End the success callback. A comma separates it from the error handler.'],
        ["      error: () => this.status.set('Inventory unavailable. Please retry.')", 'Surface a network or HTTP failure without exposing server details. Reload to retry this first version.'],
        ['    });', 'Close the observer object and subscription call.'],
        ['  }', 'End the constructor.'],
        ['}', 'End the component. It will be created by the bootstrap call below.'],
        ['bootstrapApplication(Inventory, {', 'Use our inventory screen as the application root.'],
        ['  providers: [provideHttpClient()]', 'Make HttpClient available to the entire application through Angular injection.'],
        ['}).catch(console.error);', 'Finish startup and report bootstrap failures to the browser console. Save the file.']
      ],
      check: 'Run npm.cmd run build in B. Expect a successful bundle with no template type errors.',
      fix: 'If TypeScript reports an unterminated string, check both backticks. If a property is unknown, compare the interface spelling with the template.'
    },
    {
      title: 'Verify the handoff and commit',
      goal: 'Demonstrate the feature to the warehouse operator, exercise a failure and capture a reviewable change. Start in B inside frontend. Keep A running initially.',
      target: 'PowerShell · terminal B',
      lines: [
        ['npm.cmd start -- --proxy-config proxy.conf.json --port 4200', 'Open http://localhost:4200. Expect 2 products, Keyboard — 12 available and Mouse — Out of stock. In browser developer tools inspect Network → products for a 200 response and the two JSON rows.'],
        ['# Stop A with Ctrl+C and reload the browser.', 'Expect Inventory unavailable. Restart A using the API launch command from the contract ticket. Reload to recover. Stop B with Ctrl+C when both paths work. This comment is a manual action.'],
        ['cd ..', 'Return B to the repository root while the API runs in A.'],
        ['./check.ps1', 'Run the contract test again before staging your changes.'],
        ['git add .', 'Stage the new project files from this fresh repository, including the npm lockfile.'],
        ['git diff --cached --stat', 'Review staged paths. Stop if you see credentials, database files, bin, obj or node_modules. Unstage accidental files with git rm --cached -- path and correct .gitignore.'],
        ['git commit -m "feat(catalog): show live stock in Angular"', 'Record the working slice. The message names the business capability and its scope.'],
        ['git status --short', 'Expect no output for a clean tree. Stop A with Ctrl+C. To resume locally start A and B again using their respective launch commands.']
      ],
      check: 'Run git log -1 --oneline. Confirm the commit and explain why the API returns zero while the screen says Out of stock.',
      fix: 'A proxy error usually means the API stopped or the target port differs. For a Git identity error configure user.name and user.email locally using git config, then repeat the commit.'
    }
  ];
}

function endpoint(minimal: boolean): Line[] {
  const start: Line[] = minimal ? [
    ['public static class CatalogEndpoints', 'Group the route in a static extension class so Program.cs only needs a single registration call.'],
    ['{', 'Open the endpoint container.'],
    ['    public static void MapCatalog(this WebApplication app)', 'The this modifier lets us call app.MapCatalog(). The method adds routes to the existing application.'],
    ['    {', 'Open the registration method.'],
    ['        app.MapGet("/api/products", async (CatalogDb db, CancellationToken ct) =>', 'Register a GET handler. ASP.NET supplies a scoped context and a token that signals a disconnected client.'],
    ['            await db.Products', 'Begin the query. Await applies to the final asynchronous list operation below.']
  ] : [
    ['[ApiController]', 'Enable API controller conventions including automatic validation responses.'],
    ['[Route("api/products")]', 'Define a stable path independent of the controller class name.'],
    ['public sealed class ProductsController(CatalogDb db) : ControllerBase', 'Inject a request-scoped context. ControllerBase supports HTTP results without view rendering.'],
    ['{', 'Open the controller body.'],
    ['    [HttpGet]', 'Select this action for GET requests to the controller route.'],
    ['    public async Task<IActionResult> List(CancellationToken ct)', 'Return an asynchronous HTTP result. The request supplies cancellation when the client disconnects.'],
    ['    {', 'Open the action method.'],
    ['        return Ok(await db.Products', 'Build an HTTP 200 response around the query result. Await applies to the list operation below.']
  ];
  return [...start,
    ['            .OrderBy(p => p.Id)', 'Make order deterministic. SQL tables have no guaranteed natural ordering.'],
    ['            .Select(p => new { p.Id, p.Name, p.Stock })', 'Project only the public columns. The anonymous result contains no tracked entity or unrelated future columns.'],
    ['            .ToListAsync(ct));', 'Execute the query with cancellation and materialize the small catalog. Close the outer call as well. A large catalog would need pagination.'],
    ['    }', 'Close the method.'],
    ['}', 'Close the class and save the endpoint file.']
  ];
}

