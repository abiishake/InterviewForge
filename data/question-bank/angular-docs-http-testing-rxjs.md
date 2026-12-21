# TOPIC --- Angular HttpClient Deep Dive
**topic_id:** `ng-http-advanced`
**priority:** `Strong`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): HTTP client guides (requests, errors, params, interceptors, progress, JSONP, XSRF, testing). -->

## ng-http-advanced-001 --- How do typed requests, observe, responseType and HttpParams work?

**question_id:** `ng-http-advanced-001`\
**topic_id:** `ng-http-advanced`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do typed requests, `observe`, `responseType` and `HttpParams` work in `HttpClient`?

**Answer**

`HttpClient` methods return **cold** observables: no request is sent until someone subscribes, and each subscription sends another request. The generic parameter (`http.get<Claim[]>`) is a compile-time assertion only; nothing validates the payload at runtime, so validate or map untrusted data (for example with a schema library).

By default you receive the **body** as JSON; `observe: 'response'` returns the full `HttpResponse` (status, headers, such as `Location` or `ETag`), `observe: 'events'` returns the stream of events (used for progress), and `responseType: 'blob' | 'text' | 'arraybuffer'` changes parsing (file downloads). `HttpParams` and `HttpHeaders` are **immutable**: `set`/`append` return a new instance.

Pass a plain object to `params` for simple cases, and the client takes care of URL encoding. Put URLs in one API service and avoid string concatenation of user input.

**Real-world example** — paged query, reading headers and downloading a file.

```ts
@Injectable({ providedIn: "root" })
export class ClaimsApi {
  private http = inject(HttpClient);

  list(page: number, status?: string) {
    let params = new HttpParams().set("page", page).set("size", 25);     // immutable: reassign
    if (status) params = params.set("status", status);
    return this.http.get<Claim[]>("/api/claims", { params, observe: "response" }).pipe(
      map(res => ({ items: res.body ?? [], total: Number(res.headers.get("X-Total-Count") ?? 0) })),
    );
  }

  downloadReport(id: string) {
    return this.http.get(`/api/claims/${id}/report`, { responseType: "blob" });
  }

  create(dto: CreateClaim) {
    return this.http.post<Claim>("/api/claims", dto, { headers: { "Idempotency-Key": crypto.randomUUID() } });
  }
}
```

**Official documentation**

- [Angular HTTP client](https://angular.dev/guide/http)

**Keywords:**
`HttpClient, observe response, responseType blob, HttpParams, HttpHeaders, immutable, cold observable, typed response`

**Follow-ups:**

-   Why does subscribing twice to the same `http.get` call send two requests?
-   Why does the generic type argument not protect you from a malformed response?

## ng-http-advanced-002 --- How do you handle HTTP errors, and how do interceptors compose?

**question_id:** `ng-http-advanced-002`\
**topic_id:** `ng-http-advanced`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you handle HTTP errors in `HttpClient`, and how do multiple interceptors compose?

**Answer**

A failed request produces an `HttpErrorResponse` with `status`, `error` and `message`. `status` is `0` for a network, CORS or timeout failure (the body is an `ProgressEvent`/`ErrorEvent`, not a server message), and a real status code for server responses (the body is typically the API's `ProblemDetails`).

Distinguish them in one place, convert to a friendly message or a domain error, and rethrow with `throwError` so callers can still handle expected cases such as 404 or 409. Use `retry` only for idempotent requests.

Interceptors form a **chain**: with `withInterceptors([a, b, c])` the request flows `a → b → c → backend` and the response flows back `c → b → a`, so order matters (put auth/headers before logging or error mapping that should see the final request).

Interceptors can short-circuit by returning their own observable (cache hits), and each one should do exactly one thing. Legacy class-based interceptors registered with `HTTP_INTERCEPTORS` still work when you add `withInterceptorsFromDi()`; they run as a single group at the position where that feature appears among the `provideHttpClient` arguments, so keep the ordering explicit.

**Real-world example** — error classification, an auth header interceptor and a registration order.

```ts
export function toAppError(err: HttpErrorResponse): AppError {
  if (err.status === 0) return { kind: "network", message: "Cannot reach the server. Check your connection." };
  const problem = err.error as { title?: string; detail?: string; errors?: Record<string, string[]> } | null;
  switch (err.status) {
    case 400: case 422: return { kind: "validation", message: problem?.title ?? "Invalid request", fields: problem?.errors };
    case 401: return { kind: "unauthorized", message: "Please sign in again." };
    case 403: return { kind: "forbidden", message: "You do not have access." };
    case 409: return { kind: "conflict", message: problem?.detail ?? "Data changed. Reload and try again." };
    default: return { kind: "server", message: "Something went wrong. Please try again." };
  }
}

export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(catchError((e: HttpErrorResponse) => throwError(() => toAppError(e))));

provideHttpClient(withInterceptors([correlationIdInterceptor, authInterceptor, loadingInterceptor, errorInterceptor]));
```

**Official documentation**

- [Angular HTTP client](https://angular.dev/guide/http)

**Keywords:**
`HttpErrorResponse, error handling, interceptor chain, withInterceptors, ProblemDetails, status 0, retry, throwError, interceptor order`

**Follow-ups:**

-   What does status `0` actually mean and why is the body not useful?
-   Where would a caching interceptor go in the chain?

## ng-http-advanced-003 --- How do you report upload and download progress?

**question_id:** `ng-http-advanced-003`\
**topic_id:** `ng-http-advanced`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do you report upload and download progress with `HttpClient`?

**Answer**

Set `reportProgress: true` and `observe: 'events'` (or build an `HttpRequest` with `reportProgress: true` and call `http.request(req)`) to receive a stream of `HttpEvent`s: `Sent`, `UploadProgress`, `ResponseHeader`, `DownloadProgress` and finally the `Response`.

Switch on `event.type` and compute a percentage from `loaded` and `total` (`total` can be undefined when the server omits `Content-Length`). Every progress event triggers change detection, so enable it only where the UI needs it, and prefer a signal for the value.

Send files with `FormData` (do not set `Content-Type` yourself, so the browser adds the multipart boundary), validate size and type on both the client and server, cancel an upload by unsubscribing, and make large uploads resumable or chunked when the network is unreliable.

**Real-world example** — an upload service producing a progress signal.

```ts
@Injectable({ providedIn: "root" })
export class UploadService {
  private http = inject(HttpClient);

  upload(file: File) {
    const body = new FormData();
    body.append("file", file, file.name);
    return this.http.post<{ id: string }>("/api/attachments", body, { reportProgress: true, observe: "events" }).pipe(
      map(event => {
        switch (event.type) {
          case HttpEventType.UploadProgress:
            return { state: "uploading" as const, percent: event.total ? Math.round((100 * event.loaded) / event.total) : 0 };
          case HttpEventType.Response:
            return { state: "done" as const, percent: 100, id: event.body!.id };
          default:
            return { state: "pending" as const, percent: 0 };
        }
      }),
    );
  }
}

// component: progress = toSignal(this.uploads.upload(file), { initialValue: { state: "pending", percent: 0 } });
```

**Official documentation**

- [Angular HTTP client](https://angular.dev/guide/http)

**Keywords:**
`reportProgress, HttpEventType, UploadProgress, FormData, file upload, observe events, multipart, cancellation`

**Follow-ups:**

-   Why shouldn't you set the `Content-Type` header manually for `FormData`?
-   How does unsubscribing affect an in-flight upload?

## ng-http-advanced-004 --- How do CORS, proxies and JSONP differ, and which should you use?

**question_id:** `ng-http-advanced-004`\
**topic_id:** `ng-http-advanced`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

How do CORS, a development proxy and JSONP differ, and which should you use when the SPA and the API are on different origins?

**Answer**

Browsers enforce the **same-origin policy**, so a SPA calling an API on another origin needs the server to opt in with **CORS** headers (`Access-Control-Allow-Origin`, allowed methods and headers, and `Access-Control-Allow-Credentials` when cookies are sent, with an explicit origin rather than `*`).

Non-simple requests trigger an automatic **preflight** `OPTIONS` call. During development, the `ng serve` **proxy** (`proxy.conf.json`) forwards `/api` to the backend so the browser sees one origin and no CORS config is required.

In production, the best option is to host the SPA and API under the **same origin** (or behind one reverse proxy). **JSONP** loads data by injecting a `<script>` tag, so it works only for GET, gives you no error status or headers, and executes whatever the remote server returns, which makes it a **security risk**; Angular supports it via `withJsonpSupport()` and `HttpClient.jsonp()` only for legacy third-party APIs you fully trust.

Prefer CORS for new work.

**Real-world example** — dev proxy and the matching ASP.NET Core CORS policy.

```json
{
  "/api": { "target": "https://localhost:5001", "secure": false, "changeOrigin": true }
}
```

```csharp
builder.Services.AddCors(o => o.AddPolicy("spa", p => p
    .WithOrigins("https://app.example.com")        // explicit origin, never "*" with credentials
    .AllowCredentials()
    .WithHeaders("Content-Type", "X-XSRF-TOKEN")
    .WithMethods("GET", "POST", "PUT", "DELETE")));
app.UseCors("spa");
```

```ts
// legacy only: JSONP request
this.http.jsonp<Weather>("https://legacy.example.com/api/weather", "callback");   // requires provideHttpClient(withJsonpSupport())
```

**Official documentation**

- [Cross-origin requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [Angular HTTP client](https://angular.dev/guide/http)

**Keywords:**
`CORS, preflight, proxy.conf.json, same-origin policy, JSONP, withJsonpSupport, withCredentials, reverse proxy`

**Follow-ups:**

-   Why can't you combine `Access-Control-Allow-Origin: *` with credentials?
-   Why is JSONP considered unsafe?


## ng-http-advanced-incident-01 --- An interceptor loses the correlation header

**question_id:** `ng-http-advanced-incident-01`\
**topic_id:** `ng-http-advanced`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An interceptor loses the correlation header. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
req.headers.set('X-Trace',trace); return next(req);
```

**Answer**

**What happens.** `HttpRequest` and `HttpHeaders` are immutable. `req.headers.set(...)` returns a *new* headers object, which this code throws away, and then forwards the original request. No error is raised, so backend logs simply have no correlation ID and traces can't be joined.

**Fix.** Clone the request with the change and forward the clone: `next(req.clone({ setHeaders: { 'X-Trace': trace } }))`. Each interceptor in the chain must pass on the request it received or its clone, never a fresh request that drops earlier interceptors' changes.

**Watch for.** Only attach the header to your own API origins. Sending trace or auth headers to third-party URLs leaks data and can trigger CORS preflight failures. If the backend uses W3C Trace Context, send `traceparent` rather than a custom header. The check: with `HttpTestingController`, make a request, `expectOne` it, and assert `req.request.headers.get('X-Trace')` equals the expected value.

**Real-world example** — corrected fragment

```typescript
return next(req.clone({setHeaders:{'X-Trace':trace}}));
```

**Regression check** — Inspect captured headers and the untouched original. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular HTTP client](https://angular.dev/guide/http)

**Keywords:** `Angular HttpClient Deep Dive, scenario, correlation, header`

**Follow-ups:**

- What changes if a retry reuses the original request?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular Testing Deep Dive
**topic_id:** `ng-testing-advanced`
**priority:** `Strong`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): testing services, component basics and scenarios, attribute directives, pipes, HTTP testing, utility APIs. -->

## ng-testing-advanced-001 --- How do TestBed, ComponentFixture and detectChanges work, and what should a component test assert?

**question_id:** `ng-testing-advanced-001`\
**topic_id:** `ng-testing-advanced`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do `TestBed`, `ComponentFixture` and `detectChanges` work, and what should a component test assert?

**Answer**

`TestBed.configureTestingModule` builds a test module: for **standalone** components put the component in `imports`, and replace real dependencies with fakes in `providers`. `TestBed.createComponent` returns a `ComponentFixture` with `componentInstance`, `nativeElement` and `debugElement`.

Nothing renders until you call `fixture.detectChanges()` (the first call also runs `ngOnInit`); in tests there is no automatic change detection unless you enable `ComponentFixtureAutoDetect`.

Query the DOM with `debugElement.query(By.css(...))` or `nativeElement.querySelector`, trigger events with `triggerEventHandler` or `dispatchEvent`, and assert on **what the user sees** (rendered text, disabled state, emitted outputs), not on private fields.

Test an OnPush component by changing inputs through `fixture.componentRef.setInput`, since mutating `componentInstance` fields does not refresh it. Keep a test fast, independent and deterministic, and prefer shallow component tests with stubbed children over heavy integration setups.

**Real-world example** — testing a claim badge and an output.

```ts
describe("ClaimRowComponent", () => {
  let fixture: ComponentFixture<ClaimRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ClaimRowComponent] }).compileComponents();
    fixture = TestBed.createComponent(ClaimRowComponent);
  });

  it("renders the status and emits on approve", () => {
    fixture.componentRef.setInput("claim", { id: "C1", status: "Submitted" });   // works with OnPush and signal inputs
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector(".badge").textContent).toContain("Submitted");

    const approved: string[] = [];
    fixture.componentInstance.approved.subscribe((id: string) => approved.push(id));
    fixture.debugElement.query(By.css("button.approve")).triggerEventHandler("click");
    expect(approved).toEqual(["C1"]);
  });
});
```

**Official documentation**

- [Angular testing](https://angular.dev/guide/testing)

**Keywords:**
`TestBed, ComponentFixture, detectChanges, debugElement, setInput, OnPush testing, standalone component test, shallow testing`

**Follow-ups:**

-   Why does an OnPush component not update when you change `componentInstance` fields?
-   When would you enable `ComponentFixtureAutoDetect`?

## ng-testing-advanced-002 --- How do you test asynchronous code with fakeAsync, tick, waitForAsync and whenStable?

**question_id:** `ng-testing-advanced-002`\
**topic_id:** `ng-testing-advanced`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you test asynchronous code with `fakeAsync`, `tick`, `flush`, `waitForAsync` and `whenStable`?

**Answer**

`fakeAsync` runs the test in a special zone with a **virtual clock**: timers, debounces and promises can be advanced synchronously with `tick(ms)` (advance time), `flushMicrotasks()` (drain promises) and `flush()` (run all pending timers), and pending periodic timers must be cleaned with `discardPeriodicTasks()` or the test fails.

This makes debounce and polling logic fast and deterministic. `waitForAsync` (formerly `async`) waits for real async work (promises and XHR-free tasks) before finishing, and `fixture.whenStable()` resolves when the zone has no pending macrotasks.

Do not use real `setTimeout` waits, and avoid `fakeAsync` with `HttpClient` real backends (use `HttpTestingController`). For RxJS time operators (`debounceTime`, `delay`) either `fakeAsync` or the RxJS **TestScheduler** with marble diagrams works.

Remember `fakeAsync` does not control `requestAnimationFrame` unless you configure it.

**Real-world example** — a debounced search input.

```ts
it("calls the API once after the debounce", fakeAsync(() => {
  const api = jasmine.createSpyObj<ClaimsApi>("ClaimsApi", ["search"]);
  api.search.and.returnValue(of([{ id: "C1", title: "Water damage" }]));
  TestBed.configureTestingModule({ imports: [ClaimSearchComponent], providers: [{ provide: ClaimsApi, useValue: api }] });
  const fixture = TestBed.createComponent(ClaimSearchComponent);
  fixture.detectChanges();

  const input: HTMLInputElement = fixture.nativeElement.querySelector("input");
  for (const text of ["w", "wa", "water"]) { input.value = text; input.dispatchEvent(new Event("input")); tick(100); }  // typing faster than the debounce
  expect(api.search).not.toHaveBeenCalled();

  tick(300);                                  // debounce elapses
  fixture.detectChanges();
  expect(api.search).toHaveBeenCalledOnceWith("water");
  expect(fixture.nativeElement.textContent).toContain("Water damage");
}));
```

**Official documentation**

- [Angular testing](https://angular.dev/guide/testing)

**Keywords:**
`fakeAsync, tick, flush, flushMicrotasks, waitForAsync, whenStable, debounce testing, TestScheduler, discardPeriodicTasks`

**Follow-ups:**

-   Why does a test fail with "1 periodic timer(s) still in the queue"?
-   When would you use marble testing instead of `fakeAsync`?

## ng-testing-advanced-003 --- Why does a service test pass without sending an HTTP request?

**question_id:** `ng-testing-advanced-003`\
**topic_id:** `ng-testing-advanced`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

A test calls a service method that returns an HttpClient observable and then calls verify(). It passes even after the URL becomes incorrect. How do you make the test fail for the wrong URL and check the response?

**Answer**

HttpClient observables are cold. Without a subscription there is no request, so verifying that no unmatched requests remain can pass vacuously. Subscribe first or capture the promise from firstValueFrom without awaiting it yet.

Match the method and URL with expectOne, flush a known response, then assert the emitted value and verify that no unexpected requests remain.

For a service **without** Angular dependencies, instantiate it directly (`new MyService()`) for a fast isolated test. For one with dependencies, use `TestBed.inject` and replace collaborators with spies or fakes via providers.

For HTTP, add `provideHttpClient()` and `provideHttpClientTesting()` and inject `HttpTestingController`: calling the service makes a **pending** request that you match with `expectOne(url or predicate)`, assert on its method, params, headers and body, and complete it with `flush(body, { status, statusText })` or `error()`.

End each test with `httpMock.verify()` so unexpected or unflushed requests fail the test. Test success, error mapping (status 0, 404, 500), retries and parameter building. Interceptors can be tested through the same setup by registering them in `provideHttpClient(withInterceptors([...]))`.

**Real-world example** — testing the typed API service and an error path.

```ts
describe("ClaimsApi", () => {
  let api: ClaimsApi, http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(ClaimsApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());                    // no outstanding requests

  it("sends paging params and returns the total", () => {
    let result: { items: Claim[]; total: number } | undefined;
    api.list(2, "Approved").subscribe(r => (result = r));

    const req = http.expectOne(r => r.url === "/api/claims");
    expect(req.request.method).toBe("GET");
    expect(req.request.params.get("page")).toBe("2");
    req.flush([{ id: "C1" }], { headers: { "X-Total-Count": "41" } });
    expect(result).toEqual({ items: [{ id: "C1" } as Claim], total: 41 });
  });

  it("maps a network failure", () => {
    let error: AppError | undefined;
    api.get("C1").subscribe({ error: e => (error = e) });
    http.expectOne("/api/claims/C1").error(new ProgressEvent("error"), { status: 0 });
    expect(error?.kind).toBe("network");
  });
});
```

**Official documentation**

- [Testing HTTP requests](https://angular.dev/guide/http/testing)

**Keywords:**
`HttpTestingController, provideHttpClientTesting, expectOne, flush, verify, service testing, TestBed.inject, mocks`

**Follow-ups:**

-   What does `verify()` protect you from?
-   How do you test that an interceptor adds a header?

## ng-testing-advanced-004 --- How do you test pipes and attribute directives?

**question_id:** `ng-testing-advanced-004`\
**topic_id:** `ng-testing-advanced`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do you test custom pipes and attribute directives?

**Answer**

A **pure pipe** is just a class with a `transform` method, so you test it as plain TypeScript with no `TestBed`: cover normal values, edge cases (null, undefined, zero, boundaries) and parameters.

For a pipe that injects services, create it in an injection context. An **attribute directive** needs a DOM: create a small **host test component** (declared in the test file) that uses the directive in its template, query the elements with `By.directive(...)` or CSS, trigger events via `triggerEventHandler` or `dispatchEvent`, call `fixture.detectChanges()`, and assert on the resulting styles, classes and outputs.

Test several elements in one host component (with and without the directive, different inputs) to prove it affects only its target. Directive unit tests should not depend on a real app component.

**Real-world example** — testing the `FileSizePipe` and the `HighlightDirective`.

```ts
describe("FileSizePipe", () => {
  const pipe = new FileSizePipe();
  it("formats bytes", () => {
    expect(pipe.transform(0)).toBe("0.0 B");
    expect(pipe.transform(1536)).toBe("1.5 KB");
    expect(pipe.transform(null)).toBe("");
  });
});

@Component({
  standalone: true,
  imports: [HighlightDirective],
  template: `<p appHighlight="yellow">Plain</p><p>No directive</p>`,
})
class HostComponent {}

describe("HighlightDirective", () => {
  it("colours only the decorated element on hover", () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const [withDir, without] = fixture.debugElement.queryAll(By.css("p"));
    withDir.triggerEventHandler("mouseenter");
    fixture.detectChanges();
    expect(withDir.nativeElement.style.backgroundColor).toBe("yellow");
    expect(without.nativeElement.style.backgroundColor).toBe("");
  });
});
```

**Official documentation**

- [Angular testing](https://angular.dev/guide/testing)

**Keywords:**
`testing pipes, testing directives, host test component, By.directive, triggerEventHandler, TestBed, pure function`

**Follow-ups:**

-   Why does a pure pipe not need TestBed?
-   How do you test that a directive was applied to the right elements?

## ng-testing-advanced-005 --- How do you isolate a component with stubs for child components, the router and services?

**question_id:** `ng-testing-advanced-005`\
**topic_id:** `ng-testing-advanced`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you isolate a component under test by stubbing child components, the router and services?

**Answer**

Decide between **isolated** (class only), **shallow** (the component with stubbed children and fake services) and **integration** (real children and templates) tests. For a shallow test of a standalone component use `TestBed.overrideComponent(Component, { remove: { imports: [Heavy] }, add: { imports: [HeavyStub] } })` to replace a child with a lightweight stub, or `NO_ERRORS_SCHEMA` sparingly (it also hides real typos).

Fake the router with `provideRouter([])` plus a spy on `Router.navigate`, or use `RouterTestingHarness` for route-level integration tests, including guards, resolvers and `withComponentInputBinding`.

Provide service fakes through `{ provide: X, useValue: fake }` or `useClass`, and prefer fakes with real behavior (an in-memory implementation) over deeply mocked interactions. Use component **harnesses** (`HarnessLoader`) for UI libraries so tests do not depend on internal DOM structure.

**Real-world example** — a page with a stubbed heavy chart and a faked facade.

```ts
@Component({ selector: "app-revenue-chart", standalone: true, template: `<div class="chart-stub"></div>` })
class RevenueChartStub { @Input() data: number[] = []; }

it("shows loading then rows", async () => {
  const facade = { claims: signal<Claim[]>([]), loading: signal(true), load: jasmine.createSpy("load") };
  await TestBed.configureTestingModule({
    imports: [ClaimsPageComponent],
    providers: [{ provide: ClaimsFacade, useValue: facade }, provideRouter([])],
  })
    .overrideComponent(ClaimsPageComponent, { remove: { imports: [RevenueChartComponent] }, add: { imports: [RevenueChartStub] } })
    .compileComponents();

  const fixture = TestBed.createComponent(ClaimsPageComponent);
  fixture.detectChanges();
  expect(facade.load).toHaveBeenCalled();
  expect(fixture.nativeElement.querySelector("app-skeleton")).toBeTruthy();

  facade.claims.set([{ id: "C1", status: "Approved" } as Claim]);
  facade.loading.set(false);
  fixture.detectChanges();
  expect(fixture.nativeElement.querySelectorAll("tr").length).toBe(1);
});
```

**Official documentation**

- [Angular testing](https://angular.dev/guide/testing)

**Keywords:**
`shallow testing, overrideComponent, stub component, RouterTestingHarness, provideRouter, test doubles, harness, NO_ERRORS_SCHEMA`

**Follow-ups:**

-   Why is `NO_ERRORS_SCHEMA` considered risky?
-   When do component harnesses help more than direct DOM queries?


## ng-testing-advanced-incident-01 --- An HTTP test passes with a leaked request

**question_id:** `ng-testing-advanced-incident-01`\
**topic_id:** `ng-testing-advanced`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An HTTP test passes with a leaked request. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
http.expectOne('/a').flush(data);
```

**Answer**

**What happens.** `expectOne('/a')` checks only that one request to `/a` happened. If the code also fires an unexpected request (a duplicate call, a request to `/b`, a retry), the test still passes because nothing asserts that *no other* requests exist. Real bugs like double fetching or calls after destroy go unnoticed.

**Fix.** Call `httpTesting.verify()` in `afterEach`. It fails the test if any request was made but not handled with `expectOne`, `match` or `expectNone`. Assert method and body as well as the URL (`expectOne(r => r.method === 'POST' && r.url === '/a')`) when it matters.

**Watch for.** `verify()` only catches requests already issued. If a request is triggered later (debounce, timer), drive the clock with `fakeAsync` and `tick` first. Use `expectNone` for "must not call" rules, such as no request when the form is invalid. The check: add a stray `http.get('/b')` to the component and confirm the suite now fails.

**Real-world example** — corrected fragment

```typescript
afterEach(()=>http.verify());
```

**Regression check** — Introduce an unexpected /b call and expect failure. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Testing HTTP requests](https://angular.dev/guide/http/testing)

**Keywords:** `Angular Testing Deep Dive, scenario, leaked, request`

**Follow-ups:**

- What changes if a cancelled request remains outstanding?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Observables and RxJS Fundamentals in Angular
**topic_id:** `ng-observables`
**priority:** `Core`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): observables, RxJS library, observables in Angular, comparing observables, practical usage. -->

## ng-observables-001 --- How do observables differ from promises and plain events, and what makes them lazy?

**question_id:** `ng-observables-001`\
**topic_id:** `ng-observables`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

How do observables differ from promises and plain event emitters, and what does it mean that they are lazy?

**Answer**

An observable is a **blueprint for a stream** of zero or more values over time; nothing runs until you `subscribe`, and each subscriber normally gets its own execution (**cold**, unicast).

A promise is **eager** (the work starts at creation), settles **once**, is not cancellable and always delivers asynchronously. An observable can emit many values, complete or error, deliver synchronously, be **cancelled** by unsubscribing (which runs its teardown, aborting HTTP requests or clearing intervals), and be composed with operators (`map`, `filter`, `switchMap`) without nested callbacks.

Compared with an event emitter, an observable has a defined lifecycle (next, error, complete) and operator-based composition. Convert with `firstValueFrom`/`lastValueFrom` (to a promise) and `from(promise)`.

Choose promises/async-await for one-shot results and observables for streams, cancellation and combination.

**Real-world example** — the same call modeled both ways, showing laziness and cancellation.

```ts
const claim$ = this.http.get<Claim>("/api/claims/C1");        // nothing sent yet
claim$.subscribe(c => console.log(c));                        // request 1
claim$.subscribe(c => console.log(c));                        // request 2 (cold)

const sub = timer(0, 1000).subscribe(n => console.log(n));
sub.unsubscribe();                                            // teardown stops the interval

async function load() {
  const claim = await firstValueFrom(this.http.get<Claim>("/api/claims/C1"));   // promise world, one value
}

const p = new Promise(r => { console.log("runs immediately"); r(1); });       // eager, not cancellable
```

**Official documentation**

- [RxJS operators](https://rxjs.dev/guide/operators)

**Keywords:**
`observable, promise, lazy, cold observable, subscribe, unsubscribe, teardown, firstValueFrom, multi-value stream`

**Follow-ups:**

-   What happens to an in-flight HTTP request when you unsubscribe?
-   When is a promise the simpler choice?

## ng-observables-002 --- What are the observer lifecycle and the common creation functions and operators?

**question_id:** `ng-observables-002`\
**topic_id:** `ng-observables`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What is the observer lifecycle (next, error, complete) and which creation functions and operators do you use every day?

**Answer**

A subscriber supplies an **observer** with `next`, `error` and `complete` callbacks. An observable may emit any number of `next` values, then at most **one** terminal notification: `error` or `complete`; after that nothing else is delivered and teardown runs.

Common **creation** functions: `of` (fixed values), `from` (array, promise, iterable), `fromEvent`, `interval`/`timer`, `defer` (create lazily per subscription), `forkJoin` (wait for all to complete), `combineLatest` (latest of each), `merge` and `EMPTY`/`throwError`.

Everyday **operators**: `map`, `filter`, `tap` (side effects), `take`/`takeUntil`/`first`, `debounceTime`, `distinctUntilChanged`, `startWith`, `scan`, `catchError`, `retry`, `finalize`.

The pipeable style (`source$.pipe(op1(), op2())`) keeps code declarative and tree-shakable. Always handle errors (an unhandled error in a subscription is thrown asynchronously) and avoid subscribing inside subscribe.

**Real-world example** — combine independent loads and keep a view model reactive.

```ts
const vm$ = combineLatest({
  claim: this.route.paramMap.pipe(map(p => p.get("id")!), switchMap(id => this.api.get(id))),
  user: this.auth.user$,
}).pipe(
  map(({ claim, user }) => ({ claim, canEdit: claim.ownerId === user.id })),
  catchError(() => of({ claim: null, canEdit: false })),
  startWith({ claim: undefined, canEdit: false }),
);

// wait for several one-shot requests at once (all must complete)
forkJoin({ countries: this.api.countries(), currencies: this.api.currencies() })
  .subscribe({ next: ({ countries, currencies }) => this.init(countries, currencies), error: () => this.fail() });
```

**Official documentation**

- [RxJS operators](https://rxjs.dev/guide/operators)

**Keywords:**
`observer, next error complete, creation functions, forkJoin, combineLatest, operators, pipe, startWith, distinctUntilChanged`

**Follow-ups:**

-   What is the difference between `forkJoin` and `combineLatest`?
-   Why does a completed or errored observable stop emitting?

## ng-observables-003 --- When should you use the async pipe instead of subscribing manually?

**question_id:** `ng-observables-003`\
**topic_id:** `ng-observables`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

When should you use the `async` pipe instead of subscribing manually, and what are its pitfalls?

**Answer**

The `async` pipe subscribes to an observable (or promise) in the template, renders the latest value, calls `markForCheck` so it works with OnPush, and **unsubscribes automatically** when the view is destroyed, which removes the most common source of memory leaks.

It is the best default for display-only data. Pitfalls: each `| async` in a template creates **its own subscription**, so two uses of the same cold observable make two HTTP calls (alias once with `@if (vm$ | async; as vm)` or share the stream); it gives `null` before the first emission, so handle the initial state; it is not suitable when you need the value in the class (use `toSignal` or a subscription with `takeUntilDestroyed`); and errors in the stream are rethrown, so catch them upstream.

With signals, `toSignal` provides the same ergonomics and lets you read the value in code.

**Real-world example** — a single subscription feeding the whole template.

```ts
@Component({
  selector: "app-claim-page",
  standalone: true,
  imports: [AsyncPipe, DatePipe],
  template: `
    @if (vm$ | async; as vm) {
      <h1>{{ vm.claim.title }}</h1>
      <p>Updated {{ vm.claim.updatedAt | date: 'short' }}</p>
      <app-comments [claimId]="vm.claim.id" [canEdit]="vm.canEdit" />
    } @else {
      <app-skeleton />
    }`,
})
export class ClaimPageComponent {
  private api = inject(ClaimsApi);
  vm$ = inject(ActivatedRoute).paramMap.pipe(
    switchMap(p => this.api.get(p.get("id")!)),
    map(claim => ({ claim, canEdit: claim.status === "Draft" })),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
}
```

**Official documentation**

- [RxJS operators](https://rxjs.dev/guide/operators)

**Keywords:**
`async pipe, subscription, memory leak, markForCheck, OnPush, shareReplay, toSignal, template alias`

**Follow-ups:**

-   Why do two `| async` bindings on the same HTTP observable produce two requests?
-   How would you show an error state with the async pipe?

## ng-observables-004 --- What is EventEmitter, and how does it relate to Subject and outputs?

**question_id:** `ng-observables-004`\
**topic_id:** `ng-observables`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What is `EventEmitter`, how does it relate to `Subject`, and when should you use it?

**Answer**

`EventEmitter<T>` extends RxJS `Subject<T>` and is the type behind `@Output()`: the framework subscribes to it and calls the parent's event handler when you `emit`. It is meant for **component outputs only**; do not use it as a general-purpose event bus or in services, and do not `subscribe` to your own `EventEmitter` in the same component.

For service-level streams use a plain `Subject` (events), `BehaviorSubject` or `signal` (state), exposed read-only through `asObservable()` or `asReadonly()`. The new `output()` function (Angular 17.3) returns an `OutputEmitterRef` that is not an Observable at all but supports `emit()`, and can be consumed with `outputToObservable` when needed.

Emit **after** state has changed, emit immutable payloads and name events in the past tense or as a verb phrase that describes what happened.

**Real-world example** — a component output versus a service stream.

```ts
@Component({ selector: "app-pager", standalone: true, template: `<button (click)="next()">Next</button>` })
export class PagerComponent {
  @Output() pageChange = new EventEmitter<number>();            // output only
  private page = 1;
  next() { this.page++; this.pageChange.emit(this.page); }
}

@Injectable({ providedIn: "root" })
export class NotificationBus {
  private readonly subject = new Subject<Notification>();      // service event stream: a Subject
  readonly notifications$ = this.subject.asObservable();       // consumers cannot call next()
  publish(n: Notification) { this.subject.next(n); }
}
```

**Official documentation**

- [RxJS operators](https://rxjs.dev/guide/operators)

**Keywords:**
`EventEmitter, Subject, BehaviorSubject, output, asObservable, event bus, component output, outputToObservable`

**Follow-ups:**

-   Why shouldn't services expose `EventEmitter`?
-   How does `output()` differ from `EventEmitter`?

## ng-observables-incident-01 --- Two async pipes trigger duplicate downloads

**question_id:** `ng-observables-incident-01`\
**topic_id:** `ng-observables`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Two async pipes trigger duplicate downloads. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
data$=this.http.get('/report');
```

**Answer**

**What happens.** `HttpClient.get` returns a *cold* observable, and each subscription sends its own request. The template uses `data$ | async` in two places, so there are two subscriptions and two downloads of the same report. A heavy report doubles server load and the two parts of the page can even show different data.

**Fix.** Share one execution: `shareReplay({ bufferSize: 1, refCount: true })` multicasts the single request to every subscriber and replays the last value to late subscribers. `refCount: true` drops the source when the component is destroyed. Alternatively subscribe once (`@if (data$ | async; as data)`) or convert to a signal with `toSignal` and read it in both places.

**Watch for.** `shareReplay` without `refCount` keeps the subscription alive after destroy. Errors are not replayed, so a failed request is retried by the next subscriber. The check: in a test with two async pipes, `httpTesting.match('/report')` should return exactly one request.

**Real-world example** — corrected fragment

```typescript
data$=this.http.get('/report').pipe(shareReplay({bufferSize:1,refCount:true}));
```

**Regression check** — Subscribe twice before flushing and count one request. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [RxJS operators](https://rxjs.dev/guide/operators)

**Keywords:** `Observables and RxJS Fundamentals in Angular, scenario, duplicate, downloads`

**Follow-ups:**

- What changes if all subscribers leave before completion?
- How would you isolate this behavior from unrelated browser or network timing?
