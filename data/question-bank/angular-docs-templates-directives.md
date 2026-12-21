# TOPIC --- Angular Templates, Directives and Pipes
**topic_id:** `ng-templates`
**priority:** `Strong`

<!-- Source: Angular v17 documentation (v17.angular.io/docs): view encapsulation, component interaction, structural/attribute directives, directive composition API, pipes, template variables, dynamic components, Angular elements, binding. -->

## ng-templates-001 --- How does view encapsulation work, and when would you use Emulated, ShadowDom or None?

**question_id:** `ng-templates-001`\
**topic_id:** `ng-templates`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How does Angular view encapsulation work, and when would you choose `Emulated`, `ShadowDom` or `None`?

**Answer**

`ViewEncapsulation` controls how a component's CSS is scoped. **Emulated** (the default) rewrites selectors and tags elements with generated `_nghost-*` and `_ngcontent-*` attributes so styles only match inside that component's view; the CSS still lives in the document `<head>`. **ShadowDom** uses the browser's native shadow root, giving true isolation in both directions (global styles do not leak in). **None** adds the styles globally, which is useful for theme or reset sheets and for styling third-party markup.

Selectors such as `:host`, `:host-context()` and the deprecated `::ng-deep` let a component style its own host, react to an ancestor's class, or reach into child views. Mixing modes is possible but hard to reason about, so keep it rare.

The attribute names are a private implementation detail and must never be targeted from app code.

**Real-world example** — a themeable card that styles its host and responds to a dark-mode class on an ancestor.

```ts
@Component({
  selector: "app-card",
  standalone: true,
  encapsulation: ViewEncapsulation.Emulated,        // default, shown for clarity
  styles: [`
    :host { display: block; border: 1px solid var(--border); border-radius: 8px; }
    :host(.compact) { padding: 4px; }
    :host-context(.theme-dark) { background: #111; color: #eee; }
    h3 { margin: 0; }                               /* only matches h3 inside this component's template */
  `],
  template: `<h3><ng-content select="[title]" /></h3><ng-content />`,
})
export class CardComponent {}

// A global theme file belongs in styles.css, or in a component using ViewEncapsulation.None
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`ViewEncapsulation, Emulated, ShadowDom, :host, :host-context, ng-deep, component styles, CSS scoping`

**Follow-ups:**

-   Why is `::ng-deep` discouraged and what are the alternatives (CSS variables, `ViewEncapsulation.None` on a wrapper)?
-   How do projected (`ng-content`) elements get styled under Emulated encapsulation?

## ng-templates-002 --- What are the ways components communicate, and when do you pick each?

**question_id:** `ng-templates-002`\
**topic_id:** `ng-templates`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

What are the ways Angular components communicate with each other, and when do you pick each one?

**Answer**

Parent to child: inputs (optionally with a setter or `ngOnChanges` to react to changes). Child to parent: outputs (`EventEmitter` or `output()`), which keep the child ignorant of the parent.

A parent may also reach a child through a template reference variable or `viewChild`, which couples them tightly and should be reserved for imperative calls such as `focus()`. Unrelated components, or components far apart in the tree, communicate through a **shared service** that exposes state (signals or `BehaviorSubject`) and actions.

Prefer one-way data flow (data down, events up): it keeps change detection predictable and components reusable. Use the setter or `ngOnChanges` for derived or validated input, and treat input objects as immutable.

**Real-world example** — a parent filter bar, a child list, and a shared selection service for a distant details pane.

```ts
@Component({ selector: "app-filter", standalone: true, template: `<input (input)="changed.emit($any($event.target).value)" />` })
export class FilterComponent {
  @Output() changed = new EventEmitter<string>();                 // child -> parent
}

@Component({ selector: "app-list", standalone: true, template: `...` })
export class ListComponent {
  private _items: readonly Item[] = [];
  @Input() set items(value: readonly Item[]) { this._items = [...value].sort((a, b) => a.name.localeCompare(b.name)); }  // setter normalizes input
  get items() { return this._items; }
  constructor(private selection: SelectionService) {}
  pick(item: Item) { this.selection.select(item); }              // unrelated component via a service
}

@Injectable({ providedIn: "root" })
export class SelectionService {
  private readonly _current = signal<Item | null>(null);
  readonly current = this._current.asReadonly();
  select(item: Item) { this._current.set(item); }
}
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`component interaction, @Input, @Output, EventEmitter, input setter, ngOnChanges, shared service, one-way data flow`

**Follow-ups:**

-   Why is reaching into a child with `@ViewChild` and mutating its fields an anti-pattern?
-   How do you intercept input changes with `ngOnChanges` versus a setter?

## ng-templates-003 --- How do structural directives work, and what does the asterisk syntax desugar to?

**question_id:** `ng-templates-003`\
**topic_id:** `ng-templates`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do structural directives work, and what does the `*` syntax desugar to?

**Answer**

A structural directive changes the DOM **structure** by adding, removing or repeating a template. The `*` is syntactic sugar: Angular wraps the host element in an `<ng-template>` and applies the directive to it.

The directive injects `TemplateRef` (the blueprint) and `ViewContainerRef` (the place to render it) and calls `createEmbeddedView(template, context)` or `clear()`. The **context** object supplies `let-` variables, `$implicit` being the default one.

Only one structural directive may sit on an element (wrap with `<ng-container>` for more). Add a static `ngTemplateContextGuard` so the template type-checker knows the context type.

In Angular 17 the built-in `@if`/`@for` blocks replace most uses of `*ngIf`/`*ngFor`, but custom structural directives remain valid for permission checks, feature flags and similar logic.

**Real-world example** — a `*appHasRole` directive that renders content only when the user has a role.

```ts
@Directive({ selector: "[appHasRole]", standalone: true })
export class HasRoleDirective {
  private tpl = inject(TemplateRef<unknown>);
  private vcr = inject(ViewContainerRef);
  private auth = inject(AuthService);
  private shown = false;

  @Input({ required: true }) set appHasRole(role: string) {
    const allowed = this.auth.hasRole(role);
    if (allowed && !this.shown) { this.vcr.createEmbeddedView(this.tpl); this.shown = true; }
    else if (!allowed && this.shown) { this.vcr.clear(); this.shown = false; }
  }
}

// <button *appHasRole="'admin'">Delete</button>
// is desugared to:
// <ng-template [appHasRole]="'admin'"><button>Delete</button></ng-template>
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`structural directive, ng-template, TemplateRef, ViewContainerRef, createEmbeddedView, ng-container, template context, ngTemplateContextGuard`

**Follow-ups:**

-   Why can't an element have both `*ngIf` and `*ngFor`, and how do you combine them?
-   Why is a UI role check only a UX convenience and never a security control?

## ng-templates-004 --- How do you write an attribute directive with HostListener, HostBinding and safe DOM access?

**question_id:** `ng-templates-004`\
**topic_id:** `ng-templates`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do you write an attribute directive using `@HostListener`, `@HostBinding` and safe DOM access?

**Answer**

An attribute directive changes the appearance or behavior of an existing element. `@HostListener` subscribes to events on the host (or `window`/`document`), and `@HostBinding` (or the `host: {}` metadata) binds a host property, class or attribute.

Prefer these over touching `ElementRef.nativeElement` directly; when you must change the DOM, use `Renderer2` so the code works with server-side rendering and web workers. Inputs let the consumer configure the directive, and `exportAs` exposes its instance through a template variable.

Remember that directives are static and cannot be added dynamically at runtime.

**Real-world example** — a highlight-on-hover directive and a click-outside detector.

```ts
@Directive({ selector: "[appHighlight]", standalone: true, exportAs: "appHighlight" })
export class HighlightDirective {
  @Input("appHighlight") color = "#fff3b0";
  @HostBinding("style.backgroundColor") bg: string | null = null;
  @HostListener("mouseenter") on() { this.bg = this.color; }
  @HostListener("mouseleave") off() { this.bg = null; }
}

@Directive({ selector: "[appClickOutside]", standalone: true })
export class ClickOutsideDirective {
  @Output() appClickOutside = new EventEmitter<MouseEvent>();
  private host = inject(ElementRef<HTMLElement>);
  @HostListener("document:click", ["$event"])
  onDocClick(e: MouseEvent) {
    if (!this.host.nativeElement.contains(e.target as Node)) this.appClickOutside.emit(e);
  }
}
// <div appHighlight="lightgreen" (appClickOutside)="close()">...</div>
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`attribute directive, HostListener, HostBinding, ElementRef, Renderer2, exportAs, host metadata, DOM access`

**Follow-ups:**

-   Why prefer `Renderer2` or host bindings over `nativeElement.style`?
-   How does a `document:click` listener affect change detection?

## ng-templates-005 --- What is the directive composition API and when is it better than inheritance?

**question_id:** `ng-templates-005`\
**topic_id:** `ng-templates`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is the directive composition API (`hostDirectives`) and when is it better than inheritance?

**Answer**

`hostDirectives` lets a component or directive apply other **standalone** directives to its own host element from TypeScript, so behaviors (tooltips, focus management, menu behavior) are reused by composition rather than class inheritance or repeated template attributes.

The host directives are applied statically at compile time, their selectors are ignored, and their host bindings and listeners apply to the host element. By default their inputs and outputs are **not** part of the component's public API; expose them explicitly (and optionally alias them) in the `hostDirectives` entry.

Directives can compose other directives transitively. Execution order is deterministic: host directives run before the directive that declares them.

**Real-world example** — a design-system button that always gets a tooltip and disabled-state behavior.

```ts
@Directive({ standalone: true, selector: "[appTooltip]" })
export class TooltipDirective { @Input() text = ""; }

@Directive({ standalone: true, selector: "[appBusy]", host: { "[attr.aria-busy]": "busy" } })
export class BusyDirective { @Input() busy = false; }

@Component({
  standalone: true,
  selector: "app-action-button",
  template: `<ng-content />`,
  hostDirectives: [
    { directive: TooltipDirective, inputs: ["text: tooltip"] },     // alias the input for consumers
    { directive: BusyDirective, inputs: ["busy"] },
  ],
})
export class ActionButtonComponent {}

// <app-action-button tooltip="Save claim" [busy]="saving()">Save</app-action-button>
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`hostDirectives, directive composition, standalone directive, inputs outputs aliasing, reuse, mixins`

**Follow-ups:**

-   What limitations apply (static only, standalone only)?
-   How is this different from extending a base class with decorators?

## ng-templates-006 --- What is the difference between pure and impure pipes, and how do you write a good custom pipe?

**question_id:** `ng-templates-006`\
**topic_id:** `ng-templates`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between pure and impure pipes, and how do you write a good custom pipe?

**Answer**

A pipe transforms a value in a template. A **pure** pipe (the default) is re-evaluated only when its input **reference** (or primitive value) or its parameters change, so it acts as a cheap memoization and is the right place for formatting.

An **impure** pipe (`pure: false`) runs on every change detection pass, which is why `async` is impure and why impure pipes can be a performance trap. A pure pipe will not notice an array that was mutated in place, so return new references.

Keep pipes stateless, free of side effects, and fast; use them for display formatting, not for business rules or filtering large lists on each tick. Pipes bind tighter than the conditional operator, so parenthesize them in ternaries.

Chain pipes left to right and pass parameters after colons.

**Real-world example** — a pure pipe for file sizes and a parameterized, chained usage.

```ts
@Pipe({ name: "fileSize", standalone: true })                      // pure by default
export class FileSizePipe implements PipeTransform {
  transform(bytes: number | null | undefined, decimals = 1): string {
    if (bytes == null) return "";
    const units = ["B", "KB", "MB", "GB"];
    const i = bytes === 0 ? 0 : Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return `${(bytes / 1024 ** i).toFixed(decimals)} ${units[i]}`;
  }
}

// {{ file.size | fileSize: 2 }}
// {{ (isAdmin ? file.size : 0) | fileSize | uppercase }}         // parentheses required around the ternary
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`pure pipe, impure pipe, PipeTransform, async pipe, memoization, change detection, pipe precedence`

**Follow-ups:**

-   Why does a pure pipe not update when you `push` to an array?
-   When would you choose a pipe over a `computed` signal?

## ng-templates-007 --- How do template reference variables, template input variables and exportAs differ?

**question_id:** `ng-templates-007`\
**topic_id:** `ng-templates`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How do template reference variables (`#ref`), template input variables (`let-x`) and `exportAs` differ?

**Answer**

A **template reference variable** (`#name`) names a DOM element, a component or directive instance, or a `TemplateRef`; it is visible anywhere in the same template (and its child templates), not in ancestor templates.

On a plain element it refers to the DOM node, on a component to the instance, and `#f="ngForm"` binds to the directive's `exportAs` name to grab that directive instance. A **template input variable** (`let-item`) belongs to an `<ng-template>` and receives a property of the context object supplied when the template is rendered.

Reference variables are read-only handles; use them for simple cases (focus an input from a button) and prefer inputs/outputs or queries for anything more.

**Real-world example** — focusing an input, reading form state, and rendering a reusable row template.

```html
<input #search placeholder="Search" />
<button type="button" (click)="search.focus()">Focus</button>

<form #f="ngForm" (ngSubmit)="save(f.value)">
  <input name="email" ngModel required />
  <button [disabled]="f.invalid">Save</button>
</form>

<ng-template #row let-claim let-i="index">
  <li>{{ i + 1 }}. {{ claim.title }}</li>
</ng-template>
<ng-container *ngTemplateOutlet="row; context: { $implicit: claims[0], index: 0 }" />
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`template reference variable, exportAs, ngForm, let- variable, template context, ngTemplateOutlet, scope`

**Follow-ups:**

-   Where is a template reference variable in scope, and where is it not?
-   How do you access the same element from the component class?

## ng-templates-008 --- How do you create components dynamically at runtime?

**question_id:** `ng-templates-008`\
**topic_id:** `ng-templates`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you create components dynamically at runtime, and when is it appropriate?

**Answer**

For most cases use `NgComponentOutlet`: give it a component class and (from Angular 16.2) an `inputs` object, and Angular instantiates it, updates it when the class changes and destroys it.

For imperative control (modals, toasts, injecting custom injectors, attaching to a specific container) use `ViewContainerRef.createComponent(Type, { injector })` and set inputs with `componentRef.setInput()`, which works with `OnPush`; destroy the ref when done.

Dynamic components can be **lazy loaded** by `import()`-ing the class first. They are the right tool for plug-in style UIs, dashboards, wizards and dialogs; for a fixed, known set of variants a `@switch` is simpler and type-safe.

Always provide a way to clean up and avoid leaking refs.

**Real-world example** — a dashboard that renders widgets chosen from configuration, one of them lazy loaded.

```ts
@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [NgComponentOutlet],
  template: `@for (w of widgets(); track w.id) {
    <ng-container *ngComponentOutlet="w.component; inputs: w.inputs" />
  }`,
})
export class DashboardComponent {
  widgets = signal<{ id: string; component: Type<unknown>; inputs: Record<string, unknown> }[]>([]);
  async addRevenue() {
    const { RevenueWidget } = await import("./widgets/revenue.widget");   // lazy chunk
    this.widgets.update(w => [...w, { id: crypto.randomUUID(), component: RevenueWidget, inputs: { period: "30d" } }]);
  }
}

// Imperative
// const ref = this.vcr.createComponent(ToastComponent);
// ref.setInput("message", "Saved"); ref.onDestroy(() => ...);
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`dynamic component, NgComponentOutlet, ViewContainerRef, createComponent, setInput, lazy loading, plug-in UI`

**Follow-ups:**

-   Why is `setInput` preferred over assigning properties on `componentRef.instance`?
-   How would you give a dynamically created component its own injector?

## ng-templates-009 --- What are Angular elements and when would you ship a component as a custom element?

**question_id:** `ng-templates-009`\
**topic_id:** `ng-templates`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are Angular elements and when would you ship a component as a custom element?

**Answer**

`@angular/elements` converts an Angular component into a standards-based **custom element** (Web Component) through `createCustomElement`, registered with `customElements.define`. Inputs become attributes/properties, outputs become DOM events, and Angular change detection and data binding keep working inside it.

Use it to embed Angular widgets in non-Angular hosts (CMS pages, legacy MVC views, other frameworks), to build micro-frontend widgets or to let teams ship UI independent of the host's framework.

Trade-offs: each element bootstraps its own Angular runtime (unless sharing one), bundle size and duplicated zone.js matter, content projection support is limited, and attribute inputs are strings (use properties for objects).

**Real-world example** — embedding a claim-status widget in a legacy page.

```ts
// main.ts
(async () => {
  const app = await createApplication({ providers: [provideHttpClient()] });
  const element = createCustomElement(ClaimStatusComponent, { injector: app.injector });
  customElements.define("claim-status", element);
})();

// Host page (any framework or plain HTML)
// <claim-status claim-id="C-1001"></claim-status>
// document.querySelector("claim-status").addEventListener("statusChanged", e => console.log(e.detail));
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`Angular elements, custom element, web component, createCustomElement, micro frontend, embedding, interoperability`

**Follow-ups:**

-   How are camelCase inputs mapped to attributes?
-   What are the downsides of many small Angular elements on one page?

## ng-templates-010 --- What is the difference between property binding and attribute binding, and how do class and style bindings combine?

**question_id:** `ng-templates-010`\
**topic_id:** `ng-templates`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between property binding and attribute binding, and how do class and style bindings combine?

**Answer**

Property binding (`[prop]`) sets a **DOM property** or a directive/component input, so it works with real values (booleans, objects). HTML attributes only initialise the DOM; some attributes have no property at all (`aria-*`, `colspan`, SVG attributes), so they need **attribute binding** (`[attr.aria-label]`), and binding `null` removes the attribute.

Bind `[class.active]` or `[class]="expr"` for classes and `[style.width.px]` for styles; Angular merges static, binding and `ngClass`/`ngStyle` contributions with a defined precedence (template bindings beat host bindings, and more specific bindings beat more general ones).

Prefer `[class.x]`/`[style.x]` over `ngClass`/`ngStyle` for simple cases. Use template expressions that are fast, side-effect-free and idempotent, and avoid binding to getters that compute heavy results.

**Real-world example** — an accessible progress bar and status chip.

```html
<div role="progressbar"
     [attr.aria-valuenow]="percent"
     [attr.aria-valuemin]="0" [attr.aria-valuemax]="100"
     [style.width.%]="percent">
</div>

<span class="chip"
      [class.chip--ok]="status === 'Approved'"
      [class.chip--bad]="status === 'Rejected'"
      [attr.title]="statusHint ?? null">{{ status }}</span>

<button [disabled]="saving">Save</button>   <!-- property binding -->
<td [attr.colspan]="columns">...</td>         <!-- attribute binding: colspan is an attribute (the DOM property is colSpan) -->
```

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:**
`property binding, attribute binding, class binding, style binding, aria attributes, DOM property, template expression`

**Follow-ups:**

-   Why does `<input value="x">` and `[value]="x"` behave differently after the user types?
-   Which wins: `[class]="expr"` or a static `class="a"`?

## ng-templates-incident-01 --- A valid zero balance renders as missing

**question_id:** `ng-templates-incident-01`\
**topic_id:** `ng-templates`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A valid zero balance renders as missing. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
@if(balance){ {{balance}} }
```

**Answer**

**What happens.** `@if (balance)` uses JavaScript truthiness, and `0` is falsy. A customer with a zero balance sees the "missing" branch, as if the data had not loaded, which is wrong for a valid financial value. The same applies to `''` and `NaN`.

**Fix.** Test for absence explicitly: `@if (balance != null)`, where `!= null` matches both `null` and `undefined` and nothing else. For display with a default, use `balance ?? '—'`, not `balance || '—'`.

**Watch for.** Model "not loaded", "no account" and "zero" as different states when they mean different things. A loading flag or a discriminated state type is clearer than overloading `null`. The check: render with `0`, `null` and `150` and assert the text `0`, the missing placeholder and `150` respectively.

**Real-world example** — corrected fragment

```typescript
@if(balance != null){ {{balance}} }
```

**Regression check** — Render null and zero separately. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular templates](https://angular.dev/guide/templates)

**Keywords:** `Angular Templates, Directives and Pipes, scenario, renders, missing`

**Follow-ups:**

- What changes if balance is an empty string?
- How would you isolate this behavior from unrelated browser or network timing?
