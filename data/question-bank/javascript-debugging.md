# TOPIC --- JavaScript Debugging Exercises
**topic_id:** `js-lab`
**priority:** `Core`

## js-lab-001 --- Why does parsing three decimal strings lose two values?

**question_id:** `js-lab-001`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A CSV importer expects 10, 10, 10. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = ["10","10","10"].map(parseInt);
```

**Answer**

**Outcome** `[10, NaN, 2]`

map passes the index as its second argument. parseInt interprets that argument as the radix. Index zero selects the default base, one is invalid, and two interprets the final string as binary.

**Real-world example**

Specify base ten explicitly in a one-argument wrapper. Reject invalid fields separately because parseInt accepts a numeric prefix of a string containing trailing text.

```javascript
const result = ["10","10","10"].map(s => parseInt(s, 10));
```

**Worked example.** The second callback receives index 1. Passing that index as the radix makes the parse invalid.

**Official documentation**

- [MDN — Array.map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map)

**Keywords:** `radix, callback arguments, CSV`

**Follow-ups:**

- Would Number accept a blank cell?
- How would you reject a value like 42px?

## js-lab-002 --- Why does editing one row change every row?

**question_id:** `js-lab-002`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A seating chart reserves a single seat. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const grid = Array(3).fill([0,0]);
grid[0][1] = 1;
const result = grid.map(row => row[1]);
```

**Answer**

**Outcome** `[1, 1, 1]`

fill stores the same array reference in every slot. The assignment changes the one shared row. Creating a separate array literal for each invocation of a factory gives each row its own identity.

**Real-world example**

Build each row independently. Test that two rows are distinct references and that booking a seat leaves all other rows at the same column available.

```javascript
const grid = Array.from({length:3}, () => [0,0]);
grid[0][1] = 1;
const result = grid.map(row => row[1]);
```

**Worked example.** Compare the row references before editing. Repeating one object creates several paths to the same mutable value.

**Official documentation**

- [MDN — Array.fill](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fill)

**Keywords:** `fill, aliasing, matrix`

**Follow-ups:**

- Does copying the outer array repair this?
- When is fill with zero sufficient?

## js-lab-003 --- Why does the largest numeric score appear in the middle?

**question_id:** `js-lab-003`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A leaderboard sorts numeric scores and reads the final item as the maximum. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = [9, 100, 12].sort().at(-1);
```

**Answer**

**Outcome** `9`

Without a comparator, sort converts the values to strings for comparison. The resulting order is 100, 12, 9. For finite numbers a subtraction comparator returns a negative, zero or positive number with the required ordering.

**Real-world example**

If only the maximum matters, a running maximum avoids sorting the entire leaderboard. The corrected sort below is useful when the ordered leaderboard is also displayed.

```javascript
const result = [9, 100, 12].sort((a,b) => a-b).at(-1);
```

**Example walkthrough.** Test 9 and 100 together. Text order and numeric order disagree on that pair, making a missing numeric comparator easy to spot.

**Official documentation**

- [MDN — Array.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)

**Keywords:** `sort, numeric comparator, ranking`

**Follow-ups:**

- What should an empty leaderboard show?
- How do you break ties by join date?

## js-lab-004 --- Why did the batch report completion before saving any rows?

**question_id:** `js-lab-004`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

Each save finishes after one microtask. What is captured by the snapshot? Predict `result` or the thrown error and explain how to fix the code.

```javascript
const saved = [];
[1,2].forEach(async id => { await Promise.resolve(); saved.push(id); });
const result = saved.slice();
```

**Answer**

**Outcome** `[]`

forEach ignores promises returned by its callbacks. Both callbacks suspend at await. The synchronous copy therefore runs before either push, and the copy stays empty even when saved changes later.

**Real-world example**

For a small independent batch, collect and await the promises. Return the values directly to keep the result in input order. For dependent writes use a sequential loop.

```javascript
const save = async id => id;
const result = await Promise.all([1,2].map(save));
```

**Example walkthrough.** Start two tasks with different delays. Successful results follow input order. One rejection can settle the combined promise while the other task keeps running.

**Official documentation**

- [MDN — Array.forEach](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach)

**Keywords:** `forEach, promise, completion`

**Follow-ups:**

- Where does a rejected callback go?
- How would you cap simultaneous saves?

## js-lab-005 --- Why does an empty cart fail at checkout?

**question_id:** `js-lab-005`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

The cart can be empty after all lines are removed. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = [].reduce((sum, line) => sum + line.cents);
```

**Answer**

**Outcome** `TypeError`

Without an initial value, reduce takes its first present element as the accumulator. An empty array has none. Even a single-item cart would return the line object instead of its numeric price because the reducer never runs.

**Real-world example**

Use the additive identity in the unit expected by the caller. Check empty, one-line and two-line carts, including a free item to catch truthiness mistakes.

```javascript
const total = lines => lines.reduce((sum, line) => sum + line.cents, 0);
const result = [total([]), total([{cents:50}])];
```

**Worked example.** A sum seeded with zero has a defined empty result. Without a seed there is no first item to initialize the accumulator.

**Official documentation**

- [MDN — Array.reduce](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce)

**Keywords:** `reduce, initial value, cart`

**Follow-ups:**

- What initial value makes sense for multiplication?
- Which values would you reject before summing?

## js-lab-006 --- Why does an empty inspection pass all checks?

**question_id:** `js-lab-006`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A machine can be released only after at least one measurement passes and none fail. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = [].every(x => x.passed);
```

**Answer**

**Outcome** `true`

every looks for a counterexample and stops at the first failing item. With no items there is no counterexample. The business rule also requires evidence of at least one measurement, which is a separate condition.

**Real-world example**

For a dense list, check length before every. For sparse input, materialize missing slots and reject missing records explicitly instead of silently skipping them.

```javascript
const valid = xs => xs.length > 0 && Array.from(xs).every(x => x?.passed === true);
const result = [valid([]), valid(Array(1)), valid([{passed:true}])];
```

**Worked example.** An empty list has zero failing elements. Require a positive length separately when at least one inspection is mandatory.

**Official documentation**

- [MDN — Array.every](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every)

**Keywords:** `every, empty input, validation`

**Follow-ups:**

- How does some behave on an empty input?
- Can a sparse list have positive length?

## js-lab-007 --- Why does indexOf miss an invalid measurement?

**question_id:** `js-lab-007`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A chart treats NaN as a missing reading. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const xs = [2, NaN, 4];
const result = [xs.indexOf(NaN), xs.includes(NaN)];
```

**Answer**

**Outcome** `[-1, true]`

indexOf uses strict equality, under which NaN is unequal to itself. includes uses SameValueZero, which treats NaN values as equal. Both operations are linear in the worst case.

**Real-world example**

When the chart needs the position of the gap, use a predicate with findIndex. Number.isNaN avoids coercing unrelated values such as a missing form string into numbers.

```javascript
const xs = [2, NaN, 4];
const result = xs.findIndex(Number.isNaN);
```

**Worked example.** NaN fails strict equality even against itself. A predicate using Number.isNaN can locate it.

**Official documentation**

- [MDN — Array.includes](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/includes)

**Keywords:** `NaN, SameValueZero, indexOf`

**Follow-ups:**

- What about positive and negative zero?
- How would you find every missing position?

## js-lab-008 --- Why does flattening a sparse schedule shift appointments?

**question_id:** `js-lab-008`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A blank slot represents a scheduled break and must retain its index. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = [["A", , "B"], ["C"]].flat();
```

**Answer**

**Outcome** `["A", "B", "C"]`

flat removes empty slots at the levels it visits. A hole is an absent property and differs from an explicitly stored undefined. Once the hole is removed, later appointments shift left and the break cannot be recovered from the flattened values alone.

**Real-world example**

Convert each day to a dense array before concatenation. Use an explicit placeholder for missing values so the break survives JSON serialization.

```javascript
const days = [["A", , "B"], ["C"]];
const result = days.flatMap(day => Array.from(day, x => x ?? null));
```

**Worked example.** A hole has no stored value. Removing it moves later entries left and breaks their original time-slot indexes.

**Official documentation**

- [MDN — Array.flat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flat)

**Keywords:** `flat, sparse arrays, schedule`

**Follow-ups:**

- Which levels does flat visit by default?
- Should an explicit undefined have distinct meaning?

## js-lab-009 --- How did sorting the preview reorder the original playlist?

**question_id:** `js-lab-009`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

The original list must stay in submission order. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const tracks = [3,1,2];
const preview = tracks.sort((a,b) => a-b);
const result = [tracks[0], preview === tracks];
```

**Answer**

**Outcome** `[1, true]`

sort writes into the receiver and returns that same array. Assigning its return value to another variable creates a second reference to the original. A separate ordering requires a different container.

**Real-world example**

Use toSorted for the preview. This protects array order while sharing the element objects. If a preview can edit a track itself, isolate that edit as a separate operation.

```javascript
const tracks = [3,1,2];
const preview = tracks.toSorted((a,b) => a-b);
const result = [tracks[0], preview[0], tracks === preview];
```

**Worked example.** Keep the initial ID sequence and compare it after rendering the preview. Sorting a copy preserves that sequence.

**Official documentation**

- [MDN — Array.toSorted](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/toSorted)

**Keywords:** `toSorted, mutation, playlist`

**Follow-ups:**

- How would you support runtimes without toSorted?
- What if each track contains mutable metadata?

## js-lab-010 --- Why does mapping over three placeholders render no rows?

**question_id:** `js-lab-010`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A loading screen creates three skeleton rows but none of the callbacks run. Predict `result` or the thrown error and explain how to fix the code.

```javascript
let calls = 0;
const rows = new Array(3).map(() => ++calls);
const result = [rows.length, calls];
```

**Answer**

**Outcome** `[3, 0]`

The single numeric argument to Array sets length and leaves every index absent. map skips absent properties and preserves the holes. The returned array therefore has the requested length without any rendered content.

**Real-world example**

Use Array.from on an array-like object with a length and a mapping function. Its callback runs for each position and provides the index for an inexpensive placeholder identifier.

```javascript
const rows = Array.from({length:3}, (_, i) => ({id:i}));
const result = rows.map(r => r.id);
```

**Worked example.** An array of length three can have no assigned entries. Mapping skips holes, so count callback executions too.

**Official documentation**

- [MDN — Array.from](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/from)

**Keywords:** `Array.from, skeleton rows, holes`

**Follow-ups:**

- Does a for-of loop skip these holes?
- How would you verify that every index exists?

## js-lab-011 --- Can a plain object masquerade as an array?

**question_id:** `js-lab-011`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

An adapter checks values before forwarding them to a list control. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const x = Object.create(Array.prototype);
const result = [x instanceof Array, Array.isArray(x)];
```

**Answer**

**Outcome** `[true, false]`

instanceof walks the prototype chain, which here contains Array.prototype. That alone does not create an array with its special length behavior. Array.isArray performs an array brand check and also recognizes genuine arrays from another browser realm.

**Real-world example**

Check the container first, then validate its elements against the expected shape. An array of invalid records is still a genuine array.

```javascript
const accepts = x => Array.isArray(x) && x.every(Number.isFinite);
const result = [accepts([1]), accepts({length:1}), accepts(["1"])];
```

**Worked example.** A length and numbered properties support indexing but do not establish array identity.

**Official documentation**

- [MDN — Array.isArray](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray)

**Keywords:** `Array.isArray, prototype, realm`

**Follow-ups:**

- What happens with a typed array?
- Why can instanceof fail across iframes?

## js-lab-012 --- Why do identical-looking names occupy separate search buckets?

**question_id:** `js-lab-012`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

Two keyboards produce visually identical accented labels. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = new Set(["\u00e9","e\u0301"]).size;
```

**Answer**

**Outcome** `2`

One string contains a precomposed letter and the other contains a base letter plus a combining mark. Set compares their actual string values, so it keeps both even when they render identically.

**Real-world example**

Normalize both ingestion and lookup keys to NFC when the product requires canonical equivalence. Preserve the original spelling for display and decide case handling separately.

```javascript
const keys = ["\u00e9","e\u0301"].map(x => x.normalize("NFC"));
const result = new Set(keys).size;
```

**Worked example.** Compare the code points of a composed accent and a base letter followed by a combining mark. Normalize before using them as keys.

**Official documentation**

- [MDN — String.normalize](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/normalize)

**Keywords:** `Unicode, normalization, search`

**Follow-ups:**

- What might compatibility normalization change?
- Will NFC make upper and lower case equal?

## js-lab-013 --- Why does splitting one emoji produce two pieces?

**question_id:** `js-lab-013`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A label counter uses an empty delimiter. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = ["😀".split("").length, [..."😀"].length];
```

**Answer**

**Outcome** `[2, 1]`

An empty string separator splits by UTF-16 code units. This emoji uses a surrogate pair. The string iterator consumes the pair as one Unicode code point. A user-perceived character can still comprise several code points.

**Real-world example**

For a visible-character limit, segment into grapheme clusters. Test a combining accent and a multi-person emoji in addition to basic Latin text.

```javascript
const segmenter = new Intl.Segmenter("en", {granularity:"grapheme"});
const result = [...segmenter.segment("e\u0301")].length;
```

**Worked example.** A supplementary character occupies two UTF-16 units. Iterating code points keeps that pair together.

**Official documentation**

- [MDN — String.split](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split)

**Keywords:** `Unicode, split, grapheme`

**Follow-ups:**

- Why might spread still overcount a flag?
- How would you enforce a separate byte limit?

## js-lab-014 --- Why did a replacement token put the old text back?

**question_id:** `js-lab-014`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A template editor should insert the literal characters dollar and ampersand. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = "A NAME".replaceAll("NAME", "$&");
```

**Answer**

**Outcome** `"A NAME"`

A replacement string interprets special dollar sequences. Dollar followed by ampersand substitutes the entire matched substring. The search string here is literal, but that does not make the replacement string literal.

**Real-world example**

Use a replacement function that returns the provided text. Its return value is inserted without another round of replacement token processing. Test both repeated markers and an empty replacement.

```javascript
const value = "$&";
const result = "A NAME NAME".replaceAll("NAME", () => value);
```

**Worked example.** A replacement callback returns literal text. A replacement string instead interprets dollar substitution tokens.

**Official documentation**

- [MDN — String.replaceAll](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/replaceAll)

**Keywords:** `replaceAll, replacement tokens, templates`

**Follow-ups:**

- What if the search text contains a dot?
- What changes when the search value is a regular expression?

## js-lab-015 --- Why do two large order identifiers compare equal?

**question_id:** `js-lab-015`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

An API returns numeric IDs as strings. A client converts them before using them as keys. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = Number("9007199254740992") === Number("9007199254740993");
```

**Answer**

**Outcome** `true`

Above the safe integer range, successive whole numbers may round to the same binary floating-point value. Conversion has already destroyed the distinction by the time the values are compared. Converting that rounded number back to a string cannot recover it.

**Real-world example**

Keep opaque IDs as strings from the API through the UI. If integer arithmetic is essential, construct BigInt directly from the original decimal text and define an explicit wire format.

```javascript
const ids = ["9007199254740992","9007199254740993"];
const result = [new Set(ids).size, BigInt(ids[1])-BigInt(ids[0])];
```

**Worked example.** Consecutive integers above the safe range can round to the same Number. Keep external identifiers as strings from ingestion onward.

**Official documentation**

- [MDN — Number.isSafeInteger](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger)

**Keywords:** `safe integers, precision, identifiers`

**Follow-ups:**

- How would you preserve leading zeroes?
- Can Number.isSafeInteger recover a lost digit?

## js-lab-016 --- Why does an update omit one field but send a null array item?

**question_id:** `js-lab-016`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A patch request serializes a missing nickname and a missing list entry. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = JSON.stringify({name:undefined, items:[undefined]});
```

**Answer**

**Outcome** `'{"items":[null]}'`

JSON has no undefined value. Stringification omits an object property with that value but writes null for the array position so later indices stay aligned. Treating both forms as a request to delete data can cause accidental changes.

**Real-world example**

Define the API contract for omitted fields versus explicit nulls. In a form, a dirty flag distinguishes an untouched field from one the user deliberately cleared.

```javascript
const patch = (dirty, name) => dirty ? {name:name ?? null} : {};
const result = [JSON.stringify(patch(false)), JSON.stringify(patch(true))];
```

**Official documentation**

- [MDN — JSON.stringify](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify)

**Keywords:** `JSON.stringify, undefined, patch semantics`

**Follow-ups:**

- How is NaN serialized?
- How should the server distinguish an omitted field from a null?

## js-lab-017 --- Why does the same validation regex alternate between pass and fail?

**question_id:** `js-lab-017`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A reusable expression tests three identical invoice codes. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const re = /^A$/g;
const result = ["A","A","A"].map(s => re.test(s));
```

**Answer**

**Outcome** `[true, false, true]`

With the global flag, a successful test advances lastIndex to the end of the match. The next attempt starts at that offset and cannot match the start anchor. Failure resets the position and the third call succeeds.

**Real-world example**

For independent yes-or-no validation, remove the global flag. Keep stateful expressions for scans that intentionally consume successive matches from one input.

```javascript
const re = /^A$/;
const result = ["A","A","A"].map(s => re.test(s));
```

**Worked example.** A successful global match advances lastIndex. Repeating the same test can therefore start past the matching text.

**Official documentation**

- [MDN — RegExp.test](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/test)

**Keywords:** `RegExp, lastIndex, validation`

**Follow-ups:**

- Does the sticky flag also maintain state?
- How would you inspect lastIndex after each test?

## js-lab-018 --- Why does converting form entries to an object drop a selected tag?

**question_id:** `js-lab-018`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

The user selects two values for the same field. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const rows = [["tag","red"],["tag","blue"]];
const result = Object.fromEntries(rows).tag;
```

**Answer**

**Outcome** `"blue"`

An object has only one own value per property key. Later pairs replace earlier ones when the key is the same. The array of pairs is still complete, but the resulting object cannot reveal how many selections existed.

**Real-world example**

For repeated fields use the multi-value interface of the original form or query parameters. Confirm the server accepts repeated keys and preserves the ordering if it matters.

```javascript
const params = new URLSearchParams("tag=red&tag=blue");
const result = params.getAll("tag");
```

**Worked example.** Two values under the same key require a collection. A single object property can retain only one of them.

**Official documentation**

- [MDN — Object.fromEntries](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/fromEntries)

**Keywords:** `fromEntries, repeated keys, form data`

**Follow-ups:**

- How does get differ from getAll?
- What should happen if a required tag is absent?

## js-lab-019 --- Why does a dictionary reject its own membership check?

**question_id:** `js-lab-019`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

An index built without a prototype contains a configured flag set to false. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const flags = Object.create(null);
flags.beta = false;
const result = flags.hasOwnProperty("beta");
```

**Answer**

**Outcome** `TypeError`

A null-prototype dictionary inherits no methods from Object.prototype. A normal object can also have a data property that shadows hasOwnProperty. A truthiness test would conflate an explicitly false setting with an absent setting.

**Real-world example**

Call Object.hasOwn on the dictionary and read the value separately. This preserves explicit overrides of an inherited default even when the override is false.

```javascript
const flags = Object.create(null);
flags.beta = false;
const result = Object.hasOwn(flags,"beta") ? flags.beta : true;
```

**Worked example.** A user key can shadow an inherited method. Call the membership helper independently of the dictionary.

**Official documentation**

- [MDN — Object.hasOwn](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/hasOwn)

**Keywords:** `Object.hasOwn, dictionary, flags`

**Follow-ups:**

- Does the in operator include inherited properties?
- What if a flag is present with value undefined?

## js-lab-020 --- Why does a calendar date move back a day on export?

**question_id:** `js-lab-020`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A booking at midnight in India is converted to an ISO timestamp and truncated. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = new Date("2026-01-01T00:00:00+05:30").toISOString().slice(0,10);
```

**Answer**

**Outcome** `"2025-12-31"`

toISOString converts an instant to UTC. Subtracting five hours and thirty minutes crosses midnight into the preceding year. Taking the first ten characters therefore extracts a UTC date rather than the booking's local date.

**Real-world example**

Keep a date-only business value as a validated calendar string. Store an instant separately for scheduling and convert it to the intended time zone for display.

```javascript
const booking = {day:"2026-01-01", startsAt:"2026-01-01T00:00:00+05:30"};
const result = booking.day;
```

**Worked example.** UTC midnight is still the preceding evening in a negative offset. Keep date-only values independent of local clock conversion.

**Official documentation**

- [MDN — Date.toISOString](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString)

**Keywords:** `ISO timestamp, date only, UTC`

**Follow-ups:**

- What happens at a daylight saving transition?
- Which time zone should a travelling customer see?

## js-lab-021 --- Can cleanup turn a successful request into a rejection?

**question_id:** `js-lab-021`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

A request succeeds, but a telemetry callback throws while cleaning up. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const result = await Promise.resolve("saved")
  .finally(() => { throw Error("metrics"); })
  .catch(e => e.message);
```

**Answer**

**Outcome** `"metrics"`

A successful finally callback normally preserves the previous outcome. A throw or returned rejected promise replaces it. A caller might therefore interpret a telemetry failure as a failed save and submit the operation twice.

**Real-world example**

Isolate optional telemetry failures and report them separately. Preserve failures from essential cleanup when they genuinely invalidate the result.

```javascript
const warnings = [];
const result = await Promise.resolve("saved").finally(async () => {
  try { await Promise.reject(Error("metrics")); }
  catch (e) { warnings.push(e.message); }
});
```

**Worked example.** Throwing from finally replaces the earlier success. Track cleanup failure separately if the original value must survive.

**Official documentation**

- [MDN — Promise.finally](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally)

**Keywords:** `Promise.finally, cleanup, rejection`

**Follow-ups:**

- What happens if finally returns a normal value?
- How should you preserve both errors when cleanup is critical?

## js-lab-022 --- Why did grouping by department produce one group per employee?

**question_id:** `js-lab-022`\
**topic_id:** `js-lab`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Debugging`

**Question**

Two employees share a department number. A new object represents each grouping key. Predict `result` or the thrown error and explain how to fix the code.

```javascript
const people = [{dept:7},{dept:7}];
const result = Map.groupBy(people, p => ({id:p.dept})).size;
```

**Answer**

**Outcome** `2`

Map uses object identity for object keys. The callback allocates a fresh wrapper for each record. Equal property values do not merge those wrappers, and constructing another wrapper for lookup will miss both stored keys.

**Real-world example**

Use the stable primitive department identifier when the business rule groups by ID. If the actual department object matters, resolve it from a shared registry so equal IDs reuse the same instance.

```javascript
const people = [{dept:7},{dept:7}];
const result = Map.groupBy(people, p => p.dept).get(7).length;
```

**Worked example.** Compare two department objects with equal IDs. Grouping by object identity differs from grouping by a shared scalar ID.

**Official documentation**

- [MDN — Map.groupBy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map/groupBy)

**Keywords:** `Map.groupBy, identity, grouping`

**Follow-ups:**

- Would the string seven and number seven group together?
- When would object identity be desirable?

## js-lab-incident-01 --- A UI sort changes the original list

**question_id:** `js-lab-incident-01`\
**topic_id:** `js-lab`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A UI sort changes the original list. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
const sorted = rows.sort(compare);
```

**Answer**

**What happens.** `Array.prototype.sort` sorts *in place* and returns the same array. `const sorted = rows.sort(compare)` reorders `rows` itself. If `rows` is component state, a prop or a store value, every other consumer now sees it sorted, and frameworks that compare by reference (React, Angular OnPush) may not even notice the change.

**Fix.** Sort a copy: `const sorted = [...rows].sort(compare)`, or use `rows.toSorted(compare)` (ES2023), which returns a new array and leaves the original untouched.

**Watch for.** `reverse`, `splice` and `fill` also mutate, and have non-mutating versions `toReversed`, `toSpliced` and `with`. A copy is shallow, so the row objects are still shared. Make sure the comparator is consistent: returning a boolean instead of a negative, zero or positive number gives wrong orders in some engines. The check: freeze the input (`Object.freeze(rows)`), sort, and assert no exception and that the original order is unchanged.

**Real-world example** — corrected fragment

```javascript
const sorted = [...rows].sort(compare);
```

**Regression check** — Freeze the original input. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [MDN — Array.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)

**Keywords:** `JavaScript Debugging Exercises, scenario, original, list`

**Follow-ups:**

- What changes if the comparator sees equal scores?
- How would you isolate this behavior from unrelated browser or network timing?
