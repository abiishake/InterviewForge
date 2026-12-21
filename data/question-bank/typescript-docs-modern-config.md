# TOPIC --- Modern TypeScript Features and Compiler Configuration
**topic_id:** `ts-modern`
**priority:** `Strong`

<!-- Source: TypeScript release notes 4.5-5.9 and tsconfig reference: decorators, using declarations, module resolution, verbatimModuleSyntax, erasableSyntaxOnly, strict flags, project references, isolated declarations, tracing. Complements ts-practice-001. -->

## ts-modern-001 --- What are standard decorators in TypeScript 5, and how do they differ from experimentalDecorators?

**question_id:** `ts-modern-001`\
**topic_id:** `ts-modern`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are standard (TC39) decorators in TypeScript 5.0, and how do they differ from `experimentalDecorators` and `emitDecoratorMetadata`?

**Answer**

TypeScript 5.0 implements the **ECMAScript decorators** proposal that reached stage 3: decorators work **without any flag** and apply to classes, methods, accessors, fields and auto-accessors.

A decorator is a function receiving the decorated value (or `undefined` for fields) and a **context object** (`kind`, `name`, `addInitializer`, `metadata` from 5.2) and may return a replacement.

The older **`experimentalDecorators`** implementation (used by Angular for years, NestJS, TypeORM, MobX) has a different shape (target, key, descriptor), supports **parameter decorators**, and pairs with `emitDecoratorMetadata` to reflect design-time types for dependency injection.

The two systems are **not compatible**: you pick one per project, and libraries that depend on parameter decorators or reflected metadata still require the experimental flags. Standard decorators have no parameter decorators and no automatic `design:type` metadata, but 5.2 **decorator metadata** (`Symbol.metadata`) gives a standardized place to attach information.

Use decorators sparingly: they hide control flow and complicate typing.

**Real-world example** — a standard method decorator for logging and timing.

```ts
function logged<This, Args extends unknown[], R>(
  target: (this: This, ...args: Args) => R,
  context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => R>,
) {
  const name = String(context.name);
  return function (this: This, ...args: Args): R {
    const start = performance.now();
    try { return target.call(this, ...args); }
    finally { console.log(`${name} took ${(performance.now() - start).toFixed(1)}ms`); }
  };
}

class ClaimsService {
  @logged
  approve(id: string) { /* ... */ }
}

// tsconfig: no flag needed for standard decorators.
// Legacy (Angular/Nest/TypeORM today): { "experimentalDecorators": true, "emitDecoratorMetadata": true }
```

**Official documentation**

- [TypeScript configuration](https://www.typescriptlang.org/tsconfig/)

**Keywords:**
`decorators, TC39 decorators, experimentalDecorators, emitDecoratorMetadata, decorator context, Symbol.metadata, TypeScript 5.0, Angular, NestJS`

**Follow-ups:**

-   Why can't you mix both decorator implementations in one project?
-   Why does dependency injection with constructor parameter types depend on the legacy flags?

## ts-modern-002 --- What are `using` declarations and explicit resource management?

**question_id:** `ts-modern-002`\
**topic_id:** `ts-modern`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What are `using` and `await using` declarations (explicit resource management, TypeScript 5.2), and what problems do they solve?

**Answer**

`using` declares a variable whose object implements `[Symbol.dispose]()`; when the variable goes out of scope (normally, by return, or by exception) the runtime calls it, in **reverse order of declaration**, like C#'s `using` or Python's `with`. `await using` does the same with `[Symbol.asyncDispose]()` for async cleanup.

This replaces fragile `try/finally` blocks for file handles, database connections, locks, temp files and subscriptions, and `DisposableStack` helps manage groups. TypeScript 5.2 needs a target/lib that includes `esnext.disposable` and a polyfill (or runtime support, available in recent Node and browsers) for `Symbol.dispose`.

Errors during disposal are aggregated (`SuppressedError`). It composes well with classes that own resources and with test fixtures. Remember: a `using` variable must be a `const`-like binding, disposal happens at the end of the **block**, and `null`/`undefined` values are allowed (nothing disposed).

**Real-world example** — a transaction and a lock released automatically.

```ts
class Tx implements AsyncDisposable {
  private done = false;
  constructor(private conn: Connection) {}
  commit() { this.done = true; }
  async [Symbol.asyncDispose]() { if (!this.done) await this.conn.rollback(); await this.conn.release(); }
}

async function approve(pool: Pool, id: string) {
  await using tx = new Tx(await pool.acquire());          // rolled back and released on any exit path
  await tx.conn.exec("update claims set status = 'Approved' where id = @id", { id });
  tx.commit();
}                                                           // asyncDispose runs here (or on throw)

function readFirstLine(path: string) {
  using file = openSync(path);                               // closes automatically (sync [Symbol.dispose])
  return file.readLine();
}
```

**Official documentation**

- [TypeScript configuration](https://www.typescriptlang.org/tsconfig/)

**Keywords:**
`using declaration, explicit resource management, Symbol.dispose, await using, AsyncDisposable, DisposableStack, try finally, TypeScript 5.2`

**Follow-ups:**

-   In what order are multiple `using` variables disposed?
-   What happens if both the body and `dispose` throw?

## ts-modern-003 --- How do moduleResolution and module settings (node16/nodenext/bundler) affect imports?

**question_id:** `ts-modern-003`\
**topic_id:** `ts-modern`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

How do the `module` and `moduleResolution` settings (`node16`/`nodenext`, `bundler`, `node10`) change how imports behave, and how do you choose?

**Answer**

`moduleResolution` tells the compiler how to find the file behind an import specifier, and it must match what your **runtime or bundler** really does. **`node16` / `nodenext`** model Node's ESM and CommonJS rules: the **package.json `type`** decides whether a `.ts`/`.js` file is ESM or CJS, **relative ESM imports require explicit file extensions** (`./util.js`, even from `.ts` source), `exports` maps are honored, and CJS can import ESM only in newer Node (`require(esm)` supported with `nodenext` since 5.8 and 5.9's `node20`). **`bundler`** (5.0) is for code processed by Vite, webpack or esbuild: it supports `exports`/`imports` maps and **extensionless** relative imports, and pairs with `--module esnext` or `preserve`. **`node10`** (old `node`) is legacy and ignores `exports`.

Choose `nodenext` for Node libraries and servers, `bundler` for frontend apps, and set `verbatimModuleSyntax` so your emitted imports are predictable. Mismatches produce errors at runtime that the compiler accepted ("cannot find module" for missing extensions, or default-import interop surprises). `--module node18`/`node20` (5.8/5.9) provide stable targets that track specific Node versions.

**Real-world example** — a Node ESM service versus a Vite app.

```jsonc
// Node service (package.json: "type": "module")
{
  "compilerOptions": {
    "module": "nodenext",
    "moduleResolution": "nodenext",
    "target": "es2022",
    "verbatimModuleSyntax": true
  }
}
// import { parse } from "./parser.js";     // extension required in ESM, even though the file is parser.ts

// Vite / webpack app
{ "compilerOptions": { "module": "esnext", "moduleResolution": "bundler", "noEmit": true, "allowImportingTsExtensions": true } }
// import { parse } from "./parser";        // extensionless is fine: the bundler resolves it
```

**Official documentation**

- [TypeScript configuration](https://www.typescriptlang.org/tsconfig/)

**Keywords:**
`moduleResolution, nodenext, node16, bundler, ESM vs CommonJS, package.json type, exports map, file extensions, module setting`

**Follow-ups:**

-   Why must a `.ts` file import `./x.js` under nodenext?
-   What breaks if the compiler uses `bundler` but the code actually runs in Node ESM?

## ts-modern-004 --- What do verbatimModuleSyntax, isolatedModules and erasableSyntaxOnly enforce, and why do they matter for transpilers?

**question_id:** `ts-modern-004`\
**topic_id:** `ts-modern`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What do `isolatedModules`, `verbatimModuleSyntax` and `erasableSyntaxOnly` enforce, and why do they matter for tools like esbuild, SWC, Babel and Node's type stripping?

**Answer**

Fast transpilers (esbuild, SWC, Babel, `ts-node --transpile-only`, Node's `--experimental-strip-types`) convert each file **independently** without a whole-program type check, so they cannot know whether an imported name is a type or a value. **`isolatedModules`** reports constructs that cannot be transpiled per file (re-exporting a type without `export type`, `const enum` across files, files without any import/export). **`verbatimModuleSyntax`** (5.0) is stricter and simpler: imports and exports **without `type` are preserved exactly** in the output, so you must write `import type { X }` or `import { type X }` for types (which are erased), and mixing CJS `require` style with ESM syntax is rejected; it replaces `importsNotUsedAsValues` and `preserveValueImports`. **`erasableSyntaxOnly`** (5.8) forbids TypeScript features that **emit code** rather than just erase (enums, namespaces with values, parameter properties, `import x = require`), so a file can be run by simply stripping types, as Node's type-stripping does.

Use these flags to keep the codebase compatible with any transpiler and to avoid subtle build differences between `tsc` and your bundler.

**Real-world example** — configuration and the code style it enforces.

```ts
// tsconfig: { "verbatimModuleSyntax": true, "isolatedModules": true, "erasableSyntaxOnly": true }

import { type Claim, ClaimStatus } from "./claim.js";      // `Claim` erased, `ClaimStatus` kept as a value import
import type { ClaimDto } from "./dto.js";                   // fully erased

export type { Claim };                                      // type re-export must say so

// erasableSyntaxOnly rejects:
// enum Status { Draft, Approved }                          // use a const object + union type instead
// class A { constructor(private id: string) {} }           // parameter property emits code
// namespace Utils { export const x = 1 }                   // namespace with values
export const Status = { Draft: "Draft", Approved: "Approved" } as const;
export type Status = (typeof Status)[keyof typeof Status];
```

**Official documentation**

- [TypeScript configuration](https://www.typescriptlang.org/tsconfig/)

**Keywords:**
`verbatimModuleSyntax, isolatedModules, erasableSyntaxOnly, import type, type stripping, esbuild, SWC, Babel, enums, parameter properties`

**Follow-ups:**

-   Why can't esbuild know whether an import is a type?
-   What replaces enums when `erasableSyntaxOnly` is on?

## ts-modern-005 --- Which strictness flags go beyond "strict": noUncheckedIndexedAccess, exactOptionalPropertyTypes and others?

**question_id:** `ts-modern-005`\
**topic_id:** `ts-modern`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

Which compiler flags go beyond `"strict": true` (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `useUnknownInCatchVariables`) and what do they catch?

**Answer**

`strict` enables a family (`strictNullChecks`, `noImplicitAny`, `strictFunctionTypes`, `strictBindCallApply`, `strictPropertyInitialization`, `noImplicitThis`, `alwaysStrict`, `useUnknownInCatchVariables`, and over time more) but several valuable checks are **opt-in**. **`noUncheckedIndexedAccess`** makes `arr[i]` and index-signature reads `T | undefined`, forcing a check and removing a whole class of "undefined is not an object" crashes (it is noisy in loops, so use `for...of`, `.at()`, or non-null assertions deliberately). **`exactOptionalPropertyTypes`** distinguishes "missing" from "explicitly `undefined`" for optional properties. **`noImplicitOverride`** requires `override` in subclasses. **`noPropertyAccessFromIndexSignature`** forces `obj["key"]` for dynamic keys. **`noFallthroughCasesInSwitch`**, **`noImplicitReturns`**, **`noUnusedLocals/Parameters`** catch logic slips, and `useUnknownInCatchVariables` types `catch (e)` as `unknown`.

Enable them incrementally in new code (and per-package in a monorepo) rather than all at once in a legacy codebase.

**Real-world example** — what the flags change in everyday code.

```ts
// tsconfig: { "strict": true, "noUncheckedIndexedAccess": true, "exactOptionalPropertyTypes": true, "noImplicitOverride": true }

const claims: Claim[] = await load();
const first = claims[0];                           // Claim | undefined (with noUncheckedIndexedAccess)
console.log(first.id);                             // error: possibly undefined
console.log(first?.id);

const headers: Record<string, string> = {};
const token = headers["x-token"];                  // string | undefined, not string

type Patch = { title?: string };
const p1: Patch = {};                              // ok
// const p2: Patch = { title: undefined };         // error under exactOptionalPropertyTypes (declare title?: string | undefined if intended)

try { risky(); } catch (e) {                       // e: unknown (useUnknownInCatchVariables)
  if (e instanceof Error) log(e.message);
}
```

**Official documentation**

- [TypeScript configuration](https://www.typescriptlang.org/tsconfig/)

**Keywords:**
`strict mode, noUncheckedIndexedAccess, exactOptionalPropertyTypes, noImplicitOverride, noPropertyAccessFromIndexSignature, useUnknownInCatchVariables, tsconfig`

**Follow-ups:**

-   Why is `noUncheckedIndexedAccess` not part of `strict`?
-   What does `exactOptionalPropertyTypes` prevent in PATCH payloads?

## ts-modern-006 --- What recent compiler checks (5.4 to 5.9) catch real bugs, and how do you adopt them?

**question_id:** `ts-modern-006`\
**topic_id:** `ts-modern`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

Which recent compiler checks (TypeScript 5.4 to 5.9) catch real bugs, and how do you adopt a new TypeScript version safely?

**Answer**

Notable ones: **5.4** preserves narrowing in closures after the last assignment; **5.5** adds inferred type predicates and checks regular expression syntax; **5.6** reports **always-truthy/nullish checks** (`if (/regex/)`, `x ?? y` where the left side can never be nullish, `if (x => 1)`) and adds `--noUncheckedSideEffectImports` and `--noCheck`; **5.7** errors on **variables that are never initialized** before use inside nested functions and adds path rewriting for relative imports; **5.8** checks each **branch of a return expression** (a union of `any` and a string no longer hides a mismatch) and introduces `--erasableSyntaxOnly` and `--module node18`; **5.9** brings a minimal `tsc --init` and `--module node20`.

Because these are stricter, they can turn a green build red on upgrade. Adopt by upgrading on a branch, fixing newly surfaced real bugs (usually worthwhile), pinning the exact TypeScript version in the repo (`"typescript": "~5.x"`), keeping `typescript-eslint` compatible, and reading the **breaking changes** section of each release note.

Run the upgrade in CI against all packages and keep `skipLibCheck: true` to avoid failures from third-party typings you cannot fix.

**Real-world example** — bugs the newer checks reveal.

```ts
// 5.6: always truthy
if (/\d+/) { }                              // error: this kind of expression is always truthy (you meant regex.test(x))
const label = (count > 0) ?? "none";        // error: right operand unreachable, left side is never nullish

// 5.7: used before initialized in a closure
let result: string;
function show() { console.log(result); }    // error: variable 'result' is used before being assigned
// result = "x" assigned later, but show() could be called earlier

// 5.8: branch-level return checks
declare const cache: any;
function name(id: string): string {
  return id ? cache.name : 123;             // error: 123 is not assignable to string (previously hidden by any)
}
```

**Official documentation**

- [TypeScript configuration](https://www.typescriptlang.org/tsconfig/)

**Keywords:**
`TypeScript 5.6, TypeScript 5.7, TypeScript 5.8, always truthy check, never initialized variable, return expression checks, breaking changes, upgrade strategy`

**Follow-ups:**

-   Why pin the TypeScript version instead of using a caret range?
-   How do you handle new errors in code you do not own?

## ts-modern-007 --- How do project references, composite and incremental builds speed up a large TypeScript monorepo?

**question_id:** `ts-modern-007`\
**topic_id:** `ts-modern`\
**difficulty:** `Senior`\
**question_type:** `Practical / Design`

**Question**

How do project references, `composite` and incremental builds speed up and structure a large TypeScript monorepo?

**Answer**

**Project references** split a codebase into multiple `tsconfig` projects with explicit dependencies (`"references": [{ "path": "../core" }]`). A referenced project must set **`composite: true`** (which enables `declaration` and `incremental`, and requires that every source file be matched by `include`/`files` so the project's inputs are known), so its **`.d.ts` output and `.tsbuildinfo`** are reused by dependents instead of re-checking source. `tsc --build` (`-b`) builds projects in **dependency order**, skips up-to-date ones, and supports `--watch`, `--clean` and `--force`. Benefits: much faster rebuilds and editor responsiveness, enforced **boundaries** (a project cannot import from one it does not reference), and independent outputs. Costs: more config, declaration emit must succeed (needs explicit exported types, helped by **`isolatedDeclarations`** from 5.5, which lets tools like esbuild or oxc generate `.d.ts` per file), and editor "go to source" settings (`disableSourceOfProjectReferenceRedirect`). Use a shared `tsconfig.base.json` with `${configDir}` (5.5) and `extends` arrays (5.0) to avoid duplicated settings, and in huge repos combine with a task runner (Nx, Turborepo) that caches results.

**Real-world example** — a three-project layout.

```jsonc
// tsconfig.base.json
{ "compilerOptions": { "strict": true, "target": "es2022", "module": "nodenext", "declaration": true, "skipLibCheck": true } }

// packages/core/tsconfig.json
{ "extends": "../../tsconfig.base.json", "compilerOptions": { "composite": true, "outDir": "dist", "rootDir": "src" }, "include": ["src"] }

// packages/api/tsconfig.json
{ "extends": "../../tsconfig.base.json", "compilerOptions": { "composite": true, "outDir": "dist", "rootDir": "src" },
  "include": ["src"], "references": [{ "path": "../core" }] }

// tsconfig.json (solution file)
{ "files": [], "references": [{ "path": "packages/core" }, { "path": "packages/api" }] }
```

```powershell
npx tsc -b --verbose     # builds core, then api; unchanged projects are skipped
npx tsc -b --watch
```

**Official documentation**

- [TypeScript configuration](https://www.typescriptlang.org/tsconfig/)

**Keywords:**
`project references, composite, tsc --build, incremental, tsbuildinfo, monorepo, isolatedDeclarations, extends, build performance`

**Follow-ups:**

-   Why must every source file of a `composite` project be matched by `include` or `files`?
-   What does `isolatedDeclarations` change for declaration emit?

## ts-modern-008 --- How do you diagnose slow type checking and "type instantiation is excessively deep" errors?

**question_id:** `ts-modern-008`\
**topic_id:** `ts-modern`\
**difficulty:** `Expert`\
**question_type:** `Scenario`

**Question**

The compiler or editor is slow, or you hit "Type instantiation is excessively deep and possibly infinite". How do you diagnose and fix it?

**Answer**

Measure first. `tsc --extendedDiagnostics` reports time spent in parse, bind, check and emit, file and type counts; `--generateTrace <dir>` writes a **trace** you open in the browser's performance tools (or the `@typescript/analyze-trace` tool) to find the files and types that dominate checking time; `--listFiles`/`--explainFiles` reveal accidental inclusion of large directories or duplicated `@types`.

Common culprits: very large **unions** (thousands of members) and expensive intersections, **deeply recursive conditional/mapped types** (the depth error appears when the fixed instantiation depth limit (on the order of 50 to 100 levels for non-tail recursion) or the instantiation count is exceeded), huge **inferred return types** from complex generics (annotate boundaries), `Omit`/`Pick` chains on big interfaces, missing `skipLibCheck`, and including `node_modules` or build output in `include`.

Fixes: add explicit type annotations or interfaces at module boundaries, prefer **interfaces with `extends`** over big intersections, break recursion with tail-recursive accumulators or depth limits, narrow `include`, enable `incremental` and project references, and replace clever type gymnastics with simpler runtime-validated types.

Re-measure after each change.

**Real-world example** — commands and a typical refactor.

```powershell
npx tsc --noEmit --extendedDiagnostics
npx tsc --noEmit --generateTrace trace
npx @typescript/analyze-trace trace            # lists the hot spots
npx tsc --explainFiles | more                   # why is this file included?
```

```ts
// before: giant intersection recomputed everywhere
type Entity = Base & Audit & Tenant & SoftDelete & Versioned & { name: string };
// after: an interface is cached by name and resolves faster
interface Entity extends Base, Audit, Tenant, SoftDelete, Versioned { name: string }

// before: inferred, complex return type spreads through the codebase
export function buildApi(defs: ApiDefs) { return createClient(defs); }
// after: annotate the boundary
export function buildApi(defs: ApiDefs): ApiClient { return createClient(defs); }
```

**Official documentation**

- [TypeScript configuration](https://www.typescriptlang.org/tsconfig/)

**Keywords:**
`extendedDiagnostics, generateTrace, analyze-trace, type instantiation depth, compiler performance, large unions, interface vs intersection, skipLibCheck`

**Follow-ups:**

-   Why are interfaces often faster to check than intersections?
-   How do explicit annotations at module boundaries reduce checking cost?

## ts-modern-009 --- What is a sound way to structure tsconfig files for an app, tests and tooling?

**question_id:** `ts-modern-009`\
**topic_id:** `ts-modern`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do you structure `tsconfig` files for an app, its tests and tooling scripts, and which options matter most (`target`, `lib`, `paths`, `skipLibCheck`, `extends`)?

**Answer**

Use a **base config** with strict, shared options and small per-purpose configs that `extends` it (TypeScript 5.0 allows `extends` to take an **array**, and 5.5 adds `${configDir}` so paths in a shared base resolve relative to the extending project).

Typical set: `tsconfig.json` (solution or editor config), `tsconfig.app.json` (browser, `lib: ["dom", "es2022"]`), `tsconfig.node.json` for build scripts (`types: ["node"]`), and `tsconfig.spec.json` for tests (`types: ["vitest/globals"]`). `target` controls emitted syntax (match your runtime, usually ES2022 or newer), `lib` the available APIs (include `dom` only where a DOM exists), and `module`/`moduleResolution` the module system (see resolution settings). `paths` and `baseUrl` aliases affect only **type checking**, not the runtime, so the bundler or runtime must be configured identically. `skipLibCheck: true` speeds builds and avoids third-party typing conflicts, but means errors in your own `.d.ts` files go unchecked.

Keep `include`/`exclude` explicit, and restrict ambient `types` to avoid accidental globals such as Jest and Mocha clashing.

**Real-world example** — a layered configuration for a Vite app.

```jsonc
// tsconfig.base.json
{ "compilerOptions": { "strict": true, "noUncheckedIndexedAccess": true, "skipLibCheck": true, "isolatedModules": true, "verbatimModuleSyntax": true } }

// tsconfig.app.json
{
  "extends": ["./tsconfig.base.json"],
  "compilerOptions": {
    "target": "es2022", "lib": ["es2022", "dom", "dom.iterable"], "module": "esnext", "moduleResolution": "bundler",
    "jsx": "react-jsx", "noEmit": true, "types": ["vite/client"],
    "paths": { "@/*": ["./src/*"] }                       // also configure the alias in vite.config.ts
  },
  "include": ["src"]
}

// tsconfig.node.json: build scripts
{ "extends": ["./tsconfig.base.json"], "compilerOptions": { "module": "nodenext", "moduleResolution": "nodenext", "types": ["node"] }, "include": ["vite.config.ts", "scripts"] }
```

**Official documentation**

- [TypeScript configuration](https://www.typescriptlang.org/tsconfig/)

**Keywords:**
`tsconfig, extends, target, lib, paths, skipLibCheck, types, configDir, multiple tsconfig files, aliases`

**Follow-ups:**

-   Why don't `paths` aliases work at runtime without extra configuration?
-   What risk does `skipLibCheck` introduce?

## ts-modern-incident-01 --- Palette validation loses literal keys

**question_id:** `ts-modern-incident-01`\
**topic_id:** `ts-modern`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Palette validation loses literal keys. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
const palette:Record<string,string>={ok:'green'};
```

**Answer**

**What happens.** Annotating `const palette: Record<string, string>` makes the variable's type exactly that annotation. TypeScript forgets that the keys are `ok` (and whatever else), so `palette.okk` compiles (returning `string`, actually `undefined` at runtime) and `keyof typeof palette` is just `string`.

**Fix.** Validate without widening: `const palette = { ok: 'green' } satisfies Record<string, string>;`. `satisfies` checks that the object matches the type (every value must be a string) but keeps the *inferred* type, so `palette.ok` is known and `palette.okk` is a compile error. Add `as const` before `satisfies` if you want literal value types too.

**Watch for.** `satisfies` needs TypeScript 4.9 or later. Use `Record<'ok' | 'warn' | 'error', string>` with `satisfies` when every key in a fixed set must be present. The check: `// @ts-expect-error` on `palette.okk`, and a type test that `keyof typeof palette` is `'ok'`.

**Real-world example** — corrected fragment

```typescript
const palette={ok:'green'} satisfies Record<string,string>;
```

**Regression check** — Reject a misspelled palette property. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript 4.9 — the satisfies operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html#the-satisfies-operator)

**Keywords:** `Modern TypeScript Features and Compiler Configuration, scenario, literal, keys`

**Follow-ups:**

- What changes if the palette must preserve literal values too?
- How would you migrate callers that rely on the old contract?
