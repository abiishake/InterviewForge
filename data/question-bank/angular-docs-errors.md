# TOPIC --- Angular Error Reference and Debugging
**topic_id:** `ng-errors`
**priority:** `Strong`

<!-- Source: Angular v17 error reference (errors/NG*) in the angular/angular repository (17.3.x branch). Framed as debugging scenarios, which is how interviewers ask about them. NG0100 and NG0203 are covered in ng-signals-004 and ng-di-advanced-003. -->

## ng-errors-001 --- You get NG0200 "Circular dependency in DI". How do you find and break the cycle?

**question_id:** `ng-errors-001`\
**topic_id:** `ng-errors`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

The app throws NG0200, a circular dependency in dependency injection. How do you find and break the cycle?

**Answer**

NG0200 means creating service A requires B, which (directly or through other services) requires A, so Angular can never finish building either. The error message and call stack list the chain of tokens; map it out and decide which dependency is the wrong one.

Typical fixes, best first: **extract** the shared logic both need into a third service so the dependency becomes a tree; **invert** the direction with an event or a callback (one service raises an observable or subject, the other reacts); pass data as method **arguments** instead of injecting the owner; or, as a last resort, **defer** resolution by injecting `Injector` and calling `injector.get(Other)` lazily when first used (`inject(Injector)` then a getter).

Cycles are a design smell: they usually mean two responsibilities were put in the wrong place. A frequent real case is an `HttpInterceptor` that injects `AuthService`, which injects `HttpClient`, which builds the interceptor chain.

**Real-world example** — an auth interceptor cycle and the lazy fix.

```ts
// CYCLE: AuthService -> HttpClient -> interceptors -> AuthService  (NG0200)
@Injectable({ providedIn: "root" })
export class AuthService {
  private http = inject(HttpClient);
  token(): string | null { return sessionStorage.getItem("t"); }
}
export const authInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ setHeaders: { Authorization: `Bearer ${inject(AuthService).token()}` } }));

// FIX 1: split token storage from the HTTP-calling service
@Injectable({ providedIn: "root" }) export class TokenStore { get() { return sessionStorage.getItem("t"); } }
export const authInterceptorFixed: HttpInterceptorFn = (req, next) =>
  next(req.clone({ setHeaders: { Authorization: `Bearer ${inject(TokenStore).get()}` } }));

// FIX 2 (last resort): resolve lazily, only when needed
@Injectable({ providedIn: "root" })
export class Orders {
  private injector = inject(Injector);
  private get billing() { return this.injector.get(Billing); }     // Billing also injects Orders
}
```

**Example walkthrough.** Resolution starts from the active injection context. A nearer provider can change which instance a consumer receives without changing the call.

**Official documentation**

- [NG0200](https://angular.dev/errors/NG0200)
- [Angular errors](https://angular.dev/errors)

**Keywords:**
`NG0200, circular dependency, dependency injection, Injector.get, refactoring, interceptor, service design`

**Follow-ups:**

-   Why do circular imports between files (a bundler warning) differ from circular DI?
-   How would you prove the cycle is gone in a test?

## ng-errors-002 --- You get NG0201 "No provider for X found". What are the usual causes?

**question_id:** `ng-errors-002`\
**topic_id:** `ng-errors`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

You get NG0201, "No provider for X found" (`NullInjectorError`). What are the usual causes and fixes?

**Answer**

The injector walked its whole hierarchy and found no provider for the token. Work backwards from the class named in the message. Usual causes: the service has no `@Injectable({ providedIn: 'root' })` and is not listed in any `providers`; it is provided in a **different branch** (a lazy route, another component) than the one injecting it; a framework provider was never registered (`provideHttpClient()`, `provideRouter()`, `provideAnimations()` missing in `app.config.ts`, so `HttpClient`, `ActivatedRoute` or `Router` are absent); an **InjectionToken** was never given a value; or in a unit test the `TestBed` has no provider or uses `providers` of the wrong module.

Fixes: provide in the right scope, prefer `providedIn: 'root'`, give tokens a **default factory** (`new InjectionToken('x', { providedIn: 'root', factory: () => ... })`) when sensible, or mark the dependency optional if it truly is.

**Real-world example** — three common triggers.

```ts
// 1. missing app-level provider -> NullInjectorError: No provider for HttpClient!
export const appConfig: ApplicationConfig = { providers: [provideRouter(routes)] };       // forgot provideHttpClient()
// fix: providers: [provideRouter(routes), provideHttpClient(withInterceptors([auth]))]

// 2. token without a value
export const API_URL = new InjectionToken<string>("API_URL");                              // no providers -> NG0201 on inject(API_URL)
// fix: give it a default
export const API_URL_SAFE = new InjectionToken<string>("API_URL", { providedIn: "root", factory: () => "/api" });

// 3. unit test missing the provider
beforeEach(() => TestBed.configureTestingModule({
  imports: [ClaimsPageComponent],
  providers: [provideHttpClient(), provideHttpClientTesting()],                            // supply what the component tree injects
}));
```

**Example walkthrough.** Resolution starts from the active injection context. A nearer provider can change which instance a consumer receives without changing the call.

**Official documentation**

- [NG0201](https://angular.dev/errors/NG0201)
- [Angular errors](https://angular.dev/errors)

**Keywords:**
`NG0201, NullInjectorError, providers, providedIn root, InjectionToken, provideHttpClient, TestBed providers`

**Follow-ups:**

-   Why can a service be found in one component but not in another?
-   When is `{ optional: true }` the right answer and when does it hide a bug?

## ng-errors-003 --- What does NG0209 "Invalid multi provider" mean?

**question_id:** `ng-errors-003`\
**topic_id:** `ng-errors`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What does NG0209 "Invalid multi provider" mean, and how do multi providers work?

**Answer**

A token meant to be a **collection** (such as `ENVIRONMENT_INITIALIZER`, `APP_INITIALIZER`, `NG_VALUE_ACCESSOR`, `NG_VALIDATORS`, `HTTP_INTERCEPTORS`) was provided without `multi: true` somewhere, so injecting it returned a single value where an array was expected.

With `multi: true`, every provider for the token **adds** to an array rather than replacing the previous one, which is how plug-in style extension works (all validators, all interceptors, all initializers).

Rules: every provider of that token must set `multi: true`; mixing a multi and a non-multi provider breaks it; and order of registration is the order in the array. Use it for your own extension points (log sinks, feature plug-ins), and otherwise prefer functions such as `provideAppInitializer`/`provideEnvironmentInitializer` (later versions) or `makeEnvironmentProviders`.

**Real-world example** — a plug-in token and the broken variant.

```ts
export interface HealthCheck { name: string; run(): Promise<boolean>; }
export const HEALTH_CHECKS = new InjectionToken<HealthCheck[]>("HEALTH_CHECKS");

providers: [
  { provide: HEALTH_CHECKS, useClass: DbCheck, multi: true },
  { provide: HEALTH_CHECKS, useClass: QueueCheck, multi: true },        // adds to the array
  // { provide: ENVIRONMENT_INITIALIZER, useValue: () => start() },     // BUG: missing multi: true -> NG0209
  { provide: ENVIRONMENT_INITIALIZER, multi: true, useValue: () => inject(Telemetry).start() },
]

@Injectable({ providedIn: "root" })
export class HealthService {
  private checks = inject(HEALTH_CHECKS);                                // HealthCheck[]
  runAll() { return Promise.all(this.checks.map(async c => [c.name, await c.run()] as const)); }
}
```

**Example walkthrough.** Resolution starts from the active injection context. A nearer provider can change which instance a consumer receives without changing the call.

**Official documentation**

- [NG0209](https://angular.dev/errors/NG0209)
- [Angular errors](https://angular.dev/errors)

**Keywords:**
`NG0209, multi provider, ENVIRONMENT_INITIALIZER, APP_INITIALIZER, NG_VALIDATORS, InjectionToken, extension point`

**Follow-ups:**

-   What happens to the provider order when two modules both contribute to the same multi token?
-   How do `makeEnvironmentProviders` and `provideX()` functions help library authors?

## ng-errors-004 --- A template fails with "X is not a known element/property" or "pipe not found". How do you diagnose it?

**question_id:** `ng-errors-004`\
**topic_id:** `ng-errors`\
**difficulty:** `Mid`\
**question_type:** `Scenario`

**Question**

A template fails with NG8001 "is not a known element", NG8002 "can't bind to property", NG0302 "pipe not found" or NG0301 "export not found". How do you diagnose these?

**Answer**

All four mean the template compiler (or runtime) could not match something in the template to a declaration **in scope for that template**. In a standalone component the scope is its own `imports` array; in a module-based app it is the declaring module's `declarations` plus the `imports` of that module, so a component or pipe is not magically visible elsewhere.

Checklist: (1) is the component, directive or pipe **imported** (standalone) or **declared and exported** (module) where used? (2) does the **selector or pipe name** match exactly (case sensitive; custom elements need `CUSTOM_ELEMENTS_SCHEMA`)? (3) for forms, did you import `FormsModule`/`ReactiveFormsModule` (`ngModel`, `formGroup`, `#f="ngForm"` export)? (4) is a property really an **input** (`@Input` or `input()`) rather than a plain DOM property or an attribute needing `[attr.x]`? (5) after adding an import, restart the dev server if it did not refresh.

Avoid silencing the errors with `NO_ERRORS_SCHEMA`, which hides genuine typos.

**Real-world example** — the missing imports and fixes.

```ts
@Component({
  selector: "app-claims",
  standalone: true,
  // imports: [],                                    // empty: all four errors below
  imports: [ReactiveFormsModule, DatePipe, ClaimBadgeComponent],
  template: `
    <form [formGroup]="form">                        <!-- NG8002 without ReactiveFormsModule -->
      <app-claim-badge [status]="s" />               <!-- NG8001 without ClaimBadgeComponent in imports -->
      {{ when | date: 'short' }}                     <!-- NG0302 without DatePipe -->
      <input #m="ngModel" ngModel />                 <!-- NG0301 / NG8003 without FormsModule: export 'ngModel' not found -->
    </form>`,
})
export class ClaimsComponent {}
```

**Official documentation**

- [NG8001: Invalid Element](https://angular.dev/errors/NG8001)
- [NG8002: Invalid Attribute](https://angular.dev/errors/NG8002)
- [NG0302: Pipe Not Found](https://angular.dev/errors/NG0302)

**Keywords:**
`NG8001, NG8002, NG8003, NG0301, NG0302, standalone imports, declarations, exports, CUSTOM_ELEMENTS_SCHEMA, template scope`

**Follow-ups:**

-   Why does a pipe work in one module's templates but not another's?
-   When is `CUSTOM_ELEMENTS_SCHEMA` legitimate?

## ng-errors-005 --- What are NG0300 selector collisions and NG0912 component ID collisions?

**question_id:** `ng-errors-005`\
**topic_id:** `ng-errors`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Scenario`

**Question**

What are NG0300 (selector collision) and NG0912 (component ID collision), and how do you resolve them?

**Answer**

**NG0300**: two or more components match the same element (the same selector), but an element can host only one component, so Angular cannot decide which to instantiate. It usually comes from copy-pasted selectors or an unprefixed selector clashing with a library component (`app-button` versus a third-party `button`). Use a unique app prefix (`app-`, `acme-`) and check imported libraries. **NG0912**: Angular derives an internal component ID from component metadata (selector, host bindings count, input/property names, queries). Two components with near-identical metadata (often a real component and a test double with the same selector) get the same ID, which affects the `_ngcontent-*` style-encapsulation attributes and hydration lookup, so styles or hydrated views can attach to the wrong component. Fix by changing one selector, for example by appending a harmless pseudo-selector such as `:not(.test-stub)` so the metadata differs, or by making the metadata of the two components differ in some other way.

**Real-world example** — a test stub colliding with the real component.

```ts
@Component({ selector: "app-revenue-chart", standalone: true, template: `<canvas></canvas>` })
export class RevenueChartComponent {}

// test helper with the same selector and the same shape -> NG0912 warning
@Component({ selector: "app-revenue-chart", standalone: true, template: `` })
class RevenueChartStub {}

// FIX: make the stub's selector differ with a pseudo-selector (it still matches <app-revenue-chart>)
@Component({ selector: "app-revenue-chart:not(.test-stub)", standalone: true, template: `` })
class RevenueChartStubFixed {}

// NG0300 prevention: every selector gets the project prefix and follows the style guide (kebab-case components, camelCase directives)
```

**Official documentation**

- [NG0300](https://angular.dev/errors/NG0300)
- [NG0912: Component ID generation collision](https://angular.dev/errors/NG0912)

**Keywords:**
`NG0300, NG0912, selector collision, component id, style encapsulation, hydration, selector prefix`

**Follow-ups:**

-   Why does an ID collision matter for style scoping?
-   How do lint rules enforce selector prefixes?

## ng-errors-006 --- What do NG01203 and NG01101 tell you about custom form controls and async validators?

**question_id:** `ng-errors-006`\
**topic_id:** `ng-errors`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

What do NG01203 "No value accessor" and NG01101 "Wrong async validator return type" tell you, and how do you fix them?

**Answer**

**NG01203**: a form directive (`ngModel`, `formControlName`, `[formControl]`) was put on an element or component that has no **`NG_VALUE_ACCESSOR`**, so Angular does not know how to read and write its value. Causes: a custom component control that does not provide the accessor (`providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => X), multi: true }]`); `ngModel` on an invalid element (a `div`) or a **third-party** control without an accessor (use `ngDefaultControl` or write an adapter); forgetting to import the module that declares the control; a test bed that did not import the control. **NG01101**: an async validator was written like a sync one; it must return an **Observable or Promise** that emits `ValidationErrors | null` (and **completes** for observables, because the form waits for completion), and be passed in `asyncValidators`, not `validators`. Also be careful to return `null` for valid, not `undefined` or `false`.

**Real-world example** — a correct async validator and a quick adapter.

```ts
// wrong: sync result in asyncValidators -> NG01101
// asyncValidators: [(c: AbstractControl) => (c.value === "taken" ? { taken: true } : null)]

// right: observable that emits once and completes
export const uniqueEmail = (api: UsersApi): AsyncValidatorFn => control =>
  api.exists(control.value).pipe(map(found => (found ? { taken: true } : null)), take(1), catchError(() => of(null)));

this.fb.control("", { validators: [Validators.email], asyncValidators: [uniqueEmail(this.api)], updateOn: "blur" });

// third-party control without a value accessor: bridge it
// <vendor-slider [(ngModel)]="volume" ngDefaultControl></vendor-slider>   // reads/writes the element's `value` property and `input` event
```

**Official documentation**

- [NG01203](https://angular.dev/errors/NG01203)
- [NG01101: Wrong Async Validator Return Type](https://angular.dev/errors/NG01101)

**Keywords:**
`NG01203, NG01101, NG_VALUE_ACCESSOR, ControlValueAccessor, ngDefaultControl, async validator, AsyncValidatorFn`

**Follow-ups:**

-   Why must an async validator observable complete?
-   Why does the form stay `PENDING` if the validator never emits?

## ng-errors-007 --- What does the NG0506 "NgZone remains unstable" warning mean during hydration?

**question_id:** `ng-errors-007`\
**topic_id:** `ng-errors`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

What does the NG0506 "NgZone remains unstable" warning mean in an SSR app with hydration, and how do you fix it?

**Answer**

Hydration and SSR both wait for the application to become **stable** (`ApplicationRef.isStable`), meaning no pending microtasks or macrotasks in the Angular zone. On the server the HTML is serialized only at that point, and in the browser the post-hydration cleanup of unclaimed DOM nodes starts then.

If a macrotask is created during bootstrap (a `setInterval`, a long `setTimeout`, an endless `requestAnimationFrame` loop, an unfinished subscription or recurring RxJS `interval`/`timer`), the zone stays unstable and after 10 seconds Angular logs NG0506.

Consequences are delayed hydration cleanup and, on the server, slow responses or timeouts. Fix by running recurring work **outside the Angular zone** (`NgZone.runOutsideAngular`), starting it after the app is stable (`afterNextRender` or after `ApplicationRef.isStable` emits true), and using `isPlatformBrowser` to avoid starting browser-only polling on the server.

If your app is intentionally busy for a long time, the warning can be ignored.

**Real-world example** — a polling timer that breaks stability and the fix.

```ts
@Component({ selector: "app-live", standalone: true, template: `{{ count() }}` })
export class LiveComponent {
  count = signal(0);
  private zone = inject(NgZone);

  constructor() {
    // BUG: runs inside the zone during bootstrap, the app never becomes stable (and runs on the server too)
    // setInterval(() => this.count.update(c => c + 1), 1000);

    afterNextRender(() => {                                   // browser only, after the first render
      this.zone.runOutsideAngular(() => {
        setInterval(() => this.zone.run(() => this.count.update(c => c + 1)), 1000);
      });
    });
  }
}
```

**Example walkthrough.** Try updating the value through the signal API. Mutating a field of the same object can leave dependent views unaware of the change.

**Official documentation**

- [NG0506](https://angular.dev/errors/NG0506)
- [Angular errors](https://angular.dev/errors)

**Keywords:**
`NG0506, NgZone unstable, ApplicationRef.isStable, hydration, SSR, macrotask, setInterval, runOutsideAngular, afterNextRender`

**Follow-ups:**

-   Why does SSR need to know when the app is stable?
-   How do you find which task is keeping the zone busy?

## ng-errors-008 --- What causes NG0602 "Disallowed function call inside reactive context"?

**question_id:** `ng-errors-008`\
**topic_id:** `ng-errors`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

What causes NG0602 "Disallowed function call inside reactive context", and how do you fix it?

**Answer**

Signal-based code runs in **reactive contexts**: `computed()` bodies, executing `effect()` functions and template expressions. Those contexts track which signals are read, so they must be **pure**.

Calling APIs that create side effects or new reactive registrations from inside them (creating a new `effect`, scheduling `afterRender`/`afterNextRender`, subscribing in ways that register callbacks) would register a new one **every time** the context re-evaluates, a hidden leak and performance bug, so Angular throws NG0602.

Fixes: create effects and render hooks once, in a **constructor or field initializer** (an injection context), not in methods called from templates; keep `computed` free of side effects; if you really must call such an API from a reactive context, wrap it in `untracked()`, or schedule it to run later outside the context.

Writing to signals inside `computed` is likewise disallowed.

**Real-world example** — wrong and right placements.

```ts
@Component({ selector: "app-x", standalone: true, template: `{{ label() }}` })
export class XComponent {
  value = input.required<number>();

  // BUG: creating an effect inside computed -> NG0602, and it would re-create every evaluation
  // label = computed(() => { effect(() => console.log(this.value())); return `v${this.value()}`; });

  label = computed(() => `v${this.value()}`);                 // pure derivation

  constructor() {
    effect(() => console.log("value changed", this.value())); // effect created once, in the constructor
  }

  openLater() {
    // calling from an event handler (not reactive): fine, but needs an injector outside the constructor
    effect(() => {}, { injector: this.injector });
  }
  private injector = inject(Injector);
}
```

**Example walkthrough.** Change a dependency and read the derived value twice. The first read recomputes if necessary, and the next can reuse the result.

**Official documentation**

- [NG0602](https://angular.dev/errors/NG0602)
- [Angular errors](https://angular.dev/errors)

**Keywords:**
`NG0602, reactive context, computed, effect, untracked, afterRender, signals, side effects, injection context`

**Follow-ups:**

-   Why must `computed` be free of side effects?
-   What does `untracked` do and when is it appropriate?

## ng-errors-009 --- Why does Angular throw NG0910 for iframe bindings and what is the secure alternative?

**question_id:** `ng-errors-009`\
**topic_id:** `ng-errors`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

Why does Angular throw NG0910 for bindings on an `<iframe>`, and how do you write the code securely?

**Answer**

Some `<iframe>` attributes set the security model of the embedded frame: `sandbox`, `allow`, `allowfullscreen`, `referrerpolicy`, `csp` and `fetchpriority`. They must be applied **before** the frame starts navigating to `src` or `srcdoc`; if a binding sets them after, the frame may already be loaded without restrictions (a race).

Therefore Angular requires them to be **static attributes** set at element creation, and throws NG0910 for property bindings, attribute bindings and host bindings on them. If values must vary by condition, render different iframes with `@if`/`@switch`, each with static attributes.

Also keep `src` as a trusted **resource URL** produced from validated input, apply a least-privilege `sandbox`, and combine it with a CSP `frame-src`/`frame-ancestors` policy.

**Real-world example** — a sandboxed embed with conditional variants.

```html
<!-- ERROR NG0910: dynamic sandbox -->
<iframe [sandbox]="policy" [src]="url"></iframe>

<!-- OK: static attributes, branch for variants -->
@if (allowForms) {
  <iframe sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer" [src]="url" title="Payment"></iframe>
} @else {
  <iframe sandbox="allow-scripts" referrerpolicy="no-referrer" [src]="url" title="Preview"></iframe>
}
```

```ts
url = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(this.validatedEmbedUrl()));   // validated against an allow list first
```

**Example walkthrough.** Change a dependency and read the derived value twice. The first read recomputes if necessary, and the next can reuse the result.

**Official documentation**

- [NG0910](https://angular.dev/errors/NG0910)
- [Angular errors](https://angular.dev/errors)

**Keywords:**
`NG0910, iframe, sandbox, security attributes, static attributes, resource URL, CSP, referrerpolicy`

**Follow-ups:**

-   Why must the `sandbox` attribute exist before `src` is set?
-   What does `allow-same-origin` together with `allow-scripts` undo?

## ng-errors-010 --- When are NG0950 and NG0951 thrown, and what does that say about when inputs and queries are available?

**question_id:** `ng-errors-010`\
**topic_id:** `ng-errors`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Scenario`

**Question**

When are NG0950 (required input has no value) and NG0951 (required query has no result) thrown, and what do they teach about timing?

**Answer**

Both come from the signal APIs. **NG0950**: a signal `input.required()` was **read before Angular set it**, typically in the constructor or a field initializer, because inputs are bound after construction.

Inputs are available in `ngOnInit` and later, and always safe inside reactive contexts (templates, `computed`, `effect`) because those re-run when the value arrives. **NG0951**: a `viewChild.required` or `contentChild.required` was read before the query was resolved, or the query matched no node (for example the element is inside a closed `@if`).

View query results exist after the component's template is created (read in `ngAfterViewInit`/`afterNextRender` or later), content queries after the host's view is created; **never in the constructor**.

Fixes: read them in `computed`/`effect`/templates, or in the right lifecycle hook, and use the optional (non-`required`) form with a guard when the element may legitimately be absent.

**Real-world example** — wrong versus right placement.

```ts
@Component({ selector: "app-editor", standalone: true, template: `@if (visible()) { <textarea #area></textarea> }` })
export class EditorComponent {
  doc = input.required<string>();
  visible = input(true);
  area = viewChild<ElementRef<HTMLTextAreaElement>>("area");          // optional: may not exist when @if is false
  mustHave = viewChild.required<ElementRef<HTMLElement>>("anchor");

  // constructor() { console.log(this.doc()); }                        // NG0950: input not set yet
  length = computed(() => this.doc().length);                           // fine: reactive context waits for the value

  constructor() {
    afterNextRender(() => this.area()?.nativeElement.focus());          // queries resolved by now, guard the optional one
  }
  ngOnInit() { console.log(this.doc()); }                              // inputs are available from ngOnInit
}
```

**Example walkthrough.** Change a dependency and read the derived value twice. The first read recomputes if necessary, and the next can reuse the result.

**Official documentation**

- [NG0950](https://angular.dev/errors/NG0950)
- [NG0951: Child query result is required](https://angular.dev/errors/NG0951)

**Keywords:**
`NG0950, NG0951, input.required, viewChild.required, contentChild.required, lifecycle timing, signal queries, afterNextRender`

**Follow-ups:**

-   Why can't a signal input be read in the constructor?
-   When should a query be optional instead of `required`?

## ng-errors-011 --- What do the NG0913 runtime image warnings tell you?

**question_id:** `ng-errors-011`\
**topic_id:** `ng-errors`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What do the NG0913 "runtime performance warnings" about images mean, and how do you act on them?

**Answer**

When `NgOptimizedImage` is used, Angular inspects the rendered images in development and warns about two harmful patterns. **Oversized image**: the downloaded file's intrinsic size is much larger than the size it is displayed at (device-pixel-ratio adjusted, more than about 1200 px too large), which wastes bandwidth and hurts load time; fix by serving a right-sized variant, using an image loader that produces a `srcset`, and setting `sizes`. **Lazy-loaded LCP element**: the largest contentful image has `loading="lazy"`, so the browser delays fetching it until layout is known, which harms Largest Contentful Paint; fix by adding `priority` to that image (eager load, high fetch priority) and lazy loading only below-the-fold images.

Treat the warnings as part of your performance checklist and confirm improvements in Lighthouse or the Performance panel.

**Real-world example** — the fix for both warnings.

```html
<!-- warns: 4000x3000 original shown in a 400x300 slot, and the LCP image is lazy -->
<img src="/img/hero-4000.jpg" width="400" height="300" loading="lazy" />

<!-- fixed -->
<img ngSrc="hero.jpg" width="400" height="300" priority sizes="(max-width: 600px) 100vw, 400px" alt="Our team" />
<img ngSrc="gallery-1.jpg" width="400" height="300" alt="Gallery" />   <!-- lazy by default, below the fold -->
```

**Official documentation**

- [NG0913](https://angular.dev/errors/NG0913)
- [Angular errors](https://angular.dev/errors)

**Keywords:**
`NG0913, NgOptimizedImage, oversized image, LCP, priority, lazy loading, srcset, Core Web Vitals`

**Follow-ups:**

-   How do you decide which image is the LCP element?
-   Why does lazy loading the LCP image slow the page?

## ng-errors-incident-01 --- A template throws while profile data loads

**question_id:** `ng-errors-incident-01`\
**topic_id:** `ng-errors`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A template throws while profile data loads. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
{{profile.name}}
```

**Answer**

**Cause.** The async profile starts undefined.

**Correction.** Render a loading fallback while data is absent.

**Real-world example** — corrected fragment

```typescript
{{profile?.name ?? 'Loading'}}
```

**Regression check** — Delay the response until after initial render. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [NG0200](https://angular.dev/errors/NG0200)

**Keywords:** `Angular Error Reference and Debugging, scenario, data, loads`

**Follow-ups:**

- What changes if the profile request fails?
- How would you isolate this behavior from unrelated browser or network timing?
