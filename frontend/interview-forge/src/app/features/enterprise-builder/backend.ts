import type { Line, Stack, Ticket } from './roadmap';

export type Provider = 'sqlite' | 'postgres' | 'sqlserver';
export const databases = {
  sqlite: { name: 'SQLite', description: 'A new local file. No server setup. Best for learning the migration workflow.' },
  postgres: { name: 'PostgreSQL', description: 'Use a local PostgreSQL 17 server. Learn connection configuration and identity sequences.' },
  sqlserver: { name: 'SQL Server', description: 'Use SQL Server Express LocalDB on Windows with integrated authentication and identity columns.' }
};

export function backend(stack: Stack, provider: Provider): Ticket[] {
  const service = stack.architecture === 'services';
  const minimal = stack.apiStyle === 'minimal';
  const api = service ? 'services/Catalog' : 'backend/OrderFlow';
  const folder = api + (service ? '/Products' : '/Modules/Catalog');
  const ns = service ? 'Catalog.Products' : 'OrderFlow.Modules.Catalog';
  const core = service ? 'services/Catalog.Core' : 'backend/Catalog.Core';
  const pg = provider === 'postgres';
  const sql = provider === 'sqlserver';
  const name = databases[provider].name;
  const build = 'Run dotnet build ' + api + ' from the root. Expect zero errors.';
  const connection = pg ? 'Host=localhost;Database=orderflow12;Username=YOUR_ROLE;Password=YOUR_PASSWORD'
    : sql ? 'Server=(localdb)\\MSSQLLocalDB;Database=OrderFlow12;Integrated Security=true;TrustServerCertificate=true'
    : 'Data Source=orderflow12.db';
  const configure: Line = pg
    ? ["$env:ConnectionStrings__Catalog = Read-Host -MaskInput 'Paste local connection string'", 'Enter ' + connection + ' with your local role and password substituted. Quote values containing semicolons. PowerShell masks the input. The environment variable lasts for this terminal session. Never commit credentials.']
    : [`$env:ConnectionStrings__Catalog = '${connection}'`, sql
      ? 'Use your Windows identity with LocalDB. Trust the local development certificate only on this machine. The double underscore maps to ConnectionStrings:Catalog.'
      : 'Give EF a new file inside the host project. The double underscore maps to ConnectionStrings:Catalog. Sprint 1 used EnsureCreated and has no migration history.'];
  const providerSetup: Line[] = pg ? [
    ['psql --version', 'Check the PostgreSQL command-line client is on PATH. Start your local server before proceeding.'],
    ["createdb -h localhost -U YOUR_ROLE orderflow12", 'Replace YOUR_ROLE with your local development role. It needs permission to create a database. Enter the password at the prompt. Stop if this name is already in use.'],
    [`dotnet add ${api} package Npgsql.EntityFrameworkCore.PostgreSQL --version 10.0.0`, 'Npgsql translates EF operations into PostgreSQL commands. Match the EF major version so the provider can load.']
  ] : sql ? [
    ['sqllocaldb info', 'Check the LocalDB tooling is installed. The default instance runs as the current Windows user.'],
    ['sqllocaldb start MSSQLLocalDB', 'Start the local SQL Server instance. If missing, first run sqllocaldb create MSSQLLocalDB.'],
    [`dotnet add ${api} package Microsoft.EntityFrameworkCore.SqlServer --version 10.0.16`, 'Install the SQL Server provider so EF can generate SQL Server migrations and use SqlClient.']
  ] : [
    [`Test-Path ${api}/orderflow12.db`, 'Expect False. If this file exists, choose a fresh filename in the next command. Keep the sprint 1 file for rollback.']
  ];
  const identity: Line[] = pg ? [
    ['        product.Property(p => p.Id).UseIdentityByDefaultColumn().HasIdentityOptions(startValue: 3);', 'Seed IDs 1 and 2 explicitly. PostgreSQL does not advance the sequence for explicit keys, so begin generated keys at 3.']
  ] : sql ? [
    ['        product.Property(p => p.Id).UseIdentityColumn(3, 1);', 'Configure SQL Server to generate keys starting at 3 with increment 1. EF migrations handle the explicit identity inserts for the first two products.']
  ] : [];
  return [
    {
      title: 'Branch from the inventory demo',
      target: 'PowerShell 7 · A · OrderFlow root',
      goal: 'The warehouse now needs to add, correct and retire products. Stop both sprint 1 servers. Keep the Angular client and check.ps1 unchanged. Use the same checkout. All commands start at its root unless stated. This local exercise has unauthenticated writes. Keep it on loopback.',
      lines: [
        ['git status --short', 'Expect no output. Save unrelated work separately before changing the catalog.'],
        ['git switch -c feature/catalog-crud', 'Give this ticket its own branch. The last sprint commit stays available to compare or restore.'],
        [`dotnet build ${api}`, 'Verify the existing host builds before refactoring. A failing baseline makes later errors hard to attribute.'],
        [`dotnet new classlib -f net10.0 -o ${core}`, 'Create a framework-independent inner layer beside the host. The generated empty Class1 is harmless and can be removed in your editor.'],
        [`dotnet add ${api} reference ${core}`, 'Point the outer project inward. The core will know about business rules, never HTTP or EF. This direction is the key Clean Architecture constraint.'],
        ['dotnet new tool-manifest', 'Keep command-line tool versions in the repository. If a local manifest already exists, reuse it without overwriting it.'],
        ['dotnet tool install dotnet-ef --version 10.0.16', 'Install EF tooling locally so another developer can reproduce the migration with dotnet tool restore.'],
        [`dotnet add ${api} package Microsoft.EntityFrameworkCore.Design --version 10.0.16`, 'Enable design-time discovery of the context and generation of migration code. Keep database packages out of the core.']
      ],
      check: 'Run dotnet ef --version and confirm 10.0.16. Run dotnet list ' + core + ' reference. It should have no dependency on the host.',
      fix: 'Run Get-Location and git log -1. Check for the sprint 1 commit and the original backend and frontend folders. Use dotnet tool restore if the manifest exists.'
    },
    {
      title: 'Prepare ' + name,
      target: 'PowerShell · A · root',
      goal: 'Use a fresh development database. This lesson recreates the two original fixtures and leaves the sprint 1 database untouched. It does not copy custom rows. ' +
        (pg ? 'Install PostgreSQL 17 with command-line tools and a local development role first.' : sql ? 'Install SQL Server Express LocalDB on Windows. Confirm OrderFlow12 is unused in SQL Server Object Explorer before continuing.' : 'Reuse the EF SQLite package from sprint 1.'),
      lines: [...providerSetup, configure],
      check: 'Run Test-Path Env:ConnectionStrings__Catalog. Expect True. Keep A open for migrations and startup. Repeat the environment assignment when reopening A.',
      fix: 'If the database name is in use, choose a unique development name everywhere. Never point these lessons at shared data. Check your client tools and restart PowerShell after installing them.'
    },
    {
      title: 'Protect product invariants',
      target: core + '/Product.cs',
      goal: 'Create this file. Move business rules into the entity so every caller gets the same validation. The sprint 1 type remains in its original namespace until the database ticket.',
      lines: [
        ['namespace Catalog.Core;', 'Use a shared namespace for the inner layer. There are no web or database imports.'],
        ['public sealed class InvalidProduct(string message) : Exception(message);', 'Name this specific domain failure so the HTTP adapter can distinguish invalid input from unrelated exceptions. Forward the message to Exception.'],
        ['public sealed class Product', 'Model a product with stable identity and mutable business data. Sealing avoids subclasses that bypass the intended behavior.'],
        ['{', 'Begin the entity. Its methods control changes to the properties below.'],
        ['    public int Id { get; private set; }', 'Expose the database-generated key for reads. A client cannot assign a different identity through a public setter.'],
        ['    public string Name { get; private set; } = string.Empty;', 'Initialize the non-null string for materialization. Only the entity can subsequently set the name.'],
        ['    public int Stock { get; private set; }', 'Keep the integer quantity readable and prevent callers from assigning a negative value directly.'],
        ['    private Product() { }', 'Allow EF to materialize a stored row through a private constructor. Application code uses the public constructor below.'],
        ['    public Product(string name, int stock) => Change(name, stock);', 'Route creation through the same rules as editing. The expression body calls Change immediately.'],
        ['    public void Change(string name, int stock)', 'Accept the complete editable state. Identity is intentionally absent from this operation.'],
        ['    {', 'Start the update. Check all invariants before modifying either field.'],
        ['        if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > 100)', 'Reject missing, blank or oversized names. Short-circuit evaluation protects Trim from null input.'],
        ['            throw new InvalidProduct("Enter a name of 1 to 100 characters.");', 'Stop invalid changes with a message that can be returned to the operator.'],
        ['        if (stock < 0)', 'Zero still represents an out-of-stock product as it did in the sprint 1 screen.'],
        ['            throw new InvalidProduct("Stock cannot be negative.");', 'Reject negative stock before any property assignment so failed edits leave the instance unchanged.'],
        ['        Name = name.Trim();', 'Store the normalized name so leading spaces do not affect display or search.'],
        ['        Stock = stock;', 'Apply the already validated quantity.'],
        ['    }', 'Finish the single mutation method.'],
        ['}', 'Close the entity and save Product.cs.']
      ],
      check: 'Run dotnet build ' + core + '. Expect a successful class library build without EF packages.',
      fix: 'If Product already exists, verify the new file is in Catalog.Core and the sprint 1 file is still in the host.'
    },
    {
      title: 'Define the application boundary',
      target: core + '/CatalogService.cs',
      goal: 'Create the application use cases. A small persistence interface lets the core specify what it needs without depending on the database implementation. Reads return the original three public properties. Writes only accept the two editable fields.',
      lines: [
        ['namespace Catalog.Core;', 'Keep the service next to Product in the core assembly.'],
        ['public sealed record EditProduct(string Name, int Stock);', 'Define an immutable input shape for POST and PUT. There is no client-controlled Id. PUT replaces both values.'],
        ['public interface IProducts', 'Declare the port that infrastructure will implement. It exposes operations rather than an EF query object.'],
        ['{', 'Start the persistence contract shared by the application and its adapter.'],
        ['    Task<List<Product>> List(CancellationToken ct);', 'Return an ordered snapshot for the small warehouse screen. Propagate request cancellation to the database.'],
        ['    Task<Product?> Find(int id, CancellationToken ct);', 'Represent a missing row as null. The adapter will track a found row so edits can be saved.'],
        ['    void Add(Product product);', 'Stage a new entity. Staging changes in memory requires no asynchronous call.'],
        ['    void Remove(Product product);', 'Stage a delete for an entity that was already loaded.'],
        ['    Task<int> Save(CancellationToken ct);', 'Commit the staged work once per command. The result counts saved state entries.'],
        ['}', 'Close the interface. No concrete storage choice has leaked into the core.'],
        ['public sealed class CatalogService(IProducts store)', 'Inject the persistence contract through the primary constructor. The host chooses its implementation.'],
        ['{', 'Open the use cases invoked by both HTTP styles.'],
        ['    public Task<List<Product>> List(CancellationToken ct) => store.List(ct);', 'Forward the list task directly because this use case has no work after it completes.'],
        ['    public Task<Product?> Find(int id, CancellationToken ct) => store.Find(id, ct);', 'Expose one product by ID without introducing HTTP status codes into the core.'],
        ['    public async Task<Product> Create(EditProduct input, CancellationToken ct)', 'Return the persisted entity so the HTTP layer can build its location from the generated key.'],
        ['    {', 'Begin a single create operation.'],
        ['        var item = new Product(input.Name, input.Stock);', 'Run domain validation before the store sees a new product.'],
        ['        store.Add(item);', 'Track the valid instance for insertion. Its key has not yet been committed.'],
        ['        await store.Save(ct);', 'Wait for the insert and generated key before reporting success.'],
        ['        return item;', 'Return the same instance, now carrying its permanent ID.'],
        ['    }', 'Close the creation method after returning the saved entity.'],
        ['    public async Task<bool> Update(int id, EditProduct input, CancellationToken ct)', 'Use the route key for identity. A false result means there was no matching product.'],
        ['    {', 'Open the edit workflow.'],
        ['        var item = await store.Find(id, ct);', 'Fetch a tracked entity so changing its properties is enough to stage an update.'],
        ['        if (item is null) return false;', 'Avoid accidentally creating a new row for a missing ID.'],
        ['        item.Change(input.Name, input.Stock);', 'Apply exactly the same domain rules as creation.'],
        ['        await store.Save(ct);', 'Persist the modified fields. An identical PUT may change no rows and is still successful.'],
        ['        return true;', 'Tell the adapter that the target existed and saving completed.'],
        ['    }', 'End the replacement operation.'],
        ['    public async Task<bool> Delete(int id, CancellationToken ct)', 'Delete by key, reporting absence separately from a successful removal.'],
        ['    {', 'Begin the delete workflow.'],
        ['        var item = await store.Find(id, ct);', 'Load the specific target. Real order histories may require archival instead of hard deletion.'],
        ['        if (item is null) return false;', 'Signal a missing target without issuing a delete command.'],
        ['        store.Remove(item);', 'Mark only the found product for deletion.'],
        ['        await store.Save(ct);', 'Wait for the database to confirm the deletion.'],
        ['        return true;', 'Signal success only after persistence completes.'],
        ['    }', 'Close the delete method.'],
        ['}', 'End the application service. Save the new file.']
      ],
      check: 'Run dotnet build ' + core + '. Explain which layer owns the rule that zero is allowed.',
      fix: 'Check the namespace matches Product.cs. EditProduct is a record with a terminating semicolon. Keep IProducts and CatalogService as separate declarations.'
    },
    {
      title: 'Map the relational schema',
      target: folder + '/CatalogDb.cs',
      goal: 'Replace all of CatalogDb.cs, including the original Product class. The context is the database adapter. Define a bounded name, a database stock constraint, an index and deterministic sample rows. The host will compile again after we replace Program.cs.',
      lines: [
        ['using global::Catalog.Core;', 'Import the new entity and persistence port from the referenced library. The global prefix starts at the root namespace.'],
        ['using Microsoft.EntityFrameworkCore;', 'Bring provider mapping, query and context APIs into scope.'],
        [`namespace ${ns};`, 'Keep the adapter in the original host boundary.'],
        ['public sealed class CatalogDb(DbContextOptions<CatalogDb> options) : DbContext(options), IProducts', 'Pass host settings into EF and promise to implement the application port. One scoped instance will track a request.'],
        ['{', 'Begin the context definition.'],
        ['    public DbSet<Product> Products => Set<Product>();', 'Map the core entity to the Products table and keep the existing query entry point.'],
        ['    protected override void OnModelCreating(ModelBuilder model)', 'Customize the EF model that drives migrations. This method describes schema rather than executing SQL.'],
        ['    {', 'Group catalog mapping rules.'],
        ['        var product = model.Entity<Product>();', 'Get the fluent builder once. EF recognizes Id as the primary key by convention.'],
        ...identity,
        ['        product.Property(p => p.Name).HasMaxLength(100).IsRequired();', 'Mark the name non-null and describe its size. SQLite does not enforce that length, so domain validation remains important.'],
        ['        product.HasIndex(p => p.Name);', 'Create a non-unique index for future exact-name searches. It costs space and write work and does not speed up ordering by ID.'],
        [pg ? '        product.ToTable(t => t.HasCheckConstraint("CK_Product_Stock", "\\"Stock\\" >= 0"));' : '        product.ToTable(t => t.HasCheckConstraint("CK_Product_Stock", "Stock >= 0"));', 'Protect the stock invariant even when another tool writes directly. The SQL expression uses the provider column spelling.' + (pg ? ' Escape the double quotes to preserve PostgreSQL identifier case.' : '')],
        ['        product.HasData(', 'Include stable fixtures in the migration. Deleting a product later will not trigger automatic reseeding on restart.'],
        ['            new { Id = 1, Name = "Keyboard", Stock = 12 },', 'Specify the first sprint 1 row with an explicit key. Anonymous objects sidestep private setters for model data.'],
        ['            new { Id = 2, Name = "Mouse", Stock = 0 });', 'Preserve the zero-stock fixture and close the seed call.'],
        ['    }', 'End schema configuration. The remaining methods implement runtime persistence.'],
        ['    public Task<List<Product>> List(CancellationToken ct) =>', 'Declare the read-only list operation promised by IProducts.'],
        ['        Products.AsNoTracking().OrderBy(p => p.Id).ToListAsync(ct);', 'Skip change tracking on the list, sort by key to preserve check.ps1 expectations and execute the query.'],
        ['    public Task<Product?> Find(int id, CancellationToken ct) =>', 'Define the single-row lookup used for detail, update and delete.'],
        ['        Products.SingleOrDefaultAsync(p => p.Id == id, ct);', 'Filter by primary key and keep tracking enabled. Return null for a missing key.'],
        ['    public void Add(Product product) => Products.Add(product);', 'Use the typed set to mark a new entity Added. EF will issue INSERT at save time.'],
        ['    public void Remove(Product product) => Products.Remove(product);', 'Mark a tracked row Deleted. Its SQL DELETE is deferred until Save.'],
        ['    public Task<int> Save(CancellationToken ct) => SaveChangesAsync(ct);', 'Delegate the unit of work to EF. Each command in this sprint uses one save boundary.'],
        ['}', 'Close the adapter and save the replacement.']
      ],
      check: 'Search the host for class Product. The entity definition should now exist only in Catalog.Core. Program.cs still refers to the old seeding code until the wiring ticket.',
      fix: 'Use a project reference from the host to Catalog.Core. Check that you replaced the entire original file and kept the Products property.'
    },
    endpoints(minimal, folder, ns),
    {
      title: 'Wire the host to ' + name,
      target: api + '/Program.cs',
      goal: 'Replace Program.cs. Remove EnsureCreated and the entire sprint 1 seed block. EF migrations will own both schema and fixtures. Register concrete infrastructure here, keeping the application service unaware of provider selection.',
      lines: [
        ['using global::Catalog.Core;', 'Bring IProducts, CatalogService and the domain exception into the composition root.'],
        ['using Microsoft.EntityFrameworkCore;', 'Enable the selected provider extension on the options builder.'],
        [`using ${ns};`, 'Locate CatalogDb and the HTTP adapter in the existing host.'],
        ['var builder = WebApplication.CreateBuilder(args);', 'Load configuration including the terminal environment and create the service collection.'],
        ['var connection = builder.Configuration.GetConnectionString("Catalog")', 'Read ConnectionStrings:Catalog without embedding credentials in source.'],
        ['    ?? throw new InvalidOperationException("Set ConnectionStrings__Catalog in terminal A.");', 'Fail immediately on missing configuration instead of connecting to an unintended database.'],
        [`builder.Services.AddDbContext<CatalogDb>(o => o.Use${pg ? 'Npgsql' : sql ? 'SqlServer' : 'Sqlite'}(connection));`, 'Configure ' + name + ' for this context. The provider determines SQL dialect and migration annotations.'],
        ['builder.Services.AddScoped<IProducts>(sp => sp.GetRequiredService<CatalogDb>());', 'Resolve the same scoped context through the port so lookups and saves share a change tracker.'],
        ['builder.Services.AddScoped<CatalogService>();', 'Build one application service per request and let dependency injection supply IProducts.'],
        ...(!minimal ? [['builder.Services.AddControllers();', 'Register MVC controller activation and input binding before building the application.'] as Line] : []),
        ['var app = builder.Build();', 'Finalize dependency registration and create the HTTP pipeline.'],
        ['app.Use(async (context, next) =>', 'Wrap downstream handlers to translate only known domain input failures into client responses.'],
        ['{', 'Open the middleware delegate.'],
        ['    try { await next(context); }', 'Run the selected endpoint. Normal responses pass through unchanged.'],
        ['    catch (InvalidProduct error)', 'Catch the specific validation exception. Database failures should not be misreported as bad user input.'],
        ['    {', 'Start the controlled error response before any endpoint response has been written.'],
        ['        await Results.BadRequest(new { error = error.Message }).ExecuteAsync(context);', 'Write HTTP 400 and the domain message as JSON. Avoid exposing stack traces or connection details.'],
        ['    }', 'Finish handling invalid product data.'],
        ['});', 'End the middleware registration.'],
        minimal ? ['app.MapCatalog();', 'Map all five catalog routes defined in the extension method.'] : ['app.MapControllers();', 'Discover the five attributed controller actions.'],
        ['app.Run();', 'Start the host. Apply the migration before actually launching it.']
      ],
      check: build,
      fix: 'If the provider method is missing, inspect dotnet list ' + api + ' package. Check the using directives and restore the selected package.'
    },
    {
      title: 'Generate and apply the schema',
      target: 'PowerShell · A · root',
      goal: 'Generate a provider-specific migration. EF writes the repetitive schema code. Read the generated files before applying anything. Use the fresh local database only. Keep both the snapshot and the migration under version control.',
      lines: [
        [`dotnet ef migrations add InitialCatalog --project ${api}`, 'Compare the current model with the empty migration history. EF writes Up to create objects, Down to reverse them and a snapshot for future comparisons.'],
        [`dotnet ef migrations script --project ${api}`, 'Preview the SQL. Find CREATE TABLE for Products, its primary key, CK_Product_Stock, two inserts, the name index and the history record. Stop on unexpected drops.'],
        [`dotnet ef database update --project ${api}`, 'Apply pending changes to the configured database. EF records InitialCatalog in __EFMigrationsHistory so it runs once.'],
        [`dotnet ef migrations list --project ${api}`, 'Confirm InitialCatalog appears without a pending marker. A second update should have no work.'],
        [`dotnet run --project ${api} --no-launch-profile --urls http://127.0.0.1:5088`, 'Keep the API running on the sprint 1 loopback port. The existing Angular proxy still targets this address.']
      ],
      check: 'Open terminal B at the root. Run ./check.ps1 and expect PASS: catalog contract. Keep A running for the CRUD test.',
      fix: 'For a missing connection repeat the environment assignment from Prepare ' + name + ' in A. If Products already exists, stop and verify the database name and migration history before making changes.'
    },
    smoke,
    {
      title: 'Review and commit the backend',
      target: 'PowerShell · B · root',
      goal: 'Verify that the sprint 1 frontend still works after replacing persistence. Keep A running. Use the same terminal B for the frontend and Git review.',
      lines: [
        ['cd frontend', 'Enter the existing Angular workspace. Its GET path and the three response properties have stayed compatible.'],
        ['npm.cmd start -- --proxy-config proxy.conf.json --port 4200', 'Open http://localhost:4200. Confirm both original products, then stop B with Ctrl+C. On macOS or Linux use npm without .cmd.'],
        ['cd ..', 'Return to the repository root for the final regression check.'],
        ['./check.ps1', 'Assert that the temporary product is gone and the original two rows still match. Stop A with Ctrl+C after this passes.'],
        [`git add $(if (Test-Path ./dotnet-tools.json) { 'dotnet-tools.json' } else { '.config/dotnet-tools.json' }) ${core} ${api} check-crud.ps1`, 'PowerShell checks which manifest location your SDK used. Stage that file, the core, host, generated migrations and repeatable tests.'],
        ['git diff --cached', 'Review every staged change. Confirm no passwords, environment dumps, local database files or build output. Press q to exit the pager.'],
        ['git commit -m "feat(catalog): persist validated product commands with EF migrations"', 'Capture the working backend as the starting point for a later authentication sprint.']
      ],
      check: 'Run git status --short and git log -1 --oneline. Expect a clean working tree and the new commit. Explain what would break if the core referenced CatalogDb directly.',
      fix: 'If the inventory page fails, recheck the A environment variable and URL. If Git skipped the manifest, locate it with dotnet tool list --local and stage the actual path.'
    }
  ];
}

// Keep both HTTP styles on the same application contract.
function endpoints(minimal: boolean, folder: string, ns: string): Ticket {
  const lines: Line[] = [['using global::Catalog.Core;', 'Import the service and write model. The HTTP layer now depends on the core contract instead of EF.']];
  if (!minimal) lines.push(['using Microsoft.AspNetCore.Mvc;', 'Import the routing attributes and controller base type.']);
  lines.push([`namespace ${ns};`, 'Keep the original namespace so the host can find the replacement.']);
  if (minimal) lines.push(
    ['public static class CatalogEndpoints', 'Keep the original extension container so the host registration stays stable.'],
    ['{', 'Open the container for the mapping method.'],
    ['    public static void MapCatalog(this WebApplication app)', 'Expose route registration through app.MapCatalog().'],
    ['    {', 'Begin mapping endpoints on the host.']
  );
  else lines.push(
    ['[ApiController]', 'Enable automatic request binding and validation for controller actions.'],
    ['[Route("api/products")]', 'Keep the path used by the sprint 1 Angular client.'],
    ['public sealed class ProductsController(CatalogService catalog) : ControllerBase', 'Inject the use cases instead of a database context. Each action returns an executable HTTP result.'],
    ['{', 'Open the controller. Each method below maps to one HTTP operation.']
  );
  const route = (verb:string, method:string, key:boolean, body:boolean, reason:string, result:Line) => {
    const path = key ? '/{id:int}' : '';
    const args = [...(key ? ['int id'] : []), ...(body ? ['EditProduct input'] : []),
      ...(minimal ? ['CatalogService catalog'] : []), 'CancellationToken ct'].join(', ');
    const binding = (key ? 'The integer route value selects the row. ' : '') +
      (body ? 'Bind the JSON body to EditProduct. ' : '') + 'Pass the request cancellation token to the service.';
    if (minimal) lines.push(
      [`        app.Map${verb}("/api/products${path}", async (${args}) =>`, reason + ' Resolve CatalogService from the request scope. ' + binding],
      ['            ' + result[0] + ');', result[1] + ' Close the route registration.']
    );
    else lines.push(
      [`    [Http${verb}${key ? '("{id:int}")' : ''}]`, reason],
      [`    public async Task<IResult> ${method}(${args}) =>`, binding + ' Return an asynchronous HTTP result.'],
      ['        ' + result[0] + ';', result[1]]
    );
  };
  route('Get','List',false,false,'Preserve GET /api/products for the inventory list.',
    ['Results.Ok(await catalog.List(ct))', 'Return 200 with the ordered JSON array. The entity currently exposes only the three original properties.']);
  route('Get','Detail',true,false,'Add a detail URL so a newly created item can be fetched directly.',
    ['await catalog.Find(id, ct) is Product item ? Results.Ok(item) : Results.NotFound()', 'Pattern matching binds the found product. Return 200 for a match or 404 for a missing ID.']);
  route('Post','Create',false,true,'POST creates a new member of the collection.',
    ['CreatedProduct(await catalog.Create(input, ct))', 'Wait for the generated key before constructing the response via our helper below.']);
  route('Put','Replace',true,true,'PUT replaces both editable values of a single existing product.',
    ['await catalog.Update(id, input, ct) ? Results.NoContent() : Results.NotFound()', 'Send 204 without a body after saving, or 404 if no row matched.']);
  route('Delete','Delete',true,false,'DELETE removes the one product named in the URL.',
    ['await catalog.Delete(id, ct) ? Results.NoContent() : Results.NotFound()', 'Return 204 for a successful delete. Repeating it yields 404 because the target is gone.']);
  if (minimal) lines.push(['    }', 'End the mapping method. Keep the response helper at class scope.']);
  lines.push(
    ['    private static IResult CreatedProduct(Product item) =>', 'Keep response formatting separate from the create use case so it can stay HTTP-independent.'],
    ['        Results.Created($"/api/products/{item.Id}", item);', 'Return 201, the new product and a Location header pointing to its detail endpoint.'],
    ['}', 'Close the HTTP adapter. Save this replacement before rewiring the host.']
  );
  return {title:'Expose the CRUD routes', target:folder + (minimal ? '/CatalogEndpoints.cs' : '/ProductsController.cs'),
    goal:'Replace the entire sprint 1 endpoint file. The warehouse needs a list, detail, create, replace and delete operation. Keep the original route for the list.',
    lines, check:'Count five HTTP routes. Check that this file has no DbContext or EF imports. The next ticket restores the full host build.',
    fix:'Check the integer route constraint and ensure the response helper is inside the class but outside every handler.'};
}

const smoke: Ticket = {
  title:'Test the product lifecycle',
  target:'check-crud.ps1 · new file at repository root',
  goal:'Use PowerShell 7 in B. Create this repeatable integration test. It creates one disposable product and only deletes the ID returned by that POST. Keep A on the new local database.',
  lines:[
    ["$ErrorActionPreference = 'Stop'", 'Stop the script on unexpected PowerShell errors so a failed assertion cannot look like success.'],
    ["$url = 'http://127.0.0.1:5088/api/products'", 'Use the same loopback collection address as the original test.'],
    ['function Send($method, $uri, $data) {', 'Create a local helper for JSON writes and responses including expected HTTP errors.'],
    ['    $json = $data | ConvertTo-Json -Compress', 'Encode each PowerShell hashtable as a compact JSON request body.'],
    ['    Invoke-WebRequest $uri -Method $method -Body $json -ContentType application/json -SkipHttpErrorCheck', 'Return the entire response so we can assert status codes even for intentional failures. Transport errors still stop the script.'],
    ['}', 'Close the helper. No network call occurs until we invoke it.'],
    ["$bad = Send POST $url @{ name = 'Test'; stock = -1 }", 'Try to violate the stock rule before creating any valid row.'],
    ["if ($bad.StatusCode -ne 400) { throw 'Expected 400 for negative stock' }", 'Require a controlled validation error. A database exception or a successful insert would fail this test.'],
    ["$new = Send POST $url @{ name = ' Test '; stock = 4 }", 'Submit a valid product with extra whitespace to exercise normalization.'],
    ["if ($new.StatusCode -ne 201) { throw 'Create failed' }", 'Expect Created before reading the response body.'],
    ['$item = $new.Content | ConvertFrom-Json', 'Deserialize the returned JSON so the test can use the generated key.'],
    ["if ($item.id -le 2) { throw 'Unsafe test ID' }", 'Refuse to touch either original fixture or an absent ID.'],
    ['$uri = "$url/$($item.id)"', 'Use the returned ID rather than assuming a sequence has no gaps.'],
    ['try {', 'Arrange cleanup even if an assertion inside the block fails.'],
    ['    if ($new.Headers.Location[0] -ne "/api/products/$($item.id)") { throw "Wrong Location" }', 'Verify clients can follow the location returned by the POST.'],
    ['    $saved = Invoke-RestMethod $uri', 'Read the new row in a separate request with its own database context.'],
    ["    if ($saved.name -cne 'Test' -or $saved.stock -ne 4) { throw 'Read failed' }", 'Assert the stored name was trimmed and the quantity survived the round trip.'],
    ["    $edit = Send PUT $uri @{ name = 'Revised'; stock = 0 }", 'Replace both fields and exercise the boundary value zero.'],
    ["    if ($edit.StatusCode -ne 204) { throw 'Update failed' }", 'Expect success without a response body.'],
    ["    $invalid = Send PUT $uri @{ name = ' '; stock = 9 }", 'Attempt to overwrite the valid row with a blank name.'],
    ["    if ($invalid.StatusCode -ne 400) { throw 'Blank name accepted' }", 'Require the same domain validation on edits as on creation.'],
    ['    $saved = Invoke-RestMethod $uri', 'Fetch the persisted state again after the rejected update.'],
    ["    if ($saved.name -cne 'Revised' -or $saved.stock -ne 0) { throw 'Unexpected stored state' }", 'Prove that the valid edit persisted and the invalid one made no changes.'],
    ['} finally {', 'Run cleanup on success or failure once the temporary ID is known.'],
    ['    $deleted = Invoke-WebRequest $uri -Method Delete', 'Delete only the temporary product. Never issue a collection-wide cleanup.'],
    ["    if ($deleted.StatusCode -ne 204) { throw 'Delete failed' }", 'Confirm the server accepted the delete.'],
    ['}', 'End the cleanup block. The next check runs only after the preceding assertions succeeded.'],
    ['$missing = Invoke-WebRequest $uri -SkipHttpErrorCheck', 'Read the same detail URL after deletion and retain its HTTP response.'],
    ["if ($missing.StatusCode -ne 404) { throw 'Deleted product found' }", 'Require a missing resource response rather than an empty success or an internal error.'],
    ["Write-Output 'PASS: catalog CRUD'", 'Print the success marker only after every operation and its cleanup passed.']
  ],
  check:'Save and run ./check-crud.ps1 twice from B. Expect PASS: catalog CRUD each time. Run ./check.ps1 to confirm only the fixtures remain.',
  fix:'Check $PSVersionTable.PSVersion for PowerShell 7. Inspect the status and Content on the failing response. A duplicate generated key on PostgreSQL suggests the identity sequence was not started at 3.'
};
