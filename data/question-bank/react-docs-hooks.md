# TOPIC --- React Hooks Reference Deep Dive
**topic_id:** `react-hooks-ref`
**priority:** `Core`

<!-- Source: react.dev/reference/react (current docs, React 19.x): useState, useRef, forwardRef, useImperativeHandle, useLayoutEffect, useInsertionEffect, useEffectEvent, useId, useDeferredValue, useOptimistic, use. Complements react-hooks-001..005. -->

## react-hooks-ref-001 --- What are the subtleties of useState: lazy initialization, updater purity, object state and resetting with a key?

**question_id:** `react-hooks-ref-001`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What are the subtleties of `useState`: lazy initialization, updater purity, object state and resetting state with a `key`?

**Answer**

Pass an **initializer function** (`useState(() => load())`) when the initial value is expensive; `useState(load())` still runs `load()` on every render, only the result is ignored. State is a **snapshot**: calling `setCount(count + 1)` three times in one handler adds 1, because `count` is the same value in that render; use the **updater form** (`setCount(c => c + 1)`) to chain.

Updater and initializer functions must be **pure** (Strict Mode calls them twice). Objects and arrays must be replaced, not mutated, because React compares with `Object.is`; spread or use a library such as Immer.

React also bails out when the new value equals the old one. To **reset** a component's state, give it a different `key` (the old instance unmounts, the new one starts fresh) rather than writing an effect that copies props into state, and avoid storing values that can be **derived** during render.

Setting state during rendering is only allowed for the same component to adjust state from a previous render (a rarely needed pattern) and never for other components.

**Real-world example** — lazy init from storage, a chained update and a reset by key.

```tsx
function Filters() {
  const [filters, setFilters] = useState(() => JSON.parse(localStorage.getItem("filters") ?? "{}"));  // runs once
  const [clicks, setClicks] = useState(0);

  function addThree() {
    setClicks(c => c + 1); setClicks(c => c + 1); setClicks(c => c + 1);   // +3 (setClicks(clicks + 1) x3 would be +1)
  }
  function setStatus(status: string) {
    setFilters((f: Record<string, string>) => ({ ...f, status }));         // new object, never f.status = status
  }
  return <button onClick={addThree}>{clicks}</button>;
}

// reset the editor when the selected claim changes: no useEffect(() => setDraft(claim), [claim])
function ClaimPage({ claim }: { claim: Claim }) {
  return <ClaimEditor key={claim.id} claim={claim} />;     // new key = fresh state
}
```

**Official documentation**

- [useState](https://react.dev/reference/react/useState)
- [React Hooks](https://react.dev/reference/react/hooks)

**Keywords:**
`useState, lazy initializer, updater function, state snapshot, immutability, key reset, derived state, Strict Mode`

**Follow-ups:**

-   Why does `setCount(count + 1)` three times add only one?
-   Why is copying props into state in an effect usually a bug?

## react-hooks-ref-002 --- When do you use useRef, and what are the rules about reading and writing ref.current?

**question_id:** `react-hooks-ref-002`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

When do you use `useRef`, and what are the rules about reading and writing `ref.current`?

**Answer**

`useRef` returns a stable mutable object `{ current }` that survives re-renders and **does not trigger a re-render** when changed. Use it for (1) **DOM node handles** (focus, scroll, measurement, media playback) and (2) **mutable values that are not part of the UI output**: timer and subscription ids, the previous value, "latest value" boxes for callbacks.

Rules: do **not read or write `ref.current` during rendering** (it makes components impure and unpredictable); do it in event handlers and effects. The exception is lazy initialization of a ref that is only set once (`if (ref.current === null) ref.current = new Expensive()`).

If a value should appear on screen, it belongs in state. A **ref callback** (`ref={node => ...}`) runs when the node mounts and, in React 19, may **return a cleanup function** that runs on unmount, which makes it a good place for observers; the callback is re-run when its identity changes, so memoize it when needed.

Avoid overusing refs to imperatively control children when props could express the same thing.

**Real-world example** — focus management, a debounce timer and an IntersectionObserver ref callback.

```tsx
function SearchBox({ onSearch }: { onSearch: (q: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);          // not rendered, so a ref not state

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onSearch(e.target.value), 300);
  }
  return (
    <>
      <input ref={inputRef} onChange={onChange} />
      <button onClick={() => { inputRef.current!.value = ""; inputRef.current!.focus(); }}>Clear</button>
    </>
  );
}

// React 19: ref callback with cleanup
const lazyImage = useCallback((el: HTMLImageElement | null) => {
  if (!el) return;
  const io = new IntersectionObserver(([e]) => e.isIntersecting && (el.src = el.dataset.src!));
  io.observe(el);
  return () => io.disconnect();                                  // runs on unmount / ref change
}, []);
```

**Example walkthrough.** Compare the function references across two renders with unchanged dependencies. Reusing the function identity does not cache its return value.

**Official documentation**

- [React Hooks](https://react.dev/reference/react/hooks)

**Keywords:**
`useRef, ref.current, DOM ref, ref callback, ref cleanup, mutable value, impure render, timers`

**Follow-ups:**

-   Why shouldn't you read `ref.current` while rendering?
-   When is a ref callback better than a `useRef` object?

## react-hooks-ref-003 --- How do refs reach child components: forwardRef, ref as a prop and useImperativeHandle?

**question_id:** `react-hooks-ref-003`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do refs reach child components in React 19: `forwardRef`, `ref` as a prop and `useImperativeHandle`?

**Answer**

By default a function component cannot receive a `ref`. In **React 19, `ref` is an ordinary prop** for function components, so you destructure it and pass it to a DOM node; `forwardRef` is no longer necessary (and is planned to be deprecated), though it is required in React 18 and earlier and still works.

Exposing the entire DOM node gives parents too much power, so use **`useImperativeHandle(ref, () => ({ focus, scrollToEnd }), [deps])`** to expose a small, intentional API (methods) instead of the node.

Keep imperative handles for things props cannot express well (focus, scroll, play/pause, open/close); anything else should be controlled by props and state. Design the handle as a stable, minimal contract and remember a parent's ref is `null` until the child commits.

**Real-world example** — a text field exposing only `focus()` and `clear()`.

```tsx
type FieldHandle = { focus(): void; clear(): void };

// React 19: ref is just a prop
function Field({ ref, ...props }: React.ComponentProps<"input"> & { ref?: React.Ref<FieldHandle> }) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    clear: () => { if (inputRef.current) inputRef.current.value = ""; },
  }), []);
  return <input ref={inputRef} {...props} />;
}

// React 18 and earlier
const FieldLegacy = forwardRef<FieldHandle, React.ComponentProps<"input">>((props, ref) => {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus(), clear() { /* ... */ } }), []);
  return <input ref={inputRef} {...props} />;
});

// parent: const f = useRef<FieldHandle>(null);  <Field ref={f} />  <button onClick={() => f.current?.focus()}>Edit</button>
```

**Official documentation**

- [React Hooks](https://react.dev/reference/react/hooks)

**Keywords:**
`forwardRef, ref as prop, useImperativeHandle, React 19, imperative API, ref forwarding, encapsulation`

**Follow-ups:**

-   Why expose a handle instead of the DOM node?
-   What changes in a codebase when you remove `forwardRef` for React 19?

## react-hooks-ref-004 --- What is the difference between useEffect, useLayoutEffect and useInsertionEffect?

**question_id:** `react-hooks-ref-004`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between `useEffect`, `useLayoutEffect` and `useInsertionEffect`, and when do you reach for each?

**Answer**

All three run after rendering, at different moments. **`useInsertionEffect`** fires first, **before any layout effects**, and is only for **CSS-in-JS library authors** to inject `<style>` rules so layout effects that read layout see the correct styles; it cannot update state and refs are not attached yet. **`useLayoutEffect`** runs synchronously **after DOM mutations but before the browser paints**; use it to measure layout (size, position) and apply a correction before the user sees a frame, such as tooltips, popovers and scroll restoration.

It **blocks painting**, so keep it fast, and, like every effect, it does not run during server rendering (older React versions logged a warning for it in SSR, so prefer `useEffect` unless you really need the pre-paint timing). **`useEffect`** runs after paint and is the default for synchronizing with external systems (subscriptions, network, analytics).

Using `useEffect` for measurement causes a visible flicker (first paint wrong, then fixed); using `useLayoutEffect` for non-layout work delays the first frame.

**Real-world example** — a tooltip positioned without flicker.

```tsx
function Tooltip({ anchor, children }: { anchor: HTMLElement | null; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {                                    // measured before paint: no flash at (0,0)
    if (!anchor || !ref.current) return;
    const a = anchor.getBoundingClientRect(), t = ref.current.getBoundingClientRect();
    setPos({ top: a.bottom + 8, left: Math.min(a.left, window.innerWidth - t.width - 8) });
  }, [anchor, children]);

  return <div ref={ref} style={{ position: "fixed", ...pos }} role="tooltip">{children}</div>;
}

// useEffect(() => { analytics.track("tooltip_shown") }, []);              // not layout related: after paint is fine
// useInsertionEffect(() => { document.head.appendChild(styleTag) }, []); // CSS-in-JS library internals only
```

**Official documentation**

- [useEffect](https://react.dev/reference/react/useEffect)
- [React Hooks](https://react.dev/reference/react/hooks)

**Keywords:**
`useEffect, useLayoutEffect, useInsertionEffect, paint, layout measurement, flicker, CSS-in-JS, SSR`

**Follow-ups:**

-   Why can't a layout effect run during server rendering, and what does that mean for first paint?
-   What does a layout effect cost in terms of frame time?

## react-hooks-ref-005 --- What problem does useEffectEvent solve, and how is it different from silencing the dependency lint?

**question_id:** `react-hooks-ref-005`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What problem does `useEffectEvent` solve, and how is it different from silencing the exhaustive-deps lint rule?

**Answer**

Some code inside an effect is **reactive** (it must re-run when a value changes, such as the room id to connect to) and some is **event-like** (it should always read the latest props and state but must **not** cause the effect to re-run, such as showing a toast with the current theme when a connection succeeds). `useEffectEvent(fn)` wraps the event-like part: the returned function always sees the **latest committed props and state**, is **excluded from the dependency array**, and can be called only from inside effects (or other Effect Events), not during render or passed to children.

It is **not** a way to hide dependencies: if a value is truly part of what the effect synchronizes with, it must stay in the dependencies; misusing it hides bugs. Effect Event identities change every render (intentionally), so do not pass them around or list them as dependencies.

Before `useEffectEvent`, the workaround was a ref holding the latest callback.

**Real-world example** — reconnect only when the room changes, but notify with the current theme.

```tsx
function ChatRoom({ roomId, theme }: { roomId: string; theme: "light" | "dark" }) {
  const onConnected = useEffectEvent(() => {
    showNotification("Connected", theme);                 // reads the latest theme without re-running the effect
  });

  useEffect(() => {
    const connection = createConnection(roomId);
    connection.on("connected", () => onConnected());
    connection.connect();
    return () => connection.disconnect();
  }, [roomId]);                                           // theme and onConnected are not dependencies
  return <h1>Room {roomId}</h1>;
}

// Anti-pattern: using it to dodge a dependency that really matters
// const send = useEffectEvent(() => api.post(roomId, text));  // hides that the effect depends on roomId
```

**Official documentation**

- [React Hooks](https://react.dev/reference/react/hooks)

**Keywords:**
`useEffectEvent, Effect Event, effect dependencies, exhaustive-deps, reactive vs non-reactive logic, latest value, stale closure`

**Follow-ups:**

-   Why can't an Effect Event be passed to a child component?
-   How did people solve this before, with a ref for the latest callback?

## react-hooks-ref-006 --- What is useId for, and why can't you use Math.random or a counter?

**question_id:** `react-hooks-ref-006`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

What is `useId` for, and why can't you use `Math.random()` or a global counter for DOM ids?

**Answer**

`useId` generates a **stable, unique id string** per component instance, used to link form controls and labels or to connect ARIA attributes (`aria-describedby`, `aria-labelledby`).

A random value or incrementing counter produces different ids on the **server and the client** (and in a different order depending on hydration order), causing hydration mismatches and broken label associations, while `useId` is derived from the component's position in the tree so server HTML and client agree.

Do not use it to generate **list keys** (those must come from your data). Call it once per component and derive related ids by suffix (`id + "-error"`). When several independent React apps share a page, give each root an `identifierPrefix` (and the same prefix on server and client) to avoid collisions.

The generated string contains colons, so avoid using it in CSS selectors or `querySelector` without escaping.

**Real-world example** — a reusable field with associated label, hint and error.

```tsx
function TextField({ label, hint, error }: { label: string; hint?: string; error?: string }) {
  const id = useId();
  const hintId = `${id}-hint`, errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={!!error}
             aria-describedby={[hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined} />
      {hint && <small id={hintId}>{hint}</small>}
      {error && <small id={errorId} role="alert">{error}</small>}
    </div>
  );
}

// two TextFields on one page get different ids, and the SSR output matches hydration
```

**Official documentation**

- [React Hooks](https://react.dev/reference/react/hooks)

**Keywords:**
`useId, accessibility, label htmlFor, aria-describedby, hydration, identifierPrefix, unique ids, SSR`

**Follow-ups:**

-   Why is a module-level counter unsafe with server rendering?
-   Why shouldn't `useId` be used for list keys?

## react-hooks-ref-007 --- How do useDeferredValue and startTransition differ, and when is useDeferredValue better than debouncing?

**question_id:** `react-hooks-ref-007`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do `useDeferredValue` and `startTransition` differ, and when is `useDeferredValue` better than debouncing?

**Answer**

Both mark work as **non-urgent** so urgent updates (typing, clicking) stay responsive. `startTransition`/`useTransition` wrap the **state update** you control (you call `setState` inside), and provide `isPending`. `useDeferredValue(value)` wraps a **value you receive** (a prop or state you do not own) and returns a lagging copy: React first re-renders with the old value, then re-renders in the background with the new one, and **interrupts** that background render if the value changes again.

Unlike debouncing, there is **no fixed delay** (fast devices update immediately), the work is **interruptible**, and there is no extra timer state; but it does not reduce network requests (debounce still wins for API calls).

For it to help, the slow child should be wrapped in `memo` so it does not re-render with the urgent update. `useDeferredValue(value, initialValue)` (React 19) lets the first render use an initial value and defers the real one, useful for expensive initial content.

A value that is updated **inside** a Transition is not deferred again. Pass primitives or objects created outside render, otherwise the deferred value changes every render.

**Real-world example** — typing stays instant while a heavy results list lags behind.

```tsx
function Search() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;

  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />       {/* urgent: never lags */}
      <div style={{ opacity: isStale ? 0.6 : 1 }}>
        <SlowResults query={deferredQuery} />                                {/* non-urgent: may lag, interruptible */}
      </div>
    </>
  );
}
const SlowResults = memo(function SlowResults({ query }: { query: string }) { /* expensive filtering/rendering */ return null; });
```

**Official documentation**

- [React Hooks](https://react.dev/reference/react/hooks)

**Keywords:**
`useDeferredValue, startTransition, useTransition, concurrent rendering, debounce, memo, interruptible rendering, isPending`

**Follow-ups:**

-   Why does `useDeferredValue` do nothing useful without `memo` on the slow child?
-   Why does it not replace debouncing network calls?

## react-hooks-ref-008 --- How does useOptimistic work, and why must the setter run inside an Action?

**question_id:** `react-hooks-ref-008`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does `useOptimistic` work, and why must its setter be called inside an Action (Transition)?

**Answer**

`useOptimistic(value, reducer?)` returns `[optimisticState, setOptimistic]`. While no Action is pending, `optimisticState` equals the real `value`; when you call `setOptimistic(next)` inside an **Action** (a function passed to `startTransition`, a `<form action>`, or `useActionState`'s action) the UI immediately shows the optimistic value, and when the Action finishes React **discards the optimistic layer and re-renders with the real value**: if the server confirmed the change, `value` has already been updated and nothing visibly changes; if it failed, the UI **automatically reverts**.

Calling the setter outside an Action only flashes the optimistic state because no Transition holds it, and React warns. A reducer lets you apply a pending change onto the current list (for example, append a temporary item).

Combine it with an error message from the server, mark pending items visually, and remember the optimistic item has no server id yet (use a temporary key and the real one after).

**Real-world example** — an instantly appearing comment with rollback on failure.

```tsx
function Comments({ comments, addComment }: { comments: Comment[]; addComment: (text: string) => Promise<void> }) {
  const [optimistic, addOptimistic] = useOptimistic(
    comments,
    (current: Comment[], text: string) => [...current, { id: `tmp-${crypto.randomUUID()}`, text, pending: true }],
  );

  async function submit(formData: FormData) {            // a form Action: runs inside a Transition
    const text = String(formData.get("text"));
    addOptimistic(text);                                 // shows right away
    await addComment(text);                              // if this throws or rejects, the temp item disappears
  }

  return (
    <form action={submit}>
      <ul>{optimistic.map(c => <li key={c.id} style={{ opacity: c.pending ? 0.5 : 1 }}>{c.text}</li>)}</ul>
      <input name="text" /><button>Post</button>
    </form>
  );
}
```

**Official documentation**

- [React Hooks](https://react.dev/reference/react/hooks)

**Keywords:**
`useOptimistic, optimistic UI, Actions, Transition, form action, rollback, pending state, React 19`

**Follow-ups:**

-   What does the user see if the request fails?
-   How does this compare with optimistic updates in TanStack Query?

## react-hooks-ref-009 --- What does the use API do, and how does it differ from a Hook?

**question_id:** `react-hooks-ref-009`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What does the `use` API do with promises and context, and how does it differ from a Hook?

**Answer**

`use(resource)` reads a resource during render. With a **Promise** it suspends the component until the promise resolves (the nearest `<Suspense>` shows its fallback, a rejection goes to the nearest error boundary), and returns the value.

With a **Context** it reads like `useContext`, but, unlike Hooks, `use` can be called **conditionally and in loops** (still only inside components or Hooks). The key rule for promises: they must be **stable across renders**, so create them outside render (a Server Component, a cache, a router loader, a Suspense-compatible library) and pass them down; creating a new promise inside a Client Component's render makes it start over every render.

Prefer passing a promise from a Server Component to a Client Component (which `use`s it) to stream data. `use` cannot read a promise created in `useEffect`, and for server-only code, `async/await` in Server Components is simpler.

**Real-world example** — a server component starts the fetch; a client component unwraps it behind Suspense.

```tsx
// server component
export default function ClaimPage({ params }: { params: { id: string } }) {
  const claimPromise = getClaim(params.id);             // started on the server, not awaited
  return (
    <Suspense fallback={<ClaimSkeleton />}>
      <ClaimDetails claimPromise={claimPromise} />
    </Suspense>
  );
}

// client component
"use client";
function ClaimDetails({ claimPromise }: { claimPromise: Promise<Claim> }) {
  const claim = use(claimPromise);                       // suspends until resolved, throws to an error boundary on rejection
  const theme = claim.priority ? use(ThemeContext) : null;   // conditional use() is allowed (a Hook would not be)
  return <h1>{claim.title}</h1>;
}
```

**Official documentation**

- [React Hooks](https://react.dev/reference/react/hooks)

**Keywords:**
`use API, Suspense, promise, context, conditional call, error boundary, streaming, React 19, Server Components`

**Follow-ups:**

-   Why must the promise passed to `use` be stable between renders?
-   How is `use(Context)` different from `useContext` in practice?

## react-hooks-ref-incident-01 --- A save indicator never repaints

**question_id:** `react-hooks-ref-incident-01`\
**topic_id:** `react-hooks-ref`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A save indicator never repaints. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```tsx
saving.current=true;
```

**Answer**

**What happens.** Changing `ref.current` doesn't tell React anything. Refs are for values that *shouldn't* cause a re-render, so `saving.current = true` updates the value but the component doesn't render again, and the "Saving…" indicator never appears.

**Fix.** Keep anything the UI shows in state: `const [saving, setSaving] = useState(false)`, then `setSaving(true)` before the request and `setSaving(false)` in `finally`. React re-renders on each change.

**Watch for.** Refs are still right for timers, DOM nodes and "latest value" holders used in callbacks. Don't read `ref.current` during rendering for display. If a value is needed both for rendering and for an event callback that must not re-render, keep it in state and mirror it in a ref. The check: with Testing Library, click Save with a pending request, assert "Saving…" is visible, then resolve the request and assert it disappears.

**Real-world example** — corrected fragment

```tsx
const [saving,setSaving]=useState(false);
```

**Regression check** — Hold a save pending and assert the indicator appears after setSaving(true). Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [useState](https://react.dev/reference/react/useState)

**Keywords:** `React Hooks Reference Deep Dive, scenario, never, repaints`

**Follow-ups:**

- What changes if the saving state spans sibling components?
- How would you isolate this behavior from unrelated browser or network timing?
