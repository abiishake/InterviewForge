# TOPIC --- Array methods exercises
**topic_id:** `lab-arrays`
**priority:** `Strong`

## lab-arrays-001 --- Remove the penultimate item without changing a shared array

**question_id:** `lab-arrays-001`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Remove the penultimate item without changing a shared array. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.length<2 ? x : x.toSpliced(-2,1);
```

**Answer**

The first result is `[3,0,3,-2]`. Negative indexing locates the penultimate slot and the guard leaves a short input intact.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.length<2 ? x : x.toSpliced(-2,1);
console.log(JSON.stringify(result));
```

**Walkthrough.** The omitted occurrences are `[8]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `[3,0,3,-2]` |
| `[1,2,3]` | `[1,3]` |
| `[]` | `[]` |
| `[0]` | `[0]` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, toSpliced, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-002 --- Replace the last draft item in an immutable update

**question_id:** `lab-arrays-002`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Replace the last draft item in an immutable update. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.length ? x.with(-1,42) : [];
```

**Answer**

The first result is `[3,0,3,8,42]`. The copying update accepts a negative index but rejects positions outside the array.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.length ? x.with(-1,42) : [];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `[3,0,3,8,42]`. Changing only `x` to `[1,2,3]` gives `[1,2,42]`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `[3,0,3,8,42]` |
| `[1,2,3]` | `[1,2,42]` |
| `[]` | `[]` |
| `[0]` | `[42]` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, with, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-003 --- Locate the last index that needs a refund

**question_id:** `lab-arrays-003`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Locate the last index that needs a refund. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.findLastIndex(n=>n<0);
```

**Answer**

The first result is `4`. Backward predicate search returns minus one if no adjustment qualifies.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.findLastIndex(n=>n<0);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `4`. Changing only `x` to `[1,2,3]` gives `-1`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `4` |
| `[1,2,3]` | `-1` |
| `[]` | `-1` |
| `[0]` | `-1` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, findLastIndex, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-004 --- Return the latest nonzero reading without losing its sign

**question_id:** `lab-arrays-004`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Return the latest nonzero reading without losing its sign. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.findLast(n=>n!==0) ?? null;
```

**Answer**

The first result is `-2`. The backward scan stops at the last qualifying element and the fallback gives missing data a JSON representation.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.findLast(n=>n!==0) ?? null;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `-2`. Changing only `x` to `[1,2,3]` gives `3`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `-2` |
| `[1,2,3]` | `3` |
| `[]` | `null` |
| `[0]` | `null` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, findLast, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-005 --- Generate a reverse priority view without reordering its source

**question_id:** `lab-arrays-005`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Generate a reverse priority view without reordering its source. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.toReversed();
```

**Answer**

The first result is `[-2,8,3,0,3]`. The copying reverse produces a new container and keeps the original array available for chronological display.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.toReversed();
console.log(JSON.stringify(result));
```

**Walkthrough.** Every value survives with the same frequency. Only the order changes.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `[-2,8,3,0,3]` |
| `[1,2,3]` | `[3,2,1]` |
| `[]` | `[]` |
| `[0]` | `[0]` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, toReversed, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-006 --- Remove just the first occurrence of the cancellation marker

**question_id:** `lab-arrays-006`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Remove just the first occurrence of the cancellation marker. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.includes(0)?x.toSpliced(x.indexOf(0),1):x;
```

**Answer**

The first result is `[3,3,8,-2]`. Guard the missing case because an index of minus one would delete the last real element.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.includes(0)?x.toSpliced(x.indexOf(0),1):x;
console.log(JSON.stringify(result));
```

**Walkthrough.** The omitted occurrences are `[0]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `[3,3,8,-2]` |
| `[1,2,3]` | `[1,2,3]` |
| `[]` | `[]` |
| `[0]` | `[]` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, includes, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-007 --- Find fixed points where a value equals its array position

**question_id:** `lab-arrays-007`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find fixed points where a value equals its array position. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = [...x.entries()].filter(([i,v])=>i===v);
```

**Answer**

The first result is `[]`. The entries iterator supplies an index alongside each value and comparing them finds fixed points without needing a second index lookup.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = [...x.entries()].filter(([i,v])=>i===v);
console.log(JSON.stringify(result));
```

**Walkthrough.** The omitted occurrences are `[3, 3, 0, 8, -2]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `[]` |
| `[1,2,3]` | `[]` |
| `[]` | `[]` |
| `[0]` | `[[0,0]]` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, entries, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-008 --- Expand positive quantities into one dispatch entry per unit

**question_id:** `lab-arrays-008`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Expand positive quantities into one dispatch entry per unit. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.flatMap((n,i)=>Array(Math.max(0,n)).fill(i));
```

**Answer**

The first result is `[0,0,0,2,2,2,3,3,3,3,3,3,3,3]`. Returning an array per source and flattening one level removes zero allocations while preserving repeated unit positions.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.flatMap((n,i)=>Array(Math.max(0,n)).fill(i));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `[0,0,0,2,2,2,3,3,3,3,3,3,3,3]`. Changing only `x` to `[1,2,3]` gives `[0,1,1,2,2,2]`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `[0,0,0,2,2,2,3,3,3,3,3,3,3,3]` |
| `[1,2,3]` | `[0,1,1,2,2,2]` |
| `[]` | `[]` |
| `[0]` | `[]` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, flatMap, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-009 --- Compute a right-associated subtraction for an expression editor

**question_id:** `lab-arrays-009`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute a right-associated subtraction for an expression editor. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.reduceRight((acc,n)=>n-acc,0);
```

**Answer**

The first result is `-4`. Right reduction places each new operand on the left and a zero seed defines the empty expression.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.reduceRight((acc,n)=>n-acc,0);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `-4`. Changing only `x` to `[1,2,3]` gives `2`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `-4` |
| `[1,2,3]` | `2` |
| `[]` | `0` |
| `[0]` | `0` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, reduceRight, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-010 --- Find the earliest balance that breaks a spending limit

**question_id:** `lab-arrays-010`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the earliest balance that breaks a spending limit. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.map((_,i)=>x.slice(0,i+1).reduce((a,b)=>a+b,0)).findIndex(s=>s>5);
```

**Answer**

The first result is `2`. The predicate runs against prefix totals and the repeated slicing makes this a useful quadratic baseline to optimize.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.map((_,i)=>x.slice(0,i+1).reduce((a,b)=>a+b,0)).findIndex(s=>s>5);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `2`. Changing only `x` to `[0]` gives `-1`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `2` |
| `[1,2,3]` | `2` |
| `[]` | `-1` |
| `[0]` | `-1` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, slice, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-011 --- Separate rejected numbers from approved ones in one pass

**question_id:** `lab-arrays-011`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Separate rejected numbers from approved ones in one pass. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.reduce((a,n)=>(a[Number(n<0)].push(n),a),[[],[]]);
```

**Answer**

The first result is `[[3,0,3,8],[-2]]`. Converting the comparison to zero or one selects a bucket and the comma expression returns the original accumulator.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.reduce((a,n)=>(a[Number(n<0)].push(n),a),[[],[]]);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `[[3,0,3,8],[-2]]`. Changing only `x` to `[1,2,3]` gives `[[1,2,3],[]]`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `[[3,0,3,8],[-2]]` |
| `[1,2,3]` | `[[1,2,3],[]]` |
| `[]` | `[[],[]]` |
| `[0]` | `[[0],[]]` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, reduce, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-012 --- Test whether a cyclic list returns to its initial value

**question_id:** `lab-arrays-012`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Test whether a cyclic list returns to its initial value. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.length>1 && Object.is(x[0],x.at(-1));
```

**Answer**

The first result is `false`. The length guard excludes trivial cycles and comparing endpoints leaves intermediate values unconstrained.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.length>1 && Object.is(x[0],x.at(-1));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `false`. `[1,2,3]` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `false` |
| `[1,2,3]` | `false` |
| `[]` | `false` |
| `[0]` | `false` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, is, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-013 --- Insert a priority item directly after the first zero

**question_id:** `lab-arrays-013`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Insert a priority item directly after the first zero. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.toSpliced(x.indexOf(0)+1,0,99);
```

**Answer**

The first result is `[3,0,99,3,8,-2]`. An absent marker maps to insertion at position zero and a delete count of zero preserves every existing item.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.toSpliced(x.indexOf(0)+1,0,99);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `[3,0,99,3,8,-2]`. Changing only `x` to `[1,2,3]` gives `[99,1,2,3]`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `[3,0,99,3,8,-2]` |
| `[1,2,3]` | `[99,1,2,3]` |
| `[]` | `[99]` |
| `[0]` | `[0,99]` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, toSpliced, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-014 --- Expose the difference between deleting a property and removing a slot

**question_id:** `lab-arrays-014`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Expose the difference between deleting a property and removing a slot. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = (()=>{const a=[...x];delete a[0];return [a.length,0 in a]})();
```

**Answer**

The first result is `[5,false]`. Deletion removes the indexed property and leaves the array length untouched, unlike a splice that shifts subsequent indices.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = (()=>{const a=[...x];delete a[0];return [a.length,0 in a]})();
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `[5,false]`. Changing only `x` to `[1,2,3]` gives `[3,false]`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `[5,false]` |
| `[1,2,3]` | `[3,false]` |
| `[]` | `[0,false]` |
| `[0]` | `[1,false]` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, arrays, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-arrays-015 --- Identify the first index after a threshold by using a constrained search

**question_id:** `lab-arrays-015`\
**topic_id:** `lab-arrays`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Identify the first index after a threshold by using a constrained search. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,0,3,8,-2];
const result = x.findIndex((v,i)=>i>=2 && v>1);
```

**Answer**

The first result is `2`. Testing the original position avoids the index correction required after slicing off the leading portion.

**Real-world example**

```javascript
const x = [3,0,3,8,-2];
const result = x.findIndex((v,i)=>i>=2 && v>1);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,0,3,8,-2]`, the result is `2`. Changing only `x` to `[0]` gives `-1`.

| Input `x` | Observed result |
|---|---|
| `[3,0,3,8,-2]` | `2` |
| `[1,2,3]` | `2` |
| `[]` | `-1` |
| `[0]` | `-1` |

**Boundary check** — Freeze the source array and try the operation again. A passing output assertion alone can miss a mutation that affects a second consumer.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — Array](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array)

**Keywords:** `Array methods, findIndex, JavaScript`

**Follow-ups:**

- Which step determines the result for `[1,2,3]`?
- How would you test this operation on a much larger input without relying on display formatting?


## lab-arrays-incident-01 --- Prices appear in alphabetical order

**question_id:** `lab-arrays-incident-01`\
**topic_id:** `lab-arrays`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Prices appear in alphabetical order. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```javascript
prices.sort()
```

**Answer**

**What happens.** Without a comparator, `Array.prototype.sort` converts elements to strings and compares them in UTF-16 order. `[10, 9, 2]` sorts as `["10", "2", "9"]`, because `"1"` comes before `"2"`. Prices come out in "alphabetical" order.

**Fix.** Pass a numeric comparator: `prices.sort((a, b) => a - b)`. It returns a negative number when `a` should come first, zero when equal, and a positive number otherwise. Use `b - a` for descending, and `toSorted` if the original array must not change.

**Watch for.** `a - b` breaks with `NaN` or non-numeric values, so clean the data first. For prices as strings or decimals, compare numerically after parsing. For locale-aware text, use `localeCompare` or `Intl.Collator`. The check: `[10, 9, 2, 100]` sorts to `[2, 9, 10, 100]`.

**Real-world example** — corrected fragment

```javascript
prices.sort((a,b)=>a-b)
```

**Regression check** — Sort 2,10,1.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)

**Keywords:** `Array methods exercises, scenario, alphabetical, order`

**Follow-ups:**

- What changes if a price is NaN?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Set algebra exercises
**topic_id:** `lab-jssets`
**priority:** `Strong`

## lab-jssets-001 --- Check whether two permission lists have no overlap

**question_id:** `lab-jssets-001`\
**topic_id:** `lab-jssets`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Check whether two permission lists have no overlap. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","cd","ab"];
const result = new Set(x).isDisjointFrom(new Set(["abc","cd"]));
```

**Answer**

The first result is `false`. Disjointness accepts the empty set and stops once any common value proves the result false.

**Real-world example**

```javascript
const x = ["ab","cd","ab"];
const result = new Set(x).isDisjointFrom(new Set(["abc","cd"]));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = ["ab","cd","ab"]`, the result is `false`. Changing only `x` to `["zz"]` gives `true`.

| Input `x` | Observed result |
|---|---|
| `["ab","cd","ab"]` | `false` |
| `["cd","ef"]` | `false` |
| `[]` | `true` |
| `["zz"]` | `true` |

**Boundary check** — Try two separate objects with identical fields. Membership for objects uses reference identity even when their serialized forms match.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)

**Keywords:** `Set algebra, isDisjointFrom, JavaScript`

**Follow-ups:**

- Which step determines the result for `["cd","ef"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jssets-002 --- Find the symmetric difference between requested and available flags

**question_id:** `lab-jssets-002`\
**topic_id:** `lab-jssets`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the symmetric difference between requested and available flags. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","cd","ab"];
const result = [...new Set(x).symmetricDifference(new Set(["cd","ef"]))];
```

**Answer**

The first result is `["ab","ef"]`. The result keeps members appearing on exactly one side and removes values shared by both sets.

**Real-world example**

```javascript
const x = ["ab","cd","ab"];
const result = [...new Set(x).symmetricDifference(new Set(["cd","ef"]))];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = ["ab","cd","ab"]`, the result is `["ab","ef"]`. Changing only `x` to `["cd","ef"]` gives `[]`.

| Input `x` | Observed result |
|---|---|
| `["ab","cd","ab"]` | `["ab","ef"]` |
| `["cd","ef"]` | `[]` |
| `[]` | `["cd","ef"]` |
| `["zz"]` | `["zz","cd","ef"]` |

**Boundary check** — Try two separate objects with identical fields. Membership for objects uses reference identity even when their serialized forms match.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)

**Keywords:** `Set algebra, symmetricDifference, JavaScript`

**Follow-ups:**

- Which step determines the result for `["cd","ef"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jssets-003 --- Decide whether all selected items are within an allowed vocabulary

**question_id:** `lab-jssets-003`\
**topic_id:** `lab-jssets`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Decide whether all selected items are within an allowed vocabulary. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","cd","ab"];
const result = new Set(x).isSubsetOf(new Set(["ab","cd"]));
```

**Answer**

The first result is `true`. An empty choice satisfies the containment rule and duplicate selections cannot alter the verdict.

**Real-world example**

```javascript
const x = ["ab","cd","ab"];
const result = new Set(x).isSubsetOf(new Set(["ab","cd"]));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = ["ab","cd","ab"]`, the result is `true`. Changing only `x` to `["cd","ef"]` gives `false`.

| Input `x` | Observed result |
|---|---|
| `["ab","cd","ab"]` | `true` |
| `["cd","ef"]` | `false` |
| `[]` | `true` |
| `["zz"]` | `false` |

**Boundary check** — Try two separate objects with identical fields. Membership for objects uses reference identity even when their serialized forms match.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)

**Keywords:** `Set algebra, isSubsetOf, JavaScript`

**Follow-ups:**

- Which step determines the result for `["cd","ef"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jssets-004 --- Create a combined ordered list of distinct migration steps

**question_id:** `lab-jssets-004`\
**topic_id:** `lab-jssets`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Create a combined ordered list of distinct migration steps. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","cd","ab"];
const result = [...new Set(x).union(new Set(["ab","final"]))];
```

**Answer**

The first result is `["ab","cd","final"]`. Iterating the union keeps existing insertion order and appends only new entries from the other set.

**Real-world example**

```javascript
const x = ["ab","cd","ab"];
const result = [...new Set(x).union(new Set(["ab","final"]))];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = ["ab","cd","ab"]`, the result is `["ab","cd","final"]`. Changing only `x` to `["cd","ef"]` gives `["cd","ef","ab","final"]`.

| Input `x` | Observed result |
|---|---|
| `["ab","cd","ab"]` | `["ab","cd","final"]` |
| `["cd","ef"]` | `["cd","ef","ab","final"]` |
| `[]` | `["ab","final"]` |
| `["zz"]` | `["zz","ab","final"]` |

**Boundary check** — Try two separate objects with identical fields. Membership for objects uses reference identity even when their serialized forms match.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)

**Keywords:** `Set algebra, union, JavaScript`

**Follow-ups:**

- Which step determines the result for `["cd","ef"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jssets-005 --- Move a previously viewed page to the end of a recency set

**question_id:** `lab-jssets-005`\
**topic_id:** `lab-jssets`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Move a previously viewed page to the end of a recency set. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","cd","ab"];
const result = (()=>{const s=new Set(x);s.delete("ab");s.add("ab");return [...s]})();
```

**Answer**

The first result is `["cd","ab"]`. Adding an existing member alone preserves its position so deleting it first is necessary for recency ordering.

**Real-world example**

```javascript
const x = ["ab","cd","ab"];
const result = (()=>{const s=new Set(x);s.delete("ab");s.add("ab");return [...s]})();
console.log(JSON.stringify(result));
```

**Walkthrough.** The omitted occurrences are `["ab"]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `["ab","cd","ab"]` | `["cd","ab"]` |
| `["cd","ef"]` | `["cd","ef","ab"]` |
| `[]` | `["ab"]` |
| `["zz"]` | `["zz","ab"]` |

**Boundary check** — Try two separate objects with identical fields. Membership for objects uses reference identity even when their serialized forms match.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)

**Keywords:** `Set algebra, delete, JavaScript`

**Follow-ups:**

- Which step determines the result for `["cd","ef"]`?
- How would you test this operation on a much larger input without relying on display formatting?


## lab-jssets-incident-01 --- Duplicate attendees survive deduplication

**question_id:** `lab-jssets-incident-01`\
**topic_id:** `lab-jssets`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Duplicate attendees survive deduplication. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
new Set(attendees)
```

**Answer**

**What happens.** A `Set` compares values with SameValueZero, which for objects means *identity*. Two attendee objects loaded separately, with the same `id`, are different objects, so the Set keeps both and the duplicates survive.

**Fix.** Deduplicate on a stable key. `new Set(attendees.map(a => a.id))` gives the unique IDs. To keep the objects, use a `Map` keyed by ID: `[...new Map(attendees.map(a => [a.id, a])).values()]` (the last object for each ID wins).

**Watch for.** Choose which duplicate to keep (first or last) deliberately. If the key is composite, build a string key carefully, or use nested maps. Normalise keys first, such as trimming or lowercasing emails, if that's the rule. The check: two objects with `id: 1` and one with `id: 2` give two attendees.

**Real-world example** — corrected fragment

```javascript
new Set(attendees.map(a=>a.id))
```

**Regression check** — Pass two objects with the same ID. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)

**Keywords:** `Set algebra exercises, scenario, survive, deduplication`

**Follow-ups:**

- What changes if two entries for one ID disagree?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Object utilities exercises
**topic_id:** `lab-jsobjects`
**priority:** `Strong`

## lab-jsobjects-001 --- Explain why numeric-looking keys jump ahead of named fields

**question_id:** `lab-jsobjects-001`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Explain why numeric-looking keys jump ahead of named fields. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.keys(x);
```

**Answer**

The first result is `["2","12","b","a"]`. Integer-index property names enumerate in ascending order before other string keys which retain creation order.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.keys(x);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `["2","12","b","a"]`. Changing only `x` to `{"name":"Ana","id":1}` gives `["name","id"]`.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `["2","12","b","a"]` |
| `{"name":"Ana","id":1}` | `["name","id"]` |
| `{}` | `[]` |
| `{"a":null}` | `["a"]` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, keys, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?

## lab-jsobjects-002 --- Collect values for an export while excluding inherited fields

**question_id:** `lab-jsobjects-002`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Collect values for an export while excluding inherited fields. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.values(Object.assign(Object.create({hidden:9}),x));
```

**Answer**

The first result is `[4,1,0,3]`. Object.values visits enumerable own string keys so the prototype value does not enter the export.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.values(Object.assign(Object.create({hidden:9}),x));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `[4,1,0,3]`. Changing only `x` to `{"name":"Ana","id":1}` gives `["Ana",1]`.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `[4,1,0,3]` |
| `{"name":"Ana","id":1}` | `["Ana",1]` |
| `{}` | `[]` |
| `{"a":null}` | `[null]` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, values, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?

## lab-jsobjects-003 --- Remove one private field without deleting it on the source

**question_id:** `lab-jsobjects-003`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Remove one private field without deleting it on the source. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = (({id,...publicFields})=>publicFields)(x);
```

**Answer**

The first result is `{"2":4,"12":1,"b":0,"a":3}`. Destructuring binds the excluded property separately and rest copies the remaining enumerable own properties.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = (({id,...publicFields})=>publicFields)(x);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `{"2":4,"12":1,"b":0,"a":3}`. Changing only `x` to `{"name":"Ana","id":1}` gives `{"name":"Ana"}`.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `{"2":4,"12":1,"b":0,"a":3}` |
| `{"name":"Ana","id":1}` | `{"name":"Ana"}` |
| `{}` | `{}` |
| `{"a":null}` | `{"a":null}` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, jsobjects, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?

## lab-jsobjects-004 --- Turn a dictionary into sorted name and value pairs

**question_id:** `lab-jsobjects-004`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Turn a dictionary into sorted name and value pairs. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0);
```

**Answer**

The first result is `[["12",1],["2",4],["a",3],["b",0]]`. Sorting entries keeps each value attached to its name and string comparison orders numeric-looking keys lexically.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.entries(x).sort(([a],[b])=>a<b?-1:a>b?1:0);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `[["12",1],["2",4],["a",3],["b",0]]`. Changing only `x` to `{"name":"Ana","id":1}` gives `[["id",1],["name","Ana"]]`.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `[["12",1],["2",4],["a",3],["b",0]]` |
| `{"name":"Ana","id":1}` | `[["id",1],["name","Ana"]]` |
| `{}` | `[]` |
| `{"a":null}` | `[["a",null]]` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, entries, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?

## lab-jsobjects-005 --- Determine whether adding a default would overwrite an explicit null

**question_id:** `lab-jsobjects-005`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Determine whether adding a default would overwrite an explicit null. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = (({a=10})=>a)(x);
```

**Answer**

The first result is `3`. A destructuring default runs only for undefined, leaving a supplied null or numeric zero intact.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = (({a=10})=>a)(x);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `3`. Changing only `x` to `{"name":"Ana","id":1}` gives `10`.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `3` |
| `{"name":"Ana","id":1}` | `10` |
| `{}` | `10` |
| `{"a":null}` | `null` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, jsobjects, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?

## lab-jsobjects-006 --- Prevent replacement of a property while allowing enumeration

**question_id:** `lab-jsobjects-006`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Prevent replacement of a property while allowing enumeration. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.getOwnPropertyDescriptor(Object.defineProperty({...x},"id",{value:1,enumerable:true,writable:false}),"id").writable;
```

**Answer**

The first result is `false`. Descriptor flags control writes independently of whether a key appears during enumeration.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.getOwnPropertyDescriptor(Object.defineProperty({...x},"id",{value:1,enumerable:true,writable:false}),"id").writable;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `false`. `{"name":"Ana","id":1}` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `false` |
| `{"name":"Ana","id":1}` | `false` |
| `{}` | `false` |
| `{"a":null}` | `false` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, getOwnPropertyDescriptor, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?

## lab-jsobjects-007 --- Create an immutable list of field names without freezing source records

**question_id:** `lab-jsobjects-007`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Create an immutable list of field names without freezing source records. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.isFrozen(Object.freeze(Object.keys(x)));
```

**Answer**

The first result is `true`. Freezing the newly created key array locks that snapshot and does not affect the object it describes.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.isFrozen(Object.freeze(Object.keys(x)));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `true`. `{"name":"Ana","id":1}` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `true` |
| `{"name":"Ana","id":1}` | `true` |
| `{}` | `true` |
| `{"a":null}` | `true` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, isFrozen, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?

## lab-jsobjects-008 --- Compare an object to an equivalent clone by identity

**question_id:** `lab-jsobjects-008`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compare an object to an equivalent clone by identity. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.is(x,{...x});
```

**Answer**

The first result is `false`. A spread expression constructs a distinct reference even when the object has no own fields.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.is(x,{...x});
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `false`. `{"name":"Ana","id":1}` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `false` |
| `{"name":"Ana","id":1}` | `false` |
| `{}` | `false` |
| `{"a":null}` | `false` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, is, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?

## lab-jsobjects-009 --- Report all keys including a symbol-based marker

**question_id:** `lab-jsobjects-009`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Report all keys including a symbol-based marker. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Reflect.ownKeys({...x,[Symbol("audit")]:1}).map(String);
```

**Answer**

The first result is `["2","12","b","a","Symbol(audit)"]`. Reflect includes symbol keys that string-based enumeration omits and the final mapping makes them visible in JSON.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Reflect.ownKeys({...x,[Symbol("audit")]:1}).map(String);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `["2","12","b","a","Symbol(audit)"]`. Changing only `x` to `{"name":"Ana","id":1}` gives `["name","id","Symbol(audit)"]`.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `["2","12","b","a","Symbol(audit)"]` |
| `{"name":"Ana","id":1}` | `["name","id","Symbol(audit)"]` |
| `{}` | `["Symbol(audit)"]` |
| `{"a":null}` | `["a","Symbol(audit)"]` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, ownKeys, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?

## lab-jsobjects-010 --- Convert field names to uppercase while preserving their values

**question_id:** `lab-jsobjects-010`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Convert field names to uppercase while preserving their values. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.fromEntries(Object.entries(x).map(([k,v])=>[k.toUpperCase(),v]));
```

**Answer**

The first result is `{"2":4,"12":1,"B":0,"A":3}`. Mapping pairs preserves the value association but names differing only by case collide on reconstruction.

**Real-world example**

```javascript
const x = {"b":0,"a":3,"12":1,"2":4};
const result = Object.fromEntries(Object.entries(x).map(([k,v])=>[k.toUpperCase(),v]));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"b":0,"a":3,"12":1,"2":4}`, the result is `{"2":4,"12":1,"B":0,"A":3}`. Changing only `x` to `{"name":"Ana","id":1}` gives `{"NAME":"Ana","ID":1}`.

| Input `x` | Observed result |
|---|---|
| `{"b":0,"a":3,"12":1,"2":4}` | `{"2":4,"12":1,"B":0,"A":3}` |
| `{"name":"Ana","id":1}` | `{"NAME":"Ana","ID":1}` |
| `{}` | `{}` |
| `{"a":null}` | `{"A":null}` |

**Boundary check** — Include an inherited property and a symbol key. Compare the collected keys with the own enumerable strings expected by JSON consumers.

**Official documentation**

- [ECMAScript specification — fundamental objects](https://tc39.es/ecma262/multipage/fundamental-objects.html)
- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities, fromEntries, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"name":"Ana","id":1}`?
- What input would expose an incorrect assumption about object utilities in this implementation?


## lab-jsobjects-incident-01 --- A null-prototype dictionary breaks membership checks

**question_id:** `lab-jsobjects-incident-01`\
**topic_id:** `lab-jsobjects`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A null-prototype dictionary breaks membership checks. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
dict.hasOwnProperty(key)
```

**Answer**

**What happens.** A dictionary created with `Object.create(null)` has no prototype, so it has no `hasOwnProperty` method, and `dict.hasOwnProperty(key)` throws `TypeError: dict.hasOwnProperty is not a function`. With a normal object, a key named `hasOwnProperty` in the data would shadow the method too.

**Fix.** Use the static check, which doesn't depend on the object's prototype: `Object.hasOwn(dict, key)` (ES2022), or `Object.prototype.hasOwnProperty.call(dict, key)` for older environments.

**Watch for.** Null-prototype objects are used deliberately to avoid prototype pollution and key collisions such as `__proto__` and `constructor`. A `Map` is usually cleaner for arbitrary keys: `map.has(key)`. The check: `Object.hasOwn(Object.create(null), 'x')` returns false without throwing, and true after setting `x`.

**Real-world example** — corrected fragment

```javascript
Object.hasOwn(dict,key)
```

**Regression check** — Use Object.create(null). Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [MDN — Object](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object)

**Keywords:** `Object utilities exercises, scenario, membership, checks`

**Follow-ups:**

- What changes if the key is named hasOwnProperty?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Map semantics exercises
**topic_id:** `lab-jsmaps`
**priority:** `Strong`

## lab-jsmaps-001 --- Resolve the last position of each lookup key

**question_id:** `lab-jsmaps-001`\
**topic_id:** `lab-jsmaps`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Resolve the last position of each lookup key. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","abc","abc"];
const result = [...new Map(x.map((s,i)=>[s,i])).entries()];
```

**Answer**

The first result is `[["ab",0],["abc",2]]`. Repeated assignment replaces the stored index while retaining the first insertion position of each distinct key.

**Real-world example**

```javascript
const x = ["ab","abc","abc"];
const result = [...new Map(x.map((s,i)=>[s,i])).entries()];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = ["ab","abc","abc"]`, the result is `[["ab",0],["abc",2]]`. Changing only `x` to `["k","orange"]` gives `[["k",0],["orange",1]]`.

| Input `x` | Observed result |
|---|---|
| `["ab","abc","abc"]` | `[["ab",0],["abc",2]]` |
| `["k","orange"]` | `[["k",0],["orange",1]]` |
| `[]` | `[]` |
| `["x","y","z"]` | `[["x",0],["y",1],["z",2]]` |

**Boundary check** — Test a missing entry alongside an explicitly stored undefined value. Use has when the distinction matters.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)

**Keywords:** `Map semantics, entries, JavaScript`

**Follow-ups:**

- Which step determines the result for `["k","orange"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jsmaps-002 --- Report the first value inserted into a key-value cache

**question_id:** `lab-jsmaps-002`\
**topic_id:** `lab-jsmaps`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Report the first value inserted into a key-value cache. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","abc","abc"];
const result = new Map(x.map(s=>[s,s.length])).values().next().value ?? null;
```

**Answer**

The first result is `2`. The iterator follows insertion order and an exhausted iterator yields undefined rather than a numeric length.

**Real-world example**

```javascript
const x = ["ab","abc","abc"];
const result = new Map(x.map(s=>[s,s.length])).values().next().value ?? null;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = ["ab","abc","abc"]`, the result is `2`. Changing only `x` to `["k","orange"]` gives `1`.

| Input `x` | Observed result |
|---|---|
| `["ab","abc","abc"]` | `2` |
| `["k","orange"]` | `1` |
| `[]` | `null` |
| `["x","y","z"]` | `1` |

**Boundary check** — Test a missing entry alongside an explicitly stored undefined value. Use has when the distinction matters.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)

**Keywords:** `Map semantics, values, JavaScript`

**Follow-ups:**

- Which step determines the result for `["k","orange"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jsmaps-003 --- Index a list by length while preserving the earliest representative

**question_id:** `lab-jsmaps-003`\
**topic_id:** `lab-jsmaps`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Index a list by length while preserving the earliest representative. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","abc","abc"];
const result = [...x.reduce((m,s)=>m.has(s.length)?m:m.set(s.length,s),new Map())];
```

**Answer**

The first result is `[[2,"ab"],[3,"abc"]]`. Testing key presence prevents later values with the same length from overwriting the first representative.

**Real-world example**

```javascript
const x = ["ab","abc","abc"];
const result = [...x.reduce((m,s)=>m.has(s.length)?m:m.set(s.length,s),new Map())];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = ["ab","abc","abc"]`, the result is `[[2,"ab"],[3,"abc"]]`. Changing only `x` to `["k","orange"]` gives `[[1,"k"],[6,"orange"]]`.

| Input `x` | Observed result |
|---|---|
| `["ab","abc","abc"]` | `[[2,"ab"],[3,"abc"]]` |
| `["k","orange"]` | `[[1,"k"],[6,"orange"]]` |
| `[]` | `[]` |
| `["x","y","z"]` | `[[1,"x"]]` |

**Boundary check** — Test a missing entry alongside an explicitly stored undefined value. Use has when the distinction matters.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)

**Keywords:** `Map semantics, reduce, JavaScript`

**Follow-ups:**

- Which step determines the result for `["k","orange"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jsmaps-004 --- Detect a collision between numeric and textual keys after conversion to an object

**question_id:** `lab-jsmaps-004`\
**topic_id:** `lab-jsmaps`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Detect a collision between numeric and textual keys after conversion to an object. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","abc","abc"];
const result = Object.keys(Object.fromEntries(new Map([[x.length,"n"],[String(x.length),"s"]]))).length;
```

**Answer**

The first result is `1`. Map distinguishes numbers from strings but ordinary object property creation converts the number to a string.

**Real-world example**

```javascript
const x = ["ab","abc","abc"];
const result = Object.keys(Object.fromEntries(new Map([[x.length,"n"],[String(x.length),"s"]]))).length;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = ["ab","abc","abc"]`, the result is `1`. `["k","orange"]` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `["ab","abc","abc"]` | `1` |
| `["k","orange"]` | `1` |
| `[]` | `1` |
| `["x","y","z"]` | `1` |

**Boundary check** — Test a missing entry alongside an explicitly stored undefined value. Use has when the distinction matters.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)

**Keywords:** `Map semantics, keys, JavaScript`

**Follow-ups:**

- Which step determines the result for `["k","orange"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jsmaps-005 --- Implement a cache miss that preserves zero as a valid score

**question_id:** `lab-jsmaps-005`\
**topic_id:** `lab-jsmaps`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Implement a cache miss that preserves zero as a valid score. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = ["ab","abc","abc"];
const result = new Map(x.map((s,i)=>[s,i])).get("ab") ?? -1;
```

**Answer**

The first result is `0`. Nullish fallback keeps a cached zero whereas a truthiness fallback would replace it with the miss marker.

**Real-world example**

```javascript
const x = ["ab","abc","abc"];
const result = new Map(x.map((s,i)=>[s,i])).get("ab") ?? -1;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = ["ab","abc","abc"]`, the result is `0`. Changing only `x` to `["k","orange"]` gives `-1`.

| Input `x` | Observed result |
|---|---|
| `["ab","abc","abc"]` | `0` |
| `["k","orange"]` | `-1` |
| `[]` | `-1` |
| `["x","y","z"]` | `-1` |

**Boundary check** — Test a missing entry alongside an explicitly stored undefined value. Use has when the distinction matters.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)
- [MDN — Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)

**Keywords:** `Map semantics, get, JavaScript`

**Follow-ups:**

- Which step determines the result for `["k","orange"]`?
- How would you test this operation on a much larger input without relying on display formatting?


## lab-jsmaps-incident-01 --- A cached zero is recomputed repeatedly

**question_id:** `lab-jsmaps-incident-01`\
**topic_id:** `lab-jsmaps`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A cached zero is recomputed repeatedly. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
if(!cache.get(id)) load(id);
```

**Answer**

**What happens.** `!cache.get(id)` is true both when the key is missing *and* when the cached value is falsy: `0`, `''`, `false` or `null`. A computation whose valid result is 0 is treated as a cache miss every time, so the expensive load runs again on each call.

**Fix.** Check presence, not truthiness: `if (!cache.has(id)) cache.set(id, load(id));` then read `cache.get(id)`. If you cache "not found" results, store an explicit sentinel or `null` and rely on `has`.

**Watch for.** For async loads, cache the *promise* so concurrent callers share one request, and remove it if it rejects. Bound the cache size or add expiry so it doesn't grow forever. The check: a loader spy returning 0, called twice for the same ID, is invoked once.

**Real-world example** — corrected fragment

```javascript
if(!cache.has(id)) load(id);
```

**Regression check** — Cache zero and count loader calls. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [ECMAScript specification — keyed collections](https://tc39.es/ecma262/multipage/keyed-collections.html)

**Keywords:** `Map semantics exercises, scenario, recomputed, repeatedly`

**Follow-ups:**

- What changes if the cached value is undefined?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- String methods exercises
**topic_id:** `lab-jsstrings`
**priority:** `Strong`

## lab-jsstrings-001 --- Remove a query component at its first question mark

**question_id:** `lab-jsstrings-001`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Remove a query component at its first question mark. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.split("?",1)[0];
```

**Answer**

The first result is `"https://a/b"`. The split limit retains only the first field and returns the original text when the delimiter is absent.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.split("?",1)[0];
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 11. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `"https://a/b"` |
| `" foo BAR "` | `" foo BAR "` |
| `"A.B.C"` | `"A.B.C"` |
| `"aAaA"` | `"aAaA"` |
| `""` | `""` |
| `"invoice-009"` | `"invoice-009"` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, split, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-002 --- Cap a preview at six characters including its ellipsis

**question_id:** `lab-jsstrings-002`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Cap a preview at six characters including its ellipsis. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.length>6?x.slice(0,5)+"…":x;
```

**Answer**

The first result is `"https…"`. Reserving one slot for the ellipsis keeps the final width within six UTF-16 units for these inputs.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.length>6?x.slice(0,5)+"…":x;
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 6. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `"https…"` |
| `" foo BAR "` | `" foo …"` |
| `"A.B.C"` | `"A.B.C"` |
| `"aAaA"` | `"aAaA"` |
| `""` | `""` |
| `"invoice-009"` | `"invoi…"` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, slice, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-003 --- Test an extension at a specific prefix boundary

**question_id:** `lab-jsstrings-003`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Test an extension at a specific prefix boundary. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.endsWith(".B",3);
```

**Answer**

The first result is `false`. The optional end position restricts the candidate prefix so the complete string may continue after the match.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.endsWith(".B",3);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `false`. Changing only `x` to `"A.B.C"` gives `true`.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `false` |
| `" foo BAR "` | `false` |
| `"A.B.C"` | `true` |
| `"aAaA"` | `false` |
| `""` | `false` |
| `"invoice-009"` | `false` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, endsWith, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-004 --- Find the second lowercase a even when the first is at zero

**question_id:** `lab-jsstrings-004`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the second lowercase a even when the first is at zero. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.indexOf("a",x.indexOf("a")+1);
```

**Answer**

The first result is `-1`. The second search begins one position after the first match and an absent character remains absent.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.indexOf("a",x.indexOf("a")+1);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `-1`. Changing only `x` to `"aAaA"` gives `2`.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `-1` |
| `" foo BAR "` | `-1` |
| `"A.B.C"` | `-1` |
| `"aAaA"` | `2` |
| `""` | `-1` |
| `"invoice-009"` | `-1` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, indexOf, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-005 --- Extract trailing digits while keeping leading zeroes

**question_id:** `lab-jsstrings-005`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Extract trailing digits while keeping leading zeroes. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.match(/[0-9]+$/)?.[0] ?? "";
```

**Answer**

The first result is `"1"`. Anchoring the digit run at the end excludes embedded numbers and retaining a string preserves formatting.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.match(/[0-9]+$/)?.[0] ?? "";
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 1. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `"1"` |
| `" foo BAR "` | `""` |
| `"A.B.C"` | `""` |
| `"aAaA"` | `""` |
| `""` | `""` |
| `"invoice-009"` | `"009"` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, match, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-006 --- Tokenize a label on whitespace without manufacturing an empty token

**question_id:** `lab-jsstrings-006`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Tokenize a label on whitespace without manufacturing an empty token. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.match(/\S+/g) ?? [];
```

**Answer**

The first result is `["https://a/b?x=1"]`. Positive runs of nonspace characters skip edge whitespace and a missing match is mapped to an empty list.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.match(/\S+/g) ?? [];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `["https://a/b?x=1"]`. Changing only `x` to `" foo BAR "` gives `["foo","BAR"]`.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `["https://a/b?x=1"]` |
| `" foo BAR "` | `["foo","BAR"]` |
| `"A.B.C"` | `["A.B.C"]` |
| `"aAaA"` | `["aAaA"]` |
| `""` | `[]` |
| `"invoice-009"` | `["invoice-009"]` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, match, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-007 --- Produce a literal dotted hierarchy with the last level removed

**question_id:** `lab-jsstrings-007`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Produce a literal dotted hierarchy with the last level removed. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.split(".").slice(0,-1).join(".");
```

**Answer**

The first result is `""`. A string delimiter treats the dot literally and removing the last piece yields an empty parent for a single label.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.split(".").slice(0,-1).join(".");
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 0. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `""` |
| `" foo BAR "` | `""` |
| `"A.B.C"` | `"A.B"` |
| `"aAaA"` | `""` |
| `""` | `""` |
| `"invoice-009"` | `""` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, split, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-008 --- Build a fixed-width account label with a repeating fill pattern

**question_id:** `lab-jsstrings-008`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Build a fixed-width account label with a repeating fill pattern. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.padStart(10,"ab");
```

**Answer**

The first result is `"https://a/b?x=1"`. Padding repeats and truncates the fill string from the right as needed but leaves longer originals unchanged.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.padStart(10,"ab");
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `"https://a/b?x=1"`. Changing only `x` to `" foo BAR "` gives `"a foo BAR "`.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `"https://a/b?x=1"` |
| `" foo BAR "` | `"a foo BAR "` |
| `"A.B.C"` | `"ababaA.B.C"` |
| `"aAaA"` | `"abababaAaA"` |
| `""` | `"ababababab"` |
| `"invoice-009"` | `"invoice-009"` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, padStart, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-009 --- Distinguish a missing first character from an empty character value

**question_id:** `lab-jsstrings-009`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Distinguish a missing first character from an empty character value. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = [x.charAt(0),x[0]===undefined];
```

**Answer**

The first result is `["h",false]`. The method returns an empty string out of bounds while indexed access yields undefined.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = [x.charAt(0),x[0]===undefined];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `["h",false]`. Changing only `x` to `" foo BAR "` gives `[" ",false]`.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `["h",false]` |
| `" foo BAR "` | `[" ",false]` |
| `"A.B.C"` | `["A",false]` |
| `"aAaA"` | `["a",false]` |
| `""` | `["",true]` |
| `"invoice-009"` | `["i",false]` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, charAt, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-010 --- Preserve a leading indent and remove trailing whitespace only

**question_id:** `lab-jsstrings-010`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Preserve a leading indent and remove trailing whitespace only. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.trimEnd();
```

**Answer**

The first result is `"https://a/b?x=1"`. Only the right edge is trimmed so initial alignment and all internal spacing survive.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.trimEnd();
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `"https://a/b?x=1"`. Changing only `x` to `" foo BAR "` gives `" foo BAR"`.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `"https://a/b?x=1"` |
| `" foo BAR "` | `" foo BAR"` |
| `"A.B.C"` | `"A.B.C"` |
| `"aAaA"` | `"aAaA"` |
| `""` | `""` |
| `"invoice-009"` | `"invoice-009"` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, trimEnd, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-011 --- Enumerate all case-insensitive letter matches with positions

**question_id:** `lab-jsstrings-011`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Enumerate all case-insensitive letter matches with positions. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = [...x.matchAll(/a/gi)].map(m=>m.index);
```

**Answer**

The first result is `[8]`. A global iterator yields match records with source offsets instead of only the matched characters.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = [...x.matchAll(/a/gi)].map(m=>m.index);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `[8]`. Changing only `x` to `" foo BAR "` gives `[6]`.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `[8]` |
| `" foo BAR "` | `[6]` |
| `"A.B.C"` | `[0]` |
| `"aAaA"` | `[0,1,2,3]` |
| `""` | `[]` |
| `"invoice-009"` | `[]` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, matchAll, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-012 --- Replace only the first delimiter in a dotted identifier

**question_id:** `lab-jsstrings-012`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Replace only the first delimiter in a dotted identifier. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.replace(".","/");
```

**Answer**

The first result is `"https://a/b?x=1"`. A string search replaces one occurrence and punctuation has no regular expression meaning here.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.replace(".","/");
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `"https://a/b?x=1"`. Changing only `x` to `" foo BAR "` gives `" foo BAR "`.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `"https://a/b?x=1"` |
| `" foo BAR "` | `" foo BAR "` |
| `"A.B.C"` | `"A/B.C"` |
| `"aAaA"` | `"aAaA"` |
| `""` | `""` |
| `"invoice-009"` | `"invoice-009"` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, replace, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-013 --- Read a negative slice with the start and end in reverse order

**question_id:** `lab-jsstrings-013`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Read a negative slice with the start and end in reverse order. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.slice(-1,-3);
```

**Answer**

The first result is `""`. Offsets are resolved from the end and an inverted interval produces an empty result rather than reordering the endpoints.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.slice(-1,-3);
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 0. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `""` |
| `" foo BAR "` | `""` |
| `"A.B.C"` | `""` |
| `"aAaA"` | `""` |
| `""` | `""` |
| `"invoice-009"` | `""` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, slice, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-014 --- Repeat a short underline to match a field width

**question_id:** `lab-jsstrings-014`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Repeat a short underline to match a field width. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = "-".repeat(x.length);
```

**Answer**

The first result is `"---------------"`. The repeat count is an integer count of copies and a zero-length input requests an empty underline.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = "-".repeat(x.length);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `"---------------"`. Changing only `x` to `" foo BAR "` gives `"---------"`.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `"---------------"` |
| `" foo BAR "` | `"---------"` |
| `"A.B.C"` | `"-----"` |
| `"aAaA"` | `"----"` |
| `""` | `""` |
| `"invoice-009"` | `"-----------"` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, repeat, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?

## lab-jsstrings-015 --- Compare case without folding accents in an ordinal ASCII fixture

**question_id:** `lab-jsstrings-015`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compare case without folding accents in an ordinal ASCII fixture. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "https://a/b?x=1";
const result = x.toUpperCase()===x.toLowerCase();
```

**Answer**

The first result is `false`. A match indicates no cased differences in this fixture and does not prove the string contains only digits.

**Real-world example**

```javascript
const x = "https://a/b?x=1";
const result = x.toUpperCase()===x.toLowerCase();
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "https://a/b?x=1"`, the result is `false`. `" foo BAR "` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `"https://a/b?x=1"` | `false` |
| `" foo BAR "` | `false` |
| `"A.B.C"` | `false` |
| `"aAaA"` | `false` |
| `""` | `true` |
| `"invoice-009"` | `false` |

**Boundary check** — Include an emoji and a combining accent. Indexing by code unit and iterating by code point can produce different boundaries.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)
- [MDN — String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)

**Keywords:** `String methods, toUpperCase, JavaScript`

**Follow-ups:**

- Which step determines the result for `" foo BAR "`?
- What input would expose an incorrect assumption about string methods in this implementation?


## lab-jsstrings-incident-01 --- A redaction leaves repeated placeholders

**question_id:** `lab-jsstrings-incident-01`\
**topic_id:** `lab-jsstrings`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A redaction leaves repeated placeholders. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
text.replace(token,"***")
```

**Answer**

**What happens.** `String.prototype.replace` with a string pattern replaces only the *first* occurrence. A token that appears three times in the text is redacted once, and the other two copies (for example an API key or email address) remain visible in logs or exports.

**Fix.** Use `replaceAll(token, '***')`, which replaces every literal occurrence. Check the token isn't empty first: `'abc'.replaceAll('', '*')` inserts `*` between every character.

**Watch for.** With a regex, `replaceAll` requires the `g` flag, and building a regex from user input needs escaping. Redaction is safer as allow-listing (only log known safe fields) than as hunting for secrets after the fact. The check: `'k1 x k1 y k1'.replaceAll('k1', '***')` contains no `k1`, and an empty token is rejected.

**Real-world example** — corrected fragment

```javascript
text.replaceAll(token,"***")
```

**Regression check** — Repeat the same token three times. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [ECMAScript specification — text processing](https://tc39.es/ecma262/multipage/text-processing.html)

**Keywords:** `String methods exercises, scenario, repeated, placeholders`

**Follow-ups:**

- What changes if the replacement includes a dollar sign?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Number conversion exercises
**topic_id:** `lab-jsnumbers`
**priority:** `Strong`

## lab-jsnumbers-001 --- Identify a numeric field that JavaScript converts to negative zero

**question_id:** `lab-jsnumbers-001`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Identify a numeric field that JavaScript converts to negative zero. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = Object.is(Number(x),-0);
```

**Answer**

The first result is `false`. Ordinary equality treats both zeros alike while Object.is preserves the sign of a converted zero.

**Real-world example**

```javascript
const x = "  ";
const result = Object.is(Number(x),-0);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "  "`, the result is `false`. Changing only `x` to `"-0"` gives `true`.

| Input `x` | Observed result |
|---|---|
| `"  "` | `false` |
| `"3.14"` | `false` |
| `"0x20"` | `false` |
| `"2e4"` | `false` |
| `"12kg"` | `false` |
| `"-0"` | `true` |
| `"Infinity"` | `false` |
| `"-2"` | `false` |
| `""` | `false` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, is, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?

## lab-jsnumbers-002 --- Check if an input represents an integer after numeric conversion

**question_id:** `lab-jsnumbers-002`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Check if an input represents an integer after numeric conversion. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = Number.isInteger(Number(x));
```

**Answer**

The first result is `true`. The inner conversion accepts whitespace and scientific notation so an integer result alone does not enforce decimal input syntax.

**Real-world example**

```javascript
const x = "  ";
const result = Number.isInteger(Number(x));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "  "`, the result is `true`. Changing only `x` to `"3.14"` gives `false`.

| Input `x` | Observed result |
|---|---|
| `"  "` | `true` |
| `"3.14"` | `false` |
| `"0x20"` | `true` |
| `"2e4"` | `true` |
| `"12kg"` | `false` |
| `"-0"` | `true` |
| `"Infinity"` | `false` |
| `"-2"` | `true` |
| `""` | `true` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, isInteger, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?

## lab-jsnumbers-003 --- Contrast full-field conversion with floating point prefix parsing

**question_id:** `lab-jsnumbers-003`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Contrast full-field conversion with floating point prefix parsing. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = [Number.isNaN(Number(x)),Number.isNaN(parseFloat(x))];
```

**Answer**

The first result is `[false,true]`. Number requires a complete numeric representation while parseFloat can stop after a valid prefix and ignores the remaining suffix.

**Real-world example**

```javascript
const x = "  ";
const result = [Number.isNaN(Number(x)),Number.isNaN(parseFloat(x))];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "  "`, the result is `[false,true]`. Changing only `x` to `"3.14"` gives `[false,false]`.

| Input `x` | Observed result |
|---|---|
| `"  "` | `[false,true]` |
| `"3.14"` | `[false,false]` |
| `"0x20"` | `[false,false]` |
| `"2e4"` | `[false,false]` |
| `"12kg"` | `[true,false]` |
| `"-0"` | `[false,false]` |
| `"Infinity"` | `[false,false]` |
| `"-2"` | `[false,false]` |
| `""` | `[false,true]` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, isNaN, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?

## lab-jsnumbers-004 --- Reject empty strings and unbounded numeric input

**question_id:** `lab-jsnumbers-004`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Reject empty strings and unbounded numeric input. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = x.trim()!=="" && Number.isFinite(Number(x));
```

**Answer**

The first result is `false`. The explicit blank check prevents automatic conversion to zero and the finiteness check excludes either infinity.

**Real-world example**

```javascript
const x = "  ";
const result = x.trim()!=="" && Number.isFinite(Number(x));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "  "`, the result is `false`. Changing only `x` to `"3.14"` gives `true`.

| Input `x` | Observed result |
|---|---|
| `"  "` | `false` |
| `"3.14"` | `true` |
| `"0x20"` | `true` |
| `"2e4"` | `true` |
| `"12kg"` | `false` |
| `"-0"` | `true` |
| `"Infinity"` | `false` |
| `"-2"` | `true` |
| `""` | `false` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, trim, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?

## lab-jsnumbers-005 --- Expose the signed 32-bit conversion used in a binary protocol

**question_id:** `lab-jsnumbers-005`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Expose the signed 32-bit conversion used in a binary protocol. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = Number(x) >> 0;
```

**Answer**

The first result is `0`. Bitwise coercion truncates fractional values and maps nonfinite values to zero so it is unsuitable as validation.

**Real-world example**

```javascript
const x = "  ";
const result = Number(x) >> 0;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "  "`, the result is `0`. Changing only `x` to `"3.14"` gives `3`.

| Input `x` | Observed result |
|---|---|
| `"  "` | `0` |
| `"3.14"` | `3` |
| `"0x20"` | `32` |
| `"2e4"` | `20000` |
| `"12kg"` | `0` |
| `"-0"` | `0` |
| `"Infinity"` | `0` |
| `"-2"` | `-2` |
| `""` | `0` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, jsnumbers, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?

## lab-jsnumbers-006 --- Show a price in exponential notation with two fractional digits

**question_id:** `lab-jsnumbers-006`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Show a price in exponential notation with two fractional digits. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = Number(x).toExponential(2);
```

**Answer**

The first result is `"0.00e+0"`. The precision argument controls digits after the decimal point in the significand and the returned value is text.

**Real-world example**

```javascript
const x = "  ";
const result = Number(x).toExponential(2);
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 2 Unicode code points and the displayed result contains 7. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  "` | `"0.00e+0"` |
| `"3.14"` | `"3.14e+0"` |
| `"0x20"` | `"3.20e+1"` |
| `"2e4"` | `"2.00e+4"` |
| `"12kg"` | `"NaN"` |
| `"-0"` | `"0.00e+0"` |
| `"Infinity"` | `"Infinity"` |
| `"-2"` | `"-2.00e+0"` |
| `""` | `"0.00e+0"` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, toExponential, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?

## lab-jsnumbers-007 --- Extract the unsigned representation used by a checksum index

**question_id:** `lab-jsnumbers-007`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Extract the unsigned representation used by a checksum index. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = Number(x) >>> 0;
```

**Answer**

The first result is `0`. Unsigned right shift by zero converts to the low 32 bits and treats the result as a nonnegative number.

**Real-world example**

```javascript
const x = "  ";
const result = Number(x) >>> 0;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "  "`, the result is `0`. Changing only `x` to `"3.14"` gives `3`.

| Input `x` | Observed result |
|---|---|
| `"  "` | `0` |
| `"3.14"` | `3` |
| `"0x20"` | `32` |
| `"2e4"` | `20000` |
| `"12kg"` | `0` |
| `"-0"` | `0` |
| `"Infinity"` | `0` |
| `"-2"` | `4294967294` |
| `""` | `0` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, jsnumbers, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?

## lab-jsnumbers-008 --- Compute the nearest single-precision approximation

**question_id:** `lab-jsnumbers-008`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute the nearest single-precision approximation. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = String(Math.fround(Number(x)));
```

**Answer**

The first result is `"0"`. Rounding to float32 may discard precision before a value is passed to a graphics or binary interface.

**Real-world example**

```javascript
const x = "  ";
const result = String(Math.fround(Number(x)));
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 2 Unicode code points and the displayed result contains 1. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  "` | `"0"` |
| `"3.14"` | `"3.140000104904175"` |
| `"0x20"` | `"32"` |
| `"2e4"` | `"20000"` |
| `"12kg"` | `"NaN"` |
| `"-0"` | `"0"` |
| `"Infinity"` | `"Infinity"` |
| `"-2"` | `"-2"` |
| `""` | `"0"` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, fround, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?

## lab-jsnumbers-009 --- Render a base-sixteen status code after parsing a decimal field

**question_id:** `lab-jsnumbers-009`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Render a base-sixteen status code after parsing a decimal field. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = Number(x).toString(16);
```

**Answer**

The first result is `"0"`. Radix conversion formats the numeric value and does not retain the original notation or leading whitespace.

**Real-world example**

```javascript
const x = "  ";
const result = Number(x).toString(16);
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 2 Unicode code points and the displayed result contains 1. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  "` | `"0"` |
| `"3.14"` | `"3.23d70a3d70a3e"` |
| `"0x20"` | `"20"` |
| `"2e4"` | `"4e20"` |
| `"12kg"` | `"NaN"` |
| `"-0"` | `"0"` |
| `"Infinity"` | `"Infinity"` |
| `"-2"` | `"-2"` |
| `""` | `"0"` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, toString, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?

## lab-jsnumbers-010 --- Inspect loss of significance when adding a tiny correction

**question_id:** `lab-jsnumbers-010`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Inspect loss of significance when adding a tiny correction. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "  ";
const result = Number(x)+Number.EPSILON===Number(x);
```

**Answer**

The first result is `false`. The spacing between representable values grows with magnitude so a fixed epsilon can disappear at larger scales.

**Real-world example**

```javascript
const x = "  ";
const result = Number(x)+Number.EPSILON===Number(x);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "  "`, the result is `false`. Changing only `x` to `"0x20"` gives `true`.

| Input `x` | Observed result |
|---|---|
| `"  "` | `false` |
| `"3.14"` | `false` |
| `"0x20"` | `true` |
| `"2e4"` | `true` |
| `"12kg"` | `false` |
| `"-0"` | `false` |
| `"Infinity"` | `true` |
| `"-2"` | `false` |
| `""` | `false` |

**Boundary check** — Try an empty string, whitespace and trailing text. Whole-value numeric conversion and prefix parsing accept different inputs.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion, jsnumbers, JavaScript`

**Follow-ups:**

- Which step determines the result for `"3.14"`?
- What input would expose an incorrect assumption about number conversion in this implementation?


## lab-jsnumbers-incident-01 --- A quantity field accepts 12kg

**question_id:** `lab-jsnumbers-incident-01`\
**topic_id:** `lab-jsnumbers`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A quantity field accepts 12kg. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
parseInt(raw,10)
```

**Answer**

**What happens.** `parseInt` reads digits from the start and stops at the first character that isn't one, returning what it has so far. `parseInt('12kg', 10)` returns `12`, `parseInt('1e3', 10)` returns `1`, and `parseInt(' 12')` ignores the space. Invalid input is accepted as a valid quantity.

**Fix.** Validate the *entire* input first, then convert: `/^[0-9]+$/.test(raw) ? Number(raw) : NaN`, and check the result with `Number.isSafeInteger` plus your business bounds (for example 1–999). Return a clear validation error to the user instead of guessing.

**Watch for.** `Number('')` is `0` and `Number(' 12 ')` is `12`, so `Number` alone isn't strict either. Very long digit strings exceed `Number.MAX_SAFE_INTEGER` and lose precision. Use an `<input type="number">` or `inputmode="numeric"` for the UI, but always validate again on the server. The check: `'12'` gives 12, while `'12kg'`, `''`, `'-1'` and `'1e3'` are rejected.

**Real-world example** — corrected fragment

```javascript
const n=/^[0-9]+$/.test(raw)?Number(raw):NaN; if(!Number.isSafeInteger(n)) throw Error();
```

**Regression check** — Compare 12, 12kg and blank. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [MDN — Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number)

**Keywords:** `Number conversion exercises, scenario, accepts, 12kg`

**Follow-ups:**

- What changes if the quantity exceeds MAX_SAFE_INTEGER?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- UTC dates exercises
**topic_id:** `lab-jstime`
**priority:** `Strong`

## lab-jstime-001 --- Build a month number for a human-facing UTC report

**question_id:** `lab-jstime-001`\
**topic_id:** `lab-jstime`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Build a month number for a human-facing UTC report. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(x).getUTCMonth()+1;
```

**Answer**

The first result is `2`. JavaScript counts months from zero and a reporting interface normally counts January as one.

**Real-world example**

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(x).getUTCMonth()+1;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "2024-02-29T23:59:50Z"`, the result is `2`. Changing only `x` to `"2026-01-31T12:00:00Z"` gives `1`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29T23:59:50Z"` | `2` |
| `"2026-01-31T12:00:00Z"` | `1` |
| `"1970-01-01T00:00:00Z"` | `1` |

**Boundary check** — Change the host time zone and repeat the check. Mixing UTC setters with local getters can move the displayed result across midnight.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

**Keywords:** `UTC dates, getUTCMonth, JavaScript`

**Follow-ups:**

- Which step determines the result for `"2026-01-31T12:00:00Z"`?
- What input would expose an incorrect assumption about utc dates in this implementation?

## lab-jstime-002 --- Calculate the last date number of a UTC month

**question_id:** `lab-jstime-002`\
**topic_id:** `lab-jstime`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Calculate the last date number of a UTC month. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(Date.UTC(new Date(x).getUTCFullYear(),new Date(x).getUTCMonth()+1,0)).getUTCDate();
```

**Answer**

The first result is `29`. Day zero borrows the final day from the preceding month and the constructor handles leap years.

**Real-world example**

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(Date.UTC(new Date(x).getUTCFullYear(),new Date(x).getUTCMonth()+1,0)).getUTCDate();
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "2024-02-29T23:59:50Z"`, the result is `29`. Changing only `x` to `"2026-01-31T12:00:00Z"` gives `31`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29T23:59:50Z"` | `29` |
| `"2026-01-31T12:00:00Z"` | `31` |
| `"1970-01-01T00:00:00Z"` | `31` |

**Boundary check** — Change the host time zone and repeat the check. Mixing UTC setters with local getters can move the displayed result across midnight.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

**Keywords:** `UTC dates, UTC, JavaScript`

**Follow-ups:**

- Which step determines the result for `"2026-01-31T12:00:00Z"`?
- What input would expose an incorrect assumption about utc dates in this implementation?

## lab-jstime-003 --- Advance an event by exactly ninety elapsed seconds

**question_id:** `lab-jstime-003`\
**topic_id:** `lab-jstime`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Advance an event by exactly ninety elapsed seconds. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(Date.parse(x)+90000).toISOString();
```

**Answer**

The first result is `"2024-03-01T00:01:20.000Z"`. The numeric timestamp uses milliseconds and elapsed duration arithmetic is independent of local clock transitions.

**Real-world example**

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(Date.parse(x)+90000).toISOString();
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 20 Unicode code points and the displayed result contains 24. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29T23:59:50Z"` | `"2024-03-01T00:01:20.000Z"` |
| `"2026-01-31T12:00:00Z"` | `"2026-01-31T12:01:30.000Z"` |
| `"1970-01-01T00:00:00Z"` | `"1970-01-01T00:01:30.000Z"` |

**Boundary check** — Change the host time zone and repeat the check. Mixing UTC setters with local getters can move the displayed result across midnight.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

**Keywords:** `UTC dates, parse, JavaScript`

**Follow-ups:**

- Which step determines the result for `"2026-01-31T12:00:00Z"`?
- What input would expose an incorrect assumption about utc dates in this implementation?

## lab-jstime-004 --- Recover a timestamp from its UTC components without dropping the time of day

**question_id:** `lab-jstime-004`\
**topic_id:** `lab-jstime`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Recover a timestamp from its UTC components without dropping the time of day. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(Date.UTC(...[+x.slice(0,4),+x.slice(5,7)-1,+x.slice(8,10),+x.slice(11,13),+x.slice(14,16),+x.slice(17,19)])).toISOString();
```

**Answer**

The first result is `"2024-02-29T23:59:50.000Z"`. Fixed-width UTC timestamps permit positional extraction and the numeric month needs the zero-based Date convention before reconstruction.

**Real-world example**

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(Date.UTC(...[+x.slice(0,4),+x.slice(5,7)-1,+x.slice(8,10),+x.slice(11,13),+x.slice(14,16),+x.slice(17,19)])).toISOString();
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 20 Unicode code points and the displayed result contains 24. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29T23:59:50Z"` | `"2024-02-29T23:59:50.000Z"` |
| `"2026-01-31T12:00:00Z"` | `"2026-01-31T12:00:00.000Z"` |
| `"1970-01-01T00:00:00Z"` | `"1970-01-01T00:00:00.000Z"` |

**Boundary check** — Change the host time zone and repeat the check. Mixing UTC setters with local getters can move the displayed result across midnight.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

**Keywords:** `UTC dates, UTC, JavaScript`

**Follow-ups:**

- Which step determines the result for `"2026-01-31T12:00:00Z"`?
- What input would expose an incorrect assumption about utc dates in this implementation?

## lab-jstime-005 --- Generate an HTTP date header in GMT

**question_id:** `lab-jstime-005`\
**topic_id:** `lab-jstime`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Generate an HTTP date header in GMT. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(x).toUTCString();
```

**Answer**

The first result is `"Thu, 29 Feb 2024 23:59:50 GMT"`. The UTC formatter uses an English weekday and month with second precision rather than the local browser language.

**Real-world example**

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(x).toUTCString();
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 20 Unicode code points and the displayed result contains 29. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29T23:59:50Z"` | `"Thu, 29 Feb 2024 23:59:50 GMT"` |
| `"2026-01-31T12:00:00Z"` | `"Sat, 31 Jan 2026 12:00:00 GMT"` |
| `"1970-01-01T00:00:00Z"` | `"Thu, 01 Jan 1970 00:00:00 GMT"` |

**Boundary check** — Change the host time zone and repeat the check. Mixing UTC setters with local getters can move the displayed result across midnight.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

**Keywords:** `UTC dates, toUTCString, JavaScript`

**Follow-ups:**

- Which step determines the result for `"2026-01-31T12:00:00Z"`?
- What input would expose an incorrect assumption about utc dates in this implementation?

## lab-jstime-006 --- Measure time elapsed since the beginning of a UTC day

**question_id:** `lab-jstime-006`\
**topic_id:** `lab-jstime`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Measure time elapsed since the beginning of a UTC day. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "2024-02-29T23:59:50Z";
const result = Date.parse(x)-Date.parse(x.slice(0,10)+"T00:00:00Z");
```

**Answer**

The first result is `86390000`. The explicit UTC midnight is appropriate for these normalized Z timestamps and the numeric difference remains in milliseconds.

**Real-world example**

```javascript
const x = "2024-02-29T23:59:50Z";
const result = Date.parse(x)-Date.parse(x.slice(0,10)+"T00:00:00Z");
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "2024-02-29T23:59:50Z"`, the result is `86390000`. Changing only `x` to `"2026-01-31T12:00:00Z"` gives `43200000`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29T23:59:50Z"` | `86390000` |
| `"2026-01-31T12:00:00Z"` | `43200000` |
| `"1970-01-01T00:00:00Z"` | `0` |

**Boundary check** — Change the host time zone and repeat the check. Mixing UTC setters with local getters can move the displayed result across midnight.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

**Keywords:** `UTC dates, parse, JavaScript`

**Follow-ups:**

- Which step determines the result for `"2026-01-31T12:00:00Z"`?
- What input would expose an incorrect assumption about utc dates in this implementation?

## lab-jstime-007 --- Detect invalid date values before producing JSON

**question_id:** `lab-jstime-007`\
**topic_id:** `lab-jstime`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Detect invalid date values before producing JSON. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(x+"?").toJSON();
```

**Answer**

The first result is `null`. Invalid dates serialize to null through toJSON whereas explicitly formatting one with toISOString would throw.

**Real-world example**

```javascript
const x = "2024-02-29T23:59:50Z";
const result = new Date(x+"?").toJSON();
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "2024-02-29T23:59:50Z"`, the result is `null`. `"2026-01-31T12:00:00Z"` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29T23:59:50Z"` | `null` |
| `"2026-01-31T12:00:00Z"` | `null` |
| `"1970-01-01T00:00:00Z"` | `null` |

**Boundary check** — Change the host time zone and repeat the check. Mixing UTC setters with local getters can move the displayed result across midnight.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

**Keywords:** `UTC dates, toJSON, JavaScript`

**Follow-ups:**

- Which step determines the result for `"2026-01-31T12:00:00Z"`?
- What input would expose an incorrect assumption about utc dates in this implementation?

## lab-jstime-008 --- Get the calendar weekday with Sunday represented as seven

**question_id:** `lab-jstime-008`\
**topic_id:** `lab-jstime`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Get the calendar weekday with Sunday represented as seven. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "2024-02-29T23:59:50Z";
const result = ((new Date(x).getUTCDay()+6)%7)+1;
```

**Answer**

The first result is `4`. Rotating the zero-based Sunday convention yields the Monday-first numbering used in ISO-style weekday displays.

**Real-world example**

```javascript
const x = "2024-02-29T23:59:50Z";
const result = ((new Date(x).getUTCDay()+6)%7)+1;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "2024-02-29T23:59:50Z"`, the result is `4`. Changing only `x` to `"2026-01-31T12:00:00Z"` gives `6`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29T23:59:50Z"` | `4` |
| `"2026-01-31T12:00:00Z"` | `6` |
| `"1970-01-01T00:00:00Z"` | `4` |

**Boundary check** — Change the host time zone and repeat the check. Mixing UTC setters with local getters can move the displayed result across midnight.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

**Keywords:** `UTC dates, getUTCDay, JavaScript`

**Follow-ups:**

- Which step determines the result for `"2026-01-31T12:00:00Z"`?
- What input would expose an incorrect assumption about utc dates in this implementation?


## lab-jstime-incident-01 --- A UTC report shifts a day west of London

**question_id:** `lab-jstime-incident-01`\
**topic_id:** `lab-jstime`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A UTC report shifts a day west of London. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
date.getDate()
```

**Answer**

**What happens.** `Date` stores an instant in UTC, but `getDate()` returns the day of the month in the *browser's local time zone*. A report generated for `2026-03-01T00:30:00Z` shows 28 February for users west of UTC (in the Americas), so the same report shows different dates to different users.

**Fix.** If the report is defined in UTC, read UTC fields consistently: `getUTCDate()`, `getUTCMonth()`, `getUTCFullYear()`. For display, format with an explicit zone: `new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC' }).format(date)`.

**Watch for.** Decide which time zone a "day" belongs to in the business rules (UTC, the store's zone, or the user's) and use it everywhere, including server-side grouping. Parsing `'2026-03-01'` as a date-only string gives UTC midnight, while `'2026-03-01T00:00'` gives local midnight. The check: run the test with `TZ=America/New_York` and assert the reported day is 1.

**Real-world example** — corrected fragment

```javascript
date.getUTCDate()
```

**Regression check** — Render midnight UTC under two time zones. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [MDN — Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date)

**Keywords:** `UTC dates exercises, scenario, west, london`

**Follow-ups:**

- What changes if the reporting day follows a named zone?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Math functions exercises
**topic_id:** `lab-jsmath`
**priority:** `Strong`

## lab-jsmath-001 --- Compare truncation and rounding toward negative infinity

**question_id:** `lab-jsmath-001`\
**topic_id:** `lab-jsmath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compare truncation and rounding toward negative infinity. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = -2.7;
const result = [Math.trunc(x),Math.floor(x)];
```

**Answer**

The first result is `[-2,-3]`. Negative fractional values separate the two operations because truncation approaches zero.

**Real-world example**

```javascript
const x = -2.7;
const result = [Math.trunc(x),Math.floor(x)];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = -2.7`, the result is `[-2,-3]`. Changing only `x` to `-1` gives `[-1,-1]`.

| Input `x` | Observed result |
|---|---|
| `-2.7` | `[-2,-3]` |
| `-1` | `[-1,-1]` |
| `-0.5` | `[0,-1]` |
| `0` | `[0,0]` |
| `1.5` | `[1,1]` |
| `4` | `[4,4]` |
| `81` | `[81,81]` |

**Boundary check** — Include negative zero and a non-finite value. JSON output can hide both, so inspect Object.is and Number.isFinite before serialization.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)

**Keywords:** `Math functions, trunc, JavaScript`

**Follow-ups:**

- Which step determines the result for `-1`?
- What input would expose an incorrect assumption about math functions in this implementation?

## lab-jsmath-002 --- Detect a rounded negative zero in a chart label

**question_id:** `lab-jsmath-002`\
**topic_id:** `lab-jsmath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Detect a rounded negative zero in a chart label. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = -2.7;
const result = Object.is(Math.round(x),-0);
```

**Answer**

The first result is `false`. A tie at negative one half moves toward positive infinity while retaining a negative sign on zero.

**Real-world example**

```javascript
const x = -2.7;
const result = Object.is(Math.round(x),-0);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = -2.7`, the result is `false`. Changing only `x` to `-0.5` gives `true`.

| Input `x` | Observed result |
|---|---|
| `-2.7` | `false` |
| `-1` | `false` |
| `-0.5` | `true` |
| `0` | `false` |
| `1.5` | `false` |
| `4` | `false` |
| `81` | `false` |

**Boundary check** — Include negative zero and a non-finite value. JSON output can hide both, so inspect Object.is and Number.isFinite before serialization.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)

**Keywords:** `Math functions, is, JavaScript`

**Follow-ups:**

- Which step determines the result for `-1`?
- What input would expose an incorrect assumption about math functions in this implementation?

## lab-jsmath-003 --- Compute the length of a vector without manually squaring its coordinates

**question_id:** `lab-jsmath-003`\
**topic_id:** `lab-jsmath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute the length of a vector without manually squaring its coordinates. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = -2.7;
const result = Math.hypot(x,4);
```

**Answer**

The first result is `4.825971404805461`. Hypot combines orthogonal components into a Euclidean length and handles very different component magnitudes.

**Real-world example**

```javascript
const x = -2.7;
const result = Math.hypot(x,4);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = -2.7`, the result is `4.825971404805461`. Changing only `x` to `-1` gives `4.123105625617661`.

| Input `x` | Observed result |
|---|---|
| `-2.7` | `4.825971404805461` |
| `-1` | `4.123105625617661` |
| `-0.5` | `4.031128874149275` |
| `0` | `4` |
| `1.5` | `4.272001872658765` |
| `4` | `5.656854249492381` |
| `81` | `81.09870529176159` |

**Boundary check** — Include negative zero and a non-finite value. JSON output can hide both, so inspect Object.is and Number.isFinite before serialization.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)

**Keywords:** `Math functions, hypot, JavaScript`

**Follow-ups:**

- Which step determines the result for `-1`?
- What input would expose an incorrect assumption about math functions in this implementation?

## lab-jsmath-004 --- Estimate a tiny compounded rate without subtracting nearly equal values

**question_id:** `lab-jsmath-004`\
**topic_id:** `lab-jsmath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Estimate a tiny compounded rate without subtracting nearly equal values. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = -2.7;
const result = Math.expm1(x/1e10);
```

**Answer**

The first result is `-2.6999999996355e-10`. The specialized exponential-minus-one operation avoids cancellation when the exponent is very close to zero.

**Real-world example**

```javascript
const x = -2.7;
const result = Math.expm1(x/1e10);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = -2.7`, the result is `-2.6999999996355e-10`. Changing only `x` to `-1` gives `-9.999999999500001e-11`.

| Input `x` | Observed result |
|---|---|
| `-2.7` | `-2.6999999996355e-10` |
| `-1` | `-9.999999999500001e-11` |
| `-0.5` | `-4.999999999875e-11` |
| `0` | `0` |
| `1.5` | `1.5000000001125e-10` |
| `4` | `4.0000000008e-10` |
| `81` | `8.100000032805e-9` |

**Boundary check** — Include negative zero and a non-finite value. JSON output can hide both, so inspect Object.is and Number.isFinite before serialization.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)

**Keywords:** `Math functions, jsmath, JavaScript`

**Follow-ups:**

- Which step determines the result for `-1`?
- What input would expose an incorrect assumption about math functions in this implementation?

## lab-jsmath-005 --- Recover the real cube root of a negative reading

**question_id:** `lab-jsmath-005`\
**topic_id:** `lab-jsmath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Recover the real cube root of a negative reading. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = -2.7;
const result = Math.cbrt(x);
```

**Answer**

The first result is `-1.3924766500838337`. The cube root accepts negative real numbers whereas a fractional power can return NaN on that domain.

**Real-world example**

```javascript
const x = -2.7;
const result = Math.cbrt(x);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = -2.7`, the result is `-1.3924766500838337`. Changing only `x` to `-1` gives `-1`.

| Input `x` | Observed result |
|---|---|
| `-2.7` | `-1.3924766500838337` |
| `-1` | `-1` |
| `-0.5` | `-0.7937005259840998` |
| `0` | `0` |
| `1.5` | `1.1447142425533319` |
| `4` | `1.5874010519681996` |
| `81` | `4.326748710922225` |

**Boundary check** — Include negative zero and a non-finite value. JSON output can hide both, so inspect Object.is and Number.isFinite before serialization.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)

**Keywords:** `Math functions, cbrt, JavaScript`

**Follow-ups:**

- Which step determines the result for `-1`?
- What input would expose an incorrect assumption about math functions in this implementation?

## lab-jsmath-006 --- Find the domain boundary for a logarithmic growth chart

**question_id:** `lab-jsmath-006`\
**topic_id:** `lab-jsmath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the domain boundary for a logarithmic growth chart. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = -2.7;
const result = String(Math.log1p(x));
```

**Answer**

The first result is `"NaN"`. A change below minus one gives no real logarithm while minus one itself tends to negative infinity, so validate the fractional change before plotting it.

**Real-world example**

```javascript
const x = -2.7;
const result = String(Math.log1p(x));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = -2.7`, the result is `"NaN"`. Changing only `x` to `-1` gives `"-Infinity"`.

| Input `x` | Observed result |
|---|---|
| `-2.7` | `"NaN"` |
| `-1` | `"-Infinity"` |
| `-0.5` | `"-0.6931471805599453"` |
| `0` | `"0"` |
| `1.5` | `"0.9162907318741551"` |
| `4` | `"1.6094379124341003"` |
| `81` | `"4.406719247264253"` |

**Boundary check** — Include negative zero and a non-finite value. JSON output can hide both, so inspect Object.is and Number.isFinite before serialization.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)

**Keywords:** `Math functions, jsmath, JavaScript`

**Follow-ups:**

- Which step determines the result for `-1`?
- What input would expose an incorrect assumption about math functions in this implementation?

## lab-jsmath-007 --- Generate an exact low-word product for integer hashing

**question_id:** `lab-jsmath-007`\
**topic_id:** `lab-jsmath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Generate an exact low-word product for integer hashing. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = -2.7;
const result = Math.imul(x,2147483647);
```

**Answer**

The first result is `2`. The inputs are converted to 32-bit integers and multiplication returns the signed low word without floating point product rounding.

**Real-world example**

```javascript
const x = -2.7;
const result = Math.imul(x,2147483647);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = -2.7`, the result is `2`. Changing only `x` to `-1` gives `-2147483647`.

| Input `x` | Observed result |
|---|---|
| `-2.7` | `2` |
| `-1` | `-2147483647` |
| `-0.5` | `0` |
| `0` | `0` |
| `1.5` | `2147483647` |
| `4` | `-4` |
| `81` | `2147483567` |

**Boundary check** — Include negative zero and a non-finite value. JSON output can hide both, so inspect Object.is and Number.isFinite before serialization.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)

**Keywords:** `Math functions, imul, JavaScript`

**Follow-ups:**

- Which step determines the result for `-1`?
- What input would expose an incorrect assumption about math functions in this implementation?

## lab-jsmath-008 --- Locate a point relative to the negative horizontal axis

**question_id:** `lab-jsmath-008`\
**topic_id:** `lab-jsmath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Locate a point relative to the negative horizontal axis. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = -2.7;
const result = Math.atan2(x,-1);
```

**Answer**

The first result is `-1.925501978805837`. A two-argument angle retains quadrant information lost by forming the ratio first and returns radians.

**Real-world example**

```javascript
const x = -2.7;
const result = Math.atan2(x,-1);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = -2.7`, the result is `-1.925501978805837`. Changing only `x` to `-1` gives `-2.356194490192345`.

| Input `x` | Observed result |
|---|---|
| `-2.7` | `-1.925501978805837` |
| `-1` | `-2.356194490192345` |
| `-0.5` | `-2.677945044588987` |
| `0` | `3.141592653589793` |
| `1.5` | `2.1587989303424644` |
| `4` | `1.8157749899217608` |
| `81` | `1.5831413786391213` |

**Boundary check** — Include negative zero and a non-finite value. JSON output can hide both, so inspect Object.is and Number.isFinite before serialization.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)

**Keywords:** `Math functions, jsmath, JavaScript`

**Follow-ups:**

- Which step determines the result for `-1`?
- What input would expose an incorrect assumption about math functions in this implementation?


## lab-jsmath-incident-01 --- A page counter hides the final partial page

**question_id:** `lab-jsmath-incident-01`\
**topic_id:** `lab-jsmath`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A page counter hides the final partial page. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
Math.floor(total/size)
```

**Answer**

**What happens.** `Math.floor(total / size)` drops the remainder. With 101 items and 10 per page it returns 10, so the eleventh page holding the last item is never offered and that item can't be reached.

**Fix.** Round up: `Math.ceil(total / size)` gives 11. Validate `size > 0` first, since dividing by zero gives `Infinity`. Decide what zero items means (0 pages, or one empty page) and implement it explicitly.

**Watch for.** Clamp the requested page number to `1..pageCount` so a stale link doesn't request a page past the end. With integer-only arithmetic elsewhere, `Math.floor((total + size - 1) / size)` is the equivalent formula. The check: `(101, 10)` gives 11, `(100, 10)` gives 10, `(0, 10)` gives 0, and size 0 throws.

**Real-world example** — corrected fragment

```javascript
Math.ceil(total/size)
```

**Regression check** — Compare 20 and 21 rows at size ten. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [MDN — Math](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math)

**Keywords:** `Math functions exercises, scenario, final, partial`

**Follow-ups:**

- What changes if the page size is zero?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- JSON conversion exercises
**topic_id:** `lab-jsjson`
**priority:** `Strong`

## lab-jsjson-001 --- Restrict serialized output to a property allowlist at every nesting depth

**question_id:** `lab-jsjson-001`\
**topic_id:** `lab-jsjson`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Restrict serialized output to a property allowlist at every nesting depth. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.stringify(x,["id","nested"]);
```

**Answer**

The first result is `"{\"id\":7}"`. The replacer array controls included property names throughout the object tree so a retained nested object may become empty.

**Real-world example**

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.stringify(x,["id","nested"]);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"price":4,"draft":true,"id":7}`, the result is `"{\"id\":7}"`. Changing only `x` to `{"id":0,"nested":{"price":8}}` gives `"{\"id\":0,\"nested\":{}}"`.

| Input `x` | Observed result |
|---|---|
| `{"price":4,"draft":true,"id":7}` | `"{\"id\":7}"` |
| `{"id":0,"nested":{"price":8}}` | `"{\"id\":0,\"nested\":{}}"` |
| `{}` | `"{}"` |

**Boundary check** — Compare an undefined property with an undefined array element. JSON omits the property but retains the array position as null.

**Official documentation**

- [ECMAScript specification — structured data](https://tc39.es/ecma262/multipage/structured-data.html)
- [MDN — JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)

**Keywords:** `JSON conversion, stringify, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"id":0,"nested":{"price":8}}`?
- What input would expose an incorrect assumption about json conversion in this implementation?

## lab-jsjson-002 --- Transform a numeric field during deserialization

**question_id:** `lab-jsjson-002`\
**topic_id:** `lab-jsjson`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Transform a numeric field during deserialization. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.parse(JSON.stringify(x),(k,v)=>k==="price"?v*100:v);
```

**Answer**

The first result is `{"price":400,"draft":true,"id":7}`. The reviver receives child properties before their containing object and can apply the same conversion to nested fields.

**Real-world example**

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.parse(JSON.stringify(x),(k,v)=>k==="price"?v*100:v);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"price":4,"draft":true,"id":7}`, the result is `{"price":400,"draft":true,"id":7}`. Changing only `x` to `{"id":0,"nested":{"price":8}}` gives `{"id":0,"nested":{"price":800}}`.

| Input `x` | Observed result |
|---|---|
| `{"price":4,"draft":true,"id":7}` | `{"price":400,"draft":true,"id":7}` |
| `{"id":0,"nested":{"price":8}}` | `{"id":0,"nested":{"price":800}}` |
| `{}` | `{}` |

**Boundary check** — Compare an undefined property with an undefined array element. JSON omits the property but retains the array position as null.

**Official documentation**

- [ECMAScript specification — structured data](https://tc39.es/ecma262/multipage/structured-data.html)
- [MDN — JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)

**Keywords:** `JSON conversion, parse, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"id":0,"nested":{"price":8}}`?
- What input would expose an incorrect assumption about json conversion in this implementation?

## lab-jsjson-003 --- Remove draft markers from a JSON payload without mutating source objects

**question_id:** `lab-jsjson-003`\
**topic_id:** `lab-jsjson`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Remove draft markers from a JSON payload without mutating source objects. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.stringify(x,(k,v)=>k==="draft"?undefined:v);
```

**Answer**

The first result is `"{\"price\":4,\"id\":7}"`. Returning undefined from the replacer suppresses the matched object property without deleting it from the source.

**Real-world example**

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.stringify(x,(k,v)=>k==="draft"?undefined:v);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"price":4,"draft":true,"id":7}`, the result is `"{\"price\":4,\"id\":7}"`. Changing only `x` to `{"id":0,"nested":{"price":8}}` gives `"{\"id\":0,\"nested\":{\"price\":8}}"`.

| Input `x` | Observed result |
|---|---|
| `{"price":4,"draft":true,"id":7}` | `"{\"price\":4,\"id\":7}"` |
| `{"id":0,"nested":{"price":8}}` | `"{\"id\":0,\"nested\":{\"price\":8}}"` |
| `{}` | `"{}"` |

**Boundary check** — Compare an undefined property with an undefined array element. JSON omits the property but retains the array position as null.

**Official documentation**

- [ECMAScript specification — structured data](https://tc39.es/ecma262/multipage/structured-data.html)
- [MDN — JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)

**Keywords:** `JSON conversion, stringify, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"id":0,"nested":{"price":8}}`?
- What input would expose an incorrect assumption about json conversion in this implementation?

## lab-jsjson-004 --- Choose a custom wire representation for a model wrapper

**question_id:** `lab-jsjson-004`\
**topic_id:** `lab-jsjson`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Choose a custom wire representation for a model wrapper. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.stringify({payload:x,toJSON(){return Object.keys(this.payload)}});
```

**Answer**

The first result is `"[\"price\",\"draft\",\"id\"]"`. The serializer calls toJSON before traversing the wrapper so the replacement value controls the entire output shape.

**Real-world example**

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.stringify({payload:x,toJSON(){return Object.keys(this.payload)}});
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"price":4,"draft":true,"id":7}`, the result is `"[\"price\",\"draft\",\"id\"]"`. Changing only `x` to `{"id":0,"nested":{"price":8}}` gives `"[\"id\",\"nested\"]"`.

| Input `x` | Observed result |
|---|---|
| `{"price":4,"draft":true,"id":7}` | `"[\"price\",\"draft\",\"id\"]"` |
| `{"id":0,"nested":{"price":8}}` | `"[\"id\",\"nested\"]"` |
| `{}` | `"[]"` |

**Boundary check** — Compare an undefined property with an undefined array element. JSON omits the property but retains the array position as null.

**Official documentation**

- [ECMAScript specification — structured data](https://tc39.es/ecma262/multipage/structured-data.html)
- [MDN — JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)

**Keywords:** `JSON conversion, stringify, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"id":0,"nested":{"price":8}}`?
- What input would expose an incorrect assumption about json conversion in this implementation?

## lab-jsjson-005 --- Inspect the property visitation order of a JSON parser

**question_id:** `lab-jsjson-005`\
**topic_id:** `lab-jsjson`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Inspect the property visitation order of a JSON parser. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = (()=>{const seen=[];JSON.parse(JSON.stringify(x),(k,v)=>(seen.push(k),v));return seen})();
```

**Answer**

The first result is `["price","draft","id",""]`. The reviver observes nested values before their parents and receives an extra empty key representing the root.

**Real-world example**

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = (()=>{const seen=[];JSON.parse(JSON.stringify(x),(k,v)=>(seen.push(k),v));return seen})();
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"price":4,"draft":true,"id":7}`, the result is `["price","draft","id",""]`. Changing only `x` to `{"id":0,"nested":{"price":8}}` gives `["id","price","nested",""]`.

| Input `x` | Observed result |
|---|---|
| `{"price":4,"draft":true,"id":7}` | `["price","draft","id",""]` |
| `{"id":0,"nested":{"price":8}}` | `["id","price","nested",""]` |
| `{}` | `[""]` |

**Boundary check** — Compare an undefined property with an undefined array element. JSON omits the property but retains the array position as null.

**Official documentation**

- [ECMAScript specification — structured data](https://tc39.es/ecma262/multipage/structured-data.html)
- [MDN — JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)

**Keywords:** `JSON conversion, parse, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"id":0,"nested":{"price":8}}`?
- What input would expose an incorrect assumption about json conversion in this implementation?

## lab-jsjson-006 --- Format a response using tab indentation

**question_id:** `lab-jsjson-006`\
**topic_id:** `lab-jsjson`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Format a response using tab indentation. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.stringify(x,null,"\\t");
```

**Answer**

The first result is `"{\n\\t\"price\": 4,\n\\t\"draft\": true,\n\\t\"id\": 7\n}"`. The space parameter accepts an indentation string and a null replacer leaves ordinary properties available.

**Real-world example**

```javascript
const x = {"price":4,"draft":true,"id":7};
const result = JSON.stringify(x,null,"\\t");
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = {"price":4,"draft":true,"id":7}`, the result is `"{\n\\t\"price\": 4,\n\\t\"draft\": true,\n\\t\"id\": 7\n}"`. Changing only `x` to `{"id":0,"nested":{"price":8}}` gives `"{\n\\t\"id\": 0,\n\\t\"nested\": {\n\\t\\t\"price\": 8\n\\t}\n}"`.

| Input `x` | Observed result |
|---|---|
| `{"price":4,"draft":true,"id":7}` | `"{\n\\t\"price\": 4,\n\\t\"draft\": true,\n\\t\"id\": 7\n}"` |
| `{"id":0,"nested":{"price":8}}` | `"{\n\\t\"id\": 0,\n\\t\"nested\": {\n\\t\\t\"price\": 8\n\\t}\n}"` |
| `{}` | `"{}"` |

**Boundary check** — Compare an undefined property with an undefined array element. JSON omits the property but retains the array position as null.

**Official documentation**

- [ECMAScript specification — structured data](https://tc39.es/ecma262/multipage/structured-data.html)
- [MDN — JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)

**Keywords:** `JSON conversion, stringify, JavaScript`

**Follow-ups:**

- Which step determines the result for `{"id":0,"nested":{"price":8}}`?
- What input would expose an incorrect assumption about json conversion in this implementation?


## lab-jsjson-incident-01 --- An update silently preserves a deleted field

**question_id:** `lab-jsjson-incident-01`\
**topic_id:** `lab-jsjson`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An update silently preserves a deleted field. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
JSON.stringify({memo:undefined})
```

**Answer**

**What happens.** `JSON.stringify` omits object properties whose value is `undefined`. `{ memo: undefined }` serializes as `{}`, so the PATCH request says nothing about `memo`, and the server (correctly, under merge-patch rules) leaves the old memo in place. The user cleared the field but it comes back.

**Fix.** Represent "clear this field" explicitly as `null`: `{ memo: null }`. Under JSON Merge Patch (RFC 7396), `null` means remove or clear, and a missing property means leave unchanged. Make sure the server's patch model distinguishes those two cases.

**Watch for.** On the server, a plain DTO can't tell "missing" from `null`. Use JSON Merge Patch handling, `JsonElement`, or an `Optional<T>` wrapper. Inside arrays, `undefined` becomes `null` instead of being omitted. The check: assert `JSON.stringify({ memo: null })` is `{"memo":null}`, and that saving clears the memo on the server.

**Real-world example** — corrected fragment

```javascript
JSON.stringify({memo:null})
```

**Regression check** — Distinguish omitted and cleared fields. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [MDN — JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON)

**Keywords:** `JSON conversion exercises, scenario, deleted, field`

**Follow-ups:**

- What changes if the server interprets null as deletion?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- BigInt arithmetic exercises
**topic_id:** `lab-jsbig`
**priority:** `Strong`

## lab-jsbig-001 --- Wrap a counter into an unsigned eight-bit field

**question_id:** `lab-jsbig-001`\
**topic_id:** `lab-jsbig`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Wrap a counter into an unsigned eight-bit field. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "-257";
const result = String(BigInt.asUintN(8,BigInt(x)));
```

**Answer**

The first result is `"255"`. Keeping the low eight bits implements modulo 256 even for negative inputs without losing large integer precision.

**Real-world example**

```javascript
const x = "-257";
const result = String(BigInt.asUintN(8,BigInt(x)));
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 4 Unicode code points and the displayed result contains 3. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"-257"` | `"255"` |
| `"255"` | `"255"` |
| `"256"` | `"0"` |
| `"9007199254740993"` | `"1"` |

**Boundary check** — Keep large inputs as decimal strings until BigInt conversion. Converting through Number first can permanently discard low bits.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)

**Keywords:** `BigInt arithmetic, asUintN, JavaScript`

**Follow-ups:**

- Which step determines the result for `"255"`?
- What input would expose an incorrect assumption about bigint arithmetic in this implementation?

## lab-jsbig-002 --- Interpret the same byte pattern as a signed integer

**question_id:** `lab-jsbig-002`\
**topic_id:** `lab-jsbig`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Interpret the same byte pattern as a signed integer. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "-257";
const result = String(BigInt.asIntN(8,BigInt(x)));
```

**Answer**

The first result is `"-1"`. The highest retained bit carries a negative weight under signed two's complement interpretation.

**Real-world example**

```javascript
const x = "-257";
const result = String(BigInt.asIntN(8,BigInt(x)));
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 4 Unicode code points and the displayed result contains 2. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"-257"` | `"-1"` |
| `"255"` | `"-1"` |
| `"256"` | `"0"` |
| `"9007199254740993"` | `"1"` |

**Boundary check** — Keep large inputs as decimal strings until BigInt conversion. Converting through Number first can permanently discard low bits.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)

**Keywords:** `BigInt arithmetic, asIntN, JavaScript`

**Follow-ups:**

- Which step determines the result for `"255"`?
- What input would expose an incorrect assumption about bigint arithmetic in this implementation?

## lab-jsbig-003 --- Divide a signed arbitrary-precision quantity into batches

**question_id:** `lab-jsbig-003`\
**topic_id:** `lab-jsbig`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Divide a signed arbitrary-precision quantity into batches. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "-257";
const result = String(BigInt(x)/10n);
```

**Answer**

The first result is `"-25"`. BigInt division discards the fractional remainder toward zero and requires operands of the same numeric type.

**Real-world example**

```javascript
const x = "-257";
const result = String(BigInt(x)/10n);
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 4 Unicode code points and the displayed result contains 3. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"-257"` | `"-25"` |
| `"255"` | `"25"` |
| `"256"` | `"25"` |
| `"9007199254740993"` | `"900719925474099"` |

**Boundary check** — Keep large inputs as decimal strings until BigInt conversion. Converting through Number first can permanently discard low bits.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)

**Keywords:** `BigInt arithmetic, jsbig, JavaScript`

**Follow-ups:**

- Which step determines the result for `"255"`?
- What input would expose an incorrect assumption about bigint arithmetic in this implementation?

## lab-jsbig-004 --- Serialize an arbitrary-precision identifier through a JSON replacer

**question_id:** `lab-jsbig-004`\
**topic_id:** `lab-jsbig`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Serialize an arbitrary-precision identifier through a JSON replacer. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "-257";
const result = JSON.stringify({id:BigInt(x)},(_,v)=>typeof v==="bigint"?String(v):v);
```

**Answer**

The first result is `"{\"id\":\"-257\"}"`. Ordinary JSON has no BigInt representation so a decimal string preserves the original digits.

**Real-world example**

```javascript
const x = "-257";
const result = JSON.stringify({id:BigInt(x)},(_,v)=>typeof v==="bigint"?String(v):v);
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 4 Unicode code points and the displayed result contains 13. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"-257"` | `"{\"id\":\"-257\"}"` |
| `"255"` | `"{\"id\":\"255\"}"` |
| `"256"` | `"{\"id\":\"256\"}"` |
| `"9007199254740993"` | `"{\"id\":\"9007199254740993\"}"` |

**Boundary check** — Keep large inputs as decimal strings until BigInt conversion. Converting through Number first can permanently discard low bits.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)

**Keywords:** `BigInt arithmetic, stringify, JavaScript`

**Follow-ups:**

- Which step determines the result for `"255"`?
- What input would expose an incorrect assumption about bigint arithmetic in this implementation?

## lab-jsbig-005 --- Reconstruct the high part of a signed value after dropping a byte

**question_id:** `lab-jsbig-005`\
**topic_id:** `lab-jsbig`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Reconstruct the high part of a signed value after dropping a byte. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "-257";
const result = String(BigInt(x)>>8n);
```

**Answer**

The first result is `"-2"`. Arithmetic right shift propagates the sign for negative values and therefore differs from truncating division.

**Real-world example**

```javascript
const x = "-257";
const result = String(BigInt(x)>>8n);
console.log(JSON.stringify(result));
```

**Walkthrough.** The input contains 4 Unicode code points and the displayed result contains 2. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"-257"` | `"-2"` |
| `"255"` | `"0"` |
| `"256"` | `"1"` |
| `"9007199254740993"` | `"35184372088832"` |

**Boundary check** — Keep large inputs as decimal strings until BigInt conversion. Converting through Number first can permanently discard low bits.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)

**Keywords:** `BigInt arithmetic, jsbig, JavaScript`

**Follow-ups:**

- Which step determines the result for `"255"`?
- What input would expose an incorrect assumption about bigint arithmetic in this implementation?

## lab-jsbig-006 --- Compute the parity of an identifier larger than a safe number

**question_id:** `lab-jsbig-006`\
**topic_id:** `lab-jsbig`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute the parity of an identifier larger than a safe number. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = "-257";
const result = BigInt(x)%2n===0n;
```

**Answer**

The first result is `false`. Parsing directly into BigInt retains the low bit that a conversion through Number could discard.

**Real-world example**

```javascript
const x = "-257";
const result = BigInt(x)%2n===0n;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = "-257"`, the result is `false`. Changing only `x` to `"256"` gives `true`.

| Input `x` | Observed result |
|---|---|
| `"-257"` | `false` |
| `"255"` | `false` |
| `"256"` | `true` |
| `"9007199254740993"` | `false` |

**Boundary check** — Keep large inputs as decimal strings until BigInt conversion. Converting through Number first can permanently discard low bits.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)
- [MDN — BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)

**Keywords:** `BigInt arithmetic, jsbig, JavaScript`

**Follow-ups:**

- Which step determines the result for `"255"`?
- What input would expose an incorrect assumption about bigint arithmetic in this implementation?


## lab-jsbig-incident-01 --- An external ID changes on import

**question_id:** `lab-jsbig-incident-01`\
**topic_id:** `lab-jsbig`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An external ID changes on import. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
BigInt(Number(raw))
```

**Answer**

**What happens.** `Number(raw)` converts the ID to a double first. Integers above `Number.MAX_SAFE_INTEGER` (2^53 − 1, about 9 × 10^15) can't all be represented, so `9007199254740993` becomes `9007199254740992`. `BigInt` then faithfully converts the already-wrong value, and the imported record gets a different external ID.

**Fix.** Parse the original decimal string directly: `BigInt(raw)`, after validating it with `/^[0-9]+$/` (`BigInt` throws `SyntaxError` on invalid input). Better still, treat external IDs as opaque *strings*, since you never do arithmetic on them.

**Watch for.** `JSON.parse` has the same problem for large numeric IDs in JSON, so ask APIs to send them as strings (as many do, such as `id_str`), or use a reviver with the source text. `BigInt` values can't be serialized with `JSON.stringify` without a custom replacer. The check: `'9007199254740993'` round-trips unchanged.

**Real-world example** — corrected fragment

```javascript
BigInt(raw)
```

**Regression check** — Round-trip 9007199254740993. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [ECMAScript specification — numbers and dates](https://tc39.es/ecma262/multipage/numbers-and-dates.html)

**Keywords:** `BigInt arithmetic exercises, scenario, changes, import`

**Follow-ups:**

- What changes if the server sends a JSON number instead of a string?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Promise composition exercises
**topic_id:** `lab-jspromise`
**priority:** `Strong`

## lab-jspromise-001 --- Collect error messages from a partially successful batch

**question_id:** `lab-jspromise-001`\
**topic_id:** `lab-jspromise`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Collect error messages from a partially successful batch. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,1,2];
const result = (await Promise.allSettled(x.map(n=>n%2?Promise.reject("odd"+n):Promise.resolve(n)))).filter(p=>p.status==="rejected").map(p=>p.reason);
```

**Answer**

The first result is `["odd3","odd1"]`. Settled records retain input order and the status check isolates failures without rejecting the complete batch.

**Real-world example**

```javascript
const x = [3,1,2];
const result = (await Promise.allSettled(x.map(n=>n%2?Promise.reject("odd"+n):Promise.resolve(n)))).filter(p=>p.status==="rejected").map(p=>p.reason);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,1,2]`, the result is `["odd3","odd1"]`. Changing only `x` to `[0,7]` gives `["odd7"]`.

| Input `x` | Observed result |
|---|---|
| `[3,1,2]` | `["odd3","odd1"]` |
| `[]` | `[]` |
| `[0,7]` | `["odd7"]` |

**Boundary check** — Reverse the settlement order while preserving input order. Capture both the aggregate result and any side effects from work that continues after rejection.

**Official documentation**

- [ECMAScript specification — control abstraction objects](https://tc39.es/ecma262/multipage/control-abstraction-objects.html)
- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

**Keywords:** `Promise composition, allSettled, JavaScript`

**Follow-ups:**

- Which step determines the result for `[]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jspromise-002 --- Report every rejection when a fallback chain has no successful result

**question_id:** `lab-jspromise-002`\
**topic_id:** `lab-jspromise`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Report every rejection when a fallback chain has no successful result. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,1,2];
const result = await Promise.any(x.map(n=>Promise.reject(n))).catch(e=>e.errors);
```

**Answer**

The first result is `[3,1,2]`. The aggregate rejection contains the individual reasons in input order and an empty iterable also rejects.

**Real-world example**

```javascript
const x = [3,1,2];
const result = await Promise.any(x.map(n=>Promise.reject(n))).catch(e=>e.errors);
console.log(JSON.stringify(result));
```

**Walkthrough.** The first output preserves every value in order. The second case tests whether that holds for other inputs.

| Input `x` | Observed result |
|---|---|
| `[3,1,2]` | `[3,1,2]` |
| `[]` | `[]` |
| `[0,7]` | `[0,7]` |

**Boundary check** — Reverse the settlement order while preserving input order. Capture both the aggregate result and any side effects from work that continues after rejection.

**Official documentation**

- [ECMAScript specification — control abstraction objects](https://tc39.es/ecma262/multipage/control-abstraction-objects.html)
- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

**Keywords:** `Promise composition, any, JavaScript`

**Follow-ups:**

- Which step determines the result for `[]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jspromise-003 --- Sequence asynchronous updates using the preceding completion

**question_id:** `lab-jspromise-003`\
**topic_id:** `lab-jspromise`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Sequence asynchronous updates using the preceding completion. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,1,2];
const result = await x.reduce((p,n)=>p.then(a=>a*10+n),Promise.resolve(0));
```

**Answer**

The first result is `312`. Each step chains to the previous promise so a later update cannot compute its value until its predecessor resolves.

**Real-world example**

```javascript
const x = [3,1,2];
const result = await x.reduce((p,n)=>p.then(a=>a*10+n),Promise.resolve(0));
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,1,2]`, the result is `312`. Changing only `x` to `[0,7]` gives `7`.

| Input `x` | Observed result |
|---|---|
| `[3,1,2]` | `312` |
| `[]` | `0` |
| `[0,7]` | `7` |

**Boundary check** — Reverse the settlement order while preserving input order. Capture both the aggregate result and any side effects from work that continues after rejection.

**Official documentation**

- [ECMAScript specification — control abstraction objects](https://tc39.es/ecma262/multipage/control-abstraction-objects.html)
- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

**Keywords:** `Promise composition, reduce, JavaScript`

**Follow-ups:**

- Which step determines the result for `[]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jspromise-004 --- Resolve nested thenables returned by an adapter

**question_id:** `lab-jspromise-004`\
**topic_id:** `lab-jspromise`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Resolve nested thenables returned by an adapter. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,1,2];
const result = await Promise.resolve({then(done){done(Promise.resolve(x.length))}});
```

**Answer**

The first result is `3`. Promise resolution adopts the eventual state of the nested thenable rather than returning the wrapper as data.

**Real-world example**

```javascript
const x = [3,1,2];
const result = await Promise.resolve({then(done){done(Promise.resolve(x.length))}});
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,1,2]`, the result is `3`. Changing only `x` to `[0,7]` gives `2`.

| Input `x` | Observed result |
|---|---|
| `[3,1,2]` | `3` |
| `[]` | `0` |
| `[0,7]` | `2` |

**Boundary check** — Reverse the settlement order while preserving input order. Capture both the aggregate result and any side effects from work that continues after rejection.

**Official documentation**

- [ECMAScript specification — control abstraction objects](https://tc39.es/ecma262/multipage/control-abstraction-objects.html)
- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

**Keywords:** `Promise composition, resolve, JavaScript`

**Follow-ups:**

- Which step determines the result for `[]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jspromise-005 --- Recover from a failure without leaving the next handler rejected

**question_id:** `lab-jspromise-005`\
**topic_id:** `lab-jspromise`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Recover from a failure without leaving the next handler rejected. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,1,2];
const result = await Promise.reject(x.length).catch(n=>n+1).then(v=>v*2);
```

**Answer**

The first result is `8`. A catch callback returning an ordinary number fulfills the next promise and the success transform runs.

**Real-world example**

```javascript
const x = [3,1,2];
const result = await Promise.reject(x.length).catch(n=>n+1).then(v=>v*2);
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,1,2]`, the result is `8`. Changing only `x` to `[0,7]` gives `6`.

| Input `x` | Observed result |
|---|---|
| `[3,1,2]` | `8` |
| `[]` | `2` |
| `[0,7]` | `6` |

**Boundary check** — Reverse the settlement order while preserving input order. Capture both the aggregate result and any side effects from work that continues after rejection.

**Official documentation**

- [ECMAScript specification — control abstraction objects](https://tc39.es/ecma262/multipage/control-abstraction-objects.html)
- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

**Keywords:** `Promise composition, reject, JavaScript`

**Follow-ups:**

- Which step determines the result for `[]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jspromise-006 --- Compare promise identity with an async forwarding function

**question_id:** `lab-jspromise-006`\
**topic_id:** `lab-jspromise`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compare promise identity with an async forwarding function. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [3,1,2];
const result = (()=>{const p=Promise.resolve(x);return [p===Promise.resolve(p),p===(async()=>p)()]})();
```

**Answer**

The first result is `[true,false]`. Resolving a native promise through the same constructor preserves identity while the async function supplies its own adopting promise.

**Real-world example**

```javascript
const x = [3,1,2];
const result = (()=>{const p=Promise.resolve(x);return [p===Promise.resolve(p),p===(async()=>p)()]})();
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [3,1,2]`, the result is `[true,false]`. `[]` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `[3,1,2]` | `[true,false]` |
| `[]` | `[true,false]` |
| `[0,7]` | `[true,false]` |

**Boundary check** — Reverse the settlement order while preserving input order. Capture both the aggregate result and any side effects from work that continues after rejection.

**Official documentation**

- [ECMAScript specification — control abstraction objects](https://tc39.es/ecma262/multipage/control-abstraction-objects.html)
- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

**Keywords:** `Promise composition, resolve, JavaScript`

**Follow-ups:**

- Which step determines the result for `[]`?
- How would you test this operation on a much larger input without relying on display formatting?


## lab-jspromise-incident-01 --- The fastest failed mirror ends a download

**question_id:** `lab-jspromise-incident-01`\
**topic_id:** `lab-jspromise`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

The fastest failed mirror ends a download. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
await Promise.race(mirrors)
```

**Answer**

**What happens.** `Promise.race` settles with whichever promise settles *first*, fulfilled or rejected. If the nearest mirror fails quickly (DNS error, 404), the race rejects immediately even though the other mirrors would have succeeded a moment later. The download fails because of the fastest failure.

**Fix.** Use `Promise.any`. It resolves with the first *successful* mirror and rejects only if all of them fail, with an `AggregateError` whose `errors` array lists each failure. Handle that case by showing a clear message.

**Watch for.** The losing requests keep running and consume bandwidth, so pass an `AbortController` signal to each fetch and abort the others once one succeeds. Also check `response.ok`, because `fetch` fulfils on HTTP errors like 404 and only rejects on network failures. The check: one mirror rejects after 10 ms and another resolves after 50 ms, and the result is the second mirror's data.

**Real-world example** — corrected fragment

```javascript
await Promise.any(mirrors)
```

**Regression check** — Reject the fastest mirror and fulfill another. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [MDN — Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

**Keywords:** `Promise composition exercises, scenario, ends, download`

**Follow-ups:**

- What changes if every mirror rejects?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Typed arrays exercises
**topic_id:** `lab-jstyped`
**priority:** `Strong`

## lab-jstyped-001 --- Clamp pixel intensities instead of wrapping them

**question_id:** `lab-jstyped-001`\
**topic_id:** `lab-jstyped`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Clamp pixel intensities instead of wrapping them. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [-1,256,2.5,3.5];
const result = [...new Uint8ClampedArray(x)];
```

**Answer**

The first result is `[0,255,2,4]`. Clamped conversion saturates out-of-range values and halfway cases choose the neighboring even integer.

**Real-world example**

```javascript
const x = [-1,256,2.5,3.5];
const result = [...new Uint8ClampedArray(x)];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [-1,256,2.5,3.5]`, the result is `[0,255,2,4]`. Changing only `x` to `[4,9,16]` gives `[4,9,16]`.

| Input `x` | Observed result |
|---|---|
| `[-1,256,2.5,3.5]` | `[0,255,2,4]` |
| `[4,9,16]` | `[4,9,16]` |
| `[]` | `[]` |

**Boundary check** — Inspect the original buffer after mutation. A view can share storage, so testing only the returned bytes can miss changes visible elsewhere.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray)

**Keywords:** `Typed arrays, jstyped, JavaScript`

**Follow-ups:**

- Which step determines the result for `[4,9,16]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jstyped-002 --- Determine byte storage required by a float sample buffer

**question_id:** `lab-jstyped-002`\
**topic_id:** `lab-jstyped`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Determine byte storage required by a float sample buffer. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [-1,256,2.5,3.5];
const result = new Float32Array(x).byteLength;
```

**Answer**

The first result is `16`. The typed array reserves four bytes per element regardless of the size of each input number.

**Real-world example**

```javascript
const x = [-1,256,2.5,3.5];
const result = new Float32Array(x).byteLength;
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [-1,256,2.5,3.5]`, the result is `16`. Changing only `x` to `[4,9,16]` gives `12`.

| Input `x` | Observed result |
|---|---|
| `[-1,256,2.5,3.5]` | `16` |
| `[4,9,16]` | `12` |
| `[]` | `0` |

**Boundary check** — Inspect the original buffer after mutation. A view can share storage, so testing only the returned bytes can miss changes visible elsewhere.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray)

**Keywords:** `Typed arrays, jstyped, JavaScript`

**Follow-ups:**

- Which step determines the result for `[4,9,16]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jstyped-003 --- Demonstrate mutation through a shared typed array view

**question_id:** `lab-jstyped-003`\
**topic_id:** `lab-jstyped`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Demonstrate mutation through a shared typed array view. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [-1,256,2.5,3.5];
const result = (()=>{const a=new Int16Array(x);a.subarray(1).fill(9);return [...a]})();
```

**Answer**

The first result is `[-1,9,9,9]`. The subarray references the original buffer so writes through its relative positions alter the parent.

**Real-world example**

```javascript
const x = [-1,256,2.5,3.5];
const result = (()=>{const a=new Int16Array(x);a.subarray(1).fill(9);return [...a]})();
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [-1,256,2.5,3.5]`, the result is `[-1,9,9,9]`. Changing only `x` to `[4,9,16]` gives `[4,9,9]`.

| Input `x` | Observed result |
|---|---|
| `[-1,256,2.5,3.5]` | `[-1,9,9,9]` |
| `[4,9,16]` | `[4,9,9]` |
| `[]` | `[]` |

**Boundary check** — Inspect the original buffer after mutation. A view can share storage, so testing only the returned bytes can miss changes visible elsewhere.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray)

**Keywords:** `Typed arrays, subarray, JavaScript`

**Follow-ups:**

- Which step determines the result for `[4,9,16]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jstyped-004 --- Copy overlapping bytes inside a packet without an intermediate buffer

**question_id:** `lab-jstyped-004`\
**topic_id:** `lab-jstyped`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Copy overlapping bytes inside a packet without an intermediate buffer. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [-1,256,2.5,3.5];
const result = [...new Uint8Array(x).copyWithin(1,0,2)];
```

**Answer**

The first result is `[255,255,0,3]`. The operation handles overlap by copying in a safe direction and clips the written range to the destination length.

**Real-world example**

```javascript
const x = [-1,256,2.5,3.5];
const result = [...new Uint8Array(x).copyWithin(1,0,2)];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [-1,256,2.5,3.5]`, the result is `[255,255,0,3]`. Changing only `x` to `[4,9,16]` gives `[4,4,9]`.

| Input `x` | Observed result |
|---|---|
| `[-1,256,2.5,3.5]` | `[255,255,0,3]` |
| `[4,9,16]` | `[4,4,9]` |
| `[]` | `[]` |

**Boundary check** — Inspect the original buffer after mutation. A view can share storage, so testing only the returned bytes can miss changes visible elsewhere.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray)

**Keywords:** `Typed arrays, copyWithin, JavaScript`

**Follow-ups:**

- Which step determines the result for `[4,9,16]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jstyped-005 --- Predict whether a typed array can retain fractions produced by mapping

**question_id:** `lab-jstyped-005`\
**topic_id:** `lab-jstyped`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Predict whether a typed array can retain fractions produced by mapping. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [-1,256,2.5,3.5];
const result = [...new Int16Array(x).map(v=>v/2)];
```

**Answer**

The first result is `[0,128,1,1]`. Typed array mapping writes into a result of the same numeric representation and each fraction is converted again when stored.

**Real-world example**

```javascript
const x = [-1,256,2.5,3.5];
const result = [...new Int16Array(x).map(v=>v/2)];
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [-1,256,2.5,3.5]`, the result is `[0,128,1,1]`. Changing only `x` to `[4,9,16]` gives `[2,4,8]`.

| Input `x` | Observed result |
|---|---|
| `[-1,256,2.5,3.5]` | `[0,128,1,1]` |
| `[4,9,16]` | `[2,4,8]` |
| `[]` | `[]` |

**Boundary check** — Inspect the original buffer after mutation. A view can share storage, so testing only the returned bytes can miss changes visible elsewhere.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray)

**Keywords:** `Typed arrays, map, JavaScript`

**Follow-ups:**

- Which step determines the result for `[4,9,16]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jstyped-006 --- Write two unsigned bytes and decode one big-endian word

**question_id:** `lab-jstyped-006`\
**topic_id:** `lab-jstyped`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Write two unsigned bytes and decode one big-endian word. What does `result` contain for this input? Explain the rule that determines it in modern JavaScript in an ES module.

```javascript
const x = [-1,256,2.5,3.5];
const result = (()=>{const b=new Uint8Array(2);b.set(x.slice(0,2));return new DataView(b.buffer).getUint16(0,false)})();
```

**Answer**

The first result is `65280`. A zero-initialized two-byte buffer supplies missing bytes and the false endian flag puts the first byte in the high position.

**Real-world example**

```javascript
const x = [-1,256,2.5,3.5];
const result = (()=>{const b=new Uint8Array(2);b.set(x.slice(0,2));return new DataView(b.buffer).getUint16(0,false)})();
console.log(JSON.stringify(result));
```

**Walkthrough.** With `x = [-1,256,2.5,3.5]`, the result is `65280`. Changing only `x` to `[4,9,16]` gives `1033`.

| Input `x` | Observed result |
|---|---|
| `[-1,256,2.5,3.5]` | `65280` |
| `[4,9,16]` | `1033` |
| `[]` | `0` |

**Boundary check** — Inspect the original buffer after mutation. A view can share storage, so testing only the returned bytes can miss changes visible elsewhere.

**Official documentation**

- [ECMAScript specification — indexed collections](https://tc39.es/ecma262/multipage/indexed-collections.html)
- [MDN — TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray)

**Keywords:** `Typed arrays, set, JavaScript`

**Follow-ups:**

- Which step determines the result for `[4,9,16]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-jstyped-incident-01 --- An archived packet changes when the buffer refills

**question_id:** `lab-jstyped-incident-01`\
**topic_id:** `lab-jstyped`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An archived packet changes when the buffer refills. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
bytes.subarray(0,8)
```

**Answer**

**What happens.** `subarray` returns a new `Uint8Array` *view* over the same `ArrayBuffer`. The archived "packet" is just a window onto the receive buffer. When the buffer is refilled with the next packet, the archived bytes change too.

**Fix.** Copy the range when it must outlive the buffer: `bytes.slice(0, 8)` allocates a new buffer containing a copy of those bytes. Keep `subarray` for short-lived processing where avoiding a copy is the point.

**Watch for.** The same view semantics apply to `new Uint8Array(buffer, offset, length)` and `DataView`, and in Node, `Buffer.slice` is a view too (use `Buffer.from(buf.subarray(...))` or `subarray` + copy). Transferring the underlying buffer to a worker detaches every view on it. The check: archive a packet, overwrite the source buffer, and assert the archived bytes are unchanged.

**Real-world example** — corrected fragment

```javascript
bytes.slice(0,8)
```

**Regression check** — Overwrite the source after capture. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [MDN — TypedArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/TypedArray)

**Keywords:** `Typed arrays exercises, scenario, buffer, refills`

**Follow-ups:**

- What changes if the input is a Node Buffer?
- How would you isolate this behavior from unrelated browser or network timing?
