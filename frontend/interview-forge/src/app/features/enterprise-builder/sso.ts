import type { Course } from './course';

/** OAuth 2.0 and OpenID Connect sign-in. Both architectures share these lessons; only the account store and the session differ. */
export function sso(course: Course) {
  const { api, ns, service, lesson, tickets } = course;
  const host = service ? 'services/Identity' : api;
  const store = service ? 'IdentityDb' : 'CatalogDb';
  const start = service ? './start.ps1' : `dotnet run --project ${api} --no-launch-profile --urls http://127.0.0.1:5088`;

  lesson('Choose an identity provider','','Companies rarely keep a separate password for every application. An identity provider checks the person once, and each application trusts its answer. That is single sign-on (SSO). OAuth 2.0 is the redirect flow that carries permission between systems. OpenID Connect (OIDC) adds a signed ID token that says who signed in. Choose Keycloak to run a provider locally without an account, Microsoft Entra ID for a Microsoft 365 company, or Google. All three speak OIDC, so the code is identical and only four settings differ.',
`git switch -c feature/sso¦Keep password sign-in working on the previous commit while you add a second way in.
dotnet add ${host} package Microsoft.AspNetCore.Authentication.OpenIdConnect --version 10.0.16¦Use the framework's OIDC client. It creates and checks the state, nonce, PKCE and token signature for you.`,
'Write down your provider and why it fits. For Entra ID or Google, register a web application in its console and allow exactly this redirect address: http://localhost:4200/api/session/sso/callback','Never write your own token validation. For Entra ID, use a single-tenant registration.');

  lesson('Describe the local provider','ops/keycloak/orderflow-realm.json','Read this ticket for any provider, because every console asks for the same facts. The file is used by Keycloak only. A realm is a separate set of users and applications.',
`{¦Open the realm description.
  "realm": "orderflow",¦Name the realm. The name becomes part of the provider address.
  "enabled": true,¦Allow sign-in to this realm.
  "registrationAllowed": true,¦Let you create test people on the Keycloak page, so no password is stored in this file.
  "clients": [{¦Register the applications that may ask this provider to sign people in.
    "clientId": "orderflow-web",¦Identify OrderFlow. This value is public.
    "secret": "\${SSO_SECRET}",¦Read the application's own password from the container environment, never from Git.
    "publicClient": false,¦Require that secret, because our server can keep one. A browser-only application could not.
    "standardFlowEnabled": true,¦Allow the authorization code flow.
    "directAccessGrantsEnabled": false,¦Forbid sending a person's password through OrderFlow. Only the provider may ask for it.
    "redirectUris": ["http://localhost:4200/api/session/sso/callback"],¦List the only address that may receive a code. A wildcard here could hand codes to an attacker.
    "attributes": { "pkce.code.challenge.method": "S256" }¦Require PKCE, which makes a stolen code useless without a value that stays on our server.
  }]¦Close the list of applications.
}¦Close the realm description.`,
'Confirm that the file contains no real secret and no password.','JSON allows no comments and no trailing commas.');

  lesson('Start the local provider','','Skip this ticket if you chose Entra ID or Google. Use terminal A at the repository root with Docker running.',
`$env:Sso__ClientSecret = [guid]::NewGuid().ToString('N')¦Create a random application secret for this lab.
$env:KC_BOOTSTRAP_ADMIN_PASSWORD = Read-Host -MaskInput 'New Keycloak admin password'¦Choose a practice password for the Keycloak console.
docker run -d --name of-keycloak -p 127.0.0.1:8180:8080 -e KC_BOOTSTRAP_ADMIN_USERNAME=admin -e KC_BOOTSTRAP_ADMIN_PASSWORD -e "SSO_SECRET=$env:Sso__ClientSecret" -v "\${PWD}/ops/keycloak:/opt/keycloak/data/import:ro" quay.io/keycloak/keycloak:26.4 start-dev --import-realm¦Start Keycloak on port 8180 and import the realm. Development mode is for loopback only.
Remove-Item Env:KC_BOOTSTRAP_ADMIN_PASSWORD¦Forget the console password in this terminal.`,
'After about 30 seconds, open http://localhost:8180/realms/orderflow/.well-known/openid-configuration. Find authorization_endpoint, token_endpoint and jwks_uri.','Run docker logs of-keycloak if the page does not open. An existing container keeps its first realm. Remove it with docker rm -f of-keycloak to import a changed file.');

  lesson('Connect the provider',host+'/Sso.cs','The browser goes to the provider and returns with a short-lived code. Our server exchanges the code for an ID token, then issues the same OrderFlow session as a password login. Angular never sees a provider token.',
`using Microsoft.AspNetCore.Authentication;¦Use the event that runs after a successful provider sign-in.
using Microsoft.AspNetCore.Authentication.OpenIdConnect;¦Use the OIDC client.
using Microsoft.AspNetCore.Identity;¦Find, create and link local accounts.
using System.Security.Claims;¦Read the facts inside the ID token.
${service ? '' : `using ${ns};¦Use the context that stores the accounts.
`}public static class Sso¦Keep everything about external sign-in in one file.
{¦Open the sign-in class.
    private const string Scheme = "sso";¦Name this way of signing in, separate from the session scheme.
    private static bool Enabled(IConfiguration config) => !string.IsNullOrEmpty(config["Sso:Authority"]);¦Turn the feature on only when a provider is configured. Password sign-in works either way.
    public static void AddSso(this WebApplicationBuilder builder)¦Register the provider before the host is built.
    {¦Open the registration.
        if (!Enabled(builder.Configuration)) return;¦Start normally without a provider.
        var settings = builder.Configuration.GetSection("Sso");¦Read the values that start with Sso__ in the environment.
        var site = settings["PublicUrl"] ?? "http://localhost:4200";¦Use the address people type. Behind a proxy the server cannot reliably guess it.
        builder.Services.AddAuthentication().AddOpenIdConnect(Scheme, o =>¦Add the provider without changing the default session scheme.
        {¦Open the provider settings.
            o.Authority = settings["Authority"];¦Download addresses and signing keys from this provider's discovery document.
            o.ClientId = settings["ClientId"];¦Say which registered application is asking.
            o.ClientSecret = settings["ClientSecret"];¦Prove it when exchanging the code, server to server.
            o.RequireHttpsMetadata = !new Uri(o.Authority!).IsLoopback;¦Allow plain HTTP only for a provider on this computer.
            o.ResponseType = "code";¦Ask for a one-time code. Tokens never appear in the browser address bar.
            o.UsePkce = true;¦Bind the code to this sign-in attempt. This is the default, shown here because it matters.
            o.ResponseMode = "query";¦Return with a GET. The default POST from another site would fail our write check.
            o.MapInboundClaims = false;¦Keep short claim names such as sub.
            o.Scope.Add("email");¦Ask for the email address in addition to the default openid and profile.
            o.CallbackPath = "/api/session/sso/callback";¦Receive the code here. The path must match the registered redirect address.
            o.CorrelationCookie.SameSite = o.NonceCookie.SameSite = SameSiteMode.Lax;¦Let the two temporary cookies survive the trip back from the provider.
            o.CorrelationCookie.SecurePolicy = o.NonceCookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;¦Work over loopback HTTP and require HTTPS cookies on an HTTPS site.
            o.Events.OnRedirectToIdentityProvider = c => { c.ProtocolMessage.RedirectUri = site + o.CallbackPath; return Task.CompletedTask; };¦Send the public address, not the internal port.
            o.Events.OnTicketReceived = c => SignIn(c, site);¦Take over once the framework has validated the ID token.
            o.Events.OnRemoteFailure = c => { c.HandleResponse(); c.Response.Redirect(site + "/login?sso=failed"); return Task.CompletedTask; };¦Return to our own page after a cancelled, expired or forged attempt, without technical details.
        });¦Finish the provider settings.
    }¦Finish the registration.
    public static void MapSso(this WebApplication app)¦Add two public routes beside the other session routes.
    {¦Open the route mapping.
        app.MapGet("/api/session/options", (IConfiguration config) =>¦Tell the login page whether to show a second button.
            Results.Ok(new { sso = Enabled(config) ? config["Sso:Name"] ?? "company account" : null })).AllowAnonymous();¦Reveal only a display name, never the client settings.
        app.MapGet("/api/session/sso", (IConfiguration config) =>¦Begin a sign-in attempt.
            Enabled(config) ? Results.Challenge(null, [Scheme]) : Results.NotFound()).AllowAnonymous();¦Store state, nonce and the PKCE value in protected form, then redirect to the provider.
    }¦Finish the route mapping.
    private static async Task SignIn(TicketReceivedContext c, string site)¦Turn a verified external identity into an OrderFlow session.
    {¦Open the sign-in step.
        c.HandleResponse();¦Tell the framework that we write the response ourselves.
        var services = c.HttpContext.RequestServices;¦Use the services of this request.
        var users = services.GetRequiredService<UserManager<IdentityUser>>();¦Work with the same accounts as password sign-in.
        var subject = c.Principal!.FindFirst("sub")!;¦Take the provider's permanent ID for this person. Names and email addresses can change or be reused.
        var user = await users.FindByLoginAsync(subject.Issuer, subject.Value)¦Look for an earlier sign-in by the same person at the same provider.
            ?? await Create(services.GetRequiredService<${store}>(), users, subject, c.Principal.FindFirstValue("preferred_username") ?? c.Principal.FindFirstValue("email"));¦Create a local account on the first visit.
        if (user is null || await users.IsLockedOutAsync(user)) { c.Response.Redirect(site + "/login?sso=failed"); return; }¦Respect a local lock even when the provider says yes.
${service ? `        services.GetRequiredService<Tokens>().Issue(c.HttpContext, user, await users.IsInRoleAsync(user, "Manager"));¦Issue our normal token cookie. Other services need no change. The role comes from our database.
` : `        await services.GetRequiredService<SignInManager<IdentityUser>>().SignInAsync(user, false);¦Issue our normal session cookie. Roles come from our database, not from the provider.
`}        c.Response.Redirect(site + "/inventory");¦Continue in Angular, which reads the session as usual.
    }¦Finish the sign-in step.
    private static async Task<IdentityUser?> Create(${store} db, UserManager<IdentityUser> users, Claim subject, string? wanted)¦Create a member that has no password.
    {¦Open the account creation.
        var name = new string((wanted ?? "member").Where(users.Options.User.AllowedUserNameCharacters.Contains).ToArray());¦Drop characters that usernames do not allow.
        if (name == "" || users.NormalizeName(name) == users.NormalizeName("warehouse") || await users.FindByNameAsync(name) is not null)¦Detect an empty, reserved or taken name.
            name += "-" + Guid.NewGuid().ToString("N")[..6];¦Pick a different name. Never sign someone in to an existing account because the name or email matches.
        await using var tx = await db.Database.BeginTransactionAsync();¦Save the account and its link together.
        var user = new IdentityUser(name);¦Assign no role. A provider account never becomes a manager by itself.
        if (!(await users.CreateAsync(user)).Succeeded) return null;¦Stop if the account is not valid.
        if (!(await users.AddLoginAsync(user, new UserLoginInfo(subject.Issuer, subject.Value, "Single sign-on"))).Succeeded) return null;¦Link the provider's ID. The table already exists from sprint 3.
        await tx.CommitAsync();¦Make both rows permanent.
        return user;¦Continue the sign-in with the new account.
    }¦Finish the account creation.
}¦Close the sign-in class.`,
'Explain what an attacker could do if accounts were linked by email address alone.','Check the package reference. The callback path must start with /api/session so the existing proxy forwards it.');

  lesson('Register the provider',host+'/Program.cs','Keep all existing registrations.',
`builder.AddSso();¦Add the provider when it is configured.`,
'The line is above builder.Build().','Add it once.','var app = builder.Build();');
  lesson('Expose the sign-in routes',host+'/Program.cs','Keep the existing session routes.',
`app.MapSso();¦Add the options and start routes.`,
`Run dotnet build ${host}. Expect zero errors.`,'Insert it above app.Run, after the authentication middleware.','app.Run();');

  lesson('Offer the second sign-in','frontend/src/login.ts','Show the choice only when the server offers it.',
`    @if (sso(); as provider) {¦Hide the link when no provider is configured.
      <p><a href="/api/session/sso">Continue with {{ provider }}</a></p>¦Use a normal link. The whole page must travel to the provider, which a background request cannot do.
    }¦Finish the optional link.`,
'The link is below the form and above the status text.','Keep it inside the template backticks.','<p role="status">{{ note() }}</p>');
  lesson('Load the sign-in options','frontend/src/login.ts','Ask the server which choices exist.',
`  sso = signal<string | null>(null);¦Hold the provider's display name.
  constructor() {¦Run when the login page opens.
    this.session.http.get<{ sso: string | null }>('/api/session/options').subscribe(o => this.sso.set(o.sso));¦Read the public options.
    if (location.search.includes('sso=failed')) this.note.set('Company sign-in failed. Try again or use a local account.');¦Explain a failed return without repeating text from the address bar.
  }¦Finish the page setup.`,
'Run npm.cmd run build in the frontend folder.','Insert it inside the class, above the form.','form = inject(FormBuilder)');
  if (service) lesson('Pass provider settings to the container','compose.yaml','Replace the environment line of the identity service. Your local Keycloak is not reachable at localhost from inside a container, so use this with Entra ID or Google.',
`    environment: { <<: *settings, SigningKeyPath: /data/signing.pem, ConnectionStrings__Identity: "${connection(course)}", Sso__Authority: "\${SSO_AUTHORITY:-}", Sso__ClientId: "\${SSO_CLIENT_ID:-}", Sso__ClientSecret: "\${SSO_CLIENT_SECRET:-}", Sso__Name: "\${SSO_NAME:-company account}" }¦Read the settings from your terminal. Empty values leave single sign-on turned off.`,
'Run docker compose config -q and expect no output.','Change only the line under identity.',undefined,'environment: { <<: *settings, SigningKeyPath');

  lesson('Sign in through the provider','','Stop the running servers first. Set these values in terminal A. For Entra ID the authority is https://login.microsoftonline.com/YOUR_TENANT_ID/v2.0 and for Google it is https://accounts.google.com. Paste the client ID and secret from their console.',
`$env:Sso__Authority = 'http://localhost:8180/realms/orderflow'¦Point to the provider. This line decides whom you trust to say who someone is.
$env:Sso__ClientId = 'orderflow-web'¦Use the ID you registered.
if (-not $env:Sso__ClientSecret) { $env:Sso__ClientSecret = Read-Host -MaskInput 'Client secret' }¦Keep the Keycloak secret from this terminal, or paste the one from your provider.
$env:Sso__Name = 'Keycloak'¦Choose the text on the login page.
${start}¦Start the system again with the new settings.`,
'Start Angular in B and open http://localhost:4200/login, not 127.0.0.1. Choose the new link, register a test person and return to the inventory signed in. Confirm that this member cannot change stock.','In a new terminal, recover the lab secret with $env:Sso__ClientSecret = docker exec of-keycloak printenv SSO_SECRET. An invalid redirect error means the registered address differs.');

  lesson('Rehearse the security cases','','Use B. Check how the pieces protect the flow, then save your work.',
`$start = Invoke-WebRequest http://127.0.0.1:${course.gateway}/api/session/sso -MaximumRedirection 0 -SkipHttpErrorCheck -ErrorAction SilentlyContinue¦Begin a sign-in without following the redirect.
$start.Headers.Location¦Look for the provider address. Newer providers receive the details directly and show only a request_uri here. Older ones show state, nonce and code_challenge.
$forged = Invoke-WebRequest 'http://127.0.0.1:${course.gateway}/api/session/sso/callback?code=stolen&state=forged' -MaximumRedirection 0 -SkipHttpErrorCheck -ErrorAction SilentlyContinue¦Pretend to return with somebody else's code.
if ("$($forged.Headers.Location)" -notlike '*sso=failed') { throw 'A forged callback was accepted' }¦Require the attempt to end on the login page.
if ("$($forged.Headers.'Set-Cookie')" -like '*OrderFlow.Session=*') { throw 'A forged callback created a session' }¦Require that no session was issued.
git add ops ${service ? 'services compose.yaml' : api} frontend/src¦Stage the change. Inspect git diff --cached and confirm that no secret is included.
git commit -m "feat: add single sign-on with OpenID Connect"¦Save the working checkpoint.`,
'Sign out of OrderFlow and choose the provider link again. You may return without typing a password, because signing out here does not end your session at the provider. Decide whether your company would want that.','If the first request returns 404, the Sso settings are missing from the terminal that started the server.');
  return tickets;
}

function connection({ stack }: Course) {
  return stack.databaseProvider === 'postgres' ? 'Host=db;Database=orderflow_identity;Username=postgres;Password=${DB_PASSWORD}'
    : stack.databaseProvider === 'sqlserver' ? 'Server=db;Database=orderflow_identity;User Id=sa;Password=${DB_PASSWORD};TrustServerCertificate=true'
    : 'Data Source=/data/identity.db';
}
