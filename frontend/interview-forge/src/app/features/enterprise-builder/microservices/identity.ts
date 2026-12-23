import type { Course } from '../course';
import { identityClient } from '../identity';

export function identity(course: Course) {
  const { api, ns, lesson, migration, tickets, provider } = course;
  lesson('Create the new services','','In terminal A restore the database variable from Restart commands. Confirm the sprint 2 checks in B, then stop both servers. Accounts change for different reasons than products, so they get their own process and database. Edge gives the browser one address for all of them.',
`git status --short¦Expect a clean checkout containing the migrated catalog and Angular client.
git switch -c feature/identity¦Keep the last working commit while you change how every request is authenticated.
dotnet tool restore¦Use the EF tooling version committed in the previous sprint.
dotnet new web -f net10.0 -o services/Identity¦Create the service that owns accounts, roles and the token signing key.
dotnet new web -f net10.0 -o services/Edge¦Create the gateway. It holds no business rules and no data.
dotnet new classlib -f net10.0 -o services/Defaults¦Create a library for plumbing every service repeats. Keep business types out of it, or the services become coupled again.
dotnet add services/Defaults package Microsoft.AspNetCore.Authentication.JwtBearer --version 10.0.16¦Validate signed tokens. The package also brings in the ASP.NET Core framework reference.
dotnet add services/Defaults package Microsoft.EntityFrameworkCore.Relational --version 10.0.16¦Let shared health checks work with any service database.
dotnet add services/Identity package Microsoft.AspNetCore.Identity.EntityFrameworkCore --version 10.0.16¦Add the EF user and role stores to the only service that needs them.
dotnet add services/Identity package Microsoft.EntityFrameworkCore.Design --version 10.0.16¦Allow this service to generate its own migrations.
dotnet add services/Identity package ${provider.add}¦Use the same database engine you chose for Catalog, with a separate database.
dotnet add services/Edge package Yarp.ReverseProxy --version 2.3.0¦Use a maintained forwarding library instead of copying requests by hand.
dotnet add services/Identity reference services/Defaults¦Give Identity the shared security setup.
dotnet add ${api} reference services/Defaults¦Give Catalog the same setup, so both services enforce identical rules.`,
'Run dotnet build services/Identity and dotnet build services/Edge. Expect zero errors.','If the previous checkout is missing, open earlier tickets. Run every command from the repository root.');

  lesson('Give each service its own database','env.ps1','You already have a connection string for Catalog. Derive the others from it so there is one place to change.',
`foreach ($name in 'Identity','Orders','Work') {¦List the services that own data. Orders and Work arrive in later sprints.
  $value = $env:ConnectionStrings__Catalog -ireplace 'orderflow12', "orderflow_$($name.ToLower())"¦Keep the server and credentials but change the database name. No service opens another service's database.
  if (-not $value) { throw 'Set ConnectionStrings__Catalog first' }¦Stop with a clear message instead of starting services without storage.
  Set-Item "Env:ConnectionStrings__$name" $value¦Expose the value as ConnectionStrings:Identity, and so on, to processes started from this terminal.
}¦Finish the loop. Nothing is written to disk, so no password reaches Git.`,
'Run . ./env.ps1 and confirm $env:ConnectionStrings__Identity names orderflow_identity.','Include the leading dot and space. If you chose another database name in sprint 2, change orderflow12 here to match.');

  lesson('Share the security defaults','services/Defaults/ServiceHost.cs','Every service must reject forged tokens in the same way. Identity signs with a private key. The others only ever see the public key, so a compromised Catalog cannot create accounts or managers.',
`using Microsoft.AspNetCore.Authentication.JwtBearer;¦Import the handler that validates signed tokens.
using Microsoft.AspNetCore.Authorization;¦Import policy builders for default permissions.
using Microsoft.AspNetCore.Builder;¦Import the builder and application types we extend.
using Microsoft.AspNetCore.Http;¦Read headers, cookies and methods from requests.
using Microsoft.EntityFrameworkCore;¦Accept any EF context in the readiness check.
using Microsoft.Extensions.DependencyInjection;¦Register services from this library.
namespace Defaults;¦Keep the shared plumbing in one recognizable namespace.
public static class ServiceHost¦Collect the setup that all services call.
{¦Open the shared class.
    public const string Cookie = "OrderFlow.Session";¦Name the browser cookie once so the issuer and the validators agree.
    public static void AddDefaults(this WebApplicationBuilder builder, string name)¦Pass the service name now. Telemetry will use it in sprint 9.
    {¦Start registration.
        var identity = builder.Configuration["IdentityUrl"] ?? "http://127.0.0.1:5092";¦Find Identity through configuration. The default suits this loopback lab.
        builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>¦Authenticate each request from its token, with no call to a shared session store.
        {¦Configure token validation.
            o.Authority = identity;¦Download the public signing key from Identity on first use and cache it.
            o.RequireHttpsMetadata = false;¦Allow plain HTTP on loopback only. Require HTTPS in any real deployment.
            o.MapInboundClaims = false;¦Keep the short claim names from the token instead of translating them to long URIs.
            o.TokenValidationParameters.ValidIssuer = "orderflow-identity";¦Accept only tokens issued by our Identity service.
            o.TokenValidationParameters.ValidAudience = "orderflow";¦Reject tokens that were issued for a different system.
            o.TokenValidationParameters.ValidAlgorithms = ["ES256"];¦Pin the signature algorithm so a caller cannot downgrade it.
            o.TokenValidationParameters.NameClaimType = "name";¦Map User.Identity.Name to the username claim.
            o.TokenValidationParameters.RoleClaimType = "role";¦Make IsInRole read the role claim.
            o.TokenValidationParameters.ClockSkew = TimeSpan.FromSeconds(30);¦Tolerate small clock differences without keeping expired tokens alive for five minutes.
            o.Events = new JwtBearerEvents { OnMessageReceived = c => { c.Token = c.Request.Cookies[Cookie]; return Task.CompletedTask; } };¦Read the token from the HttpOnly cookie. Browser scripts never touch it.
        });¦Finish authentication.
        builder.Services.AddAuthorization(o =>¦Define what happens when an endpoint declares no rule.
        {¦Open the policy setup.
            o.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser()¦Protect new endpoints by default, including the existing catalog routes.
                .RequireAssertion(c => c.User.IsInRole("Manager") ||¦Let managers perform writes that have no more specific policy.
                    c.Resource is HttpContext h && HttpMethods.IsGet(h.Request.Method)).Build();¦Limit other signed-in users to reads under this fallback.
            o.AddPolicy("Manage", p => p.RequireAuthenticatedUser().RequireRole("Manager"));¦Name the manager rule so later endpoints can ask for it.
        });¦Finish authorization.
    }¦End registration.
    public static void UseDefaults<TDb>(this WebApplication app) where TDb : DbContext¦Build the same request pipeline in every service. The type argument selects its database.
    {¦Open the pipeline setup.
        app.Use(async (http, next) =>¦Check browser writes before any endpoint runs.
        {¦Open the request marker check.
            if (!HttpMethods.IsGet(http.Request.Method) && http.Request.Headers["X-OrderFlow"] != "1")¦Require a custom header on writes. Another website cannot add it without a CORS preflight, which we never approve.
            {¦Handle a missing marker.
                http.Response.StatusCode = 400;¦Report a malformed request rather than a login failure.
                return;¦Stop here so the endpoint does not run.
            }¦Finish the rejection.
            await next(http);¦Continue with marked writes and all reads.
        });¦End the marker check.
        app.UseAuthentication();¦Validate the token and build the user from its claims.
        app.UseAuthorization();¦Apply the endpoint or fallback policy to that user.
        app.MapGet("/health/live", () => Results.Ok()).AllowAnonymous();¦Say that the process responds. Do not restart it just because a dependency is down.
        app.MapGet("/health/ready", async (TDb db, CancellationToken ct) =>¦Say whether this service can do useful work now.
            await db.Database.CanConnectAsync(ct) ? Results.Ok() : Results.StatusCode(503)).AllowAnonymous();¦Check only this service's own database and reveal nothing but a status code.
    }¦End the pipeline.
}¦Close the shared class.`,
'Run dotnet build services/Defaults. Explain why sharing a signing password between services would be worse than sharing a public key.','Delete the generated Class1.cs if you like. If ASP.NET types are missing, check the JwtBearer package reference.');

  lesson('Store accounts separately','services/Identity/IdentityDb.cs','This context knows only about accounts. Catalog keeps its original context and never sees a password hash.',
`using Microsoft.AspNetCore.Identity.EntityFrameworkCore;¦Import the ready-made mappings for users, roles and claims.
using Microsoft.EntityFrameworkCore;¦Import the options type supplied by the host.
public sealed class IdentityDb(DbContextOptions<IdentityDb> options) : IdentityDbContext(options);¦Inherit the standard schema. No product or order table can appear in this database.`,
'Search services/Catalog for IdentityDbContext. There should be no match.','Keep this file in services/Identity, not in Defaults.');

  lesson('Sign the session','services/Identity/Tokens.cs','A token is a signed statement: this user, this role, until this time. Any service can check it without calling Identity. The cost is that a copied token stays valid until it expires, even after sign-out, so keep the lifetime short.',
`using System.Security.Cryptography;¦Create and load the elliptic curve key pair.
using System.Text;¦Encode the account stamp before hashing it.
using Defaults;¦Use the shared cookie name.
using Microsoft.AspNetCore.Identity;¦Read the account being signed in.
using Microsoft.IdentityModel.JsonWebTokens;¦Write a compact signed token.
using Microsoft.IdentityModel.Tokens;¦Describe the token and its signing key.
public sealed class Tokens¦Keep the private key inside one class in one service.
{¦Open the token issuer.
    private readonly SigningCredentials signing;¦Hold the private key. Never return it from a method.
    public object PublicKey { get; }¦Expose only the half that verifies signatures.
    public Tokens(IConfiguration config)¦Load the key once when the service starts.
    {¦Open the key setup.
        var path = config["SigningKeyPath"] ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "OrderFlow", "signing.pem");¦Keep the key outside the repository. Use a managed key vault in production.
        var key = ECDsa.Create(ECCurve.NamedCurves.nistP256);¦Generate a P-256 key pair, which ES256 requires.
        if (File.Exists(path)) key.ImportFromPem(File.ReadAllText(path));¦Reuse the saved key so a restart does not sign everyone out.
        else¦Handle the first start.
        {¦Open the first-start branch.
            Directory.CreateDirectory(Path.GetDirectoryName(Path.GetFullPath(path))!);¦Create the folder if it does not exist yet.
            File.WriteAllText(path, key.ExportPkcs8PrivateKeyPem());¦Save the private key for the next start. Anyone who can read this file can impersonate any user.
        }¦Finish the first start.
        var id = Base64UrlEncoder.Encode(SHA256.HashData(key.ExportSubjectPublicKeyInfo()));¦Name the key by its fingerprint so keys can be rotated later.
        signing = new(new ECDsaSecurityKey(key) { KeyId = id }, SecurityAlgorithms.EcdsaSha256);¦Combine the key with the algorithm the validators expect.
        var point = key.ExportParameters(false).Q;¦Export the public point only. The false argument excludes the private value.
        PublicKey = new { kty = "EC", use = "sig", alg = "ES256", crv = "P-256", kid = id, x = Base64UrlEncoder.Encode(point.X), y = Base64UrlEncoder.Encode(point.Y) };¦Publish the key in the standard JWK format that JwtBearer understands.
    }¦Finish the key setup.
    public static string Stamp(IdentityUser user) =>¦Derive a short marker that changes when the account signs out.
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(user.SecurityStamp ?? "")))[..16];¦Hash the stamp because Identity also uses the raw value for other security codes.
    public void Issue(HttpContext http, IdentityUser user, bool manager)¦Send a fresh token to the browser.
    {¦Open the issuing step.
        var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor¦Describe the signed statement.
        {¦Open the token contents.
            Issuer = "orderflow-identity", Audience = "orderflow",¦Match the values every service checks.
            Expires = DateTime.UtcNow.AddMinutes(15), SigningCredentials = signing,¦Limit how long a copied token or an outdated role can be used.
            Claims = new Dictionary<string, object> { ["sub"] = user.Id, ["name"] = user.UserName!, ["role"] = manager ? "Manager" : "Member", ["stamp"] = Stamp(user) }¦Include only what services need for decisions. Anyone holding the token can read these values.
        });¦Sign and serialize the token.
        http.Response.Cookies.Append(ServiceHost.Cookie, token, new CookieOptions¦Store it in the browser under the shared name.
        {¦Open the cookie settings.
            HttpOnly = true, SameSite = SameSiteMode.Strict, Secure = http.Request.IsHttps, MaxAge = TimeSpan.FromMinutes(15)¦Hide it from scripts, keep it off cross-site requests and expire it with the token.
        });¦Finish the cookie.
    }¦End the issuing step.
}¦Close the token issuer.`,
'Build Identity after the remaining tickets. Explain why Catalog needs PublicKey but must never receive signing.','Keep the signing file out of the repository. If you delete it, everyone must sign in again.');

  lesson('Register, sign in and sign out','services/Identity/Sessions.cs','Keep the same four account URLs the Angular client will use. Reading the session also renews it, so an active user stays signed in and picks up role changes.',
`using Defaults;¦Use the shared cookie name when signing out.
using Microsoft.AspNetCore.Identity;¦Use the framework account services.
using System.Security.Claims;¦Read claims from the validated token.
public sealed record Credentials(string Name, string Password);¦Accept only a name and password. A submitted role is ignored.
public static class Sessions¦Group the account endpoints.
{¦Open the endpoint class.
    public static void MapSessions(this WebApplication app)¦Register everything with one call.
    {¦Open the route mapping.
        app.MapGet("/.well-known/openid-configuration", (HttpContext http) => Results.Ok(new¦Publish the discovery document that JwtBearer looks for.
        {¦Open the document.
            issuer = "orderflow-identity",¦State the issuer name used inside tokens.
            jwks_uri = $"{http.Request.Scheme}://{http.Request.Host}/.well-known/jwks.json"¦Point to the public keys using the address the caller already reached.
        })).AllowAnonymous();¦Allow services to read it before they can validate anything.
        app.MapGet("/.well-known/jwks.json", (Tokens tokens) => Results.Ok(new { keys = new[] { tokens.PublicKey } })).AllowAnonymous();¦Publish public keys only. Listing several keys allows rotation without downtime.
        var auth = app.MapGroup("/api/session");¦Keep the account URLs together.
        auth.MapPost("/register", async (Credentials input, UserManager<IdentityUser> users) =>¦Create an ordinary member.
        {¦Open registration.
            if (string.IsNullOrWhiteSpace(input.Name) || string.IsNullOrWhiteSpace(input.Password)) return Results.BadRequest();¦Reject empty fields before hashing.
            var name = input.Name.Trim();¦Store a predictable username.
            if (users.NormalizeName(name) == users.NormalizeName("warehouse")) return Results.BadRequest();¦Reserve the manager login so nobody can claim it first.
            var result = await users.CreateAsync(new IdentityUser(name), input.Password);¦Validate and hash the password. No role is assigned.
            return result.Succeeded ? Results.NoContent() : Results.BadRequest();¦Confirm success without returning the account record.
        }).AllowAnonymous();¦New users have no session yet.
        auth.MapPost("/login", async (Credentials input, HttpContext http, UserManager<IdentityUser> users, SignInManager<IdentityUser> signIn, Tokens tokens) =>¦Exchange a password for a token cookie.
        {¦Open the login handler.
            if (string.IsNullOrWhiteSpace(input.Name) || string.IsNullOrEmpty(input.Password)) return Results.Unauthorized();¦Treat incomplete credentials as a failed login.
            var user = await users.FindByNameAsync(input.Name.Trim());¦Look up the account by its normalized name.
            if (user is null || !(await signIn.CheckPasswordSignInAsync(user, input.Password, true)).Succeeded) return Results.Unauthorized();¦Check the password and count failures toward lockout. Give the same answer for unknown, locked and wrong.
            tokens.Issue(http, user, await users.IsInRoleAsync(user, "Manager"));¦Read the role from the database, never from the request.
            return Results.NoContent();¦The cookie is the whole result.
        }).AllowAnonymous();¦Permit the first login.
        auth.MapGet("/me", async (ClaimsPrincipal caller, HttpContext http, UserManager<IdentityUser> users, Tokens tokens) =>¦Tell Angular who is signed in and renew the token.
        {¦Open the session check.
            var user = await users.FindByIdAsync(caller.FindFirstValue("sub")!);¦Load the current account, because the token may be up to 15 minutes old.
            if (user is null || await users.IsLockedOutAsync(user) || caller.FindFirstValue("stamp") != Tokens.Stamp(user))¦Refuse to renew after deletion, lockout or sign-out.
            {¦Handle an ended session.
                http.Response.Cookies.Delete(ServiceHost.Cookie);¦Remove the stale cookie from the browser.
                return Results.Unauthorized();¦Send the user back to the login page.
            }¦Finish the ended session.
            var manager = await users.IsInRoleAsync(user, "Manager");¦Pick up role changes made since the last token.
            tokens.Issue(http, user, manager);¦Extend an active session for another 15 minutes.
            return Results.Ok(new { id = user.Id, name = user.UserName, manager });¦Return only the fields the client displays.
        }).RequireAuthorization();¦Require a valid token even though this only reads the caller's account.
        auth.MapPost("/logout", async (ClaimsPrincipal caller, HttpContext http, UserManager<IdentityUser> users) =>¦End the session with a write request.
        {¦Open the sign-out handler.
            if (await users.FindByIdAsync(caller.FindFirstValue("sub")!) is { } user) await users.UpdateSecurityStampAsync(user);¦Change the stamp so no existing token can be renewed on any device.
            http.Response.Cookies.Delete(ServiceHost.Cookie);¦Remove the token from this browser at once.
            return Results.NoContent();¦The client can clear its displayed account.
        }).RequireAuthorization();¦Allow every signed-in user to sign out, not only managers.
    }¦Finish the route mapping.
}¦Close the endpoint class.`,
'Check that only discovery, keys, register and login allow anonymous access. Explain what a stolen token can still do in the minutes after sign-out.','Use the same IdentityUser type everywhere. The well-known paths must match exactly.');

  lesson('Provision a local manager','services/Identity/ManagerSetup.cs','Create the manager from a one-time console command. No HTTP endpoint can grant the role.',
`using Microsoft.AspNetCore.Identity;¦Import the account and role managers.
public static class ManagerSetup¦Keep privileged setup out of the public API.
{¦Open the setup helper.
    public static async Task Create(IServiceProvider services)¦Accept the application services for this one command.
    {¦Open the setup steps.
        using var scope = services.CreateScope();¦Create a lifetime for the database context outside a request.
        var sp = scope.ServiceProvider;¦Resolve everything from the same scope.
        var users = sp.GetRequiredService<UserManager<IdentityUser>>();¦Get password validation and hashing.
        var roles = sp.GetRequiredService<RoleManager<IdentityRole>>();¦Manage role rows separately from accounts.
        await using var tx = await sp.GetRequiredService<IdentityDb>().Database.BeginTransactionAsync();¦Undo everything if one step fails.
        if (!await roles.RoleExistsAsync("Manager")) Check(await roles.CreateAsync(new IdentityRole("Manager")));¦Create the role once.
        var manager = new IdentityUser("warehouse");¦Always create a new account. Never promote an existing one by name.
        var secret = Environment.GetEnvironmentVariable("ORDERFLOW_SETUP") ?? throw new InvalidOperationException("Missing setup password");¦Read the temporary password from the environment, not from source.
        Check(await users.CreateAsync(manager, secret));¦Validate and hash the password.
        Check(await users.AddToRoleAsync(manager, "Manager"));¦Add the membership as a separate row.
        await tx.CommitAsync();¦Save the account and its role together.
    }¦Finish the setup steps.
    static void Check(IdentityResult result)¦Turn failed Identity results into errors.
    {¦Open the check block.
        if (!result.Succeeded) throw new InvalidOperationException(string.Join(", ", result.Errors.Select(e => e.Code)));¦Report error codes without printing the password.
    }¦Finish the check.
}¦Close the setup helper.`,
'Search for ManagerSetup. Only Program.cs should call it.','A duplicate name must stop setup. Do not change that into a promotion.');

  lesson('Compose the Identity host','services/Identity/Program.cs','Replace the generated file. Connect storage, password rules, token signing and the shared defaults.',
`using Defaults;¦Use the shared security setup.
using Microsoft.AspNetCore.Identity;¦Register users, roles and password checks.
using Microsoft.EntityFrameworkCore;¦Enable the database provider.
var builder = WebApplication.CreateBuilder(args);¦Load configuration, including the terminal environment.
var connection = builder.Configuration.GetConnectionString("Identity")¦Read this service's own connection string.
    ?? throw new InvalidOperationException("Load env.ps1 before starting Identity.");¦Stop early instead of using the wrong database.
builder.Services.AddDbContext<IdentityDb>(o => o.${provider.use}(connection));¦Connect the account store to its own database.
builder.Services.AddIdentityCore<IdentityUser>(o =>¦Register accounts without Identity's own cookie. Our signed token replaces it.
{¦Open the password settings.
    o.Password.RequiredLength = 12;¦Require at least twelve characters plus the default complexity rules.
    o.Lockout.MaxFailedAccessAttempts = 5;¦Slow down password guessing after five failures.
    o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);¦Release the lock automatically.
}).AddRoles<IdentityRole>().AddEntityFrameworkStores<IdentityDb>().AddSignInManager();¦Add roles, storage and the lockout-aware password check.
builder.Services.AddSingleton<Tokens>();¦Load the signing key once and share it between requests.
builder.AddDefaults("Identity");¦Validate our own tokens by the same rules as every other service.
var app = builder.Build();¦Finish registration.
if (args.Contains("--setup-manager"))¦Recognize the one-time operator command.
{¦Open the setup branch.
    await ManagerSetup.Create(app.Services);¦Create the manager account.
    return;¦Exit without starting a web server.
}¦Finish the setup branch.
app.UseDefaults<IdentityDb>();¦Add the write check, authentication, authorization and health probes.
app.MapSessions();¦Expose the account and key endpoints.
app.Run();¦Listen on the address given at launch.`,
'Run dotnet build services/Identity. Expect zero errors.','UseDefaults must come before MapSessions. Check the Defaults project reference.');
  migration('Accounts','services/Identity');

  lesson('Import the defaults into Catalog',api+'/Program.cs','Catalog keeps its product code. It only learns how to check a token.',
`using Defaults;¦Bring AddDefaults and UseDefaults into the composition root.`,
'Keep all existing using lines.','Using directives must come before the first statement.','var builder = WebApplication');
  lesson('Register the defaults in Catalog',api+'/Program.cs','Keep all sprint 2 service registrations.',
`builder.AddDefaults("Catalog");¦Validate tokens with the key that Identity publishes. Catalog has no user table and no password code.`,
'The new line is directly above builder.Build().','Add it once.','var app = builder.Build();');
  lesson('Protect the Catalog pipeline',api+'/Program.cs','Insert above the sprint 2 exception handler so checks run first.',
`app.UseDefaults<CatalogDb>();¦Require a signed-in user for reads and a manager for product writes, without editing the product routes.`,
'Run dotnet build '+api+'. Confirm the call comes before the product routes.','Keep app.Run at the end.','app.Use(async (context, next) =>');

  lesson('Route everything through Edge','services/Edge/Program.cs','The browser uses one address, so cookies stay same-origin and services can move freely. Each service still checks tokens itself. Edge is a router, not the security boundary.',
`using Yarp.ReverseProxy.Configuration;¦Import the route and cluster types.
var builder = WebApplication.CreateBuilder(args);¦Create the gateway host.
(string Path, string Service, int Port)[] map =¦List which service owns each URL prefix.
[¦Open the route table.
    ("/api/session/{**rest}", "identity", 5092),¦Send account requests to Identity.
    ("/api/products/{**rest}", "catalog", 5088),¦Send product requests to Catalog. Anything not listed returns 404.
];¦Close the route table. Later sprints add rows here.
var routes = map.Select(m => new RouteConfig { RouteId = m.Path, ClusterId = m.Service, Match = new RouteMatch { Path = m.Path } }).ToArray();¦Turn each row into a YARP route and keep the original path.
var clusters = map.DistinctBy(m => m.Service).Select(m => new ClusterConfig¦Create one destination group per service.
{¦Open the cluster settings.
    ClusterId = m.Service,¦Link the group to its routes.
    Destinations = new Dictionary<string, DestinationConfig> { ["primary"] = new() { Address = builder.Configuration["Services:" + m.Service] ?? $"http://127.0.0.1:{m.Port}/" } }¦Use loopback by default and let configuration override it in containers.
}).ToArray();¦Finish the clusters.
builder.Services.AddReverseProxy().LoadFromMemory(routes, clusters);¦Register the forwarding rules.
var app = builder.Build();¦Create the gateway pipeline.
app.MapReverseProxy();¦Forward only the listed prefixes.
app.Run();¦Listen on the address given at launch.`,
'Run dotnet build services/Edge. Explain why hiding a route at Edge does not replace authorization in the service.','Keep the double asterisk in each path so nested URLs and the bare prefix both match.');

  lesson('Start every service together','start.ps1','You now have three processes. Run them from terminal A with one command and stop them all with Ctrl+C.',
`param([string[]]$Except = @())¦Let you leave out a service when you want to rehearse its failure.
$ErrorActionPreference = 'Stop'¦Stop at the first failed step.
. ./env.ps1¦Load each service's connection string.
$services = [ordered]@{¦Map each project to its fixed local port.
  Identity = 5092¦Start the token issuer first.
  Catalog = 5088¦Keep Catalog on its original port.
  Edge = 5090¦Start the public entry point last.
}¦Close the list. Later sprints add rows here.
$names = $services.Keys.Where({ $_ -notin $Except })¦Remove any service named in the Except argument.
foreach ($name in $names) {¦Build before starting so a compile error stops everything.
  dotnet build "services/$name" -v quiet --nologo¦Compile one service and its references.
  if ($LASTEXITCODE) { throw "$name does not build" }¦PowerShell does not stop on native command failures by itself.
}¦Finish the builds.
$running = @(foreach ($name in $names) {¦Start each service and keep its process.
  Start-Process dotnet "bin/Debug/net10.0/$name.dll --urls http://127.0.0.1:$($services[$name])" -WorkingDirectory "services/$name" -NoNewWindow -PassThru¦Run the compiled service from its own folder, bound to loopback.
})¦Finish starting services.
try {¦Watch the processes until you press Ctrl+C.
  while (-not $running.Where({ $_.HasExited })) { Start-Sleep 1 }¦Wait while every service is still running.
  Write-Warning 'A service stopped. Read the output above.'¦Point to the failure instead of running half a system.
} finally { $running.Where({ -not $_.HasExited }) | Stop-Process }¦Always stop the remaining services, including after Ctrl+C.`,
'Do not start it yet. The next ticket creates the manager first.','Port conflicts appear as an address already in use error. Stop old servers from sprint 2.');

  lesson('Create the manager and start','','Use terminal A. Choose a unique local password with at least twelve characters, upper and lower case, digits and punctuation.',
`$env:ORDERFLOW_SETUP = Read-Host -MaskInput 'New local warehouse password'¦Mask the input so it stays out of the shell history.
try { dotnet run --project services/Identity --no-launch-profile -- --setup-manager } finally { Remove-Item Env:ORDERFLOW_SETUP }¦Create the account, then remove the password from the environment even if setup fails.
./start.ps1¦Build and start all three services. Use this line alone from now on.`,
'In B run (Invoke-WebRequest http://127.0.0.1:5090/api/products -SkipHttpErrorCheck).StatusCode and expect 401.','If Identity reports a duplicate name, use the manager you already created. If every request returns 401 after login, check that Identity is running, because Catalog needs its public key.');

  lesson('Point Angular at Edge','frontend/proxy.conf.json','The development proxy now forwards to the gateway instead of Catalog.',
`{¦Open the proxy configuration.
  "/api/**": {¦Forward every relative API request.
    "target": "http://127.0.0.1:5090"¦Use Edge. The browser never needs the other ports.
  }¦Close the rule block.
}¦Finish the file.`,
'Restart the Angular server after the next tickets.','The proxy file is read only at startup.');
  identityClient(course);

  lesson('Prove the service boundary','','Run in B while start.ps1 runs in A. First use the browser to create a member, sign in, refresh and sign out, then sign in as warehouse and save a quantity. Stop the frontend before running this.',
`$url = 'http://127.0.0.1:5090/api'¦Go through Edge, exactly as the browser does.
$headers = @{ 'X-OrderFlow' = '1' }¦Add the write marker without Angular.
$body = @{ name = Read-Host 'Member username'; password = Read-Host -MaskInput 'Local member password' } | ConvertTo-Json¦Ask for the practice credentials instead of storing them.
Invoke-WebRequest "$url/session/login" -Method Post -Body $body -ContentType application/json -Headers $headers -SessionVariable member | Out-Null¦Sign in at Identity and keep the cookie in memory.
Remove-Variable body¦Discard the password.
$rows = Invoke-RestMethod "$url/products" -WebSession $member¦Read from Catalog with a token that Identity issued.
$response = Invoke-WebRequest "$url/products" -Method Post -Body '{}' -ContentType application/json -Headers $headers -WebSession $member -SkipHttpErrorCheck¦Try a manager-only write as a member.
if ($response.StatusCode -ne 403) { throw 'Expected member denial' }¦Require Catalog to refuse it by role.
$direct = Invoke-WebRequest 'http://127.0.0.1:5088/api/products' -SkipHttpErrorCheck¦Skip Edge and call Catalog directly.
if ($direct.StatusCode -ne 401) { throw 'Catalog trusts its network position' }¦Require the service to protect itself.
Invoke-WebRequest "$url/session/logout" -Method Post -Headers $headers -WebSession $member | Out-Null¦End the session.
if ((Invoke-WebRequest "$url/products" -WebSession $member -SkipHttpErrorCheck).StatusCode -ne 401) { throw 'Session still active' }¦Confirm the browser session no longer works.
git add env.ps1 start.ps1 services frontend/src frontend/proxy.conf.json¦Stage the services, scripts and client. Review git diff --cached for secrets.
git commit -m "feat: add identity service, edge gateway and signed sessions"¦Save a working two-database system.`,
'Confirm members can read, writes return 403, signed-out reads return 401 and the manager can update stock.','Run the test as an ordinary member. Registration never assigns Manager.');
  return tickets;
}
