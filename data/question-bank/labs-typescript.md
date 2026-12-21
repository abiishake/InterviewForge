# TOPIC --- TypeScript utility types practice
**topic_id:** `lab-ts-utility-types`
**priority:** `Strong`

## lab-ts-utility-types-001 --- Patch a profile without requiring every property

**question_id:** `lab-ts-utility-types-001`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Patch a profile without requiring every property. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Partial<{name:string; age:number}>;
const first: Target = {age:0};
const second: Target = {age:"0"};
```

**Answer**

The **first** initializer passes. Optionality changes which keys are required and leaves the original type of each supplied value intact.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Partial<{name:string; age:number}>;
const accepted: Target = {age:0};
// @ts-expect-error — incompatible initializer
const rejected: Target = {age:"0"};
```

**Compiler feedback without the directive.** `Type 'string' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `{age:"0"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-002 --- Force optional coordinates into a complete point

**question_id:** `lab-ts-utility-types-002`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Force optional coordinates into a complete point. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Required<{x?:number;y?:number}>;
const first: Target = {x:0,y:0};
const second: Target = {x:0};
```

**Answer**

The **first** initializer passes. Removing optional modifiers makes both axes mandatory even when one coordinate happens to be zero.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2741 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Required<{x?:number;y?:number}>;
const accepted: Target = {x:0,y:0};
// @ts-expect-error — incompatible initializer
const rejected: Target = {x:0};
```

**Compiler feedback without the directive.** `Property 'y' is missing in type '{ x: number; }' but required in type 'Required<{ x?: number | undefined; y?: number | undefined; }>'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `{x:0}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-003 --- Accept only a frozen sequence of numeric event IDs

**question_id:** `lab-ts-utility-types-003`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Accept only a frozen sequence of numeric event IDs. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Readonly<number[]>;
const first: Target = ["1"];
const second: Target = [1,2] as const;
```

**Answer**

The **second** initializer passes. Readonly prevents writes through the accepted reference while the element constraint still excludes strings.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Readonly<number[]>;
const accepted: Target = [1,2] as const;
// @ts-expect-error — incompatible initializer
const rejected: Target = ["1"];
```

**Compiler feedback without the directive.** `Type 'string' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `["1"]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-004 --- Model a complete translation dictionary with two required locales

**question_id:** `lab-ts-utility-types-004`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Model a complete translation dictionary with two required locales. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Record<"en"|"hi",string>;
const first: Target = {en:"One",hi:"Ek"};
const second: Target = {en:"One"};
```

**Answer**

The **first** initializer passes. A finite union of keys produces an object requiring every locale rather than permitting an arbitrary subset.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2741 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Record<"en"|"hi",string>;
const accepted: Target = {en:"One",hi:"Ek"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {en:"One"};
```

**Compiler feedback without the directive.** `Property 'hi' is missing in type '{ en: string; }' but required in type 'Target'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `{en:"One"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-005 --- Build an exact inline public identity projection

**question_id:** `lab-ts-utility-types-005`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Build an exact inline public identity projection. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Pick<{id:number;email:string;secret:string},"id"|"email">;
const first: Target = {id:1,email:"a",secret:"x"};
const second: Target = {id:1,email:"a"};
```

**Answer**

The **second** initializer passes. Fresh object literals trigger excess property checks and a separately declared wider object can still be structurally assignable.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2353 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Pick<{id:number;email:string;secret:string},"id"|"email">;
const accepted: Target = {id:1,email:"a"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {id:1,email:"a",secret:"x"};
```

**Compiler feedback without the directive.** `Object literal may only specify known properties, and 'secret' does not exist in type 'Target'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `{id:1,email:"a",secret:"x"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-006 --- Remove a generated identifier from a creation payload

**question_id:** `lab-ts-utility-types-006`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Remove a generated identifier from a creation payload. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Omit<{id:number;name:string},"id">;
const first: Target = {id:4,name:"Sam"};
const second: Target = {name:"Sam"};
```

**Answer**

The **second** initializer passes. Omit removes the identifier from the target shape and excess property checks catch it on a direct literal.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2353 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Omit<{id:number;name:string},"id">;
const accepted: Target = {name:"Sam"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {id:4,name:"Sam"};
```

**Compiler feedback without the directive.** `Object literal may only specify known properties, and 'id' does not exist in type 'Target'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `{id:4,name:"Sam"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-007 --- Disallow administrative states in a public filter

**question_id:** `lab-ts-utility-types-007`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Disallow administrative states in a public filter. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Exclude<"draft"|"open"|"archived","archived">;
const first: Target = "draft";
const second: Target = "archived";
```

**Answer**

The **first** initializer passes. Exclude removes matching union constituents and keeps every other member unchanged.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Exclude<"draft"|"open"|"archived","archived">;
const accepted: Target = "draft";
// @ts-expect-error — incompatible initializer
const rejected: Target = "archived";
```

**Compiler feedback without the directive.** `Type '"archived"' is not assignable to type 'Target'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `"archived"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-008 --- Isolate only numeric members from mixed event keys

**question_id:** `lab-ts-utility-types-008`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Isolate only numeric members from mixed event keys. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Extract<1|2|"1"|null,number>;
const first: Target = "1";
const second: Target = 2;
```

**Answer**

The **second** initializer passes. Extract keeps constituents assignable to number without coercing string representations.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Extract<1|2|"1"|null,number>;
const accepted: Target = 2;
// @ts-expect-error — incompatible initializer
const rejected: Target = "1";
```

**Compiler feedback without the directive.** `Type '"1"' is not assignable to type 'Target'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `"1"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-009 --- Reject a missing account while preserving falsy identifiers

**question_id:** `lab-ts-utility-types-009`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Reject a missing account while preserving falsy identifiers. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = NonNullable<number|null|undefined>;
const first: Target = null;
const second: Target = 0;
```

**Answer**

The **second** initializer passes. Strict null checking excludes both nullish types and leaves the valid numeric zero in place.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = NonNullable<number|null|undefined>;
const accepted: Target = 0;
// @ts-expect-error — incompatible initializer
const rejected: Target = null;
```

**Compiler feedback without the directive.** `Type 'null' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `null` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-010 --- Derive a request tuple from a function parameter list

**question_id:** `lab-ts-utility-types-010`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Derive a request tuple from a function parameter list. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Parameters<(path:string,retries?:number)=>void>;
const first: Target = ["/orders"];
const second: Target = [2,"/orders"];
```

**Answer**

The **first** initializer passes. The parameter tuple retains position and optionality and permits omission of the trailing argument.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Parameters<(path:string,retries?:number)=>void>;
const accepted: Target = ["/orders"];
// @ts-expect-error — incompatible initializer
const rejected: Target = [2,"/orders"];
```

**Compiler feedback without the directive.** `Type 'number' is not assignable to type 'string'.` `Type 'string' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `[2,"/orders"]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-011 --- Expose the shape of a factory result without repeating its fields

**question_id:** `lab-ts-utility-types-011`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Expose the shape of a factory result without repeating its fields. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = ReturnType<()=>{ok:true;code:number}>;
const first: Target = {ok:false,code:500};
const second: Target = {ok:true,code:200};
```

**Answer**

The **second** initializer passes. The factory signature declares a literal true discriminator rather than a general boolean.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = ReturnType<()=>{ok:true;code:number}>;
const accepted: Target = {ok:true,code:200};
// @ts-expect-error — incompatible initializer
const rejected: Target = {ok:false,code:500};
```

**Compiler feedback without the directive.** `Type 'false' is not assignable to type 'true'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `{ok:false,code:500}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-012 --- Get arguments for a dynamically constructed worker

**question_id:** `lab-ts-utility-types-012`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Get arguments for a dynamically constructed worker. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = ConstructorParameters<new(name:string,size:number)=>object>;
const first: Target = ["thumbnail",4];
const second: Target = ["thumbnail"];
```

**Answer**

The **first** initializer passes. The extracted tuple reflects the constructor parameters rather than the properties of a constructed object.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = ConstructorParameters<new(name:string,size:number)=>object>;
const accepted: Target = ["thumbnail",4];
// @ts-expect-error — incompatible initializer
const rejected: Target = ["thumbnail"];
```

**Compiler feedback without the directive.** `Type '[string]' is not assignable to type '[name: string, size: number]'.   Source has 1 element(s) but target requires 2.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `["thumbnail"]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-013 --- Accept a constructed URL rather than its constructor

**question_id:** `lab-ts-utility-types-013`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Accept a constructed URL rather than its constructor. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = InstanceType<typeof URL>;
const first: Target = new URL("https://example.org");
const second: Target = URL;
```

**Answer**

The **first** initializer passes. InstanceType projects the instance side and the class value itself exposes static construction behavior.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2740 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = InstanceType<typeof URL>;
const accepted: Target = new URL("https://example.org");
// @ts-expect-error — incompatible initializer
const rejected: Target = URL;
```

**Compiler feedback without the directive.** `Type '{ new (url: string | URL, base?: string | URL | undefined): URL; prototype: URL; canParse(url: string | URL, base?: string | URL | undefined): boolean; createObjectURL(obj: Blob | MediaSource): string; parse(url: string | URL, base?: string | ... 1 more ... | undefined): URL | null; revokeObjectURL(url: string): voi...' is missing the following properties from type 'URL': hash, host, hostname, href, and 9 more.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `URL` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-014 --- Unwrap the result of a nested asynchronous operation

**question_id:** `lab-ts-utility-types-014`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Unwrap the result of a nested asynchronous operation. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Awaited<Promise<Promise<number>>>;
const first: Target = Promise.resolve(1);
const second: Target = 1;
```

**Answer**

The **second** initializer passes. Recursive unwrapping models the final resolved value even when the declaration contains multiple promise layers.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Awaited<Promise<Promise<number>>>;
const accepted: Target = 1;
// @ts-expect-error — incompatible initializer
const rejected: Target = Promise.resolve(1);
```

**Compiler feedback without the directive.** `Type 'Promise<number>' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `Promise.resolve(1)` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-015 --- Recover the receiver type of a method callback

**question_id:** `lab-ts-utility-types-015`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Recover the receiver type of a method callback. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = ThisParameterType<(this:{id:number},n:number)=>void>;
const first: Target = {n:4};
const second: Target = {id:4};
```

**Answer**

The **second** initializer passes. The explicit this parameter describes the receiver independently from ordinary call arguments.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2353 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = ThisParameterType<(this:{id:number},n:number)=>void>;
const accepted: Target = {id:4};
// @ts-expect-error — incompatible initializer
const rejected: Target = {n:4};
```

**Compiler feedback without the directive.** `Object literal may only specify known properties, and 'n' does not exist in type '{ id: number; }'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `{n:4}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-utility-types-016 --- Create a callable signature for a bound formatter

**question_id:** `lab-ts-utility-types-016`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Create a callable signature for a bound formatter. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = OmitThisParameter<(this:Date,n:number)=>string>;
const first: Target = n=>String(n);
const second: Target = (s:string)=>s;
```

**Answer**

The **first** initializer passes. Removing this leaves the original numeric argument and string return requirement in place.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = OmitThisParameter<(this:Date,n:number)=>string>;
const accepted: Target = n=>String(n);
// @ts-expect-error — incompatible initializer
const rejected: Target = (s:string)=>s;
```

**Compiler feedback without the directive.** `Type '(s: string) => string' is not assignable to type '(n: number) => string'.   Types of parameters 's' and 'n' are incompatible.     Type 'number' is not assignable to type 'string'.`

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript, TypeScript utility types, strict mode`

**Follow-ups:**

- What is the smallest change to `(s:string)=>s` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?


## lab-ts-utility-types-incident-01 --- A patch type permits changing an invoice ID

**question_id:** `lab-ts-utility-types-incident-01`\
**topic_id:** `lab-ts-utility-types`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A patch type permits changing an invoice ID. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
type Patch=Partial<Invoice>;
```

**Answer**

**What happens.** `Partial<Invoice>` makes *every* property optional, including `id`, `customerId` and `total`. A patch object `{ id: 'other-invoice' }` type-checks, so client code can attempt to change fields that must never be edited, and the type gives a false sense of safety.

**Fix.** List what is editable, then make it optional: `type Patch = Partial<Pick<Invoice, 'memo' | 'due'>>`. Now `{ id: 'x' }` is a compile error (excess property check on object literals), while `{ memo: 'paid' }` is allowed.

**Watch for.** Types don't exist at runtime, so the server must validate and whitelist fields too. Excess property checks only apply to fresh object literals, not to variables of a wider type, which is another reason for runtime validation. `Omit<Invoice, 'id'>` is a blacklist and silently allows new fields added to `Invoice` later, while `Pick` is a whitelist. The check: a type test (`// @ts-expect-error` on `const p: Patch = { id: 'x' }`) that fails the build if the type becomes permissive again.

**Real-world example** — corrected fragment

```typescript
type Patch=Partial<Pick<Invoice,'memo'|'due'>>;
```

**Regression check** — Reject an object literal containing only id. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

**Keywords:** `TypeScript utility types practice, scenario, changing, invoice`

**Follow-ups:**

- What changes if the object comes from an untyped client?
- How would you migrate callers that rely on the old contract?

# TOPIC --- Mapped types practice
**topic_id:** `lab-ts-mapped-types`
**priority:** `Strong`

## lab-ts-mapped-types-001 --- Make an optional error bag from required form keys

**question_id:** `lab-ts-mapped-types-001`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Make an optional error bag from required form keys. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {[K in "email"|"phone"]?:string[]};
const first: Target = {phone:["invalid"]};
const second: Target = {email:"invalid"};
```

**Answer**

The **first** initializer passes. The optional marker permits absent fields but each present field must hold a list of messages.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {[K in "email"|"phone"]?:string[]};
const accepted: Target = {phone:["invalid"]};
// @ts-expect-error — incompatible initializer
const rejected: Target = {email:"invalid"};
```

**Compiler feedback without the directive.** `Type 'string' is not assignable to type 'string[]'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{email:"invalid"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-mapped-types-002 --- Remove readonly modifiers from a captured field

**question_id:** `lab-ts-mapped-types-002`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Remove readonly modifiers from a captured field. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {-readonly [K in keyof {readonly id:1}]:{readonly id:1}[K]};
const first: Target = {id:2};
const second: Target = {id:1};
```

**Answer**

The **second** initializer passes. Removing the write restriction does not widen a literal value type.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {-readonly [K in keyof {readonly id:1}]:{readonly id:1}[K]};
const accepted: Target = {id:1};
// @ts-expect-error — incompatible initializer
const rejected: Target = {id:2};
```

**Compiler feedback without the directive.** `Type '2' is not assignable to type '1'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{id:2}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-mapped-types-003 --- Convert model values to field validators

**question_id:** `lab-ts-mapped-types-003`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Convert model values to field validators. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User]:(v:User[K])=>boolean};
const first: Target = {id:n=>n>0,name:s=>s.length>0};
const second: Target = {id:(s:string)=>true,name:s=>true};
```

**Answer**

The **first** initializer passes. Indexed access connects each function parameter to the value type of its own property.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User]:(v:User[K])=>boolean};
const accepted: Target = {id:n=>n>0,name:s=>s.length>0};
// @ts-expect-error — incompatible initializer
const rejected: Target = {id:(s:string)=>true,name:s=>true};
```

**Compiler feedback without the directive.** `Type '(s: string) => true' is not assignable to type '(v: number) => boolean'.   Types of parameters 's' and 'v' are incompatible.     Type 'number' is not assignable to type 'string'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{id:(s:string)=>true,name:s=>true}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-mapped-types-004 --- Filter nonstring keys from a payload schema

**question_id:** `lab-ts-mapped-types-004`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Filter nonstring keys from a payload schema. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User as User[K] extends string?K:never]:User[K]};
const first: Target = {id:1};
const second: Target = {name:"A"};
```

**Answer**

The **second** initializer passes. Mapping a key to never removes it from the resulting object while the name key survives.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2353 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User as User[K] extends string?K:never]:User[K]};
const accepted: Target = {name:"A"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {id:1};
```

**Compiler feedback without the directive.** `Object literal may only specify known properties, and 'id' does not exist in type 'Target'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{id:1}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-mapped-types-005 --- Prefix every selector with a getter name

**question_id:** `lab-ts-mapped-types-005`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Prefix every selector with a getter name. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User as `get${Capitalize<K>}`]:()=>User[K]};
const first: Target = {id:()=>1,name:()=>"A"};
const second: Target = {getId:()=>1,getName:()=>"A"};
```

**Answer**

The **second** initializer passes. The as clause creates new keys and each return type still refers to the original property.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2353 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User as `get${Capitalize<K>}`]:()=>User[K]};
const accepted: Target = {getId:()=>1,getName:()=>"A"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {id:()=>1,name:()=>"A"};
```

**Compiler feedback without the directive.** `Object literal may only specify known properties, and 'id' does not exist in type 'Target'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{id:()=>1,name:()=>"A"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-mapped-types-006 --- Build a boolean permission matrix from event names

**question_id:** `lab-ts-mapped-types-006`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Build a boolean permission matrix from event names. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {[K in "view"|"edit" as `can${Capitalize<K>}`]:boolean};
const first: Target = {canView:true,canEdit:false};
const second: Target = {canView:true,canEdit:0};
```

**Answer**

The **first** initializer passes. Renamed permission fields remain required and the Boolean type excludes numeric flags.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {[K in "view"|"edit" as `can${Capitalize<K>}`]:boolean};
const accepted: Target = {canView:true,canEdit:false};
// @ts-expect-error — incompatible initializer
const rejected: Target = {canView:true,canEdit:0};
```

**Compiler feedback without the directive.** `Type 'number' is not assignable to type 'boolean'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{canView:true,canEdit:0}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-mapped-types-007 --- Group discriminated events by handler key

**question_id:** `lab-ts-mapped-types-007`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Group discriminated events by handler key. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type EventRow = { kind: "add"; id: number }
  | { kind: "drop"; reason: string };
type Target = {[E in EventRow as E["kind"]]:(e:E)=>void};
const first: Target = {add:e=>e.reason,drop:e=>e.id};
const second: Target = {add:e=>e.id,drop:e=>e.reason};
```

**Answer**

The **second** initializer passes. Iterating over the event union retains the specific payload associated with each discriminator.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2339 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type EventRow = { kind: "add"; id: number }
  | { kind: "drop"; reason: string };
type Target = {[E in EventRow as E["kind"]]:(e:E)=>void};
const accepted: Target = {add:e=>e.id,drop:e=>e.reason};
// @ts-expect-error — incompatible initializer
const rejected: Target = {add:e=>e.reason,drop:e=>e.id};
```

**Compiler feedback without the directive.** `Property 'reason' does not exist on type '{ kind: "add"; id: number; }'.` `Property 'id' does not exist on type '{ kind: "drop"; reason: string; }'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{add:e=>e.reason,drop:e=>e.id}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-mapped-types-008 --- Transform a concrete schema into nullable storage columns

**question_id:** `lab-ts-mapped-types-008`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Transform a concrete schema into nullable storage columns. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User]:User[K]|null};
const first: Target = {name:null};
const second: Target = {id:null,name:"A"};
```

**Answer**

The **second** initializer passes. Allowing null in a property value does not make the property itself optional.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2741 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User]:User[K]|null};
const accepted: Target = {id:null,name:"A"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {name:null};
```

**Compiler feedback without the directive.** `Property 'id' is missing in type '{ name: null; }' but required in type 'Target'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{name:null}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-mapped-types-009 --- Turn every field into a change record preserving its own type

**question_id:** `lab-ts-mapped-types-009`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Turn every field into a change record preserving its own type. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User]:[User[K],User[K]]};
const first: Target = {id:[1,2],name:["a","b"]};
const second: Target = {id:[1,"2"],name:["a","b"]};
```

**Answer**

The **first** initializer passes. Both positions of a change tuple refer to the same field type and cannot drift independently.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = {[K in keyof User]:[User[K],User[K]]};
const accepted: Target = {id:[1,2],name:["a","b"]};
// @ts-expect-error — incompatible initializer
const rejected: Target = {id:[1,"2"],name:["a","b"]};
```

**Compiler feedback without the directive.** `Type 'string' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{id:[1,"2"],name:["a","b"]}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-mapped-types-010 --- Expose only writable operations under uppercase keys

**question_id:** `lab-ts-mapped-types-010`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Expose only writable operations under uppercase keys. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {[K in "put"|"post" as Uppercase<K>]:K};
const first: Target = {PUT:"PUT",POST:"POST"};
const second: Target = {PUT:"put",POST:"post"};
```

**Answer**

The **second** initializer passes. Key transformation affects the names on the left but the value expression is still the original lowercase union member.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {[K in "put"|"post" as Uppercase<K>]:K};
const accepted: Target = {PUT:"put",POST:"post"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {PUT:"PUT",POST:"POST"};
```

**Compiler feedback without the directive.** `Type '"PUT"' is not assignable to type '"put"'.` `Type '"POST"' is not assignable to type '"post"'.`

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `TypeScript, Mapped types, strict mode`

**Follow-ups:**

- What is the smallest change to `{PUT:"PUT",POST:"POST"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?


## lab-ts-mapped-types-incident-01 --- A supposedly complete form still allows missing values

**question_id:** `lab-ts-mapped-types-incident-01`\
**topic_id:** `lab-ts-mapped-types`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A supposedly complete form still allows missing values. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
type Fields<T>={[K in keyof T]:string};
```

**Answer**

**What happens.** A mapped type over `keyof T` is *homomorphic*: it keeps the `?` and `readonly` modifiers of the original properties. If `T` has `middleName?: string`, `Fields<T>` still has `middleName?: string`, so a "complete" form object can omit it and the compiler doesn't complain.

**Fix.** Remove optionality explicitly with the `-?` modifier: `type Fields<T> = { [K in keyof T]-?: string }`. Every key is now required. Use `-readonly` similarly to remove `readonly`, or `+?` to add optionality. The built-in `Required<T>` is `{ [K in keyof T]-?: T[K] }`.

**Watch for.** With `exactOptionalPropertyTypes` off, `-?` also removes `undefined` from the property type that came from `?`. Check that's the intended behaviour. The check: a type test where `const f: Fields<{ a?: number }> = {}` is marked `// @ts-expect-error`.

**Real-world example** — corrected fragment

```typescript
type Fields<T>={[K in keyof T]-?:string};
```

**Regression check** — Map an optional email and require it. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — Mapped types](https://www.typescriptlang.org/docs/handbook/2/mapped-types.html)

**Keywords:** `Mapped types practice, scenario, missing, values`

**Follow-ups:**

- What changes if a field explicitly includes undefined?
- How would you migrate callers that rely on the old contract?

# TOPIC --- Template literal types practice
**topic_id:** `lab-ts-template-literal-types`
**priority:** `Strong`

## lab-ts-template-literal-types-001 --- Constrain an event channel to a resource and action pair

**question_id:** `lab-ts-template-literal-types-001`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Constrain an event channel to a resource and action pair. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = `${"user"|"order"}:${"open"|"close"}`;
const first: Target = "order:open";
const second: Target = "open:order";
```

**Answer**

The **first** initializer passes. The template expands both unions in fixed positions and the separator is part of every accepted spelling.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = `${"user"|"order"}:${"open"|"close"}`;
const accepted: Target = "order:open";
// @ts-expect-error — incompatible initializer
const rejected: Target = "open:order";
```

**Compiler feedback without the directive.** `Type '"open:order"' is not assignable to type '"user:open" | "user:close" | "order:open" | "order:close"'.`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `"open:order"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-template-literal-types-002 --- Enforce a leading slash before a dynamic path

**question_id:** `lab-ts-template-literal-types-002`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Enforce a leading slash before a dynamic path. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = `/${string}`;
const first: Target = "/";
const second: Target = "orders";
```

**Answer**

The **first** initializer passes. The string placeholder can match the empty string but the fixed slash is mandatory.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = `/${string}`;
const accepted: Target = "/";
// @ts-expect-error — incompatible initializer
const rejected: Target = "orders";
```

**Compiler feedback without the directive.** `Type '"orders"' is not assignable to type ''/${string}''.`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `"orders"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-template-literal-types-003 --- Admit only numeric pixel measurements

**question_id:** `lab-ts-template-literal-types-003`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Admit only numeric pixel measurements. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = `${number}px`;
const first: Target = "auto";
const second: Target = "-1.5px";
```

**Answer**

The **second** initializer passes. The numeric placeholder admits signed decimals and the suffix is fixed to pixels.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = `${number}px`;
const accepted: Target = "-1.5px";
// @ts-expect-error — incompatible initializer
const rejected: Target = "auto";
```

**Compiler feedback without the directive.** `Type '"auto"' is not assignable to type ''${number}px''.`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `"auto"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-template-literal-types-004 --- Derive change notifications from model properties

**question_id:** `lab-ts-template-literal-types-004`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Derive change notifications from model properties. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = `${keyof User}Changed`;
const first: Target = "userChanged";
const second: Target = "idChanged";
```

**Answer**

The **second** initializer passes. The prefix must be an existing property name and the exact suffix is case sensitive.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = `${keyof User}Changed`;
const accepted: Target = "idChanged";
// @ts-expect-error — incompatible initializer
const rejected: Target = "userChanged";
```

**Compiler feedback without the directive.** `Type '"userChanged"' is not assignable to type '"nameChanged" | "idChanged"'.`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `"userChanged"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-template-literal-types-005 --- Normalize an environment constant at type level

**question_id:** `lab-ts-template-literal-types-005`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Normalize an environment constant at type level. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Uppercase<"prod"|"dev">;
const first: Target = "PROD";
const second: Target = "Prod";
```

**Answer**

The **first** initializer passes. The intrinsic applies to every character of each literal member and performs no runtime transformation.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2820 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Uppercase<"prod"|"dev">;
const accepted: Target = "PROD";
// @ts-expect-error — incompatible initializer
const rejected: Target = "Prod";
```

**Compiler feedback without the directive.** `Type '"Prod"' is not assignable to type '"PROD" | "DEV"'. Did you mean '"PROD"'?`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `"Prod"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-template-literal-types-006 --- Produce a lower-cased HTTP header vocabulary

**question_id:** `lab-ts-template-literal-types-006`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Produce a lower-cased HTTP header vocabulary. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Lowercase<"X-Trace"|"ETag">;
const first: Target = "etag";
const second: Target = "eTag";
```

**Answer**

The **first** initializer passes. Acronyms are fully lowercased rather than converted to camel case.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2820 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Lowercase<"X-Trace"|"ETag">;
const accepted: Target = "etag";
// @ts-expect-error — incompatible initializer
const rejected: Target = "eTag";
```

**Compiler feedback without the directive.** `Type '"eTag"' is not assignable to type '"x-trace" | "etag"'. Did you mean '"etag"'?`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `"eTag"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-template-literal-types-007 --- Build setter names from a union of configuration keys

**question_id:** `lab-ts-template-literal-types-007`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Build setter names from a union of configuration keys. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = `set${Capitalize<"host"|"port">}`;
const first: Target = "setport";
const second: Target = "setPort";
```

**Answer**

The **second** initializer passes. Capitalize changes the initial character of each source key before the prefix is inserted.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2820 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = `set${Capitalize<"host"|"port">}`;
const accepted: Target = "setPort";
// @ts-expect-error — incompatible initializer
const rejected: Target = "setport";
```

**Compiler feedback without the directive.** `Type '"setport"' is not assignable to type '"setHost" | "setPort"'. Did you mean '"setPort"'?`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `"setport"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-template-literal-types-008 --- Convert a class-style name into a registry token

**question_id:** `lab-ts-template-literal-types-008`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Convert a class-style name into a registry token. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Uncapitalize<"URLReader">;
const first: Target = "uRLReader";
const second: Target = "urlReader";
```

**Answer**

The **first** initializer passes. Only the first character changes and an initial acronym does not receive special treatment.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Uncapitalize<"URLReader">;
const accepted: Target = "uRLReader";
// @ts-expect-error — incompatible initializer
const rejected: Target = "urlReader";
```

**Compiler feedback without the directive.** `Type '"urlReader"' is not assignable to type '"uRLReader"'.`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `"urlReader"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-template-literal-types-009 --- Restrict a status line to a known numeric prefix and explanatory text

**question_id:** `lab-ts-template-literal-types-009`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Restrict a status line to a known numeric prefix and explanatory text. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = `${200|404} ${string}`;
const first: Target = "404missing";
const second: Target = "404 missing";
```

**Answer**

The **second** initializer passes. The required space belongs to the template itself even though the trailing text can be empty.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = `${200|404} ${string}`;
const accepted: Target = "404 missing";
// @ts-expect-error — incompatible initializer
const rejected: Target = "404missing";
```

**Compiler feedback without the directive.** `Type '"404missing"' is not assignable to type ''200 ${string}' | '404 ${string}''.`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `"404missing"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-template-literal-types-010 --- Extract a final route parameter from a fixed route pattern

**question_id:** `lab-ts-template-literal-types-010`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Extract a final route parameter from a fixed route pattern. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = "/orders/:orderId" extends `${string}:${infer Key}`?Key:never;
const first: Target = ":orderId";
const second: Target = "orderId";
```

**Answer**

The **second** initializer passes. The fixed colon is consumed by the match and only the text to its right enters the inferred key.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = "/orders/:orderId" extends `${string}:${infer Key}`?Key:never;
const accepted: Target = "orderId";
// @ts-expect-error — incompatible initializer
const rejected: Target = ":orderId";
```

**Compiler feedback without the directive.** `Type '":orderId"' is not assignable to type '"orderId"'.`

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `TypeScript, Template literal types, strict mode`

**Follow-ups:**

- What is the smallest change to `":orderId"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?


## lab-ts-template-literal-types-incident-01 --- A subscriber accepts misspelled event names

**question_id:** `lab-ts-template-literal-types-incident-01`\
**topic_id:** `lab-ts-template-literal-types`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A subscriber accepts misspelled event names. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
type EventName=string;
```

**Answer**

**What happens.** `type EventName = string` accepts anything, so `subscribe('nameChagned', ...)` compiles and the handler never fires because no such event is ever emitted. Typos in event names are found only at runtime, if at all.

**Fix.** Derive the valid names from the model with a template literal type: ``type EventName = `${keyof Model & string}Changed` ``. For a model with `name` and `email` this is exactly `'nameChanged' | 'emailChanged'`, and it updates automatically when the model changes. The `& string` excludes number and symbol keys.

**Watch for.** You can map each event name to its payload type too, for example `{ [K in keyof Model & string as `${K}Changed`]: Model[K] }`, so handlers receive correctly typed values. Runtime strings coming from outside (config, messages) still need validation. The check: `// @ts-expect-error` on `subscribe('nameChagned')`, and `subscribe('nameChanged')` compiles.

**Real-world example** — corrected fragment

```typescript
type EventName=`${keyof Model & string}Changed`;
```

**Regression check** — Reject nameChange and accept nameChanged. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)

**Keywords:** `Template literal types practice, scenario, event, names`

**Follow-ups:**

- What changes if some model keys are symbols?
- How would you migrate callers that rely on the old contract?

# TOPIC --- Indexed access practice
**topic_id:** `lab-ts-indexed-access-types`
**priority:** `Strong`

## lab-ts-indexed-access-types-001 --- Select the union of values in a heterogeneous tuple

**question_id:** `lab-ts-indexed-access-types-001`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Select the union of values in a heterogeneous tuple. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = [1,"ready",true][number];
const first: Target = "ready";
const second: Target = false;
```

**Answer**

The **first** initializer passes. Indexing with number combines the declared element types without widening their individual literal values.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = [1,"ready",true][number];
const accepted: Target = "ready";
// @ts-expect-error — incompatible initializer
const rejected: Target = false;
```

**Compiler feedback without the directive.** `Type 'false' is not assignable to type 'true | 1 | "ready"'.`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `false` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-indexed-access-types-002 --- Model a single row from a readonly response array

**question_id:** `lab-ts-indexed-access-types-002`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Model a single row from a readonly response array. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = ReadonlyArray<User>[number];
const first: Target = [{id:1,name:"A"}];
const second: Target = {id:1,name:"A"};
```

**Answer**

The **second** initializer passes. A numeric index extracts the element type and removes the surrounding array layer.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2739 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = ReadonlyArray<User>[number];
const accepted: Target = {id:1,name:"A"};
// @ts-expect-error — incompatible initializer
const rejected: Target = [{id:1,name:"A"}];
```

**Compiler feedback without the directive.** `Type '{ id: number; name: string; }[]' is missing the following properties from type 'User': id, name`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `[{id:1,name:"A"}]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-indexed-access-types-003 --- Follow nested keys to a single profile field

**question_id:** `lab-ts-indexed-access-types-003`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Follow nested keys to a single profile field. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = {data:{profile:User}}["data"]["profile"]["name"];
const first: Target = {name:"Ana"};
const second: Target = "Ana";
```

**Answer**

The **second** initializer passes. Each indexed access consumes exactly one level and the final property type is string.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = {data:{profile:User}}["data"]["profile"]["name"];
const accepted: Target = "Ana";
// @ts-expect-error — incompatible initializer
const rejected: Target = {name:"Ana"};
```

**Compiler feedback without the directive.** `Type '{ name: string; }' is not assignable to type 'string'.`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `{name:"Ana"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-indexed-access-types-004 --- Select a tuple position while preserving a numeric literal

**question_id:** `lab-ts-indexed-access-types-004`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Select a tuple position while preserving a numeric literal. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = (readonly ["GET",200])[1];
const first: Target = 200;
const second: Target = 201;
```

**Answer**

The **first** initializer passes. The literal index selects the second element exactly rather than the union of the whole tuple.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = (readonly ["GET",200])[1];
const accepted: Target = 200;
// @ts-expect-error — incompatible initializer
const rejected: Target = 201;
```

**Compiler feedback without the directive.** `Type '201' is not assignable to type '200'.`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `201` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-indexed-access-types-005 --- Derive allowed response codes from a dictionary of endpoints

**question_id:** `lab-ts-indexed-access-types-005`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Derive allowed response codes from a dictionary of endpoints. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {read:{code:200};save:{code:201}}["read"|"save"]["code"];
const first: Target = 204;
const second: Target = 201;
```

**Answer**

The **second** initializer passes. The key union selects two response shapes and indexing their shared property yields the two permitted codes.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {read:{code:200};save:{code:201}}["read"|"save"]["code"];
const accepted: Target = 201;
// @ts-expect-error — incompatible initializer
const rejected: Target = 204;
```

**Compiler feedback without the directive.** `Type '204' is not assignable to type '200 | 201'.`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `204` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-indexed-access-types-006 --- Read the discriminator union of a typed event

**question_id:** `lab-ts-indexed-access-types-006`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Read the discriminator union of a typed event. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type EventRow = { kind: "add"; id: number }
  | { kind: "drop"; reason: string };
type Target = EventRow["kind"];
const first: Target = "drop";
const second: Target = "delete";
```

**Answer**

The **first** initializer passes. Both event variants expose kind so the lookup yields a union of their literal discriminator values.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type EventRow = { kind: "add"; id: number }
  | { kind: "drop"; reason: string };
type Target = EventRow["kind"];
const accepted: Target = "drop";
// @ts-expect-error — incompatible initializer
const rejected: Target = "delete";
```

**Compiler feedback without the directive.** `Type '"delete"' is not assignable to type '"add" | "drop"'.`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `"delete"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-indexed-access-types-007 --- Use an optional property as a standalone type

**question_id:** `lab-ts-indexed-access-types-007`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Use an optional property as a standalone type. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {note?:string}["note"];
const first: Target = undefined;
const second: Target = null;
```

**Answer**

The **first** initializer passes. An optional property can read as undefined and strict null checking keeps null separate.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {note?:string}["note"];
const accepted: Target = undefined;
// @ts-expect-error — incompatible initializer
const rejected: Target = null;
```

**Compiler feedback without the directive.** `Type 'null' is not assignable to type 'string | undefined'.`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `null` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-indexed-access-types-008 --- Derive the parameters of a named service method

**question_id:** `lab-ts-indexed-access-types-008`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Derive the parameters of a named service method. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = Parameters<{save:(u:User)=>void}["save"]>[0];
const first: Target = {id:9};
const second: Target = {id:9,name:"Q"};
```

**Answer**

The **second** initializer passes. Extracting the method first and indexing its parameter tuple recovers the complete input contract.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2741 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = Parameters<{save:(u:User)=>void}["save"]>[0];
const accepted: Target = {id:9,name:"Q"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {id:9};
```

**Compiler feedback without the directive.** `Property 'name' is missing in type '{ id: number; }' but required in type 'User'.`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `{id:9}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-indexed-access-types-009 --- Get a scalar cell type from a matrix

**question_id:** `lab-ts-indexed-access-types-009`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Get a scalar cell type from a matrix. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = number[][][number][number];
const first: Target = [4];
const second: Target = 4;
```

**Answer**

The **second** initializer passes. Each numeric index strips one array dimension so a full row no longer satisfies the cell type.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = number[][][number][number];
const accepted: Target = 4;
// @ts-expect-error — incompatible initializer
const rejected: Target = [4];
```

**Compiler feedback without the directive.** `Type 'number[]' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `[4]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-indexed-access-types-010 --- Model an indexed tuple with a variable-length tail

**question_id:** `lab-ts-indexed-access-types-010`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Model an indexed tuple with a variable-length tail. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = [string,...number[]][number];
const first: Target = 42;
const second: Target = true;
```

**Answer**

The **first** initializer passes. The union includes the required string head and every possible numeric tail entry.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = [string,...number[]][number];
const accepted: Target = 42;
// @ts-expect-error — incompatible initializer
const rejected: Target = true;
```

**Compiler feedback without the directive.** `Type 'boolean' is not assignable to type 'string | number'.`

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `TypeScript, Indexed access, strict mode`

**Follow-ups:**

- What is the smallest change to `true` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?


## lab-ts-indexed-access-types-incident-01 --- A copied status union drifts from its model

**question_id:** `lab-ts-indexed-access-types-incident-01`\
**topic_id:** `lab-ts-indexed-access-types`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A copied status union drifts from its model. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
type Status='new'|'done';
```

**Answer**

**What happens.** `Status` is a hand-written copy of the values allowed in `Job['status']`. When someone adds `'paused'` to the job model, the copy isn't updated, so functions typed with `Status` reject or mishandle paused jobs, while both types still compile.

**Fix.** Derive the type from its single source of truth: `type Status = Job['status']`. Indexed access types always match the model. If the values are also needed at runtime, define them once as a `const` array (`const STATUSES = ['new', 'paused', 'done'] as const`) and derive the type with `typeof STATUSES[number]`.

**Watch for.** Use exhaustive `switch` statements with a `never` check in the `default` branch, so adding a status produces compile errors everywhere a case is missing. The check: add `'paused'` to `Job` and confirm the switch without a paused case fails to compile.

**Real-world example** — corrected fragment

```typescript
type Status=Job['status'];
```

**Regression check** — Add paused to Job and assign it. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — Indexed access](https://www.typescriptlang.org/docs/handbook/2/indexed-access-types.html)

**Keywords:** `Indexed access practice, scenario, from, model`

**Follow-ups:**

- What changes if status itself is optional?
- How would you migrate callers that rely on the old contract?

# TOPIC --- Conditional types practice
**topic_id:** `lab-ts-conditional-types`
**priority:** `Strong`

## lab-ts-conditional-types-001 --- Infer the payload of an array result

**question_id:** `lab-ts-conditional-types-001`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Infer the payload of an array result. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = User[] extends Array<infer T>?T:never;
const first: Target = {id:2,name:"B"};
const second: Target = [];
```

**Answer**

The **first** initializer passes. The inferred variable captures one array member and the result no longer carries the collection wrapper.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2739 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = User[] extends Array<infer T>?T:never;
const accepted: Target = {id:2,name:"B"};
// @ts-expect-error — incompatible initializer
const rejected: Target = [];
```

**Compiler feedback without the directive.** `Type 'never[]' is missing the following properties from type 'User': id, name`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `[]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-conditional-types-002 --- Filter a mixed union with a distributive condition

**question_id:** `lab-ts-conditional-types-002`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Filter a mixed union with a distributive condition. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type StringsOnly<T> = T extends string ? T : never;
type Target = StringsOnly<"a"|2|"b">;
const first: Target = 2;
const second: Target = "b";
```

**Answer**

The **second** initializer passes. A naked type parameter distributes the conditional over union members and the rejected branch disappears as never.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type StringsOnly<T> = T extends string ? T : never;
type Target = StringsOnly<"a"|2|"b">;
const accepted: Target = "b";
// @ts-expect-error — incompatible initializer
const rejected: Target = 2;
```

**Compiler feedback without the directive.** `Type '2' is not assignable to type 'Target'.`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `2` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-conditional-types-003 --- Require every union member to satisfy a condition

**question_id:** `lab-ts-conditional-types-003`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Require every union member to satisfy a condition. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = [1|"a"] extends [number]?true:false;
const first: Target = false;
const second: Target = true;
```

**Answer**

The **first** initializer passes. Wrapping both operands in tuples prevents individual members from passing independently.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = [1|"a"] extends [number]?true:false;
const accepted: Target = false;
// @ts-expect-error — incompatible initializer
const rejected: Target = true;
```

**Compiler feedback without the directive.** `Type 'true' is not assignable to type 'false'.`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `true` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-conditional-types-004 --- Infer the tail after removing a fixed tuple header

**question_id:** `lab-ts-conditional-types-004`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Infer the tail after removing a fixed tuple header. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = [string,number,boolean] extends [unknown,...infer R]?R:never;
const first: Target = ["a",3,false];
const second: Target = [3,false];
```

**Answer**

The **second** initializer passes. The leading element is consumed separately and the rest inference retains the remaining positions.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = [string,number,boolean] extends [unknown,...infer R]?R:never;
const accepted: Target = [3,false];
// @ts-expect-error — incompatible initializer
const rejected: Target = ["a",3,false];
```

**Compiler feedback without the directive.** `Type 'string' is not assignable to type 'number'.` `Type 'number' is not assignable to type 'boolean'.`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `["a",3,false]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-conditional-types-005 --- Select the first argument from a callback signature

**question_id:** `lab-ts-conditional-types-005`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Select the first argument from a callback signature. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = ((v:number)=>void) extends (v:infer V)=>void?V:never;
const first: Target = "5";
const second: Target = 5;
```

**Answer**

The **second** initializer passes. Inference binds V to the accepted parameter type rather than the return type.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = ((v:number)=>void) extends (v:infer V)=>void?V:never;
const accepted: Target = 5;
// @ts-expect-error — incompatible initializer
const rejected: Target = "5";
```

**Compiler feedback without the directive.** `Type 'string' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `"5"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-conditional-types-006 --- Separate missing fields from required fields by structural compatibility

**question_id:** `lab-ts-conditional-types-006`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Separate missing fields from required fields by structural compatibility. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {} extends Pick<{id:number;tag?:string},"tag">?"optional":"required";
const first: Target = "optional";
const second: Target = "required";
```

**Answer**

The **first** initializer passes. The empty object satisfies an object containing only an optional key so the true branch wins.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {} extends Pick<{id:number;tag?:string},"tag">?"optional":"required";
const accepted: Target = "optional";
// @ts-expect-error — incompatible initializer
const rejected: Target = "required";
```

**Compiler feedback without the directive.** `Type '"required"' is not assignable to type '"optional"'.`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `"required"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-conditional-types-007 --- Detect whether a literal path ends in a file extension

**question_id:** `lab-ts-conditional-types-007`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Detect whether a literal path ends in a file extension. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = "readme.md" extends `${string}.${infer Ext}`?Ext:never;
const first: Target = ".md";
const second: Target = "md";
```

**Answer**

The **second** initializer passes. The literal dot is a boundary and the inferred result contains only the following suffix.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = "readme.md" extends `${string}.${infer Ext}`?Ext:never;
const accepted: Target = "md";
// @ts-expect-error — incompatible initializer
const rejected: Target = ".md";
```

**Compiler feedback without the directive.** `Type '".md"' is not assignable to type '"md"'.`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `".md"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-conditional-types-008 --- Choose a success payload from a discriminated response

**question_id:** `lab-ts-conditional-types-008`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Choose a success payload from a discriminated response. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = Extract<{ok:true;data:User}|{ok:false;error:string},{ok:true}>["data"];
const first: Target = {error:"bad"};
const second: Target = {id:1,name:"x"};
```

**Answer**

The **second** initializer passes. Filtering on a literal discriminator before indexing guarantees that the selected variant declares data.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2353 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = Extract<{ok:true;data:User}|{ok:false;error:string},{ok:true}>["data"];
const accepted: Target = {id:1,name:"x"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {error:"bad"};
```

**Compiler feedback without the directive.** `Object literal may only specify known properties, and 'error' does not exist in type 'User'.`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `{error:"bad"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-conditional-types-009 --- Distinguish an unknown value from an unconstrained string

**question_id:** `lab-ts-conditional-types-009`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Distinguish an unknown value from an unconstrained string. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = unknown extends string?1:0;
const first: Target = 0;
const second: Target = 1;
```

**Answer**

The **first** initializer passes. Unknown may contain nonstrings and therefore does not satisfy a string constraint without narrowing.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = unknown extends string?1:0;
const accepted: Target = 0;
// @ts-expect-error — incompatible initializer
const rejected: Target = 1;
```

**Compiler feedback without the directive.** `Type '1' is not assignable to type '0'.`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `1` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-conditional-types-010 --- Handle an empty union with an explicit never test

**question_id:** `lab-ts-conditional-types-010`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Handle an empty union with an explicit never test. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = [never] extends [never]?"empty":"value";
const first: Target = "value";
const second: Target = "empty";
```

**Answer**

The **second** initializer passes. Tuple wrapping makes the empty-union check evaluate once instead of distributing over zero constituents.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = [never] extends [never]?"empty":"value";
const accepted: Target = "empty";
// @ts-expect-error — incompatible initializer
const rejected: Target = "value";
```

**Compiler feedback without the directive.** `Type '"value"' is not assignable to type '"empty"'.`

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `TypeScript, Conditional types, strict mode`

**Follow-ups:**

- What is the smallest change to `"value"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?


## lab-ts-conditional-types-incident-01 --- A union unexpectedly produces two branch results

**question_id:** `lab-ts-conditional-types-incident-01`\
**topic_id:** `lab-ts-conditional-types`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A union unexpectedly produces two branch results. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
type Check<T>=T extends string?1:0;
```

**Answer**

**What happens.** When a conditional type's checked type is a *naked* type parameter, it distributes over unions: `Check<string | number>` becomes `Check<string> | Check<number>`, which is `1 | 0`. The intent was "is the whole type a string?", which should give `0` for `string | number`.

**Fix.** Wrap both sides in a tuple to turn off distribution: `type Check<T> = [T] extends [string] ? 1 : 0`. Now the union is checked as a whole: `Check<string>` is `1`, and `Check<string | number>` is `0`.

**Watch for.** Distribution is often *wanted* (it's how `Exclude` and `Extract` work), so choose deliberately. `never` is an empty union, so a distributive conditional over `never` gives `never`, while the wrapped version gives the true branch. The check: type tests asserting `Check<string>` is `1`, `Check<string | number>` is `0`, and `Check<'a'>` is `1`.

**Real-world example** — corrected fragment

```typescript
type Check<T>=[T] extends [string]?1:0;
```

**Regression check** — Expect zero for string or number. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — Conditional types](https://www.typescriptlang.org/docs/handbook/2/conditional-types.html)

**Keywords:** `Conditional types practice, scenario, branch, results`

**Follow-ups:**

- What changes if the type argument is never?
- How would you migrate callers that rely on the old contract?

# TOPIC --- Function contracts practice
**topic_id:** `lab-ts-functions`
**priority:** `Strong`

## lab-ts-functions-001 --- Assign a callback that ignores extra supplied parameters

**question_id:** `lab-ts-functions-001`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Assign a callback that ignores extra supplied parameters. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = (value:number,index:number)=>number;
const first: Target = v=>v*2;
const second: Target = (v,i,extra:number)=>extra;
```

**Answer**

The **first** initializer passes. A callback can ignore arguments but cannot require a third argument that the caller never promised.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. Because the three-parameter function no longer matches the contextual type, `v` and `i` also report TS7006 (implicit `any`). If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = (value:number,index:number)=>number;
const accepted: Target = v=>v*2;
// @ts-expect-error — incompatible initializer
const rejected: Target = (v,i,extra:number)=>extra;
```

**Compiler feedback without the directive.** `Type '(v: any, i: any, extra: number) => number' is not assignable to type 'Target'.   Target signature provides too few arguments. Expected 3 or more, but got 2.` `Parameter 'v' implicitly has an 'any' type.` `Parameter 'i' implicitly has an 'any' type.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `(v,i,extra:number)=>extra` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-functions-002 --- Accept a specific function under a void-return callback contract

**question_id:** `lab-ts-functions-002`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Accept a specific function under a void-return callback contract. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = ()=>void;
const first: Target = ()=>42;
const second: Target = 42;
```

**Answer**

The **first** initializer passes. The caller ignores returned values but still requires a callable expression.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = ()=>void;
const accepted: Target = ()=>42;
// @ts-expect-error — incompatible initializer
const rejected: Target = 42;
```

**Compiler feedback without the directive.** `Type 'number' is not assignable to type 'Target'.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `42` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-functions-003 --- Guarantee a callback can be invoked with no argument

**question_id:** `lab-ts-functions-003`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Guarantee a callback can be invoked with no argument. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = (value?:number)=>string;
const first: Target = (v:number)=>v.toFixed();
const second: Target = v=>String(v);
```

**Answer**

The **second** initializer passes. A required numeric parameter cannot accept an omitted argument under strict function checking.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = (value?:number)=>string;
const accepted: Target = v=>String(v);
// @ts-expect-error — incompatible initializer
const rejected: Target = (v:number)=>v.toFixed();
```

**Compiler feedback without the directive.** `Type '(v: number) => string' is not assignable to type 'Target'.   Types of parameters 'v' and 'value' are incompatible.     Type 'number | undefined' is not assignable to type 'number'.       Type 'undefined' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `(v:number)=>v.toFixed()` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-functions-004 --- Require an event handler to accept every member of a union

**question_id:** `lab-ts-functions-004`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Require an event handler to accept every member of a union. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type EventRow = { kind: "add"; id: number }
  | { kind: "drop"; reason: string };
type Target = (e:EventRow)=>void;
const first: Target = (e:{kind:"add";id:number})=>e.id;
const second: Target = e=>e.kind;
```

**Answer**

The **second** initializer passes. A narrower parameter would fail when the caller supplies a drop event.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type EventRow = { kind: "add"; id: number }
  | { kind: "drop"; reason: string };
type Target = (e:EventRow)=>void;
const accepted: Target = e=>e.kind;
// @ts-expect-error — incompatible initializer
const rejected: Target = (e:{kind:"add";id:number})=>e.id;
```

**Compiler feedback without the directive.** `Type '(e: { kind: "add"; id: number; }) => number' is not assignable to type 'Target'.   Types of parameters 'e' and 'e' are incompatible.     Type 'EventRow' is not assignable to type '{ kind: "add"; id: number; }'.       Property 'id' is missing in type '{ kind: "drop"; reason: string; }' but required in type '{ kind: "add"; id: number; }'.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `(e:{kind:"add";id:number})=>e.id` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-functions-005 --- Constrain a variadic logger after its message argument

**question_id:** `lab-ts-functions-005`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Constrain a variadic logger after its message argument. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = (message:string,...codes:number[])=>void;
const first: Target = m=>m.length;
const second: Target = (m:string,...codes:string[])=>{};
```

**Answer**

The **first** initializer passes. The rest parameter describes every extra argument and number codes cannot be consumed as strings.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = (message:string,...codes:number[])=>void;
const accepted: Target = m=>m.length;
// @ts-expect-error — incompatible initializer
const rejected: Target = (m:string,...codes:string[])=>{};
```

**Compiler feedback without the directive.** `Type '(m: string, ...codes: string[]) => void' is not assignable to type 'Target'.   Types of parameters 'codes' and 'codes' are incompatible.     Type 'number' is not assignable to type 'string'.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `(m:string,...codes:string[])=>{}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-functions-006 --- Describe a constructor that accepts a serialized date

**question_id:** `lab-ts-functions-006`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Describe a constructor that accepts a serialized date. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = new(value:string)=>Date;
const first: Target = Date;
const second: Target = String;
```

**Answer**

The **first** initializer passes. The constructed instance must have Date members even if another constructor accepts the same input.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = new(value:string)=>Date;
const accepted: Target = Date;
// @ts-expect-error — incompatible initializer
const rejected: Target = String;
```

**Compiler feedback without the directive.** `Type 'StringConstructor' is not assignable to type 'Target'.   Type 'String' is missing the following properties from type 'Date': toDateString, toTimeString, toLocaleDateString, toLocaleTimeString, and 38 more.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `String` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-functions-007 --- Require a predicate to narrow an unknown parameter

**question_id:** `lab-ts-functions-007`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Require a predicate to narrow an unknown parameter. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = (v:unknown)=>v is string;
const first: Target = (v):boolean=>typeof v==="string";
const second: Target = (v):v is string=>typeof v==="string";
```

**Answer**

The **second** initializer passes. An explicit boolean return annotation drops the type predicate needed for control-flow narrowing.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = (v:unknown)=>v is string;
const accepted: Target = (v):v is string=>typeof v==="string";
// @ts-expect-error — incompatible initializer
const rejected: Target = (v):boolean=>typeof v==="string";
```

**Compiler feedback without the directive.** `Type '(v: unknown) => boolean' is not assignable to type 'Target'.   Signature '(v: unknown): boolean' must be a type predicate.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `(v):boolean=>typeof v==="string"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-functions-008 --- Require a function that never completes normally

**question_id:** `lab-ts-functions-008`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Require a function that never completes normally. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = ()=>never;
const first: Target = ()=>{throw Error("stop")};
const second: Target = ()=>undefined;
```

**Answer**

The **first** initializer passes. Throwing has no normal result while explicitly returning undefined completes the call.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = ()=>never;
const accepted: Target = ()=>{throw Error("stop")};
// @ts-expect-error — incompatible initializer
const rejected: Target = ()=>undefined;
```

**Compiler feedback without the directive.** `Type 'undefined' is not assignable to type 'never'.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `()=>undefined` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-functions-009 --- Preserve a generic identity relationship for every caller

**question_id:** `lab-ts-functions-009`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Preserve a generic identity relationship for every caller. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = <T>(value:T)=>T;
const first: Target = ()=>0;
const second: Target = v=>v;
```

**Answer**

The **second** initializer passes. The caller chooses T so a constant numeric result cannot be correct for all instantiations.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = <T>(value:T)=>T;
const accepted: Target = v=>v;
// @ts-expect-error — incompatible initializer
const rejected: Target = ()=>0;
```

**Compiler feedback without the directive.** `Type 'number' is not assignable to type 'T'.   'T' could be instantiated with an arbitrary type which could be unrelated to 'number'.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `()=>0` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-functions-010 --- Distinguish a promise-returning operation from a synchronous result

**question_id:** `lab-ts-functions-010`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Distinguish a promise-returning operation from a synchronous result. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = ()=>Promise<number>;
const first: Target = ()=>1;
const second: Target = async()=>1;
```

**Answer**

The **second** initializer passes. A plain number does not provide the promise interface promised to the consumer.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = ()=>Promise<number>;
const accepted: Target = async()=>1;
// @ts-expect-error — incompatible initializer
const rejected: Target = ()=>1;
```

**Compiler feedback without the directive.** `Type 'number' is not assignable to type 'Promise<number>'.`

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `TypeScript, Function contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `()=>1` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?


## lab-ts-functions-incident-01 --- A callback assumes an index that may be absent

**question_id:** `lab-ts-functions-incident-01`\
**topic_id:** `lab-ts-functions`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A callback assumes an index that may be absent. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
type Visit=(item:string,index?:number)=>void;
```

**Answer**

**What happens.** The callback type says `index?: number`, so implementers must handle `index` being undefined, and callers are allowed to omit it. The traversal always passes an index, but a test double or a refactor that calls `visit(item)` compiles fine, and callbacks that use `index` then compute with `undefined` (giving `NaN`).

**Fix.** Make the parameter required when the caller always supplies it: `type Visit = (item: string, index: number) => void`. Implementations that don't need the index can still declare fewer parameters (`(item) => ...`), because TypeScript allows callbacks to ignore trailing parameters.

**Watch for.** That rule is exactly why optional parameters in *callback* types are almost never needed. The TypeScript handbook recommends never writing them. The check: `// @ts-expect-error` on `visit('a')`, and `items.forEach((s, i) => visit(s, i))` compiles.

**Real-world example** — corrected fragment

```typescript
type Visit=(item:string,index:number)=>void;
```

**Regression check** — Compile a callback that calls index.toFixed(). Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — Function contracts](https://www.typescriptlang.org/docs/handbook/2/functions.html)

**Keywords:** `Function contracts practice, scenario, that, absent`

**Follow-ups:**

- What changes if the callback ignores its index?
- How would you migrate callers that rely on the old contract?

# TOPIC --- Object and tuple contracts practice
**topic_id:** `lab-ts-objects`
**priority:** `Strong`

## lab-ts-objects-001 --- Require a nonempty sequence at compile time

**question_id:** `lab-ts-objects-001`\
**topic_id:** `lab-ts-objects`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Require a nonempty sequence at compile time. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = [string,...string[]];
const first: Target = ["a"];
const second: Target = [];
```

**Answer**

The **first** initializer passes. A required first position provides the minimum length while the rest permits arbitrary additional strings.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = [string,...string[]];
const accepted: Target = ["a"];
// @ts-expect-error — incompatible initializer
const rejected: Target = [];
```

**Compiler feedback without the directive.** `Type '[]' is not assignable to type 'Target'.   Source has 0 element(s) but target requires 1.`

**Official documentation**

- [TypeScript Handbook — Object and tuple contracts](https://www.typescriptlang.org/docs/handbook/2/objects.html)

**Keywords:** `TypeScript, Object and tuple contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `[]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-objects-002 --- Accept exactly two readonly coordinates

**question_id:** `lab-ts-objects-002`\
**topic_id:** `lab-ts-objects`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Accept exactly two readonly coordinates. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = readonly [number,number];
const first: Target = [1,2,3];
const second: Target = [1,2] as const;
```

**Answer**

The **second** initializer passes. Readonly changes mutation rights but a third element is still outside the fixed tuple length.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = readonly [number,number];
const accepted: Target = [1,2] as const;
// @ts-expect-error — incompatible initializer
const rejected: Target = [1,2,3];
```

**Compiler feedback without the directive.** `Type '[number, number, number]' is not assignable to type 'Target'.   Source has 3 element(s) but target allows only 2.`

**Official documentation**

- [TypeScript Handbook — Object and tuple contracts](https://www.typescriptlang.org/docs/handbook/2/objects.html)

**Keywords:** `TypeScript, Object and tuple contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `[1,2,3]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-objects-003 --- Model an optional trailing unit in a measurement

**question_id:** `lab-ts-objects-003`\
**topic_id:** `lab-ts-objects`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Model an optional trailing unit in a measurement. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = [number,string?];
const first: Target = ["kg"];
const second: Target = [1];
```

**Answer**

The **second** initializer passes. Omitting the optional element does not shift a string into the required numeric position.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = [number,string?];
const accepted: Target = [1];
// @ts-expect-error — incompatible initializer
const rejected: Target = ["kg"];
```

**Compiler feedback without the directive.** `Type 'string' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — Object and tuple contracts](https://www.typescriptlang.org/docs/handbook/2/objects.html)

**Keywords:** `TypeScript, Object and tuple contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `["kg"]` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-objects-004 --- Enforce both halves of a structural intersection

**question_id:** `lab-ts-objects-004`\
**topic_id:** `lab-ts-objects`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Enforce both halves of a structural intersection. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {trace:string}&{elapsed:number};
const first: Target = {trace:"A",elapsed:0};
const second: Target = {elapsed:1};
```

**Answer**

The **first** initializer passes. An intersection requires every required member of both component shapes simultaneously.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {trace:string}&{elapsed:number};
const accepted: Target = {trace:"A",elapsed:0};
// @ts-expect-error — incompatible initializer
const rejected: Target = {elapsed:1};
```

**Compiler feedback without the directive.** `Type '{ elapsed: number; }' is not assignable to type 'Target'.   Property 'trace' is missing in type '{ elapsed: number; }' but required in type '{ trace: string; }'.`

**Official documentation**

- [TypeScript Handbook — Object and tuple contracts](https://www.typescriptlang.org/docs/handbook/2/objects.html)

**Keywords:** `TypeScript, Object and tuple contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `{elapsed:1}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-objects-005 --- Constrain every value of a dynamic numeric dictionary

**question_id:** `lab-ts-objects-005`\
**topic_id:** `lab-ts-objects`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Constrain every value of a dynamic numeric dictionary. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {[name:string]:number};
const first: Target = {sample:"1"};
const second: Target = {sample:1};
```

**Answer**

The **second** initializer passes. The string index signature checks each named property against the numeric value constraint.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {[name:string]:number};
const accepted: Target = {sample:1};
// @ts-expect-error — incompatible initializer
const rejected: Target = {sample:"1"};
```

**Compiler feedback without the directive.** `Type 'string' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — Object and tuple contracts](https://www.typescriptlang.org/docs/handbook/2/objects.html)

**Keywords:** `TypeScript, Object and tuple contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `{sample:"1"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-objects-006 --- Distinguish a readonly source from a mutable parameter

**question_id:** `lab-ts-objects-006`\
**topic_id:** `lab-ts-objects`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Distinguish a readonly source from a mutable parameter. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = number[];
const first: Target = [1,2];
const second: Target = ([1,2] as readonly number[]);
```

**Answer**

The **first** initializer passes. Allowing a readonly tuple to flow into a mutable array would let the recipient modify protected elements.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS4104 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = number[];
const accepted: Target = [1,2];
// @ts-expect-error — incompatible initializer
const rejected: Target = ([1,2] as readonly number[]);
```

**Compiler feedback without the directive.** `The type 'readonly number[]' is 'readonly' and cannot be assigned to the mutable type 'Target'.`

**Official documentation**

- [TypeScript Handbook — Object and tuple contracts](https://www.typescriptlang.org/docs/handbook/2/objects.html)

**Keywords:** `TypeScript, Object and tuple contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `([1,2] as readonly number[])` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-objects-007 --- Accept a method that consumes only the readable shape

**question_id:** `lab-ts-objects-007`\
**topic_id:** `lab-ts-objects`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Accept a method that consumes only the readable shape. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = Readonly<User>;
const first: Target = {id:1,name:"R"};
const second: Target = {name:"R"};
```

**Answer**

The **first** initializer passes. Readonly prevents direct writes through this type without relaxing required property presence.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2741 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = Readonly<User>;
const accepted: Target = {id:1,name:"R"};
// @ts-expect-error — incompatible initializer
const rejected: Target = {name:"R"};
```

**Compiler feedback without the directive.** `Property 'id' is missing in type '{ name: string; }' but required in type 'Readonly<User>'.`

**Official documentation**

- [TypeScript Handbook — Object and tuple contracts](https://www.typescriptlang.org/docs/handbook/2/objects.html)

**Keywords:** `TypeScript, Object and tuple contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `{name:"R"}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-objects-008 --- Permit arbitrary data only under prefixed metadata fields

**question_id:** `lab-ts-objects-008`\
**topic_id:** `lab-ts-objects`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Permit arbitrary data only under prefixed metadata fields. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = {[k:`data-${string}`]:unknown};
const first: Target = {code:42};
const second: Target = {"data-code":42};
```

**Answer**

The **second** initializer passes. A template index signature permits names with the specified prefix during fresh object literal checking.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2353 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = {[k:`data-${string}`]:unknown};
const accepted: Target = {"data-code":42};
// @ts-expect-error — incompatible initializer
const rejected: Target = {code:42};
```

**Compiler feedback without the directive.** `Object literal may only specify known properties, and 'code' does not exist in type 'Target'.`

**Official documentation**

- [TypeScript Handbook — Object and tuple contracts](https://www.typescriptlang.org/docs/handbook/2/objects.html)

**Keywords:** `TypeScript, Object and tuple contracts, strict mode`

**Follow-ups:**

- What is the smallest change to `{code:42}` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?


## lab-ts-objects-incident-01 --- Coordinates can grow a third element

**question_id:** `lab-ts-objects-incident-01`\
**topic_id:** `lab-ts-objects`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Coordinates can grow a third element. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
type Point=[number,number];
```

**Answer**

**What happens.** A tuple type `[number, number]` is still an array at runtime and in the type system, so `point.push(3)` compiles and produces a three-element "point". Code that receives the point and assumes two elements then breaks, and shared points can be mutated by any consumer.

**Fix.** Expose a readonly tuple: `type Point = readonly [number, number]`. `push`, `pop` and index assignment are then compile errors, while reading `point[0]` and destructuring still work. Create new points instead of changing existing ones.

**Watch for.** `readonly` is compile-time only. Use `Object.freeze` if you need runtime protection. A `readonly` tuple isn't assignable to a mutable one, so functions that only read should accept `readonly` parameters. An object type `{ x: number; y: number }` is often clearer than a tuple. The check: `// @ts-expect-error` on `p.push(3)` and on `p[0] = 1`.

**Real-world example** — corrected fragment

```typescript
type Point=readonly [number,number];
```

**Regression check** — Expect push to fail type checking. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — Object and tuple contracts](https://www.typescriptlang.org/docs/handbook/2/objects.html)

**Keywords:** `Object and tuple contracts practice, scenario, third, element`

**Follow-ups:**

- What changes if coordinates contain nested mutable values?
- How would you migrate callers that rely on the old contract?

# TOPIC --- Key constraints practice
**topic_id:** `lab-ts-keyof-types`
**priority:** `Strong`

## lab-ts-keyof-types-001 --- Find the safe keys common to a union of events

**question_id:** `lab-ts-keyof-types-001`\
**topic_id:** `lab-ts-keyof-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Find the safe keys common to a union of events. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type EventRow = { kind: "add"; id: number }
  | { kind: "drop"; reason: string };
type Target = keyof EventRow;
const first: Target = "reason";
const second: Target = "kind";
```

**Answer**

The **second** initializer passes. Only common properties can be accessed without narrowing a union to one particular event.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type EventRow = { kind: "add"; id: number }
  | { kind: "drop"; reason: string };
type Target = keyof EventRow;
const accepted: Target = "kind";
// @ts-expect-error — incompatible initializer
const rejected: Target = "reason";
```

**Compiler feedback without the directive.** `Type '"reason"' is not assignable to type '"kind"'.`

**Official documentation**

- [TypeScript Handbook — Key constraints](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)

**Keywords:** `TypeScript, Key constraints, strict mode`

**Follow-ups:**

- What is the smallest change to `"reason"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-keyof-types-002 --- Allow numeric access on a string-indexed dictionary

**question_id:** `lab-ts-keyof-types-002`\
**topic_id:** `lab-ts-keyof-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Allow numeric access on a string-indexed dictionary. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = keyof {[s:string]:boolean};
const first: Target = 1;
const second: Target = true;
```

**Answer**

The **first** initializer passes. String index signatures also admit numeric property access because JavaScript converts numeric names to strings.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = keyof {[s:string]:boolean};
const accepted: Target = 1;
// @ts-expect-error — incompatible initializer
const rejected: Target = true;
```

**Compiler feedback without the directive.** `Type 'boolean' is not assignable to type 'string | number'.`

**Official documentation**

- [TypeScript Handbook — Key constraints](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)

**Keywords:** `TypeScript, Key constraints, strict mode`

**Follow-ups:**

- What is the smallest change to `true` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-keyof-types-003 --- Constrain a numeric table index to its key type

**question_id:** `lab-ts-keyof-types-003`\
**topic_id:** `lab-ts-keyof-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Constrain a numeric table index to its key type. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = keyof {[n:number]:string};
const first: Target = 0;
const second: Target = "0";
```

**Answer**

The **first** initializer passes. The type operator yields number for a purely numeric index signature even though JavaScript converts keys internally.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = keyof {[n:number]:string};
const accepted: Target = 0;
// @ts-expect-error — incompatible initializer
const rejected: Target = "0";
```

**Compiler feedback without the directive.** `Type 'string' is not assignable to type 'number'.`

**Official documentation**

- [TypeScript Handbook — Key constraints](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)

**Keywords:** `TypeScript, Key constraints, strict mode`

**Follow-ups:**

- What is the smallest change to `"0"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-keyof-types-004 --- Derive field names from a response instance

**question_id:** `lab-ts-keyof-types-004`\
**topic_id:** `lab-ts-keyof-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Derive field names from a response instance. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = keyof User;
const first: Target = "email";
const second: Target = "name";
```

**Answer**

The **second** initializer passes. The key union is determined by the declared shape and cannot include arbitrary unseen fields.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = keyof User;
const accepted: Target = "name";
// @ts-expect-error — incompatible initializer
const rejected: Target = "email";
```

**Compiler feedback without the directive.** `Type '"email"' is not assignable to type 'keyof User'.`

**Official documentation**

- [TypeScript Handbook — Key constraints](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)

**Keywords:** `TypeScript, Key constraints, strict mode`

**Follow-ups:**

- What is the smallest change to `"email"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-keyof-types-005 --- Exclude internal names from a reflected field list

**question_id:** `lab-ts-keyof-types-005`\
**topic_id:** `lab-ts-keyof-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Exclude internal names from a reflected field list. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type Target = Exclude<keyof {id:number;_etag:string;_revision:number},`_${string}`>;
const first: Target = "id";
const second: Target = "_etag";
```

**Answer**

The **first** initializer passes. A template pattern removes all prefixed union members regardless of the remaining spelling.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type Target = Exclude<keyof {id:number;_etag:string;_revision:number},`_${string}`>;
const accepted: Target = "id";
// @ts-expect-error — incompatible initializer
const rejected: Target = "_etag";
```

**Compiler feedback without the directive.** `Type '"_etag"' is not assignable to type '"id"'.`

**Official documentation**

- [TypeScript Handbook — Key constraints](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)

**Keywords:** `TypeScript, Key constraints, strict mode`

**Follow-ups:**

- What is the smallest change to `"_etag"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-keyof-types-006 --- Compute a common safe column across unrelated tables

**question_id:** `lab-ts-keyof-types-006`\
**topic_id:** `lab-ts-keyof-types`\
**difficulty:** `Mid`\
**question_type:** `Type checking`

**Question**

Compute a common safe column across unrelated tables. In strict TypeScript, which initializer is assignable to Target? Judge the lines independently and explain what the compiler checks.

```typescript
type User = { id: number; name: string };
type Target = keyof User & keyof {id:number;price:number};
const first: Target = "price";
const second: Target = "id";
```

**Answer**

The **second** initializer passes. Intersecting two key unions yields only names declared on both record types.

**Real-world example**

Keep a positive case and a negative case together in a type test. The compiler reports TS2322 on the rejected line without the directive. If the contract later accepts both inputs, the unused directive makes that change visible.

```typescript
type User = { id: number; name: string };
type Target = keyof User & keyof {id:number;price:number};
const accepted: Target = "id";
// @ts-expect-error — incompatible initializer
const rejected: Target = "price";
```

**Compiler feedback without the directive.** `Type '"price"' is not assignable to type '"id"'.`

**Official documentation**

- [TypeScript Handbook — Key constraints](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)

**Keywords:** `TypeScript, Key constraints, strict mode`

**Follow-ups:**

- What is the smallest change to `"price"` that satisfies the original type?
- Which part of this contract would need an explicit runtime check for external JSON?

## lab-ts-keyof-types-incident-01 --- A property picker returns unrelated value types

**question_id:** `lab-ts-keyof-types-incident-01`\
**topic_id:** `lab-ts-keyof-types`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A property picker returns unrelated value types. Which values does the current type allow? Show a stricter contract and how you would check it.

```typescript
function get<T>(o:T,k:keyof T){return o[k]}
```

**Answer**

**What happens.** With `k: keyof T`, the return type of `o[k]` is `T[keyof T]`, the union of *all* property types. `get(user, 'age')` is typed `string | number | Date` rather than `number`, so callers have to cast, and wrong casts compile.

**Fix.** Capture the specific key in its own type parameter: `function get<T, K extends keyof T>(o: T, k: K): T[K]`. TypeScript infers `K` as the literal `'age'`, so the return type is `T['age']`, which is `number`.

**Watch for.** If the key comes from a variable typed as `keyof T`, the result is still the union, which is correct. The same pattern applies to setters (`set<T, K extends keyof T>(o: T, k: K, v: T[K])`), which then reject values of the wrong type. The check: a type test asserting `get(user, 'age')` is `number`, and `// @ts-expect-error` on `get(user, 'nope')`.

**Real-world example** — corrected fragment

```typescript
function get<T,K extends keyof T>(o:T,k:K):T[K]{return o[k]}
```

**Regression check** — Infer a number for id in a mixed model. Keep one valid use in the compiler fixture alongside a counterexample. Use strict type checking and mark an expected diagnostic with @ts-expect-error so an accidental widening also fails CI. Runtime validation still belongs at untrusted boundaries.

**Official documentation**

- [TypeScript Handbook — Key constraints](https://www.typescriptlang.org/docs/handbook/2/keyof-types.html)

**Keywords:** `Key constraints practice, scenario, value, types`

**Follow-ups:**

- What changes if the key is a union selected at runtime?
- How would you migrate callers that rely on the old contract?
