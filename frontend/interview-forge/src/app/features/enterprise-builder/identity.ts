import type { Course } from './course';

export function identity(course: Course) {
  const {api, db, ns, lesson, migration, launch, tickets} = course;
  lesson('Start from the passing sprint 2 commit','','In terminal A restore the database variable from Restart commands. Confirm the sprint 2 checks in B, then stop both servers. Use only local practice credentials.',
`git status --short¦Expect a clean checkout containing the migrated catalog and Angular client. Keep personal changes out of this branch.
git switch -c feature/identity¦Preserve the last working commit while changing the API access contract.
dotnet tool restore¦Use the local EF tooling version committed with the previous sprint.
dotnet add ${api} package Microsoft.AspNetCore.Identity.EntityFrameworkCore --version 10.0.16¦Add the EF user and role stores to the host. Business entities remain independent of authentication.`,
'Run dotnet ef migrations list --project '+api+' and confirm InitialCatalog exists.','If the previous checkout is missing, open earlier tickets. Do not start with a fresh database.');
  lesson('Extend the catalog context', db,'Keep the same context and sprint 2 snapshot so Identity adds tables alongside Products.',
`public sealed class CatalogDb(DbContextOptions<CatalogDb> options) : Microsoft.AspNetCore.Identity.EntityFrameworkCore.IdentityDbContext(options), IProducts¦Inherit the built-in string-key user and role model. It still derives from DbContext and our persistence port remains unchanged.`,
'Keep the body of the original class including the Products set.','Use the fully qualified type shown to avoid a missing namespace.',undefined,'public sealed class CatalogDb');
  lesson('Keep the Identity mappings',db,'Work inside OnModelCreating. This ordering lets you override defaults after Identity configures its tables.',
`        base.OnModelCreating(model);¦Configure user keys, normalized lookup indexes, role links, claims, tokens and logins before adding the existing product mappings.`,
'Build the host. The product constraint and both fixtures should still be present in the source.','Place the call inside the override before the product builder.','var product = model.Entity<Product>();');
  lesson('Define the session and permissions',api+'/Access.cs','Every signed-in user can read. A Manager can also change catalog data. Future business endpoints will declare their own explicit policies. Keep this loopback exercise same-origin through the Angular proxy.',
`using Microsoft.AspNetCore.Identity;¦Import user management, sign-in and role services. Identity handles password hashing and verification.
using Microsoft.AspNetCore.Authorization;¦Bring policy construction into scope so unknown routes can default to restricted access.
using ${ns};¦Use the original host context for accounts and the existing catalog tables.
public static class Access¦Collect the security configuration in a host-only extension class.
{¦Begin the authentication adapter.
    public static void AddAccess(this IServiceCollection services)¦Expose one service registration call to Program.cs before the host is built.
    {¦Start configuring the dependency injection container.
        services.AddIdentity<IdentityUser, IdentityRole>(o =>¦Register the built-in account and separate role stores plus the application cookie scheme.
        {¦Configure the development password and lockout requirements together.
            o.Password.RequiredLength = 12;¦Require at least twelve characters alongside the default complexity rules.
            o.Lockout.MaxFailedAccessAttempts = 5;¦Limit consecutive failed password attempts when the login handler enables lockout.
            o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(5);¦Make the temporary lock expire after five minutes.
        }).AddEntityFrameworkStores<CatalogDb>();¦Persist user hashes, roles and membership through the extended EF context.
        services.ConfigureApplicationCookie(o =>¦Customize the Identity application session rather than storing a token in Angular.
        {¦Begin the browser cookie settings.
            o.Cookie.Name = "OrderFlow.Session";¦Use a distinct cookie name to avoid confusing this project with InterviewForge.
            o.Cookie.HttpOnly = true;¦Keep the session value out of document.cookie. The browser attaches it to matching requests.
            o.Cookie.SameSite = SameSiteMode.Strict;¦Limit cross-site cookie delivery. Keep the existing same-origin development proxy.
            o.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;¦Permit the sprint 1 loopback HTTP lab. Use Always behind correctly configured HTTPS before deployment.
            o.ExpireTimeSpan = TimeSpan.FromMinutes(30);¦Limit the lifetime of the encrypted authentication ticket.
            o.Events.OnRedirectToLogin = c => { c.Response.StatusCode = 401; return Task.CompletedTask; };¦Return 401 instead of an HTML login page when a session is missing.
            o.Events.OnRedirectToAccessDenied = c => { c.Response.StatusCode = 403; return Task.CompletedTask; };¦Return 403 for an authenticated user who lacks permission. Keep Identity cookie validation intact.
        });¦Finish the cookie configuration callback.
        services.AddAuthorization(o =>¦Define the policy used when an endpoint has no explicit authorization metadata.
        {¦Start the policy rules shared by controllers and Minimal APIs.
            o.FallbackPolicy = new AuthorizationPolicyBuilder().RequireAuthenticatedUser()¦Protect the five existing sprint 2 routes without editing either route implementation.
                .RequireAssertion(c => c.User.IsInRole("Manager") ||¦Allow the trusted Manager role to perform catalog writes. Membership comes from the signed principal.
                    c.Resource is HttpContext h && HttpMethods.IsGet(h.Request.Method))¦Allow ordinary authenticated users only GET requests under this fallback policy.
                .Build();¦Freeze the requirements into the fallback policy. Explicit route policies replace this fallback.
            o.AddPolicy("Manage", p => p.RequireAuthenticatedUser().RequireRole("Manager"));¦Give future administrative actions a named role requirement they can apply explicitly.
        });¦Close registration of the authorization policies.
    }¦End the startup method.
}¦Finish the access configuration file.`,
'Run dotnet build '+api+'. Explain the difference between 401 and 403.','Keep the built-in cookie events object. Do not replace it wholesale or remove the Identity security stamp validator.');
  lesson('Register, sign in and sign out',api+'/Sessions.cs','The login request contains credentials only. No client-supplied ID or role controls ownership. Use one reserved manager account created separately from public registration.',
`using Microsoft.AspNetCore.Identity;¦Use the framework services for account creation, lockout and cookie sign-in.
using System.Security.Claims;¦Read the authenticated account identifier from the server principal.
public sealed record Credentials(string Name, string Password);¦Accept just a username and password. A submitted role is ignored.
public static class Sessions¦Define a shared Minimal API adapter for accounts in either catalog architecture.
{¦Start the route container.
    public static void MapSessions(this WebApplication app)¦Register account endpoints on the existing host.
    {¦Open the route mapping method.
        var auth = app.MapGroup("/api/session");¦Keep session URLs separate from the versioned catalog routes.
        auth.MapPost("/register", async (Credentials input, UserManager<IdentityUser> users) =>¦Bind JSON credentials and resolve the scoped account manager.
        {¦Begin public registration without issuing a cookie.
            if (string.IsNullOrWhiteSpace(input.Name) || string.IsNullOrWhiteSpace(input.Password)) return Results.BadRequest();¦Reject empty JSON fields before attempting normalization or hashing.
            var name = input.Name.Trim();¦Store a predictable username without surrounding spaces.
            if (users.NormalizeName(name) == users.NormalizeName("warehouse")) return Results.BadRequest();¦Reserve the local manager login using the same normalization as the store.
            var result = await users.CreateAsync(new IdentityUser(name), input.Password);¦Let Identity validate and hash the password. Create a member with no privileged role.
            return result.Succeeded ? Results.NoContent() : Results.BadRequest();¦Acknowledge success without serializing an identity record or password hash.
        }).AllowAnonymous();¦New users have no session yet. Exempt only this public operation.
        auth.MapPost("/login", async (Credentials input, SignInManager<IdentityUser> signIn) =>¦Resolve the service responsible for checking passwords and issuing cookies.
        {¦Begin the login handler.
            if (string.IsNullOrWhiteSpace(input.Name) || string.IsNullOrEmpty(input.Password)) return Results.Unauthorized();¦Treat incomplete credentials as an unsuccessful login.
            var result = await signIn.PasswordSignInAsync(input.Name.Trim(), input.Password, false, true);¦Issue a nonpersistent session on success and count failures toward account lockout.
            return result.Succeeded ? Results.NoContent() : Results.Unauthorized();¦Use a generic failure response for missing, locked or invalid accounts.
        }).AllowAnonymous();¦Permit the initial login without opening other endpoints.
        auth.MapGet("/me", (ClaimsPrincipal user) => Results.Ok(new¦Let Angular discover the current session from trusted cookie claims.
        {¦Select only fields needed by the client.
            id = user.FindFirstValue(ClaimTypes.NameIdentifier),¦Expose the server-issued account ID for display and diagnostics only.
            name = user.Identity!.Name,¦Read the username authenticated by Identity.
            manager = user.IsInRole("Manager")¦Derive the UI capability from actual role membership.
        })).RequireAuthorization();¦Require a signed-in principal even though this route only returns a projection.
        auth.MapPost("/logout", async (SignInManager<IdentityUser> signIn) =>¦Use a state-changing POST to end the current session.
        {¦Open the sign-out operation.
            await signIn.SignOutAsync();¦Ask Identity to clear its cookies in the response.
            return Results.NoContent();¦The UI can discard the cached account after success.
        }).RequireAuthorization();¦Any signed-in member may sign out, including those without catalog write access.
    }¦Finish session registration.
}¦Close the route container.`,
'Check that only register and login have AllowAnonymous.','Use the same IdentityUser type in the context, registrations and handlers.');
  lesson('Provision a local manager',api+'/ManagerSetup.cs','Create a manager only from a one-time local console operation. Never elevate an existing account by matching a public name. The role link and new user share one transaction.',
`using Microsoft.AspNetCore.Identity;¦Import the role and account managers.
using ${ns};¦Use the same scoped context as the two Identity stores.
public static class ManagerSetup¦Keep privileged setup outside public HTTP routes.
{¦Begin the provisioning helper.
    public static async Task Create(IServiceProvider services)¦Accept the root provider only for this one-shot command.
    {¦Open the asynchronous provisioning workflow.
        using var scope = services.CreateScope();¦Create a lifetime for the EF context outside an HTTP request.
        var sp = scope.ServiceProvider;¦Resolve all three services from that same scope.
        var users = sp.GetRequiredService<UserManager<IdentityUser>>();¦Get the configured user store and password validator.
        var roles = sp.GetRequiredService<RoleManager<IdentityRole>>();¦Manage role rows independently of account profile fields.
        var db = sp.GetRequiredService<CatalogDb>();¦Use the shared context to coordinate writes.
        await using var tx = await db.Database.BeginTransactionAsync();¦Rollback all changes if a later creation or assignment fails.
        if (!await roles.RoleExistsAsync("Manager")) Check(await roles.CreateAsync(new IdentityRole("Manager")));¦Create the role once and surface an unsuccessful Identity result.
        var manager = new IdentityUser("warehouse");¦Provision a fresh reserved login. An existing username makes creation fail safely.
        var secret = Environment.GetEnvironmentVariable("ORDERFLOW_SETUP") ?? throw new InvalidOperationException("Missing setup password");¦Read the temporary secret from the process environment, never from the repository.
        Check(await users.CreateAsync(manager, secret));¦Validate and hash the supplied password before assigning any rights.
        Check(await users.AddToRoleAsync(manager, "Manager"));¦Write a separate membership row for this new account only.
        await tx.CommitAsync();¦Make the new account and its membership durable together.
    }¦Release the transaction and service scope.
    static void Check(IdentityResult result)¦Centralize error handling for Identity operations.
    {¦Begin the helper for failed validation or storage.
        if (!result.Succeeded) throw new InvalidOperationException(string.Join(", ", result.Errors.Select(e => e.Code)));¦Report error codes without revealing the password or a hash.
    }¦Finish the result check.
}¦End the setup utility.`,
'Build the host. Verify there is no HTTP endpoint that calls Create.','A duplicate reserved name must stop provisioning. Do not turn that failure into promotion of an existing user.');
  lesson('Register the security services',api+'/Program.cs','Keep all sprint 2 service registrations.',
`builder.Services.AddAccess();¦Register Identity, cookies, EF stores and policies before the container becomes read-only.`,
'Find the new registration immediately above builder.Build().','The Access class belongs in the host project.','var app = builder.Build();');
  lesson('Protect the request pipeline',api+'/Program.cs','Insert after building the app, before the sprint 2 exception handler. The custom header requires a same-origin script for browser writes. Keep CORS disabled. The header is not a credential.',
`if (args.Contains("--setup-manager"))¦Recognize a local operator command before the host starts listening.
{¦Enter the provisioning path only when explicitly requested.
    await ManagerSetup.Create(app.Services);¦Use the configured stores to create the local manager.
    return;¦Exit the process so this one-off command never starts a web server.
}¦Return normal launches to the HTTP path.
app.Use(async (http, next) =>¦Inspect browser writes before they can change state, including login and logout.
{¦Start the same-origin request check.
    if (!HttpMethods.IsGet(http.Request.Method) && http.Request.Headers["X-OrderFlow"] != "1")¦Require a custom header on non-GET requests. Cross-origin scripts need a successful preflight to send it.
    {¦Reject missing markers without running any endpoint.
        http.Response.StatusCode = 400;¦Report an invalid request rather than a password failure.
        return;¦Stop the middleware chain here.
    }¦Finish the rejection branch.
    await next(http);¦Let marked requests and safe reads continue.
});¦End the request filter.
app.UseAuthentication();¦Validate the session cookie and populate HttpContext.User before authorization.
app.UseAuthorization();¦Evaluate endpoint policies and the catalog fallback against the authenticated principal.
app.MapSessions();¦Attach the four account routes to the same host as the catalog.`,
'Run dotnet build '+api+'. Confirm both middleware calls precede the original route mapping.','Insert before the original app.Use call exactly once. Keep app.Run at the end.','app.Use(async (context, next) =>');
  migration('AddAccounts');
  lesson('Start a secured catalog','','Use terminal A once per database. Use a unique local password with at least twelve characters, upper and lower case, digits and punctuation. Never use a real account password.',
`$env:ORDERFLOW_SETUP = Read-Host -MaskInput 'New local warehouse password'¦Mask the setup input instead of storing it in shell history. The value is temporarily available to child processes.
try { dotnet run --project ${api} --no-launch-profile -- --setup-manager } finally { Remove-Item Env:ORDERFLOW_SETUP }¦Pass the command to the app and remove the temporary environment variable even if setup fails.
${launch}¦Start the existing loopback host without the setup flag. Use this final line alone on later restarts.`,
'In B run (Invoke-WebRequest http://127.0.0.1:5088/api/products -SkipHttpErrorCheck).StatusCode and expect 401. Anonymous sprint 2 test scripts now need an authenticated session.','If Identity reports a duplicate name, use the manager you already created. For password validation failures retry setup with a compliant local password.');
  identityClient(course);
  lesson('Prove the permission boundary','','Use B after stopping the frontend and returning to the repository root. First use the browser to create a member, sign in, refresh, sign out, then sign in as warehouse and save the original quantity. Use this script interactively to test a member account.',
`$url = 'http://127.0.0.1:5088/api'¦Use the API directly to check enforcement independently of Angular visibility.
$headers = @{ 'X-OrderFlow' = '1' }¦Reproduce the write marker without relying on Angular.
$body = @{ name = Read-Host 'Member username'; password = Read-Host -MaskInput 'Local member password' } | ConvertTo-Json¦Prompt for disposable member credentials locally instead of putting them in shell history.
Invoke-WebRequest "$url/session/login" -Method Post -Body $body -ContentType application/json -Headers $headers -SessionVariable member | Out-Null¦Store the login cookie in an in-memory web session without printing it.
Remove-Variable body¦Remove the credential JSON variable after login.
$rows = Invoke-RestMethod "$url/products" -WebSession $member¦Verify that the member can still read inventory.
$response = Invoke-WebRequest "$url/products" -Method Post -Body '{}' -ContentType application/json -Headers $headers -WebSession $member -SkipHttpErrorCheck¦Try a harmless invalid create request. The authorization layer should reject it before processing the body.
if ($response.StatusCode -ne 403) { throw 'Expected member denial' }¦Require forbidden rather than accepting a validation error as proof of authorization.
Invoke-WebRequest "$url/session/logout" -Method Post -Headers $headers -WebSession $member | Out-Null¦Clear the member session using the public sign-out workflow.
if ((Invoke-WebRequest "$url/products" -WebSession $member -SkipHttpErrorCheck).StatusCode -ne 401) { throw 'Session still active' }¦Confirm that using the signed-out cookie jar no longer gives read access.
git add ${api} frontend/src¦Stage the host, migration and Angular screen changes. Inspect git diff --cached for accidental credentials.
git commit -m "feat: protect inventory with Identity and Angular sessions"¦Keep a passing security checkpoint before adding business features.`,
'Confirm member GET succeeds, member writes return 403, signed-out reads return 401 and the manager can update stock.','Check the member test was run as an ordinary account. The public form never assigns Manager.');
  return tickets;
}

/** Browser lessons shared by both architectures. */
export function identityClient({lesson}: Course) {
  lesson('Send and restore browser sessions','frontend/src/session.ts','Use the same relative /api paths as the development proxy. Keep a display projection in memory. The browser handles the HttpOnly cookie.',
`import { Injectable, inject, signal } from '@angular/core';¦Import dependency injection and reactive state for the signed-in account.
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';¦Use HttpClient for requests and a functional interceptor for the custom write marker.
import { CanActivateFn, Router } from '@angular/router';¦Use a route guard to redirect anonymous visitors before displaying inventory.
import { catchError, map, of, tap } from 'rxjs';¦Compose success, session refresh and navigation failure behavior as observable operations.
export interface Member { id: string; name: string; manager: boolean }¦Mirror only the three public fields returned by the session endpoint.
export const marker: HttpInterceptorFn = (request, next) =>¦Define a reusable interceptor that receives every Angular HTTP request.
  next(request.url.startsWith('/api/') ? request.clone({ setHeaders: { 'X-OrderFlow': '1' } }) : request);¦Clone only relative API requests to add the marker. External URLs remain untouched.
@Injectable({ providedIn: 'root' })¦Share one session projection across guarded pages.
export class Session {¦Open the client-side account service.
  http = inject(HttpClient);¦Use Angular’s configured client so every call passes through the marker interceptor.
  member = signal<Member | null>(null);¦Start without a cached account. Reloading the page will trigger a fresh server check.
  current() {¦Expose a method that fetches the actual session rather than trusting browser storage.
    return this.http.get<Member>('/api/session/me').pipe(tap(m => this.member.set(m)));¦Save the returned display fields while passing the response to the guard.
  }¦Finish the session lookup.
}¦Close the application-wide session service.
export const signedIn: CanActivateFn = () => {¦Use the same guard on inventory and subsequent order screens.
  const router = inject(Router);¦Resolve the router before the asynchronous request begins.
  const session = inject(Session);¦Use the root session instance instead of creating another account cache.
  return session.current().pipe(¦Wait for the server lookup before activating the route.
    map(() => true),¦Allow navigation after an authenticated response.
    catchError(() => {¦Handle a missing session or unavailable API without displaying stale private content.
      session.member.set(null);¦Clear the previous projection on failure.
      return of(router.parseUrl('/login'));¦Return a redirect to Angular instead of racing a second navigation.
    })¦Close the recovery operator.
  );¦Return the composed observable to the router.
};¦Finish the functional guard. The API remains responsible for enforcing access.`,
'Save session.ts next to main.ts. Confirm no password or session token is written to local storage.','Use relative API URLs so the existing proxy and marker both apply.');
  lesson('Build a reactive sign-in form','frontend/src/login.ts','Create a standalone component shared by registration and sign-in. The server decides whether each operation succeeds.',
`import { Component, inject, signal } from '@angular/core';¦Import component metadata, dependency injection and view state.
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';¦Build non-nullable form controls with reusable validators.
import { Router } from '@angular/router';¦Navigate only after a successful login.
import { Session } from './session';¦Use our shared HTTP client and account state.
@Component({¦Start the standalone login component definition.
  imports: [ReactiveFormsModule],¦Enable formGroup and formControlName bindings in this template.
  template: \`¦Start the inline HTML with a backtick.
    <h1>OrderFlow access</h1>¦Identify the account screen to users and assistive technology.
    <form [formGroup]="form" (ngSubmit)="send('login')">¦Connect the reactive model and make Enter submit a login request.
      <label>Username <input formControlName="name" autocomplete="username"></label>¦Bind the public login name and label the field for password managers.
      <label>Password <input type="password" formControlName="password" autocomplete="current-password"></label>¦Mask the password and bind it only to the transient form.
      <button [disabled]="busy() || form.invalid">Sign in</button>¦Block accidental duplicate submissions or incomplete credentials.
      <button type="button" [disabled]="busy() || form.invalid" (click)="send('register')">Create member</button>¦Send a separate registration request without triggering a second form submit.
    </form>¦Finish the credentials form.
    <p role="status">{{ note() }}</p>¦Announce success, invalid input and service failures as text.
  \`¦Close the template literal.
})¦Attach the metadata to the class immediately below.
export class Login {¦Expose the component to the route table.
  session = inject(Session);¦Use the configured client rather than constructing HTTP requests with separate credentials.
  router = inject(Router);¦Prepare navigation after the server issues a cookie.
  busy = signal(false);¦Track whether a submission is already in flight.
  note = signal('Use 12+ characters with upper, lower, digit and punctuation.');¦Explain the password rules before registration.
  form = inject(FormBuilder).nonNullable.group({¦Create a typed form whose values reset to strings instead of null.
    name: ['', Validators.required],¦Reject an empty username at the form boundary.
    password: ['', Validators.required]¦Require a password for both actions. Identity enforces the full policy.
  });¦Finish the two-control form definition.
  send(action: 'login' | 'register') {¦Limit this handler to the two public account operations.
    if (this.form.invalid || this.busy()) return;¦Guard the method itself in addition to the disabled buttons.
    this.busy.set(true);¦Prevent duplicate clicks before sending the request.
    this.session.http.post('/api/session/' + action, this.form.getRawValue()).subscribe({¦Send only the name and password as JSON. The interceptor adds the header.
      next: () => {¦Handle a successful no-content response.
        this.busy.set(false);¦Re-enable the form after the request finishes.
        this.form.controls.password.reset();¦Discard the password value after submission.
        if (action === 'login') void this.router.navigateByUrl('/inventory');¦The guard will now recheck the newly issued cookie.
        else this.note.set('Account created. Enter your password to sign in.');¦Registration alone deliberately leaves the browser signed out.
      },¦End the success handler.
      error: () => {¦Keep failed attempts on the login page.
        this.busy.set(false);¦Allow a retry after the HTTP error.
        this.form.controls.password.reset();¦Clear the rejected password before retrying.
        this.note.set('Request failed. Check the API, username and password rules.');¦Avoid exposing sensitive backend details.
      }¦Close the error callback.
    });¦Start the HTTP operation and finish its observer.
  }¦End the submission method.
}¦Finish the login component.`,
'Verify that registration has type="button" and sign in submits the form.','Keep Angular interpolation inside the template backticks.');
  lesson('Authorize inventory actions','frontend/src/inventory.ts','Move the sprint 1 list into a routed component. Show the stock editor only to managers. The server independently rejects member writes.',
`import { Component, inject, signal } from '@angular/core';¦Use a standalone component with reactive product and error state.
import { Session } from './session';¦Read the server-confirmed role projection and use the configured HTTP client.
export interface Product { id: number; name: string; stock: number }¦Keep the original sprint 1 response shape for the list and order screens.
@Component({¦Open the inventory view declaration.
  template: \`¦Begin the accessible list template.
    <h1>Warehouse inventory</h1>¦Keep the original screen title.
    <p role="status">{{ status() }}</p>¦Announce loading, results and permission errors.
    <ul>¦Use a semantic list for available products.
      @for (p of rows(); track p.id) {¦Reuse row elements by persistent product ID.
        <li>{{ p.name }} — {{ p.stock === 0 ? 'Out of stock' : p.stock + ' available' }}¦Preserve the original treatment of zero stock.
          @if (session.member()?.manager) {¦Offer the editor only when the session says this account can manage inventory.
            <input #amount type="number" min="0" [value]="p.stock" [attr.aria-label]="'Stock for ' + p.name">¦Read the current quantity into a labeled numeric input for this row.
            <button (click)="save(p, amount.valueAsNumber)">Update stock</button>¦Pass the selected row and numeric value to the guarded update method.
          }¦Close the conditional manager controls.
        </li>¦Finish one product row.
      }¦End the keyed product loop.
    </ul>¦Close the inventory list.
  \`¦Finish the inline template.
})¦Associate the template with the following class.
export class Inventory {¦Expose the inventory screen to the router.
  session = inject(Session);¦Use the same verified account projection as the shell.
  rows = signal<Product[]>([]);¦Keep the list empty until a successful response arrives.
  status = signal('Loading inventory…');¦Make the initial network state visible.
  constructor() { this.load(); }¦Fetch inventory after the guard has confirmed authentication.
  load() {¦Reuse the same read operation after a successful update.
    this.session.http.get<Product[]>('/api/products').subscribe({¦Read the sprint 2 list through the authenticated browser session.
      next: rows => { this.rows.set(rows); this.status.set(rows.length + ' products'); },¦Replace the displayed state with server data and report the count.
      error: () => this.status.set('Cannot load inventory. Sign in again.')¦Show an actionable message if the session has expired.
    });¦Finish the list subscription.
  }¦End the refresh operation.
  save(p: Product, stock: number) {¦Accept a typed product and candidate quantity from one row.
    if (!Number.isInteger(stock) || stock < 0) return this.status.set('Enter a nonnegative integer.');¦Reject empty, fractional or negative values before sending them.
    this.session.http.put('/api/products/' + p.id, { name: p.name, stock }).subscribe({¦Send the complete sprint 2 edit contract. Only the URL selects the target.
      next: () => this.load(),¦Fetch authoritative data instead of assuming the update succeeded locally.
      error: e => this.status.set(e.status === 403 ? 'Manager required' : 'Update failed. Check your session.')¦Distinguish a missing permission from other failures.
    });¦Finish the PUT observer.
  }¦End the stock editor action.
}¦Close the inventory component.`,
'Check a zero is displayed as Out of stock. The next ticket wires all three files together.','If the input is empty, valueAsNumber is NaN and the integer check should reject it.');
  lesson('Wire navigation and logout','frontend/src/main.ts','Replace the sprint 1 main.ts. Keep the existing app-root element and proxy configuration.',
`import { Component, inject, signal } from '@angular/core';¦Load the shell metadata, service lookup and status signal.
import { bootstrapApplication } from '@angular/platform-browser';¦Start a standalone browser application.
import { provideHttpClient, withInterceptors } from '@angular/common/http';¦Configure one client pipeline for all pages.
import { provideRouter, Router, RouterLink, RouterOutlet, Routes } from '@angular/router';¦Provide navigation, route matching and an outlet for the active page.
import { Session, marker, signedIn } from './session';¦Reuse the session projection, write header and authentication guard.
import { Login } from './login';¦Import the public form.
import { Inventory } from './inventory';¦Import the existing stock workflow as a routed page.
const routes: Routes = [¦Define explicit paths before the wildcard redirect.
  { path: 'login', component: Login },¦Allow a signed-out user to create or access an account.
  { path: 'inventory', component: Inventory, canActivate: [signedIn] },¦Check the actual session before loading inventory.
  { path: '**', redirectTo: 'inventory' }¦Route the original home URL and unmatched paths to the guarded page.
];¦Close the route configuration.
@Component({¦Start a shell that stays mounted during navigation.
  selector: 'app-root',¦Use the original mount point in index.html.
  imports: [RouterLink, RouterOutlet],¦Enable navigation links and routed content in this standalone component.
  template: \`¦Start the persistent navigation layout.
    @if (session.member(); as user) {¦Only display an account summary after the server confirms it.
      <nav>¦Group links and the sign-out action.
        <a routerLink="/inventory">Inventory</a>¦Navigate without a full page reload.
        <span>{{ user.name }} · {{ user.manager ? 'Manager' : 'Member' }}</span>¦Display the server-provided role for the current account.
        <button (click)="logout()">Sign out</button>¦Request cookie removal through the API.
      </nav>¦Close the signed-in navigation.
    }¦End the conditional account section.
    <p role="alert">{{ error() }}</p>¦Expose a sign-out failure without claiming the session ended.
    <main><router-outlet /></main>¦Render the active component inside the primary page landmark.
  \`¦Close the shell markup.
})¦Finish component metadata.
class Shell {¦Define the root component used by bootstrap.
  session = inject(Session);¦Access the account projection updated by the guard.
  router = inject(Router);¦Prepare navigation back to the form on sign-out.
  error = signal('');¦Start without an alert.
  logout() {¦Begin the sign-out request.
    this.session.http.post('/api/session/logout', {}).subscribe({¦Ask the server to expire the HttpOnly cookie.
      next: () => this.clear(),¦Remove local account details after confirmed logout.
      error: e => e.status === 401 ? this.clear() : this.error.set('Sign out failed. Retry.')¦An expired session is already signed out. Network failures require retrying.
    });¦End the sign-out request.
  }¦Finish the logout action.
  clear() {¦Share local cleanup between successful logout and already expired sessions.
    this.error.set('');¦Clear any previous sign-out error.
    this.session.member.set(null);¦Remove account-specific navigation immediately.
    void this.router.navigateByUrl('/login');¦Leave the protected screen and show the login form.
  }¦Finish the cleanup method.
}¦Close the root component.
bootstrapApplication(Shell, {¦Start Angular with the routed shell.
  providers: [provideRouter(routes), provideHttpClient(withInterceptors([marker]))]¦Register routes and the shared HTTP marker exactly once.
}).catch(console.error);¦Report initialization failures in the local developer console.`,
'In B run cd frontend, npm.cmd run build, then npm.cmd start -- --proxy-config proxy.conf.json --port 4200. Open http://localhost:4200.','If the guard redirects repeatedly, check the API in A and the proxy target. Always use one browser hostname.');
}
