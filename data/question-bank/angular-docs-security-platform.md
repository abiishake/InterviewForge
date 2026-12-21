# TOPIC --- Angular Security and Accessibility
**topic_id:** `ng-security`
**priority:** `Core`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): security, HTTP XSRF protection, accessibility. -->

## ng-security-001 --- How does Angular protect against XSS, and when is bypassSecurityTrust safe to use?

**question_id:** `ng-security-001`\
**topic_id:** `ng-security`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How does Angular protect against cross-site scripting (XSS), and when is `bypassSecurityTrust*` safe to use?

**Answer**

Angular treats **all values as untrusted** by default. Whenever a value is bound into the DOM (interpolation, property or attribute bindings) it is escaped or **sanitized** according to its **security context**: HTML (`[innerHTML]`), Style, URL (`href`, `src` of links), and Resource URL (`<iframe src>`, `<script src>`), where resource URLs are never sanitized and must be trusted explicitly.

Sanitization removes dangerous constructs such as `<script>`, `onerror=` and `javascript:` URLs, and in dev mode it logs a warning when it changes something. `DomSanitizer.bypassSecurityTrustHtml/Style/Script/Url/ResourceUrl` tells Angular that you have verified the value; use it only for values you build yourself from a **validated allow list**, never for user or API input, and match the method to the context.

Avoid direct DOM access (`nativeElement.innerHTML`), which bypasses sanitization. Angular does not replace server-side validation and output encoding, and does not cover authentication and authorization.

**Real-world example** — rendering sanitized rich text from the API, and allowing an embedded video only from a known host.

```ts
@Component({
  selector: "app-article",
  standalone: true,
  template: `
    <div [innerHTML]="article().bodyHtml"></div>              <!-- sanitized automatically -->
    <iframe [src]="videoUrl()" title="Video" width="560" height="315"></iframe>`,
})
export class ArticleComponent {
  private sanitizer = inject(DomSanitizer);
  article = input.required<{ bodyHtml: string; videoId: string }>();

  videoUrl = computed(() => {
    const id = this.article().videoId;
    if (!/^[\w-]{6,20}$/.test(id)) return null;                // validate against an allow list first
    return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube-nocookie.com/embed/${id}`);
  });
}
// Anti-pattern: this.sanitizer.bypassSecurityTrustHtml(userComment)   -> stored XSS
```

**Official documentation**

- [Angular security](https://angular.dev/best-practices/security)

**Keywords:**
`XSS, sanitization, security context, DomSanitizer, bypassSecurityTrust, innerHTML, resource URL, untrusted values`

**Follow-ups:**

-   Why is binding `[innerHTML]` safe but `nativeElement.innerHTML = value` not?
-   Why must resource URLs be explicitly trusted rather than sanitized?

## ng-security-002 --- What is template injection, and how do CSP and Trusted Types add defense in depth?

**question_id:** `ng-security-002`\
**topic_id:** `ng-security`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What is template injection in Angular, and how do Content Security Policy (CSP) and Trusted Types add defense in depth?

**Answer**

Angular templates are treated as **trusted, executable code**, unlike bound values. If an attacker can influence template source (for example by concatenating user input into a template string compiled at runtime with the JIT compiler), they can execute arbitrary expressions, so never build templates from user input and ship **AOT** builds in production.

As defense in depth, a **Content Security Policy** (a response header) restricts where scripts, styles and frames may load from and blocks inline script execution, limiting the damage of any XSS bug; Angular supports nonce-based CSP through the `CSP_NONCE` token or the `ngCspNonce` attribute on the root element for inline styles it adds. **Trusted Types** (`require-trusted-types-for 'script'`) forces dangerous DOM sinks to accept only values created by approved policies, and Angular's sanitizer integrates with them under the `angular` policy name.

Together with `HttpOnly` cookies and sanitized server output these layers make an XSS bug much harder to exploit.

**Real-world example** — a CSP header and nonce wiring.

```ts
// ASP.NET Core middleware: Content-Security-Policy header (nonce generated per response)
// Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{nonce}'; style-src 'self' 'nonce-{nonce}';
//   require-trusted-types-for 'script'; trusted-types angular angular#bundler; frame-ancestors 'none'

// index.html: <app-root ngCspNonce="{nonce}"></app-root>
// or provide it programmatically:
bootstrapApplication(AppComponent, {
  providers: [{ provide: CSP_NONCE, useValue: window.__nonce }],
});

// Never:
// const tpl = `<div>${userInput}</div>`; compileTemplate(tpl);   // template injection
```

**Official documentation**

- [Angular security](https://angular.dev/best-practices/security)

**Keywords:**
`template injection, AOT, Content Security Policy, CSP nonce, Trusted Types, defense in depth, JIT`

**Follow-ups:**

-   Why does an inline-style CSP require a nonce with Angular component styles?
-   Where else besides the SPA do you enforce XSS defenses (server output encoding, headers)?

## ng-security-003 --- How does Angular's built-in XSRF protection work, and what are its limits?

**question_id:** `ng-security-003`\
**topic_id:** `ng-security`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How does `HttpClient`'s built-in XSRF protection work, and what are its limits?

**Answer**

`HttpClient` implements the **client half** of the double-submit cookie pattern. The server sets a JavaScript-readable cookie (default `XSRF-TOKEN`) on page load or the first GET, and an interceptor copies it into the `X-XSRF-TOKEN` header on **mutating requests** (POST, PUT, DELETE, PATCH).

The server compares header and cookie (or validates the token against the session), proving the request came from code running on the same origin, since a cross-site attacker cannot read the cookie.

Limits: it is **not sent on GET/HEAD** and **not sent to absolute URLs** (so an SPA that calls an API on another origin by full URL gets no header unless you add it yourself or proxy through the same origin); the backend must issue and validate the token (ASP.NET Core antiforgery); cookie and header names can be changed with `withXsrfConfiguration`; give each app on the same domain a distinct cookie name; and it complements `SameSite` cookies rather than replacing them.

**Real-world example** — custom names for ASP.NET Core antiforgery and an interceptor for an absolute API URL.

```ts
// app.config.ts
provideHttpClient(
  withXsrfConfiguration({ cookieName: "XSRF-TOKEN", headerName: "X-XSRF-TOKEN" }),
  withInterceptors([crossOriginXsrf]),
);

// Absolute URL requests are skipped by the built-in interceptor: add the header manually
export const crossOriginXsrf: HttpInterceptorFn = (req, next) => {
  const isMutating = !["GET", "HEAD"].includes(req.method);
  if (!isMutating || !req.url.startsWith("https://api.example.com")) return next(req);
  const token = inject(HttpXsrfTokenExtractor).getToken();   // reads the XSRF-TOKEN cookie (must be readable by the SPA's origin)
  return next(req.clone({ setHeaders: { "X-XSRF-TOKEN": token ?? "" }, withCredentials: true }));
};
```

**Official documentation**

- [Angular security](https://angular.dev/best-practices/security)

**Keywords:**
`XSRF, CSRF, XSRF-TOKEN, X-XSRF-TOKEN, withXsrfConfiguration, double submit cookie, SameSite, antiforgery, absolute URL`

**Follow-ups:**

-   Why is the XSRF cookie intentionally not `HttpOnly` while the session cookie is?
-   Is XSRF protection needed when you use a bearer token in the `Authorization` header?

## ng-security-004 --- What are the essentials of building an accessible Angular application?

**question_id:** `ng-security-004`\
**topic_id:** `ng-security`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What are the essentials of building an accessible Angular application?

**Answer**

Start with **semantic native elements** (`button`, `a`, `label`, `table`, `nav`, headings) because they provide keyboard behavior and roles for free, and add **ARIA** only where native elements cannot express the pattern, using `[attr.aria-*]` bindings (ARIA attributes are attributes, not properties).

Make everything keyboard operable with a logical tab order, visible focus, and no keyboard traps; manage **focus** explicitly on route changes and when opening or closing dialogs (move focus to the heading or dialog, and return it on close); announce dynamic updates with live regions (`aria-live`) or the CDK `LiveAnnouncer`; label every form control and associate error messages with `aria-describedby`; provide text alternatives for images; keep sufficient color contrast; respect reduced-motion preferences; and give links descriptive text, and use `routerLink` on `<a>` elements (not on `div`s) so the active-link state can be exposed with `routerLinkActive` and `ariaCurrentWhenActive`.

Test with automated checks (axe, lint rules) and manually with a keyboard and screen reader. Angular CDK `a11y` utilities (`FocusTrap`, `FocusMonitor`, `ListKeyManager`) and Angular Material components already follow these patterns.

**Real-world example** — an accessible validation message and a route-change focus handler.

```ts
@Component({
  selector: "app-email-field",
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <label for="email">Email</label>
    <input id="email" type="email" [formControl]="control"
           [attr.aria-invalid]="control.invalid && control.touched"
           [attr.aria-describedby]="control.invalid && control.touched ? 'email-error' : null" />
    @if (control.invalid && control.touched) { <p id="email-error" role="alert">Enter a valid email address.</p> }`,
})
export class EmailFieldComponent { control = new FormControl("", { nonNullable: true, validators: [Validators.required, Validators.email] }); }

// move focus to the main heading after navigation so screen reader users know the page changed
router.events.pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed())
  .subscribe(() => document.querySelector<HTMLElement>("h1")?.focus());   // h1 needs tabindex="-1"
```

**Official documentation**

- [Angular security](https://angular.dev/best-practices/security)

**Keywords:**
`accessibility, a11y, ARIA, focus management, keyboard navigation, LiveAnnouncer, semantic HTML, aria-describedby, CDK a11y`

**Follow-ups:**

-   Why does a single-page app need to manage focus on navigation?
-   When is `role="alert"` appropriate versus `aria-live="polite"`?


## ng-security-incident-01 --- Customer markup bypasses template protection

**question_id:** `ng-security-incident-01`\
**topic_id:** `ng-security`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Customer markup bypasses template protection. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```html
this.html=sanitizer.bypassSecurityTrustHtml(comment);
```

**Answer**

**What happens.** Angular sanitizes values bound to `[innerHTML]`, but `bypassSecurityTrustHtml` tells it to skip that step. Passing a customer's comment through it means any `<img onerror=...>` or `<script>`-equivalent payload runs in other users' sessions. That is stored XSS, with access to their tokens and any action they can perform.

**Fix.** Comments are text, so render them as text: `{{ comment }}` interpolation escapes everything. If you genuinely need formatting, accept a restricted format (Markdown), convert it on the server, and sanitize with an allow-list (or let Angular's sanitizer handle `[innerHTML]` without a bypass). Keep a Content Security Policy as defence in depth.

**Watch for.** Use the `bypassSecurityTrust*` APIs only for values your own code controls, never for user, CMS or third-party data, and review every use. The check: render a comment containing `<img src=x onerror="window.pwned=1">` and assert the text appears literally and `window.pwned` is undefined.

**Real-world example** — corrected fragment

```html
<p>{{comment}}</p>
```

**Regression check** — Render literal angle brackets and check textContent. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular security](https://angular.dev/best-practices/security)

**Keywords:** `Angular Security and Accessibility, scenario, template, protection`

**Follow-ups:**

- What changes if the comment must support limited formatting?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular i18n, Animations, Service Workers and Platform Features
**topic_id:** `ng-platform`
**priority:** `Useful`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): i18n, animations, route animations, service workers, web workers, NgOptimizedImage, hydration, prerendering. -->

## ng-platform-001 --- How does Angular's built-in internationalization (i18n) workflow work?

**question_id:** `ng-platform-001`\
**topic_id:** `ng-platform`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How does Angular's built-in internationalization (i18n) workflow work, and how does it differ from runtime libraries?

**Answer**

Angular's i18n is **compile-time**: you mark text with the `i18n` attribute (or `$localize` in code), run `ng extract-i18n` to produce a translation source file (XLIFF or XMB/ARB/JSON), send it to translators, and then build **one application bundle per locale**, configured under `i18n.locales` in `angular.json`.

Each locale's bundle has the translations merged in, so there is no runtime lookup cost and no flash of untranslated content, at the price of multiple builds and deployments (served by path or subdomain).

Use ICU expressions (`plural`, `select`) for grammar, custom IDs (`@@claimTitle`) so edits to the English text do not invalidate translations, and the locale-aware pipes (`date`, `currency`, `number`) which format using `LOCALE_ID`.

When users must switch language without reloading, or translations come from a CMS, a runtime library such as ngx-translate or Transloco is the better fit.

**Real-world example** — marked text, plural and a locale build configuration.

```html
<h1 i18n="@@claimsTitle|Page heading for the claims list">Claims</h1>
<span i18n>Updated {minutes, plural, =0 {just now} =1 {one minute ago} other {{{minutes}} minutes ago}}</span>
<img [src]="logo" i18n-alt alt="Company logo" />
```

```json
{
  "i18n": { "sourceLocale": "en-US", "locales": { "fr": { "translation": "src/locale/messages.fr.xlf" } } },
  "build": { "configurations": { "fr": { "localize": ["fr"] } } }
}
```

```powershell
ng extract-i18n --output-path src/locale
ng build --localize
```

**Official documentation**

- [Angular rendering](https://angular.dev/guide/ssr)

**Keywords:**
`i18n, localization, $localize, ICU expression, plural, XLIFF, ng extract-i18n, LOCALE_ID, per-locale build, ngx-translate`

**Follow-ups:**

-   What are the trade-offs between compile-time and runtime translation?
-   How do you keep translations stable when developers reword the source text?

## ng-platform-002 --- How do Angular animations work, and how do you animate route changes responsibly?

**question_id:** `ng-platform-002`\
**topic_id:** `ng-platform`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do Angular animations (`@angular/animations`) work, and how do you animate route changes responsibly?

**Answer**

You enable them with `provideAnimations()` (or `provideAnimationsAsync()`, or `provideNoopAnimations()` for tests), define a named **trigger** with **states** and **transitions** in the component metadata, and bind it with `[@name]="state"` or `@name`. `transition(':enter')` and `':leave'` animate elements being added or removed (works with `@if`/`@for`), `query()`, `stagger()`, `group()` and `sequence()` choreograph children, `animateChild()` lets a parent coordinate nested triggers, and animations can be reusable via `animation()` and `useAnimation()`.

Route transitions are triggered by exposing the active route's `data` to a trigger bound on the `<router-outlet>` wrapper. Keep animations short, animate `transform` and `opacity` (cheap, GPU-friendly), respect `prefers-reduced-motion`, and never convey information only through animation.

For simple cases plain CSS transitions can replace the animations package.

**Real-world example** — fade and slide for list items entering and leaving, and a route transition.

```ts
@Component({
  selector: "app-notifications",
  standalone: true,
  animations: [
    trigger("item", [
      transition(":enter", [style({ opacity: 0, transform: "translateY(-8px)" }), animate("150ms ease-out", style({ opacity: 1, transform: "none" }))]),
      transition(":leave", [animate("120ms ease-in", style({ opacity: 0, height: 0 }))]),
    ]),
    trigger("routeFade", [transition("* <=> *", [query(":enter", [style({ opacity: 0 }), animate("200ms", style({ opacity: 1 }))], { optional: true })])]),
  ],
  template: `@for (n of items(); track n.id) { <div @item>{{ n.text }}</div> }`,
})
export class NotificationsComponent { items = input.required<{ id: string; text: string }[]>(); }

// app.component.html: <div [@routeFade]="outlet.isActivated ? outlet.activatedRouteData['animation'] : ''"><router-outlet #outlet="outlet" /></div>
```

**Official documentation**

- [Angular rendering](https://angular.dev/guide/ssr)

**Keywords:**
`Angular animations, trigger, transition, :enter, :leave, query, stagger, route animations, provideAnimations, reduced motion`

**Follow-ups:**

-   Why do animations need `provideAnimations()` and what does the Noop variant do in tests?
-   Which CSS properties are cheap to animate?

## ng-platform-003 --- How do Angular service workers support offline use and updates?

**question_id:** `ng-platform-003`\
**topic_id:** `ng-platform`\
**difficulty:** `Senior`\
**question_type:** `Practical / Design`

**Question**

How does the Angular service worker (`@angular/service-worker`) support offline use and application updates?

**Answer**

`ng add @angular/pwa` adds the service worker, a web manifest and registration. The worker is **data-driven** by `ngsw-config.json`: `assetGroups` (the app shell and static assets, with `prefetch` or `lazy` install mode) and `dataGroups` (API responses with a strategy `freshness` or `performance`, `maxAge`, `maxSize`, `timeout`).

At build time a manifest with file hashes is produced, so each deployment is a distinct **version**; the worker downloads the new version in the background and keeps serving the old one until the page reloads, which can cause a mismatched client and API.

Use `SwUpdate` (`versionUpdates`, `checkForUpdate`, `activateUpdate`) to prompt the user to reload, and `SwPush` for push notifications. Operational notes: the worker only works over HTTPS, it is registered only in production builds, a bad deployment can be sticky (provide a kill switch by publishing `safety-worker.js`/unregistering), do not cache authenticated or personal API responses carelessly, and always serve `ngsw.json` and `index.html` without long-lived caching.

**Real-world example** — a "new version available" prompt and a data group for reference data.

```ts
@Injectable({ providedIn: "root" })
export class UpdateService {
  constructor() {
    const sw = inject(SwUpdate);
    if (!sw.isEnabled) return;
    sw.versionUpdates.pipe(
      filter((e): e is VersionReadyEvent => e.type === "VERSION_READY"),
      takeUntilDestroyed(),
    ).subscribe(() => { if (confirm("A new version is available. Reload?")) location.reload(); });
    interval(30 * 60_000).pipe(takeUntilDestroyed()).subscribe(() => sw.checkForUpdate());
  }
}
```

```json
{
  "dataGroups": [{
    "name": "lookups",
    "urls": ["/api/lookups/**"],
    "cacheConfig": { "strategy": "freshness", "maxSize": 50, "maxAge": "1d", "timeout": "3s" }
  }]
}
```

**Official documentation**

- [Angular rendering](https://angular.dev/guide/ssr)

**Keywords:**
`service worker, PWA, ngsw-config.json, SwUpdate, SwPush, asset groups, data groups, offline, cache strategy, app update`

**Follow-ups:**

-   Why can the old app version keep running against a newer API after a deployment?
-   When is a `freshness` strategy better than `performance`?

## ng-platform-004 --- When and how do you use web workers in an Angular application?

**question_id:** `ng-platform-004`\
**topic_id:** `ng-platform`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

When and how do you use web workers in an Angular application?

**Answer**

Web workers run JavaScript on a background thread, so CPU-heavy work (parsing a large CSV or JSON, image processing, crypto, diffing, sorting millions of rows) does not freeze the UI and change detection.

Generate one with `ng generate web-worker <location>`, which configures the project (a `tsconfig.worker.json`) and creates the worker file and a usage snippet. Communication is by **message passing** (`postMessage` and `onmessage`) using the structured-clone algorithm; transferable objects such as `ArrayBuffer` move without copying.

Workers cannot access the DOM, `window` or Angular services (they run in a separate global scope), so keep them for pure computation and wrap them in a service that exposes an observable or promise.

Always terminate them when done, and guard `typeof Worker !== 'undefined'` for SSR.

**Real-world example** — parse a large import file off the main thread.

```ts
// csv.worker.ts
addEventListener("message", ({ data }: MessageEvent<{ text: string }>) => {
  const rows = data.text.split("\n").map(line => line.split(","));
  postMessage({ rows });
});

// csv.service.ts
@Injectable({ providedIn: "root" })
export class CsvService {
  parse(text: string): Promise<string[][]> {
    if (typeof Worker === "undefined") return Promise.resolve(text.split("\n").map(l => l.split(",")));   // SSR / fallback
    return new Promise((resolve, reject) => {
      const worker = new Worker(new URL("./csv.worker", import.meta.url), { type: "module" });
      worker.onmessage = ({ data }) => { resolve(data.rows); worker.terminate(); };
      worker.onerror = e => { reject(e); worker.terminate(); };
      worker.postMessage({ text });
    });
  }
}
```

**Official documentation**

- [Angular rendering](https://angular.dev/guide/ssr)

**Keywords:**
`web worker, postMessage, structured clone, transferable, background thread, ng generate web-worker, main thread, CPU-bound`

**Follow-ups:**

-   Why can't a worker use Angular dependency injection of main-thread services?
-   What is the cost of copying large objects between threads and how do transferables help?

## ng-platform-005 --- How does NgOptimizedImage improve image performance?

**question_id:** `ng-platform-005`\
**topic_id:** `ng-platform`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How does the `NgOptimizedImage` directive (`ngSrc`) improve image performance and Core Web Vitals?

**Answer**

`NgOptimizedImage` (`ngSrc`) applies image best practices automatically: it **lazy loads** by default, lets you mark the **LCP** image with `priority` (which sets `fetchpriority="high"`, disables lazy loading and adds a `preload` link on the server), requires `width` and `height` (or `fill`) to prevent **layout shift**, generates a responsive **`srcset`** through an image loader (built-in loaders for Cloudflare, Cloudinary, ImageKit, Imgix, or a custom loader), and warns in development about oversized images, missing `priority` on the LCP image, missing `preconnect` for the CDN, and distorted aspect ratios.

Use `sizes` with `ngSrc` for responsive layouts, set `placeholder` for a blurred preview (added in a later 17.x release), and never use it for inline base64 images. It directly improves Largest Contentful Paint and Cumulative Layout Shift.

**Real-world example** — a hero image and a responsive card image.

```ts
@Component({
  selector: "app-hero",
  standalone: true,
  imports: [NgOptimizedImage],
  template: `
    <img ngSrc="hero.jpg" width="1200" height="600" priority alt="Our team" />
    <div class="thumb" style="position: relative; width: 320px; height: 180px">
      <img [ngSrc]="product.image" fill sizes="(max-width: 600px) 100vw, 320px" alt="" />
    </div>`,
})
export class HeroComponent { product = { image: "p1.jpg" }; }

// app.config.ts: custom or provided loader
// providers: [provideImgixLoader("https://acme.imgix.net")]
```

**Official documentation**

- [Angular rendering](https://angular.dev/guide/ssr)

**Keywords:**
`NgOptimizedImage, ngSrc, LCP, CLS, priority, srcset, image loader, lazy loading, Core Web Vitals`

**Follow-ups:**

-   Why does the directive require explicit `width` and `height`?
-   What does `priority` change in the rendered HTML?

## ng-platform-006 --- What typically breaks hydration and how do you diagnose hydration errors?

**question_id:** `ng-platform-006`\
**topic_id:** `ng-platform`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

What typically breaks Angular hydration, and how do you diagnose hydration mismatch errors?

**Answer**

**Hydration** reuses the server-rendered DOM instead of destroying and re-creating it (enabled with `provideClientHydration()` in an SSR app). It requires the DOM produced on the client to **match** the server output. Common causes of mismatch errors (the NG05xx family, for example NG0500 node mismatch, NG0501 missing siblings, NG0507 HTML altered after SSR): **direct DOM manipulation** (`nativeElement.innerHTML`, `appendChild`, jQuery or third-party libraries mutating the tree), **invalid HTML** that the browser auto-corrects (for example a `<table>` without `<tbody>` or a `<div>` inside a `<p>`), different output on server and client (`Date.now()`, `Math.random()`, `window.innerWidth`, locale/timezone differences), and CDNs or optimizers that minify or rewrite HTML. Fixes: use Angular APIs and `Renderer2`, fix the markup, make rendering deterministic and move browser-only work into `afterNextRender`, and opt a component out with `ngSkipHydration` (a static attribute) as a last resort. Developer mode logs the exact mismatching node, and `provideClientHydration(withHttpTransferCacheOptions(...))` prevents duplicate API calls. Hydration in v17 is stable; incremental hydration came later.

**Real-world example** — two sources of mismatch and the fix.

```ts
@Component({ selector: "app-x", standalone: true, template: `<p>Rendered at {{ stamp }}</p><div #host></div>` })
export class XComponent {
  stamp = new Date().toISOString();                       // differs between server and browser -> mismatch
  @ViewChild("host") host!: ElementRef<HTMLElement>;
  constructor() {
    // afterNextRender(() => this.host.nativeElement.innerHTML = chartLib.render()); // DOM edit only after hydration, browser-only
  }
}

// opt out only when you cannot fix the component (third-party DOM mutation)
// <legacy-widget ngSkipHydration />
```

**Official documentation**

- [Angular rendering](https://angular.dev/guide/ssr)

**Keywords:**
`hydration, SSR, NG0500, ngSkipHydration, DOM manipulation, afterNextRender, provideClientHydration, transfer cache, mismatch`

**Follow-ups:**

-   Why does an HTML table without a `tbody` cause a hydration mismatch?
-   How do you make a value like the current time safe for SSR plus hydration?

## ng-platform-incident-01 --- Server rendering fails when measuring the viewport

**question_id:** `ng-platform-incident-01`\
**topic_id:** `ng-platform`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Server rendering fails when measuring the viewport. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
width=window.innerWidth;
```

**Answer**

**What happens.** During server-side rendering the component runs in Node, which has no `window`, so `window.innerWidth` throws `ReferenceError: window is not defined` and the page fails to render. Code that runs in a constructor or field initializer runs on both server and browser.

**Fix.** Defer browser-only work to `afterNextRender` (or `afterRenderEffect`). It runs only in the browser, after the first render. Render a stable placeholder width on the server (for example a CSS breakpoint default) so the server HTML and the first client render match. Prefer CSS media queries when the width is only used for layout.

**Watch for.** Checking `isPlatformBrowser` in the constructor and rendering different markup on each side causes hydration mismatches (NG0500) and layout shift. Listen for `resize` too if the value must stay current. The check: render the component with the server platform (or an SSR build) and assert it produces HTML without throwing.

**Real-world example** — corrected fragment

```typescript
constructor(){afterNextRender(()=>this.width.set(window.innerWidth))}
```

**Regression check** — Render without window and hydrate. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular rendering](https://angular.dev/guide/ssr)

**Keywords:** `Angular i18n, Animations, Service Workers and Platform Features, scenario, measuring, viewport`

**Follow-ups:**

- What changes if the viewport changes during hydration?
- How would you isolate this behavior from unrelated browser or network timing?
