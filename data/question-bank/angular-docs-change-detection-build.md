# TOPIC --- Angular Change Detection Tuning
**topic_id:** `ng-cd-advanced`
**priority:** `Core`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): change detection, zone pollution, slow computations, skipping component subtrees, DevTools. -->

## ng-cd-advanced-001 --- Exactly when is an OnPush component (and its subtree) checked or skipped?

**question_id:** `ng-cd-advanced-001`\
**topic_id:** `ng-cd-advanced`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Scenario`

**Question**

Exactly when is an `OnPush` component and its subtree checked or skipped?

**Answer**

An OnPush subtree is checked when (1) its root receives a **new input value** through a template binding (compared with `===`/`Object.is`), (2) an event handled in the root or in any of its descendants fires (event binding, output, `@HostListener`, even if those descendants are not OnPush), (3) you call `markForCheck`/`detectChanges` (or an `async` pipe emits, which calls `markForCheck`), or (4) a signal read in its template changes.

When an event fires in an OnPush component, Angular marks that component **and all its ancestors** dirty up to the root, so the path to the root is checked even if ancestors are OnPush, while sibling OnPush subtrees that received no new inputs are skipped.

Consequences: mutating an object that a child holds by reference does not refresh the child, `setTimeout` or a service change alone does not mark an OnPush view dirty, and OnPush pays off most at the roots of large subtrees.

**Real-world example** — the classic mutation bug and its fixes.

```ts
@Component({ selector: "app-claim-row", standalone: true, changeDetection: ChangeDetectionStrategy.OnPush, template: `{{ claim.status }}` })
export class ClaimRowComponent { @Input() claim!: Claim; }

// parent: BUG, same reference -> child is not re-checked
approve(c: Claim) { c.status = "Approved"; }

// FIX 1: immutable update -> new reference reaches the input
approve(c: Claim) { this.claims = this.claims.map(x => (x.id === c.id ? { ...x, status: "Approved" } : x)); }

// FIX 2: hold state in a signal read by the template
claims = signal<Claim[]>([]);
approve(c: Claim) { this.claims.update(list => list.map(x => (x.id === c.id ? { ...x, status: "Approved" } : x))); }
```

**Official documentation**

- [Angular performance](https://angular.dev/best-practices/performance)

**Keywords:**
`OnPush, change detection, markForCheck, input reference, immutability, subtree skipping, signals, dirty marking`

**Follow-ups:**

-   Why is an ancestor of an OnPush component checked when the OnPush component handles an event?
-   Does a Subject emitting inside an OnPush component refresh it without the `async` pipe?

## ng-cd-advanced-002 --- What is zone pollution and how do you use runOutsideAngular to fix it?

**question_id:** `ng-cd-advanced-002`\
**topic_id:** `ng-cd-advanced`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What is zone pollution, how do you detect it, and how does `runOutsideAngular` fix it?

**Answer**

Zone.js patches async APIs (timers, events, XHR, promises) and notifies Angular, which then runs change detection after each task. **Zone pollution** is when code that does not change application state (polling timers, `requestAnimationFrame`, chart or map libraries, `mousemove`/`scroll` handlers, third-party widgets) triggers many pointless change detection runs.

Spot it in **Angular DevTools**' profiler as long runs of consecutive change detection bars sourced from `setTimeout`, `setInterval`, `requestAnimationFrame` or event handlers. Fix it by running such code in `NgZone.runOutsideAngular`, and re-enter with `NgZone.run` (or update a signal) only when the UI must change.

Zoneless change detection (only possible in v17 through the `ngZone: 'noop'` option with manual notifications, a dedicated provider arrived later, became stable in 20.2, and zoneless is the default for new applications since 21) removes the problem at the root by only reacting to signals and explicit notifications.

**Real-world example** — a map library and a scroll listener that only occasionally updates the UI.

```ts
@Component({ selector: "app-map", standalone: true, template: `<div #host></div><p>Visible markers: {{ visible() }}</p>` })
export class MapComponent {
  private zone = inject(NgZone);
  private host = viewChild.required<ElementRef<HTMLElement>>("host");
  visible = signal(0);

  constructor() {
    afterNextRender(() => {
      this.zone.runOutsideAngular(() => {                       // no change detection for map internals
        const map = new ThirdPartyMap(this.host().nativeElement);
        map.on("moveend", () => {
          const count = map.countVisibleMarkers();
          if (count !== this.visible()) this.zone.run(() => this.visible.set(count));   // re-enter only when needed
        });
      });
    });
  }
}
```

**Official documentation**

- [Angular performance](https://angular.dev/best-practices/performance)

**Keywords:**
`zone.js, NgZone, runOutsideAngular, zone pollution, Angular DevTools, profiler, third-party library, zoneless`

**Follow-ups:**

-   What breaks if you forget to re-enter the zone before updating a non-signal field?
-   How does zoneless change detection change the advice?

## ng-cd-advanced-003 --- How do you find and remove slow computations in change detection?

**question_id:** `ng-cd-advanced-003`\
**topic_id:** `ng-cd-advanced`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

A screen feels slow during typing. How do you find and remove slow computations in change detection?

**Answer**

Angular runs template expressions and the `ngDoCheck`, `ngOnChanges`, `ngAfterContentChecked` and `ngAfterViewChecked` hooks synchronously in every pass, so one slow expression slows the entire app.

Use **Angular DevTools' profiler** to record a cycle, click the slow bar and see which component's template or hook consumed the time. Then, in order of preference: (1) fix the algorithm, (2) move the work out of the template into a `computed()` signal or a **pure pipe** so it runs only when inputs change, (3) memoize pure functions when several argument sets recur (pure pipes only remember the last result), (4) debounce or move heavy work to a web worker, (5) avoid forced reflows (layout reads such as `offsetHeight`) in hooks that run every pass, and (6) paginate or virtualize big lists.

Avoid calling methods or getters that do real work from templates.

**Real-world example** — a per-row method that re-sorted and re-formatted data on every keystroke.

```ts
// SLOW: runs for every row on every change detection pass
// template: <li *ngFor="let c of claims">{{ riskScore(c) }}</li>
riskScore(c: Claim) { return heavyModel(c); }

// FIX A: compute once when claims change
scores = computed(() => new Map(this.claims().map(c => [c.id, heavyModel(c)])));
// template: @for (c of claims(); track c.id) { <li>{{ scores().get(c.id) }}</li> }

// FIX B: pure pipe (re-runs only when its input reference changes)
@Pipe({ name: "risk", standalone: true })
export class RiskPipe implements PipeTransform { transform(c: Claim) { return heavyModel(c); } }
// <li>{{ c | risk }}</li>
```

**Official documentation**

- [Angular performance](https://angular.dev/best-practices/performance)

**Keywords:**
`slow computation, change detection, Angular DevTools profiler, pure pipe, computed, memoization, template method calls, reflow`

**Follow-ups:**

-   When is a pure pipe not enough compared to a general memoization helper?
-   Which lifecycle hooks run on every change detection pass?

## ng-cd-advanced-004 --- What do markForCheck, detectChanges, detach and reattach on ChangeDetectorRef do?

**question_id:** `ng-cd-advanced-004`\
**topic_id:** `ng-cd-advanced`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What do `markForCheck`, `detectChanges`, `detach` and `reattach` on `ChangeDetectorRef` do, and when would you use each?

**Answer**

`markForCheck()` marks the component and its ancestors to be checked in the **next** normal pass (what the `async` pipe does); it is the usual tool in OnPush components after a non-signal state change. `detectChanges()` runs change detection **synchronously** on this view and its children right now, useful in tests, in code running outside the zone, or when you must read the rendered DOM immediately; do not call it in loops or inside hooks that already run during a pass. `detach()` removes the view from the change detection tree so it is never checked until `reattach()`, and `checkNoChanges()` is the development-only verification pass.

Detaching is an advanced optimization for very hot, mostly static views (for example a view that updates on a timer you control); in most apps OnPush plus signals is simpler and safer.

**Real-world example** — a ticker updated at a fixed interval by manual `detectChanges`, detached from the normal tree.

```ts
@Component({ selector: "app-ticker", standalone: true, template: `{{ price }}` })
export class TickerComponent implements OnInit, OnDestroy {
  price = 0;
  private cdr = inject(ChangeDetectorRef);
  private zone = inject(NgZone);
  private id?: number;

  ngOnInit() {
    this.cdr.detach();                                          // exclude from global passes
    this.zone.runOutsideAngular(() => {
      this.id = window.setInterval(() => { this.price = readPrice(); this.cdr.detectChanges(); }, 250);   // render only this view
    });
  }
  ngOnDestroy() { clearInterval(this.id); }
}

// OnPush + RxJS (non-signal) alternative: after setting a field in a subscribe callback
// this.cdr.markForCheck();
```

**Official documentation**

- [Angular performance](https://angular.dev/best-practices/performance)

**Keywords:**
`ChangeDetectorRef, markForCheck, detectChanges, detach, reattach, OnPush, checkNoChanges, manual change detection`

**Follow-ups:**

-   Why is calling `detectChanges` inside `ngAfterViewChecked` dangerous?
-   How does `markForCheck` differ from `detectChanges` in timing?


## ng-cd-advanced-incident-01 --- An OnPush child keeps the old customer name

**question_id:** `ng-cd-advanced-incident-01`\
**topic_id:** `ng-cd-advanced`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An OnPush child keeps the old customer name. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
this.user.name=name;
```

**Answer**

**What happens.** With `ChangeDetectionStrategy.OnPush`, Angular re-checks the child only when an `@Input` reference changes, an event fires inside it, or a signal or async pipe it reads notifies. The parent mutates `this.user.name`, so the object reference passed to the child is the same, and the child is skipped and keeps showing the old name.

**Fix.** Treat inputs as immutable: create a new object (`this.user = {...this.user, name}`) so the reference changes and OnPush sees it. Even better, make the state a signal (`user = signal(...)`, `user.update(u => ({...u, name}))`) and have the child read it, so change detection is driven by notification rather than reference checks.

**Watch for.** `markForCheck()` in the child "fixes" it but hides the mutation, and other OnPush consumers or memoised selectors still see stale data. Nested mutations (`user.address.city`) need the changed levels copied too. The check: change the name in the parent, run `fixture.detectChanges()`, and assert the child's DOM shows the new name.

**Real-world example** — corrected fragment

```typescript
this.user={...this.user,name};
```

**Regression check** — Trigger a parent event and check the child text. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular performance](https://angular.dev/best-practices/performance)

**Keywords:** `Angular Change Detection Tuning, scenario, customer, name`

**Follow-ups:**

- What changes if a nested address changes?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular Compiler, Build Tooling and CLI
**topic_id:** `ng-build-tooling`
**priority:** `Strong`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): AOT compiler, template type-checking, strict mode, build and esbuild, updating, deprecations, libraries, Angular package format, style guide, schematics. -->

## ng-build-tooling-001 --- What is the difference between AOT and JIT compilation, and what does AOT catch for you?

**question_id:** `ng-build-tooling-001`\
**topic_id:** `ng-build-tooling`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What is the difference between AOT and JIT compilation in Angular, and what does AOT catch for you?

**Answer**

**AOT** (ahead-of-time) compiles templates and decorators to JavaScript at **build time**; **JIT** compiles in the browser at runtime. AOT is the default for `ng build` and `ng serve` since Angular 9 (Ivy). Benefits: faster rendering (no compiler shipped or run in the browser), smaller bundles, earlier detection of template errors (unknown elements and properties, wrong binding types, missing pipes), better tree shaking, and a security gain because templates are compiled before they reach the browser (no runtime template compilation from strings). JIT still appears in unit tests historically and in dynamically compiled templates, which should be avoided. AOT requires templates to be statically analyzable: private members cannot be used from the template, and metadata expressions must be compile-time evaluable.

**Real-world example** — a template error caught at build time rather than as a production runtime error.

```ts
@Component({
  selector: "app-claim",
  standalone: true,
  template: `<app-claim-badge [status]="claim.stauts" />`,   // typo
})
export class ClaimComponent { claim!: Claim; }

// ng build (AOT, strictTemplates):
// error NG1: Property 'stauts' does not exist on type 'Claim'. Did you mean 'status'?
// error NG8001: 'app-claim-badge' is not a known element (when it is not imported by this standalone component)
// In JIT these show up only at runtime, if that template is ever rendered.
```

**Official documentation**

- [Building Angular apps](https://angular.dev/tools/cli/build)

**Keywords:**
`AOT, JIT, Ivy, template compilation, build errors, tree shaking, template type checking, security`

**Follow-ups:**

-   Why can't a template access a `private` component member under AOT?
-   Why is compiling templates built from user input considered dangerous?

## ng-build-tooling-002 --- What do strictTemplates and strict mode enable, and why turn them on?

**question_id:** `ng-build-tooling-002`\
**topic_id:** `ng-build-tooling`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What do `strictTemplates` and Angular strict mode enable, and why should you turn them on?

**Answer**

Template type-checking has three levels: **basic** (top-level expressions only), **full** (`fullTemplateTypeCheck`, deprecated) and **strict** (`strictTemplates: true`), a superset that checks inputs and outputs types, `ngFor`/`@for` item types, `$event` types, pipe results, and safe-navigation and nullish usage, and that is what makes `*ngIf`-narrowing and generic components safe.

New CLI projects are generated in **strict mode**: TypeScript `strict`, `noImplicitReturns`, `noFallthroughCasesInSwitch`, `forceConsistentCasingInFileNames`, plus the Angular options `strictTemplates`, `strictInjectionParameters` and `strictInputAccessModifiers`, and tighter default bundle budgets.

Turn it on for existing apps gradually (fix errors in one area, then enable) because the extra errors are usually real bugs (`undefined` being passed to a required input, wrong `$event` types).

Extended diagnostics (such as the missing `@Component` import or `[(ngModel)]` banana-in-box mistakes) add further checks.

**Real-world example** — configuration and a bug that strict templates reveals.

```jsonc
// tsconfig.json
{
  "compilerOptions": { "strict": true, "noImplicitReturns": true, "noFallthroughCasesInSwitch": true },
  "angularCompilerOptions": {
    "strictTemplates": true,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true
  }
}
```

```html
<!-- strictTemplates error: Type 'string | undefined' is not assignable to type 'string' -->
<app-claim-badge [status]="claim?.status" />
<!-- fix: guard it -->
@if (claim; as c) { <app-claim-badge [status]="c.status" /> }
```

**Official documentation**

- [Building Angular apps](https://angular.dev/tools/cli/build)

**Keywords:**
`strictTemplates, strict mode, tsconfig, template type checking, strictInjectionParameters, extended diagnostics, budgets`

**Follow-ups:**

-   How would you adopt `strictTemplates` in a large legacy codebase safely?
-   What does `strictInputAccessModifiers` catch?

## ng-build-tooling-003 --- How does the esbuild-based application builder change builds, and how do you keep bundles under control?

**question_id:** `ng-build-tooling-003`\
**topic_id:** `ng-build-tooling`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does the esbuild-based application builder (Angular 17) change builds, and how do you keep bundles under control?

**Answer**

Angular 17 introduced the `application` builder, which uses **esbuild** and a **Vite** dev server, and is the default for new apps (and migratable for existing ones). It builds much faster than the Webpack `browser` builder, supports SSR and prerendering in the same pipeline, and still produces differential output through the `browserslist`.

Keep bundles in check by: setting `budgets` in `angular.json` (`initial`, `anyComponentStyle`, `anyScript`) so CI fails when a limit is exceeded; analyzing with `--stats-json` and a visualizer (esbuild analyzer or source-map-explorer); lazy loading routes and `@defer` blocks; avoiding large libraries (import single functions, such as `lodash-es` per function) and unneeded locales; removing unused polyfills; using `NgOptimizedImage`; and preferring tree-shakable `providedIn` services.

Verify with a production build, since dev builds are not representative.

**Real-world example** — budgets that fail the build and the build config.

```json
{
  "projects": { "app": { "architect": { "build": {
    "builder": "@angular-devkit/build-angular:application",
    "configurations": { "production": {
      "budgets": [
        { "type": "initial", "maximumWarning": "500kb", "maximumError": "1mb" },
        { "type": "anyComponentStyle", "maximumWarning": "4kb", "maximumError": "8kb" }
      ],
      "outputHashing": "all"
    } }
  } } } }
}
```

```powershell
ng build --configuration production --stats-json
npx esbuild-visualizer --metadata dist/app/stats.json --open
```

**Official documentation**

- [Building Angular apps](https://angular.dev/tools/cli/build)

**Keywords:**
`esbuild, Vite, application builder, bundle budgets, bundle analysis, lazy loading, tree shaking, build performance`

**Follow-ups:**

-   What breaks when migrating from the Webpack `browser` builder (custom Webpack config, some loaders)?
-   How do you decide whether a dependency is worth its bytes?

## ng-build-tooling-004 --- How do you keep an Angular app up to date, and how do you handle deprecations and major upgrades?

**question_id:** `ng-build-tooling-004`\
**topic_id:** `ng-build-tooling`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

How do you keep an Angular application up to date, and how do you handle deprecations and major upgrades safely?

**Answer**

Angular ships a major version about every six months, with each version supported for about 18 months (6 months active, 12 months LTS), and breaking changes are announced as **deprecations** one or more majors in advance.

Upgrade **one major version at a time** using the Angular Update Guide (`update.angular.io`) and `ng update @angular/core@N @angular/cli@N`, which runs schematics that migrate code automatically.

Commit a clean working tree first, update third-party libraries to compatible versions, run the unit and e2e tests and a production build after each step, and read the deprecations list for APIs you use (for example `NgModules` style APIs, `HttpClientModule`, router class guards).

Make small frequent upgrades rather than rare big ones; pin TypeScript and Node versions to the supported matrix, and use `ng update --force` only deliberately. Automated dependency PRs and a staging environment catch regressions early.

**Real-world example** — a safe upgrade sequence.

```powershell
git switch -c upgrade/angular-17
ng update                                    # see what is outdated
ng update @angular/core@17 @angular/cli@17   # runs migrations; commit the result
ng update @angular/material@17
npm outdated                                  # libraries with peer dependency conflicts
ng build --configuration production
ng test --watch=false
npx ng generate @angular/core:standalone      # optional follow-up migrations, one at a time
```

**Official documentation**

- [Building Angular apps](https://angular.dev/tools/cli/build)

**Keywords:**
`ng update, Angular update guide, deprecations, semantic versioning, LTS, schematics, migrations, upgrade strategy`

**Follow-ups:**

-   Why not jump multiple major versions in one go?
-   How do you handle a library that does not yet support the new Angular version?

## ng-build-tooling-005 --- How do you build and publish a reusable Angular library, and what is the Angular Package Format?

**question_id:** `ng-build-tooling-005`\
**topic_id:** `ng-build-tooling`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do you build and publish a reusable Angular library, and what is the Angular Package Format?

**Answer**

Create a library project with `ng generate library` (built by **ng-packagr**) in a workspace next to an app that consumes it through a path mapping. The **Angular Package Format (APF)** defines what is published: partially compiled Ivy code (`partial` compilation, which lets the consuming app's compiler finish it so the library works across Angular minor versions), ES module outputs (`fesm2022`), type declarations, and `exports` entries in `package.json`, with **secondary entry points** (`@scope/lib/button`) so consumers can import only what they need and tree-shake the rest.

Rules: declare Angular and RxJS as **peerDependencies**, expose a deliberate public API in `public-api.ts`, do not depend on app-specific providers, mark services `providedIn: 'root'` or provide them through `provideX()` functions, keep side effects out for `sideEffects: false`, and ship schematics (`ng add`) where setup is non-trivial.

Test with `ng build`, then link or pack the output.

**Real-world example** — a library's public API and package metadata.

```ts
// public-api.ts
export * from "./lib/status-badge.component";
export * from "./lib/design-system.config";
export function provideDesignSystem(config: Partial<DesignSystemConfig> = {}): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: DESIGN_SYSTEM_CONFIG, useValue: { ...DEFAULTS, ...config } }]);
}
```

```json
{
  "name": "@acme/design-system",
  "peerDependencies": { "@angular/core": "^17.0.0", "@angular/common": "^17.0.0" },
  "dependencies": { "tslib": "^2.3.0" },
  "sideEffects": false
}
```

**Official documentation**

- [Building Angular apps](https://angular.dev/tools/cli/build)

**Keywords:**
`Angular library, ng-packagr, Angular Package Format, partial compilation, secondary entry points, peerDependencies, public API, schematics`

**Follow-ups:**

-   Why is a library compiled in `partial` mode instead of full AOT?
-   How do you version and test a library against several Angular versions?

## ng-build-tooling-006 --- What conventions does the Angular style guide recommend for structuring a codebase?

**question_id:** `ng-build-tooling-006`\
**topic_id:** `ng-build-tooling`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What conventions does the Angular style guide recommend for structuring and naming a codebase?

**Answer**

Key points from the official style guide: follow the **single responsibility** principle (one concept per file, keep files small, functions short); name files by feature and type with dashes (`claim-list.component.ts`, `claims.service.ts`, `claim-status.pipe.ts`) and give selectors a consistent app prefix (`app-claim-list` for components, camelCase `appHighlight` for directives); organize by **feature**, not by type, using the **LIFT** idea (Locate code quickly, Identify code at a glance, keep the **F**lattest structure, **T**ry to be DRY); keep components thin and put logic in services; use `providedIn` and `@Injectable()` for services; prefer inputs/outputs naming without prefixes; use `readonly` and private members; avoid logic in templates; and avoid `any`.

Linting (`ng lint` with `angular-eslint`) and Prettier automate these rules. Modern guidance adds standalone components, signals and the `inject()` function.

**Real-world example** — a feature-folder layout.

```
src/app/
  core/                     # singletons: auth, interceptors, app config
  shared/                   # reusable dumb components, pipes, directives
  features/
    claims/
      claims.routes.ts
      claims-list.page.ts
      claim-detail.page.ts
      claims-api.service.ts
      claim-status.pipe.ts
      claims.spec.ts
    policies/
```

**Official documentation**

- [Building Angular apps](https://angular.dev/tools/cli/build)

**Keywords:**
`style guide, naming conventions, LIFT, single responsibility, feature folders, selectors prefix, linting, project structure`

**Follow-ups:**

-   Why organize by feature rather than by technical type?
-   Which style rules can be enforced automatically with lint?

## ng-build-tooling-incident-01 --- A release accepts a doubled initial bundle

**question_id:** `ng-build-tooling-incident-01`\
**topic_id:** `ng-build-tooling`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A release accepts a doubled initial bundle. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```json
"budgets":[]
```

**Answer**

**What happens.** `angular.json` has no budgets, so nothing fails when a change doubles the initial bundle, for example a whole charting or date library imported eagerly or a lazy route made eager. The build succeeds, CI is green, and users on slow networks see a much slower first load.

**Fix.** Add `budgets` to the production configuration, with a `maximumWarning` a bit above today's size and a `maximumError` at the limit the team agrees on. Add an `anyComponentStyle` budget too. Make CI run `ng build --configuration production`, because budgets apply only to the configuration they are declared in, and a dev build in CI would never trip them.

**Watch for.** Set the threshold from measured size plus headroom, and lower it as you optimise. Otherwise it is either noise or never triggers. When it trips, use `ng build --stats-json` with a bundle analyser to find the module that grew. The check: add a large eager import on a branch and confirm the CI build fails.

**Real-world example** — corrected fragment

```json
"budgets":[{"type":"initial","maximumError":"500kb"}]
```

**Regression check** — Build with a deliberately oversized dependency. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Building Angular apps](https://angular.dev/tools/cli/build)

**Keywords:** `Angular Compiler, Build Tooling and CLI, scenario, initial, bundle`

**Follow-ups:**

- What changes if one lazy route exceeds its budget?
- How would you isolate this behavior from unrelated browser or network timing?
