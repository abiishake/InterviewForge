# TOPIC --- Angular NgModules and Standalone Migration
**topic_id:** `ng-modules`
**priority:** `Strong`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): NgModules, singleton services, lazy loading feature modules, migrating to standalone. Large enterprise codebases still contain NgModules, so these come up in interviews. -->

## ng-modules-001 --- What is an NgModule, and how do declarations, imports, exports and providers fit together?

**question_id:** `ng-modules-001`\
**topic_id:** `ng-modules`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual`

**Question**

What is an `NgModule`, and how do `declarations`, `imports`, `exports`, `providers` and `bootstrap` fit together?

**Answer**

An NgModule is a compilation scope. `declarations` lists the components, directives and pipes that belong to the module (each may be declared in exactly one module) and defines what their templates can use. `imports` brings in other modules whose **exported** items the templates may use. `exports` re-exposes declarations or whole modules to importers (the basis of a shared module). `providers` registers services with the module injector, and `bootstrap` names the root component of the root module.

A TypeScript/JS module (an `import` file) is a different concept: it only controls file-level visibility, while an NgModule controls template visibility and DI. Common structures: a **root** module, **feature** modules, a **shared** module of reusable dumb components and pipes (no providers), and a **core** module imported once.

Standalone components remove most of this ceremony but interoperate: a standalone component can `import` an NgModule and a module can import a standalone component.

**Real-world example** — a shared module and a feature module.

```ts
@NgModule({
  declarations: [StatusBadgeComponent, FileSizePipe],
  imports: [CommonModule],
  exports: [StatusBadgeComponent, FileSizePipe, CommonModule],   // consumers get these without redeclaring
})
export class SharedModule {}

@NgModule({
  declarations: [ClaimsListComponent, ClaimDetailComponent],
  imports: [SharedModule, ReactiveFormsModule, ClaimsRoutingModule],
})
export class ClaimsModule {}

// bootstrapping (module-based)
// platformBrowserDynamic().bootstrapModule(AppModule);
// vs standalone: bootstrapApplication(AppComponent, appConfig);
```

**Official documentation**

- [NgModules](https://angular.dev/guide/ngmodules/overview)

**Keywords:**
`NgModule, declarations, imports, exports, providers, bootstrap, shared module, feature module, compilation scope`

**Follow-ups:**

-   What happens if a component is declared in two modules?
-   Why should a shared module avoid providing services?

## ng-modules-002 --- What are forRoot and forChild, and why can a lazy-loaded module create a second service instance?

**question_id:** `ng-modules-002`\
**topic_id:** `ng-modules`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Scenario`

**Question**

What are `forRoot()` and `forChild()`, and why can a lazy-loaded module end up with a second instance of a service?

**Answer**

Providers listed in an eagerly imported module are merged into the **root** injector, but a **lazy-loaded** module gets its own child injector, so a service listed in its `providers` is instantiated separately.

If a module both declares things and provides services, importing it in several places duplicates the providers. The fixes: use `providedIn: 'root'` (preferred, and tree-shakable), keep services in a separate module imported only once, or follow the `forRoot()/forChild()` convention where a static `forRoot()` returns `ModuleWithProviders` carrying the providers and is called only in the root module while `forChild()` omits them. `RouterModule.forRoot()` registers the single `Router` service; feature modules use `forChild()` so they only add routes.

The classic bug: a service provided in a lazy module is a different instance from the one the root uses, so state "disappears" after navigation.

**Real-world example** — a configurable module plus the bug and its fix.

```ts
@NgModule({ declarations: [GreetingComponent], exports: [GreetingComponent] })
export class GreetingModule {
  static forRoot(config: UserServiceConfig): ModuleWithProviders<GreetingModule> {
    return { ngModule: GreetingModule, providers: [{ provide: UserServiceConfig, useValue: config }] };
  }
}
// AppModule:      imports: [GreetingModule.forRoot({ userName: "Miss Marple" })]
// Feature module: imports: [GreetingModule]                // no providers re-registered

// BUG: lazy module redeclares a stateful service -> two instances
@NgModule({ providers: [CartService] }) export class ShopModule {}
// FIX: @Injectable({ providedIn: "root" }) export class CartService {}
```

**Official documentation**

- [NgModules](https://angular.dev/guide/ngmodules/overview)

**Keywords:**
`forRoot, forChild, ModuleWithProviders, lazy loading, singleton service, providedIn root, module injector`

**Follow-ups:**

-   How do you detect accidental duplicate singleton providers (e.g. a guard in a core module)?
-   How do `provideRouter()` and `provideHttpClient()` replace `forRoot()` in standalone apps?

## ng-modules-003 --- How do you migrate an existing NgModule application to standalone incrementally?

**question_id:** `ng-modules-003`\
**topic_id:** `ng-modules`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How do you migrate an existing NgModule application to standalone incrementally?

**Answer**

Use the official schematic `ng generate @angular/core:standalone` and run its three modes **in order**, building and testing after each: (1) *Convert all components, directives and pipes to standalone* (moves the imports from the module into each component's `imports` array; since Angular 19 standalone is the default, so converted classes simply lose `standalone: false` rather than gaining `standalone: true`), (2) *Remove unnecessary NgModule classes*, (3) *Bootstrap the application using standalone APIs* (`bootstrapApplication` with an `ApplicationConfig`).

Then replace `forRoot` style module providers with `provideRouter`, `provideHttpClient(withInterceptors(...))` (replacing the deprecated `HttpClientModule`) and, if the app still uses `@angular/animations`, `provideAnimationsAsync()` (the package is deprecated since Angular 20.2 in favour of `animate.enter`/`animate.leave` and CSS), and switch lazy `loadChildren` modules to `loadComponent` or route arrays.

Do it feature by feature rather than in one commit; NgModules and standalone code coexist, so the app keeps working between steps. Manually review tests (TestBed `imports` instead of `declarations`) and any dynamic-component code, then reformat with lint rules.

**Real-world example** — before and after of a root bootstrapping and one lazy route.

```ts
// BEFORE
@NgModule({ declarations: [AppComponent], imports: [BrowserModule, HttpClientModule, AppRoutingModule], bootstrap: [AppComponent] })
export class AppModule {}

// AFTER
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
bootstrapApplication(AppComponent, appConfig);

// lazy route: loadChildren(module) -> loadComponent / route array
{ path: "claims", loadChildren: () => import("./claims/claims.routes").then(m => m.CLAIMS_ROUTES) }
```

**Official documentation**

- [NgModules](https://angular.dev/guide/ngmodules/overview)

**Keywords:**
`standalone migration, ng generate schematic, bootstrapApplication, provideRouter, provideHttpClient, loadComponent, incremental adoption`

**Follow-ups:**

-   In what order do the three schematic steps run, and why?
-   How do you handle libraries that still export only NgModules?

## ng-modules-004 --- How do you lazy load features, and how does the module approach compare to loadComponent?

**question_id:** `ng-modules-004`\
**topic_id:** `ng-modules`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do you lazy load features in Angular, and how does the NgModule approach compare to `loadComponent` and `loadChildren` with route arrays?

**Answer**

Lazy loading splits the app into chunks fetched on first navigation, shrinking the initial bundle. With NgModules you use `loadChildren: () => import('./x/x.module').then(m => m.XModule)` and the module declares its own `RouterModule.forChild(routes)`; the module has its own injector, so its `providers` are scoped to it.

With standalone you can lazy load a single component (`loadComponent`) or a whole route array (`loadChildren` returning `Routes`), and scope providers with route-level `providers: [...]`, which creates an **environment injector** for that route subtree.

Both generate separate chunks you can verify in the build output. Do not import a lazy module eagerly anywhere (the compiler will pull it into the main bundle). Add guards (`canMatch`) to avoid downloading code for unauthorized users and a preloading strategy to fetch likely routes in idle time.

**Real-world example** — route-level providers in a lazy standalone feature.

```ts
export const ADMIN_ROUTES: Routes = [{
  path: "",
  providers: [AdminApi, { provide: PAGE_SIZE, useValue: 50 }],     // scoped to this subtree only
  children: [
    { path: "users", loadComponent: () => import("./users.page").then(m => m.UsersPage) },
    { path: "audit", loadComponent: () => import("./audit.page").then(m => m.AuditPage) },
  ],
}];

// app routes
{ path: "admin", canMatch: [roleGuard("admin")], loadChildren: () => import("./admin/admin.routes").then(m => m.ADMIN_ROUTES) }

// legacy module equivalent
// { path: "admin", loadChildren: () => import("./admin/admin.module").then(m => m.AdminModule) }
```

**Official documentation**

- [NgModules](https://angular.dev/guide/ngmodules/overview)

**Keywords:**
`lazy loading, loadChildren, loadComponent, route providers, environment injector, code splitting, canMatch`

**Follow-ups:**

-   Why does an accidental static import defeat lazy loading?
-   What is the lifetime of services provided at route level?


## ng-modules-incident-01 --- A feature cannot see a shared pipe

**question_id:** `ng-modules-incident-01`\
**topic_id:** `ng-modules`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A feature cannot see a shared pipe. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
@NgModule({declarations:[PricePipe]})
```

**Answer**

**What happens.** In NgModule-based code, declarations are private to the module that declares them. `SharedModule` declares `PricePipe` but doesn't export it, so a feature module that imports `SharedModule` still can't use `| price`. The template compiler reports NG0302 ("pipe could not be found").

**Fix.** Add the pipe to `exports` of the declaring module and import that module in each consuming module. In modern Angular the simpler option is to make the pipe `standalone: true` (the default since v19) and import it directly in the components that use it, which removes the shared module entirely.

**Watch for.** A class can be declared in only one NgModule, so declaring it again in the feature module causes a compile error. Exporting everything from one big `SharedModule` makes every feature depend on everything. The check: build the feature module, or render a component that uses `| price` in a TestBed with the feature's imports.

**Real-world example** — corrected fragment

```typescript
@NgModule({declarations:[PricePipe],exports:[PricePipe]})
```

**Regression check** — Compile a separate consumer template. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [NgModules](https://angular.dev/guide/ngmodules/overview)

**Keywords:** `Angular NgModules and Standalone Migration, scenario, shared, pipe`

**Follow-ups:**

- What changes if the pipe is standalone?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular Dependency Injection Deep Dive
**topic_id:** `ng-di-advanced`
**priority:** `Strong`

<!-- Source: Angular v17 documentation: hierarchical injectors, dependency providers, injection context, lightweight injection tokens, DI in action. -->

## ng-di-advanced-001 --- How do module injectors and element (node) injectors resolve a dependency, and what do the resolution modifiers do?

**question_id:** `ng-di-advanced-001`\
**topic_id:** `ng-di-advanced`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do module (environment) injectors and element (node) injectors resolve a dependency, and what do `@Optional`, `@Self`, `@SkipSelf` and `@Host` do?

**Answer**

There are two parallel hierarchies. The **element injector** tree mirrors the DOM/component tree and is populated by `providers` and `viewProviders` on components and directives. The **environment injector** tree (root, lazy routes, platform) holds `providedIn` and module/route providers.

Resolution first walks up the element injectors; if nothing is found it falls to the environment injector of the enclosing component, up to root and the platform, and finally throws `NullInjectorError` (NG0201).

Modifiers change the walk: `Optional` returns `null` instead of throwing, `Self` only checks the current element, `SkipSelf` starts at the parent, and `Host` stops at the host component's boundary.

With `inject()` they are passed as options (`{ optional: true, self: true, skipSelf: true, host: true }`). Understanding this explains why a service provided in a component is private to that subtree and why child components can see "host" providers.

**Real-world example** — a form field that finds its parent group, and a tree node that finds its parent node.

```ts
@Component({ selector: "app-tree-node", standalone: true, template: `...`, providers: [{ provide: TreeNode, useExisting: forwardRef(() => TreeNodeComponent) }] })
export class TreeNodeComponent implements TreeNode {
  // parent node, or null for the root node: SkipSelf avoids injecting itself
  parent = inject(TreeNode, { optional: true, skipSelf: true });
  depth = this.parent ? this.parent.depth + 1 : 0;
}

@Directive({ selector: "[appRequiresForm]", standalone: true })
export class RequiresFormDirective {
  // only look at this element and its host, never walk further up the tree
  container = inject(ControlContainer, { host: true, optional: true });
}
```

**Official documentation**

- [Angular dependency injection](https://angular.dev/guide/di)

**Keywords:**
`element injector, environment injector, NullInjectorError, Optional, Self, SkipSelf, Host, inject options, resolution`

**Follow-ups:**

-   What is the difference between `providers` and `viewProviders` for projected content?
-   Why does a service provided in a lazy route differ from the root instance?

## ng-di-advanced-002 --- Explain useClass, useValue, useFactory and useExisting with realistic examples.

**question_id:** `ng-di-advanced-002`\
**topic_id:** `ng-di-advanced`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

Explain the provider recipes `useClass`, `useValue`, `useFactory` and `useExisting` with realistic examples.

**Answer**

`useClass` supplies a different (or the same) class for a token, ideal for swapping implementations in tests or per environment. `useValue` supplies a fixed object, such as config or a mock. `useFactory` runs a function that can read other dependencies through `deps` (or `inject()`) and decide what to build at runtime, such as choosing an implementation from a feature flag. `useExisting` is an **alias**: it makes a second token resolve to the already existing instance of another token, so there is only one instance (`useClass` would create a second one).

Tokens can be classes, abstract classes or `InjectionToken`s for interfaces. With `multi: true` several providers contribute to an array. Prefer `providedIn` with a factory for tree-shakable defaults.

**Real-world example** — a storage abstraction chosen at runtime and an alias.

```ts
export abstract class Storage { abstract get(k: string): string | null; abstract set(k: string, v: string): void; }

@Injectable() class BrowserStorage extends Storage { get(k: string) { return localStorage.getItem(k); } set(k: string, v: string) { localStorage.setItem(k, v); } }
@Injectable() class MemoryStorage extends Storage { private m = new Map<string, string>(); get(k: string) { return this.m.get(k) ?? null; } set(k: string, v: string) { this.m.set(k, v); } }

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: Storage, useFactory: () => (typeof localStorage !== "undefined" ? new BrowserStorage() : new MemoryStorage()) },   // SSR-safe
    { provide: API_URL, useValue: "/api" },
    { provide: Logger, useClass: environment.production ? RemoteLogger : ConsoleLogger },
    { provide: OldLogger, useExisting: Logger },                    // alias, one instance
  ],
};
```

**Official documentation**

- [Angular dependency injection](https://angular.dev/guide/di)

**Keywords:**
`useClass, useValue, useFactory, useExisting, provider, InjectionToken, abstract class token, alias, deps`

**Follow-ups:**

-   What happens if you use `useClass` instead of `useExisting` for an alias?
-   Why is an abstract class a convenient DI token?

## ng-di-advanced-003 --- What is an injection context, and why does inject() throw NG0203 outside of it?

**question_id:** `ng-di-advanced-003`\
**topic_id:** `ng-di-advanced`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is an injection context, and why does `inject()` throw error NG0203 outside of it?

**Answer**

`inject()` works only while Angular is running code that has an active injector: a constructor, a field initializer, a provider factory, an `InjectionToken` factory, a functional guard/resolver/interceptor, or code inside `runInInjectionContext`.

Calling it later (in `ngOnInit`, a callback, a `setTimeout`, or after an `await`) throws NG0203 because the context has ended. The same rule applies to `effect()`, `toSignal()`, `takeUntilDestroyed()` and similar helpers unless you pass an `injector` or `DestroyRef`.

To use DI later, capture the dependency (or the `Injector`) as a field, and use `runInInjectionContext(injector, fn)` when you need to call context-bound functions from callbacks. This is also how you test functional guards.

**Real-world example** — capturing the injector for a later call, and testing a functional guard.

```ts
@Component({ selector: "app-x", standalone: true, template: `` })
export class XComponent {
  private injector = inject(Injector);
  private api = inject(ClaimsApi);               // OK: field initializer

  ngOnInit() {
    // const bad = inject(Router);                // NG0203: not an injection context
    queueMicrotask(() => {
      runInInjectionContext(this.injector, () => {
        const results = toSignal(this.api.list(), { initialValue: [] });   // needs context
        console.log(results());
      });
    });
  }
}

// testing a functional guard
it("redirects anonymous users", () => {
  const result = TestBed.runInInjectionContext(() => authGuard({} as any, { url: "/claims" } as any));
  expect(result).toBeInstanceOf(UrlTree);
});
```

**Official documentation**

- [Angular dependency injection](https://angular.dev/guide/di)

**Keywords:**
`inject function, injection context, NG0203, runInInjectionContext, Injector, toSignal, functional guard`

**Follow-ups:**

-   Why do `await`s break an injection context?
-   How do you pass an `Injector` to `toSignal` or `effect`?

## ng-di-advanced-004 --- What are lightweight injection tokens and when do library authors need them?

**question_id:** `ng-di-advanced-004`\
**topic_id:** `ng-di-advanced`\
**difficulty:** `Expert`\
**question_type:** `Conceptual / Design`

**Question**

What are lightweight injection tokens, and when do library authors need them?

**Answer**

A class used as a DI token or as the argument of `@ContentChild(...)` in a **value position** must be kept at runtime, so it cannot be tree-shaken even if the application never uses it.

In a library such as `lib-card` that optionally contains `lib-header`, the card's query to `LibHeaderComponent` retains the header's code, template and styles in every consumer's bundle.

The **lightweight injection token** pattern replaces the heavy class reference with a tiny abstract class (or `InjectionToken`) used as the token, and the heavy component provides itself under that token with `useExisting`.

The card queries the small token, so the heavy class is only included when actually used. It is mainly a library-design optimization; app code seldom needs it, but it is a good senior question about how tree-shaking and DI interact.

**Real-world example** — card and optional header.

```ts
// tiny token class kept in the bundle regardless
export abstract class LibHeaderToken {}

@Component({
  selector: "lib-header",
  standalone: true,
  template: `<ng-content />`,
  providers: [{ provide: LibHeaderToken, useExisting: LibHeaderComponent }],   // heavy class provides the token
})
export class LibHeaderComponent extends LibHeaderToken { /* big template and styles */ }

@Component({ selector: "lib-card", standalone: true, template: `...` })
export class LibCardComponent {
  header = contentChild(LibHeaderToken);        // references the token, not the heavy component
}
```

**Official documentation**

- [Angular dependency injection](https://angular.dev/guide/di)

**Keywords:**
`lightweight injection token, tree shaking, ContentChild, abstract class token, library design, bundle size`

**Follow-ups:**

-   Why does a type-position reference not block tree-shaking but a value-position reference does?
-   How would you verify the heavy component is removed from the bundle?

## ng-di-advanced-005 --- What is the difference between providers and viewProviders?

**question_id:** `ng-di-advanced-005`\
**topic_id:** `ng-di-advanced`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What is the difference between `providers` and `viewProviders` in a component?

**Answer**

Both register a provider in the component's **element injector**. A provider in `providers` is visible to the component's view **and to content projected into it** (the `ng-content` children that belong to the parent's template).

A provider in `viewProviders` is visible only to the component's own view (its template and view children), not to projected content or content children queries. Use `viewProviders` to keep an implementation detail private so consumers who project content cannot accidentally inject or depend on it, and use `providers` when projected content is intended to use the service, for example a compound component such as a tabs container.

In practice the difference only matters for components that project content.

**Real-world example** — a tab group exposing its state to projected tabs, but a private helper hidden from them.

```ts
@Component({
  selector: "app-tabs",
  standalone: true,
  providers: [TabsState],              // projected <app-tab> elements can inject TabsState
  viewProviders: [TabsKeyboardNav],    // only this component's own template can inject this
  template: `<nav>...</nav><ng-content />`,
})
export class TabsComponent {}

@Component({ selector: "app-tab", standalone: true, template: `<ng-content />` })
export class TabComponent {
  state = inject(TabsState);                              // works (projected content)
  nav = inject(TabsKeyboardNav, { optional: true });      // null: viewProviders are not visible to projected content
}
```

**Official documentation**

- [Angular dependency injection](https://angular.dev/guide/di)

**Keywords:**
`viewProviders, providers, element injector, content projection, encapsulation, compound component`

**Follow-ups:**

-   Which one would you choose for a service used by a child component declared in your template?
-   How does `@Host()` interact with `viewProviders`?

## ng-di-advanced-incident-01 --- A plugin registration replaces its predecessor

**question_id:** `ng-di-advanced-incident-01`\
**topic_id:** `ng-di-advanced`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A plugin registration replaces its predecessor. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
{provide:HOOKS,useClass:AuditHook}
```

**Answer**

**What happens.** Without `multi: true` an injection token resolves to one provider, the last one registered. Each plugin registers `{ provide: HOOKS, useClass: ... }`, so only the final plugin's hook runs, and the audit hook silently stops firing when another plugin is added.

**Fix.** Register every contribution with `multi: true`. Injecting `HOOKS` then returns an array of all registered implementations, in registration order. Type the token as `InjectionToken<readonly Hook[]>`. Inside the plugins, `provideX()` helper functions keep the registrations consistent.

**Watch for.** Mixing `multi: true` and non-multi providers for the same token throws at runtime (NG0209). Order follows provider registration, so don't rely on it for security-relevant ordering. Sort by an explicit priority if order matters. The check: register two hooks in a TestBed, inject `HOOKS`, and assert both are present and both run.

**Real-world example** — corrected fragment

```typescript
{provide:HOOKS,useClass:AuditHook,multi:true}
```

**Regression check** — Inject the array and verify both hooks. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular dependency injection](https://angular.dev/guide/di)

**Keywords:** `Angular Dependency Injection Deep Dive, scenario, replaces, predecessor`

**Follow-ups:**

- What changes if a child injector supplies more hooks?
- How would you isolate this behavior from unrelated browser or network timing?
