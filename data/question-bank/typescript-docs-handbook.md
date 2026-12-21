# TOPIC --- TypeScript Handbook Deep Dive
**topic_id:** `ts-handbook`
**priority:** `Core`

<!-- Source: TypeScript documentation (typescriptlang.org/docs): handbook (everyday types, narrowing, functions, object types, classes), reference (type compatibility, variable declarations, iterators and generators, mixins). Complements ts-basics-001..005. -->

## ts-handbook-001 --- How does type inference work: widening, contextual typing and when should you annotate?

**question_id:** `ts-handbook-001`\
**topic_id:** `ts-handbook`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How does TypeScript type inference work (widening, contextual typing, best common type), and when should you annotate explicitly?

**Answer**

TypeScript infers types from initializers and usage. A `const` of a literal keeps the **literal type** (`const status = "open"` is `"open"`), while `let` or a mutable property **widens** it (`let s = "open"` is `string`, `{ status: "open" }` has `status: string`). **Contextual typing** infers parameter types from where a function is used (`claims.map(c => c.id)` knows `c` is `Claim`, and an inline callback gets the expected signature).

For arrays the **best common type** is a union of element types. Guidelines: let inference work for locals; **annotate public boundaries** (exported function parameters and return types, class members, API contracts) because they document intent, speed up the compiler and keep an accidental change in an implementation from silently changing the public type; annotate when inference would be too wide (`const x: readonly string[]`), when initializing empty (`[]` or `null`), or when you need a **widening-resistant** literal (`as const` or `satisfies`).

Avoid annotating things inference already gets right: it adds noise and can hide errors.

**Real-world example** — widening surprises and fixes.

```ts
const config = { retries: 3, mode: "fast" };            // { retries: number; mode: string }  (mode widened)
function run(mode: "fast" | "safe") {}
// run(config.mode);                                     // error: string is not assignable to "fast" | "safe"

const config2 = { retries: 3, mode: "fast" } as const;  // readonly { retries: 3; mode: "fast" }
run(config2.mode);                                       // ok

const ids = [];                                          // any[] evolving array, annotate when needed
const ids2: string[] = [];

export function toClaimDto(c: Claim): ClaimDto {         // explicit return type on an exported function
  return { id: c.id, title: c.title };                   // errors here if ClaimDto changes
}
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`type inference, widening, literal types, contextual typing, best common type, annotations, as const, public API types`

**Follow-ups:**

-   Why does a `const` object property still widen its string value?
-   Why add explicit return types to exported functions?

## ts-handbook-002 --- What are the narrowing tools TypeScript offers beyond typeof, and how does control-flow analysis work?

**question_id:** `ts-handbook-002`\
**topic_id:** `ts-handbook`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What narrowing tools does TypeScript offer beyond `typeof`, and how does control-flow analysis work?

**Answer**

TypeScript analyses code paths and **narrows** a union at each point based on checks it understands: `typeof` (primitive types), **truthiness** (removes `null`, `undefined`, `0`, `""`; careful, it also removes legitimate falsy values), **equality** (`===` with a literal or another narrowed value), the **`in` operator** (`"fly" in animal` selects members having that property, and since 4.9 also narrows unlisted properties), **`instanceof`**, **assignments** (the declared type is a union but the current type is the assigned one), **discriminated unions** by a literal tag, **user-defined type guards** (`x is T`) and **assertion functions**.

Since 5.3, `switch (true)` narrows each case, and 5.4 preserves narrowing inside closures created after the **last assignment** of a `let`/parameter. 5.5 infers type predicates for simple filter callbacks.

Narrowing of a mutable variable is lost inside callbacks that capture it when it may be reassigned later (relaxed in 5.4), and property narrowing is reset after assignments to that property or its owner.

Prefer discriminated unions and exhaustive `never` checks for reliability.

**Real-world example** — several narrowing forms in one function.

```ts
type Payment = { kind: "card"; last4: string } | { kind: "bank"; iban: string } | { kind: "cash" };

function describe(p: Payment | undefined, input: string | number | Date): string {
  if (!p) return "none";                                          // truthiness removes undefined
  if (typeof input === "string") input.toUpperCase();             // typeof
  else if (input instanceof Date) input.toISOString();            // instanceof
  else input.toFixed(2);                                          // number by elimination

  switch (p.kind) {                                               // discriminated union
    case "card": return `card •••• ${p.last4}`;
    case "bank": return p.iban;
    case "cash": return "cash";
    default: { const _exhaustive: never = p; return _exhaustive; }
  }
}

const rows = [1, 2, null, 3].filter(x => x !== null);            // TS 5.5 infers number[] (inferred type predicate)
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`narrowing, control flow analysis, typeof, in operator, instanceof, discriminated union, type predicate, exhaustive check, switch true`

**Follow-ups:**

-   Why can truthiness narrowing be a bug for numbers and strings?
-   What changed for narrowing inside closures in TypeScript 5.4?

## ts-handbook-003 --- How do function overloads, call signatures, this parameters and generics in functions work?

**question_id:** `ts-handbook-003`\
**topic_id:** `ts-handbook`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do function overloads, call and construct signatures, `this` parameters and the `void`/`undefined` distinction work?

**Answer**

**Overloads** declare several call signatures followed by **one implementation** signature that is *not* visible to callers and must be compatible with all overloads; use them when the return type depends on the arguments in ways a union or generic cannot express, and prefer a generic or optional parameter when possible (put specific overloads first). Function types can be written as call signatures in object types (`{ (x: number): string; description: string }`) and **construct signatures** (`new (...) => T`). A fake **`this` parameter** (`function f(this: Button)`) documents and checks the `this` a function expects (and is erased at compile time). A function typed to return `void` may still return a value when assigned from a context expecting `void`, so callbacks like `forEach` accept returning functions, but a literal function declaration with `: void` cannot. Use `unknown[]`/tuples with **rest parameters**, `readonly` tuple spreads, and parameter destructuring with defaults; prefer optional parameters to overloads for trailing arguments, and never write an optional parameter in a callback signature unless callers can omit it.

**Real-world example** — overloads, a `this` parameter and a constructor type.

```ts
function parse(input: string): Claim;
function parse(input: string[]): Claim[];
function parse(input: string | string[]): Claim | Claim[] {      // implementation signature (not callable directly)
  return Array.isArray(input) ? input.map(parseOne) : parseOne(input);
}
const one = parse("C-1");                // Claim
const many = parse(["C-1", "C-2"]);      // Claim[]

function onClick(this: HTMLButtonElement, ev: MouseEvent) { this.disabled = true; }   // `this` is checked

type Ctor<T> = new (...args: any[]) => T;
function create<T>(ctor: Ctor<T>, ...args: ConstructorParameters<typeof ctor>): T { return new ctor(...args); }

const nums: number[] = [];
[1, 2].forEach(n => nums.push(n));       // arrow returns number, but void callbacks allow it
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`overloads, implementation signature, call signature, construct signature, this parameter, void return, rest parameters, ConstructorParameters`

**Follow-ups:**

-   Why is the implementation signature of an overloaded function not callable?
-   When is a generic or a union a better choice than overloads?

## ts-handbook-004 --- What should you know about object types: optional vs undefined, readonly, index signatures, intersections and tuples?

**question_id:** `ts-handbook-004`\
**topic_id:** `ts-handbook`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

What should you know about object types: optional vs `undefined` properties, `readonly`, index signatures, intersections versus `extends`, and tuples?

**Answer**

`prop?: T` makes a property optional (it may be missing; with `exactOptionalPropertyTypes` it cannot be explicitly `undefined` unless declared). `readonly` is a **compile-time** guard only (it does not freeze at runtime, and a readonly object is assignable to a mutable one). **Index signatures** (`{ [key: string]: T }`) say every property has type `T`, so all known properties must conform, and with `noUncheckedIndexedAccess` reads are `T | undefined`; prefer `Record<K, T>`, `Map`, or a mapped type for finite keys. **`extends`** on interfaces reports conflicting property types as an error, whereas an **intersection** (`A & B`) silently produces `never` for conflicting primitives, so errors appear later; interfaces are also cached and faster to check in large hierarchies. **Tuples** are fixed-length arrays with positional types, optional and rest elements, named elements, and `readonly` variants; use them for small related values (`[number, string]`) and `as const` to infer them.

Excess property checks apply to fresh object literals only.

**Real-world example** — index signature pitfalls and tuple use.

```ts
type Headers1 = { [name: string]: string; "content-length": string };      // ok
// type Bad = { [name: string]: string; retries: number };                    // error: number not assignable to string

type Lookup = Record<"draft" | "approved" | "rejected", number>;            // finite keys: every key required
const counts: Lookup = { draft: 1, approved: 2, rejected: 0 };

type A = { id: string } & { id: number };                                    // id: never (no error until used)

function minMax(values: readonly number[]): readonly [min: number, max: number] {
  return [Math.min(...values), Math.max(...values)] as const;
}
const [lo, hi] = minMax([3, 1, 4]);
const r: readonly string[] = ["a"]; /* r.push("b") */                          // error: readonly array
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`optional properties, readonly, index signature, Record, intersection types, interface extends, tuples, noUncheckedIndexedAccess`

**Follow-ups:**

-   Why does `readonly` not protect you at runtime?
-   What is the difference between `a?: string` and `a: string | undefined`?

## ts-handbook-005 --- How do TypeScript classes differ from JavaScript classes: parameter properties, private vs #private, abstract and override?

**question_id:** `ts-handbook-005`\
**topic_id:** `ts-handbook`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do TypeScript classes differ from plain JavaScript classes: parameter properties, `private` vs `#private`, `abstract`, `implements` and `override`?

**Answer**

TypeScript adds **types and modifiers** to JavaScript classes. **Parameter properties** (`constructor(private readonly repo: Repo) {}`) declare and assign a field in one step. `private`/`protected` are **compile-time only** (erased, accessible via `obj["x"]` or any), while `#field` is a real **runtime-private** JavaScript field. `readonly` fields can be assigned only in the constructor or initializer. `abstract` classes cannot be instantiated and declare members subclasses must implement. `implements` checks a class against an **interface** but adds nothing to the class (no inherited members), while `extends` inherits implementation. `override` (with `noImplicitOverride`) makes overriding explicit and flags drift when a base member is renamed.

Because TypeScript is **structurally typed**, two classes with the same public shape are interchangeable unless a private/protected member is present. Beware `this` typing in callbacks (use arrow functions or `this` parameters), prefer composition over deep inheritance, and note that with `useDefineForClassFields` (default for ES2022+ targets) field initializers run with define semantics, which can change initialization order versus parameter properties.

**Real-world example** — an abstract repository with a runtime-private cache.

```ts
abstract class Repository<T extends { id: string }> {
  #cache = new Map<string, T>();                                   // truly private at runtime
  constructor(protected readonly db: Db) {}                        // parameter property
  protected abstract table: string;
  async get(id: string): Promise<T | undefined> {
    return this.#cache.get(id) ?? this.load(id);
  }
  protected abstract load(id: string): Promise<T | undefined>;
}

class ClaimRepository extends Repository<Claim> implements Disposable {
  protected override table = "claims";
  protected override async load(id: string) { return this.db.queryOne<Claim>(`select * from ${this.table} where id = @id`, { id }); }
  [Symbol.dispose]() { /* release */ }
}
// new Repository(db)                // error: cannot create an instance of an abstract class
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`classes, parameter properties, private vs #private, abstract class, implements, override, noImplicitOverride, structural typing, useDefineForClassFields`

**Follow-ups:**

-   Why can a `private` TypeScript member still be accessed at runtime?
-   What is the difference between `implements` and `extends`?

## ts-handbook-006 --- How does type compatibility work for functions, and what do strictFunctionTypes and bivariance mean?

**question_id:** `ts-handbook-006`\
**topic_id:** `ts-handbook`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

How does assignability work for functions, and what do `strictFunctionTypes`, parameter bivariance and method shorthand change?

**Answer**

A type is assignable if it has at least the required shape (**structural** compatibility). For functions, a function with **fewer parameters** is assignable to one with more (callers may ignore arguments), return types must be assignable **covariantly**, and parameter types are compared **contravariantly** under `strictFunctionTypes` (a handler for `Animal` can be used where a handler for `Dog` is needed, not the reverse).

Without that flag, parameters are checked **bivariantly**, which is unsound. Important exception: **method declarations** (`method(x: T): void` shorthand) stay bivariant even with the flag, because many real hierarchies (DOM events, arrays) rely on it, whereas **property function types** (`handler: (x: T) => void`) are checked contravariantly.

Enums are compatible only within the same enum; classes compare by instance shape, with private members requiring the same declaration; generics compare by structure after instantiation, so unused type parameters make `Box<string>` assignable to `Box<number>`.

Optional parameters and rest parameters are compatible with fixed ones, and `void`-returning targets accept any return.

**Real-world example** — contravariance in event handlers.

```ts
class Animal { name = ""; }
class Dog extends Animal { bark() {} }

type Handler<T> = (value: T) => void;
let animalHandler: Handler<Animal> = a => console.log(a.name);
let dogHandler: Handler<Dog> = animalHandler;                 // ok: accepts anything a Dog handler is given
// let bad: Handler<Animal> = (d: Dog) => d.bark();           // error under strictFunctionTypes

interface Listener1 { on(e: Dog): void }                      // method shorthand: bivariant (unsound but allowed)
interface Listener2 { on: (e: Dog) => void }                  // property: contravariant (strict)

const cb: (a: number, b: string) => void = (a: number) => {}; // fewer parameters: ok
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`type compatibility, assignability, strictFunctionTypes, contravariance, covariance, bivariance, method shorthand, structural typing`

**Follow-ups:**

-   Why are method parameters still bivariant under strict settings?
-   Why is `Box<string>` assignable to `Box<number>` when `T` is unused?

## ts-handbook-007 --- What are the scoping rules of var, let and const, and how do closures in loops behave?

**question_id:** `ts-handbook-007`\
**topic_id:** `ts-handbook`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

What are the scoping rules of `var`, `let` and `const`, and how do closures in loops and destructuring behave?

**Answer**

`var` is **function-scoped** and **hoisted** (initialized to `undefined`), and can be redeclared, which causes surprising bugs; `let` and `const` are **block-scoped** and live in the **temporal dead zone** until their declaration runs (access throws a `ReferenceError`). `const` prevents rebinding, not mutation of an object.

A classic closure bug: `for (var i...)` shares one `i` across iterations, so delayed callbacks all see the final value, whereas `let` creates a **fresh binding per iteration**. Destructuring (arrays and objects) with defaults, rest and renaming (`const { id: claimId = "n/a", ...rest } = c`) is typed from the source; defaults apply only for `undefined`, not `null`.

Spread copies are **shallow**. In TypeScript, prefer `const` by default, `let` only when reassigning, and never `var`; with `noImplicitAny` and `strict`, the compiler catches many misuses, and `noUnusedLocals` removes dead declarations.

**Real-world example** — closure bug and destructuring defaults.

```ts
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);   // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j), 0);   // 0 1 2

function show({ id, status = "Draft", tags: [first = "none"] = [] }: { id: string; status?: string; tags?: string[] }) {
  return `${id} ${status} ${first}`;
}
show({ id: "C1", status: undefined });     // "C1 Draft none": default applies for undefined
show({ id: "C2", status: null as any });   // "C2 null none": default is NOT applied for null

console.log(typeof later);                 // ReferenceError if `later` is declared with let below (TDZ)
let later = 1;
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`var let const, hoisting, temporal dead zone, block scope, closures in loops, destructuring, default values, spread`

**Follow-ups:**

-   Why does `let` fix the loop-closure problem?
-   When does a destructuring default value apply?

## ts-handbook-008 --- How do iterators, generators and async iteration work, and how are they typed?

**question_id:** `ts-handbook-008`\
**topic_id:** `ts-handbook`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do iterators, generators and async iteration (`for await`) work, and how are they typed in TypeScript?

**Answer**

An object is **iterable** if it implements `[Symbol.iterator]()` returning an iterator with `next()`; `for...of`, spread and destructuring consume it. A **generator** (`function*`) produces an iterator lazily with `yield`, and is typed `Generator<YieldType, ReturnType, NextType>`.

An **async generator** (`async function*`) returns `AsyncGenerator` consumed with `for await...of`, ideal for paged APIs and streams because values are produced on demand and consumers can stop early (running `finally` blocks).

Iterating Map, Set, strings or generators with a lower `target` needs `downlevelIteration` (or an ES2015+ target) to be correct. TypeScript 5.6 added stricter built-in iterator checks (`strictBuiltinIteratorReturn`) and iterator helper types.

Use generators for lazy pipelines (`take`, `filter`) or infinite sequences, but remember they are single-pass.

**Real-world example** — paging through an API lazily.

```ts
async function* claimsPages(api: ClaimsApi, pageSize = 100): AsyncGenerator<Claim[], void, undefined> {
  let page = 1;
  while (true) {
    const items = await api.list({ page, pageSize });
    if (items.length === 0) return;
    yield items;                                             // consumer pulls the next page on demand
    page++;
  }
}

async function exportAll(api: ClaimsApi) {
  for await (const batch of claimsPages(api)) {
    await writeCsv(batch);
    if (shouldStop()) break;                                  // stops fetching more pages
  }
}

function* take<T>(it: Iterable<T>, n: number): Generator<T> {
  let i = 0;
  for (const x of it) { if (i++ >= n) return; yield x; }
}
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`iterators, generators, async generator, for await, Symbol.iterator, AsyncGenerator, downlevelIteration, lazy evaluation`

**Follow-ups:**

-   What happens to a generator's `finally` block when the consumer `break`s?
-   Why does iterating a `Map` fail with an ES5 target without `downlevelIteration`?

## ts-handbook-009 --- How do you implement mixins in TypeScript, and what are the alternatives?

**question_id:** `ts-handbook-009`\
**topic_id:** `ts-handbook`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you implement mixins in TypeScript, and what are the alternatives to them?

**Answer**

JavaScript lacks multiple inheritance, so a **mixin** is a function that takes a base class and returns a subclass with extra behavior. In TypeScript the base parameter is typed with a **constructor type** (`type Constructor<T = {}> = new (...args: any[]) => T`), the function returns a class expression, and the result type is the intersection of the base and added members; mixins can be **constrained** to bases that have required members.

They are applied by nesting (`Timestamped(Activatable(Entity))`). Limitations: complex inference, declaration emit issues with private/protected members in exported mixins, and hard-to-debug prototype chains.

Often **composition** (injecting collaborators), **decorators**, or **interfaces plus helper functions** are clearer. Use mixins when you truly need reusable behavior layered on classes (framework base classes, ORM entities) and keep each mixin small and stateless where possible.

**Real-world example** — timestamps and soft-delete mixins on an entity.

```ts
type Constructor<T = {}> = new (...args: any[]) => T;

function Timestamped<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    createdAt = new Date();
    touch() { (this as any).updatedAt = new Date(); }
  };
}
function SoftDeletable<TBase extends Constructor>(Base: TBase) {
  return class extends Base {
    deletedAt: Date | null = null;
    delete() { this.deletedAt = new Date(); }
    get isDeleted() { return this.deletedAt !== null; }
  };
}

class ClaimBase { constructor(public id: string) {} }
class Claim extends SoftDeletable(Timestamped(ClaimBase)) {}

const c = new Claim("C1");
c.touch(); c.delete();
console.log(c.createdAt, c.isDeleted);                // fully typed intersection
```

**Official documentation**

- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

**Keywords:**
`mixins, constructor type, class expression, composition over inheritance, multiple inheritance, generic constraints, intersection types`

**Follow-ups:**

-   Why is composition often preferable to mixin chains?
-   What problems do exported mixins cause for declaration files?

## ts-handbook-incident-01 --- A payment switch forgets refunds

**question_id:** `ts-handbook-incident-01`\
**topic_id:** `ts-handbook`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A payment switch forgets refunds. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
default: return 0;
```

**Answer**

**What happens.** `Payment` is a discriminated union (`card | bank`), and a `switch` on `payment.kind` has a `default: return 0`. When `refund` is added to the union, the switch still compiles, and refunds silently fall into `default` and are treated as zero. The compiler had the information to warn but the `default` swallowed it.

**Fix.** Make the switch exhaustive: in the `default` branch assign the value to `never`: `const missing: never = payment;`. TypeScript has narrowed `payment` to the cases not handled, so when a new member is added, it's no longer `never` and the assignment is a compile error that points straight at the switch. Throw at runtime too, for values from untyped sources.

**Watch for.** This works only with `strict` (or `strictNullChecks`). An `assertNever(x: never): never` helper makes the pattern reusable. The ESLint rule `@typescript-eslint/switch-exhaustiveness-check` enforces it without a default branch. The check: add `{ kind: 'refund' }` to the union and confirm the build fails until the case is handled.

**Real-world example** — corrected fragment

```typescript
default: { const missing: never = payment; return missing; }
```

**Regression check** — Add a refund variant and expect a compiler error. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — exhaustiveness checking](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking)

**Keywords:** `TypeScript Handbook Deep Dive, scenario, forgets, refunds`

**Follow-ups:**

- What changes if the server sends an unknown payment variant?
- How would you migrate callers that rely on the old contract?
