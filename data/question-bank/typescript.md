# TOPIC --- TypeScript Type System Fundamentals
**topic_id:** `ts-basics`
**priority:** `Core`

## ts-basics-001 --- What is the difference between interface and type, and which should you use?

**question_id:** `ts-basics-001`\
**topic_id:** `ts-basics`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between `interface` and `type`, and which should you use?

**Answer**

Both describe the shape of data and are structurally typed. `interface` supports **declaration merging** (several declarations of the same name combine) and `extends`, and gives clearer error messages for object shapes. `type` can name anything: unions, intersections, tuples, primitives, mapped and conditional types.

A reasonable rule: use `interface` for public object contracts and class shapes that others may extend or augment, and `type` for unions and computed types. Be consistent within a codebase and do not agonise over it.

**Real-world example** — API DTOs as interfaces, a status union as a type, and augmenting a library type via merging.

```ts
interface ClaimDto {
  id: string;
  policyId: string;
  amount: number;
  status: ClaimStatus;
}
type ClaimStatus = "Draft" | "Submitted" | "Approved" | "Rejected";   // a union needs `type`
type ClaimSummary = Pick<ClaimDto, "id" | "status"> & { reviewer?: string };

interface AuditedClaimDto extends ClaimDto { updatedBy: string; updatedAt: string }

// Declaration merging: add a property to Express's Request in a .d.ts
declare global {
  namespace Express {
    interface Request { user?: { id: string; roles: string[] } }
  }
}
export {};
```

**Going deeper**

**What happens when properties conflict.** `extends` reports the problem where you declare it. An intersection silently produces an impossible property, and the error appears later in a different place:

```ts
interface Base { id: string }

// @ts-expect-error  Interface 'Numbered' incorrectly extends interface 'Base'
interface Numbered extends Base { id: number }

type Mixed = Base & { id: number };                // no error here ...
// @ts-expect-error  Type 'string' is not assignable to type 'never'
const m: Mixed = { id: "1" };                      // ... id is string & number, which is never
```

That is a real argument for `interface extends` for object models. The compiler can also cache interface relations by name, so large codebases usually check faster than with long intersections.

**The one difference that surprises in daily work:** a type alias for an object is assignable to an index signature, and an interface is not, because someone could still add properties to it by merging.

```ts
type FilterAlias = { status: string };
interface FilterInterface { status: string }
declare const alias: FilterAlias, iface: FilterInterface;
declare function toQuery(values: Record<string, unknown>): string;
declare function toQueryStrict(values: { [key: string]: string }): string;

toQueryStrict(alias);
// @ts-expect-error  Index signature for type 'string' is missing in type 'FilterInterface'
toQueryStrict(iface);
```

**A short answer for the interview:** "`interface` for object contracts, `type` for everything that is not a plain object. Consistency matters more than the choice."

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`interface, type alias, declaration merging, union type, extends, intersection, structural typing`

**Follow-ups:**

-   What happens if you declare the same `type` name twice?
-   How do `extends` on interfaces and `&` on types differ when properties conflict?

## ts-basics-002 --- Explain any, unknown and never, and why unknown is safer than any.

**question_id:** `ts-basics-002`\
**topic_id:** `ts-basics`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

Explain `any`, `unknown` and `never`, and why `unknown` is safer than `any`.

**Answer**

`any` switches off type checking and spreads silently. `unknown` is the type-safe top type: any value can be assigned to it, but you must **narrow** it (typeof, instanceof, a type guard or schema parse) before use. `never` is the empty type: the return type of functions that never return, and the type left after exhaustive narrowing, which gives compile-time **exhaustiveness checks**.

Treat all external data (JSON, `catch` variables with `useUnknownInCatchVariables`, `postMessage`) as `unknown`.

**Real-world example** — a safe error handler and an exhaustive reducer.

```ts
function toMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return "Unexpected error";
}

try { await save(); } catch (e) { toast(toMessage(e)); }   // e is unknown under strict

type Action = { type: "add"; item: string } | { type: "clear" };
function reducer(state: string[], action: Action): string[] {
  switch (action.type) {
    case "add":   return [...state, action.item];
    case "clear": return [];
    default: {
      const _exhaustive: never = action;   // compile error if a new Action type is added but not handled
      return state;
    }
  }
}
```

**Going deeper**

**Assignability in one table:**

| | Accepts every value | Can be assigned to everything | May be used without a check |
|---|---|---|---|
| `any` | Yes | Yes (except `never`) | Yes: no checking |
| `unknown` | Yes | No, only to `unknown` and `any` | No |
| `never` | No value at all | Yes | Not applicable |

**`any` is contagious,** and that is the real cost. One `any` removes the checks from everything calculated from it:

```ts
const raw: any = JSON.parse('{"total":"12"}');
const doubled = raw.total + raw.total;       // any: no error, no warning
console.log(doubled); // 1212

const safe: unknown = JSON.parse('{"total":"12"}');
// @ts-expect-error  'safe' is of type 'unknown'
safe.total;

function total(value: unknown): number {
  if (typeof value === "object" && value !== null && "total" in value) return Number(value.total);
  throw new Error("total is missing");
}
console.log(total(safe) + total(safe)); // 24
```

**`void` and `never`.** `void` means "ignore the return value". The function returns normally. `never` means "does not return": it throws or loops forever. That is why the compiler knows that code after a call to a function returning `never` is unreachable.

**Making it stick:** `"strict": true` stops *implicit* `any`. The ESLint rules `no-explicit-any` and `no-unsafe-assignment` find the explicit and the imported ones.

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`any, unknown, never, type narrowing, exhaustiveness check, useUnknownInCatchVariables, top type`

**Follow-ups:**

-   How does `JSON.parse` returning `any` undermine type safety, and what do you do about it?
-   What is the difference between `void` and `never`?

## ts-basics-003 --- How do union types, narrowing and discriminated unions work?

**question_id:** `ts-basics-003`\
**topic_id:** `ts-basics`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do union types, type narrowing and discriminated unions work?

**Answer**

A union (`A | B`) means a value is one of several types; TypeScript only allows operations valid for all members until you **narrow** with `typeof`, `instanceof`, `in`, equality checks, truthiness or user-defined type guards (`x is Foo`).

A **discriminated union** adds a literal-typed tag property (`kind`, `type`, `status`), so a `switch` on the tag narrows to exactly one member. It models state machines and API results without optional-property soup and illegal states.

**Real-world example** — modelling async data so a component cannot read `data` while loading.

```ts
type Remote<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };

function render(claims: Remote<Claim[]>): string {
  switch (claims.status) {
    case "idle":
    case "loading": return "Loading...";
    case "error":   return `Failed: ${claims.error}`;
    case "success": return claims.data.length ? `${claims.data.length} claims` : "No claims";
  }
}

// custom type guard
function isApiError(e: unknown): e is { status: number; title: string } {
  return typeof e === "object" && e !== null && "status" in e && "title" in e;
}
```

**Going deeper**

**Why not one type with optional fields?** Compare what the compiler lets you write:

```ts
type Loose = { loading: boolean; data?: string[]; error?: string };
const nonsense: Loose = { loading: true, data: [], error: "failed" };      // compiles, means nothing

type Remote =
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; error: string };

// @ts-expect-error  'data' does not exist in the "loading" member
const impossible: Remote = { status: "loading", data: [] };

const text = (r: Remote): string => {
  switch (r.status) {
    case "loading": return "...";
    case "success": return r.data.join();        // data is present, no "?." needed
    case "error": return r.error;
  }
};
console.log(text({ status: "success", data: ["a", "b"] })); // a,b
```

With three booleans or optionals, eight combinations are possible and only three make sense. The union allows exactly those three.

**Narrowing is lost in callbacks** when the variable could change in between:

```ts
function schedule(name: string | null) {
  if (name === null) return;
  setTimeout(() => name.toUpperCase());        // fine: the parameter is never reassigned
}
function scheduleLet(input: string | null) {
  let name = input;
  if (name === null) return;
  // @ts-expect-error  'name' is possibly 'null', because it is assigned again below
  setTimeout(() => name.toUpperCase());
  name = null;
}
```

Copy the narrowed value into a `const` to keep it.

**`in` checks have a gap:** `"title" in e` narrows, but says nothing about the *type* of `e.title`. For external data, check that as well or use a schema.

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`union type, discriminated union, type narrowing, type guard, in operator, state machine, exhaustive switch`

**Follow-ups:**

-   How is a discriminated union better than a type with many optional fields?
-   What is an assertion function (`asserts x is T`)?

## ts-basics-004 --- What do as const, satisfies, readonly and literal types give you?

**question_id:** `ts-basics-004`\
**topic_id:** `ts-basics`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What do `as const`, `satisfies`, `readonly` and literal types give you?

**Answer**

By default object literals widen (`"GET"` becomes `string`). `as const` freezes a literal into its narrowest readonly type, which lets you derive unions from runtime constants and avoid duplicating lists. `satisfies` checks that a value conforms to a type **without widening** it, keeping precise inference while still catching mistakes. `readonly` properties and `ReadonlyArray` prevent mutation at compile time only (there is no runtime effect, unlike `Object.freeze`).

**Real-world example** — one source of truth for roles and route config.

```ts
export const ROLES = ["admin", "adjuster", "viewer"] as const;
export type Role = (typeof ROLES)[number];            // "admin" | "adjuster" | "viewer"

type RouteConfig = { path: string; roles: readonly Role[] };
export const routes = {
  claims:  { path: "/claims",  roles: ["admin", "adjuster"] },
  reports: { path: "/reports", roles: ["admin"] },
} satisfies Record<string, RouteConfig>;

routes.claims.path;                // type is "/claims", not string
// routes.reports.roles = ["boss"];  // error: not a Role

const isRole = (v: string): v is Role => (ROLES as readonly string[]).includes(v);
```

**Going deeper**

**Annotation, `satisfies` and `as` on the same object:**

```ts
type Color = string | [number, number, number];

const annotated: Record<string, Color> = { primary: "#06f", danger: [255, 0, 0] };
// @ts-expect-error  the annotation forgot that this one is a string
annotated.primary.toUpperCase();

const checked = { primary: "#06f", danger: [255, 0, 0] } satisfies Record<string, Color>;
console.log(checked.primary.toUpperCase()); // #06F
// @ts-expect-error  and it still knows which keys exist
checked.warning;

const forced = { primary: 5 } as unknown as Record<string, Color>;       // compiles, and it is wrong
```

- An **annotation** checks the value and *replaces* its type.
- **`satisfies`** checks the value and *keeps* the inferred type.
- **`as`** does not check. It tells the compiler to believe you.

**`as const satisfies`** combines both: narrow literals and a check of the shape. It is a good default for configuration tables.

**`readonly` ends at the boundary.** A readonly object can be assigned to a mutable type without an error, so it is a hint and no protection:

```ts
const limits: { readonly max: number } = { max: 10 };
const writable: { max: number } = limits;            // allowed
writable.max = 99;
console.log(limits.max); // 99
```

Arrays are stricter: `readonly string[]` cannot be assigned to `string[]`. Declaring parameters as `readonly T[]` documents that a function does not change its input, and it accepts both kinds.

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`as const, satisfies, readonly, literal types, widening, derived types, typeof`

**Follow-ups:**

-   What is the difference between `satisfies` and a type annotation?
-   Does `readonly` protect against mutation at runtime?

## ts-basics-005 --- What is structural typing, and what are excess property checks and variance?

**question_id:** `ts-basics-005`\
**topic_id:** `ts-basics`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What is structural typing, and what are excess property checks and variance?

**Answer**

TypeScript is **structurally typed**: a value is assignable to a type if it has at least the required members, regardless of declared names. Fresh object literals get **excess property checks**, which catch typos, but the check does not apply when assigning a variable.

Function parameters are checked contravariantly under `strictFunctionTypes` (method-style declarations remain bivariant). Structural typing means two unrelated types (`UserId` and `OrderId` both `string`) are interchangeable unless you use branding.

**Real-world example** — a typo caught by excess property checks and a leak when it is bypassed.

```ts
interface CreateClaim { policyId: string; amount: number }

const ok: CreateClaim = { policyId: "P1", amount: 100 };
// const typo: CreateClaim = { policyId: "P1", amount: 100, ammount: 1 }; // error: excess property

const payload = { policyId: "P1", amount: 100, internalNote: "secret" };
send(payload);   // OK structurally: extra props are NOT removed at runtime
function send(c: CreateClaim) { return fetch("/api/claims", { method: "POST", body: JSON.stringify(c) }); }

// Contravariance: a handler that accepts a wider type can stand in for a narrower one
type Handler<T> = (value: T) => void;
const logAny: Handler<unknown> = (v) => console.log(v);
const logString: Handler<string> = logAny;   // OK
```

**Going deeper**

**The leak in the example, repaired.** Structural typing accepts the object with `internalNote`. Types do not exist at run time, so the extra field is sent. Copy the fields you want to send:

```ts
interface CreateClaim { policyId: string; amount: number }
const payload = { policyId: "P1", amount: 100, internalNote: "secret" };

const toRequest = ({ policyId, amount }: CreateClaim): CreateClaim => ({ policyId, amount });
console.log(JSON.stringify(toRequest(payload))); // {"policyId":"P1","amount":100}
```

**Variance with a concrete failure.** Parameters are contravariant: a function that needs *more* than it will be given is not safe.

```ts
type Animal = { name: string };
type Dog = Animal & { bark(): string };

type Handler<T> = { handle: (value: T) => void };      // property syntax: checked strictly
type Loose<T> = { handle(value: T): void };            // method syntax: bivariant

const dogOnly = { handle: (d: Dog) => { d.bark(); } };
// @ts-expect-error  an Animal has no bark()
const strict: Handler<Animal> = dogOnly;
const loose: Loose<Animal> = dogOnly;                  // compiles, fails at run time

let result = "ok";
try { loose.handle({ name: "Tom" }); } catch (e) { result = (e as Error).name; }
console.log(result); // TypeError
```

So write callbacks in your own interfaces as **properties** (`onSelect: (id: string) => void`), not as methods.

**Arrays are the famous hole.** `Dog[]` is assignable to `Animal[]`, and pushing a cat then breaks the dog list. C# has the same history with array covariance, but there the write fails at run time. In TypeScript nothing fails until somebody calls `bark()`.

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`structural typing, excess property check, variance, contravariance, strictFunctionTypes, assignability`

**Follow-ups:**

-   Why can structural typing leak extra fields to an API?
-   How would you make `UserId` and `OrderId` non-interchangeable?


## ts-basics-incident-01 --- A missing element passes a numeric check at compile time

**question_id:** `ts-basics-incident-01`\
**topic_id:** `ts-basics`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A missing element passes a numeric check at compile time. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
const first:number=items[0];
```

**Answer**

**What happens.** By default TypeScript assumes array index access always succeeds: `items[0]` on a `number[]` is typed `number`, even when the array is empty and the value is really `undefined`. The compiler accepts `const first: number = items[0]`, and `first.toFixed()` crashes at runtime for an empty list.

**Fix.** Enable `noUncheckedIndexedAccess` in `tsconfig.json`. Index access then returns `number | undefined`, so the compiler forces you to handle absence: `const first = items[0]; if (first === undefined) throw new Error('empty');` (or provide a default). The same applies to index signatures like `Record<string, T>`.

**Watch for.** The flag adds checks in loops where you know the index is valid, so use `for...of`, destructuring or `.at()` there. Turning it on in an existing codebase produces many errors, so fix module by module. The check: with the flag on, `const n: number = [][0]` fails to compile.

**Real-world example** — corrected fragment

```typescript
const first=items[0]; if(first===undefined) throw Error('empty');
```

**Regression check** — Pass an empty array and a zero element. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TSConfig — noUncheckedIndexedAccess](https://www.typescriptlang.org/tsconfig/#noUncheckedIndexedAccess)

**Keywords:** `TypeScript Type System Fundamentals, scenario, compile, time`

**Follow-ups:**

- What changes if the first item can legitimately be undefined?
- How would you migrate callers that rely on the old contract?

# TOPIC --- TypeScript Generics and Utility Types
**topic_id:** `ts-generics`
**priority:** `Core`

## ts-generics-001 --- How do generics and constraints work, and when are they overused?

**question_id:** `ts-generics-001`\
**topic_id:** `ts-generics`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How do generics and constraints work, and when are they overused?

**Answer**

Generics parameterise types so a function or class keeps the relationship between input and output types (`identity<T>(x: T): T`). Constraints (`T extends { id: string }`) let you use members of `T`, and `keyof` plus indexed access types express relations between keys and values.

Defaults (`<T = string>`) make type parameters optional. A generic is overused when it appears only once in a signature (it could be a plain type) or when explicit type arguments are needed everywhere because inference fails.

**Real-world example** — a typed repository helper and a type-safe property getter.

```ts
interface Entity { id: string }

class InMemoryRepo<T extends Entity> {
  private items = new Map<string, T>();
  add(item: T): T { this.items.set(item.id, item); return item; }
  get(id: string): T | undefined { return this.items.get(id); }
  find(predicate: (item: T) => boolean): T[] { return [...this.items.values()].filter(predicate); }
}

const claims = new InMemoryRepo<{ id: string; amount: number }>();
claims.add({ id: "c1", amount: 50 });

function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map(i => i[key]);
}
const amounts = pluck([{ id: "c1", amount: 50 }], "amount");   // number[]
// pluck(items, "amout")  -> compile error
```

**Going deeper**

**The test for a useful type parameter:** it must connect *two* places in the signature. If it occurs once, a plain type does the same job:

```ts
declare function log1<T>(value: T): void;            // T connects nothing
declare function log2(value: unknown): void;         // same behaviour, simpler

declare function parseAs<T>(json: string): T;        // worse: a cast that looks like type safety
const n: number = parseAs('"text"');                 // compiles
```

**A constraint does not replace the type.** Inside the function you know only the constraint, but the caller gets the precise type back:

```ts
const longest = <T extends { length: number }>(a: T, b: T): T => (a.length >= b.length ? a : b);

const s = longest("claim", "policy");                // "claim" | "policy", still strings
console.log(s.toUpperCase()); // POLICY
console.log(longest([1, 2], [3]).length); // 2
// @ts-expect-error  number has no length
longest(1, 2);
```

A common error follows from this: returning `{ length: 0 }` from such a function does not compile, because it fits the constraint but not every possible `T`.

**`const` type parameters** (TypeScript 5.0) infer literals without the caller writing `as const`:

```ts
const defineRoles = <const T extends readonly string[]>(roles: T) => roles;
const roles = defineRoles(["admin", "viewer"]);
type Role = (typeof roles)[number];                  // "admin" | "viewer"
// @ts-expect-error
const wrong: Role = "guest";
```

**`extends` has two meanings.** In `<T extends U>` it is a *requirement* on the caller. In `T extends U ? X : Y` it is a *question* about the type.

**Compared with C#:** TypeScript generics are erased. There is no `typeof(T)` and no `new T()`. Pass a value (a constructor, a schema or a key) when you need the type at run time.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`generics, constraints, keyof, indexed access, default type parameter, inference`

**Follow-ups:**

-   Why is `function f<T>(x: T): void` a code smell?
-   What is the difference between `T extends U` in a constraint and in a conditional type?

## ts-generics-002 --- Which built-in utility types do you use most (Partial, Pick, Omit, Record, Readonly) and why?

**question_id:** `ts-generics-002`\
**topic_id:** `ts-generics`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

Which built-in utility types do you use most (`Partial`, `Pick`, `Omit`, `Record`, `Readonly`) and why?

**Answer**

Utility types derive new types from existing ones so models stay in sync. `Partial<T>` makes all properties optional (patch payloads), `Required<T>` the opposite, `Readonly<T>` blocks assignment, `Pick`/`Omit` select or drop keys, `Record<K, V>` builds dictionaries and exhaustive maps.

Derive request/response types from one entity type rather than hand-copying fields, so that a new field is automatically reflected or flagged by the compiler.

**Real-world example** — create, patch and read models derived from a single entity.

```ts
interface Claim {
  id: string;
  policyId: string;
  amount: number;
  status: "Draft" | "Submitted" | "Approved" | "Rejected";
  createdAt: string;
  internalRiskScore: number;
}

type CreateClaimRequest = Omit<Claim, "id" | "createdAt" | "status" | "internalRiskScore">;
type UpdateClaimRequest = Partial<Pick<Claim, "amount" | "status">>;
type ClaimResponse      = Readonly<Omit<Claim, "internalRiskScore">>;

// exhaustive map: adding a new status forces you to add its label
const statusLabel: Record<Claim["status"], string> = {
  Draft: "Draft", Submitted: "In review", Approved: "Approved", Rejected: "Declined",
};

function patchClaim(id: string, changes: UpdateClaimRequest) {
  return fetch(`/api/claims/${id}`, { method: "PATCH", body: JSON.stringify(changes) });
}
```

**Going deeper**

**`Omit` accepts keys that do not exist,** so a renamed property silently ends up in a public type. A strict version fixes that:

```ts
interface Claim { id: string; amount: number; internalRiskScore: number }

type Leaky = Omit<Claim, "internalRisk">;              // typo: no error, the score is still included
type StrictOmit<T, K extends keyof T> = Omit<T, K>;
// @ts-expect-error  "internalRisk" is not a key of Claim
type Caught = StrictOmit<Claim, "internalRisk">;
type Public = StrictOmit<Claim, "internalRiskScore">;
const p: Public = { id: "c1", amount: 5 };
```

For public responses `Pick` is the safer choice, because a new sensitive field stays out until someone adds it.

**Making only some properties optional:**

```ts
type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
interface User { id: string; name: string; email: string }

const draft: PartialBy<User, "id"> = { name: "Ada", email: "a@example.com" };
// @ts-expect-error  email is still required
const bad: PartialBy<User, "id"> = { name: "Ada" };
```

**`Omit` breaks unions.** It merges all members into one object with only the common keys. Distribute it over the members:

```ts
type Shape = { kind: "circle"; r: number; id: string } | { kind: "rect"; w: number; id: string };
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

// @ts-expect-error  plain Omit lost "r"
const lost: Omit<Shape, "id"> = { kind: "circle", r: 1 };
const kept: DistributiveOmit<Shape, "id"> = { kind: "circle", r: 1 };
```

**`Partial` for updates** has a gap: `{ amount: undefined }` is allowed as well, and may clear the value in the database. `exactOptionalPropertyTypes` closes it.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`Partial, Pick, Omit, Record, Readonly, utility types, DTO, derived types`

**Follow-ups:**

-   Why does `Omit` not complain about keys that do not exist, and how do you fix that?
-   How do you make only some properties optional?

## ts-generics-003 --- How do ReturnType, Parameters, Awaited and NonNullable help you avoid duplicating types?

**question_id:** `ts-generics-003`\
**topic_id:** `ts-generics`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do `ReturnType`, `Parameters`, `Awaited` and `NonNullable` help you avoid duplicating types?

**Answer**

They infer types from values so there is a single source of truth. `ReturnType<typeof fn>` and `Parameters<typeof fn>` reflect a function signature, `Awaited<T>` unwraps promises (including nested), `NonNullable<T>` removes `null` and `undefined`, and `InstanceType`/`ConstructorParameters` do the same for classes.

They are particularly useful for wrappers, test helpers and derived store types, but should not be used to hide poorly designed public types.

**Real-world example** — typing a wrapper that adds logging and a derived store state type.

```ts
async function fetchClaim(id: string, includeNotes = false) {
  const res = await fetch(`/api/claims/${id}?notes=${includeNotes}`);
  return (await res.json()) as { id: string; amount: number };
}

type FetchClaimArgs = Parameters<typeof fetchClaim>;          // [id: string, includeNotes?: boolean]
type Claim = Awaited<ReturnType<typeof fetchClaim>>;          // { id: string; amount: number }

function withTiming<F extends (...args: any[]) => Promise<any>>(fn: F) {
  return async (...args: Parameters<F>): Promise<Awaited<ReturnType<F>>> => {
    const start = performance.now();
    try { return await fn(...args); }
    finally { console.debug(`${fn.name} took ${(performance.now() - start).toFixed(1)}ms`); }
  };
}
const timedFetchClaim = withTiming(fetchClaim);

type DefinedUser = NonNullable<ReturnType<typeof getCurrentUser>>;
declare function getCurrentUser(): { id: string } | null;
```

**Going deeper**

**`typeof` in a type position** turns a *value* into its type. That is the bridge that makes these helpers useful: `ReturnType<typeof fn>`, not `ReturnType<fn>`.

**Overloads:** `ReturnType` and `Parameters` see only the **last** overload. Order your overloads so that the most general one is last, or export named types:

```ts
declare function read(key: "count"): number;
declare function read(key: "name"): string;
type R = ReturnType<typeof read>;                    // string, not number | string

// @ts-expect-error  only the last overload is visible
const r: R = 5;
```

**You could write these helpers yourself,** which is a frequent follow-up question:

```ts
type MyReturn<F> = F extends (...args: never[]) => infer R ? R : never;
type MyAwaited<T> = T extends PromiseLike<infer U> ? MyAwaited<U> : T;

const load = async () => ({ id: "c1", tags: ["vip"] });
type Loaded = MyAwaited<MyReturn<typeof load>>;
const x: Loaded = { id: "c2", tags: [] };
type Tag = Loaded["tags"][number];                   // string: indexed access goes deeper
const t: Tag = "new";
```

**When not to derive.** `ReturnType<typeof createStore>` is fine inside one module. For a *public* contract, write the type out. Otherwise a refactoring inside the function silently changes the API for everyone, and the compiler reports it at the callers instead of at the cause.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`ReturnType, Parameters, Awaited, NonNullable, inference, wrapper function, higher-order function`

**Follow-ups:**

-   What does `typeof` do in a type position?
-   Why do overloaded functions confuse `ReturnType`?

## ts-generics-004 --- How do you write a generic, type-safe API client or event emitter?

**question_id:** `ts-generics-004`\
**topic_id:** `ts-generics`\
**difficulty:** `Senior`\
**question_type:** `Practical / Live coding`

**Question**

How do you write a generic, type-safe API client or event emitter?

**Answer**

Describe the contract once as a map type (endpoint or event name to payload) and let generics with `keyof` constraints connect the name to its payload and response. Callers get autocompletion for names and compile errors for wrong payloads, while the implementation stays small.

This is the pattern behind typed event buses, RPC clients and Redux action creators.

**Real-world example** — a typed event bus for UI modules and a typed endpoint map.

```ts
type Events = {
  "claim:submitted": { claimId: string; amount: number };
  "user:signedOut": undefined;
};

class TypedEmitter<E extends Record<string, unknown>> {
  private handlers: { [K in keyof E]?: Array<(payload: E[K]) => void> } = {};
  on<K extends keyof E>(event: K, handler: (payload: E[K]) => void): () => void {
    (this.handlers[event] ??= []).push(handler);
    return () => { this.handlers[event] = this.handlers[event]?.filter(h => h !== handler); };
  }
  emit<K extends keyof E>(event: K, ...payload: E[K] extends undefined ? [] : [E[K]]) {
    this.handlers[event]?.forEach(h => h(payload[0] as E[K]));
  }
}

const bus = new TypedEmitter<Events>();
const off = bus.on("claim:submitted", ({ claimId }) => console.log(claimId));
bus.emit("claim:submitted", { claimId: "c1", amount: 120 });
bus.emit("user:signedOut");
// bus.emit("claim:submitted", { claimId: 1 });   // compile error
```

**Going deeper**

**The same idea for HTTP.** One map describes every endpoint. Path, parameters, body and response are then connected:

```ts
interface Api {
  "GET /claims/:id": { params: { id: string }; body?: never; response: { id: string; amount: number } };
  "POST /claims": { params?: never; body: { amount: number }; response: { id: string } };
}

type Args<K extends keyof Api> =
  (Api[K] extends { params: infer P extends object } ? { params: P } : {}) &
  (Api[K] extends { body: infer B extends object } ? { body: B } : {});

type Transport = (method: string, url: string, body?: unknown) => Promise<unknown>;

const createClient = (send: Transport) =>
  async <K extends keyof Api>(endpoint: K, args: Args<K>): Promise<Api[K]["response"]> => {
    const { params = {}, body } = args as { params?: Record<string, string>; body?: unknown };
    const [method = "", path = ""] = endpoint.split(" ");
    const url = path.replace(/:(\w+)/g, (_, name: string) => encodeURIComponent(params[name] ?? ""));
    return (await send(method, url, body)) as Api[K]["response"];
  };

const call = createClient(async (method, url) => {
  console.log(`${method} ${url}`);
  return { id: "c 1", amount: 5 };
});
const claim = await call("GET /claims/:id", { params: { id: "c 1" } });
console.log(claim.amount);
// @ts-expect-error  amount must be a number
const invalid = () => call("POST /claims", { body: { amount: "5" } });
// Output: GET /claims/c%201 5
```

**What the types cannot promise.** The single cast (`as Api[K]["response"]`) is where you trust the server. Either validate there with a schema per endpoint, or generate the map from the OpenAPI document in CI, so that a change on the server becomes a compile error.

**Why return an unsubscribe function from `on`?** The caller does not have to keep the handler reference, inline arrow functions become possible, and it fits directly into a React effect cleanup: `useEffect(() => bus.on("x", handler), [])`.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`generics, keyof, mapped type, event emitter, typed API client, conditional tuple, autocomplete`

**Follow-ups:**

-   How would you type an API client generated from an OpenAPI document?
-   Why return an unsubscribe function from `on`?


## ts-generics-incident-01 --- A helper loses its input type

**question_id:** `ts-generics-incident-01`\
**topic_id:** `ts-generics`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A helper loses its input type. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
function first(xs:any[]):any{return xs[0]}
```

**Answer**

**What happens.** `any` switches off type checking for both input and output. `first(users)` returns `any`, so `first(users).nmae` compiles and is `undefined` at runtime, and `any` spreads into every variable it touches. The function also hides the fact that an empty array returns `undefined`.

**Fix.** Use a type parameter to connect input and output, and model absence: `function first<T>(xs: readonly T[]): T | undefined { return xs[0]; }`. `first(users)` is now `User | undefined`, so property typos are compile errors and callers must handle the empty case. `readonly T[]` accepts both mutable and readonly arrays.

**Watch for.** Use `unknown` rather than `any` when a type truly isn't known, since it forces checks before use. Lint with `@typescript-eslint/no-explicit-any`. The check: `first([] as number[])` has type `number | undefined`, and `// @ts-expect-error` on `first(users).nmae`.

**Real-world example** — corrected fragment

```typescript
function first<T>(xs:readonly T[]):T|undefined{return xs[0]}
```

**Regression check** — Infer number or undefined from a number list. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — generics](https://www.typescriptlang.org/docs/handbook/2/generics.html)

**Keywords:** `TypeScript Generics and Utility Types, scenario, input, type`

**Follow-ups:**

- What changes if the input is a nonempty tuple?
- How would you migrate callers that rely on the old contract?

# TOPIC --- TypeScript Advanced Types
**topic_id:** `ts-advanced`
**priority:** `Strong`

## ts-advanced-001 --- What are conditional types and infer, and where are they useful?

**question_id:** `ts-advanced-001`\
**topic_id:** `ts-advanced`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are conditional types and `infer`, and where are they useful?

**Answer**

A conditional type `T extends U ? X : Y` selects a type based on a relationship. With `infer` you can capture a part of a matched type (a promise's value, a function's return type, an array's element).

Conditional types are **distributive** over naked union type parameters (use `[T] extends [U]` to disable). They underpin `ReturnType`, `Awaited` and `Exclude`. Use them in library-style helpers, not in everyday application code where they hurt readability and compile time.

**Real-world example** — unwrapping API envelopes and extracting a union member.

```ts
type ApiEnvelope<T> = { data: T; traceId: string };
type Unwrap<T> = T extends ApiEnvelope<infer D> ? D : T;

type A = Unwrap<ApiEnvelope<{ id: string }>>;   // { id: string }
type B = Unwrap<number>;                         // number

type ElementOf<T> = T extends readonly (infer U)[] ? U : never;
type Item = ElementOf<Claim[]>;                  // Claim

type Event =
  | { type: "created"; id: string }
  | { type: "deleted"; id: string; reason: string };
type OfType<T extends Event["type"]> = Extract<Event, { type: T }>;
type Deleted = OfType<"deleted">;                // { type: "deleted"; id: string; reason: string }

type NonFunctionKeys<T> = { [K in keyof T]: T[K] extends Function ? never : K }[keyof T];
interface Claim { id: string; amount: number }
```

**Going deeper**

**Distribution, made visible.** When the checked type is a bare type parameter, the condition is applied to each union member separately:

```ts
type ToArray<T> = T extends unknown ? T[] : never;
type ToArrayAll<T> = [T] extends [unknown] ? T[] : never;

const each: ToArray<string | number> = ["a", "b"];           // string[] | number[]
// @ts-expect-error  a mixed array is neither string[] nor number[]
const mixed: ToArray<string | number> = ["a", 1];
const together: ToArrayAll<string | number> = ["a", 1];      // (string | number)[]
```

**`never` is the empty union,** so a distributive type returns `never` for it without looking at the condition. This is why testing for `never` needs the brackets:

```ts
type IsNeverWrong<T> = T extends never ? true : false;
type IsNever<T> = [T] extends [never] ? true : false;
const a: IsNever<never> = true;
// @ts-expect-error  IsNeverWrong<never> is never, not true
const b: IsNeverWrong<never> = true;
```

**`infer` with a constraint** (TypeScript 4.7) saves a second condition:

```ts
type FirstString<T> = T extends [infer S extends string, ...unknown[]] ? S : never;
const first: FirstString<["draft", 1, true]> = "draft";
```

**When to stop.** Type-level programming pays off in libraries with many callers. In application code, ask whether a colleague can read the error message it produces. If not, a few explicitly written types are the better design.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`conditional types, infer, distributive, Extract, Exclude, utility type, type-level programming`

**Follow-ups:**

-   What does "distributive conditional type" mean and how do you prevent it?
-   When would you avoid type-level programming?

## ts-advanced-002 --- What are mapped types, key remapping and template literal types?

**question_id:** `ts-advanced-002`\
**topic_id:** `ts-advanced`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What are mapped types, key remapping and template literal types?

**Answer**

A mapped type iterates over keys (`{ [K in keyof T]: ... }`) and can add or remove modifiers (`readonly`, `?`, with `-` to remove). Key remapping with `as` renames or filters keys. Template literal types compose string literal types (`` `on${Capitalize<K>}` ``) and can model route params, CSS tokens and event names.

These features let you generate APIs like getters or handler maps from a single model.

**Real-world example** — auto-generating form-field change handlers and typed route params.

```ts
type Getters<T> = { [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K] };

interface Claim { id: string; amount: number }
type ClaimGetters = Getters<Claim>;   // { getId: () => string; getAmount: () => number }

type Mutable<T> = { -readonly [K in keyof T]-?: T[K] };
type OnlyStrings<T> = { [K in keyof T as T[K] extends string ? K : never]: T[K] };

type RouteParams<S extends string> =
  S extends `${string}:${infer P}/${infer Rest}` ? P | RouteParams<`/${Rest}`> :
  S extends `${string}:${infer P}` ? P : never;

type P = RouteParams<"/policies/:policyId/claims/:claimId">;   // "policyId" | "claimId"
function buildUrl<S extends string>(route: S, params: Record<RouteParams<S>, string>) {
  return route.replace(/:(\w+)/g, (_, k) => encodeURIComponent((params as Record<string, string>)[k]));
}
buildUrl("/policies/:policyId/claims/:claimId", { policyId: "p1", claimId: "c9" });
```

**Going deeper**

**Homomorphic mapped types keep modifiers.** Mapping over `keyof T` copies `readonly` and `?` from the source. Mapping over a separate union of keys does not:

```ts
interface Claim { readonly id: string; note?: string }

type Keep<T> = { [K in keyof T]: T[K] };
type Drop = { [K in "id" | "note"]: Claim[K] };

const keep: Keep<Claim> = { id: "1" };                 // note is still optional
// @ts-expect-error  Drop requires "note"
const drop: Drop = { id: "1" };

type Editable<T> = { -readonly [K in keyof T]-?: Exclude<T[K], undefined> };
const e: Editable<Claim> = { id: "1", note: "x" };
e.id = "2";                                            // no longer readonly
```

**A practical use:** a form model derived from a DTO, where every field gets a value, an error and a changed flag:

```ts
type Form<T> = { [K in keyof T]-?: { value: T[K]; error?: string; dirty: boolean } };
type Handlers<T> = { [K in keyof T & string as `on${Capitalize<K>}Change`]: (value: T[K]) => void };

interface Dto { amount: number; title: string }
const form: Form<Dto> = {
  amount: { value: 5, dirty: false },
  title: { value: "Roof", dirty: true, error: "Too short" },
};
const handlers: Handlers<Dto> = { onAmountChange: (v) => v.toFixed(2), onTitleChange: (v) => v.trim() };
```

Add a field to `Dto`, and the compiler lists every place that must handle it.

**The cost.** Template literal types multiply: three unions with 50 members each produce 125,000 strings, and the compiler stops with "union type too complex". Recursive types slow the editor. Measure with `tsc --extendedDiagnostics`.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`mapped types, key remapping, template literal types, Capitalize, modifiers, route params`

**Follow-ups:**

-   How do you remove `readonly` or optionality in a mapped type?
-   What is the cost of heavy type-level computation?

## ts-advanced-003 --- What are branded (nominal) types and how do they prevent bugs?

**question_id:** `ts-advanced-003`\
**topic_id:** `ts-advanced`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

What are branded (nominal) types and how do they prevent bugs?

**Answer**

Because TypeScript is structural, `UserId` and `OrderId` (both `string`) are interchangeable, so a function can silently receive the wrong id. A **brand** adds a phantom property (`string & { readonly __brand: "UserId" }`) that exists only in the type system.

Values are created through a validating constructor, so the brand also records "this has been validated". The cost is zero at runtime, and it prevents argument-order bugs, mixing currencies or passing unvalidated input.

**Real-world example** — preventing a swap of policy and claim ids and enforcing validated email addresses.

```ts
type Brand<T, B extends string> = T & { readonly __brand: B };

type PolicyId = Brand<string, "PolicyId">;
type ClaimId  = Brand<string, "ClaimId">;
type Email    = Brand<string, "Email">;

const PolicyId = (v: string) => v as PolicyId;
const ClaimId  = (v: string) => v as ClaimId;
function parseEmail(v: string): Email {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) throw new Error("Invalid email");
  return v as Email;
}

function getClaim(policyId: PolicyId, claimId: ClaimId) { /* ... */ }
const p = PolicyId("P-1"), c = ClaimId("C-9");
getClaim(p, c);
// getClaim(c, p);              // compile error: arguments swapped
// sendMail("typo")            // compile error: needs an Email
function sendMail(to: Email) { /* ... */ }
```

**Going deeper**

**A `unique symbol` is a stronger brand.** With `__brand` as a string key, autocompletion shows a property that does not exist at run time. A symbol that is not exported stays invisible and cannot be written by hand in another module:

```ts
declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

type Euro = Brand<number, "Euro">;
type Dollar = Brand<number, "Dollar">;
const eur = (n: number) => n as Euro;
const usd = (n: number) => n as Dollar;

const add = <C extends Euro | Dollar>(a: C, b: C) => (a + b) as C;
console.log(add(eur(5), eur(7))); // 12
// @ts-expect-error  a sum of two currencies
add<Euro>(eur(5), usd(7));
```

**Arithmetic removes the brand.** `eur(5) * 2` is a plain `number`. That is correct, because the compiler cannot know whether the result is still valid. Put such operations into functions, as with `add`.

**Can it be forged?** Yes, with `as Euro` anywhere. A brand prevents *mistakes*, not intent. Keep the cast in one factory and forbid it elsewhere in code review or with a lint rule.

**With a schema library** the brand is a by-product of validation: `z.string().email().brand<"Email">()`. Then an `Email` can only come from a successful parse.

**At the API boundary** the brand disappears in JSON. Restore it where the response is parsed, not in the components.

**Compared with C#:** the equivalent is `readonly record struct ClaimId(Guid Value)`. That is a real type, visible to reflection and serializers. The TypeScript brand costs nothing at run time but also offers nothing there.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`branded types, nominal typing, phantom type, validation, type safety, opaque types`

**Follow-ups:**

-   Can a brand be forged, and does that matter?
-   How would you combine brands with a runtime schema library?

## ts-advanced-004 --- How do you narrow safely with type predicates, assertion functions and exhaustive checks?

**question_id:** `ts-advanced-004`\
**topic_id:** `ts-advanced`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you narrow safely with type predicates, assertion functions and exhaustive checks?

**Answer**

A type predicate (`x is T`) tells the compiler that a boolean function narrows its argument; the compiler trusts it, so the body must be correct. An assertion function (`asserts x is T`) throws if the check fails and narrows afterwards.

Combine both with exhaustive `never` checks so that adding a union member causes compile errors where it is not handled. For external data prefer a schema validator (Zod, Valibot) rather than hand-written guards, which can drift from reality.

**Real-world example** — filtering nulls from arrays and asserting a configuration at start-up.

```ts
const maybeNames: Array<string | null | undefined> = ["a", null, "b"];
const names = maybeNames.filter((n): n is string => n != null);   // string[]

function assertDefined<T>(value: T | null | undefined, name: string): asserts value is T {
  if (value == null) throw new Error(`${name} is required`);
}

const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
assertDefined(apiUrl, "VITE_API_URL");
fetch(apiUrl);                       // narrowed to string

type Shape = { kind: "circle"; r: number } | { kind: "rect"; w: number; h: number };
function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "rect": return s.w * s.h;
    default: return assertNever(s);
  }
}
function assertNever(x: never): never { throw new Error(`Unhandled: ${JSON.stringify(x)}`); }
```

**Going deeper**

**A wrong predicate is a hidden cast.** The compiler does not check the body against the claim:

```ts
type Admin = { role: "admin"; permissions: string[] };

const isAdminWrong = (u: { role: string }): u is Admin => u.role.startsWith("a");
const auditor = { role: "auditor" };

let outcome = "ok";
try { if (isAdminWrong(auditor)) auditor.permissions.length; } catch (e) { outcome = (e as Error).name; }
console.log(outcome); // TypeError
```

**The `else` branch counts as well.** `x is T` also says "if false, then *not* T". A predicate that returns `false` for some valid values narrows wrongly in the other branch.

**Inferred predicates** (TypeScript 5.5). The compiler can derive them for simple functions, so `filter` often needs no annotation:

```ts
const mixed = ["a", null, "b"];
const names: string[] = mixed.filter((n) => n !== null);     // since 5.5

// @ts-expect-error  truthiness is not enough: "" is falsy but is still a string
const truthy: string[] = mixed.filter((n) => !!n);
```

**Assertion functions need an explicit type.** `const assertX = (v): asserts v is X => ...` fails where it is called ("Assertions require every name in the call target to be declared with an explicit type annotation"). Use a `function` declaration.

**Exhaustiveness without a helper:** put `satisfies never` into the default branch.

```ts
type Status = "open" | "closed";
function label(s: Status): string {
  switch (s) {
    case "open": return "Open";
    case "closed": return "Closed";
    default: throw new Error(`Unknown status ${s satisfies never}`);
  }
}
console.log(label("open")); // Open
```

Keep the `throw`. The server can send a new status before the client is updated.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`type predicate, assertion function, never, exhaustive check, filter narrowing, runtime validation`

**Follow-ups:**

-   Why is a wrong type predicate dangerous?
-   How does TypeScript 5.5 infer type predicates from `filter` callbacks?


## ts-advanced-incident-01 --- A union check admits an invalid state

**question_id:** `ts-advanced-incident-01`\
**topic_id:** `ts-advanced`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A union check admits an invalid state. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
type Job={done:boolean;result?:string};
```

**Answer**

**What happens.** `{ done: boolean; result?: string }` allows four combinations, including `{ done: true }` with no result and `{ done: false, result: 'x' }`. The type permits states that make no sense, so every consumer must check both fields, and some forget, displaying "undefined" as a result.

**Fix.** Encode the rule in the type with a discriminated union: `type Job = { done: false } | { done: true; result: string }`. Invalid states can't be constructed, and after `if (job.done)` TypeScript narrows to the second member, so `job.result` is known to be a `string`.

**Watch for.** Add more members as states grow, such as `{ status: 'failed'; error: string }`, and use a string `status` discriminator rather than a boolean once there are more than two states. Pair with exhaustive `switch` checks. The check: `// @ts-expect-error` on `const j: Job = { done: true }`.

**Real-world example** — corrected fragment

```typescript
type Job={done:false}|{done:true;result:string};
```

**Regression check** — Reject a completed job with no result. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — discriminated unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)

**Keywords:** `TypeScript Advanced Types, scenario, invalid, state`

**Follow-ups:**

- What changes if failed jobs need an error reason?
- How would you migrate callers that rely on the old contract?

# TOPIC --- TypeScript in Real Projects
**topic_id:** `ts-practice`
**priority:** `Core`

## ts-practice-001 --- Which tsconfig strictness options matter, and how do you migrate a JavaScript codebase to TypeScript?

**question_id:** `ts-practice-001`\
**topic_id:** `ts-practice`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

Which `tsconfig` strictness options matter, and how do you migrate a JavaScript codebase to TypeScript?

**Answer**

Turn on `"strict": true`; the most valuable members are `strictNullChecks`, `noImplicitAny` and `strictFunctionTypes`. Add `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride` and `useUnknownInCatchVariables` for extra safety.

For a migration: enable `allowJs` and `checkJs` gradually, rename files to `.ts` leaf-first, start with relaxed settings and ratchet up per directory (project references or per-folder tsconfig), generate types for API contracts, and block `any` regressions with ESLint.

Do not do a big-bang rewrite.

**Real-world example** — a strict base config and incremental adoption.

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "exactOptionalPropertyTypes": true,
    "noFallthroughCasesInSwitch": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "paths": { "@app/*": ["./src/*"] }
  },
  "include": ["src"]
}
```

```ts
// Incremental: opt a legacy file out temporarily, with a tracked reason
// @ts-expect-error TODO(CLAIMS-412): remove once ApiResponse type is generated
const legacy = window.__legacyConfig.endpoint;

// noUncheckedIndexedAccess forces handling of missing items
const first = claims[0];          // Claim | undefined
console.log(first?.id);
```

**Going deeper**

**What each important option catches:**

| Option | In `strict`? | Finds |
|---|---|---|
| `strictNullChecks` | Yes | "Cannot read properties of undefined", the most common production error |
| `noImplicitAny` | Yes | Parameters without a type |
| `useUnknownInCatchVariables` | Yes | `e.message` on something that is not an `Error` |
| `noUncheckedIndexedAccess` | **No** | `list[0].id` on an empty list |
| `exactOptionalPropertyTypes` | **No** | `undefined` written into an optional field |
| `noImplicitOverride` | **No** | A renamed base method that nothing overrides any more |

**`@ts-expect-error` or `@ts-ignore`?** `expect-error` reports an error as soon as the line below it is *correct*, so old suppressions remove themselves. `ignore` stays forever and also hides new errors in that line.

**A migration plan that works in a running project:**

1. Add TypeScript with `allowJs: true` and `strict: false`. The build must stay green. Merge.
2. Generate types for the API and convert the shared models. They give the largest benefit.
3. Convert file by file, starting with modules that import nothing. Turn on `strict` for new files from the first day, for example with a second `tsconfig` that lists them.
4. Count the remaining errors in CI and let the number only go down:

```bash
errors=$(npx tsc --noEmit -p tsconfig.strict.json | grep -c 'error TS')
limit=$(cat .ts-error-budget)
[ "$errors" -le "$limit" ] || { echo "$errors type errors, allowed: $limit"; exit 1; }
```

**Do not change behaviour during the conversion.** If the compiler finds a real bug, fix it in a separate commit. Otherwise nobody can review the rename.

**Speed.** `skipLibCheck` and `incremental` help most. Bundlers such as Vite only *remove* types, so run `tsc --noEmit` as its own CI step, or type errors never fail the build.

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`tsconfig, strict mode, noUncheckedIndexedAccess, migration, allowJs, ts-expect-error, ESLint`

**Follow-ups:**

-   Why prefer `@ts-expect-error` over `@ts-ignore`?
-   How do you measure migration progress?

## ts-practice-002 --- How do you type untrusted runtime data, such as API responses, safely?

**question_id:** `ts-practice-002`\
**topic_id:** `ts-practice`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

How do you type untrusted runtime data, such as API responses, safely?

**Answer**

Types are erased at runtime, so `await res.json() as Claim` is a promise, not a check. Validate at the boundary with a schema library (Zod, Valibot, io-ts) and **derive** the static type from the schema (`z.infer`), so there is one definition.

Fail loudly with a good error, log the validation issue, and decide whether to reject or coerce. Alternatively generate clients from the backend's OpenAPI document so contract changes surface at compile time.

**Real-world example** — validating a response from an ASP.NET Core endpoint with Zod.

```ts
import { z } from "zod";

const ClaimSchema = z.object({
  id: z.string().uuid(),
  amount: z.number().nonnegative(),
  status: z.enum(["Draft", "Submitted", "Approved", "Rejected"]),
  submittedAt: z.coerce.date().nullable(),
});
export type Claim = z.infer<typeof ClaimSchema>;            // type derived from schema

export async function getClaim(id: string): Promise<Claim> {
  const res = await fetch(`/api/claims/${id}`, { credentials: "include" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const parsed = ClaimSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error("Contract violation", parsed.error.flatten());
    throw new Error("Unexpected response from /claims");
  }
  return parsed.data;
}
```

**Going deeper**

**What happens without validation:** the error appears far away from its cause.

```ts
type Claim = { id: string; submittedAt: Date };
const response = '{"id":"c1","submittedAt":"2026-01-05T10:00:00Z"}';

const claim = JSON.parse(response) as Claim;         // a lie: submittedAt is a string
let result = "ok";
try { claim.submittedAt.getTime(); } catch (e) { result = (e as Error).name; }
console.log(result); // TypeError
```

**The idea behind Zod in a few lines,** useful when an interviewer asks how it works. A schema is a function from `unknown` to `T`, and the static type is derived from it:

```ts
type Parser<T> = (value: unknown, path: string) => T;
type Infer<P> = P extends Parser<infer T> ? T : never;

const string: Parser<string> = (v, path) => {
  if (typeof v !== "string") throw new Error(`${path}: expected string, got ${typeof v}`);
  return v;
};
const date: Parser<Date> = (v, path) => {
  const d = new Date(string(v, path));
  if (Number.isNaN(d.getTime())) throw new Error(`${path}: invalid date`);
  return d;
};
const object = <S extends Record<string, Parser<unknown>>>(shape: S): Parser<{ [K in keyof S]: Infer<S[K]> }> =>
  (v, path) => {
    if (typeof v !== "object" || v === null) throw new Error(`${path}: expected object`);
    const out: Record<string, unknown> = {};
    for (const key in shape) out[key] = shape[key]!((v as Record<string, unknown>)[key], `${path}.${key}`);
    return out as { [K in keyof S]: Infer<S[K]> };       // unknown extra keys are dropped
  };

const ClaimSchema = object({ id: string, submittedAt: date });
type Claim = Infer<typeof ClaimSchema>;                  // { id: string; submittedAt: Date }

const parsed: Claim = ClaimSchema(JSON.parse('{"id":"c1","submittedAt":"2026-01-05T10:00:00Z"}'), "claim");
console.log(parsed.submittedAt.getUTCFullYear()); // 2026
try { ClaimSchema({ id: 5 }, "claim"); } catch (e) { console.log((e as Error).message); } // claim.id: expected string, got number
```

**Schema or generated types?** Generate from OpenAPI when you own both sides and deploy them together: no run-time cost, and changes appear at compile time. Validate at run time when the data comes from outside (third parties, `localStorage`, `postMessage`, URL parameters, AI output) or when old clients meet new servers.

**Be tolerant where it is safe.** A strict enum turns a new status from the server into a broken page. Map unknown values to `"Unknown"` and log them.

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`runtime validation, Zod, schema, z.infer, type assertion, API contract, OpenAPI`

**Follow-ups:**

-   Why is `as Claim` after `res.json()` unsafe?
-   When would you generate types from OpenAPI instead of writing schemas?

## ts-practice-003 --- Enums versus union types versus const objects: which should you choose?

**question_id:** `ts-practice-003`\
**topic_id:** `ts-practice`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

Enums versus union types versus `as const` objects: which should you choose?

**Answer**

Regular `enum`s emit runtime code, numeric enums accept any number (before TS 5) and `const enum` conflicts with `isolatedModules`. String literal unions have no runtime footprint, work naturally with JSON and are easy to narrow.

When you need both a runtime list and a type, use an `as const` object or array and derive the union. Use a real `enum` mostly for interop with existing code. Reverse mapping exists only in numeric enums.

**Real-world example** — statuses shared by the UI dropdown and the API contract.

```ts
export const ClaimStatus = {
  Draft: "Draft",
  Submitted: "Submitted",
  Approved: "Approved",
} as const;
export type ClaimStatus = (typeof ClaimStatus)[keyof typeof ClaimStatus];   // "Draft" | "Submitted" | "Approved"

export const claimStatusOptions = Object.values(ClaimStatus);               // runtime list for a <select>

function canEdit(status: ClaimStatus) { return status === ClaimStatus.Draft; }

// Traditional enum for comparison: emits an object at runtime
enum Priority { Low, Medium, High }
console.log(Priority[0]);          // "Low" (numeric enums have a reverse mapping)
```

**Going deeper**

**Numeric enums and safety.** Before TypeScript 5.0, any number could be assigned to a numeric enum. Since 5.0, a *literal* outside the enum is an error, but a value of type `number` is still accepted:

```ts
enum Priority { Low, Medium, High }
// @ts-expect-error  since TypeScript 5.0
const p1: Priority = 7;
const fromApi: number = 7;
const p2: Priority = fromApi;                 // still compiles

enum Level { Low = "low" }
// @ts-expect-error  string enums are nominal, even for the same text
const l: Level = "low";
```

The last case is the practical problem with string enums: JSON from the server contains `"low"`, so every value needs a cast or a mapping. A union accepts it directly.

**`Object.keys` on a numeric enum** returns names *and* numbers (`["0", "1", "2", "Low", "Medium", "High"]`), because of the reverse mapping. That fills select boxes with wrong entries.

**Iterating over a union** needs a run-time list. Start with the list and derive the type:

```ts
const STATUSES = ["Draft", "Submitted", "Approved"] as const;
type Status = (typeof STATUSES)[number];
const isStatus = (v: string): v is Status => (STATUSES as readonly string[]).includes(v);

const labels: Record<Status, string> = { Draft: "Draft", Submitted: "In review", Approved: "Approved" };
console.log(STATUSES.map((s) => labels[s]).join(", ")); // Draft, In review, Approved
console.log(isStatus("Deleted")); // false
```

**Why `const enum` causes trouble.** Its values are inlined at compile time. Tools that process one file at a time (Babel, esbuild, SWC) cannot see the value in another file. In a published library, callers keep the *old* number after an update.

**The direction of the ecosystem:** Node.js runs TypeScript by removing the types. Enums generate code and are therefore not supported in that mode. The compiler option `erasableSyntaxOnly` forbids them. That is a current argument for unions in new code.

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`enum, union type, const enum, as const, isolatedModules, string literal, tree shaking`

**Follow-ups:**

-   Why does `const enum` cause trouble with Babel or esbuild?
-   How do you iterate over every value of a union type?

## ts-practice-004 --- How do you write and consume declaration files, module augmentation and ambient types?

**question_id:** `ts-practice-004`\
**topic_id:** `ts-practice`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you write and consume declaration files (`.d.ts`), module augmentation and ambient types?

**Answer**

`.d.ts` files describe types for JavaScript code that has no types of its own. Install `@types/*` packages for popular libraries, write local declarations for untyped modules (`declare module "x"`), and **augment** existing modules or globals to add fields (for example `window.dataLayer` or a custom property on a library's interface).

Keep `skipLibCheck` on for speed, but do not use `declare module "*"` as a blanket `any`. Make sure ambient files are included by `tsconfig` and that augmentation files contain a top-level `import` or `export` so they are modules.

**Real-world example** — typing a vendor script and extending Vite's environment variables.

```ts
// src/types/vendor.d.ts
declare module "legacy-pdf-viewer" {
  export interface ViewerOptions { url: string; page?: number }
  export function open(el: HTMLElement, opts: ViewerOptions): { destroy(): void };
}

// src/types/globals.d.ts
export {};
declare global {
  interface Window {
    dataLayer: Array<Record<string, unknown>>;
    __APP_VERSION__: string;
  }
}

// src/vite-env.d.ts
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_SENTRY_DSN?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv }

window.dataLayer.push({ event: "claim_submitted" });
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`declaration file, d.ts, module augmentation, ambient declaration, declare global, DefinitelyTyped, import.meta.env`

**Follow-ups:**

-   Why does an augmentation file need an `export {}`?
-   How do you publish a library with correct type declarations?

## ts-practice-incident-01 --- A valid JSON parse crashes the UI

**question_id:** `ts-practice-incident-01`\
**topic_id:** `ts-practice`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A valid JSON parse crashes the UI. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
const user=JSON.parse(raw) as User;
```

**Answer**

**What happens.** `JSON.parse(raw) as User` tells the compiler "trust me, this is a User", but nothing checks it at runtime. If the server sends `{ "name": null }` or the field is renamed, the UI receives an object that *claims* to be a `User` and crashes later, far from the cause (for example `user.name.toUpperCase()` in a render).

**Fix.** Treat external data as `unknown` and validate it at the boundary: `const value: unknown = JSON.parse(raw); const user = UserSchema.parse(value);` with a schema library (zod, valibot, io-ts) or a hand-written type guard. The schema throws (or returns an error) with a precise message, and the TypeScript type can be derived from the schema so the two can't drift (`type User = z.infer<typeof UserSchema>`).

**Watch for.** Decide how to handle invalid data: show an error state, log it with the schema error, and don't crash the whole page. Validate everything that crosses a trust boundary, including `localStorage` and `postMessage`. The check: parse a payload with `name: null` and assert a validation error, not a later crash.

**Real-world example** — corrected fragment

```typescript
const value:unknown=JSON.parse(raw); const user=UserSchema.parse(value);
```

**Regression check** — Submit an object missing its required name. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — narrowing and type predicates](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates)
- [Zod documentation](https://zod.dev/)

**Keywords:** `TypeScript in Real Projects, scenario, parse, crashes`

**Follow-ups:**

- What changes if the schema permits additional keys?
- How would you migrate callers that rely on the old contract?
