# TOPIC --- React 19, Server Components APIs and Debugging
**topic_id:** `react-server-apis`
**priority:** `Strong`

<!-- Source: react.dev/reference/react: cache, cacheSignal, experimental_taintObjectReference/UniqueValue, captureOwnerStack, useTransition (Actions), createContext (React 19). -->

## react-server-apis-001 --- What do cache and cacheSignal do in Server Components?

**question_id:** `react-server-apis-001`\
**topic_id:** `react-server-apis`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What do `cache` and `cacheSignal` do in React Server Components, and how do they relate to `fetch` memoization?

**Answer**

`cache(fn)` returns a **memoized** version of `fn` that is shared for the duration of **one server request**: when several Server Components call the cached function with the same arguments, the work (a database query, an expensive computation) runs once and the result is reused; React invalidates all caches on every new request.

Call `cache` at **module level**, not inside components (each `cache()` call makes a separate cache). Arguments are compared by identity for objects, so pass primitives or the same object reference.

Errors are cached too. It is **for Server Components only**. This lets sibling components fetch what they need independently (data colocation) without prop drilling or duplicated queries. `cacheSignal()` returns an `AbortSignal` that aborts **when the cache lifetime ends** (render finished, aborted or failed), so you can cancel in-flight requests and ignore errors from cancellation.

Extended `fetch` memoization in frameworks is a similar idea built into the framework; use `cache` for non-fetch calls such as ORM queries.

**Real-world example** — sharing one user lookup across layout, header and page.

```tsx
// data.ts (module level)
export const getClaim = cache(async (id: string) => {
  const signal = cacheSignal();                                       // aborted when this request's render is over
  const res = await fetch(`${API}/claims/${id}`, { signal: signal ?? undefined });
  if (!res.ok) throw new Error(`Claim ${id} not found`);
  return (await res.json()) as Claim;
});

// Both call getClaim("C1"): one network request per server render
async function ClaimHeader({ id }: { id: string }) { const c = await getClaim(id); return <h1>{c.title}</h1>; }
async function ClaimSummary({ id }: { id: string }) { const c = await getClaim(id); return <p>{c.summary}</p>; }
```

**Official documentation**

- [React server APIs](https://react.dev/reference/react-dom/server)

**Keywords:**
`cache, cacheSignal, Server Components, memoization, request scope, data colocation, AbortSignal, deduplication`

**Follow-ups:**

-   Why must `cache` be called outside components?
-   How does request-scoped memoization differ from a cross-request cache such as a CDN or Redis?

## react-server-apis-002 --- How do the taint APIs help prevent leaking secrets to Client Components, and what are their limits?

**question_id:** `react-server-apis-002`\
**topic_id:** `react-server-apis`\
**difficulty:** `Expert`\
**question_type:** `Conceptual / Design`

**Question**

How do `experimental_taintObjectReference` and `experimental_taintUniqueValue` help prevent leaking secrets to the client, and what are their limits?

**Answer**

In a Server Components app, anything you pass as **props to a Client Component** is serialized into the HTML or RSC payload and sent to the browser. The experimental taint APIs (only on the experimental channel and only in Server Components) register values that must **never** cross that boundary: `taintObjectReference(message, obj)` blocks a specific **object instance** (a whole `user` record); `taintUniqueValue(message, lifetimeObject, value)` blocks a unique **string, bigint or typed array** such as a token or API key, for as long as the lifetime object lives (typically `process`).

If the tainted value is passed to a Client Component, React throws with your message. They only catch **simple mistakes**: a clone, spread or derived value (`{...user}`, `token.slice(0, 8)`, `JSON.stringify`) is a new, untainted value, so they are a safety net, **not a security boundary**.

Real protection comes from architecture: a **data access layer** that returns minimal DTOs (never raw records), keeping secrets in server-only modules (`import "server-only"`), authorization checks in the data layer, and never putting secrets in environment variables exposed with the client prefix.

**Real-world example** — a data access layer with a safety net.

```tsx
import "server-only";                                           // build error if imported from a Client Component
import { experimental_taintObjectReference as taintObject, experimental_taintUniqueValue as taintValue } from "react";

export async function getUserRecord(id: string) {
  const user = await db.users.find(id);                          // includes passwordHash, ssn
  taintObject("Do not pass the full user record to the client", user);
  taintValue("Do not pass the API token to the client", process, process.env.PAYMENTS_API_TOKEN!);
  return user;
}

// the DAL exposes a minimal DTO instead; this is the real protection
export async function getProfile(id: string) {
  const u = await getUserRecord(id);
  return { id: u.id, name: u.name, avatarUrl: u.avatarUrl };     // explicit allow list
}

// <ProfileCard user={await getUserRecord(id)} />   // throws: tainted object passed to a Client Component
```

**Official documentation**

- [React server APIs](https://react.dev/reference/react-dom/server)

**Keywords:**
`taintObjectReference, taintUniqueValue, Server Components, secrets, server-only, DTO, data access layer, serialization boundary`

**Follow-ups:**

-   Why does `{...user}` bypass the taint check?
-   What other controls prevent leaking server-only data to the client?

## react-server-apis-003 --- How do captureOwnerStack and the Owner Stack help debugging?

**question_id:** `react-server-apis-003`\
**topic_id:** `react-server-apis`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What is the Owner Stack, how does it differ from the Component Stack, and how do you use `captureOwnerStack`?

**Answer**

The **Component Stack** lists every component from the error point up to the root as they are nested in the **render tree**. The **Owner Stack** instead lists the components that **created** the element where the problem occurred (the chain of components that rendered `<SubComponent />` with their own JSX), skipping components that merely forwarded `children` and DOM wrappers.

It points at who is **responsible** for passing the bad props or creating the element, which is usually more useful. `captureOwnerStack()` (React 19.1+) returns the current Owner Stack as a string in **development only** (`null` in production, and `null` when not available), and it works during render, in effects, in React event handlers and in root error callbacks (`onCaughtError`, `onUncaughtError`, `onRecoverableError`).

Typical use: enrich a custom **error overlay** or log, for example by intercepting `console.error` and appending the owner stack. Never rely on it in production code paths or ship its output to users.

**Real-world example** — appending the owner stack to console errors in a development overlay.

```tsx
import { captureOwnerStack } from "react";

if (process.env.NODE_ENV !== "production") {
  const original = console.error;
  console.error = (...args: unknown[]) => {
    const owner = captureOwnerStack();                         // null if unavailable
    original(...args, owner ? `\nOwner stack:${owner}` : "");
    devOverlay.show({ message: String(args[0]), ownerStack: owner });
  };
}

createRoot(document.getElementById("root")!, {
  onCaughtError(error, info) { logger.error(error, { componentStack: info.componentStack }); },   // error boundary caught
  onUncaughtError(error, info) { logger.fatal(error, { componentStack: info.componentStack }); },
}).render(<App />);
```

**Official documentation**

- [React server APIs](https://react.dev/reference/react-dom/server)

**Keywords:**
`captureOwnerStack, Owner Stack, Component Stack, debugging, error overlay, onCaughtError, development only`

**Follow-ups:**

-   Why can the owner differ from the parent in the tree?
-   Where are owner stacks not available?

## react-server-apis-004 --- How do Actions in useTransition work, and what are their ordering limitations?

**question_id:** `react-server-apis-004`\
**topic_id:** `react-server-apis`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do **Actions** in `useTransition` / `startTransition` work in React 19, and what are their limitations around ordering and errors?

**Answer**

An **Action** is a function (sync or async) called inside `startTransition`. React 19 lets that function be **async**: `isPending` becomes `true` on the first call and stays `true` until all Actions finish and the final state renders, the UI stays interactive, and state updates made **after an `await`** must be wrapped in another `startTransition` to remain part of the Transition (a known limitation: updates after `await` lose the Transition context).

Actions give you pending state, error handling through **error boundaries** (a thrown error in an Action surfaces to the nearest boundary), and integration with `useOptimistic`. **Limitations**: actions in a Transition are **not queued in order**, so quick successive calls can finish out of order and the earlier result may overwrite the later one; for ordered submissions use `useActionState` (which queues actions sequentially) or `<form action>`, or implement your own queue and abort logic.

A Transition cannot control text inputs (use urgent state for those). Prefer Actions for mutations triggered by events (save, delete, like) rather than for fetching data on render.

**Real-world example** — a quantity update with pending state and the correct post-await handling.

```tsx
function Quantity({ line }: { line: CartLine }) {
  const [isPending, startTransition] = useTransition();
  const [quantity, setQuantity] = useState(line.quantity);
  const [error, setError] = useState<string | null>(null);

  function change(next: number) {
    startTransition(async () => {                          // an async Action
      setError(null);
      const result = await updateQuantity(line.id, next);  // server call
      startTransition(() => {                              // state set after await must be in its own transition
        if (result.ok) setQuantity(result.quantity); else setError(result.message);
      });
    });
  }
  return <>
    <button disabled={isPending} onClick={() => change(quantity + 1)}>+</button>
    <span aria-busy={isPending}>{quantity}</span>
    {error && <p role="alert">{error}</p>}
  </>;
}
```

**Official documentation**

- [React server APIs](https://react.dev/reference/react-dom/server)

**Keywords:**
`useTransition, Actions, async transition, isPending, ordering, useActionState, error boundary, React 19`

**Follow-ups:**

-   Why can two quick clicks apply results out of order?
-   Which API queues actions in order for you?

## react-server-apis-005 --- What practical changes does React 19 bring when migrating from React 18?

**question_id:** `react-server-apis-005`\
**topic_id:** `react-server-apis`\
**difficulty:** `Senior`\
**question_type:** `Scenario`

**Question**

What practical code changes does React 19 bring when migrating from React 18, based on the current API reference?

**Answer**

Highlights an interviewer expects you to know: **`ref` is a prop** for function components, so `forwardRef` is no longer required (and ref callbacks can return **cleanup** functions); **`<Context>` can be rendered directly as the provider** (`<ThemeContext value={...}>`) instead of `<ThemeContext.Provider>`; new APIs **`use`**, **`useActionState`**, **`useOptimistic`** and **form Actions** (`<form action={fn}>`) simplify mutations; `useTransition` supports **async Actions**; `useDeferredValue` accepts an **`initialValue`**; document metadata (`<title>`, `<meta>`, `<link>`) can be rendered **inside components** and is hoisted to `<head>`; and `cache`/Server Components are stable in frameworks.

Removals and tightening: `propTypes` and `defaultProps` for function components are no longer supported (use TypeScript defaults), string refs and legacy context are gone, `ReactDOM.render`/`hydrate` were replaced by `createRoot`/`hydrateRoot`, and Strict Mode also re-runs ref callbacks.

Migrate with the official codemods, upgrade libraries first, and test hydration warnings, which are now more informative.

**Real-world example** — before and after for context, refs and defaults.

```tsx
// React 18
const ThemeContext = createContext<"light" | "dark">("light");
const Input = forwardRef<HTMLInputElement, { label: string }>(({ label }, ref) => <input aria-label={label} ref={ref} />);
Button.defaultProps = { variant: "primary" };

// React 19
const ThemeContext19 = createContext<"light" | "dark">("light");
function Layout({ children }: { children: React.ReactNode }) {
  return <ThemeContext19 value="dark">{children}</ThemeContext19>;           // no .Provider
}
function Input19({ label, ref }: { label: string; ref?: React.Ref<HTMLInputElement> }) {
  return <input aria-label={label} ref={ref} />;                              // ref is a prop
}
function Button19({ variant = "primary", ...rest }: { variant?: string } & React.ComponentProps<"button">) {   // default parameters replace defaultProps
  return <button data-variant={variant} {...rest} />;
}
function Page() { return (<><title>Claims | Portal</title><ClaimsList /></>); }   // hoisted into <head>
```

**Official documentation**

- [React server APIs](https://react.dev/reference/react-dom/server)

**Keywords:**
`React 19, migration, ref as prop, Context provider, useActionState, document metadata, defaultProps removal, createRoot, codemods`

**Follow-ups:**

-   What replaces `defaultProps` and `propTypes` on function components?
-   How do you migrate safely when some libraries still use `forwardRef` or `ReactDOM.render`?

## react-server-apis-incident-01 --- A static export never becomes interactive

**question_id:** `react-server-apis-incident-01`\
**topic_id:** `react-server-apis`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A static export never becomes interactive. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```tsx
renderToStaticMarkup(<App/>)
```

**Answer**

**What happens.** `renderToStaticMarkup` produces plain HTML without the markers React needs to attach to existing markup. When the client calls `hydrateRoot` on it, React can't reuse the DOM (or isn't even loaded), so buttons and forms never respond. The page looks right but nothing is interactive.

**Fix.** For pages that should become interactive, render hydratable HTML (`renderToString`, or better, the streaming `renderToPipeableStream` / `renderToReadableStream`), send the same props or data to the client, and call `hydrateRoot(container, <App {...sameProps} />)`. Use `renderToStaticMarkup` only for output that is never hydrated, such as emails.

**Watch for.** The client's first render must match the server HTML: different data, `Date.now()` or browser-only checks during render cause hydration mismatch errors. Frameworks like Next.js handle this wiring for you. The check: in an end-to-end test, load the page, click a button and assert its handler runs.

**Real-world example** — corrected fragment

```tsx
const html=renderToString(<App/>);
```

**Regression check** — Hydrate with hydrateRoot and click a counter. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [React server APIs](https://react.dev/reference/react-dom/server)

**Keywords:** `React 19, Server Components APIs and Debugging, scenario, becomes, interactive`

**Follow-ups:**

- What changes if the client renders a different timestamp?
- How would you isolate this behavior from unrelated browser or network timing?
