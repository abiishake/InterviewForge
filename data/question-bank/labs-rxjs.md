# TOPIC --- RxJS notification timelines
**topic_id:** `lab-rxtrace`
**priority:** `Strong`

## lab-rxtrace-001 --- Report previous and current readings together

**question_id:** `lab-rxtrace-001`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Report previous and current readings together. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.pairwise());
```

**Answer**

The first reading has no predecessor and every later emission carries one overlapping pair.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `3 → [1,1], 5 → [1,2], 9 → [2,3], 11 → [3,4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.pairwise());
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 3, the source has reached values `1, 1`. The first recorded notification is `[1,1]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `3 → [1,1], 5 → [1,2], 9 → [2,3], 11 → [3,4], 12 → "done"`.
- `-----b---a|` gives `9 → [2,1], 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS pairwise](https://rxjs.dev/api/operators/pairwise)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, pairwise, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for pairwise?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-002 --- Collect writes into groups of three

**question_id:** `lab-rxtrace-002`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Collect writes into groups of three. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.bufferCount(3));
```

**Answer**

A normal completion releases a partial final batch rather than dropping it.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `5 → [1,1,2], 12 → [3,4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.bufferCount(3));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 5, the source has reached values `1, 1, 2`. The first recorded notification is `[1,1,2]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `5 → [1,1,2], 12 → [3,4], 12 → "done"`.
- `-----b---a|` gives `10 → [2,1], 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS bufferCount](https://rxjs.dev/api/operators/bufferCount)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, bufferCount, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for bufferCount?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-003 --- Build rolling buffers that also flush trailing values

**question_id:** `lab-rxtrace-003`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Build rolling buffers that also flush trailing values. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.bufferCount(3,1));
```

**Answer**

A new buffer opens at every source emission and completion flushes all unfinished buffers.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `5 → [1,1,2], 9 → [1,2,3], 11 → [2,3,4], 12 → [3,4], 12 → [4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.bufferCount(3,1));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 5, the source has reached values `1, 1, 2`. The first recorded notification is `[1,1,2]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `5 → [1,1,2], 9 → [1,2,3], 11 → [2,3,4], 12 → [3,4], 12 → [4], 12 → "done"`.
- `-----b---a|` gives `10 → [2,1], 10 → [1], 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS bufferCount](https://rxjs.dev/api/operators/bufferCount)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, bufferCount, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for bufferCount?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-004 --- Batch notifications by elapsed time

**question_id:** `lab-rxtrace-004`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Batch notifications by elapsed time. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.bufferTime(5));
```

**Answer**

Each interval closes on the scheduler clock even when no source value arrives during that interval.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `5 → [1,1], 10 → [2,3], 12 → [4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.bufferTime(5));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 5, the source has reached values `1, 1, 2`. The first recorded notification is `[1,1]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `5 → [1,1], 10 → [2,3], 12 → [4], 12 → "done"`.
- `-----b---a|` gives `5 → [], 10 → [2,1], 10 → "done"`.
- `---|` gives `3 → [], 3 → "done"`.

**Official documentation**

- [RxJS bufferTime](https://rxjs.dev/api/operators/bufferTime)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, bufferTime, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for bufferTime?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-005 --- Release a batch at each external save signal

**question_id:** `lab-rxtrace-005`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Release a batch at each external save signal. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.buffer(cold('----p----p--p')));
```

**Answer**

The notifier closes the current buffer and immediately starts a new one independently of source timing.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `4 → [1,1], 9 → [2,3], 12 → [4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.buffer(cold('----p----p--p')));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 4, the source has reached values `1, 1`. The first recorded notification is `[1,1]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `4 → [1,1], 9 → [2,3], 12 → [4], 12 → "done"`.
- `-----b---a|` gives `4 → [], 9 → [2,1], 10 → [], 10 → "done"`.
- `---|` gives `3 → [], 3 → "done"`.

**Official documentation**

- [RxJS buffer](https://rxjs.dev/api/operators/buffer)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, buffer, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for buffer?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-006 --- Measure the sizes of observable windows

**question_id:** `lab-rxtrace-006`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Measure the sizes of observable windows. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.windowCount(2), R.mergeMap(w=>w.pipe(R.count())));
```

**Answer**

Each window is itself an observable and count emits its size when that window closes.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `3 → 2, 9 → 2, 12 → 1, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.windowCount(2), R.mergeMap(w=>w.pipe(R.count())));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 3, the source has reached values `1, 1`. The first recorded notification is `2`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `3 → 2, 9 → 2, 12 → 1, 12 → "done"`.
- `-----b---a|` gives `9 → 2, 10 → 0, 10 → "done"`.
- `---|` gives `3 → 0, 3 → "done"`.

**Official documentation**

- [RxJS windowCount](https://rxjs.dev/api/operators/windowCount)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, windowCount, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for windowCount?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-007 --- Route events through independently closing time windows

**question_id:** `lab-rxtrace-007`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Route events through independently closing time windows. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.windowTime(6), R.mergeMap(w=>w.pipe(R.toArray())));
```

**Answer**

Flattening the collected windows reveals the last partial interval on completion.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `6 → [1,1,2], 12 → [3,4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.windowTime(6), R.mergeMap(w=>w.pipe(R.toArray())));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 6, the source has reached values `1, 1, 2`. The first recorded notification is `[1,1,2]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `6 → [1,1,2], 12 → [3,4], 12 → "done"`.
- `-----b---a|` gives `6 → [2], 10 → [1], 10 → "done"`.
- `---|` gives `3 → [], 3 → "done"`.

**Official documentation**

- [RxJS windowTime](https://rxjs.dev/api/operators/windowTime)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, windowTime, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for windowTime?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-008 --- Publish a credit balance after every event with an opening value of ten

**question_id:** `lab-rxtrace-008`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Publish a credit balance after every event with an opening value of ten. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.scan((s,n)=>s+n,10));
```

**Answer**

The seed participates in the first calculation but is not emitted by itself.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 11, 3 → 12, 5 → 14, 9 → 17, 11 → 21, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.scan((s,n)=>s+n,10));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `11`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 11, 3 → 12, 5 → 14, 9 → 17, 11 → 21, 12 → "done"`.
- `-----b---a|` gives `5 → 12, 9 → 13, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS scan](https://rxjs.dev/api/operators/scan)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, scan, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for scan?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-009 --- Commit one accumulated credit total only at completion

**question_id:** `lab-rxtrace-009`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Commit one accumulated credit total only at completion. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.reduce((s,n)=>s+n,10));
```

**Answer**

Reduction holds all intermediate totals and produces the seed on an empty source.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → 21, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.reduce((s,n)=>s+n,10));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `21`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → 21, 12 → "done"`.
- `-----b---a|` gives `10 → 13, 10 → "done"`.
- `---|` gives `3 → 10, 3 → "done"`.

**Official documentation**

- [RxJS reduce](https://rxjs.dev/api/operators/reduce)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, reduce, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for reduce?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-010 --- Count even readings when a stream ends

**question_id:** `lab-rxtrace-010`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Count even readings when a stream ends. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.count(n=>n%2===0));
```

**Answer**

Only values satisfying the predicate increase the counter and completion triggers its sole result.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → 2, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.count(n=>n%2===0));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `2`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → 2, 12 → "done"`.
- `-----b---a|` gives `10 → 1, 10 → "done"`.
- `---|` gives `3 → 0, 3 → "done"`.

**Official documentation**

- [RxJS count](https://rxjs.dev/api/operators/count)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, count, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for count?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-011 --- Report the lowest sample once an instrument stops

**question_id:** `lab-rxtrace-011`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Report the lowest sample once an instrument stops. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.min());
```

**Answer**

The minimum is unknown until completion and an empty source can complete without a value.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → 1, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.min());
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `1`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → 1, 12 → "done"`.
- `-----b---a|` gives `10 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS min](https://rxjs.dev/api/operators/min)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, min, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for min?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-012 --- Select a winner using an inverted priority comparator

**question_id:** `lab-rxtrace-012`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Select a winner using an inverted priority comparator. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.max((a,b)=>b-a));
```

**Answer**

Reversing the comparison makes smaller numbers win and changes the meaning of maximum.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → 1, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.max((a,b)=>b-a));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `1`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → 1, 12 → "done"`.
- `-----b---a|` gives `10 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS max](https://rxjs.dev/api/operators/max)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, max, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for max?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-013 --- Suppress any previously observed identifier for the whole subscription

**question_id:** `lab-rxtrace-013`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Suppress any previously observed identifier for the whole subscription. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.distinct());
```

**Answer**

The operator remembers all observed keys until disposal or a flush and memory usage follows distinct cardinality.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.distinct());
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS distinct](https://rxjs.dev/api/operators/distinct)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, distinct, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for distinct?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-014 --- Remove only immediate duplicate notifications

**question_id:** `lab-rxtrace-014`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Remove only immediate duplicate notifications. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.distinctUntilChanged());
```

**Answer**

The last emitted value is the comparison baseline so returning to an older value after a change remains visible.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.distinctUntilChanged());
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS distinctUntilChanged](https://rxjs.dev/api/operators/distinctUntilChanged)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, distinctUntilChanged, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for distinctUntilChanged?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-015 --- Accept only the first event of each parity class

**question_id:** `lab-rxtrace-015`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Accept only the first event of each parity class. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.distinct(n=>n%2));
```

**Answer**

The key selector groups values by parity and the emitted value remains the original reading.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 5 → 2, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.distinct(n=>n%2));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 5 → 2, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS distinct](https://rxjs.dev/api/operators/distinct)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, distinct, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for distinct?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-016 --- Ignore small variations until drift reaches two units

**question_id:** `lab-rxtrace-016`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Ignore small variations until drift reaches two units. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.distinctUntilChanged((a,b)=>Math.abs(a-b)<2));
```

**Answer**

Rejected input does not replace the comparison baseline so several small steps can eventually trigger an update.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 9 → 3, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.distinctUntilChanged((a,b)=>Math.abs(a-b)<2));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 9 → 3, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS distinctUntilChanged](https://rxjs.dev/api/operators/distinctUntilChanged)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, distinctUntilChanged, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for distinctUntilChanged?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-017 --- Accept positive readings at even emission indices

**question_id:** `lab-rxtrace-017`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Accept positive readings at even emission indices. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.filter((n,i)=>i%2===0 && n>0));
```

**Answer**

The index counts incoming notifications including those rejected by the predicate.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 5 → 2, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.filter((n,i)=>i%2===0 && n>0));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 5 → 2, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS filter](https://rxjs.dev/api/operators/filter)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, filter, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for filter?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-018 --- Compute an emission-index-weighted sample

**question_id:** `lab-rxtrace-018`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Compute an emission-index-weighted sample. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.map((n,i)=>n*i));
```

**Answer**

The zero-based index increments on each next notification without regard to the time between events.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 0, 3 → 1, 5 → 4, 9 → 9, 11 → 16, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.map((n,i)=>n*i));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `0`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 0, 3 → 1, 5 → 4, 9 → 9, 11 → 16, 12 → "done"`.
- `-----b---a|` gives `5 → 0, 9 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS map](https://rxjs.dev/api/operators/map)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, map, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for map?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-019 --- Detect changes to a record key while ignoring other field updates

**question_id:** `lab-rxtrace-019`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Detect changes to a record key while ignoring other field updates. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.map(n=>({id:n%2,value:n})), R.distinctUntilKeyChanged("id"));
```

**Answer**

Property comparison examines the selected field instead of comparing whole object references.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → {"id":1,"value":1}, 5 → {"id":0,"value":2}, 9 → {"id":1,"value":3}, 11 → {"id":0,"value":4}, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.map(n=>({id:n%2,value:n})), R.distinctUntilKeyChanged("id"));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `{"id":1,"value":1}`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → {"id":1,"value":1}, 5 → {"id":0,"value":2}, 9 → {"id":1,"value":3}, 11 → {"id":0,"value":4}, 12 → "done"`.
- `-----b---a|` gives `5 → {"id":0,"value":2}, 9 → {"id":1,"value":1}, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS map](https://rxjs.dev/api/operators/map)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, map, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for map?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-020 --- Close a live preview after exactly two updates

**question_id:** `lab-rxtrace-020`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Close a live preview after exactly two updates. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.take(2));
```

**Answer**

Reaching the quota completes immediately and cancels the upstream subscription.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 3 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.take(2));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 3 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 9 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS take](https://rxjs.dev/api/operators/take)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, take, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for take?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-021 --- Display the final two readings in arrival order

**question_id:** `lab-rxtrace-021`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Display the final two readings in arrival order. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.takeLast(2));
```

**Answer**

A bounded tail buffer waits for completion before it can identify the final values.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → 3, 12 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.takeLast(2));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `3`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → 3, 12 → 4, 12 → "done"`.
- `-----b---a|` gives `10 → 2, 10 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS takeLast](https://rxjs.dev/api/operators/takeLast)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, takeLast, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for takeLast?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-022 --- Include the first out-of-range value in a threshold alert

**question_id:** `lab-rxtrace-022`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Include the first out-of-range value in a threshold alert. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.takeWhile(n=>n<3,true));
```

**Answer**

The inclusive flag forwards the failing item and completes in that same frame.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 9 → 3, 9 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.takeWhile(n=>n<3,true));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 9 → 3, 9 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS takeWhile](https://rxjs.dev/api/operators/takeWhile)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, takeWhile, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for takeWhile?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-023 --- Stop accepting results at a cancellation signal

**question_id:** `lab-rxtrace-023`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Stop accepting results at a cancellation signal. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.takeUntil(cold('------s')));
```

**Answer**

A notifier value completes the result even when the source has more scheduled work.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 6 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.takeUntil(cold('------s')));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 6 → "done"`.
- `-----b---a|` gives `5 → 2, 6 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS takeUntil](https://rxjs.dev/api/operators/takeUntil)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, takeUntil, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for takeUntil?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-024 --- Unlock notifications only after a readiness event

**question_id:** `lab-rxtrace-024`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Unlock notifications only after a readiness event. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.skipUntil(cold('------s')));
```

**Answer**

Source values before the notifier emits are discarded without being replayed.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.skipUntil(cold('------s')));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 9, the source has reached values `1, 1, 2, 3`. The first recorded notification is `3`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `9 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS skipUntil](https://rxjs.dev/api/operators/skipUntil)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, skipUntil, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for skipUntil?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-025 --- Hold back two provisional items in a live feed

**question_id:** `lab-rxtrace-025`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Hold back two provisional items in a live feed. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.skipLast(2));
```

**Answer**

A value becomes safe to emit only after two further source values have arrived.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `5 → 1, 9 → 1, 11 → 2, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.skipLast(2));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 5, the source has reached values `1, 1, 2`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `5 → 1, 9 → 1, 11 → 2, 12 → "done"`.
- `-----b---a|` gives `10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS skipLast](https://rxjs.dev/api/operators/skipLast)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, skipLast, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for skipLast?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-026 --- Start forwarding permanently after an initial calibration phase

**question_id:** `lab-rxtrace-026`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Start forwarding permanently after an initial calibration phase. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.skipWhile(n=>n<2));
```

**Answer**

Once the first predicate failure occurs all later values pass without retesting.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.skipWhile(n=>n<2));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 5, the source has reached values `1, 1, 2`. The first recorded notification is `2`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS skipWhile](https://rxjs.dev/api/operators/skipWhile)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, skipWhile, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for skipWhile?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-027 --- Supply a default if a qualifying reading never appears

**question_id:** `lab-rxtrace-027`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Supply a default if a qualifying reading never appears. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.first(n=>n>3,99));
```

**Answer**

The fallback is used only when the source completes without matching and a real match finishes immediately.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `11 → 4, 11 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.first(n=>n>3,99));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 11, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `4`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `11 → 4, 11 → "done"`.
- `-----b---a|` gives `10 → 99, 10 → "done"`.
- `---|` gives `3 → 99, 3 → "done"`.

**Official documentation**

- [RxJS first](https://rxjs.dev/api/operators/first)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, first, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for first?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-028 --- Find the last low reading or a fallback

**question_id:** `lab-rxtrace-028`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Find the last low reading or a fallback. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.last(n=>n<3,99));
```

**Answer**

A qualifying reading can be superseded later so the operator waits for completion.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → 2, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.last(n=>n<3,99));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `2`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → 2, 12 → "done"`.
- `-----b---a|` gives `10 → 1, 10 → "done"`.
- `---|` gives `3 → 99, 3 → "done"`.

**Official documentation**

- [RxJS last](https://rxjs.dev/api/operators/last)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, last, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for last?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-029 --- Enforce an exactly-one-match rule

**question_id:** `lab-rxtrace-029`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Enforce an exactly-one-match rule. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.single(n=>n===1));
```

**Answer**

A second match establishes failure immediately while a missing match is discovered only when the source ends.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `3 → "error SequenceError"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.single(n=>n===1));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 3, the source has reached values `1, 1`. The first recorded notification is `"error SequenceError"`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `3 → "error SequenceError"`.
- `-----b---a|` gives `10 → 1, 10 → "done"`.
- `---|` gives `3 → "error EmptyError"`.

**Official documentation**

- [RxJS single](https://rxjs.dev/api/operators/single)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, single, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for single?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-030 --- Read a specific emission with a fallback on short streams

**question_id:** `lab-rxtrace-030`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Read a specific emission with a fallback on short streams. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.elementAt(3,99));
```

**Answer**

The requested index is zero-based and the default avoids an out-of-range error.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `9 → 3, 9 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.elementAt(3,99));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 9, the source has reached values `1, 1, 2, 3`. The first recorded notification is `3`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `9 → 3, 9 → "done"`.
- `-----b---a|` gives `10 → 99, 10 → "done"`.
- `---|` gives `3 → 99, 3 → "done"`.

**Official documentation**

- [RxJS elementAt](https://rxjs.dev/api/operators/elementAt)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, elementAt, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for elementAt?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-031 --- End the lookup on the first exact value

**question_id:** `lab-rxtrace-031`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

End the lookup on the first exact value. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.find(n=>n===3));
```

**Answer**

The operator completes after finding the match and emits undefined if the source finishes without one.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `9 → 3, 9 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.find(n=>n===3));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 9, the source has reached values `1, 1, 2, 3`. The first recorded notification is `3`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `9 → 3, 9 → "done"`.
- `-----b---a|` gives `10 → "undefined", 10 → "done"`.
- `---|` gives `3 → "undefined", 3 → "done"`.

**Official documentation**

- [RxJS find](https://rxjs.dev/api/operators/find)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, find, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for find?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-032 --- Report the position where a warning begins

**question_id:** `lab-rxtrace-032`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Report the position where a warning begins. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.findIndex(n=>n>2));
```

**Answer**

The operator returns a zero-based index and a missing warning is represented by minus one.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `9 → 3, 9 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.findIndex(n=>n>2));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 9, the source has reached values `1, 1, 2, 3`. The first recorded notification is `3`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `9 → 3, 9 → "done"`.
- `-----b---a|` gives `10 → -1, 10 → "done"`.
- `---|` gives `3 → -1, 3 → "done"`.

**Official documentation**

- [RxJS findIndex](https://rxjs.dev/api/operators/findIndex)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, findIndex, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for findIndex?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-033 --- Prove that all readings meet an upper limit

**question_id:** `lab-rxtrace-033`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Prove that all readings meet an upper limit. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.every(n=>n<4));
```

**Answer**

One counterexample ends the check early but success requires normal completion.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `11 → false, 11 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.every(n=>n<4));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 11, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `false`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `11 → false, 11 → "done"`.
- `-----b---a|` gives `10 → true, 10 → "done"`.
- `---|` gives `3 → true, 3 → "done"`.

**Official documentation**

- [RxJS every](https://rxjs.dev/api/operators/every)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, every, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for every?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-034 --- Detect whether a request produced any values

**question_id:** `lab-rxtrace-034`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Detect whether a request produced any values. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.isEmpty());
```

**Answer**

The first emission proves nonemptiness immediately while a truly empty result waits for completion.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → false, 1 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.isEmpty());
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `false`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → false, 1 → "done"`.
- `-----b---a|` gives `5 → false, 5 → "done"`.
- `---|` gives `3 → true, 3 → "done"`.

**Official documentation**

- [RxJS isEmpty](https://rxjs.dev/api/operators/isEmpty)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, isEmpty, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for isEmpty?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-035 --- Use a placeholder for an empty response

**question_id:** `lab-rxtrace-035`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Use a placeholder for an empty response. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.defaultIfEmpty(7));
```

**Answer**

A real zero still counts as a notification so it prevents the default from being emitted.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.defaultIfEmpty(7));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 10 → "done"`.
- `---|` gives `3 → 7, 3 → "done"`.

**Official documentation**

- [RxJS defaultIfEmpty](https://rxjs.dev/api/operators/defaultIfEmpty)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, defaultIfEmpty, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for defaultIfEmpty?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-036 --- Treat a completed request with no payload as an error

**question_id:** `lab-rxtrace-036`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Treat a completed request with no payload as an error. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.throwIfEmpty());
```

**Answer**

Only completion without prior values turns into an EmptyError and nonempty streams retain their original timing.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.throwIfEmpty());
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 10 → "done"`.
- `---|` gives `3 → "error EmptyError"`.

**Official documentation**

- [RxJS throwIfEmpty](https://rxjs.dev/api/operators/throwIfEmpty)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, throwIfEmpty, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for throwIfEmpty?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-037 --- Provide an initial loading state before subscribing

**question_id:** `lab-rxtrace-037`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Provide an initial loading state before subscribing. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.startWith(-1));
```

**Answer**

The prefix arrives synchronously even when the underlying stream has a delayed first value.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `0 → -1, 1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.startWith(-1));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 0, the source has yet to emit. The first recorded notification is `-1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `0 → -1, 1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `0 → -1, 5 → 2, 9 → 1, 10 → "done"`.
- `---|` gives `0 → -1, 3 → "done"`.

**Official documentation**

- [RxJS startWith](https://rxjs.dev/api/operators/startWith)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, startWith, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for startWith?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-038 --- Append a finished state after successful completion

**question_id:** `lab-rxtrace-038`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Append a finished state after successful completion. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.endWith(99));
```

**Answer**

The suffix follows source completion and would not be delivered on an error path.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → 99, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.endWith(99));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → 99, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 10 → 99, 10 → "done"`.
- `---|` gives `3 → 99, 3 → "done"`.

**Official documentation**

- [RxJS endWith](https://rxjs.dev/api/operators/endWith)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, endWith, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for endWith?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-039 --- Forward lifecycle events while discarding progress

**question_id:** `lab-rxtrace-039`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Forward lifecycle events while discarding progress. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.ignoreElements());
```

**Answer**

All next values are suppressed while terminal signals travel downstream unchanged.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.ignoreElements());
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `"done"`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → "done"`.
- `-----b---a|` gives `10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS ignoreElements](https://rxjs.dev/api/operators/ignoreElements)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, ignoreElements, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for ignoreElements?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-040 --- Collect every emitted value into one response

**question_id:** `lab-rxtrace-040`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Collect every emitted value into one response. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.toArray());
```

**Answer**

The result array is produced only at completion and retains duplicates in their arrival order.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → [1,1,2,3,4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.toArray());
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `[1,1,2,3,4]`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → [1,1,2,3,4], 12 → "done"`.
- `-----b---a|` gives `10 → [2,1], 10 → "done"`.
- `---|` gives `3 → [], 3 → "done"`.

**Official documentation**

- [RxJS toArray](https://rxjs.dev/api/operators/toArray)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, toArray, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for toArray?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-041 --- Emit only after a quiet period in a typeahead

**question_id:** `lab-rxtrace-041`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Emit only after a quiet period in a typeahead. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.debounceTime(3));
```

**Answer**

A new event replaces the pending candidate and normal completion flushes the last pending value.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `8 → 2, 12 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.debounceTime(3));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 8, the source has reached values `1, 1, 2`. The first recorded notification is `2`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `8 → 2, 12 → 4, 12 → "done"`.
- `-----b---a|` gives `8 → 2, 10 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS debounceTime](https://rxjs.dev/api/operators/debounceTime)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, debounceTime, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for debounceTime?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-042 --- Accept the leading click in each cooldown period

**question_id:** `lab-rxtrace-042`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Accept the leading click in each cooldown period. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.throttleTime(4));
```

**Answer**

The first value opens a gate that excludes other values until the timer ends.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 9 → 3, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.throttleTime(4));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 9 → 3, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS throttleTime](https://rxjs.dev/api/operators/throttleTime)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, throttleTime, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for throttleTime?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-043 --- Display the latest state at the end of an active interval

**question_id:** `lab-rxtrace-043`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Display the latest state at the end of an active interval. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.auditTime(4));
```

**Answer**

The first input starts the timer and the last candidate survives until that interval closes.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `5 → 2, 13 → 4, 13 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.auditTime(4));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 5, the source has reached values `1, 1, 2`. The first recorded notification is `2`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `5 → 2, 13 → 4, 13 → "done"`.
- `-----b---a|` gives `9 → 1, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS auditTime](https://rxjs.dev/api/operators/auditTime)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, auditTime, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for auditTime?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-044 --- Poll the most recent change at fixed clock ticks

**question_id:** `lab-rxtrace-044`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Poll the most recent change at fixed clock ticks. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.sampleTime(4));
```

**Answer**

The periodic schedule starts on subscription and does not emit a stale value again without another source event.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `4 → 1, 8 → 2, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.sampleTime(4));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 4, the source has reached values `1, 1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `4 → 1, 8 → 2, 12 → "done"`.
- `-----b---a|` gives `8 → 2, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS sampleTime](https://rxjs.dev/api/operators/sampleTime)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, sampleTime, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for sampleTime?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-045 --- Shift successful notifications three frames later

**question_id:** `lab-rxtrace-045`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Shift successful notifications three frames later. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.delay(3));
```

**Answer**

Each value receives an independent delay and completion waits for scheduled values to drain.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `4 → 1, 6 → 1, 8 → 2, 12 → 3, 14 → 4, 14 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.delay(3));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 4, the source has reached values `1, 1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `4 → 1, 6 → 1, 8 → 2, 12 → 3, 14 → 4, 14 → "done"`.
- `-----b---a|` gives `8 → 2, 12 → 1, 12 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS delay](https://rxjs.dev/api/operators/delay)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, delay, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for delay?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-046 --- Substitute an initial fallback when startup is slow

**question_id:** `lab-rxtrace-046`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Substitute an initial fallback when startup is slow. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.timeout({first:2,with:()=>R.of(99)}));
```

**Answer**

Only the first notification has a deadline and the fallback replaces the source after a timeout.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.timeout({first:2,with:()=>R.of(99)}));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `2 → 99, 2 → "done"`.
- `---|` gives `2 → 99, 2 → "done"`.

**Official documentation**

- [RxJS timeout](https://rxjs.dev/api/operators/timeout)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, timeout, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for timeout?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-047 --- Detect a stalled feed after it has started

**question_id:** `lab-rxtrace-047`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Detect a stalled feed after it has started. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.timeout({each:4,with:()=>R.of(99)}));
```

**Answer**

Each source notification renews the deadline and a gap beyond the limit switches subscriptions.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.timeout({each:4,with:()=>R.of(99)}));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `4 → 99, 4 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS timeout](https://rxjs.dev/api/operators/timeout)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, timeout, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for timeout?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-048 --- Measure the time between notifications including the first wait

**question_id:** `lab-rxtrace-048`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Measure the time between notifications including the first wait. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.timeInterval(), R.map(t=>t.interval));
```

**Answer**

The first interval begins at subscription and each later interval begins at the preceding emission.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 2, 5 → 2, 9 → 4, 11 → 2, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.timeInterval(), R.map(t=>t.interval));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 2, 5 → 2, 9 → 4, 11 → 2, 12 → "done"`.
- `-----b---a|` gives `5 → 5, 9 → 4, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS timeInterval](https://rxjs.dev/api/operators/timeInterval)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, timeInterval, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for timeInterval?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-049 --- Attach the scheduler clock to each event

**question_id:** `lab-rxtrace-049`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Attach the scheduler clock to each event. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.timestamp(), R.map(t=>[t.timestamp,t.value]));
```

**Answer**

The timestamp belongs to the notification frame and is independent of the numeric payload.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → [1,1], 3 → [3,1], 5 → [5,2], 9 → [9,3], 11 → [11,4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.timestamp(), R.map(t=>[t.timestamp,t.value]));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `[1,1]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → [1,1], 3 → [3,1], 5 → [5,2], 9 → [9,3], 11 → [11,4], 12 → "done"`.
- `-----b---a|` gives `5 → [5,2], 9 → [9,1], 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS timestamp](https://rxjs.dev/api/operators/timestamp)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, timestamp, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for timestamp?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-050 --- Queue dependent writes when requests overlap

**question_id:** `lab-rxtrace-050`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Queue dependent writes when requests overlap. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.concatMap(n=>cold('---x|',{x:n})));
```

**Answer**

The next inner subscription waits for completion of the active one so delayed requests form a queue.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `4 → 1, 8 → 1, 12 → 2, 16 → 3, 20 → 4, 21 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.concatMap(n=>cold('---x|',{x:n})));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 4, the source has reached values `1, 1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `4 → 1, 8 → 1, 12 → 2, 16 → 3, 20 → 4, 21 → "done"`.
- `-----b---a|` gives `8 → 2, 12 → 1, 13 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS concatMap](https://rxjs.dev/api/operators/concatMap)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, concatMap, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for concatMap?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-051 --- Cancel stale lookups before their delayed responses arrive

**question_id:** `lab-rxtrace-051`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Cancel stale lookups before their delayed responses arrive. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.switchMap(n=>cold('---x|',{x:n})));
```

**Answer**

A newer input unsubscribes the preceding inner observable and the final active lookup may finish after the outer source.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `8 → 2, 14 → 4, 15 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.switchMap(n=>cold('---x|',{x:n})));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 8, the source has reached values `1, 1, 2`. The first recorded notification is `2`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `8 → 2, 14 → 4, 15 → "done"`.
- `-----b---a|` gives `8 → 2, 12 → 1, 13 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS switchMap](https://rxjs.dev/api/operators/switchMap)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, switchMap, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for switchMap?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-052 --- Ignore repeated submits while one save is active

**question_id:** `lab-rxtrace-052`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Ignore repeated submits while one save is active. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.exhaustMap(n=>cold('---x|',{x:n})));
```

**Answer**

Inputs arriving before the active inner completes are lost instead of being queued.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `4 → 1, 12 → 3, 13 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.exhaustMap(n=>cold('---x|',{x:n})));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 4, the source has reached values `1, 1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `4 → 1, 12 → 3, 13 → "done"`.
- `-----b---a|` gives `8 → 2, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS exhaustMap](https://rxjs.dev/api/operators/exhaustMap)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, exhaustMap, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for exhaustMap?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-053 --- Cap concurrent jobs at two without losing overflow

**question_id:** `lab-rxtrace-053`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Cap concurrent jobs at two without losing overflow. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.mergeMap(n=>cold('---x|',{x:n}),2));
```

**Answer**

Only two inner subscriptions may run together and buffered inputs start when capacity is released.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `4 → 1, 6 → 1, 8 → 2, 12 → 3, 14 → 4, 15 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.mergeMap(n=>cold('---x|',{x:n}),2));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 4, the source has reached values `1, 1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `4 → 1, 6 → 1, 8 → 2, 12 → 3, 14 → 4, 15 → "done"`.
- `-----b---a|` gives `8 → 2, 12 → 1, 13 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS mergeMap](https://rxjs.dev/api/operators/mergeMap)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, mergeMap, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for mergeMap?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-054 --- Follow a synchronous chain of derived page numbers

**question_id:** `lab-rxtrace-054`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Follow a synchronous chain of derived page numbers. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.expand(n=>n<2?R.of(n+1):R.EMPTY));
```

**Answer**

Each output is recursively projected and returning EMPTY terminates the branch without suppressing the current number.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 1 → 2, 3 → 1, 3 → 2, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.expand(n=>n<2?R.of(n+1):R.EMPTY));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 1 → 2, 3 → 1, 3 → 2, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 9 → 2, 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS expand](https://rxjs.dev/api/operators/expand)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, expand, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for expand?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-055 --- Partition a stream by key and collect each partition on completion

**question_id:** `lab-rxtrace-055`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Partition a stream by key and collect each partition on completion. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.groupBy(n=>n%2), R.mergeMap(g=>g.pipe(R.toArray())));
```

**Answer**

Each group receives only its own values and independent collection emits when the corresponding group closes.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → [1,1,3], 12 → [2,4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.groupBy(n=>n%2), R.mergeMap(g=>g.pipe(R.toArray())));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `[1,1,3]`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → [1,1,3], 12 → [2,4], 12 → "done"`.
- `-----b---a|` gives `10 → [2], 10 → [1], 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS groupBy](https://rxjs.dev/api/operators/groupBy)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, groupBy, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for groupBy?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-056 --- Enrich source events with the last available settings

**question_id:** `lab-rxtrace-056`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Enrich source events with the last available settings. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.withLatestFrom(cold('----p-----q',{p:10,q:20})));
```

**Answer**

Settings alone do not trigger output and source values before the first settings value are dropped.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `5 → [2,10], 9 → [3,10], 11 → [4,20], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.withLatestFrom(cold('----p-----q',{p:10,q:20})));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 5, the source has reached values `1, 1, 2`. The first recorded notification is `[2,10]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `5 → [2,10], 9 → [3,10], 11 → [4,20], 12 → "done"`.
- `-----b---a|` gives `5 → [2,10], 9 → [1,10], 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS withLatestFrom](https://rxjs.dev/api/operators/withLatestFrom)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, withLatestFrom, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for withLatestFrom?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-057 --- Recompute a view when either data or preferences change

**question_id:** `lab-rxtrace-057`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Recompute a view when either data or preferences change. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.combineLatestWith(cold('----p-----q|',{p:10,q:20})));
```

**Answer**

Every source must contribute once and later updates from either side reuse the other side's latest value.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `4 → [1,10], 5 → [2,10], 9 → [3,10], 10 → [3,20], 11 → [4,20], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.combineLatestWith(cold('----p-----q|',{p:10,q:20})));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 4, the source has reached values `1, 1`. The first recorded notification is `[1,10]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `4 → [1,10], 5 → [2,10], 9 → [3,10], 10 → [3,20], 11 → [4,20], 12 → "done"`.
- `-----b---a|` gives `5 → [2,10], 9 → [1,10], 10 → [1,20], 11 → "done"`.
- `---|` gives `11 → "done"`.

**Official documentation**

- [RxJS combineLatestWith](https://rxjs.dev/api/operators/combineLatestWith)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, combineLatestWith, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for combineLatestWith?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-058 --- Pair independent acknowledgements by ordinal position

**question_id:** `lab-rxtrace-058`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Pair independent acknowledgements by ordinal position. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.zipWith(cold('----p-----q|',{p:10,q:20})));
```

**Answer**

Each pair consumes one buffered item from each side and the shorter completed stream limits the result.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `4 → [1,10], 10 → [1,20], 11 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.zipWith(cold('----p-----q|',{p:10,q:20})));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 4, the source has reached values `1, 1`. The first recorded notification is `[1,10]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `4 → [1,10], 10 → [1,20], 11 → "done"`.
- `-----b---a|` gives `5 → [2,10], 10 → [1,20], 10 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS zipWith](https://rxjs.dev/api/operators/zipWith)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, zipWith, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for zipWith?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-059 --- Choose the first responding replica and stop listening to the rest

**question_id:** `lab-rxtrace-059`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Choose the first responding replica and stop listening to the rest. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.raceWith(cold('---q|',{q:9})));
```

**Answer**

The first source notification settles the race and unsubscribes other candidates.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.raceWith(cold('---q|',{q:9})));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `3 → 9, 4 → "done"`.
- `---|` gives `3 → "done"`.

**Official documentation**

- [RxJS raceWith](https://rxjs.dev/api/operators/raceWith)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, raceWith, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for raceWith?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-060 --- Load an appendix only after the main stream ends

**question_id:** `lab-rxtrace-060`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Load an appendix only after the main stream ends. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.concatWith(cold('--q|',{q:9})));
```

**Answer**

The second cold sequence starts relative to the first completion and its delay begins at that later subscription.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 14 → 9, 15 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.concatWith(cold('--q|',{q:9})));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 14 → 9, 15 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 12 → 9, 13 → "done"`.
- `---|` gives `5 → 9, 6 → "done"`.

**Official documentation**

- [RxJS concatWith](https://rxjs.dev/api/operators/concatWith)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, concatWith, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for concatWith?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-061 --- Interleave independent status and data channels

**question_id:** `lab-rxtrace-061`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Reactive programming`

**Question**

Interleave independent status and data channels. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.mergeWith(cold('---q|',{q:9})));
```

**Answer**

Both sources subscribe at the beginning and output remains open until both complete.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 3 → 9, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.mergeWith(cold('---q|',{q:9})));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 3 → 9, 5 → 2, 9 → 3, 11 → 4, 12 → "done"`.
- `-----b---a|` gives `3 → 9, 5 → 2, 9 → 1, 10 → "done"`.
- `---|` gives `3 → 9, 4 → "done"`.

**Official documentation**

- [RxJS mergeWith](https://rxjs.dev/api/operators/mergeWith)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, mergeWith, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for mergeWith?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-062 --- Repeat an entire completed polling sequence once

**question_id:** `lab-rxtrace-062`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Repeat an entire completed polling sequence once. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.repeat(2));
```

**Answer**

The count includes the initial subscription and each repeat restarts the cold schedule.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 13 → 1, 15 → 1, 17 → 2, 21 → 3, 23 → 4, 24 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.repeat(2));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `1`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → 1, 3 → 1, 5 → 2, 9 → 3, 11 → 4, 13 → 1, 15 → 1, 17 → 2, 21 → 3, 23 → 4, 24 → "done"`.
- `-----b---a|` gives `5 → 2, 9 → 1, 15 → 2, 19 → 1, 20 → "done"`.
- `---|` gives `6 → "done"`.

**Official documentation**

- [RxJS repeat](https://rxjs.dev/api/operators/repeat)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, repeat, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for repeat?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-063 --- Turn completion into a normal notification record

**question_id:** `lab-rxtrace-063`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Turn completion into a normal notification record. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.materialize(), R.map(n=>n.kind));
```

**Answer**

Materialization converts next and terminal signals into values so the final completion can be observed as data.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `1 → "N", 3 → "N", 5 → "N", 9 → "N", 11 → "N", 12 → "C", 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.materialize(), R.map(n=>n.kind));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 1, the source has reached values `1`. The first recorded notification is `"N"`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `1 → "N", 3 → "N", 5 → "N", 9 → "N", 11 → "N", 12 → "C", 12 → "done"`.
- `-----b---a|` gives `5 → "N", 9 → "N", 10 → "C", 10 → "done"`.
- `---|` gives `3 → "C", 3 → "done"`.

**Official documentation**

- [RxJS materialize](https://rxjs.dev/api/operators/materialize)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, materialize, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for materialize?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-064 --- Restart a buffer whenever its closing timer fires

**question_id:** `lab-rxtrace-064`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Restart a buffer whenever its closing timer fires. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.bufferWhen(()=>R.timer(4)));
```

**Answer**

The closing selector creates a fresh one-shot timer for each buffer and completion releases the current group.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `4 → [1,1], 8 → [2], 12 → [3,4], 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.bufferWhen(()=>R.timer(4)));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 4, the source has reached values `1, 1`. The first recorded notification is `[1,1]`. The source would complete at frame 12 if the subscription ran to the end.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `4 → [1,1], 8 → [2], 12 → [3,4], 12 → "done"`.
- `-----b---a|` gives `4 → [], 8 → [2], 10 → [1], 10 → "done"`.
- `---|` gives `3 → [], 3 → "done"`.

**Official documentation**

- [RxJS bufferWhen](https://rxjs.dev/api/operators/bufferWhen)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, bufferWhen, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for bufferWhen?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-065 --- Verify exact stream contents against a reference sequence

**question_id:** `lab-rxtrace-065`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Reactive programming`

**Question**

Verify exact stream contents against a reference sequence. In an RxJS 7 TestScheduler.run callback, predict the result notifications and their frames. Use the namespace R for rxjs and cold from the test helpers. Each dash or value advances one frame.

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.sequenceEqual(R.of(1,1,2,3,4)));
```

**Answer**

Equality requires the same number of values in the same order even if the two streams emit at different times.

**Result.** For the source `-a-a-b---c-d|`, the recorded notifications (frame → value) are `12 → true, 12 → "done"`.

**Real-world example**

```typescript
const source = cold('-a-a-b---c-d|', {a:1, b:2, c:3, d:4});
const result = source.pipe(R.sequenceEqual(R.of(1,1,2,3,4)));
const trace: unknown[] = [];
result.subscribe({
  next: v => trace.push([scheduler.frame, v === undefined ? "undefined" : v]),
  error: e => trace.push([scheduler.frame, "error " + e.name]),
  complete: () => trace.push([scheduler.frame, "done"])
});
```

**Timeline.** At frame 12, the source has reached values `1, 1, 2, 3, 4`. The first recorded notification is `true`. Frame 12 is the completion marker, one frame after the last value.

Here scheduler is the TestScheduler instance. Each trace lists frame → notification. The last case completes without a source value.

- `-a-a-b---c-d|` gives `12 → true, 12 → "done"`.
- `-----b---a|` gives `5 → false, 5 → "done"`.
- `---|` gives `3 → false, 3 → "done"`.

**Official documentation**

- [RxJS sequenceEqual](https://rxjs.dev/api/operators/sequenceEqual)
- [RxJS marble testing](https://rxjs.dev/guide/testing/marble-testing)

**Keywords:** `RxJS, sequenceEqual, TestScheduler`

**Follow-ups:**

- How would you assert the subscription end frame for sequenceEqual?
- What changes when the source errors instead of completing at frame three?

## lab-rxtrace-incident-01 --- A search stops listening after one HTTP failure

**question_id:** `lab-rxtrace-incident-01`\
**topic_id:** `lab-rxtrace`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A search stops listening after one HTTP failure. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
terms.pipe(switchMap(load),catchError(()=>of([])))
```

**Answer**

**What happens.** `catchError` placed on the *outer* stream replaces the whole term stream with `of([])` when any request fails. That observable emits once and completes, so the search stream is finished: later keystrokes are ignored until the component is recreated. One failed request permanently breaks search.

**Fix.** Catch errors *inside* the inner observable: `switchMap(q => load(q).pipe(catchError(() => of([]))))`. A failure then only replaces that one request's result, and the outer stream keeps listening for new terms. Show an error state rather than silently returning an empty list, which looks like "no results".

**Watch for.** The same applies to `mergeMap` and `concatMap`. `retry` on the inner observable (with a count and delay) handles transient failures. Keep `debounceTime` and `distinctUntilChanged` before `switchMap`. The check: in a marble test, make the first request error, emit another term, and assert the second result is delivered.

**Real-world example** — corrected fragment

```typescript
terms.pipe(switchMap(q=>load(q).pipe(catchError(()=>of([])))))
```

**Regression check** — Emit a failing term followed by a successful one. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [RxJS — catchError](https://rxjs.dev/api/operators/catchError)
- [RxJS — switchMap](https://rxjs.dev/api/operators/switchMap)

**Keywords:** `RxJS notification timelines, scenario, http, failure`

**Follow-ups:**

- What changes if the recovery observable itself fails?
- How would you isolate this behavior from unrelated browser or network timing?
