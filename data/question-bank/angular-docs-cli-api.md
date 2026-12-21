# TOPIC --- Angular CLI and Workspace Configuration
**topic_id:** `ng-cli`
**priority:** `Strong`

<!-- Source: Angular v17 CLI command reference (cli/*) and workspace configuration guide (v17.angular.io/docs). -->

## ng-cli-001 --- How do angular.json, build configurations and file replacements work?

**question_id:** `ng-cli-001`\
**topic_id:** `ng-cli`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do `angular.json`, build configurations and environment-specific settings work?

**Answer**

`angular.json` is the workspace configuration: each **project** has `architect` targets (`build`, `serve`, `test`, `lint`, `extract-i18n`), each target has a **builder**, default `options`, and named **configurations** (typically `production` and `development`) that override those options.

Select one with `--configuration production` (or `-c`); `ng build` uses `production` by default and `ng serve` uses `development`. A configuration can enable optimization, `outputHashing`, budgets, source maps and `fileReplacements` (swap `environment.ts` for `environment.prod.ts`).

Option names are dash-case on the CLI and camelCase in the file. Some options (`assets`, `styles`, `scripts`) can only be set in the file or with `ng config`. Environment files are **compile-time** and baked into the bundle, so they must never hold secrets; for deploy-time values load a `config.json` at startup (see the runtime config pattern).

**Real-world example** — a staging configuration that extends production.

```json
{
  "projects": { "web": { "architect": { "build": {
    "builder": "@angular-devkit/build-angular:application",
    "options": { "outputPath": "dist/web", "index": "src/index.html", "browser": "src/main.ts", "assets": ["src/assets"] },
    "configurations": {
      "production": { "outputHashing": "all", "budgets": [{ "type": "initial", "maximumError": "1mb" }] },
      "staging": {
        "outputHashing": "all", "sourceMap": true,
        "fileReplacements": [{ "replace": "src/environments/environment.ts", "with": "src/environments/environment.staging.ts" }]
      },
      "development": { "optimization": false, "sourceMap": true, "extractLicenses": false }
    },
    "defaultConfiguration": "production"
  } } } }
}
```

```powershell
ng build -c staging
ng config projects.web.architect.build.options.outputPath dist/portal
```

**Official documentation**

- [Angular CLI](https://angular.dev/cli)

**Keywords:**
`angular.json, architect, builder, configurations, fileReplacements, environment files, workspace configuration, ng config`

**Follow-ups:**

-   Why shouldn't secrets live in `environment.ts`?
-   What is the difference between a builder option and a configuration?

## ng-cli-002 --- What are the useful options of ng serve for local development?

**question_id:** `ng-cli-002`\
**topic_id:** `ng-cli`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

Which `ng serve` options do you use for local development against an API, HTTPS and other devices?

**Answer**

`ng serve` builds in the development configuration and serves with live reload (a Vite dev server for the `application` builder in v17). Useful options: `--port` and `--open`; `--host 0.0.0.0` to test from a phone on the LAN (development only); `--ssl` with `--ssl-cert/--ssl-key` for secure cookies, service workers and `Secure` cookie testing; `--proxy-config proxy.conf.json` to forward `/api` to the backend and avoid CORS; `--configuration` to serve with another config; `--hmr` (hot module replacement, for styles and templates); `--poll` for file systems that do not emit change events (network drives, some containers); and `--verbose`.

In SSR projects remember the dev server also runs the server entry. Never expose a dev server to the internet.

**Real-world example** — HTTPS dev server with an API proxy that rewrites the path.

```json
{
  "/api": { "target": "https://localhost:5001", "secure": false, "changeOrigin": true, "logLevel": "debug" },
  "/hubs": { "target": "https://localhost:5001", "secure": false, "ws": true }
}
```

```powershell
ng serve --ssl --proxy-config proxy.conf.json --port 4300 --open
ng serve --host 0.0.0.0 --poll 2000
```

**Official documentation**

- [Angular CLI](https://angular.dev/cli)

**Keywords:**
`ng serve, proxy.conf.json, --ssl, --host, --poll, --hmr, Vite dev server, local development, WebSocket proxy`

**Follow-ups:**

-   Why does a Secure cookie not work over plain `http://localhost` in some browsers and setups?
-   How do you proxy SignalR WebSockets through the dev server?

## ng-cli-003 --- How does ng update work, and what do its flags do?

**question_id:** `ng-cli-003`\
**topic_id:** `ng-cli`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does `ng update` work, and what are the important flags (`--allow-dirty`, `--create-commits`, `--force`, `--migrate-only`)?

**Answer**

`ng update` updates packages and **runs migration schematics** shipped by those packages, so your source is rewritten for breaking changes. Without arguments it lists what can be updated; `ng update @angular/core@17 @angular/cli@17` moves both together (update **one major at a time**, taking the latest patch).

By default it refuses to run on a **dirty** git tree (`--allow-dirty` overrides, which makes reviewing changes harder); `--create-commits` (`-C`) records one commit per package update and migration, which makes review and bisecting easy; `--force` ignores peer-dependency conflicts (use with care and verify afterwards); `--migrate-only` runs only a package's migrations (with `--from`/`--to` versions) after you installed the packages manually; `--next` targets prereleases.

Always read the Angular Update Guide checklist for your version pair, update Angular-related third-party libraries in the same step, then build and test.

**Real-world example** — a controlled upgrade.

```powershell
git switch -c upgrade/ng17
ng update @angular/core@17 @angular/cli@17 --create-commits
ng update @angular/material@17 --create-commits
# if peer dependency conflicts block you, and you reviewed them:
ng update @angular/core@17 --force
# re-run only the migrations of a package that were interrupted
ng update @angular/core --migrate-only --from=16.0.0 --to=17.0.0
```

**Official documentation**

- [Angular CLI](https://angular.dev/cli)

**Keywords:**
`ng update, migration schematics, --create-commits, --allow-dirty, --force, --migrate-only, upgrade, Angular Update Guide`

**Follow-ups:**

-   Why is a clean git tree required by default?
-   What does `--force` risk?

## ng-cli-004 --- What do ng generate, ng add and schematics do for you?

**question_id:** `ng-cli-004`\
**topic_id:** `ng-cli`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What do `ng generate`, `ng add` and schematics do, and how do you tune their defaults?

**Answer**

**Schematics** are code generators and code transformers (they can create files and also modify existing ones). `ng generate component|service|directive|pipe|guard|interceptor|resolver|library|...` runs a schematic; useful flags include `--standalone`, `--skip-tests`, `--inline-template`, `--change-detection OnPush`, `--flat`, `--dry-run` (preview) and `--path`/`--project`. `ng add <package>` installs a package **and runs its setup schematic** (for example `@angular/material`, `@angular/pwa`, `@angular/ssr`, `@ngrx/store`), editing `angular.json`, `main.ts` and styles. Set team-wide defaults in the workspace (`schematics` section of `angular.json`) so every generated component is standalone and OnPush, and write custom schematics for repetitive scaffolding or migrations. Dry-run first when the target is a shared workspace.

**Real-world example** — defaults and common commands.

```json
{
  "projects": { "web": { "schematics": {
    "@schematics/angular:component": { "standalone": true, "changeDetection": "OnPush", "style": "scss", "skipTests": false },
    "@schematics/angular:service": { "skipTests": false }
  } } }
}
```

```powershell
ng generate component features/claims/claim-list --dry-run
ng generate component features/claims/claim-list
ng generate guard core/auth --functional
ng add @angular/ssr
ng generate @angular/core:standalone       # a migration schematic
```

**Official documentation**

- [Angular CLI](https://angular.dev/cli)

**Keywords:**
`ng generate, ng add, schematics, --dry-run, OnPush default, standalone, workspace defaults, custom schematic`

**Follow-ups:**

-   How does `ng add` differ from `npm install` for the same package?
-   When would you write a custom schematic?

## ng-cli-005 --- What is the Angular CLI cache and how do test, lint and deploy commands fit into a pipeline?

**question_id:** `ng-cli-005`\
**topic_id:** `ng-cli`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What is the Angular CLI disk cache, and how do `ng test`, `ng lint`, `ng e2e` and `ng deploy` fit into a CI pipeline?

**Answer**

The CLI keeps a **persistent disk cache** (default `.angular/cache`) so repeat builds and tests reuse previous work; by default it is enabled only for **local** environments (`environment: local`) and not on CI, configurable under `cli.cache` (`enabled`, `path`, `environment: all | local | ci`) or toggled with `ng cache enable|disable|clean|info`.

On CI you can persist the cache directory between runs to speed builds, but invalidate it on dependency or Angular upgrades. A typical pipeline: `npm ci`, `ng lint`, `ng test --no-watch --no-progress --browsers=ChromeHeadless --code-coverage`, `ng build -c production`, then an e2e run (the CLI has no built-in e2e runner now that Protractor is gone: `ng e2e` needs a package added with `ng add`, such as Cypress or Playwright), then deploy. `ng deploy` delegates to a deployment builder you added with `ng add` (Firebase, Azure Static Web Apps, GitHub Pages, and others).

Fail the build on lint errors and budget violations.

**Real-world example** — pipeline commands and cache config.

```json
{ "cli": { "cache": { "enabled": true, "path": ".angular/cache", "environment": "all" } } }
```

```powershell
npm ci
ng lint
ng test --no-watch --no-progress --browsers=ChromeHeadless --code-coverage
ng build --configuration production
ng cache info
ng cache clean
```

**Official documentation**

- [Angular CLI](https://angular.dev/cli)

**Keywords:**
`Angular CLI cache, ng cache, ng test, ng lint, ng e2e, ng deploy, CI pipeline, ChromeHeadless, code coverage`

**Follow-ups:**

-   Why is the cache disabled on CI by default?
-   How do you enforce a minimum code coverage threshold?


## ng-cli-incident-01 --- A staging build calls production endpoints

**question_id:** `ng-cli-incident-01`\
**topic_id:** `ng-cli`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A staging build calls production endpoints. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
ng build
```

**Answer**

**What happens.** In this workspace `defaultConfiguration` for `build` is `production`, so a plain `ng build` applies the production `fileReplacements` (`environment.ts` → `environment.prod.ts`). The staging pipeline ran the default and shipped a bundle that points at production APIs. Nothing failed, because the build was valid, just for the wrong environment.

**Fix.** Define a `staging` configuration with its own replacements and always name it: `ng build --configuration staging`. Better still, build one artifact and load environment-specific settings at runtime (for example `/config.json` fetched in an app initializer), so the same tested bundle is promoted from staging to production.

**Watch for.** Configurations merge: `--configuration staging,production` applies both, and the later one wins on conflicts. The check: in CI, grep the built `main-*.js` for the expected API host, or have the app expose its config on a health page and assert it after deployment.

**Real-world example** — corrected fragment

```typescript
ng build --configuration staging
```

**Regression check** — Intercept the first request in a staging smoke test. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular CLI](https://angular.dev/cli)

**Keywords:** `Angular CLI and Workspace Configuration, scenario, production, endpoints`

**Follow-ups:**

- What changes if the staging configuration is absent?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular Core API Essentials
**topic_id:** `ng-api`
**priority:** `Strong`

<!-- Source: Angular v17 API reference (@angular/core, @angular/common, @angular/platform-browser). API pages are not exposed as JSON on v17.angular.io, so these questions are based on the stable v17 API surface and the guides that describe it. -->

## ng-api-001 --- How do you use @Input options (required, alias, transform) and how do they differ from signal inputs?

**question_id:** `ng-api-001`\
**topic_id:** `ng-api`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do you use `@Input` options (`required`, `alias`, `transform`), and how do they relate to signal inputs?

**Answer**

Since Angular 16 the `@Input()` decorator takes an options object. `required: true` makes the compiler fail when a parent omits the binding. `alias` exposes a different public name than the property name (use sparingly, since it hides the real name). `transform` is a pure function applied to the incoming value before it is stored, so a parent can pass the loose type the HTML allows and the component receives the clean type; the built-in `booleanAttribute` and `numberAttribute` fix the classic `<app-x disabled>` (empty string) case.

Transform functions must be **pure and statically analyzable**. Signal inputs (`input()`, `input.required()`, 17.1+) offer the same ideas (`transform`, `alias`) and expose the value as a read-only signal usable in `computed` and `effect`, which replaces `ngOnChanges` and setters for most uses.

**Real-world example** — a button with a coerced boolean and numeric attribute.

```ts
@Component({ selector: "app-pager", standalone: true, template: `<button [disabled]="disabled">Page {{ page }}</button>` })
export class PagerComponent {
  @Input({ required: true }) page!: number;
  @Input({ transform: booleanAttribute }) disabled = false;                   // <app-pager page="3" disabled>
  @Input({ alias: "size", transform: numberAttribute }) pageSize = 25;        // <app-pager size="50">
}

// signal-based equivalent (17.1+)
export class PagerSignalComponent {
  page = input.required<number>();
  disabled = input(false, { transform: booleanAttribute });
  pageSize = input(25, { alias: "size", transform: numberAttribute });
  label = computed(() => `Page ${this.page()} of ${Math.ceil(100 / this.pageSize())}`);
}
```

**Official documentation**

- [Angular API](https://angular.dev/api)

**Keywords:**
`@Input required, alias, transform, booleanAttribute, numberAttribute, signal input, input coercion, ngOnChanges`

**Follow-ups:**

-   Why must a transform function be pure?
-   What did people use before `transform` for boolean attributes (`static ngAcceptInputType_`)?

## ng-api-002 --- How do you handle errors globally with ErrorHandler?

**question_id:** `ng-api-002`\
**topic_id:** `ng-api`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do you handle uncaught errors globally in Angular using `ErrorHandler`?

**Answer**

Angular routes uncaught errors from templates, lifecycle hooks, event handlers and failed `async` pipe or promise rejections in the zone to the injectable `ErrorHandler`, whose default implementation logs to the console.

Replace it with your own class (`{ provide: ErrorHandler, useClass: GlobalErrorHandler }`) to send errors to a monitoring service (Application Insights, Sentry), show a friendly message and attach context (route, user id, correlation id, release).

Things it does **not** see: errors in observables without an error callback (they are thrown asynchronously and reported as unhandled), errors outside the zone, and HTTP errors you already handled.

Keep the handler tiny and resilient (it must never throw), do not log secrets or personal data, de-duplicate repeated errors, and combine it with an HTTP error interceptor and `window.onerror`/`unhandledrejection` for non-Angular code.

Add `RouterOutlet` error pages for navigation errors via `withNavigationErrorHandler`.

**Real-world example** — a global handler that reports and notifies.

```ts
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private injector = inject(Injector);                       // resolve lazily to avoid DI cycles at startup
  private recent = new Set<string>();

  handleError(error: unknown): void {
    const message = error instanceof Error ? error.message : String(error);
    if (this.recent.has(message)) return;                   // simple de-duplication
    this.recent.add(message); setTimeout(() => this.recent.delete(message), 5_000);

    try {
      this.injector.get(Telemetry).trackException({ message, stack: (error as Error)?.stack, url: location.pathname });
      this.injector.get(ToastService).error("Something went wrong. We have been notified.");
    } catch { /* never throw from the handler */ }
    console.error(error);
  }
}

export const appConfig: ApplicationConfig = { providers: [{ provide: ErrorHandler, useClass: GlobalErrorHandler }] };
```

**Official documentation**

- [Angular API](https://angular.dev/api)

**Keywords:**
`ErrorHandler, global error handling, monitoring, Application Insights, unhandled rejection, error boundary, zone`

**Follow-ups:**

-   Why does an RxJS `subscribe` without an error callback bypass your user-friendly handling?
-   Which errors never reach `ErrorHandler`?

## ng-api-003 --- How do you run startup logic with APP_INITIALIZER and ENVIRONMENT_INITIALIZER?

**question_id:** `ng-api-003`\
**topic_id:** `ng-api`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you run startup logic with `APP_INITIALIZER` and `ENVIRONMENT_INITIALIZER`, and what are the risks?

**Answer**

`APP_INITIALIZER` is a multi token whose factory returns a function; if that function returns a **Promise or Observable**, bootstrapping **waits** until it completes, so the first render sees loaded configuration, the current user or feature flags. `ENVIRONMENT_INITIALIZER` runs a function when an environment injector is created (root or lazy route) and is meant for synchronous setup (registering icons, starting a service).

Both are `multi: true`. Risks: a slow or failing initializer **blocks or breaks the whole app start**, so set timeouts, catch errors and fall back to defaults, keep them parallel and small, never do work that is not needed before the first render (defer it instead), and be careful about SSR where initializers run on the server too.

In v17 you provide them as `{ provide: APP_INITIALIZER, multi: true, useFactory, deps }`; later versions add `provideAppInitializer`.

**Real-world example** — load runtime config and the current user before rendering.

```ts
export function initApp(): () => Promise<void> {
  const http = inject(HttpClient);                                      // inject here: the factory runs in an injection context,
  const config = inject(ConfigStore);                                   // the returned function does not
  const auth = inject(AuthService);
  return async () => {
    try {
      config.set(await firstValueFrom(http.get<AppConfig>("/config.json").pipe(timeout(3000))));
    } catch { config.set(DEFAULT_CONFIG); }                             // fall back instead of blocking startup
    await firstValueFrom(auth.load());                                  // /api/me, errors mapped to anonymous
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    { provide: APP_INITIALIZER, multi: true, useFactory: initApp },     // inject() works inside the factory
    { provide: ENVIRONMENT_INITIALIZER, multi: true, useValue: () => inject(Telemetry).start() },
  ],
};
```

**Official documentation**

- [Angular API](https://angular.dev/api)

**Keywords:**
`APP_INITIALIZER, ENVIRONMENT_INITIALIZER, bootstrap, runtime configuration, multi provider, startup, blocking initialization`

**Follow-ups:**

-   What happens to the first paint if an initializer takes five seconds?
-   Why prefer a runtime `config.json` over `environment.ts` for deployment settings?

## ng-api-004 --- How do you write SSR-safe code with DOCUMENT, PLATFORM_ID, Title and Meta?

**question_id:** `ng-api-004`\
**topic_id:** `ng-api`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you write SSR-safe code using `DOCUMENT`, `PLATFORM_ID`, `isPlatformBrowser`, `Title` and `Meta`?

**Answer**

On the server there is no real `window`, `localStorage` or layout, so referencing browser globals at class-load or construction time breaks server rendering. Inject abstractions instead: `DOCUMENT` (the document for the current platform, usable on both) instead of the global `document`; `PLATFORM_ID` with `isPlatformBrowser`/`isPlatformServer` to branch; `afterNextRender` for browser-only DOM work; and a storage abstraction token (browser storage in the client, an in-memory fallback on the server). `Title` and `Meta` services set the document title and meta tags in a way that **serializes into the server HTML**, which matters for SEO and link previews (prefer the router's `title` option for page titles).

Avoid reading dimensions or cookies synchronously during render, and use `TransferState`/HTTP transfer cache to prevent refetching data the server already loaded.

**Real-world example** — SEO tags on a detail page, plus a safe client-only call.

```ts
@Component({ selector: "app-claim-detail", standalone: true, template: `...` })
export class ClaimDetailComponent {
  private title = inject(Title);
  private meta = inject(Meta);
  private doc = inject(DOCUMENT);
  private platformId = inject(PLATFORM_ID);

  claim = input.required<Claim>();

  constructor() {
    effect(() => {
      const c = this.claim();
      this.title.setTitle(`${c.title} | Claims`);
      this.meta.updateTag({ name: "description", content: c.summary.slice(0, 155) });
      this.meta.updateTag({ property: "og:title", content: c.title });
    });
    if (isPlatformBrowser(this.platformId)) {
      afterNextRender(() => this.doc.defaultView?.scrollTo({ top: 0 }));       // browser only
    }
  }
}
```

**Official documentation**

- [Angular API](https://angular.dev/api)

**Keywords:**
`DOCUMENT, PLATFORM_ID, isPlatformBrowser, Title service, Meta service, SSR, TransferState, SEO, afterNextRender`

**Follow-ups:**

-   Why is injecting `DOCUMENT` better than using the global `document`?
-   How does `TransferState` avoid double fetching?

## ng-api-005 --- What do ApplicationRef, ComponentRef and EnvironmentInjector let you do?

**question_id:** `ng-api-005`\
**topic_id:** `ng-api`\
**difficulty:** `Expert`\
**question_type:** `Conceptual / Practical`

**Question**

What do `ApplicationRef`, `ComponentRef` and `EnvironmentInjector` let you do, and when would application code touch them?

**Answer**

`ApplicationRef` represents the running application: `tick()` runs change detection for all attached views, `isStable` reports when no tasks are pending (used by SSR, e2e tools and service worker registration strategies), and `attachView`/`bootstrap` add root views.

Application code rarely needs it, but it is how you wait for stability (`appRef.isStable.pipe(first(Boolean))`) before a heavy post-render task. `ComponentRef` is a handle to a dynamically created component: `instance`, `setInput()`, `changeDetectorRef`, `hostView`, `onDestroy()` and `destroy()`; you obtain it from `ViewContainerRef.createComponent` or the standalone `createComponent`. `EnvironmentInjector` is the injector for the root or a lazy route; `createEnvironmentInjector` builds a child to scope providers for a dynamic feature, and `runInInjectionContext` lets you call `inject()` against it.

Together they enable programmatic overlays, portals and micro-frontend hosting, at the cost of manual lifecycle management (you must destroy what you create).

**Real-world example** — creating a standalone overlay component outside the normal tree with its own providers.

```ts
@Injectable({ providedIn: "root" })
export class OverlayService {
  private appRef = inject(ApplicationRef);
  private envInjector = inject(EnvironmentInjector);
  private doc = inject(DOCUMENT);

  open<T>(component: Type<T>, inputs: Record<string, unknown> = {}) {
    const host = this.doc.createElement("div");
    this.doc.body.appendChild(host);
    const scoped = createEnvironmentInjector([{ provide: OVERLAY_DATA, useValue: inputs }], this.envInjector);
    const ref = createComponent(component, { environmentInjector: scoped, hostElement: host });
    for (const [k, v] of Object.entries(inputs)) ref.setInput(k, v);
    this.appRef.attachView(ref.hostView);                        // include it in change detection
    return () => { this.appRef.detachView(ref.hostView); ref.destroy(); scoped.destroy(); host.remove(); };   // caller closes it
  }
}
```

**Official documentation**

- [Angular API](https://angular.dev/api)

**Keywords:**
`ApplicationRef, ComponentRef, EnvironmentInjector, createComponent, createEnvironmentInjector, attachView, isStable, dynamic overlay`

**Follow-ups:**

-   What leaks if you forget `destroy()` on a dynamically created component?
-   Why must a manually created component's view be attached to `ApplicationRef`?

## ng-api-incident-01 --- An input-dependent request runs too early

**question_id:** `ng-api-incident-01`\
**topic_id:** `ng-api`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An input-dependent request runs too early. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
constructor(){this.load(this.id())}
```

**Answer**

**What happens.** Signal inputs (`id = input.required<string>()`) are set by Angular *after* the constructor runs. Reading `this.id()` in the constructor throws NG0950 ("input is required but no value is available yet"). With a non-required input you would silently get the default value and load the wrong record.

**Fix.** Read inputs once they are bound: in `ngOnInit` for a one-time load. Because the same component instance can receive a new `id` later (for example a router-bound input), the more robust version is reactive. Derive the request from the signal with `effect`, `computed` or `toObservable(this.id).pipe(switchMap(...))`, so a changed ID cancels the old request and loads the new one.

**Watch for.** Effects run asynchronously, so tests need `fixture.detectChanges()` or `TestBed.flushEffects()`. The check: create the component with `componentRef.setInput('id', '7')`, detect changes and assert the service was called with `7`. Then set `8` and assert it is called again.

**Real-world example** — corrected fragment

```typescript
ngOnInit(){this.load(this.id())}
```

**Regression check** — Set the required input before first change detection. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular API](https://angular.dev/api)

**Keywords:** `Angular Core API Essentials, scenario, runs, early`

**Follow-ups:**

- What changes if the same component receives a different ID?
- How would you isolate this behavior from unrelated browser or network timing?
