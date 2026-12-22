# TOPIC --- JavaScript Language Fundamentals
**topic_id:** `js-fundamentals`
**priority:** `Core`

## js-fundamentals-001 --- What are the JavaScript data types, and how do primitives differ from reference types?

**question_id:** `js-fundamentals-001`\
**topic_id:** `js-fundamentals`\
**difficulty:** `Junior`\
**question_type:** `Conceptual / Practical`

**Question**

What are the JavaScript data types, and how do primitives differ from reference types?

**Answer**

JavaScript has seven primitives (`string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`) and one structural type, `object` (which includes arrays, functions, dates, maps and sets).

Primitives are immutable and are compared and copied **by value**. Objects are compared and copied **by reference**, so two variables can point at the same mutable object. `typeof null === "object"` is a historical bug, so check `null` explicitly.

Many production bugs come from mutating a shared object that was assumed to be a copy.

**Real-world example** — an order summary component receives a `cart` object from a store. Sorting `cart.items` in place silently reorders the list everywhere else the store is read.

```js
// BUG: sort() mutates the array that is shared with the store
function renderCartBug(cart) {
  return cart.items.sort((a, b) => a.price - b.price);
}

// FIX: copy first (toSorted() in ES2023 does this for you)
function renderCart(cart) {
  return [...cart.items].sort((a, b) => a.price - b.price);
}

const a = { id: 1 };
const b = a;            // same reference
b.id = 2;
console.log(a.id);      // 2
console.log({ id: 1 } === { id: 1 }); // false: different references
console.log(typeof null, typeof undefined, typeof 10n); // "object" "undefined" "bigint"
```

**Going deeper**

**Checking types reliably.** `typeof` is enough for primitives and functions. For the rest, use the specific check:

```js
const values = [null, [1], new Date(0), { a: 1 }, () => {}, new Map()];

const kind = (v) => {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";                  // also right for arrays from another iframe
  if (typeof v !== "object") return typeof v;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null ? "plain object" : v.constructor.name;
};
console.log(values.map(kind).join(", ")); // null, array, Date, plain object, function, Map
```

**Passing arguments.** JavaScript always passes a *copy of the value*. For an object, that value is a reference. A function can therefore change the object, but it cannot make the caller's variable point somewhere else:

```js
function change(o) { o.name = "changed"; o = { name: "new object" }; }
const user = { name: "Ada" };
change(user);
console.log(user.name); // changed
```

**A number trap to mention:** all `number` values are 64-bit floats, so integers are exact only up to `Number.MAX_SAFE_INTEGER` (2^53 − 1). A C# `long` id such as `9007199254740993` silently becomes `9007199254740992` after `JSON.parse`. Send 64-bit ids as strings.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`primitives, reference types, immutability, typeof, bigint, symbol, pass by reference`

**Follow-ups:**

-   Is JavaScript pass-by-value or pass-by-reference? (Pass-by-value of the reference.)
-   How do you detect an array, a Date and a plain object reliably?

## js-fundamentals-002 --- Explain == versus ===, type coercion and the surprising results it produces.

**question_id:** `js-fundamentals-002`\
**topic_id:** `js-fundamentals`\
**difficulty:** `Junior`\
**question_type:** `Conceptual / Practical`

**Question**

Explain `==` versus `===`, type coercion and the surprising results it produces.

**Answer**

`===` compares type and value with no conversion. `==` applies the abstract equality algorithm and coerces operands (for example `"5" == 5` is true and `null == undefined` is true).

Default to `===`; the one widely accepted use of `==` is `value == null` to test for both `null` and `undefined`. Be careful with `+` (string concatenation wins), `NaN` (not equal to itself, use `Number.isNaN`) and `Object.is` for `-0` versus `+0`.

**Real-world example** — query-string values always arrive as strings, so a loose comparison hides a type bug that later breaks arithmetic.

```js
const params = new URLSearchParams(location.search);
const page = params.get("page");        // "2" (string)

if (page == 2) { /* works by accident */ }
const next = page + 1;                  // "21" - concatenation, not 3
const nextOk = Number(page) + 1;        // 3

// Validate explicitly instead of relying on coercion
function parsePage(raw) {
  const n = Number.parseInt(raw ?? "1", 10);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

console.log(NaN === NaN, Number.isNaN(NaN)); // false true
console.log(Object.is(0, -0));               // false
console.log(null == undefined, null === undefined); // true false
```

**Going deeper**

**The rules behind `==`,** short enough to remember:

1. Same type: behaves like `===`.
2. `null` and `undefined` equal each other and nothing else.
3. Number and string: the string becomes a number.
4. A boolean becomes a number first (`true` → 1).
5. Object and primitive: the object becomes a primitive through `valueOf` or `toString`.

```js
console.log("" == 0, "0" == 0, "" == "0"); // true true false
console.log([] == false, [1, 2] == "1,2"); // true true
console.log(null == 0, null >= 0);         // false true
```

The first line shows that `==` is not transitive. The last line surprises many people: `==` treats `null` specially (rule 2), but `>=` converts it to `0`.

**When to use `Object.is`:** it behaves like `===` except for two cases. `Object.is(NaN, NaN)` is `true`, and `Object.is(0, -0)` is `false`. React compares state with it, and Angular signals use it by default.

**In an interview,** do not recite the table of odd results. Say that you use `===` everywhere, convert explicitly at the boundary (`Number(...)`, `String(...)`), and let ESLint's `eqeqeq` rule enforce it.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`equality, coercion, strict equality, NaN, Object.is, parseInt, query string`

**Follow-ups:**

-   Why does `[] + {}` differ from `{} + []` in some consoles?
-   When is `Object.is` better than `===`?

## js-fundamentals-003 --- What are var, let and const, hoisting and the temporal dead zone?

**question_id:** `js-fundamentals-003`\
**topic_id:** `js-fundamentals`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

What are `var`, `let` and `const`, and how do hoisting and the temporal dead zone work?

**Answer**

`var` is function-scoped and hoisted with the value `undefined`. `let` and `const` are block-scoped and hoisted but unusable until their declaration runs; that window is the **temporal dead zone** and access throws a `ReferenceError`. `const` prevents rebinding, not mutation of the object it points to.

Function declarations are hoisted completely; function expressions follow the rules of the variable that holds them. Prefer `const`, use `let` when you must reassign, and avoid `var`.

**Real-world example** — the classic loop-closure bug when attaching handlers to a list of buttons.

```js
// BUG: one shared function-scoped i, so every handler logs 3
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log("var", i), 0);
}
// FIX: let creates a fresh binding per iteration: logs 0 1 2
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log("let", j), 0);
}

console.log(a); // undefined (hoisted var)
var a = 1;
try { console.log(b); } catch (e) { console.log(e.name); } // ReferenceError (TDZ)
let b = 2;

const config = Object.freeze({ retries: 3 });
config.retries = 5;   // ignored (throws in strict mode)
```

**Going deeper**

**Hoisting, precisely.** All declarations are processed before the code runs. What differs is the initial state:

| Declaration | Usable before its line? | Scope |
|---|---|---|
| `function f() {}` | Yes, completely | Function (in strict mode also block) |
| `var x` | Yes, with the value `undefined` | Function |
| `let`, `const`, `class` | No, `ReferenceError` (TDZ) | Block |

**Why "hoisted but unusable" and not just "not hoisted"?** Because the inner name already hides the outer one from the start of the block:

```js
const rate = 0.2;
function price(net) {
  try {
    return net * (1 + rate);          // the inner rate, still in the TDZ, not the outer 0.2
    const rate = 0.1;
  } catch (e) { return e.name; }
}
console.log(price(100)); // ReferenceError
```

If `const rate` were not hoisted, the function would return 120.

**`typeof` is not always safe.** `typeof undeclared` returns `"undefined"`, but `typeof x` throws while `x` is in its TDZ.

**`const` and immutability.** `const` fixes the *binding*. `const list = []; list.push(1)` is fine. Use `Object.freeze` for shallow run-time protection, or `readonly` in TypeScript for compile-time protection.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`var, let, const, hoisting, temporal dead zone, block scope, closure in loop`

**Follow-ups:**

-   Does `const` make an object immutable?
-   Why is `typeof` on an undeclared variable safe but unsafe on a TDZ variable?

## js-fundamentals-004 --- How do truthy and falsy values, optional chaining and nullish coalescing differ from the || operator?

**question_id:** `js-fundamentals-004`\
**topic_id:** `js-fundamentals`\
**difficulty:** `Intermediate`\
**question_type:** `Practical / Scenario`

**Question**

How do truthy and falsy values, optional chaining (`?.`) and nullish coalescing (`??`) differ from the `||` operator?

**Answer**

Falsy values are `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined` and `NaN`; everything else is truthy (including `"0"`, `[]` and `{}`). `||` falls back on any falsy value, so it overrides legitimate `0`, `""` and `false`. `??` falls back only on `null` or `undefined`. `?.` short-circuits to `undefined` when the left side is nullish, preventing "cannot read properties of undefined" errors on partial API responses.

The `??=`, `||=` and `&&=` operators assign conditionally.

**Real-world example** — a settings screen where `0` is a valid value and the API may omit nested objects.

```js
function readSettings(dto) {
  return {
    // BUG with ||: a saved page size of 0 (meaning "all") becomes 25
    pageSizeBug: dto.pageSize || 25,
    // OK: only null/undefined fall back
    pageSize: dto.pageSize ?? 25,
    // OK: nested optional data from a partial payload
    city: dto.profile?.address?.city ?? "Unknown",
    // OK: optional method call
    label: dto.formatter?.(dto.pageSize) ?? String(dto.pageSize ?? 25),
  };
}

const cache = {};
cache.token ??= await fetchToken(); // assign only when missing
```

**Going deeper**

**Short-circuiting covers the whole chain.** If `a` is nullish in `a?.b.c.d()`, nothing after it is evaluated. If `a` exists but `b` does not, `a?.b.c` still throws, because the `?.` protects only the step where it stands:

```js
let calls = 0;
const none = null;
none?.log(calls++);              // the argument is not evaluated either
console.log(calls); // 0

const a = {};
let result;
try { result = a?.b.c; } catch (e) { result = e.name; }
console.log(result); // TypeError
console.log(a?.b?.c); // undefined
```

**Do not put `?.` everywhere.** `order?.customer?.name` for an order that *must* have a customer turns a clear error into an empty label, and the bug is found weeks later. Use it where missing data is valid.

**Mixing operators.** `a || b ?? c` is a syntax error on purpose, because the intended grouping is not obvious. Write `(a || b) ?? c`.

**Assignment forms differ in the same way:** `x ||= 5` replaces `0` and `""`, while `x ??= 5` replaces only `null` and `undefined`.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`truthy, falsy, nullish coalescing, optional chaining, logical assignment, default values`

**Follow-ups:**

-   What does `a?.b.c` do if `a` exists but `b` is undefined?
-   Why can you not mix `??` with `||` without parentheses?


## js-fundamentals-incident-01 --- A zero discount becomes ten percent

**question_id:** `js-fundamentals-incident-01`\
**topic_id:** `js-fundamentals`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A zero discount becomes ten percent. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
const discount = input || 10;
```

**Answer**

**What happens.** `||` returns the right side whenever the left side is *falsy*, and `0` is falsy (as are `''`, `NaN` and `false`). A customer with an explicit discount of 0 gets the default of 10 % instead. The bug only shows up for the edge value, so normal tests pass.

**Fix.** Use the nullish coalescing operator: `input ?? 10` falls back only when `input` is `null` or `undefined`. An explicit `0` passes through, so the customer with no discount pays full price as intended.

**Watch for.** Decide what an empty string from a form field means. `'' ?? 10` is `''`, so parse and validate the input (`Number(input)`, check `Number.isFinite`) before applying a default. The same mistake appears in default parameters with `||` and in templates. The check: assert `discount(0) === 0`, `discount(undefined) === 10`, `discount(null) === 10` and `discount(5) === 5`.

**Real-world example** — corrected fragment

```javascript
const discount = input ?? 10;
```

**Regression check** — Compare zero with undefined. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:** `JavaScript Language Fundamentals, scenario, becomes, percent`

**Follow-ups:**

- What changes if an empty string is also valid?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Functions, Closures and this
**topic_id:** `js-functions`
**priority:** `Core`

## js-functions-001 --- What is a closure, and where do you use closures in production code?

**question_id:** `js-functions-001`\
**topic_id:** `js-functions`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

What is a closure, and where do you use closures in production code?

**Answer**

A closure is a function that keeps access to the variables of the scope where it was created, even after that outer function has returned. Closures power private state, factories, callbacks, memoization, debounce and React hooks.

The cost is that captured variables stay alive as long as the closure does, which can retain large objects and cause memory leaks if the closure is stored in a long-lived registry.

**Real-world example** — a tiny in-memory rate limiter factory that keeps its counters private.

```js
function createRateLimiter({ limit, windowMs }) {
  const hits = new Map(); // private: unreachable from outside

  return function allow(key, now = Date.now()) {
    const recent = (hits.get(key) ?? []).filter(t => now - t < windowMs);
    if (recent.length >= limit) { hits.set(key, recent); return false; }
    recent.push(now);
    hits.set(key, recent);
    return true;
  };
}

const allow = createRateLimiter({ limit: 3, windowMs: 1000 });
console.log(allow("user-1"), allow("user-1"), allow("user-1"), allow("user-1")); // true true true false
```

**Going deeper**

**What is captured is the variable, not its value.** Two closures from the same call share it, and each call creates a new set:

```js
function counter() {
  let n = 0;
  return { up: () => ++n, read: () => n };
}
const a = counter(), b = counter();
a.up(); a.up(); b.up();
console.log(a.read(), b.read()); // 2 1
```

**How this leaks memory.** A listener registered on `window` lives as long as the page. Everything it captured lives as long too, for example a component and its table with 50,000 rows. Remove the listener on teardown, or register it with an `AbortSignal`.

**The rate limiter above has the same weakness:** it never removes keys. With one entry per user it grows forever, so real code deletes empty entries or uses a cache with a limit. Finding this yourself in your own example makes a good impression.

**Relation to React.** Every render creates new closures over that render's props and state. A timer created in the first render keeps reading the first render's values. That is the *stale closure* problem.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`closure, lexical scope, private state, factory, memory leak, encapsulation`

**Follow-ups:**

-   How can a closure cause a memory leak in a single-page app?
-   How do closures relate to the stale-closure problem in React hooks?

## js-functions-002 --- How is `this` determined in JavaScript, and what do call, apply, bind and arrow functions change?

**question_id:** `js-functions-002`\
**topic_id:** `js-functions`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How is `this` determined in JavaScript, and what do `call`, `apply`, `bind` and arrow functions change?

**Answer**

For normal functions `this` is decided by **how the function is called**: `obj.method()` binds `obj`, a bare call gives `undefined` in strict mode (or the global object in sloppy mode), `new` binds the new instance, and `call`/`apply`/`bind` set it explicitly.

Arrow functions have **no own `this`**; they capture it lexically from the enclosing scope, which is why they are the default for callbacks inside classes. Passing `obj.method` as a callback loses the receiver.

**Real-world example** — a class-based analytics tracker whose method is passed to an event listener.

```js
class Tracker {
  events = [];
  // BUG: `this` is the DOM element when called by addEventListener
  onClickBug(e) { this.events.push(e.type); }
  // FIX 1: arrow class field captures the instance
  onClick = (e) => { this.events.push(e.type); };
}

const t = new Tracker();
button.addEventListener("click", t.onClick);                  // works
button.addEventListener("click", t.onClickBug.bind(t));       // also works

function greet(greeting, punct) { return `${greeting}, ${this.name}${punct}`; }
console.log(greet.call({ name: "Ada" }, "Hi", "!"));          // Hi, Ada!
console.log(greet.apply({ name: "Lin" }, ["Hello", "?"]));    // Hello, Lin?
```

**Going deeper**

**The order of precedence,** from strongest to weakest: arrow function (no own `this`) → `new` → `bind` → `call`/`apply` → method call `obj.f()` → plain call.

**The rule in one sentence:** look at the *call*, not at the place where the function was written.

```js
"use strict";
const cart = {
  total: 42,
  show() { return this?.total; },
  arrow: () => typeof this,
  later() { return [1].map(() => this.total)[0]; },     // the arrow uses the this of later()
};

const loose = cart.show;
console.log(cart.show()); // 42
console.log(loose()); // undefined
console.log((0, cart.show)()); // undefined
console.log(cart.arrow()); // undefined
console.log(cart.later()); // 42

const bound = cart.show.bind({ total: 1 });
console.log(bound.call({ total: 2 })); // 1
```

The last line shows that `bind` wins over a later `call`. An arrow function cannot be re-bound at all.

**Class field arrow or `bind`?** An arrow in a class field works as a callback anywhere, but creates one function per instance, is not on the prototype, and cannot be overridden or called through `super`. For a class with thousands of instances, use a normal method and wrap it at the call site: `() => tracker.onClick()`.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`this, call, apply, bind, arrow function, lexical this, strict mode, receiver`

**Follow-ups:**

-   What is `this` inside a `setTimeout` callback using a regular function?
-   Can you rebind `this` on an arrow function with `bind`?

## js-functions-003 --- What are higher-order functions, currying and memoization, and when are they worth it?

**question_id:** `js-functions-003`\
**topic_id:** `js-functions`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

What are higher-order functions, currying and memoization, and when are they worth it?

**Answer**

A higher-order function takes or returns functions (`map`, `filter`, `reduce`, middleware, decorators). Currying turns `f(a, b)` into `f(a)(b)` to preconfigure behaviour. Memoization caches results of a **pure** function keyed by its arguments.

Memoize only when the computation is expensive and inputs repeat, bound the cache size (otherwise it is a leak) and never memoize impure functions or functions on large object arguments without a key strategy.

**Real-world example** — memoizing currency formatting and building a reusable API logger.

```js
const memoize = (fn, keyFn = (...a) => JSON.stringify(a), max = 500) => {
  const cache = new Map();
  return (...args) => {
    const key = keyFn(...args);
    if (cache.has(key)) return cache.get(key);
    const value = fn(...args);
    cache.set(key, value);
    if (cache.size > max) cache.delete(cache.keys().next().value); // evict oldest
    return value;
  };
};

const formatter = memoize((locale, currency) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }));
formatter("en-US", "USD").format(1234.5); // "$1,234.50"

// currying: configure once, reuse everywhere
const logger = (level) => (scope) => (msg) => console[level](`[${scope}] ${msg}`);
const warnBilling = logger("warn")("billing");
warnBilling("card declined");
```

**Going deeper**

**Memoizing an async function** has two traps. Cache the *promise*, not the result, so that parallel callers share one request. Remove it when it fails, or one network error is cached forever.

```js
function memoizeAsync(fn) {
  const cache = new Map();
  return (key) => {
    if (!cache.has(key)) {
      const p = fn(key).catch((e) => { cache.delete(key); throw e; });
      cache.set(key, p);
    }
    return cache.get(key);
  };
}

let requests = 0;
const load = memoizeAsync(async (id) => {
  requests++;
  if (requests === 1) throw new Error("network");
  return `claim ${id}`;
});

console.log(await load(7).catch((e) => e.message)); // network
console.log((await Promise.all([load(7), load(7)])).join(" + ")); // claim 7 + claim 7
console.log(requests); // 2
```

**The key matters.** `JSON.stringify` as a key treats `{a:1,b:2}` and `{b:2,a:1}` as different, drops `undefined` and functions, and is slow for large objects. Choose an explicit key where you can.

**Currying or partial application?** Currying turns `f(a, b, c)` into a chain of one-argument functions. Partial application fixes some arguments now and takes the rest later, for example `f.bind(null, a)`. In application code, a plain arrow (`b => f(a, b)`) is usually the clearest.

**`map(parseInt)` is the classic higher-order mistake:** `map` also passes the index, and `parseInt` reads it as the number base.

```js
console.log(["10", "10", "10"].map(parseInt).join()); // 10,NaN,2
console.log(["10", "10", "10"].map(Number).join()); // 10,10,10
```

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`higher-order function, currying, memoization, pure function, cache eviction, reduce`

**Follow-ups:**

-   Why is `Intl.NumberFormat` construction worth caching?
-   How would you memoize an async function safely?

## js-functions-004 --- Implement debounce and throttle. When do you use each?

**question_id:** `js-functions-004`\
**topic_id:** `js-functions`\
**difficulty:** `Intermediate`\
**question_type:** `Practical / Live coding`

**Question**

Implement debounce and throttle. When do you use each?

**Answer**

**Debounce** delays execution until calls have stopped for a given time (search-as-you-type, auto-save, window-resize end). **Throttle** guarantees at most one execution per interval (scroll, mousemove, telemetry). Both rely on closures and timers. Always provide a `cancel` so components can clean up on unmount, and consider leading/trailing options. For search boxes also cancel the in-flight request, since debounce alone does not prevent out-of-order responses.

**Real-world example** — a typeahead calling an ASP.NET Core search endpoint.

```js
function debounce(fn, wait = 300) {
  let timer;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

function throttle(fn, interval = 200) {
  let last = 0;
  return (...args) => {
    const now = performance.now();
    if (now - last >= interval) { last = now; fn(...args); }
  };
}

let controller;
const search = debounce(async (term) => {
  controller?.abort();                 // drop the previous request
  controller = new AbortController();
  const res = await fetch(`/api/claims/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
  render(await res.json());
}, 300);
input.addEventListener("input", e => search(e.target.value));
window.addEventListener("scroll", throttle(updateStickyHeader, 100), { passive: true });
```

**Going deeper**

**Leading and trailing edge.** The throttle above runs on the *leading* edge only. If the user stops scrolling 50 ms after the last run, the final position is never handled. Add a trailing call when the last state matters:

```js
function throttle(fn, interval) {
  let last = -Infinity, timer = null, lastArgs;
  return (...args) => {
    lastArgs = args;
    const wait = last + interval - performance.now();
    if (wait <= 0) { last = performance.now(); fn(...lastArgs); }
    else timer ??= setTimeout(() => { timer = null; last = performance.now(); fn(...lastArgs); }, wait);
  };
}

const seen = [];
const onScroll = throttle((y) => seen.push(y), 50);
[1, 2, 3, 4].forEach((y) => onScroll(y));           // four events in the same moment
await new Promise((r) => setTimeout(r, 120));
console.log(seen.join()); // 1,4
```

The first event runs at once, the last value arrives after 50 ms, and 2 and 3 are skipped.

**Choosing between them:**

| Situation | Use |
|---|---|
| Search box, validation, auto-save | Debounce, trailing |
| Prevent a double click on Submit | Debounce, **leading** (or disable the button) |
| Scroll position, drag, resize feedback | Throttle; `requestAnimationFrame` if the result is visual |
| Send analytics at least every 5 seconds | Throttle with trailing |

**In React** create the debounced function once (`useMemo` or `useRef`) and cancel it in the effect cleanup. Creating it in the render body gives a new timer on every render, so nothing is debounced.

**Passive listeners** promise not to call `preventDefault()`, so the browser can scroll without waiting for your code.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`debounce, throttle, timers, typeahead, AbortController, scroll, cancel`

**Follow-ups:**

-   What is the difference between leading and trailing edge execution?
-   Why add `{ passive: true }` to scroll listeners?


## js-functions-incident-01 --- Every handler opens the last row

**question_id:** `js-functions-incident-01`\
**topic_id:** `js-functions`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Every handler opens the last row. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
for(var i=0;i<3;i++) buttons[i].onclick=()=>openRow(i);
```

**Answer**

**What happens.** `var` is function-scoped, so there is one `i` shared by the whole loop. Each arrow function closes over that same variable, not its value at the time. By the time anyone clicks, the loop has finished and `i` is 3, so every button opens row 3, which may not even exist.

**Fix.** Use `let` in the loop header. `let` creates a fresh binding for each iteration, so each handler captures its own `i` (0, 1 and 2). Alternatives are `buttons.forEach((b, i) => b.onclick = () => openRow(i))`, or storing the row ID on the element (`data-row-id`) and reading it in one delegated handler.

**Watch for.** The same issue occurs with `setTimeout` in a loop and with any callback created in a `var` loop. Event delegation (one listener on the container) is often better anyway for long or dynamic lists. The check: click the first and third buttons and assert `openRow` was called with 0 and 2.

**Real-world example** — corrected fragment

```javascript
for(let i=0;i<3;i++) buttons[i].onclick=()=>openRow(i);
```

**Regression check** — Click the first and third buttons. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:** `Functions, Closures and this, scenario, opens, last`

**Follow-ups:**

- What changes if the buttons are dynamically reordered?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Objects, Prototypes and Classes
**topic_id:** `js-objects`
**priority:** `Strong`

## js-objects-001 --- Explain the prototype chain and how it differs from classical inheritance.

**question_id:** `js-objects-001`\
**topic_id:** `js-objects`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual`

**Question**

Explain the prototype chain and how it differs from classical inheritance.

**Answer**

Every object has an internal `[[Prototype]]` link. Property lookup walks the chain until it finds the property or reaches `null`. JavaScript delegates to other objects rather than copying behaviour from classes, and ES6 `class` is syntax sugar over constructor functions and prototypes.

Methods defined on the prototype are shared across instances (cheap), whereas methods created in the constructor or as arrow class fields are per instance. `Object.create(proto)` builds an object with an explicit prototype, and `hasOwn` distinguishes own from inherited properties.

**Real-world example** — a base entity with shared audit behaviour and an `Object.create(null)` dictionary for untrusted keys.

```js
const auditable = {
  touch() { this.updatedAt = new Date().toISOString(); return this; },
};
const claim = Object.create(auditable, { id: { value: 42, enumerable: true } });
claim.touch();
console.log(Object.hasOwn(claim, "touch"), "touch" in claim); // false true

// Untrusted keys (e.g. from a query string) must not hit Object.prototype
const counts = Object.create(null);
for (const key of ["__proto__", "constructor", "ok"]) counts[key] = (counts[key] ?? 0) + 1;
console.log(Object.keys(counts)); // ["__proto__","constructor","ok"]
```

**Going deeper**

**`prototype` and `[[Prototype]]` are different things.** Every object has the hidden link `[[Prototype]]`, read with `Object.getPrototypeOf`. Only functions made to be used with `new` have the *property* `.prototype`. It becomes the hidden link of the objects they create.

```js
class Shape { area() { return 0; } }
class Square extends Shape { constructor(s) { super(); this.s = s; } area() { return this.s ** 2; } }

const sq = new Square(3);
const chain = [];
for (let o = sq; o; o = Object.getPrototypeOf(o)) chain.push(o.constructor.name + (o === sq ? " instance" : ""));
console.log(chain.join(" > ")); // Square instance > Square > Shape > Object

// instanceof only asks: is Shape.prototype somewhere in the chain?
console.log(sq instanceof Shape, Shape.prototype.isPrototypeOf(sq)); // true true
```

**Reading and writing are not symmetrical.** Reading walks the chain. Writing creates an *own* property that hides the inherited one. A shared array on a prototype is therefore dangerous, because `push` reads it and changes it for everyone:

```js
function Cart() {}
Cart.prototype.items = [];               // shared by all instances
const c1 = new Cart(), c2 = new Cart();
c1.items.push("book");
console.log(c2.items.join()); // book
```

**Prototype pollution** happens when a deep merge copies a key named `__proto__` from user input and so changes `Object.prototype` for the whole process. Reject `__proto__`, `constructor` and `prototype` in merge code, or use `Map` or `Object.create(null)` for dictionaries with untrusted keys.

**Compared with C#:** in C# the class is a compile-time blueprint. In JavaScript the prototype is an ordinary object that can change at run time, and existing instances see the change immediately.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`prototype chain, Object.create, delegation, hasOwn, inheritance, __proto__`

**Follow-ups:**

-   How does `instanceof` work under the hood?
-   What is prototype pollution and how do you prevent it?

## js-objects-002 --- How do ES6 classes work, including private fields, static members and getters?

**question_id:** `js-objects-002`\
**topic_id:** `js-objects`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do ES6 classes work, including private fields, static members and getters?

**Answer**

Classes define a constructor and prototype methods, support `extends`/`super`, static members, accessors and **truly private** `#fields` enforced by the engine (unlike the `_name` convention).

Class fields are initialized per instance. Classes are not hoisted like functions (they are in the TDZ), and calling one without `new` throws. Prefer composition over deep inheritance, keep invariants inside the class and expose behaviour rather than raw state.

**Real-world example** — a money value object that protects its invariant and cannot be mutated.

```js
class Money {
  #cents;
  static #instances = 0;

  constructor(cents, currency) {
    if (!Number.isInteger(cents)) throw new RangeError("cents must be an integer");
    this.#cents = cents;
    this.currency = currency;
    Money.#instances++;
    Object.freeze(this);
  }
  static of(amount, currency) { return new Money(Math.round(amount * 100), currency); }
  get amount() { return this.#cents / 100; }
  add(other) {
    if (other.currency !== this.currency) throw new Error("currency mismatch");
    return new Money(this.#cents + other.#cents, this.currency);
  }
  toString() { return `${this.amount.toFixed(2)} ${this.currency}`; }
}
console.log(String(Money.of(10.10, "USD").add(Money.of(0.20, "USD")))); // 10.30 USD
```

**Going deeper**

**`#private` and TypeScript's `private`.** TypeScript's keyword exists only during compilation. In the running program the field is an ordinary property. `#field` is enforced by the engine:

```js
class Account {
  #pin = "1234";
  _legacyPin = "1234";                    // only a convention
  static isAccount(o) { return #pin in o; }    // a check that cannot be faked
}
const acc = new Account();
console.log(JSON.stringify(acc)); // {"_legacyPin":"1234"}
console.log(acc.pin, acc["#pin"]); // undefined undefined
console.log(Account.isAccount(acc), Account.isAccount({ pin: 1 })); // true false
```

**One practical problem:** a `Proxy` around an object with `#fields` fails (`Cannot read private member`), because the proxy itself does not own the field. Reactive libraries that work with proxies, such as Vue, are affected.

**The order of initialization** differs from what C# developers expect. The parent constructor runs *before* the child's fields exist, so calling an overridden method from a parent constructor sees `undefined`:

```js
class Base { constructor() { this.info = this.describe(); } }
class Child extends Base { name = "child"; describe() { return `name=${this.name}`; } }
console.log(new Child().info); // name=undefined
```

**Money as integer cents:** `0.1 + 0.2` is `0.30000000000000004`, because binary floats cannot represent most decimal fractions. In the `Money.of` factory above, `Math.round(amount * 100)` is still a conversion from a float. For input, parse the *string* into cents.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`class, private fields, static, getter, value object, immutability, composition`

**Follow-ups:**

-   How do private `#fields` differ from TypeScript `private`?
-   Why use integer cents instead of floating point for money?

## js-objects-003 --- What is the difference between shallow copy, deep copy and structuredClone?

**question_id:** `js-objects-003`\
**topic_id:** `js-objects`\
**difficulty:** `Intermediate`\
**question_type:** `Practical / Scenario`

**Question**

What is the difference between shallow copy, deep copy and `structuredClone`?

**Answer**

Spread (`{...o}`), `Object.assign` and `slice` copy only the first level; nested objects are still shared. `JSON.parse(JSON.stringify(x))` deep-copies plain data but drops `undefined`, functions, symbols and `Map`/`Set`, turns `Date` into strings and throws on cycles. `structuredClone` deep-copies most built-ins (Date, Map, Set, RegExp, typed arrays, cycles) but not functions or class prototypes.

For state updates prefer immutable updates of only the changed path rather than cloning everything.

**Real-world example** — editing a draft copy of a form model without touching the saved original.

```js
const saved = { id: 7, tags: ["vip"], address: { city: "Pune" }, updatedAt: new Date() };

const shallow = { ...saved };
shallow.address.city = "Delhi";
console.log(saved.address.city);       // "Delhi" - shared nested object!

const draft = structuredClone(saved);
draft.address.city = "Mumbai";
console.log(saved.address.city);       // "Delhi" unchanged
console.log(draft.updatedAt instanceof Date); // true (JSON clone would give a string)

// Immutable update: copy only the path that changes (React/NgRx style)
const next = { ...saved, address: { ...saved.address, city: "Chennai" } };
```

**Going deeper**

**Compare the three methods on the same object:**

```js
const original = {
  when: new Date(0), tags: new Set(["vip"]), note: undefined,
  nested: { n: 1 },
};
original.self = original;                              // a cycle

const deep = structuredClone(original);
console.log(deep.when instanceof Date, deep.tags.has("vip"), "note" in deep); // true true true
console.log(deep.self === deep, deep.nested === original.nested); // true false

delete original.self;                                  // JSON cannot handle cycles at all
const json = JSON.parse(JSON.stringify(original));
console.log(typeof json.when, JSON.stringify(json.tags), "note" in json); // string {} false
```

**What `structuredClone` rejects or loses:** functions, DOM nodes and symbols as values throw `DataCloneError`. A class instance becomes a plain object: private fields and methods are gone. Getters are replaced by their current value.

```js
class Point { constructor() { this.x = 1; } norm() { return this.x; } }
const p = structuredClone(new Point());
console.log(p.x, p instanceof Point, typeof p.norm); // 1 false undefined
```

**Why immutable updates help frameworks.** If every change creates a new object along the changed path, "did anything change below here?" becomes one `===` comparison. That is how `React.memo`, `OnPush` and memoized selectors can skip large subtrees. Deep cloning everything defeats this, because *all* references change and everything renders again.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`shallow copy, deep copy, structuredClone, spread, JSON clone, immutability`

**Follow-ups:**

-   What cannot be passed to `structuredClone`?
-   Why do immutable updates make change detection cheaper?

## js-objects-004 --- Explain Object.freeze, Object.seal and property descriptors.

**question_id:** `js-objects-004`\
**topic_id:** `js-objects`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

Explain `Object.freeze`, `Object.seal` and property descriptors.

**Answer**

Each property has a descriptor: `value`, `writable`, `enumerable`, `configurable` (or `get`/`set`). `Object.preventExtensions` blocks new properties, `Object.seal` also makes all properties non-configurable, and `Object.freeze` additionally makes them read-only.

All three are **shallow**, so nested objects remain mutable unless frozen recursively. Freezing config and enum-like constants catches accidental writes early (assignment throws in strict mode).

**Real-world example** — an immutable application configuration with a deep freeze helper.

```js
function deepFreeze(obj) {
  for (const value of Object.values(obj)) {
    if (value && typeof value === "object" && !Object.isFrozen(value)) deepFreeze(value);
  }
  return Object.freeze(obj);
}

export const Status = deepFreeze({ Draft: "draft", Submitted: "submitted", Closed: "closed" });
export const config = deepFreeze({ api: { baseUrl: "/api", timeoutMs: 8000 } });

// Modules are always in strict mode, so the write throws
try { config.api.timeoutMs = 1; } catch (e) { console.log(e instanceof TypeError); } // true

// A non-enumerable property is hidden from Object.keys, spread and JSON
const session = Object.defineProperty({ user: "ada" }, "internalId", { value: 1, enumerable: false });
console.log(JSON.stringify(session), session.internalId); // {"user":"ada"} 1
```

**Going deeper**

**The three levels side by side:**

| | Add properties | Delete | Change values |
|---|---|---|---|
| `preventExtensions` | No | Yes | Yes |
| `seal` | No | No | Yes |
| `freeze` | No | No | No |

```js
const limits = Object.freeze({ max: 10, nested: { min: 1 } });
const attempt = (fn) => { try { fn(); return "ok"; } catch (e) { return e.name; } };

console.log(attempt(() => { limits.max = 99; })); // TypeError
console.log(attempt(() => { limits.nested.min = 0; })); // ok
console.log(attempt(() => { Object.defineProperty(limits, "id", { value: 1 }); })); // TypeError
```

The error appears because modules are always in strict mode. In an old non-strict script, the first assignment does nothing and says nothing, which is worse.

**Descriptors explain odd behaviour.** Properties made with `defineProperty` are read-only, hidden and permanent by default, unlike properties from a normal assignment:

```js
const o = { a: 1 };
Object.defineProperty(o, "b", { value: 2 });
console.log(Object.keys(o).join(), o.b); // a 2
console.log(JSON.stringify(Object.getOwnPropertyDescriptor(o, "b"))); // {"value":2,"writable":false,"enumerable":false,"configurable":false}
```

**`freeze` and collections.** Freezing a `Map` or `Set` does not stop `set` or `add`, because their data is not stored in properties. For constants in TypeScript, `as const` costs nothing at run time and is usually enough. Use `freeze` when plain JavaScript or third-party code could write to the object.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`freeze, seal, preventExtensions, property descriptor, enumerable, configurable, immutability`

**Follow-ups:**

-   Does `const` plus `Object.freeze` give deep immutability?
-   How does `Object.defineProperty` help build observable models?


## js-objects-incident-01 --- Editing a draft changes the saved address

**question_id:** `js-objects-incident-01`\
**topic_id:** `js-objects`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Editing a draft changes the saved address. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
const draft = {...person};
```

**Answer**

**What happens.** `{...person}` copies only the top-level properties. `person.address` is an object, so the draft holds a reference to the *same* address object. Editing `draft.address.city` changes the saved person's address too, and "Cancel" can't undo it.

**Fix.** Copy every level you are going to change: `{...person, address: {...person.address}}`. For a fully independent deep copy, use `structuredClone(person)`, which handles nested objects, arrays, dates and maps (but not functions or class prototypes).

**Watch for.** Deep copying everything on each keystroke can be expensive for large objects. Copying only the changed branch (as immutable update patterns do) is cheaper and keeps reference equality for unchanged parts, which helps change detection. The check: edit `draft.address.city` and assert `person.address.city` is unchanged and `draft.address !== person.address`.

**Real-world example** — corrected fragment

```javascript
const draft = {...person,address:{...person.address}};
```

**Regression check** — Edit draft city and inspect the saved city. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:** `Objects, Prototypes and Classes, scenario, saved, address`

**Follow-ups:**

- What changes if the nested address contains an array?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Asynchronous JavaScript
**topic_id:** `js-async`
**priority:** `Core`

## js-async-001 --- Explain the event loop, the call stack, microtasks and macrotasks.

**question_id:** `js-async-001`\
**topic_id:** `js-async`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

Explain the event loop, the call stack, microtasks and macrotasks.

**Answer**

JavaScript runs on a single thread with a call stack. Asynchronous work (timers, network, I/O) is performed by the host (browser or Node.js) and the callbacks are queued. After the stack empties the loop first drains the **microtask queue** (promise callbacks, `queueMicrotask`, `MutationObserver`) completely, then renders if needed, then takes the next **macrotask** (timers, events, I/O).

A long synchronous task or an endless microtask chain blocks rendering and input, which is why heavy work belongs in a Web Worker or must be chunked.

**Real-world example** — predicting output order, a favourite interview exercise, and yielding to keep a UI responsive.

```js
console.log("1 sync");
setTimeout(() => console.log("5 macrotask"), 0);
Promise.resolve().then(() => console.log("3 microtask A"))
                 .then(() => console.log("4 microtask B"));
queueMicrotask(() => console.log("3b microtask"));
console.log("2 sync");
// 1 sync, 2 sync, 3 microtask A, 3b microtask, 4 microtask B, 5 macrotask

// Process 50k rows without freezing the page
async function processInChunks(rows, handle, chunk = 500) {
  for (let i = 0; i < rows.length; i += chunk) {
    rows.slice(i, i + chunk).forEach(handle);
    await new Promise(r => setTimeout(r)); // yield to the event loop between chunks
  }
}
```

**Going deeper**

**`await` is a microtask boundary.** Everything up to the first `await` runs synchronously. The rest is queued as a microtask, even when the awaited value is already available:

```js
const out = [];
async function f() { out.push("f start"); await null; out.push("f after await"); }

out.push("script start");
setTimeout(() => out.push("timeout"), 0);
f();
Promise.resolve().then(() => out.push("then"));
out.push("script end");

await new Promise((r) => setTimeout(r, 10));
console.log(out.join(" | ")); // script start | f start | script end | f after await | then | timeout
```

**A method for the interview exercise:** write three lists: *synchronous*, *microtasks*, *tasks*. Walk through the code once and put each callback into its list. Then empty the lists in this order, and repeat the microtasks after **every** single task.

**Why microtasks can freeze a page.** The microtask queue is emptied completely, *including* the microtasks added meanwhile. A promise that keeps scheduling another one never lets the browser paint. Timers are separate tasks, so painting can happen between them.

**`requestAnimationFrame`** callbacks run just before the browser paints, after the current task and its microtasks. Use it for visual changes, not to postpone work.

**Node.js differences:** `process.nextTick` runs before promise microtasks, and `setImmediate` runs after the I/O phase.

**Official documentation**

- [Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)

**Keywords:**
`event loop, call stack, microtask, macrotask, queueMicrotask, blocking, Web Worker`

**Follow-ups:**

-   Why can a promise loop starve rendering while `setTimeout` does not?
-   Where does `requestAnimationFrame` run relative to microtasks?

## js-async-002 --- How do Promises work, and when do you use Promise.all, allSettled, race and any?

**question_id:** `js-async-002`\
**topic_id:** `js-async`\
**difficulty:** `Intermediate`\
**question_type:** `Practical / Scenario`

**Question**

How do Promises work, and when do you use `Promise.all`, `allSettled`, `race` and `any`?

**Answer**

A promise is a one-shot container for a future value in the states pending, fulfilled or rejected. `then` returns a new promise, enabling chaining and error propagation to the nearest `catch`. `Promise.all` fails fast on the first rejection, `allSettled` waits for everything and reports each outcome, `race` settles with the first settled promise and `any` resolves with the first **fulfilled** one (rejecting with `AggregateError` if all fail).

Unhandled rejections are bugs: always attach a handler or `await` inside `try/catch`.

**Real-world example** — a dashboard calling independent APIs where one widget failing must not blank the page.

```js
async function loadDashboard(userId) {
  const [profile, claims, alerts] = await Promise.allSettled([
    fetchJson(`/api/users/${userId}`),
    fetchJson(`/api/users/${userId}/claims`),
    fetchJson(`/api/users/${userId}/alerts`),
  ]);
  return {
    profile: profile.status === "fulfilled" ? profile.value : null,
    claims:  claims.status  === "fulfilled" ? claims.value  : [],
    alerts:  alerts.status  === "fulfilled" ? alerts.value  : [],
    degraded: [profile, claims, alerts].some(r => r.status === "rejected"),
  };
}

// Fastest healthy mirror wins
const data = await Promise.any([fetchJson(urlEu), fetchJson(urlUs)]);
// Hard deadline
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);
```

**Going deeper**

**All four, with the same inputs:**

```js
const ok = (v, ms) => new Promise((r) => setTimeout(r, ms, v));
const fail = (m, ms) => new Promise((_, r) => setTimeout(r, ms, new Error(m)));
const show = (p) => p.then((v) => JSON.stringify(v), (e) => `${e.name}: ${e.message}`);
const inputs = () => [ok("slow", 30), fail("boom", 10), ok("fast", 20)];

console.log(await show(Promise.all(inputs()))); // Error: boom
console.log(await show(Promise.race(inputs()))); // Error: boom
console.log(await show(Promise.any(inputs()))); // "fast"
const settled = await Promise.allSettled(inputs());
console.log(settled.map((s) => s.status).join()); // fulfilled,rejected,fulfilled
```

**None of them cancels anything.** After `Promise.all` has rejected, the other requests continue and use bandwidth. To stop them, pass one `AbortSignal` to all of them and abort it in `catch`. The `withTimeout` helper above has the same gap: its timer also keeps running after success. `AbortSignal.timeout(ms)` solves both.

**Sequential by accident** is the most common performance bug:

```js
const ok = (v, ms) => new Promise((r) => setTimeout(r, ms, v));
const t0 = performance.now();
await ok(1, 40); await ok(2, 40);                    // one after the other
const t1 = performance.now();
await Promise.all([ok(1, 40), ok(2, 40)]);           // together
const t2 = performance.now();
console.log(t1 - t0 >= 78, t2 - t1 < 70); // true true
```

**`then(a, b)` or `then(a).catch(b)`?** In the first, `b` does not see an error thrown *inside* `a`. In the second it does. Prefer the second.

**Official documentation**

- [Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)

**Keywords:**
`Promise, Promise.all, allSettled, race, any, chaining, unhandled rejection`

**Follow-ups:**

-   Does `Promise.race` cancel the losing promises?
-   What is the difference between `then(a, b)` and `then(a).catch(b)`?

## js-async-003 --- How do you handle errors, cancellation and timeouts with async/await and AbortController?

**question_id:** `js-async-003`\
**topic_id:** `js-async`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

How do you handle errors, cancellation and timeouts with async/await and `AbortController`?

**Answer**

`async` functions always return a promise; `await` unwraps it and `try/catch/finally` handles rejections. Promises cannot be cancelled by themselves, so cancellation is cooperative through an `AbortSignal` passed to `fetch` and other APIs; `AbortSignal.timeout(ms)` and `AbortSignal.any([...])` make deadlines simple. `fetch` only rejects on network failure, so check `response.ok`.

Distinguish `AbortError` from real failures so users do not see an error toast when they navigate away.

**Real-world example** — a typed fetch wrapper with timeout, caller cancellation and ProblemDetails handling for an ASP.NET Core API.

```js
class ApiError extends Error {
  constructor(status, problem) { super(problem?.title ?? `HTTP ${status}`); this.status = status; this.problem = problem; }
}

export async function api(path, { signal, timeoutMs = 8000, ...init } = {}) {
  const timeout = AbortSignal.timeout(timeoutMs);
  const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
  try {
    const res = await fetch(`/api${path}`, { credentials: "include", ...init, signal: combined });
    if (!res.ok) throw new ApiError(res.status, await res.json().catch(() => null)); // RFC 7807
    return res.status === 204 ? null : await res.json();
  } catch (err) {
    if (err.name === "AbortError" && signal?.aborted) return null;  // user navigated away: not an error
    throw err;
  }
}
```

**Going deeper**

**A timeout and a cancellation are different errors.** `AbortSignal.timeout()` rejects with `TimeoutError`, and `controller.abort()` with `AbortError`. Show a message for the first and nothing for the second:

```js
const work = (signal) => new Promise((resolve, reject) => {
  const timer = setTimeout(resolve, 100, "done");
  signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
});

console.log(await work(AbortSignal.timeout(10)).catch((e) => e.name)); // TimeoutError

const user = new AbortController();
setTimeout(() => user.abort(), 10);
const either = AbortSignal.any([user.signal, AbortSignal.timeout(1000)]);
console.log(await work(either).catch((e) => e.name)); // AbortError
```

This also shows how to make *your own* function cancellable: react to the signal, clean up, and reject with `signal.reason`. A complete version also calls `signal.throwIfAborted()` at the start.

**`return` or `return await` inside `try`?** Without `await`, the promise leaves the function before it fails, and `catch` never runs:

```js
const fails = async () => { throw new Error("x"); };
async function noAwait() { try { return fails(); } catch { return "handled"; } }
async function withAwait() { try { return await fails(); } catch { return "handled"; } }
console.log(await noAwait().catch(() => "escaped"), await withAwait()); // escaped handled
```

**Why does `fetch` not reject on HTTP 500?** Because the exchange itself succeeded: a response arrived. Only network errors, CORS failures and aborts reject. Check `response.ok` in one shared wrapper, so nobody has to remember it.

**`forEach` ignores promises.** `items.forEach(async ...)` starts everything and waits for nothing. Use `for...of` with `await`, or `Promise.all(items.map(...))`.

**Official documentation**

- [Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)

**Keywords:**
`async await, AbortController, AbortSignal.timeout, fetch, ProblemDetails, cancellation, try catch`

**Follow-ups:**

-   Why does `fetch` not reject on HTTP 500?
-   How would you cancel in-flight requests when a React component unmounts?

## js-async-004 --- How do you implement retry with backoff and limit concurrency in asynchronous code?

**question_id:** `js-async-004`\
**topic_id:** `js-async`\
**difficulty:** `Senior`\
**question_type:** `Practical / Live coding`

**Question**

How do you implement retry with exponential backoff and limit concurrency in asynchronous code?

**Answer**

Retry only **idempotent** operations and only on transient failures (network errors, 429, 502, 503, 504), using exponential backoff with jitter to avoid synchronized retry storms and honouring `Retry-After`.

To avoid overwhelming a server or the browser's connection pool, run a bounded pool of workers instead of `Promise.all` over thousands of items. Always allow cancellation and cap the total attempts.

**Real-world example** — uploading many files to an API with at most four requests in flight.

```js
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function retry(fn, { attempts = 4, base = 300 } = {}) {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (err) {
      const transient = !err.status || [429, 502, 503, 504].includes(err.status);
      if (!transient || i >= attempts - 1) throw err;
      await sleep(base * 2 ** i * (0.5 + Math.random())); // exponential backoff + jitter
    }
  }
}

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: limit }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await retry(() => worker(items[i], i));
    }
  }));
  return results;
}

await mapLimit(files, 4, (file) => uploadFile(file));
```

**Example walkthrough.** Start two tasks with different delays. Successful results follow input order. One rejection can settle the combined promise while the other task keeps running.

**Going deeper**

**Stopping all workers at the first fatal error.** In the pool above, one failure rejects the combined promise, but the other workers continue to take new items. A shared signal fixes that:

```js
async function mapLimit(items, limit, worker) {
  const stop = new AbortController();
  const results = [];
  let next = 0;
  const run = async () => {
    while (next < items.length && !stop.signal.aborted) {
      const i = next++;
      try { results[i] = await worker(items[i], stop.signal); }
      catch (e) { stop.abort(e); throw e; }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, run));
  return results;
}

let active = 0, peak = 0;
const doubled = await mapLimit([1, 2, 3, 4, 5, 6], 2, async (n) => {
  peak = Math.max(peak, ++active);
  await new Promise((r) => setTimeout(r, 5));
  active--;
  return n * 2;
});
console.log(doubled.join(), "peak", peak); // 2,4,6,8,10,12 peak 2

const started = [];
await mapLimit([1, 2, 3, 4, 5, 6], 2, async (n) => {
  started.push(n);
  await new Promise((r) => setTimeout(r, 5));
  if (n === 1) throw new Error("fatal");
}).catch(() => {});
await new Promise((r) => setTimeout(r, 40));
console.log(started.length < 6); // true
```

`next++` needs no lock, because JavaScript does not switch between two statements without an `await`.

**Why jitter?** If 5,000 clients lose the connection in the same moment and all wait exactly 1 second, the server receives 5,000 requests in the same moment again. Random delays spread them out.

**The number of attempts multiplies.** Three layers with three attempts each can send 27 requests for one click. Retry in *one* layer, usually the one closest to the failing call, and give the whole operation a total time limit.

**Official documentation**

- [Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)

**Keywords:**
`retry, exponential backoff, jitter, concurrency limit, idempotent, Promise.all, worker pool`

**Follow-ups:**

-   Why is jitter important when thousands of clients retry?
-   How would you stop all workers on the first fatal error?


## js-async-incident-01 --- A receipt appears before saves finish

**question_id:** `js-async-incident-01`\
**topic_id:** `js-async`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A receipt appears before saves finish. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
await rows.forEach(async r => save(r));
```

**Answer**

**What happens.** `forEach` ignores the return value of its callback, so the promises returned by the async callbacks are thrown away. `forEach` itself returns `undefined`, and `await undefined` continues immediately. The receipt is shown while the saves are still running, and if one fails, the rejection is unhandled.

**Fix.** Collect the promises and wait for them: `await Promise.all(rows.map(r => save(r)))`. This runs the saves concurrently and rejects if any fails. Use a `for...of` loop with `await` inside if the saves must run one after another.

**Watch for.** `Promise.all` rejects on the first failure while the other saves keep running, so use `Promise.allSettled` if you need to report which rows failed. For many rows, limit concurrency (batches or a small pool) so you don't flood the API. The check: make `save` return promises you control, assert the receipt isn't shown until all resolve, and reject one to assert an error is shown.

**Real-world example** — corrected fragment

```javascript
await Promise.all(rows.map(r => save(r)));
```

**Regression check** — Reject the last pending save. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Using promises](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)

**Keywords:** `Asynchronous JavaScript, scenario, saves, finish`

**Follow-ups:**

- What changes if one save fails while others are pending?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Modern JavaScript Features
**topic_id:** `js-modern`
**priority:** `Strong`

## js-modern-001 --- How do destructuring, spread and rest make code safer and more expressive?

**question_id:** `js-modern-001`\
**topic_id:** `js-modern`\
**difficulty:** `Junior`\
**question_type:** `Practical`

**Question**

How do destructuring, spread and rest make code safer and more expressive?

**Answer**

Destructuring extracts values from arrays and objects with defaults, renaming and nesting. Rest collects the remaining items (`...others`), while spread expands iterables or object properties (`{...a, ...b}`; later keys win).

Together they enable immutable updates, named-argument style functions and omitting properties without mutation. Beware that spread is shallow and that destructuring `null` or `undefined` throws.

**Real-world example** — an options-object function and omitting a sensitive field before logging.

```js
function createClaim({ policyId, amount, currency = "USD", notes = "", ...extra }) {
  return { policyId, amount, currency, notes, meta: extra };
}

const user = { id: 1, name: "Ada", passwordHash: "x", roles: ["admin"] };
const { passwordHash, ...safeUser } = user;          // omit without mutating
console.log(safeUser);

const [first, , third = "n/a", ...tail] = ["a", "b", undefined, "d", "e"];
console.log(first, third, tail); // a n/a ["d","e"]

const next = { ...user, roles: [...user.roles, "auditor"] }; // immutable update
const { data: { items = [] } = {} } = response ?? {};         // safe nested defaults
```

**Going deeper**

**Defaults apply to `undefined` only,** never to `null`. This matters because JSON from a .NET API usually contains `null`:

```js
const { page = 1, size = 20 } = { page: undefined, size: null };
console.log(page, size); // 1 null
```

**The order of spreads decides who wins.** Put defaults first and overrides last. A key that is present with the value `undefined` still overwrites:

```js
const defaults = { retries: 3, timeout: 1000 };
console.log(JSON.stringify({ ...defaults, ...{ retries: 5 } })); // {"retries":5,"timeout":1000}
console.log(({ ...defaults, ...{ timeout: undefined } }).timeout); // undefined
```

**Renaming with a default:** `const { id: claimId = "none" } = dto;`. Read the colon as "store it as".

**Limits of spread.** Function arguments go onto the stack, so `Math.max(...array)` fails with `RangeError` for very large arrays (somewhere above 100,000 elements, depending on the engine). Use `reduce`. Spreading inside a loop (`acc = { ...acc, [k]: v }`) copies everything each time and makes the loop quadratic. Changing a *local* object inside `reduce` is fine.

**Class instances lose their type.** `{ ...order }` copies only own enumerable properties. Methods from the prototype, getters and private fields are missing.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`destructuring, spread, rest, default values, immutable update, object omit`

**Follow-ups:**

-   Why is spread of a large array into `Math.max(...arr)` risky?
-   How do you rename a destructured property?

## js-modern-002 --- How do ES modules work, and what are dynamic import and tree shaking?

**question_id:** `js-modern-002`\
**topic_id:** `js-modern`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How do ES modules work, and what are dynamic `import()` and tree shaking?

**Answer**

ES modules use static `import`/`export`, are strict by default, evaluated once and live-bound (importers see updated exports). Because imports are static, bundlers can **tree shake** unused exports, provided modules are side-effect free (`"sideEffects": false`) and you avoid barrel files that import everything.

Dynamic `import()` returns a promise and enables code splitting: heavy features (charts, editors, PDF export) load only when needed. CommonJS (`require`) is synchronous and dynamic, which hampers tree shaking.

**Real-world example** — lazy-loading a heavy charting library only when the user opens the analytics tab.

```js
// analytics-tab.js
let chartsPromise;
export async function renderRevenueChart(canvas, data) {
  chartsPromise ??= import("./charts/revenue-chart.js"); // separate chunk, cached after first load
  const { drawRevenueChart } = await chartsPromise;
  drawRevenueChart(canvas, data);
}

// utils/index.js (barrel) can defeat tree shaking; prefer direct imports
import { formatDate } from "./utils/format-date.js";

// package.json
// { "type": "module", "sideEffects": false }
```

**Going deeper**

**Live binding** means that an import is a read-only *view* of the exporting module's variable, not a copy. CommonJS copies the value at the moment of `require`:

```js
// counter.js, written as a data URL so the example runs as one file
const url = "data:text/javascript," + encodeURIComponent(
  "export let count = 0; export const up = () => { count++; };");
const counter = await import(url);
counter.up();
console.log(counter.count); // 1

const again = await import(url);
console.log(again === counter); // true
```

The second import returns the same module object. A module runs **once**, so its top-level state is a singleton per page or process.

**Circular imports** work as long as the values are used *later*, inside functions. If a module reads the other's `const` while it is still loading, it fails with a TDZ `ReferenceError`. Move the shared part into a third module.

**What prevents tree shaking:** modules with side effects at import time (`window.x = ...`, polyfills), CommonJS packages, and large objects used as a namespace (`export default { a, b, c }`), because unused properties cannot be removed safely. Named exports are the best basis.

**CSS and `"sideEffects": false`:** this setting tells the bundler that *no* file has import side effects, so `import "./app.css"` can disappear from the production build. List the exceptions: `"sideEffects": ["*.css"]`.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`ES modules, dynamic import, tree shaking, code splitting, CommonJS, sideEffects, bundle size`

**Follow-ups:**

-   What does "live binding" mean in ES modules?
-   How would you find what bloats a bundle?

## js-modern-003 --- What are iterators and generators, and where are they useful?

**question_id:** `js-modern-003`\
**topic_id:** `js-modern`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are iterators and generators, and where are they useful?

**Answer**

An iterable implements `[Symbol.iterator]()` returning an iterator with `next()`; `for...of`, spread and destructuring consume it. Generators (`function*`) produce iterators with `yield`, pausing execution and enabling **lazy** sequences, infinite streams and cooperative flows (Redux-Saga).

Async generators with `for await...of` consume streams such as paginated APIs or server-sent chunks without loading everything into memory.

**Real-world example** — reading every page of a paginated REST endpoint as a lazy async stream.

```js
async function* paginate(url, pageSize = 100) {
  let page = 1;
  while (true) {
    const res = await fetch(`${url}?page=${page}&pageSize=${pageSize}`);
    const { items, hasNext } = await res.json();
    yield* items;                // hand out one item at a time
    if (!hasNext) return;
    page++;
  }
}

for await (const claim of paginate("/api/claims")) {
  if (claim.status === "Rejected") { audit(claim); break; } // early exit stops further requests
}

function* take(iterable, n) { let i = 0; for (const x of iterable) { if (i++ >= n) return; yield x; } }
console.log([...take(["a", "b", "c"], 2)]); // ["a", "b"]
```

**Going deeper**

**The protocol by hand,** which is what interviewers ask for after the definition. Including `return()`, called when a loop ends early:

```js
function range(from, to) {
  return {
    [Symbol.iterator]() {
      let n = from;
      return {
        next: () => (n < to ? { value: n++, done: false } : { value: undefined, done: true }),
        return() { console.log("cleanup"); return { value: undefined, done: true }; },
      };
    },
  };
}
for (const n of range(0, 100)) if (n === 2) break; // cleanup is logged here
console.log([...range(0, 3)].join());
// Output: cleanup 0,1,2
```

In a generator, `try { yield ... } finally { ... }` gives the same cleanup.

**Lazy evaluation** means that work happens only when a value is requested. An infinite source is fine as long as the consumer stops:

```js
function* fibonacci() { let [a, b] = [0, 1]; while (true) { yield a; [a, b] = [b, a + b]; } }
function* take(it, n) { for (const x of it) { if (n-- <= 0) return; yield x; } }
console.log([...take(fibonacci(), 8)].join()); // 0,1,1,2,3,5,8,13

let made = 0;
function* numbers() { while (true) { made++; yield made; } }
console.log(numbers().filter((n) => n % 3 === 0).take(2).toArray().join(), made); // 3,6 6
```

The last line uses the *iterator helpers* of ES2025 (`filter`, `map`, `take` directly on iterators). An array version would need all the numbers first.

**An iterator can be used once.** Spreading a generator object a second time gives an empty array. An array or `Map` is an *iterable* and creates a new iterator for every loop.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`iterator, generator, yield, async generator, for await, lazy evaluation, pagination`

**Follow-ups:**

-   What is the difference between `yield` and `yield*`?
-   How do generators relate to async/await?

## js-modern-004 --- When do you use Map, Set, WeakMap and WeakRef instead of plain objects and arrays?

**question_id:** `js-modern-004`\
**topic_id:** `js-modern`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

When do you use `Map`, `Set`, `WeakMap` and `WeakRef` instead of plain objects and arrays?

**Answer**

`Map` accepts any key type, preserves insertion order, has O(1) lookups and a reliable `size`, so it beats objects for dictionaries with dynamic keys. `Set` stores unique values with O(1) membership tests. `WeakMap`/`WeakSet` hold keys weakly, so metadata attached to an object disappears when the object is garbage collected, which avoids leaks in caches and per-DOM-node data. `WeakRef`/`FinalizationRegistry` are for advanced caches and are non-deterministic, so do not rely on them for correctness.

**Real-world example** — de-duplicating and grouping records, and caching per-element data without leaks.

```js
const claims = [{ id: 1, type: "auto" }, { id: 2, type: "home" }, { id: 3, type: "auto" }];

const byType = Map.groupBy(claims, c => c.type);          // ES2024
const seen = new Set();
const unique = claims.filter(c => !seen.has(c.id) && seen.add(c.id));

const meta = new WeakMap();                                // entry dies with the element
function track(el) {
  if (!meta.has(el)) meta.set(el, { shownAt: performance.now() });
  return meta.get(el);
}

const lookup = new Map(claims.map(c => [c.id, c]));        // O(1) join instead of find() in a loop
```

**Going deeper**

**Why a plain object is a poor dictionary:**

```js
const o = {};
o[1] = "number"; o["1"] = "string";
console.log(Object.keys(o).length, "toString" in o); // 1 true

const m = new Map([[1, "number"], ["1", "string"]]);
console.log(m.size, m.has("toString")); // 2 false
```

Object keys become strings, inherited names appear to exist, and integer-like keys are sorted first instead of keeping their insertion order.

**Objects as keys are compared by identity.** `map.get({ id: 1 })` never finds an entry that was stored under *another* `{ id: 1 }`. Use the id itself, or a string such as `` `${type}:${id}` ``.

**A small LRU cache** follows directly from the guaranteed insertion order:

```js
class Lru {
  #max; #map = new Map();
  constructor(max) { this.#max = max; }
  get(k) {
    if (!this.#map.has(k)) return undefined;
    const v = this.#map.get(k);
    this.#map.delete(k); this.#map.set(k, v);              // move to the end: most recent
    return v;
  }
  set(k, v) {
    this.#map.delete(k); this.#map.set(k, v);
    if (this.#map.size > this.#max) this.#map.delete(this.#map.keys().next().value);
  }
  keys() { return [...this.#map.keys()].join(); }
}
const c = new Lru(2);
c.set("a", 1); c.set("b", 2); c.get("a"); c.set("c", 3);
console.log(c.keys()); // a,c
```

**Set operations** are built in since ES2025: `a.union(b)`, `a.intersection(b)`, `a.difference(b)`, `a.isSubsetOf(b)`.

**Why can't you iterate a `WeakMap`?** The result would depend on when the garbage collector last ran, so the language does not allow it.

**A plain object is still right** for a fixed, known set of fields, for JSON and for function options.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:**
`Map, Set, WeakMap, WeakRef, garbage collection, dictionary, de-duplication`

**Follow-ups:**

-   Why can't you iterate a WeakMap?
-   When is a plain object still the better choice?


## js-modern-incident-01 --- An optional property read still throws

**question_id:** `js-modern-incident-01`\
**topic_id:** `js-modern`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An optional property read still throws. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
(user?.address).city
```

**Answer**

**What happens.** Optional chaining short-circuits only within one chain. `user?.address` evaluates to `undefined` when `user` is null, but the parentheses end that chain, and `.city` is then evaluated on `undefined`, throwing `TypeError: Cannot read properties of undefined`.

**Fix.** Guard every link that can be null in a single chain: `user?.address?.city`. Without parentheses, if `user` is nullish the whole expression short-circuits to `undefined`. Add a default if needed: `user?.address?.city ?? 'Unknown'`.

**Watch for.** Only use `?.` where null is a valid state. Sprinkling it everywhere hides real data problems. With TypeScript's strict null checks, the compiler flags `(user?.address).city` as possibly undefined. The check: evaluate with `user = null`, `user = {}` and a full user, and assert `undefined`, `undefined` and the city name, with no exception.

**Real-world example** — corrected fragment

```javascript
user?.address?.city
```

**Regression check** — Omit the user and then just the address. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [JavaScript guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

**Keywords:** `Modern JavaScript Features, scenario, still, throws`

**Follow-ups:**

- What changes if address exists but city is empty?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Browser, DOM and Web APIs
**topic_id:** `js-browser`
**priority:** `Strong`

## js-browser-001 --- Explain event bubbling, capturing and event delegation.

**question_id:** `js-browser-001`\
**topic_id:** `js-browser`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

Explain event bubbling, capturing and event delegation.

**Answer**

DOM events travel in three phases: capture (window to target), target, then bubble (target back up). Listeners run on bubble by default; pass `{ capture: true }` to hear the capture phase. **Delegation** attaches one listener to a stable ancestor and uses `event.target.closest(...)` to handle many dynamic children, which saves memory and works for elements added later. `stopPropagation` halts travel, `preventDefault` cancels the default action, and `event.currentTarget` is the element the listener is on.

**Real-world example** — a data grid with thousands of rows and row-level action buttons.

```js
const grid = document.querySelector("#claims-grid");

grid.addEventListener("click", (e) => {
  const button = e.target.closest("button[data-action]");
  if (!button || !grid.contains(button)) return;
  const row = button.closest("tr[data-id]");
  const id = row.dataset.id;
  switch (button.dataset.action) {
    case "approve": return approveClaim(id);
    case "delete":  return confirmDelete(id);
  }
});

// one listener handles rows added later via infinite scroll
grid.insertAdjacentHTML("beforeend", rowHtml); // no new listeners required
```

**Going deeper**

**`target` and `currentTarget`.** `target` is the innermost element that was clicked, which can be an icon inside the button. `currentTarget` is the element whose listener is running. That is why the example uses `closest("button[data-action]")`, not `target.matches(...)`.

**The order for a click on a button inside a div:** capture on the div → listeners on the button → bubble on the div.

**`stopPropagation` is usually the wrong tool.** It also blocks listeners you do not know about: analytics, "click outside closes the menu", or a router. Instead, let the outer listener decide:

```js
// Instead of stopPropagation() in every inner button
card.addEventListener("click", (e) => {
  if (e.target.closest("button, a, input")) return;     // an inner control was used
  openDetails(card.dataset.id);
});
```

**Events that do not bubble:** `focus`, `blur`, `mouseenter`, `mouseleave`, `load` and `scroll` on an element. For delegation use `focusin` and `focusout`, or `mouseover` and `mouseout`, or listen in the capture phase, which works for all of them.

**React** attaches its listeners to the root container and delegates internally. A native listener on `document` therefore runs *after* React's handlers, and `e.stopPropagation()` in a React handler stops it.

**Official documentation**

- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:**
`event bubbling, capturing, event delegation, closest, stopPropagation, preventDefault, currentTarget`

**Follow-ups:**

-   Which events do not bubble (e.g. `focus`, `blur`) and what is the alternative?
-   Why use passive listeners for touch and scroll?

## js-browser-002 --- Compare cookies, localStorage, sessionStorage and IndexedDB, and explain CORS.

**question_id:** `js-browser-002`\
**topic_id:** `js-browser`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Scenario`

**Question**

Compare cookies, `localStorage`, `sessionStorage` and IndexedDB, and explain CORS.

**Answer**

`localStorage` and `sessionStorage` are synchronous, string-only and readable by any script on the origin, so they are exposed to XSS and unsuitable for tokens. `sessionStorage` is per tab. **Cookies** are sent automatically with requests; mark them `HttpOnly`, `Secure` and `SameSite` so scripts cannot read them and cross-site abuse is limited.

IndexedDB is asynchronous structured storage for large offline data. **CORS** is a browser policy that lets a server opt in to cross-origin reads via `Access-Control-Allow-*` headers; non-simple requests trigger a preflight `OPTIONS`.

It protects users' browsers and is not server-side authentication.

**Real-world example** — SPA on one origin calling an ASP.NET Core API on another with cookie authentication.

```js
// Browser: send the HttpOnly session cookie cross-origin
const res = await fetch("https://api.example.com/claims", {
  credentials: "include",
  headers: { "Content-Type": "application/json", "X-CSRF-TOKEN": csrfToken },
});

// Server (ASP.NET Core): explicit origins, never "*" with credentials
// builder.Services.AddCors(o => o.AddPolicy("spa", p => p
//     .WithOrigins("https://app.example.com")
//     .AllowCredentials().WithHeaders("Content-Type", "X-CSRF-TOKEN").WithMethods("GET", "POST")));

// Per-tab UI state only: never tokens
sessionStorage.setItem("claimsFilter", JSON.stringify({ status: "open" }));
```

**Going deeper**

**Which storage for what:**

| | Size | Sent with requests | Readable by scripts | Lifetime |
|---|---|---|---|---|
| Cookie | About 4 KB each | Yes | Not if `HttpOnly` | As set by the server |
| `sessionStorage` | About 5 MB | No | Yes | Until the tab closes |
| `localStorage` | About 5 MB | No | Yes | Until deleted |
| IndexedDB | Large, by quota | No | Yes | Until deleted or evicted |

**`SameSite` in practice.** With `Lax`, the cookie is sent when the user follows a link from another site (a top-level GET) but not with cross-site POST, `fetch` or iframe requests. With `Strict` it is not sent on the first click from an email either, so the user appears to be signed out. `None` always sends it and requires `Secure`. *Site* is not *origin*: `app.example.com` and `api.example.com` are different origins but the same site.

**CORS, step by step.** The browser sends the request with an `Origin` header. For anything beyond a simple GET, HEAD or form POST, it first asks with an `OPTIONS` preflight. JSON bodies and custom headers trigger that. If the response headers do not allow the origin, the *script* cannot read the answer. For a simple request, the server **has already executed it**. CORS therefore protects data from being read. It does not prevent the call, and it does not replace CSRF protection.

**Why no `*` together with credentials?** Any website could then read data with the visitor's session. The browser refuses the combination. Echoing back every `Origin` header is the same hole in another form, so compare it with a fixed list.

**Reading a CORS error:** if `curl` works and the browser does not, look at the response headers. If the server returned a 500, the real problem is often that the error response lacks the CORS headers.

**Official documentation**

- [Cross-origin requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)
- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:**
`cookies, localStorage, sessionStorage, IndexedDB, CORS, preflight, HttpOnly, SameSite`

**Follow-ups:**

-   Why can't you use `Access-Control-Allow-Origin: *` with credentials?
-   How does SameSite=Lax differ from Strict in practice?

## js-browser-003 --- How do IntersectionObserver, ResizeObserver and MutationObserver replace polling and scroll listeners?

**question_id:** `js-browser-003`\
**topic_id:** `js-browser`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do `IntersectionObserver`, `ResizeObserver` and `MutationObserver` replace polling and scroll listeners?

**Answer**

Observers deliver batched, asynchronous notifications from the browser, avoiding expensive scroll handlers and `getBoundingClientRect` polling. `IntersectionObserver` reports visibility of elements (lazy loading, infinite scroll, analytics impressions). `ResizeObserver` reacts to element size changes (responsive charts, text truncation). `MutationObserver` watches DOM changes (third-party widgets).

Always `disconnect()` when finished to avoid leaks.

**Real-world example** — infinite scroll plus lazy images without a single scroll handler.

```js
const sentinel = document.querySelector("#load-more-sentinel");
const io = new IntersectionObserver(async ([entry]) => {
  if (!entry.isIntersecting) return;
  io.unobserve(sentinel);
  await loadNextPage();
  io.observe(sentinel);
}, { rootMargin: "400px" }); // start loading before the user hits the bottom
io.observe(sentinel);

const lazy = new IntersectionObserver((entries, obs) => {
  for (const e of entries) if (e.isIntersecting) { e.target.src = e.target.dataset.src; obs.unobserve(e.target); }
});
document.querySelectorAll("img[data-src]").forEach(img => lazy.observe(img));

new ResizeObserver(([e]) => chart.resize(e.contentRect.width, e.contentRect.height)).observe(chartHost);
```

**Official documentation**

- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:**
`IntersectionObserver, ResizeObserver, MutationObserver, infinite scroll, lazy loading, rootMargin`

**Follow-ups:**

-   What does `loading="lazy"` do, and when do you still need the observer?
-   How do you avoid ResizeObserver loop errors?

## js-browser-004 --- When do you use Web Workers, Service Workers and requestAnimationFrame?

**question_id:** `js-browser-004`\
**topic_id:** `js-browser`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

When do you use Web Workers, Service Workers and `requestAnimationFrame`?

**Answer**

A **Web Worker** runs JavaScript on a background thread (no DOM) and communicates via `postMessage`, ideal for CPU-heavy work such as parsing a large CSV or hashing files. A **Service Worker** is a programmable network proxy for caching, offline support and push notifications; it has its own lifecycle (install, activate, fetch) and needs HTTPS. `requestAnimationFrame` schedules work right before the next paint, the right place for animations and DOM reads/writes batching.

Use `scheduler.yield()` or chunking for work that must stay on the main thread.

**Real-world example** — parsing a 50 MB CSV import in a worker and caching API GETs offline.

```js
// main.js
const worker = new Worker(new URL("./csv-worker.js", import.meta.url), { type: "module" });
worker.postMessage({ file });                           // File objects can be transferred
worker.onmessage = ({ data }) => (data.done ? showSummary(data) : updateProgress(data.rows));

// csv-worker.js
self.onmessage = async ({ data: { file } }) => {
  let rows = 0;
  for await (const line of lineReader(file.stream())) { validate(line); if (++rows % 5000 === 0) self.postMessage({ rows }); }
  self.postMessage({ done: true, rows });
};

// sw.js: stale-while-revalidate for GET /api/lookups
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.includes("/api/lookups")) return;
  e.respondWith(caches.open("lookups-v1").then(async (cache) => {
    const cached = await cache.match(e.request);
    const network = fetch(e.request).then(r => { cache.put(e.request, r.clone()); return r; });
    return cached ?? network;
  }));
});
```

**Official documentation**

- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:**
`Web Worker, Service Worker, postMessage, offline, stale-while-revalidate, requestAnimationFrame, main thread`

**Follow-ups:**

-   What can and cannot be transferred to a worker?
-   How do you version and update a service worker safely?


## js-browser-incident-01 --- A submit reloads the page despite validation

**question_id:** `js-browser-incident-01`\
**topic_id:** `js-browser`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A submit reloads the page despite validation. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
await validate(); event.preventDefault();
```

**Answer**

**What happens.** `preventDefault()` only works while the event is being dispatched. The handler hits `await validate()`, which returns control to the browser, and the dispatch finishes. The browser then performs the default action, submitting the form and reloading the page, before validation completes. The later `preventDefault()` call does nothing.

**Fix.** Call `event.preventDefault()` synchronously, as the first statement. Then run the async validation, and if it passes, submit deliberately: `fetch` the data, or call `form.submit()` (which skips the submit event, so there is no loop).

**Watch for.** Disable the submit button while validating so double submissions don't start parallel validations. Show validation errors accessibly. Keep server-side validation, since client checks can be bypassed. The check: dispatch a submit event, assert `event.defaultPrevented` is true immediately after dispatch, then resolve validation and assert `send` was called once.

**Real-world example** — corrected fragment

```javascript
event.preventDefault(); if(await validate()) send();
```

**Regression check** — Hold validation pending and inspect navigation. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:** `Browser, DOM and Web APIs, scenario, despite, validation`

**Follow-ups:**

- What changes if the user submits again during validation?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- JavaScript Performance, Memory and Security
**topic_id:** `js-performance`
**priority:** `Strong`

## js-performance-001 --- What causes memory leaks in browser JavaScript and how do you find them?

**question_id:** `js-performance-001`\
**topic_id:** `js-performance`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

What causes memory leaks in browser JavaScript and how do you find them?

**Answer**

Garbage collection frees what is unreachable, so leaks are **unintended references**: forgotten event listeners and timers, closures holding large objects, global caches that never evict, detached DOM nodes still referenced from JavaScript, and subscriptions never unsubscribed.

Find them with Chrome DevTools: take heap snapshots before and after repeating an action, compare, filter by "Detached", and use the allocation timeline. Fix by cleaning up in unmount hooks, using `AbortController` for listeners, `WeakMap` for metadata and bounded caches.

**Real-world example** — a polling dashboard that leaked timers and listeners on every route change.

```js
class LiveTicker {
  #timer;
  #ac = new AbortController();

  start(el) {
    this.#timer = setInterval(() => this.refresh(el), 5000);
    window.addEventListener("resize", () => this.layout(el), { signal: this.#ac.signal });
    window.addEventListener("online", () => this.refresh(el), { signal: this.#ac.signal });
  }
  stop() {                        // call from the route's destroy/unmount hook
    clearInterval(this.#timer);
    this.#ac.abort();             // removes ALL listeners registered with this signal
  }
}
// Leak pattern: storing DOM nodes in a module-level array after the nodes are removed
const cache = []; // BUG: grows forever; use a WeakMap/LRU or clear on teardown
```

**Going deeper**

**Leak or normal growth?** Memory that rises and falls again after garbage collection is normal. A leak is a *baseline* that rises each time you repeat the same action. The three-snapshot method:

1. Open the page, do the action once to warm it up, force a collection, take snapshot 1.
2. Do and undo the action ten times (open and close the dialog), force a collection, take snapshot 2.
3. Repeat, take snapshot 3. Compare 3 with 1. Objects whose count is a **multiple of ten** are your leak.

Then open one of them and read **Retainers** from top to bottom. The first name you recognise from your own code is the owner.

**Closures can hold more than they use.** In V8, all closures created in the same scope share one context. If one of them uses a large variable, it stays alive as long as *any* of them does:

```js
function setup() {
  const rows = new Array(1_000_000).fill("row");
  const unused = () => rows.length;     // puts rows into the shared context
  return () => "tick";                  // does not use rows, but can keep it alive
}
const tick = setup();                   // stored in a timer: a million entries stay in memory
console.log(tick()); // tick
```

The fix is to extract what you need (`const count = rows.length`) in a separate function, so the large variable is not in the shared scope.

**Prevent it from coming back** with a test: in Playwright, open and close the view 20 times, collect garbage through the Chrome DevTools Protocol, and assert that `JSHeapUsedSize` grew by less than a limit you have measured.

**Official documentation**

- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:**
`memory leak, garbage collection, detached DOM, heap snapshot, event listener, setInterval, AbortController`

**Follow-ups:**

-   How do you recognise a leak versus normal memory growth?
-   Why can closures keep large arrays alive unexpectedly?

## js-performance-002 --- What are reflow, repaint and layout thrashing, and how do you avoid them?

**question_id:** `js-performance-002`\
**topic_id:** `js-performance`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What are reflow, repaint and layout thrashing, and how do you avoid them?

**Answer**

Changing geometry (width, margins, text) triggers **layout/reflow**; changing visuals (colour) triggers **repaint**; transforms and opacity can be composited on the GPU. **Layout thrashing** happens when code alternates DOM reads (`offsetHeight`, `getBoundingClientRect`) and writes in a loop, forcing synchronous layout each time.

Batch reads then writes, prefer `transform`/`opacity` for animation, use `DocumentFragment` or `requestAnimationFrame`, virtualize long lists and measure with the Performance panel and Long Tasks / INP metrics.

**Real-world example** — equalizing the height of 300 dashboard cards.

```js
// BAD: read-write-read-write forces layout 300 times
cards.forEach(c => { c.style.height = c.parentElement.offsetHeight + "px"; });

// GOOD: batch reads, then writes in one frame
requestAnimationFrame(() => {
  const heights = cards.map(c => c.parentElement.offsetHeight);   // all reads
  cards.forEach((c, i) => { c.style.height = heights[i] + "px"; }); // all writes
});

// Insert many nodes with one DOM mutation
const frag = document.createDocumentFragment();
for (const row of rows) frag.append(buildRow(row));
tbody.append(frag);

// Animate with the compositor, not with `left`
el.animate([{ transform: "translateX(0)" }, { transform: "translateX(240px)" }], { duration: 250 });
```

**Going deeper**

**What each change costs:**

| Changed property | Layout | Paint | Composite |
|---|---|---|---|
| `width`, `top`, `font-size`, text | Yes | Yes | Yes |
| `color`, `background`, `box-shadow` | No | Yes | Yes |
| `transform`, `opacity` | No | Usually no | Yes |

**Which reads force layout?** `offsetTop/Width/Height`, `clientWidth`, `scrollTop`, `getBoundingClientRect()` and `getComputedStyle()` for size values. They are cheap when nothing has changed since the last layout, and expensive directly *after* a write. Layout thrashing is therefore a problem of **order**, not of the calls themselves.

**Finding it.** Record in the Performance panel. A purple *Layout* block with a warning about *forced reflow* names the line of code. A *long task* is one that runs for more than 50 ms.

**Modern CSS removes much of the work:**

```css
.feed-item {
  content-visibility: auto;             /* skips layout and paint while off screen */
  contain-intrinsic-size: auto 120px;   /* estimated height, so the scrollbar does not jump */
}
.widget { contain: layout paint; }      /* changes inside cannot affect the page outside */
```

**Do not put `will-change` everywhere.** Every promoted layer uses graphics memory. Set it shortly before an animation and remove it afterwards.

**Often JavaScript is not needed.** Equal heights, the example above, is one line in CSS grid or flexbox (`align-items: stretch`, the default). Saying so is a strong answer.

**Official documentation**

- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:**
`reflow, repaint, layout thrashing, requestAnimationFrame, DocumentFragment, compositing, INP`

**Follow-ups:**

-   Which CSS properties are cheap to animate?
-   How do you find long tasks blocking interaction?

## js-performance-003 --- How do you prevent XSS, and what are CSP and prototype pollution?

**question_id:** `js-performance-003`\
**topic_id:** `js-performance`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Scenario`

**Question**

How do you prevent XSS, and what are Content Security Policy (CSP) and prototype pollution?

**Answer**

XSS happens when untrusted data is interpreted as markup or script. Prevent it by treating all external data as text (`textContent`, framework binding), never concatenating into `innerHTML`, sanitizing required HTML with DOMPurify, avoiding `eval`/`new Function`, validating URL schemes and keeping tokens in `HttpOnly` cookies. **CSP** restricts script sources (use nonces or hashes, no `unsafe-inline`) as a defence-in-depth layer. **Prototype pollution** occurs when merging untrusted JSON writes `__proto__` or `constructor.prototype`, altering all objects; block those keys, use `Object.create(null)` or `Map`, and keep dependencies patched.

**Real-world example** — rendering a user-supplied comment and safely merging JSON.

```js
// BAD
el.innerHTML = `<p>${comment.body}</p>`;   // <img src=x onerror=steal()>

// GOOD 1: text
el.textContent = comment.body;
// GOOD 2: rich text through a sanitizer
el.innerHTML = DOMPurify.sanitize(comment.html, { USE_PROFILES: { html: true } });

// Safe deep merge
const BLOCKED = new Set(["__proto__", "constructor", "prototype"]);
function safeMerge(target, source) {
  for (const [k, v] of Object.entries(source)) {
    if (BLOCKED.has(k)) continue;
    target[k] = v && typeof v === "object" && !Array.isArray(v) ? safeMerge(target[k] ?? {}, v) : v;
  }
  return target;
}

// Response header (ASP.NET Core middleware or reverse proxy)
// Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-{random}'; object-src 'none'; base-uri 'self'
```

**Official documentation**

- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:**
`XSS, CSP, prototype pollution, innerHTML, DOMPurify, sanitization, nonce`

**Follow-ups:**

-   Why is `javascript:` in an `href` dangerous?
-   How does Trusted Types help?

## js-performance-004 --- How do you reduce JavaScript bundle size and improve load performance?

**question_id:** `js-performance-004`\
**topic_id:** `js-performance`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

How do you reduce JavaScript bundle size and improve load performance?

**Answer**

Measure first with a bundle analyzer and Lighthouse/WebPageTest. Then split code by route and by heavy feature (`import()`), tree shake with ES modules, replace heavy libraries with lighter ones (date-fns instead of moment, native `Intl`), defer non-critical scripts (`defer`, `async`), preload critical assets, compress with Brotli, cache fingerprinted files with `Cache-Control: immutable`, and set performance budgets in CI.

Ship modern syntax to modern browsers and keep third-party scripts out of the critical path.

**Real-world example** — route-level splitting and a CI budget guard.

```js
// router.js: each route becomes its own chunk
export const routes = [
  { path: "/", load: () => import("./pages/home.js") },
  { path: "/claims", load: () => import("./pages/claims.js") },
  { path: "/reports", load: () => import("./pages/reports.js") }, // heavy chart code stays out of the main bundle
];

// vite.config.js: analyze and cap size
// build: { chunkSizeWarningLimit: 250, rollupOptions: { output: { manualChunks: { vendor: ["react", "react-dom"] } } } }

// HTML: do not block rendering
// <script type="module" src="/assets/app.4f1c.js" defer></script>
// <link rel="preload" href="/assets/inter.woff2" as="font" type="font/woff2" crossorigin>

// ASP.NET Core static files: fingerprinted assets cached for a year
// Cache-Control: public, max-age=31536000, immutable
```

**Official documentation**

- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:**
`bundle size, code splitting, tree shaking, defer, preload, Brotli, performance budget, Lighthouse`

**Follow-ups:**

-   What is the difference between `async` and `defer` scripts?
-   How would you stop a performance regression from reaching production?

## js-performance-incident-01 --- A large table forces layout on every row

**question_id:** `js-performance-incident-01`\
**topic_id:** `js-performance`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A large table forces layout on every row. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
for(const r of rows) r.style.width=box.offsetWidth+'px';
```

**Answer**

**What happens.** Reading `offsetWidth` forces the browser to calculate layout so the value is current. Each loop iteration writes a style (invalidating layout) and then reads `offsetWidth` again, which forces another synchronous layout. With 1,000 rows that is 1,000 layouts in one frame. This is layout thrashing, and the page freezes.

**Fix.** Batch reads before writes: read `box.offsetWidth` once, then apply it to every row. When reads and writes have to be interleaved, group all reads, then all writes, or schedule the writes in `requestAnimationFrame`.

**Watch for.** Many properties force layout: `offsetTop`, `getBoundingClientRect()`, `scrollTop`, `getComputedStyle()`. Better still, let CSS do it (a shared width via grid, a CSS variable or `width: 100%`) so no JavaScript is needed, and use `ResizeObserver` to react to size changes. The check: in DevTools Performance, the loop shows one layout instead of N, or spy on the getter and assert it was read once.

**Real-world example** — corrected fragment

```javascript
const w=box.offsetWidth; for(const r of rows) r.style.width=w+'px';
```

**Regression check** — Profile layout events for 500 rows. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Web APIs](https://developer.mozilla.org/en-US/docs/Web/API)

**Keywords:** `JavaScript Performance, Memory and Security, scenario, layout, every`

**Follow-ups:**

- What changes if the container resizes during the update?
- How would you isolate this behavior from unrelated browser or network timing?
