# TOPIC --- Bootstrap Upgrades, Sass and CSS Architecture
**topic_id:** `res-bootstrap`
**priority:** `Core`

## res-bootstrap-001 --- What are the main breaking changes when upgrading from Bootstrap 4 to Bootstrap 5?

**question_id:** `res-bootstrap-001`\
**topic_id:** `res-bootstrap`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What are the main breaking changes when upgrading from Bootstrap 4 to Bootstrap 5?

**Answer**

The biggest change is that **jQuery is no longer required**: the JavaScript plugins are vanilla JS. Other breaking changes to know:

-   **Data attributes** gain a namespace: `data-toggle` becomes `data-bs-toggle`, `data-target` becomes `data-bs-target`, `data-dismiss` becomes `data-bs-dismiss`.
-   **Directional utilities** become logical: `ml-*`/`mr-*`/`pl-*`/`pr-*` become `ms-*`/`me-*`/`ps-*`/`pe-*`; `float-left`/`float-right` become `float-start`/`float-end`; `text-left` becomes `text-start`.
-   **Forms**: `.form-group` and `.form-row` are removed (use spacing utilities and the `g-*` gutter classes), `.custom-select` becomes `.form-select`, `.custom-control` is replaced by `.form-check`, `.input-group-append/prepend` are gone, and `.form-control-file` and `.custom-file` are unified into `.form-control`.
-   **Components**: `.badge-*` colours become `.bg-*`, `.close` becomes `.btn-close`, `.sr-only` becomes `.visually-hidden`, cards lose `card-deck`, and `.media` is replaced by flex utilities.
-   The grid gains an `xxl` breakpoint, gutters use CSS variables and utilities, and Popper v2 is used for tooltips and dropdowns.
-   Internet Explorer 10 and 11 are no longer supported.

In a big application the pain is not any single rename but finding every place they occur, including strings built in JavaScript, server-side controls and third-party widgets.

**Real-world example**

```html
<!-- Bootstrap 4 -->                                   <!-- Bootstrap 5 -->
<button data-toggle="modal" data-target="#m">          <button data-bs-toggle="modal" data-bs-target="#m">
<div class="form-group">                               <div class="mb-3">
<div class="ml-3 pr-2 float-left text-left">           <div class="ms-3 pe-2 float-start text-start">
<span class="badge badge-primary">                     <span class="badge bg-primary">
<div class="form-row">                                 <div class="row g-2">
<!-- jQuery is no longer required; .sr-only is now .visually-hidden; custom file inputs use .form-control -->
```

**Worked example.** Test a modal and its dismiss button after upgrading. Correct styling alone cannot prove the JavaScript bindings work.

**Official documentation**

- [Bootstrap migration](https://getbootstrap.com/docs/5.3/migration/)

**Keywords:** `Bootstrap 5, Bootstrap 4, data-bs-toggle, jQuery removal, ms-, me-, form-select, visually-hidden`

**Follow-ups:**

-   Which of these can be fixed with a regex or codemod and which need manual review?
-   What happens to code that calls `$('#modal').modal('show')`?
-   How does the `xxl` breakpoint change layouts?

## res-bootstrap-002 --- How would you plan and execute a Bootstrap upgrade across a large legacy application without breaking the UI?

**question_id:** `res-bootstrap-002`\
**topic_id:** `res-bootstrap`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

How would you plan and execute a Bootstrap upgrade across a large legacy application without breaking the UI?

**Answer**

Treat it as a **migration project**, not a find-and-replace.

1.  **Inventory**: grep for classes, `data-*` attributes, `.modal(`/`.tooltip(` jQuery calls, Bootstrap-dependent third-party controls (Kendo themes, date pickers, select2) and custom CSS overriding Bootstrap internals. Count and group by page or module.
2.  **Compatibility strategy**: upgrade in an intermediate step (for example 4.6 first), or add a temporary compatibility stylesheet that aliases the old class names to the new ones so pages can be migrated gradually.
3.  **Automate** the mechanical renames with scripts, then review the diff by hand.
4.  **Test**: a visual regression suite (Playwright screenshots at several breakpoints) on the highest-traffic screens, keyboard and screen-reader smoke checks for modals, dropdowns and forms, and a browser matrix run.
5.  **Roll out** behind a feature flag or per-module, communicate to QA with a checklist of what changed, and keep a fast rollback (revert the bundle).
6.  **Clean up**: delete the compatibility layer and unused CSS.

State the results in business terms: consistent styling, responsiveness, and the removal of the jQuery dependency from the UI layer.

**Real-world example**

```text
1. Inventory: grep for data-toggle, ml-/mr-, form-group, badge-*, jQuery plugin calls
2. Add a visual regression baseline (screenshots of the top 30 pages) before changing anything
3. Load Bootstrap 5 beside Bootstrap 4 only if you can scope it (namespaced build); otherwise upgrade per area
4. Codemod the class renames; replace $('#m').modal() with bootstrap.Modal.getOrCreateInstance(el)
5. Fix custom Sass variables and utilities, then retest forms, grids, dropdowns and modals
6. Ship behind a feature flag or by page group, with a rollback
```

**Worked example.** Migrate one representative page and compare keyboard navigation and breakpoints before replacing shared components.

**Official documentation**

- [Bootstrap migration](https://getbootstrap.com/docs/5.3/migration/)

**Keywords:** `migration plan, inventory, visual regression, compatibility layer, codemod, rollout, rollback`

**Follow-ups:**

-   How do you find class names generated by server code or concatenated strings?
-   How do you handle pages you cannot test automatically?
-   How do you measure the success of the upgrade?

## res-bootstrap-003 --- How does the Bootstrap grid and breakpoint system work, and how do you build responsive layouts with it?

**question_id:** `res-bootstrap-003`\
**topic_id:** `res-bootstrap`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How does the Bootstrap grid and breakpoint system work, and how do you build responsive layouts with it?

**Answer**

The grid is a **12-column flexbox** system: `.container` (fixed max-width per breakpoint), `.container-fluid` (full width) or `.container-{bp}` wraps `.row`, which contains `.col-*` children.

Column classes are **mobile-first** and apply from their breakpoint upwards: `col-12 col-md-6 col-lg-4` means full width on phones, half on medium, a third on large. Breakpoints in Bootstrap 5 are `sm` 576, `md` 768, `lg` 992, `xl` 1200 and `xxl` 1400 px.

Gutters are controlled with `g-*`, `gx-*` and `gy-*`. Besides the grid, use responsive utilities (`d-none d-md-block`, `flex-md-row`, `text-md-start`), the `.table-responsive` wrapper for wide tables and `ratio` helpers for media.

Test real devices or emulation, and avoid fixed pixel widths in custom CSS that fight the grid.

**Real-world example**

```html
<div class="container">
  <div class="row g-3">
    <div class="col-12 col-md-6 col-lg-4"><div class="card">...</div></div>
    <div class="col-12 col-md-6 col-lg-4"><div class="card">...</div></div>
  </div>
</div>
```

**Official documentation**

- [Grid system](https://getbootstrap.com/docs/5.3/layout/grid/)

**Keywords:** `grid, flexbox, breakpoints, col-md, gutters, container, responsive utilities, mobile-first`

**Follow-ups:**

-   What happens when columns in a row add up to more than 12?
-   How do you make a table usable on a phone?
-   What is the difference between `container` and `container-fluid`?

## res-bootstrap-004 --- How do you customise Bootstrap with Sass without forking it or overriding everything in CSS?

**question_id:** `res-bootstrap-004`\
**topic_id:** `res-bootstrap`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you customise Bootstrap with Sass without forking it or overriding everything in CSS?

**Answer**

Import Bootstrap's **Sass source** and override its variables before importing the framework, instead of writing CSS that fights the compiled output. Variables are declared with `!default`, so yours win: `$primary`, `$font-family-base`, `$border-radius`, spacing and breakpoint maps.

You can also add or remove entries from the theme colour map (`$theme-colors`) and use the **Utilities API** to generate custom utilities. Import only the parts you need to shrink the CSS.

In modern Sass use `@use`/`@forward` (the `@import` rule is deprecated in Dart Sass and will be removed), which Bootstrap 5.3 supports with some care about order. Bootstrap 5.3 also exposes **CSS variables** and `data-bs-theme` for light and dark modes, so many tweaks no longer need a rebuild.

Keep your overrides in one theme file, version it, and avoid `!important`.

**Real-world example**

```scss
$primary: #0b4f8a;
$enable-shadows: true;
$border-radius: .375rem;
@import "bootstrap/scss/bootstrap";
```

**Official documentation**

- [Sass](https://getbootstrap.com/docs/5.3/customize/sass/)

**Keywords:** `Sass, variables, !default, theme-colors, utilities API, @use, CSS variables, data-bs-theme`

**Follow-ups:**

-   How do you cut unused Bootstrap CSS from the bundle?
-   What breaks when moving from `@import` to `@use`?
-   How would you support a dark theme?

## res-bootstrap-005 --- How do Bootstrap 5 JavaScript components work without jQuery, and how do you integrate them with legacy jQuery or server-rendered pages?

**question_id:** `res-bootstrap-005`\
**topic_id:** `res-bootstrap`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do Bootstrap 5 JavaScript components work without jQuery, and how do you integrate them with legacy jQuery or server-rendered pages?

**Answer**

Components are ES classes: `new bootstrap.Modal(el)`, `bootstrap.Modal.getOrCreateInstance(el)`, `Tooltip`, `Dropdown`, `Collapse`, and so on. They are initialised either with `data-bs-*` attributes or in code, and they raise **native DOM events** such as `show.bs.modal` and `hidden.bs.modal`, which you listen to with `addEventListener`; jQuery listeners still work if jQuery is on the page.

Old code like `$('#dlg').modal('show')` breaks unless jQuery is present and Bootstrap detects it, so replace it with `getOrCreateInstance(el).show()`. In server-rendered apps (Web Forms, MVC) dynamic content from partial postbacks or AJAX is not initialised automatically, so re-run the initialisation for tooltips and popovers after each update (or delegate).

Watch for double-initialisation, modals inside forms with postbacks, and focus management in nested modals. Keep a tiny wrapper module for showing dialogs so the code is changed in one place.

**Real-world example**

```js
// Bootstrap 5 components are plain JavaScript classes
const el = document.getElementById('orderModal');
const modal = bootstrap.Modal.getOrCreateInstance(el);
modal.show();

el.addEventListener('hidden.bs.modal', () => console.log('closed'));

// Legacy jQuery or server-rendered pages: initialise after partial postbacks replace the DOM
if (window.Sys) {
  Sys.WebForms.PageRequestManager.getInstance().add_endRequest(() => {
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(t => new bootstrap.Tooltip(t));
  });
}
```

**Official documentation**

- [Bootstrap JavaScript](https://getbootstrap.com/docs/5.3/getting-started/javascript/)

**Keywords:** `getOrCreateInstance, bootstrap.Modal, data-bs, events, show.bs.modal, jQuery interop, partial postback`

**Follow-ups:**

-   How do you dispose of a tooltip when its element is removed?
-   Why can a modal opened from an UpdatePanel misbehave?
-   How do you handle two Bootstrap versions on one page during migration?

## res-bootstrap-006 --- How do you verify responsiveness, accessibility and cross-browser consistency after a UI framework upgrade?

**question_id:** `res-bootstrap-006`\
**topic_id:** `res-bootstrap`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you verify responsiveness, accessibility and cross-browser consistency after a UI framework upgrade?

**Answer**

Combine automation with targeted manual checks. **Visual regression**: Playwright (or Percy/Chromatic) takes screenshots of key pages at several viewport widths (375, 768, 1280) and compares them with a baseline; review diffs rather than approving blindly. **Accessibility**: run axe-core (via `@axe-core/playwright` or the browser extension) for automated rules, then check keyboard navigation, focus order, focus traps in modals, ARIA attributes on dropdowns and the `visually-hidden` replacements, and colour contrast of any custom theme. **Cross-browser**: run the same suite on Chromium, Firefox and WebKit, plus a manual pass on the browsers your users actually use (check analytics). **Functional smoke tests** for each interactive component (modal, dropdown, collapse, tooltip, form validation).

Triage by traffic and risk, record known differences, and make the checks part of CI so the next upgrade is cheaper.

**Real-world example**

```text
Responsive      Test at 320, 768, 1024 and 1440 px, plus zoom to 200 percent and landscape phone
Accessibility   axe or Lighthouse, keyboard-only pass, focus order in modals, colour contrast, screen reader smoke test
Cross-browser   Chrome, Edge, Firefox, Safari (BrowserStack or Playwright projects)
Automation      Playwright: await expect(page).toHaveScreenshot('orders.png') per key page
Sign-off        Compare to the baseline, log every intentional difference
```

**Example walkthrough.** A moving timestamp can fail an otherwise identical comparison. Mask volatile content while keeping the layout under test.

**Official documentation**

- [Bootstrap accessibility](https://getbootstrap.com/docs/5.3/getting-started/accessibility/)

**Keywords:** `visual regression, Playwright, axe-core, accessibility, keyboard navigation, cross-browser, CI`

**Follow-ups:**

-   How do you stop screenshot tests from being flaky?
-   Which accessibility problems cannot be found automatically?
-   How do you decide what to test manually?


## res-bootstrap-incident-01 --- A modal ignores its launch button after migration

**question_id:** `res-bootstrap-incident-01`\
**topic_id:** `res-bootstrap`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A modal ignores its launch button after migration. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```text
data-toggle="modal" data-target="#help"
```

**Answer**

**What happens.** Bootstrap 5 renamed its data attributes with a `bs` namespace: `data-toggle` and `data-target` became `data-bs-toggle` and `data-bs-target`. After the upgrade, Bootstrap's JavaScript no longer recognises the old attributes, so clicking the button does nothing. There is no console error. Bootstrap 5 also dropped jQuery, so `$('#help').modal()` calls break too.

**Fix.** Update every trigger to `data-bs-toggle="modal" data-bs-target="#help"`, and load Bootstrap 5's JavaScript bundle (`bootstrap.bundle.min.js` includes Popper for dropdowns and tooltips). Replace jQuery calls with the new API: `bootstrap.Modal.getOrCreateInstance('#help').show()`.

**Watch for.** Other renamed attributes include `data-bs-dismiss` and `data-bs-parent`, and some class names changed (`ml-*` → `ms-*`), so grep the templates for all `data-` and utility classes during the migration. The check: an end-to-end test that clicks the launch button and asserts the modal becomes visible.

**Real-world example** — corrected fragment

```text
data-bs-toggle="modal" data-bs-target="#help"
```

**Regression check** — Open and dismiss the dialog by keyboard. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Bootstrap 5 — migrating to v5](https://getbootstrap.com/docs/5.3/migration/)
- [Bootstrap 5 — modal](https://getbootstrap.com/docs/5.3/components/modal/)

**Keywords:** `Bootstrap Upgrades, Sass and CSS Architecture, scenario, after, migration`

**Follow-ups:**

- What changes if two modals share an ID?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Kendo UI, Grids and JSReport
**topic_id:** `res-kendo`
**priority:** `Strong`

## res-kendo-001 --- How does the Kendo UI Grid handle data binding, and when do you use server-side paging, sorting and filtering?

**question_id:** `res-kendo-001`\
**topic_id:** `res-kendo`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does the Kendo UI Grid handle data binding, and when do you use server-side paging, sorting and filtering?

**Answer**

The Kendo Grid binds to a **DataSource** (local array or remote transport) that owns paging, sorting, filtering, grouping and aggregates. With **client-side operations** the whole data set is loaded and processed in the browser, which is simple but only suitable for a few thousand rows.

With **server operations** (`serverPaging`, `serverSorting`, `serverFiltering`, `serverGrouping`) the grid sends the page number, page size, sort and filter descriptors to the endpoint, which returns only the requested page and a total count.

For large data you must use server operations and translate the filter descriptors into a safe, parameterised query (`IQueryable` with an allow-list of sortable columns) so the database does the work.

In ASP.NET MVC the Kendo helpers include `ToDataSourceResult(request)` to apply those descriptors to `IQueryable` or `IEnumerable`; in Angular and Vue wrappers the same descriptors are used by the data-query helpers.

Always cap the page size on the server.

**Real-world example**

```js
$("#grid").kendoGrid({
  dataSource: {
    transport: { read: { url: "/api/orders", dataType: "json" } },
    schema: { data: "items", total: "total" },
    pageSize: 50,
    serverPaging: true, serverSorting: true, serverFiltering: true   // the server receives page, sort, filter
  },
  pageable: true, sortable: true, filterable: true,
  columns: [{ field: "id" }, { field: "customer" }, { field: "total", format: "{0:c}" }]
});
```

**Official documentation**

- [Kendo UI for Angular](https://www.telerik.com/kendo-angular-ui/components/)

**Keywords:** `Kendo Grid, DataSource, serverPaging, ToDataSourceResult, filter descriptors, IQueryable, total count`

**Follow-ups:**

-   How do you prevent dynamic sort fields from becoming an injection point?
-   How do you export the full filtered data set to Excel?
-   How do you keep the selected rows across pages?

## res-kendo-002 --- How do you keep a Kendo grid fast with large data sets?

**question_id:** `res-kendo-002`\
**topic_id:** `res-kendo`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you keep a Kendo grid fast with large data sets?

**Answer**

First move the work to the server: server paging, sorting and filtering, with indexes that match the default sort and the common filters, and a count query that is cheap (or an estimated count for very large tables).

On the client use **virtual scrolling** or small pages, reduce the number of columns and column templates (templates run per cell), avoid per-row widgets such as inline charts or nested grids until a row is expanded (lazy `detailTemplate`), turn off features not needed (grouping, reordering), and use `columns.width` rather than auto-sizing.

Debounce the filter input, cache lookup data for dropdown columns instead of fetching per row, and return slim DTOs rather than full entities. Profile with the browser performance tab and the SQL execution plan to see which side is slow.

**Real-world example**

```js
$("#grid").kendoGrid({
  dataSource: { transport: { read: "/api/orders" }, pageSize: 100, serverPaging: true, serverSorting: true,
                schema: { data: "items", total: "total" } },
  scrollable: { virtual: true },   // render only visible rows
  height: 600,
  columns: [{ field: "id", width: 90 }, { field: "customer", width: 220 }]   // fixed widths avoid reflow
});
// Also: return only the columns shown, index the sort and filter columns, avoid per-row templates and detail grids.
```

**Official documentation**

- [Kendo UI for Angular](https://www.telerik.com/kendo-angular-ui/components/)

**Keywords:** `virtual scrolling, lazy detail template, column templates, server paging, DTO, indexing, debounce`

**Follow-ups:**

-   Why is `COUNT(*)` on a huge table a problem for paging?
-   When would you choose keyset paging over offset paging?
-   How do you load dropdown column lookups efficiently?

## res-kendo-003 --- How do Kendo UI for jQuery, ASP.NET MVC helpers and the Angular/Vue wrappers differ, and what are the licensing and theming concerns?

**question_id:** `res-kendo-003`\
**topic_id:** `res-kendo`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do Kendo UI for jQuery, ASP.NET MVC helpers and the Angular/Vue wrappers differ, and what are the licensing and theming concerns?

**Answer**

Progress Telerik ships several product lines on a similar design: **Kendo UI for jQuery** (JavaScript widgets), **Telerik UI for ASP.NET MVC / Core** (server-side HTML helpers and tag helpers that emit the jQuery widget initialisation), and **Kendo UI for Angular/React/Vue** (native components, not jQuery wrappers).

They are **commercial** components, so the licence key must be installed in the build and CI, and teams should verify seats and version support. Themes (Default, Bootstrap, Material, Fluent) are delivered as Sass or CSS; the Bootstrap theme must match the Bootstrap version in use, which is one of the hidden costs of a Bootstrap upgrade, and custom brand colours are applied through the theme builder or Sass variables.

Upgrades can change rendering and APIs, so pin versions and test grids, editors and date inputs. Accessibility and localisation are supported but need verification per screen.

**Real-world example**

```text
Kendo UI for jQuery      Widgets configured in JavaScript: $("#grid").kendoGrid({...})
ASP.NET MVC helpers      @(Html.Kendo().Grid<OrderVm>().Name("grid").DataSource(d => d.Ajax().Read("Read", "Orders")))
Angular / Vue wrappers   <kendo-grid [data]="view" [pageSize]="20"></kendo-grid>   (native components, no jQuery)
Licensing                Commercial licence per developer; a licence key is required in builds
Theming                  Default, Bootstrap or Material themes, customised through Sass variables
```

**Official documentation**

- [Kendo UI for Angular](https://www.telerik.com/kendo-angular-ui/components/)

**Keywords:** `Kendo UI, Telerik, MVC helpers, jQuery, Angular wrapper, licensing, themes, Bootstrap theme`

**Follow-ups:**

-   What breaks in a Kendo theme when Bootstrap changes major version?
-   How do you store the licence key safely in CI?
-   What are the trade-offs of commercial vs open-source grids (AG Grid, TanStack)?

## res-kendo-004 --- How do you implement editing, validation and export in a data grid?

**question_id:** `res-kendo-004`\
**topic_id:** `res-kendo`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you implement editing, validation and export in a data grid?

**Answer**

Choose an edit mode (inline, popup or batch) and let the grid call create, update and destroy endpoints through its DataSource transport. Client validation (required, ranges, custom rules) gives fast feedback, but the **server must re-validate** and return field-level errors (for ASP.NET, `ModelState` or `ValidationProblemDetails`) that the grid maps back to cells.

Handle concurrency with a row version or ETag so two users editing the same row do not overwrite each other, and show a clear message on conflict. For **export**, the client-side Excel/PDF export only includes loaded rows, so large exports should run on the server (stream an `.xlsx` using a library such as ClosedXML or EPPlus, or a reporting engine) using the same filter and sort descriptors, preferably as a background job with a download link for big sets.

Escape cell values that start with `=`, `+`, `-` or `@` to avoid CSV/Excel formula injection.

**Real-world example**

```js
$("#grid").kendoGrid({
  editable: "inline",
  toolbar: ["create", "excel", "pdf"],
  excel: { fileName: "orders.xlsx", allPages: true },
  dataSource: {
    transport: { read: "/api/orders", update: { url: "/api/orders", type: "put" } },
    schema: { model: { id: "id", fields: { quantity: { type: "number", validation: { required: true, min: 1 } } } } }
  },
  columns: [{ field: "customer" }, { field: "quantity" }, { command: ["edit", "destroy"] }]
});
// Always revalidate on the server: client rules are a convenience, not security.
```

**Official documentation**

- [Kendo UI for Angular](https://www.telerik.com/kendo-angular-ui/components/)

**Keywords:** `edit mode, batch editing, validation, optimistic concurrency, Excel export, formula injection, ClosedXML`

**Follow-ups:**

-   How do you detect and present an edit conflict?
-   How would you export one million rows?
-   Why does export of loaded rows differ from export of all filtered rows?

## res-kendo-005 --- What is JSReport, and how do you use it to generate PDF and Excel reports from a .NET application?

**question_id:** `res-kendo-005`\
**topic_id:** `res-kendo`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

What is JSReport, and how do you use it to generate PDF and Excel reports from a .NET application?

**Answer**

**jsreport** is a Node.js reporting server (also usable as a .NET-hosted binary) that renders documents from **templates**: HTML with Handlebars (or other engines such as Pug), CSS, and a JSON data model, converted to PDF through headless Chrome (`chrome-pdf`) or to Excel, Word and other formats using recipes. Templates can reference **scripts** (pre/post-processing, loading data) and shared assets. A .NET application sends the template name and the JSON data to the jsreport HTTP API (or uses the jsreport .NET client) and streams the resulting bytes back, so report layout is owned by designers and can change without redeploying the application. Practices: keep the data shaping in the .NET service and the layout in the template, secure the server with authentication and put it on a private network, version templates in source control, handle timeouts and large reports with queues, and pay attention to fonts, page breaks and headers/footers in the PDF. Compared with SSRS, it is HTML/CSS-driven and lighter, but has less built-in scheduling and subscription tooling.

**Real-world example**

```csharp
// JSReport: send a template shortname and data, receive a PDF or xlsx stream
var payload = new { template = new { name = "invoice", recipe = "chrome-pdf" }, data = invoice };
var response = await http.PostAsJsonAsync("http://jsreport:5488/api/report", payload);
response.EnsureSuccessStatusCode();
await using var pdf = await response.Content.ReadAsStreamAsync();
return File(pdf, "application/pdf", "invoice.pdf");
// Use recipe "html-to-xlsx" for Excel; keep templates in the JSReport studio under version control.
```

**Worked example.** Render an invoice with enough lines for a second page. Verify page breaks, totals and repeated headers.

**Official documentation**

- [jsreport](https://jsreport.net/learn)

**Keywords:** `jsreport, Handlebars, chrome-pdf, templates, PDF generation, SSRS comparison, recipes`

**Follow-ups:**

-   How would you generate a 5,000-page PDF without timing out the request?
-   How do you protect the report server?
-   When would you still choose SSRS?

## res-kendo-incident-01 --- A remote grid shows only one page

**question_id:** `res-kendo-incident-01`\
**topic_id:** `res-kendo`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A remote grid shows only one page. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```csharp
return {data:page,total:page.length};
```

**Answer**

**What happens.** With remote (server-side) paging, the grid uses `total` to work out how many pages exist. The API returns `total: page.length`, the number of rows *on this page*, so the grid thinks the data fits on one page and hides the pager. The remaining records are unreachable.

**Fix.** Count the full filtered set *before* slicing and return that: `{ data: page, total: filteredCount }`. Apply filtering and sorting first, then count, then skip/take for the page. With a database, run the count and the page query with the same filters.

**Watch for.** Counting a huge filtered set can be expensive, so make sure the count query uses indexes, or cache it. The total must use the same filters as the data, otherwise the last page is empty or missing. The check: 25 matching rows with a page size of 10 return 10 rows and `total: 25`, and the grid shows three pages.

**Real-world example** — corrected fragment

```csharp
return {data:page,total:filteredCount};
```

**Regression check** — Return ten of 23 rows and expect three pages. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Kendo UI for Angular — Grid data binding and paging](https://www.telerik.com/kendo-angular-ui/components/grid/data-binding/)

**Keywords:** `Kendo UI, Grids and JSReport, scenario, only, page`

**Follow-ups:**

- What changes if the user changes filters on page three?
- How would you isolate this behavior from unrelated browser or network timing?
