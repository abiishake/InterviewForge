# TOPIC --- TypeScript Type Manipulation Deep Dive
**topic_id:** `ts-manipulation`
**priority:** `Strong`

<!-- Source: TypeScript documentation: Creating Types from Types (keyof, typeof, indexed access, conditional, mapped, template literal), utility types, release notes 4.5-5.5 (Awaited, instantiation expressions, variance annotations, satisfies, const type parameters, NoInfer, inferred type predicates). Complements ts-generics and ts-advanced topics. -->

## ts-manipulation-001 --- How do keyof, typeof and indexed access types combine to derive types from values?

**question_id:** `ts-manipulation-001`\
**topic_id:** `ts-manipulation`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do `keyof`, `typeof` and indexed access types combine to derive types from existing values and types?

**Answer**

`keyof T` produces a union of the **property names** of `T`. The type-level `typeof value` captures the **type of a value** (an object constant, a function, a class), which lets the value be the single source of truth. **Indexed access** `T[K]` looks up a property type, works with unions (`T["a" | "b"]`), and with `number` to get the **element type** of an array or tuple (`Arr[number]`).

Combined with `as const`, you can derive a union of allowed values from a runtime array or object, avoiding duplicated lists and enums. A generic `getProp<T, K extends keyof T>(obj: T, key: K): T[K]` makes property access type-safe, and `ReturnType<typeof fn>` derives from implementations.

Keep derived types close to their source, and avoid deriving public API types from internal implementation details that may change.

**Real-world example** — statuses defined once, used for runtime checks and types.

```ts
export const CLAIM_STATUSES = ["Draft", "Submitted", "Approved", "Rejected"] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];             // "Draft" | "Submitted" | "Approved" | "Rejected"

export const isClaimStatus = (v: string): v is ClaimStatus => (CLAIM_STATUSES as readonly string[]).includes(v);

const defaults = { pageSize: 25, sort: "createdAt", desc: true };
type Defaults = typeof defaults;                                        // { pageSize: number; sort: string; desc: boolean }
type DefaultKey = keyof Defaults;                                       // "pageSize" | "sort" | "desc"

function getProp<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }
const size = getProp(defaults, "pageSize");                             // number

type Row = Claim["owner"]["email"];                                     // nested indexed access
type RowUnion = Claim["id" | "status"];                                 // string | ClaimStatus
```

**Example walkthrough.** For a type with only id and name, the legal keys form a two-member union. A string received from a request still needs a runtime check.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`keyof, typeof type operator, indexed access types, as const, derive types, single source of truth, ReturnType`

**Follow-ups:**

-   Why does `(typeof arr)[number]` give the element union?
-   What is the difference between the `typeof` operator in expressions and in types?

## ts-manipulation-002 --- How do distributive conditional types behave, and how do you turn distribution off?

**question_id:** `ts-manipulation-002`\
**topic_id:** `ts-manipulation`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do distributive conditional types behave, and how do you turn distribution off?

**Answer**

When a conditional type checks a **naked type parameter** (`T extends U ? X : Y` where `T` is a bare type parameter) and `T` is instantiated with a **union**, the condition is applied to each member separately and the results are unioned (`ToArray<string | number>` is `string[] | number[]`). `never` is the empty union, so a distributive conditional over `never` produces `never`, which surprises people (`IsNever<never>` is `never` unless written non-distributively).

To **disable distribution**, wrap both sides in a tuple (`[T] extends [U]`), which also makes `never` testable. Distribution is the reason `Exclude<T, U>` (`T extends U ? never : T`) and `Extract` work as union filters. `infer` introduces type variables inside the `extends` clause (and since 4.7 can have `extends` constraints), and recursive conditional types with **tail-recursive** shapes are optimized since 4.5 so they can handle deep recursion.

Use conditional types to compute return types from inputs and to extract parts of generics, but keep them readable and tested with type-level assertions.

**Real-world example** — distributive versus non-distributive checks.

```ts
type ToArray<T> = T extends unknown ? T[] : never;
type A = ToArray<string | number>;                 // string[] | number[]       (distributes)

type ToArrayNonDist<T> = [T] extends [unknown] ? T[] : never;
type B = ToArrayNonDist<string | number>;          // (string | number)[]       (no distribution)

type IsNever<T> = [T] extends [never] ? true : false;
type C = IsNever<never>;                           // true  (without the tuple wrapper this would be never)

type NonNullableProps<T> = { [K in keyof T]-?: Exclude<T[K], null | undefined> };
type Unwrap<T> = T extends Promise<infer U> ? Unwrap<U> : T;     // recursive; Awaited<T> is the built-in version
```

**Example walkthrough.** For a type with only id and name, the legal keys form a two-member union. A string received from a request still needs a runtime check.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`conditional types, distributive conditional, naked type parameter, never, infer, Exclude, Extract, tuple wrapping, recursion`

**Follow-ups:**

-   Why does `IsNever<never>` return `never` when written naively?
-   How does `Exclude` use distribution?

## ts-manipulation-003 --- How do you build recursive types such as DeepReadonly or typed object paths, and what are the limits?

**question_id:** `ts-manipulation-003`\
**topic_id:** `ts-manipulation`\
**difficulty:** `Expert`\
**question_type:** `Practical`

**Question**

How do you build recursive types such as `DeepReadonly` or typed object paths, and what are the compiler limits?

**Answer**

Recursive mapped and conditional types let you traverse nested structures at the type level. `DeepReadonly<T>` maps over keys and recurses into objects, treating functions and primitives as leaves; **path types** combine template literal types with recursion to produce unions such as `"owner.email" | "owner.name"` so APIs like `get(obj, "owner.email")` are type-checked and return the right value type.

Limits: the compiler enforces **instantiation depth and count limits** (errors such as "Type instantiation is excessively deep and possibly infinite"), recursion over large unions or deep objects slows editors, and recursive types over cyclic structures need a depth counter.

Mitigations: use **tail-recursive** conditional types with an accumulator (optimized since 4.5), limit depth with a tuple counter, handle arrays and functions explicitly, and prefer simpler runtime-validated types for very large shapes.

Type-level code must be tested (assertion helpers like `Expect<Equal<A, B>>`) because regressions are silent.

**Real-world example** — a typed `get` for nested paths.

```ts
type Primitive = string | number | boolean | bigint | symbol | null | undefined;

type Paths<T, Depth extends unknown[] = []> =
  Depth["length"] extends 5 ? never :                                       // depth guard
  T extends Primitive | readonly unknown[] | Function ? never :
  { [K in keyof T & string]: T[K] extends Primitive | readonly unknown[] | Function
      ? K : K | `${K}.${Paths<T[K], [...Depth, unknown]>}` }[keyof T & string];

type ValueAt<T, P extends string> =
  P extends `${infer H}.${infer R}` ? H extends keyof T ? ValueAt<T[H], R> : never
  : P extends keyof T ? T[P] : never;

function get<T, P extends Paths<T>>(obj: T, path: P): ValueAt<T, P> {
  return path.split(".").reduce((acc: any, k) => acc?.[k], obj);
}

type Claim = { id: string; owner: { name: string; email: string }; tags: string[] };
const email = get({} as Claim, "owner.email");           // string
// get({} as Claim, "owner.phone");                       // error: not a valid path

type DeepReadonly<T> = T extends Function ? T : T extends object ? { readonly [K in keyof T]: DeepReadonly<T[K]> } : T;
```

**Example walkthrough.** For a type with only id and name, the legal keys form a two-member union. A string received from a request still needs a runtime check.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`recursive types, DeepReadonly, template literal types, object paths, tail recursion, instantiation depth, type-level testing`

**Follow-ups:**

-   What does "Type instantiation is excessively deep" tell you to change?
-   How would you unit-test a type-level utility?

## ts-manipulation-004 --- What are the less common utility types: Awaited, NoInfer, ThisType, InstanceType, ConstructorParameters and string helpers?

**question_id:** `ts-manipulation-004`\
**topic_id:** `ts-manipulation`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What are the less common built-in utility types (`Awaited`, `NoInfer`, `Extract`/`Exclude`, `InstanceType`, `ConstructorParameters`, `Uppercase`/`Capitalize`) and where do they help?

**Answer**

`Awaited<T>` (4.5) recursively unwraps promises (the type of `await`, and what `Promise.all` uses). `Extract<T, U>` and `Exclude<T, U>` filter unions; `NonNullable<T>` removes `null`/`undefined`. `InstanceType<typeof Class>` and `ConstructorParameters<typeof Class>` reflect class shapes (factories, DI containers). `Parameters<F>` and `ReturnType<F>` derive function types, and `Omit<T, K>` takes **any** string key (it does not error on typos, unlike `Pick<T, K extends keyof T>`), so write a strict `StrictOmit` when it matters. `ThisType<T>` (with `noImplicitThis`) types `this` inside object-literal methods for builder and mixin-style APIs. **`NoInfer<T>`** (5.4) blocks inference from a position so another argument decides the type parameter.

The **intrinsic string types** `Uppercase`, `Lowercase`, `Capitalize`, `Uncapitalize` transform string literal types. Prefer these built-ins to hand-rolled equivalents because they handle edge cases and read well.

**Real-world example** — a factory typed from a class, and a strict Omit.

```ts
class Mailer { constructor(public host: string, public port: number) {} send(to: string) {} }
function make<C extends new (...args: any[]) => any>(ctor: C, ...args: ConstructorParameters<C>): InstanceType<C> {
  return new ctor(...args);
}
const mailer = make(Mailer, "smtp.local", 25);                       // Mailer

type StrictOmit<T, K extends keyof T> = Omit<T, K>;
// type X = Omit<Claim, "titel">;       // compiles silently (typo)
// type Y = StrictOmit<Claim, "titel">; // error

async function load() { return { id: "C1" }; }
type Loaded = Awaited<ReturnType<typeof load>>;                      // { id: string }

type HandlerName<E extends string> = `on${Capitalize<E>}`;
type ClickName = HandlerName<"click">;                               // "onClick"
```

**Example walkthrough.** For a type with only id and name, the legal keys form a two-member union. A string received from a request still needs a runtime check.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`Awaited, NoInfer, Extract, Exclude, InstanceType, ConstructorParameters, ThisType, Capitalize, Omit pitfall, utility types`

**Follow-ups:**

-   Why does `Omit` accept keys that do not exist?
-   What problem does `NoInfer` solve?

## ts-manipulation-005 --- How do const type parameters and satisfies improve inference?

**question_id:** `ts-manipulation-005`\
**topic_id:** `ts-manipulation`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do `const` type parameters (5.0) and the `satisfies` operator (4.9) improve inference compared with annotations and `as const`?

**Answer**

A type annotation (`const x: Config = {...}`) validates the shape but **widens** the value to the annotation, losing specific literal information. `as const` keeps the literals but does not validate against a type. **`satisfies`** (4.9) validates an expression against a type **without changing its inferred type**, so you get both checking (typos, missing keys) and precise literal types and known keys afterwards.

A **`const` type parameter** (`function f<const T>(x: T)`, 5.0) makes inference behave as if the argument had `as const`, so callers pass plain literals and still get readonly literal and tuple types instead of widened `string[]`, which is perfect for builders, routers and config-driven APIs.

Note `const T` only affects inference for argument expressions written inline, and a constraint must allow readonly forms (`readonly unknown[]` rather than `unknown[]`). Combine `satisfies` for configs with `const` generics for functions.

**Real-world example** — a routes table with checking and exact keys.

```ts
type Route = { path: string; auth?: boolean };

const routes = {
  home: { path: "/" },
  claims: { path: "/claims", auth: true },
  // admin: { pth: "/admin" },                       // error with satisfies: typo caught
} satisfies Record<string, Route>;

type RouteName = keyof typeof routes;                // "home" | "claims"  (not string)
routes.claims.auth;                                  // boolean: the inferred type is kept, so the property is known to exist
// routes.home.auth;                                 // error: home has no auth property (an annotation would have allowed it)

function defineTuple<const T extends readonly unknown[]>(values: T): T { return values; }
const t = defineTuple(["a", 1, true]);               // readonly ["a", 1, true]  (without const: (string | number | boolean)[])

function createStore<const S extends Record<string, readonly string[]>>(shape: S) { return shape; }
const store = createStore({ statuses: ["Draft", "Approved"] });   // statuses: readonly ["Draft", "Approved"]
```

**Example walkthrough.** For a type with only id and name, the legal keys form a two-member union. A string received from a request still needs a runtime check.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`satisfies, const type parameter, as const, inference, literal types, type annotation widening, config objects`

**Follow-ups:**

-   Why is `satisfies` better than an annotation for config objects?
-   When does a `const` type parameter not take effect?

## ts-manipulation-006 --- How do inferred type predicates (TypeScript 5.5) change filtering and narrowing code?

**question_id:** `ts-manipulation-006`\
**topic_id:** `ts-manipulation`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do inferred type predicates (TypeScript 5.5) change `filter` and narrowing code, and what are the conditions?

**Answer**

Before 5.5, `array.filter(x => x !== undefined)` still returned `(T | undefined)[]` because the compiler did not know the callback narrows, so you wrote an explicit **type predicate** (`(x): x is T => x !== undefined`).

Since 5.5, TypeScript **infers** a predicate when a function (a) has no explicit return type, (b) has a single `return` and no implicit returns, (c) does not mutate its parameter, and (d) returns a boolean expression tied to a refinement of the parameter, with the **"if and only if"** property: if it returns `true` then the parameter is the narrowed type and if `false` it is **not**.

This is why `x => !!x` does **not** narrow `number | undefined` (it also removes `0`), but `x => x !== undefined` does. Write predicates explicitly when you want a documented contract or the inference does not apply, and remember that an incorrect hand-written predicate is a **type-safety hole** (the compiler trusts it).

**Real-world example** — filtering nullable results and a faulty predicate.

```ts
const maybeIds: (string | undefined)[] = ["a", undefined, "b"];
const ids = maybeIds.filter(id => id !== undefined);     // 5.5+: string[]   (before: (string | undefined)[])

const nums: (number | undefined)[] = [0, 1, undefined];
const wrong = nums.filter(n => !!n);                      // still (number | undefined)[]: false does not imply "not a number" (0)

// explicit predicate still useful and works in all versions
function isClaim(x: unknown): x is Claim {
  return typeof x === "object" && x !== null && "id" in x && typeof (x as any).id === "string";
}

// dangerous: predicate lies, compiler trusts it
const bad = (x: string | number): x is string => typeof x === "number";   // wrong direction
```

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`inferred type predicates, type guards, filter, TypeScript 5.5, narrowing, user-defined type guard, type safety`

**Follow-ups:**

-   Why doesn't `filter(Boolean)` narrow numbers properly?
-   What makes a hand-written type predicate unsafe?

## ts-manipulation-007 --- What are variance annotations and instantiation expressions, and why were they added?

**question_id:** `ts-manipulation-007`\
**topic_id:** `ts-manipulation`\
**difficulty:** `Expert`\
**question_type:** `Conceptual`

**Question**

What are variance annotations (`in`/`out`) and instantiation expressions (TypeScript 4.7), and why were they added?

**Answer**

**Variance** describes how subtyping of a generic type relates to subtyping of its parameter: covariant (`out`, producing values), contravariant (`in`, consuming values), invariant (both), bivariant. TypeScript normally **measures** variance from the type's structure, which is expensive for deep or recursive types and can give wrong answers for recursive structures. **Variance annotations** (`interface Producer<out T>`, `interface Consumer<in T>`, `in out T` for invariant) let you state it, which speeds up checking and makes the compiler **verify** you are right. Use them mainly in libraries with large generic types. **Instantiation expressions** let you supply type arguments to a generic function **without calling it**, producing a specialized function type (`const parseClaim = parse<Claim>;`), which removes the need for wrapper functions or helper type aliases when you want to pass a specialized function around. Both features are about precision and performance in advanced generic code, and come up in discussions about library design and `strictFunctionTypes`.

**Real-world example** — annotating variance and specializing a generic helper.

```ts
interface Source<out T> { get(): T }                       // covariant: only produces T
interface Sink<in T> { set(v: T): void }                   // contravariant: only consumes T
interface Cell<in out T> { get(): T; set(v: T): void }     // invariant

declare let s: Source<Dog>; const asAnimal: Source<Animal> = s;      // ok (covariant)
declare let k: Sink<Animal>; const forDogs: Sink<Dog> = k;           // ok (contravariant)
// const bad: Cell<Animal> = {} as Cell<Dog>;                         // error (invariant)

function makeValidator<T>(schema: Schema<T>) { return (input: unknown): T => schema.parse(input); }
const validateClaim = makeValidator<Claim>;               // instantiation expression: a specialized function value
const parsed = validateClaim(claimSchema)(JSON.parse(raw));
```

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:**
`variance annotations, covariance, contravariance, invariance, in out, instantiation expressions, generics, TypeScript 4.7`

**Follow-ups:**

-   Why does the compiler verify a variance annotation you write?
-   When would an instantiation expression replace a wrapper function?

## ts-manipulation-incident-01 --- An API wrapper returns a nested promise type

**question_id:** `ts-manipulation-incident-01`\
**topic_id:** `ts-manipulation`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An API wrapper returns a nested promise type. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
type Data=ReturnType<typeof fetchData>;
```

**Answer**

**Cause.** The return type describes the promise before awaiting.

**Correction.** Extract the resolved type.

**Real-world example** — corrected fragment

```typescript
type Data=Awaited<ReturnType<typeof fetchData>>;
```

**Regression check** — Assign a resolved fixture without a promise. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [Creating types from types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

**Keywords:** `TypeScript Type Manipulation Deep Dive, scenario, promise, type`

**Follow-ups:**

- What changes if the function is overloaded?
- How would you migrate callers that rely on the old contract?
