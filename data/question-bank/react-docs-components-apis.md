# TOPIC --- React Components, Built-in Components and Legacy APIs
**topic_id:** `react-components-api`
**priority:** `Strong`

<!-- Source: react.dev/reference/react: memo, Fragment, Children, cloneElement, createElement, isValidElement, StrictMode, Profiler, Component, PureComponent, Suspense, lazy, act, Activity, ViewTransition. -->

## react-components-api-001 --- When does memo help, and how does it relate to useMemo and the React Compiler?

**question_id:** `react-components-api-001`\
**topic_id:** `react-components-api`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

When does `memo` help, what does `arePropsEqual` do, and how does it relate to `useMemo`, `useCallback` and the React Compiler?

**Answer**

`memo(Component)` skips re-rendering when the parent re-renders **and all props are shallowly equal** (`Object.is`). It only pays off when (1) the component is **expensive to render**, (2) it re-renders often with the **same props**, and (3) props are actually stable: new object, array or function literals created in the parent each render defeat it, which is why `useMemo`/`useCallback` appear next to `memo`. `memo` does not stop re-renders caused by the component's own state or by a context it reads.

A custom `arePropsEqual(prev, next)` is a last resort (deep comparison can cost more than rendering and must compare **all** props including callbacks). Cheaper alternatives come first: move state down, lift expensive children up and pass them as `children`, and avoid passing fresh objects.

The **React Compiler** automatically memoizes components and values, so manual `memo`/`useMemo`/`useCallback` is mostly unnecessary in compiled code; measure with the Profiler before adding any of it.

**Real-world example** — a heavy row that stops re-rendering while the parent types.

```tsx
const ClaimRow = memo(function ClaimRow({ claim, onSelect }: { claim: Claim; onSelect: (id: string) => void }) {
  return <tr onClick={() => onSelect(claim.id)}><td>{claim.title}</td></tr>;       // expensive in real life
});

function ClaimsTable({ claims }: { claims: Claim[] }) {
  const [filter, setFilter] = useState("");                                         // typing re-renders ClaimsTable on each key
  const select = useCallback((id: string) => navigate(`/claims/${id}`), []);       // stable identity: memo can work
  return (
    <>
      <input value={filter} onChange={e => setFilter(e.target.value)} />
      <table><tbody>{claims.filter(c => c.title.includes(filter)).map(c => <ClaimRow key={c.id} claim={c} onSelect={select} />)}</tbody></table>
    </>
  );
}
// without useCallback, a new `select` each render would make memo useless
```

**Example walkthrough.** Compare the function references across two renders with unchanged dependencies. Reusing the function identity does not cache its return value.

**Official documentation**

- [useMemo](https://react.dev/reference/react/useMemo)
- [React components](https://react.dev/reference/react/components)

**Keywords:**
`memo, arePropsEqual, shallow comparison, useCallback, useMemo, React Compiler, referential equality, re-render`

**Follow-ups:**

-   Why does `memo` not help if you pass an inline arrow function?
-   Why can a custom `arePropsEqual` introduce stale UI bugs?

## react-components-api-002 --- What are Fragments for, and when do you need the keyed form?

**question_id:** `react-components-api-002`\
**topic_id:** `react-components-api`\
**difficulty:** `Junior`\
**question_type:** `Practical`

**Question**

What are Fragments for, and when do you need the keyed `<Fragment>` form instead of `<>...</>`?

**Answer**

A component must return a single root, but you often do not want an extra wrapper element that breaks layout or HTML validity (a `<div>` inside `<tbody>` or `<dl>`). `<Fragment>` (short syntax `<>...</>`) groups children **without adding a DOM node**.

The short syntax cannot take props, so when rendering a **list of fragments** you need `<Fragment key={...}>` (for example each item renders a `<dt>` and `<dd>` pair). Fragments also matter for **state preservation**: switching between `<>{a}{b}</>` and `[a, b]` or changing position in the tree can reset state, as React matches elements by position and type.

In the newest React releases a keyed-syntax `<Fragment ref={...}>` can also take a ref, which provides a `FragmentInstance` for working with the wrapped DOM nodes without a wrapper element (check your React version); the core uses remain grouping and keys.

**Real-world example** — a definition list and table rows without wrappers.

```tsx
function Glossary({ items }: { items: { term: string; meaning: string }[] }) {
  return (
    <dl>
      {items.map(i => (
        <Fragment key={i.term}>                 {/* keyed fragment: short syntax cannot take a key */}
          <dt>{i.term}</dt>
          <dd>{i.meaning}</dd>
        </Fragment>
      ))}
    </dl>
  );
}

function ClaimRows({ claim }: { claim: Claim }) {
  return (<><tr><td>{claim.title}</td></tr><tr><td colSpan={3}>{claim.notes}</td></tr></>);   // valid inside <tbody>
}
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`Fragment, keyed fragment, short syntax, DOM wrapper, list rendering, key, valid HTML`

**Follow-ups:**

-   Why is `<div>` inside `<tbody>` a problem?
-   Does a fragment affect state preservation between renders?

## react-components-api-003 --- Why are Children utilities and cloneElement discouraged, and what do you use instead?

**question_id:** `react-components-api-003`\
**topic_id:** `react-components-api`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

Why are the `Children` utilities and `cloneElement` considered legacy patterns, and what do you use instead?

**Answer**

`Children.map/forEach/count/toArray/only` and `cloneElement` let a parent **inspect and modify its `children` elements** (injecting props, wrapping each child). They are fragile: `Children.count` does not see what a child component renders (only the element types passed in), fragments and arrays are treated oddly, extra wrappers break the logic, and `cloneElement` **hides data flow** and silently overrides props.

The React docs recommend alternatives: **explicit props** (pass an `items` array and a `renderItem` function), **render props**, **context** for compound components (a `Tabs` provider read by `Tab` children), or composition with slots (`header`, `footer` props).

They remain useful for library code that must accept arbitrary children, for example to assign keys, count or wrap each child, and `Children.toArray` re-keys children for safe reordering. `isValidElement` checks that a value is a React element before you treat it as one.

**Real-world example** — replacing `cloneElement` injection with context.

```tsx
// Fragile: each child must be a direct <Tab>; wrappers or fragments break it
function TabsLegacy({ children }: { children: React.ReactElement[] }) {
  const [active, setActive] = useState(0);
  return <>{Children.map(children, (child, i) => cloneElement(child, { active: i === active, onSelect: () => setActive(i) }))}</>;
}

// Robust: compound components with context, children can be wrapped or nested freely
const TabsContext = createContext<{ active: string; select: (id: string) => void } | null>(null);
function Tabs({ defaultId, children }: { defaultId: string; children: React.ReactNode }) {
  const [active, select] = useState(defaultId);
  return <TabsContext value={{ active, select }}>{children}</TabsContext>;     // React 19: no .Provider
}
function Tab({ id, children }: { id: string; children: React.ReactNode }) {
  const ctx = use(TabsContext)!;
  return <button role="tab" aria-selected={ctx.active === id} onClick={() => ctx.select(id)}>{children}</button>;
}
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`Children API, cloneElement, isValidElement, compound components, context, render props, composition, legacy patterns`

**Follow-ups:**

-   Why doesn't `Children.count` see elements rendered inside a child component?
-   When is `Children.toArray` still useful?

## react-components-api-004 --- What does JSX compile to, and what are createElement and elements?

**question_id:** `react-components-api-004`\
**topic_id:** `react-components-api`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

What does JSX compile to, and what are React elements, `createElement` and `isValidElement`?

**Answer**

JSX is syntax sugar: `<Button color="blue">Save</Button>` compiles to a call that creates a **React element**, a plain, immutable JavaScript object describing what to render (`type`, `props`, `key`, `ref`).

Classic transform used `React.createElement(type, props, ...children)`; the modern **automatic runtime** compiles to `jsx()`/`jsxs()` from `react/jsx-runtime`, so no `import React` is needed.

Elements are cheap **descriptions**, not DOM nodes or component instances; React compares the new element tree with the previous one (reconciliation) to decide what to change. Because elements are immutable and plain, they are safe to store in props, pass as `children` or send from Server to Client Components when serializable. `createElement` is still useful for dynamic types (`createElement(tag, props)`), and `isValidElement(x)` tells whether a value is an element, helpful when a prop can be either text or an element.

Uppercase tags are component references, lowercase are DOM strings.

**Real-world example** — dynamic heading level and element checks.

```tsx
function Heading({ level, children }: { level: 1 | 2 | 3 | 4; children: React.ReactNode }) {
  return createElement(`h${level}`, { className: "heading" }, children);   // dynamic tag without a lookup table
}

function Slot({ content }: { content: React.ReactNode | string }) {
  return isValidElement(content) ? content : <span className="plain">{content}</span>;   // wrap strings, pass elements through
}

// <Button color="blue">Save</Button> compiles (automatic runtime) to:
// jsx(Button, { color: "blue", children: "Save" })
// which returns { $$typeof: Symbol(react.element), type: Button, props: { color: "blue", children: "Save" }, key: null, ref: null }
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`JSX, createElement, jsx runtime, React element, isValidElement, reconciliation, immutable description`

**Follow-ups:**

-   Why is the object returned by JSX called a description and not a component instance?
-   What changed between the classic and automatic JSX runtimes?

## react-components-api-005 --- What does StrictMode check, and why does it run things twice?

**question_id:** `react-components-api-005`\
**topic_id:** `react-components-api`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Scenario`

**Question**

What does `<StrictMode>` check, and why does it render, run Effects and call ref callbacks twice in development?

**Answer**

Strict Mode enables **development-only** checks that surface bugs early; they do not affect production. It (1) renders components and calls state **initializers and updaters twice** to find **impure rendering** (mutating outside variables, random values during render), ignoring one result; (2) runs an **extra setup, cleanup, setup cycle for every Effect** on mount to find **missing cleanups** (an unclosed connection, a doubled event listener, double analytics); (3) re-runs **ref callbacks** an extra time to find missing ref cleanup; and (4) warns about **deprecated APIs**.

The double-effect behavior simulates a component being unmounted and remounted, which later React features (such as reusable state and `Activity`) rely on, so effects must be written to be **resilient to remount**.

The fix is never to disable Strict Mode, but to make rendering pure and add cleanup. Strict Mode can be applied to a subtree only. Network calls fired twice in development are normal; deduplicate with an abort signal or a data library.

**Real-world example** — a leaky effect that Strict Mode exposes.

```tsx
function Live({ roomId }: { roomId: string }) {
  useEffect(() => {
    const conn = createConnection(roomId);
    conn.connect();
    // BUG: no cleanup, so Strict Mode shows 2 open connections after mount
    return () => conn.disconnect();                          // FIX: matches setup, so setup/cleanup/setup is harmless
  }, [roomId]);
  return null;
}

let nextId = 0;
function Impure() {
  const id = nextId++;                                       // impure render: different id on the second (ignored) pass
  return <p>{id}</p>;
}

// index.tsx
// createRoot(el).render(<StrictMode><App /></StrictMode>);
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`StrictMode, double render, effect cleanup, impure rendering, ref callback, development only, remount safety`

**Follow-ups:**

-   Why is an API call firing twice in development not a bug to "fix" by removing Strict Mode?
-   What is the purpose of simulating an unmount/remount of effects?

## react-components-api-006 --- How do you measure render performance with Profiler?

**question_id:** `react-components-api-006`\
**topic_id:** `react-components-api`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do you measure render performance with `<Profiler>` and React DevTools before optimizing?

**Answer**

Optimize from measurements. The **React DevTools Profiler** records commits and shows which components rendered, why (props, state, hooks, parent) and how long each took, with a flamegraph and ranked chart; use "highlight updates" to see re-renders.

The programmatic **`<Profiler id onRender>`** wraps a subtree and calls `onRender(id, phase, actualDuration, baseDuration, startTime, commitTime)` after each commit: `phase` is `mount`, `update` or `nested-update`, `actualDuration` is the time rendering the committed update (smaller when memoization works), and `baseDuration` estimates the cost of a full re-render without memoization.

Profiling adds overhead, and in production it is **disabled by default** (a profiling build is required), so use development builds or the profiling build with realistic data and CPU throttling.

Combine with the browser Performance panel and Web Vitals (INP) because a fast render does not guarantee a fast interaction. Fix only the measured hot spots.

**Real-world example** — reporting slow commits for a heavy dashboard.

```tsx
function onRender(id: string, phase: "mount" | "update" | "nested-update", actualDuration: number, baseDuration: number) {
  if (actualDuration > 16) {                                   // longer than a frame
    telemetry.track("slow_render", { id, phase, actualDuration: Math.round(actualDuration), baseDuration: Math.round(baseDuration) });
  }
}

function App() {
  return (
    <Profiler id="Dashboard" onRender={onRender}>
      <Dashboard />
    </Profiler>
  );
}
// Do not wrap everything: the profiler has a cost. Use it on suspect subtrees, and in DevTools "Record why each component rendered".
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`Profiler, onRender, actualDuration, baseDuration, React DevTools, flamegraph, performance measurement, INP`

**Follow-ups:**

-   What is the difference between `actualDuration` and `baseDuration`?
-   Why is profiling disabled in normal production builds?

## react-components-api-007 --- When are class components still relevant: lifecycle, PureComponent and error boundaries?

**question_id:** `react-components-api-007`\
**topic_id:** `react-components-api`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

When are class components still relevant: what are the lifecycle methods, how does `PureComponent` work, and why are error boundaries still classes?

**Answer**

New code uses function components and Hooks, but classes still exist in legacy code and in one place there is **no Hook equivalent: error boundaries**. A class becomes an error boundary by defining `static getDerivedStateFromError(error)` (returns state so the next render shows a fallback) and/or `componentDidCatch(error, info)` (logs it, `info.componentStack`); it catches errors thrown while rendering, in lifecycle methods and in constructors of its **descendants**, but not in event handlers, async code, SSR or in the boundary itself (libraries such as `react-error-boundary` wrap this).

Lifecycle mapping: `constructor` ≈ initial state, `componentDidMount` ≈ effect on mount, `componentDidUpdate` ≈ effect with deps, `componentWillUnmount` ≈ effect cleanup, `shouldComponentUpdate` ≈ `memo`, `getSnapshotBeforeUpdate` ≈ layout reading before DOM update. **`PureComponent`** implements `shouldComponentUpdate` with a shallow comparison of props and state (equivalent to `memo` for classes), and must not receive mutated objects.

Class components cannot use Hooks, and the legacy string refs, `componentWillMount` and `UNSAFE_` lifecycles are deprecated.

**Real-world example** — a reusable error boundary with reset.

```tsx
type State = { error: Error | null };
export class ErrorBoundary extends React.Component<{ fallback: (e: Error, reset: () => void) => React.ReactNode; children: React.ReactNode }, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State { return { error }; }          // render the fallback next
  componentDidCatch(error: Error, info: React.ErrorInfo) { reportError(error, info.componentStack); }
  reset = () => this.setState({ error: null });
  render() { return this.state.error ? this.props.fallback(this.state.error, this.reset) : this.props.children; }
}

// usage: isolate a widget so a crash does not take down the page
// <ErrorBoundary fallback={(e, reset) => <button onClick={reset}>Retry ({e.message})</button>}><RevenueChart /></ErrorBoundary>
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`class component, lifecycle methods, PureComponent, shouldComponentUpdate, error boundary, getDerivedStateFromError, componentDidCatch`

**Follow-ups:**

-   Which errors does an error boundary not catch?
-   How would you migrate a class component to a function component incrementally?

## react-components-api-008 --- How do Suspense and lazy work together, and how do nested boundaries and transitions affect fallbacks?

**question_id:** `react-components-api-008`\
**topic_id:** `react-components-api`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do `Suspense` and `lazy` work together, and how do nested boundaries and Transitions affect which fallbacks users see?

**Answer**

`<Suspense fallback>` displays the fallback while any descendant is "suspended": waiting for **lazy-loaded code** (`lazy(() => import(...))`), data read with `use()` or a Suspense-enabled framework/library (not data fetched in effects).

Place boundaries to control the loading experience: one coarse boundary shows one big spinner, **nested** boundaries reveal content progressively as each part is ready (and with streaming SSR, the shell is sent first and boundaries fill in later).

Updates triggered in a **Transition** (`startTransition`/`useTransition`) keep the **already revealed UI** on screen instead of replacing it with a fallback (you can show an `isPending` hint), whereas urgent updates that suspend show the fallback again; boundaries also support `key` to reset.

A thrown promise is not an error, but a rejected one goes to the nearest **error boundary**, so pair them. `lazy` components must be declared at module level, and `lazy` is for route-level or heavy, rarely used UI such as editors and charts.

**Real-world example** — route-level lazy loading with nested boundaries and a transition.

```tsx
const ReportsPage = lazy(() => import("./ReportsPage"));            // module level, never inside a component
const RevenueChart = lazy(() => import("./RevenueChart"));

function App() {
  const [isPending, startTransition] = useTransition();
  const [tab, setTab] = useState<"claims" | "reports">("claims");
  return (
    <>
      <nav aria-busy={isPending}>
        <button onClick={() => startTransition(() => setTab("reports"))}>Reports</button>   {/* keeps current tab visible while loading */}
      </nav>
      <ErrorBoundary fallback={() => <p>Failed to load</p>}>
        <Suspense fallback={<PageSkeleton />}>
          {tab === "claims" ? <ClaimsPage /> : <ReportsPage />}
          <Suspense fallback={<ChartSkeleton />}><RevenueChart /></Suspense>   {/* inner boundary reveals independently */}
        </Suspense>
      </ErrorBoundary>
    </>
  );
}
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`Suspense, lazy, code splitting, fallback, nested boundaries, transitions, streaming SSR, error boundary`

**Follow-ups:**

-   Why doesn't data fetched in `useEffect` trigger Suspense?
-   Why is `lazy()` inside a component body a bug?

## react-components-api-009 --- How do you test updates correctly with act?

**question_id:** `react-components-api-009`\
**topic_id:** `react-components-api`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What does `act` do in tests, and when do you need it explicitly?

**Answer**

`act` makes a test behave like the browser: it **flushes all pending React work** (renders, state updates, effects) triggered inside its callback before the assertions run, so the output you assert on reflects the final state.

Without it, React warns "not wrapped in act(...)" because an update happened outside the testing boundary. Use `await act(async () => { ... })` for code that awaits promises (resolving mocks, timers) and the synchronous form for events.

In practice **React Testing Library already wraps** its `render`, `fireEvent`, `userEvent` helpers and `waitFor`/`findBy*` in `act`, so you rarely call it yourself; you need it when you trigger updates by hand (calling a store's setter, firing a timer with fake timers, a manual subscription callback) or when testing hooks and low-level code.

Do not wrap assertions inside `act`, and do not reach for `act` to silence warnings from unfinished async work: await the thing that changes the UI (`findBy`, `waitFor`) instead.

**Real-world example** — updating from a store and advancing fake timers.

```tsx
it("shows the toast and hides it after 3 seconds", async () => {
  vi.useFakeTimers();
  render(<ToastHost />);

  await act(async () => { toastStore.push("Saved"); });             // update outside RTL helpers
  expect(screen.getByRole("status")).toHaveTextContent("Saved");

  await act(async () => { await vi.advanceTimersByTimeAsync(3000); });
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  vi.useRealTimers();
});
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`act, testing, React Testing Library, async act, fake timers, flush effects, not wrapped in act warning`

**Follow-ups:**

-   Why does RTL rarely need an explicit `act`?
-   What is the right fix for a "not wrapped in act" warning from async work?

## react-components-api-010 --- What is Activity and how does it differ from conditional rendering?

**question_id:** `react-components-api-010`\
**topic_id:** `react-components-api`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is `<Activity>` and how does it differ from conditionally rendering or hiding a component with CSS?

**Answer**

`<Activity mode="visible" | "hidden">` lets you **hide and restore both the UI and the internal state** of its subtree. When hidden, React hides the DOM (`display: none`), **destroys its Effects** (cleaning up subscriptions, timers and listeners so hidden content has no side effects), and keeps rendering the children at a **lower priority** when props change.

When shown again, state is **restored** and Effects are re-created. This differs from `{show && <Tab />}` (unmount: state and DOM lost, state must be lifted or persisted to survive) and from CSS `display: none` only (state kept but Effects keep running and doing work in the background).

Good uses: tabbed or wizard UIs where you want state kept (scroll, form drafts, expanded rows), **pre-rendering** likely-next content at low priority so navigation feels instant, and keeping a back-navigation page alive.

Caveats: hidden components still use memory and receive updates, so use it for a few high-value subtrees, and a component that renders only text renders nothing when hidden. Cleanup in effects must be correct, or hiding exposes bugs.

**Real-world example** — tabs that preserve form drafts and stop live subscriptions while hidden.

```tsx
function Workspace() {
  const [tab, setTab] = useState<"claim" | "notes">("claim");
  return (
    <>
      <TabBar value={tab} onChange={setTab} />
      <Activity mode={tab === "claim" ? "visible" : "hidden"}><ClaimForm /></Activity>   {/* draft state kept */}
      <Activity mode={tab === "notes" ? "visible" : "hidden"}><LiveNotes /></Activity>   {/* socket effect cleaned while hidden */}
    </>
  );
}
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`Activity, hidden mode, state preservation, effect cleanup, pre-rendering, conditional rendering, background rendering`

**Follow-ups:**

-   What happens to a `useEffect` subscription when its Activity is hidden?
-   When would unmounting still be the better choice?

## react-components-api-011 --- How do ViewTransition and addTransitionType animate UI changes?

**question_id:** `react-components-api-011`\
**topic_id:** `react-components-api`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do `<ViewTransition>` and `addTransitionType` animate UI changes in React?

**Answer**

`<ViewTransition>` (a newer API; depending on your React version it may still require the Canary channel) wraps part of the tree so React animates it using the browser **View Transition API**.

React assigns a `view-transition-name` to the nearest DOM node, **calls `document.startViewTransition` itself** at the right moment (you should not), and only animates updates caused by **Transitions** (`startTransition`/`useTransition`), `Suspense` reveals or `useDeferredValue`, not by arbitrary urgent updates.

It can animate **enter/exit** (mounting, unmounting, Activity or Suspense reveals), **update** (content or layout changes), and **shared element** transitions (the same `name` on two elements across views).

Multiple updates during an animation are batched. `addTransitionType('navigate-forward')` tags the current Transition so `ViewTransition` props such as `enter`/`exit` can map a type to a CSS class for direction-aware animations.

Style the pseudo-elements with `::view-transition-*` CSS and respect `prefers-reduced-motion`; browsers without the API fall back to no animation.

**Real-world example** — a shared-element thumbnail to detail transition.

```tsx
function ClaimCard({ claim }: { claim: Claim }) {
  const [isPending, startTransition] = useTransition();
  return (
    <button onClick={() => startTransition(() => {
      addTransitionType("navigate-forward");               // tag for direction-specific CSS
      router.push(`/claims/${claim.id}`);
    })}>
      <ViewTransition name={`claim-photo-${claim.id}`}>    {/* same name on the detail page: shared element animation */}
        <img src={claim.photo} alt="" width={120} height={80} />
      </ViewTransition>
    </button>
  );
}

// CSS: respect reduced motion
// @media (prefers-reduced-motion: reduce) { ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; } }
```

**Official documentation**

- [React components](https://react.dev/reference/react/components)

**Keywords:**
`ViewTransition, addTransitionType, View Transition API, shared element transition, startTransition, animation, prefers-reduced-motion`

**Follow-ups:**

-   Why shouldn't application code call `document.startViewTransition` itself?
-   Which updates are eligible to animate and which are not?

## react-components-api-incident-01 --- A custom button submits its surrounding form

**question_id:** `react-components-api-incident-01`\
**topic_id:** `react-components-api`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A custom button submits its surrounding form. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```tsx
<button onClick={open}>Preview</button>
```

**Answer**

**What happens.** A `<button>` inside a `<form>` has `type="submit"` by default. Clicking "Preview" runs `open`, and then the browser also submits the form: the page reloads or the form's `onSubmit` fires, saving a half-finished form.

**Fix.** Give non-submitting buttons an explicit type: `<button type="button" onClick={open}>Preview</button>`. A reusable `Button` component should default `type` to `"button"` and require callers to opt into `"submit"`.

**Watch for.** Calling `e.preventDefault()` in the click handler also stops it, but it's easy to forget and hides the intent. Pressing Enter in a text field submits through the first submit button, so make sure that is the button you expect. The check: render the form with an `onSubmit` spy, click Preview with Testing Library, and assert the spy was not called while `open` was.

**Real-world example** — corrected fragment

```tsx
<button type="button" onClick={open}>Preview</button>
```

**Regression check** — Click Preview and count submit events. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [React — <button> / common components](https://react.dev/reference/react-dom/components/common)
- [HTML button: type attribute (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/button#type)

**Keywords:** `React Components, Built-in Components and Legacy APIs, scenario, surrounding, form`

**Follow-ups:**

- What changes if the same component must sometimes submit?
- How would you isolate this behavior from unrelated browser or network timing?
