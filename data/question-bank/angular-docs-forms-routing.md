# TOPIC --- Angular Forms Deep Dive
**topic_id:** `ng-forms-docs`
**priority:** `Strong`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): template-driven forms, reactive forms, strictly typed forms, form validation. -->

## ng-forms-docs-001 --- How do template-driven forms work internally, and when are they appropriate?

**question_id:** `ng-forms-docs-001`\
**topic_id:** `ng-forms-docs`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

How do template-driven forms work internally (`ngModel`, `ngForm`, `name`), and when are they appropriate?

**Answer**

In a template-driven form the **directives build the model for you**. `FormsModule` adds an implicit `NgForm` to every `<form>`; each control with `ngModel` and a `name` attribute registers an `NgModel` (and a `FormControl` created behind the scenes) with that form, which is why `name` is required inside a form (or use `[ngModelOptions]="{ standalone: true }"`).

Validation is declared with HTML attributes (`required`, `minlength`, `pattern`, `email`) that map to built-in validator directives. Export the state with template variables (`#email="ngModel"`, `#f="ngForm"`) to read `valid`, `touched`, `errors` and `dirty`.

Because the model is built asynchronously after the first change detection, programmatic access is awkward and testing is harder. They suit small, static forms (login, a search box, a quick filter); for dynamic fields, cross-field rules, async validation or complex flows use reactive forms.

Two-way `[(ngModel)]` is convenient but hides data flow, so prefer `[ngModel]` plus `(ngModelChange)` when you need to transform values.

**Real-world example** — a small feedback form with inline validation.

```ts
@Component({
  selector: "app-feedback",
  standalone: true,
  imports: [FormsModule],
  template: `
    <form #f="ngForm" (ngSubmit)="send(f)" novalidate>
      <label for="email">Email</label>
      <input id="email" name="email" type="email" [(ngModel)]="model.email" required email #email="ngModel" />
      @if (email.invalid && (email.dirty || email.touched)) {
        <small role="alert">
          @if (email.errors?.['required']) { Email is required } @else { Enter a valid email }
        </small>
      }
      <textarea name="message" [(ngModel)]="model.message" required minlength="10"></textarea>
      <button [disabled]="f.invalid">Send</button>
    </form>`,
})
export class FeedbackComponent {
  model = { email: "", message: "" };
  send(f: NgForm) { if (f.valid) { /* post model */ f.resetForm(); } }
}
```

**Official documentation**

- [Angular forms](https://angular.dev/guide/forms)

**Keywords:**
`template-driven forms, ngModel, NgForm, name attribute, FormsModule, validation attributes, exportAs, two-way binding`

**Follow-ups:**

-   Why does a control inside a form need a `name`?
-   Why is a template-driven form harder to unit test?

## ng-forms-docs-002 --- What do strictly typed forms give you, and how do FormRecord, setValue and patchValue differ?

**question_id:** `ng-forms-docs-002`\
**topic_id:** `ng-forms-docs`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What do strictly typed reactive forms give you, and how do `FormRecord`, `setValue`, `patchValue` and `getRawValue` differ?

**Answer**

Since Angular 14, `FormControl<T>`, `FormGroup<{...}>` and `FormArray<T>` are generic, so `value`, `setValue`, `patchValue`, `valueChanges` and `controls` are checked by the compiler.

A control's type includes `null` because `reset()` sets it to `null` by default, unless you create it **non-nullable** (`new FormControl('', { nonNullable: true })` or `NonNullableFormBuilder`), where `reset()` restores the initial value. `setValue` requires the **complete** shape and throws on a missing control; `patchValue` accepts a partial object. `form.value` omits **disabled** controls and is `Partial`, whereas `getRawValue()` includes them with the full type.

A `FormRecord` is a group with a **dynamic, homogeneous** set of keys (for example, toggles keyed by a runtime id). The untyped escape hatches (`UntypedFormGroup`, `UntypedFormControl`) exist for incremental migration.

Prefer deriving DTO types from the form with `ReturnType<typeof form.getRawValue>` or a shared interface.

**Real-world example** — a typed group and dynamic checkbox record.

```ts
@Component({ selector: "app-prefs", standalone: true, imports: [ReactiveFormsModule], template: `...` })
export class PrefsComponent {
  private fb = inject(NonNullableFormBuilder);

  form = this.fb.group({
    name: ["", Validators.required],
    age: this.fb.control<number | null>(null),                 // explicitly nullable
    channels: new FormRecord<FormControl<boolean>>({}),         // dynamic keys, all boolean
  });

  constructor() {
    for (const c of ["email", "sms", "push"]) this.form.controls.channels.addControl(c, this.fb.control(false));
    this.form.controls.name.disable();
  }

  load(dto: { name: string; age: number | null }) {
    this.form.patchValue(dto);                                  // partial is fine
    // this.form.setValue({ name: "x" });                      // compile error: setValue needs the whole shape
  }

  save() {
    const raw = this.form.getRawValue();                        // includes the disabled `name`, fully typed
    const withoutDisabled = this.form.value;                    // `name` missing: Partial<...>
  }
}
```

**Example walkthrough.** A control stores both a value and interaction state. Compare the value, touched flag and validity separately after each operation.

**Official documentation**

- [Angular forms](https://angular.dev/guide/forms)

**Keywords:**
`typed forms, FormRecord, nonNullable, setValue, patchValue, getRawValue, disabled controls, UntypedFormGroup`

**Follow-ups:**

-   Why is `form.value.name` possibly `undefined` even when the control exists?
-   When would you pick `FormRecord` over `FormArray`?

## ng-forms-docs-003 --- How do valueChanges, statusChanges, updateOn and server-side errors fit into form validation?

**question_id:** `ng-forms-docs-003`\
**topic_id:** `ng-forms-docs`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do `valueChanges`, `statusChanges`, `updateOn` and server-side errors fit into reactive form validation?

**Answer**

Every control exposes `valueChanges` and `statusChanges` observables (`VALID`, `INVALID`, `PENDING`, `DISABLED`), which you use for derived fields, autosave and dependent validation; add `debounceTime`, `distinctUntilChanged` and `takeUntilDestroyed`, and avoid triggering a cascade by passing `{ emitEvent: false }` when updating from within a subscription. `updateOn: 'blur' | 'submit'` delays when the control's value and validity update, reducing noise and async validator calls.

Validators are pure functions returning `ValidationErrors | null`; `setValidators` plus `updateValueAndValidity()` change rules dynamically (for example, make a field required only when a checkbox is ticked). **Server errors** (a 400/422 `ProblemDetails.errors` object or 409) should be copied onto the matching controls with `setErrors`, so the same template can display them, and cleared when the user edits the field.

Show errors only after interaction (`touched`/`dirty`) or on submit, and remember that a pending async validator keeps the form `PENDING`, not invalid.

**Real-world example** — conditional validation plus mapping server validation errors.

```ts
constructor() {
  this.form.controls.contactByPhone.valueChanges.pipe(takeUntilDestroyed()).subscribe(on => {
    const phone = this.form.controls.phone;
    phone.setValidators(on ? [Validators.required, Validators.pattern(/^\+?\d{8,15}$/)] : []);
    phone.updateValueAndValidity({ emitEvent: false });
  });
}

submit() {
  if (this.form.invalid) { this.form.markAllAsTouched(); return; }
  this.api.create(this.form.getRawValue()).subscribe({
    error: (e: HttpErrorResponse) => {
      const errors = (e.error?.errors ?? {}) as Record<string, string[]>;       // ASP.NET Core ValidationProblemDetails
      for (const [field, messages] of Object.entries(errors)) {
        const control = this.form.get(field.charAt(0).toLowerCase() + field.slice(1));
        control?.setErrors({ server: messages.join(" ") });                        // shown by the template, cleared when the value changes
      }
    },
  });
}
```

**Official documentation**

- [Angular forms](https://angular.dev/guide/forms)

**Keywords:**
`valueChanges, statusChanges, updateOn, setValidators, updateValueAndValidity, setErrors, server validation, ProblemDetails, PENDING`

**Follow-ups:**

-   What does `emitEvent: false` prevent?
-   Why do server errors on a control disappear when the user edits it?


## ng-forms-docs-incident-01 --- A disabled account number disappears on submit

**question_id:** `ng-forms-docs-incident-01`\
**topic_id:** `ng-forms-docs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A disabled account number disappears on submit. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
const dto=form.value;
```

**Answer**

**What happens.** In Angular reactive forms, `FormGroup.value` leaves out disabled controls. The account number field is disabled so the user can't edit it, so `form.value` has no `accountNumber` and the saved or exported DTO is missing it. The server may then null the column or reject the request.

**Fix.** Use `form.getRawValue()` when you need every control's value, including disabled ones, for display, export or building a full DTO. For an update API, though, it is usually better not to send server-owned or read-only fields at all. The server loads the account from the route ID and the authenticated user, and ignores any client-sent ownership fields.

**Watch for.** Don't "fix" this by making the field `readonly` in HTML while it stays enabled, because then it is still part of `value` and still editable through dev tools. Server ownership checks still apply. The check: disable the control, call the submit handler, and assert the DTO contains the account number.

**Real-world example** — corrected fragment

```typescript
const dto=form.getRawValue();
```

**Regression check** — Disable account and compare both shapes. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular forms](https://angular.dev/guide/forms)

**Keywords:** `Angular Forms Deep Dive, scenario, disappears, submit`

**Follow-ups:**

- What changes if the server must ignore disabled identifiers?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular Router Deep Dive
**topic_id:** `ng-routing-docs`
**priority:** `Strong`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): routing overview, common routing tasks, router reference, custom URL matchers. -->

## ng-routing-docs-001 --- How do routerLink, routerLinkActive, relative navigation, redirects and wildcard routes work?

**question_id:** `ng-routing-docs-001`\
**topic_id:** `ng-routing-docs`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do `routerLink`, `routerLinkActive`, relative navigation, redirects and wildcard routes work?

**Answer**

Routes are matched **in order, first match wins**, so specific routes must precede generic ones, and the wildcard `**` goes last (a 404 page). A redirect needs `pathMatch: 'full'` for the empty path, otherwise `''` matches every URL as a prefix. `routerLink` builds a URL from a link parameters array and works with **absolute** (`'/claims'`) and **relative** paths (`'../edit'` relative to the current route, or `relativeTo` in `router.navigate`); use `routerLink` on `<a>` elements so you keep middle-click, accessibility and SEO. `routerLinkActive` toggles CSS classes when a link's route is active (use `[routerLinkActiveOptions]="{ exact: true }"` for the home link) and `ariaCurrentWhenActive="page"` exposes the state to assistive technology. Imperative navigation uses `router.navigate([...], { queryParams })` or `navigateByUrl`, and both return a promise that resolves to whether navigation succeeded. Use `title` in route config for per-page document titles.

**Real-world example** — nav menu and routes with redirect, nesting and wildcard.

```ts
export const routes: Routes = [
  { path: "", pathMatch: "full", redirectTo: "claims" },
  { path: "claims", title: "Claims", loadComponent: () => import("./claims/claims.page").then(m => m.ClaimsPage) },
  { path: "claims/:id", title: "Claim", loadComponent: () => import("./claims/claim-detail.page").then(m => m.ClaimDetailPage),
    children: [
      { path: "", pathMatch: "full", redirectTo: "overview" },
      { path: "overview", component: ClaimOverviewComponent },
      { path: "documents", component: ClaimDocumentsComponent },
    ] },
  { path: "**", title: "Not found", component: NotFoundComponent },          // always last
];

// template
// <nav>
//   <a routerLink="/claims" routerLinkActive="active" ariaCurrentWhenActive="page">Claims</a>
//   <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
// </nav>
// inside ClaimDetail: <a routerLink="../documents">Documents</a>  (relative to the current route)
```

**Official documentation**

- [Angular routing](https://angular.dev/guide/routing)

**Keywords:**
`routerLink, routerLinkActive, pathMatch full, redirectTo, wildcard route, relative navigation, route order, title strategy`

**Follow-ups:**

-   Why does `{ path: '', redirectTo: 'claims' }` without `pathMatch: 'full'` cause an infinite redirect?
-   How is `routerLink` with a relative path resolved?

## ng-routing-docs-002 --- PathLocationStrategy or HashLocationStrategy: how do you choose and deploy?

**question_id:** `ng-routing-docs-002`\
**topic_id:** `ng-routing-docs`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What is the difference between `PathLocationStrategy` and `HashLocationStrategy`, and what does a deployment need so deep links work?

**Answer**

The default **path** strategy uses the HTML5 History API and clean URLs (`/claims/42`), requires `<base href="/">` in `index.html` so relative asset and route URLs resolve, and needs the **server to fall back to `index.html`** for any path that is not a file; otherwise refreshing or opening a deep link returns 404.

The **hash** strategy (`withHashLocation()`) puts routes after `#` (`/#/claims/42`), so the server only ever serves `/` and needs no rewrite rule, at the cost of ugly URLs, weaker SEO and conflicts with in-page anchors.

Choose path by default and hash only when you cannot control the server (static file shares, embedded hosts). If the app is served under a sub-path (`/portal/`), set `--base-href` or `APP_BASE_HREF`.

With SSR the server renders the route and fallback rules are handled by the server framework.

**Real-world example** — configuration and ASP.NET Core SPA fallback.

```ts
// default (path)
provideRouter(routes);
// hash (no server rewrite required)
provideRouter(routes, withHashLocation());
// served from /portal/
// ng build --base-href /portal/
```

```csharp
var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapControllers();                            // /api/* handled first
app.MapFallbackToFile("index.html");             // every other path -> SPA (deep links work)
```

**Official documentation**

- [Angular routing](https://angular.dev/guide/routing)

**Keywords:**
`PathLocationStrategy, HashLocationStrategy, base href, deep link, History API, server fallback, withHashLocation, MapFallbackToFile`

**Follow-ups:**

-   Why does a refresh on `/claims/42` return 404 without a fallback rule?
-   How do API routes avoid being swallowed by the SPA fallback?

## ng-routing-docs-003 --- How do router events, scroll restoration and secondary (named) outlets work?

**question_id:** `ng-routing-docs-003`\
**topic_id:** `ng-routing-docs`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do router events, scroll restoration and named (auxiliary) outlets work, and what do you use them for?

**Answer**

The router publishes a stream of events (`NavigationStart`, `RoutesRecognized`, `GuardsCheckStart/End`, `ResolveStart/End`, `NavigationEnd`, `NavigationCancel`, `NavigationError`, `Scroll`) that you subscribe to for page-view analytics, progress bars, title updates and error reporting; filter by event class and clean up with `takeUntilDestroyed`. `withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })` scrolls to top on navigation, restores the position on back/forward, and supports `#fragment` links. **Secondary outlets** (`<router-outlet name="sidebar">`) render an independent route in parallel to the primary one, addressed in the URL with parentheses (`/claims(sidebar:help)`) and navigated with `outlets: { sidebar: [...] }`; they suit persistent side panels, but add URL complexity so use them sparingly. `RouteReuseStrategy` can cache component instances for tabbed navigation, and `withNavigationErrorHandler` or `NavigationError` handlers can redirect to an error page.

**Real-world example** — a navigation progress signal and scroll restoration.

```ts
provideRouter(routes,
  withInMemoryScrolling({ scrollPositionRestoration: "enabled", anchorScrolling: "enabled" }),
  withNavigationErrorHandler(e => console.error("Navigation failed", e.url, e.error)),
);

@Injectable({ providedIn: "root" })
export class NavigationState {
  readonly navigating = toSignal(
    inject(Router).events.pipe(
      filter(e => e instanceof NavigationStart || e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError),
      map(e => e instanceof NavigationStart),
    ),
    { initialValue: false },
  );
}

// secondary outlet: <router-outlet name="help" /> ; open it:
// this.router.navigate([{ outlets: { help: ["tips"] } }]);   // URL: /claims(help:tips)
```

**Official documentation**

- [Angular routing](https://angular.dev/guide/routing)

**Keywords:**
`router events, NavigationEnd, scroll restoration, anchorScrolling, named outlets, auxiliary routes, RouteReuseStrategy, withNavigationErrorHandler`

**Follow-ups:**

-   Which router events fire when a guard cancels navigation?
-   When would you implement a custom `RouteReuseStrategy`?

## ng-routing-docs-004 --- How do you create a custom URL matcher for non-standard URL patterns?

**question_id:** `ng-routing-docs-004`\
**topic_id:** `ng-routing-docs`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you create a custom URL matcher (`UrlMatcher`) for URL patterns that path strings cannot express?

**Answer**

A route normally matches by a `path` string with `:params`. When the pattern depends on a **shape** (for example `/@username`, a numeric id versus a slug, or a file-system-like multi-segment path), supply a `matcher` function instead of `path`.

It receives the array of unmatched URL segments (and the group and route) and returns `null` for "no match" or a `UrlMatchResult` with `consumed` segments and named `posParams`, which become route params as usual.

Matching is still first-match-wins, so place the custom route in order; keep the logic cheap and pure (it runs on every navigation attempt) and validate the shape rather than just consuming everything.

Matchers are a clean alternative to a catch-all route plus manual parsing, and they work with lazy loading and guards.

**Real-world example** — matching `/@jane` as a profile route.

```ts
export const profileMatcher: UrlMatcher = (segments: UrlSegment[]) => {
  if (segments.length === 1 && /^@[\w.-]{2,30}$/.test(segments[0].path)) {
    return {
      consumed: segments,
      posParams: { username: new UrlSegment(segments[0].path.slice(1), {}) },    // exposed as the `username` param
    };
  }
  return null;
};

export const routes: Routes = [
  { matcher: profileMatcher, loadComponent: () => import("./profile.page").then(m => m.ProfilePage) },
  { path: "claims", component: ClaimsPageComponent },
  { path: "**", component: NotFoundComponent },
];

// ProfilePage: username = input.required<string>();   (with withComponentInputBinding)
// <a [routerLink]="['/@jane']">Jane</a>   // generated link uses the segment, e.g. /@jane
```

**Official documentation**

- [Angular routing](https://angular.dev/guide/routing)

**Keywords:**
`UrlMatcher, UrlMatchResult, posParams, custom route matching, UrlSegment, route order, parameter extraction`

**Follow-ups:**

-   How do you build a `routerLink` for a route that uses a custom matcher?
-   Why must a matcher return `null` rather than throw when the URL does not fit?

## ng-routing-docs-incident-01 --- A routed profile keeps the previous ID

**question_id:** `ng-routing-docs-incident-01`\
**topic_id:** `ng-routing-docs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A routed profile keeps the previous ID. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
this.route.snapshot.paramMap.get('id')
```

**Answer**

**What happens.** Navigating from `/profile/1` to `/profile/2` matches the same route, so the router *reuses* the component instance. `ngOnInit` doesn't run again, and code that read `route.snapshot.paramMap` once keeps ID 1. The URL says 2 while the page shows 1.

**Fix.** Subscribe to the parameter stream and switch to the new request: `route.paramMap.pipe(map(p => p.get('id')!), switchMap(id => load(id)))`. `switchMap` cancels the previous in-flight request so a slow response for 1 can't overwrite 2. Alternatively enable `withComponentInputBinding()` and take `id` as an input, then react to the input change.

**Watch for.** Using `snapshot` is fine when the component is never reused for a different parameter, but that is easy to break later. Unsubscribe with `takeUntilDestroyed()` or the async pipe. The check: in a router test, navigate to 1 and then 2 and assert the loader was called with `2` and the view shows profile 2.

**Real-world example** — corrected fragment

```typescript
this.route.paramMap.pipe(switchMap(p=>load(p.get('id')!)))
```

**Regression check** — Navigate from profile 1 to 2 without destroying the component. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular routing](https://angular.dev/guide/routing)

**Keywords:** `Angular Router Deep Dive, scenario, keeps, previous`

**Follow-ups:**

- What changes if the route parameter disappears?
- How would you isolate this behavior from unrelated browser or network timing?
