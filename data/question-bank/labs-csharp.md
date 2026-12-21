# TOPIC --- LINQ exercises
**topic_id:** `lab-sequence`
**priority:** `Strong`

## lab-sequence-001 --- Extract the last three positive deposits in arrival order

**question_id:** `lab-sequence-001`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Extract the last three positive deposits in arrival order. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Where(n => n>0).TakeLast(3);
```

**Answer**

The first result is `[2,7,4]`. Apply the sign filter before the tail limit so rejected deposits never consume one of the three places.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Where(n => n>0).TakeLast(3);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** Filtering gives `[4,2,2,7,4]`. Taking its last three keeps the second 2. Taking the tail first would leave only 7 and 4 after filtering.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[2,7,4]` |
| `[0,0,3,5]` | `[3,5]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, TakeLast, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-002 --- Break a sensor log into adjacent pairs including a partial tail

**question_id:** `lab-sequence-002`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Break a sensor log into adjacent pairs including a partial tail. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Chunk(2);
```

**Answer**

The first result is `[[4,2],[2,-1],[7,4]]`. Chunks never overlap and the final array can be shorter than the requested size.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Chunk(2);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `[[4,2],[2,-1],[7,4]]`. Changing only `x` to `[0,0,3,5]` gives `[[0,0],[3,5]]`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[[4,2],[2,-1],[7,4]]` |
| `[0,0,3,5]` | `[[0,0],[3,5]]` |
| `[]` | `[]` |
| `[-5]` | `[[-5]]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Chunk, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-003 --- Find the positions of negative corrections

**question_id:** `lab-sequence-003`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the positions of negative corrections. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Select((v,i) => (v,i)).Where(p => p.v<0).Select(p => p.i);
```

**Answer**

The first result is `[3]`. Capture zero-based positions before filtering because a second enumeration of the filtered values would renumber them.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Select((v,i) => (v,i)).Where(p => p.v<0).Select(p => p.i);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `[3]`. Changing only `x` to `[0,0,3,5]` gives `[]`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[3]` |
| `[0,0,3,5]` | `[]` |
| `[]` | `[]` |
| `[-5]` | `[0]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Select, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-004 --- Collapse consecutive duplicate readings but preserve later recurrences

**question_id:** `lab-sequence-004`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Collapse consecutive duplicate readings but preserve later recurrences. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Where((v,i) => i==0 ? true : v!=x[i-1]);
```

**Answer**

The first result is `[4,2,-1,7,4]`. Only the preceding value matters and a global set would erase a later return to a previous level.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Where((v,i) => i==0 ? true : v!=x[i-1]);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The second 2 has an equal predecessor and drops out. The final 4 follows 7, so it survives even though the first item was also 4.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[4,2,-1,7,4]` |
| `[0,0,3,5]` | `[0,3,5]` |
| `[]` | `[]` |
| `[-5]` | `[-5]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Where, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-005 --- Find readings exceeding the preceding observation

**question_id:** `lab-sequence-005`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find readings exceeding the preceding observation. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Zip(x.Skip(1)).Where(p => p.Second>p.First).Select(p => p.Second);
```

**Answer**

The first result is `[7]`. Offsetting the right sequence by one creates consecutive comparisons and the shorter side bounds the result.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Zip(x.Skip(1)).Where(p => p.Second>p.First).Select(p => p.Second);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4, 4, 2, 2, -1]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[7]` |
| `[0,0,3,5]` | `[3,5]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Zip, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-006 --- Return signed changes including the jump from a zero baseline

**question_id:** `lab-sequence-006`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Return signed changes including the jump from a zero baseline. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Zip(x.Prepend(0),(v,prev) => (long)v-prev);
```

**Answer**

The first result is `[4,-2,0,-3,8,-3]`. Prepending supplies one predecessor per reading and widening before subtraction avoids signed integer wraparound.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Zip(x.Prepend(0),(v,prev) => (long)v-prev);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `[4,-2,0,-3,8,-3]`. Changing only `x` to `[0,0,3,5]` gives `[0,0,3,2]`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[4,-2,0,-3,8,-3]` |
| `[0,0,3,5]` | `[0,0,3,2]` |
| `[]` | `[]` |
| `[-5]` | `[-5]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Zip, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-007 --- Keep the initial run before the first reversal into negative territory

**question_id:** `lab-sequence-007`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Keep the initial run before the first reversal into negative territory. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.TakeWhile(n => n>=0);
```

**Answer**

The first result is `[4,2,2]`. The first negative reading ends the prefix even when later readings recover.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.TakeWhile(n => n>=0);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4, -1, 7]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[4,2,2]` |
| `[0,0,3,5]` | `[0,0,3,5]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, TakeWhile, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-008 --- Discard the warmup through the first positive signal

**question_id:** `lab-sequence-008`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Discard the warmup through the first positive signal. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.SkipWhile(n => n<=0).Skip(1);
```

**Answer**

The first result is `[2,2,-1,7,4]`. The boundary element survives SkipWhile so a second skip consumes the first valid reading.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.SkipWhile(n => n<=0).Skip(1);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[2,2,-1,7,4]` |
| `[0,0,3,5]` | `[5]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, SkipWhile, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-009 --- Exclude two unconfirmed entries at the end of a journal

**question_id:** `lab-sequence-009`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Exclude two unconfirmed entries at the end of a journal. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.SkipLast(2);
```

**Answer**

The first result is `[4,2,2,-1]`. The final two records are withheld regardless of their values and a shorter journal produces no committed entries.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.SkipLast(2);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4, 7]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[4,2,2,-1]` |
| `[0,0,3,5]` | `[0,0]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, SkipLast, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-010 --- Keep every second sample starting with the second

**question_id:** `lab-sequence-010`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Keep every second sample starting with the second. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Where((v,i) => i%2==1);
```

**Answer**

The first result is `[2,-1,4]`. An odd zero-based index corresponds to an even one-based sample number.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Where((v,i) => i%2==1);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4, 2, 7]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[2,-1,4]` |
| `[0,0,3,5]` | `[0,5]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Where, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-011 --- Report the three smallest distinct observed levels

**question_id:** `lab-sequence-011`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Report the three smallest distinct observed levels. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Distinct().Order().Take(3);
```

**Answer**

The first result is `[-1,2,4]`. Remove repeated levels before filling the quota so a tie does not displace a larger qualifying level.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Distinct().Order().Take(3);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4, 2, 7]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[-1,2,4]` |
| `[0,0,3,5]` | `[0,3,5]` |
| `[]` | `[]` |
| `[-5]` | `[-5]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Distinct, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-012 --- Select the runner-up magnitude while retaining the original sign

**question_id:** `lab-sequence-012`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Select the runner-up magnitude while retaining the original sign. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.OrderByDescending(n => Math.Abs((long)n)).Skip(1).Cast<int?>().FirstOrDefault();
```

**Answer**

The first result is `4`. Stable ordering resolves equal magnitudes by input position and a nullable result separates missing data from zero.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.OrderByDescending(n => Math.Abs((long)n)).Skip(1).Cast<int?>().FirstOrDefault();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `4`. Changing only `x` to `[0,0,3,5]` gives `3`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `4` |
| `[0,0,3,5]` | `3` |
| `[]` | `null` |
| `[-5]` | `null` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, OrderByDescending, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-013 --- Count excess copies beyond the first occurrence of each code

**question_id:** `lab-sequence-013`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count excess copies beyond the first occurrence of each code. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Length-x.Distinct().Count();
```

**Answer**

The first result is `2`. Every distinct code accounts for one allowed occurrence and all remaining rows are excess.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Length-x.Distinct().Count();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `2`. Changing only `x` to `[0,0,3,5]` gives `1`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `2` |
| `[0,0,3,5]` | `1` |
| `[]` | `0` |
| `[-5]` | `0` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Distinct, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-014 --- List repeated codes once in ascending order

**question_id:** `lab-sequence-014`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

List repeated codes once in ascending order. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.CountBy(v => v).Where(p => p.Value>1).Select(p => p.Key).Order();
```

**Answer**

The first result is `[2,4]`. CountBy builds one frequency per value and the final sort fixes the reporting order independently of insertion order.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.CountBy(v => v).Where(p => p.Value>1).Select(p => p.Key).Order();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4, 2, -1, 7]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[2,4]` |
| `[0,0,3,5]` | `[0]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, CountBy, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-015 --- Show a running account balance after each adjustment

**question_id:** `lab-sequence-015`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Show a running account balance after each adjustment. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Select((_,i) => x.Take(i+1).Sum(v => (long)v));
```

**Answer**

The first result is `[4,6,8,7,14,18]`. Each output sums the inclusive prefix and recomputes old work, so replace this quadratic baseline with a running accumulator for large feeds.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Select((_,i) => x.Take(i+1).Sum(v => (long)v));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `[4,6,8,7,14,18]`. Changing only `x` to `[0,0,3,5]` gives `[0,0,3,8]`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[4,6,8,7,14,18]` |
| `[0,0,3,5]` | `[0,0,3,8]` |
| `[]` | `[]` |
| `[-5]` | `[-5]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Take, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-016 --- Compute the product of all nonzero signed factors

**question_id:** `lab-sequence-016`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute the product of all nonzero signed factors. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Where(n => n!=0).Aggregate(1L,(p,n) => checked(p*n));
```

**Answer**

The first result is `-448`. The multiplicative identity defines the empty case and checked arithmetic exposes products beyond the long range.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Where(n => n!=0).Aggregate(1L,(p,n) => checked(p*n));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `-448`. Changing only `x` to `[0,0,3,5]` gives `15`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `-448` |
| `[0,0,3,5]` | `15` |
| `[]` | `1` |
| `[-5]` | `-5` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Aggregate, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-017 --- Convert a stream of flags into a left-to-right binary mask

**question_id:** `lab-sequence-017`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Convert a stream of flags into a left-to-right binary mask. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Aggregate(0L,(m,n) => checked(m*2+(n>0?1:0)));
```

**Answer**

The first result is `59`. Each step shifts prior decisions one place and puts the newest positive test in the low bit.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Aggregate(0L,(m,n) => checked(m*2+(n>0?1:0)));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `59`. Changing only `x` to `[0,0,3,5]` gives `3`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `59` |
| `[0,0,3,5]` | `3` |
| `[]` | `0` |
| `[-5]` | `0` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Aggregate, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-018 --- Split payments into refunds, free items and charges with totals

**question_id:** `lab-sequence-018`\
**topic_id:** `lab-sequence`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Split payments into refunds, free items and charges with totals. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.GroupBy(Math.Sign).OrderBy(g => g.Key).Select(g => new { sign=g.Key,total=g.Sum(n => (long)n) });
```

**Answer**

The first result is `[{"sign":-1,"total":-1},{"sign":1,"total":19}]`. Grouping by sign makes three possible buckets and returns only the buckets encountered.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.GroupBy(Math.Sign).OrderBy(g => g.Key).Select(g => new { sign=g.Key,total=g.Sum(n => (long)n) });
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `[{"sign":-1,"total":-1},{"sign":1,"total":19}]`. Changing only `x` to `[0,0,3,5]` gives `[{"sign":0,"total":0},{"sign":1,"total":8}]`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[{"sign":-1,"total":-1},{"sign":1,"total":19}]` |
| `[0,0,3,5]` | `[{"sign":0,"total":0},{"sign":1,"total":8}]` |
| `[]` | `[]` |
| `[-5]` | `[{"sign":-1,"total":-5}]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, GroupBy, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-019 --- Allocate each reading to a nonnegative bucket modulo three

**question_id:** `lab-sequence-019`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Allocate each reading to a nonnegative bucket modulo three. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.GroupBy(n => (n%3+3)%3).OrderBy(g => g.Key).Select(g => g.ToArray());
```

**Answer**

The first result is `[[4,7,4],[2,2,-1]]`. C# remainder follows the dividend sign so adding the modulus before a second remainder normalizes negative keys.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.GroupBy(n => (n%3+3)%3).OrderBy(g => g.Key).Select(g => g.ToArray());
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `[[4,7,4],[2,2,-1]]`. Changing only `x` to `[0,0,3,5]` gives `[[0,0,3],[5]]`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[[4,7,4],[2,2,-1]]` |
| `[0,0,3,5]` | `[[0,0,3],[5]]` |
| `[]` | `[]` |
| `[-5]` | `[[-5]]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, GroupBy, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-020 --- Report only levels occurring exactly twice

**question_id:** `lab-sequence-020`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Report only levels occurring exactly twice. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.GroupBy(v => v).Where(g => g.Count()==2).Select(g => g.Key);
```

**Answer**

The first result is `[4,2]`. The equality test excludes both singletons and values repeated more than twice.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.GroupBy(v => v).Where(g => g.Count()==2).Select(g => g.Key);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4, 2, -1, 7]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[4,2]` |
| `[0,0,3,5]` | `[0]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, GroupBy, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-021 --- Replace missing daily data with a single sentinel observation

**question_id:** `lab-sequence-021`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Replace missing daily data with a single sentinel observation. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.DefaultIfEmpty(-99);
```

**Answer**

The first result is `[4,2,2,-1,7,4]`. The fallback contributes one element only when the entire source is empty, leaving legitimate zeros untouched.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.DefaultIfEmpty(-99);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The first output preserves every value in order. The second case tests whether that holds for other inputs.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[4,2,2,-1,7,4]` |
| `[0,0,3,5]` | `[0,0,3,5]` |
| `[]` | `[-99]` |
| `[-5]` | `[-5]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, DefaultIfEmpty, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-022 --- Read the third most recent observation without throwing

**question_id:** `lab-sequence-022`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Read the third most recent observation without throwing. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Cast<int?>().ElementAtOrDefault(^3);
```

**Answer**

The first result is `-1`. A from-end index counts back from the end and nullable conversion distinguishes an absent position from a recorded zero.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Cast<int?>().ElementAtOrDefault(^3);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `-1`. Changing only `x` to `[0,0,3,5]` gives `0`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `-1` |
| `[0,0,3,5]` | `0` |
| `[]` | `null` |
| `[-5]` | `null` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Cast, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-023 --- Find all maximal positive values with their input positions

**question_id:** `lab-sequence-023`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find all maximal positive values with their input positions. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Index().Where(p => p.Item>0 && p.Item==x.Max()).Select(p => p.Index);
```

**Answer**

The first result is `[4]`. The predicate is never evaluated on empty input, but Max rescans the array for each positive candidate so cache it in production.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Index().Where(p => p.Item>0 && p.Item==x.Max()).Select(p => p.Index);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4, 2, 2, -1, 7]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[4]` |
| `[0,0,3,5]` | `[3]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Index, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-024 --- Generate all unordered pairs of positions with equal values

**question_id:** `lab-sequence-024`\
**topic_id:** `lab-sequence`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Generate all unordered pairs of positions with equal values. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.SelectMany((v,i) => Enumerable.Range(i+1,x.Length-i-1).Where(j => x[j]==v).Select(j => new[]{i,j}));
```

**Answer**

The first result is `[[0,5],[1,2]]`. Starting each inner search after the outer position prevents self matches and reversed duplicates.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.SelectMany((v,i) => Enumerable.Range(i+1,x.Length-i-1).Where(j => x[j]==v).Select(j => new[]{i,j}));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `[[0,5],[1,2]]`. Changing only `x` to `[0,0,3,5]` gives `[[0,1]]`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[[0,5],[1,2]]` |
| `[0,0,3,5]` | `[[0,1]]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, SelectMany, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-025 --- Produce overlapping three-point medians

**question_id:** `lab-sequence-025`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Produce overlapping three-point medians. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = Enumerable.Range(0,Math.Max(0,x.Length-2)).Select(i => x.Skip(i).Take(3).Order().ElementAt(1));
```

**Answer**

The first result is `[2,2,2,4]`. There are length minus two complete windows and the middle sorted value resists a single extreme reading.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = Enumerable.Range(0,Math.Max(0,x.Length-2)).Select(i => x.Skip(i).Take(3).Order().ElementAt(1));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `[2,2,2,4]`. Changing only `x` to `[0,0,3,5]` gives `[0,3]`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[2,2,2,4]` |
| `[0,0,3,5]` | `[0,3]` |
| `[]` | `[]` |
| `[-5]` | `[]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Range, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-026 --- Find distinct active codes outside an allowed set

**question_id:** `lab-sequence-026`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find distinct active codes outside an allowed set. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Except(new[]{0,2,4}).Order();
```

**Answer**

The first result is `[-1,7]`. Set difference removes allowed values and also collapses repeated violations.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Except(new[]{0,2,4}).Order();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `[4, 4, 2, 2]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[-1,7]` |
| `[0,0,3,5]` | `[3,5]` |
| `[]` | `[]` |
| `[-5]` | `[-5]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Except, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-027 --- Check whether every mandatory checkpoint occurred

**question_id:** `lab-sequence-027`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Check whether every mandatory checkpoint occurred. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = new[]{2,4}.All(x.Contains);
```

**Answer**

The first result is `true`. The quantifier belongs on the required set because extra recorded checkpoints are allowed.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = new[]{2,4}.All(x.Contains);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `true`. Changing only `x` to `[0,0,3,5]` gives `false`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `true` |
| `[0,0,3,5]` | `false` |
| `[]` | `false` |
| `[-5]` | `false` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, All, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-028 --- Interleave a separator between adjacent samples without a trailing marker

**question_id:** `lab-sequence-028`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Interleave a separator between adjacent samples without a trailing marker. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.SelectMany((n,i) => i==0 ? new[]{n} : new[]{-99,n});
```

**Answer**

The first result is `[4,-99,2,-99,2,-99,-1,-99,7,-99,4]`. Only noninitial samples receive a leading separator, avoiding any special trimming step for an empty stream.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.SelectMany((n,i) => i==0 ? new[]{n} : new[]{-99,n});
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `[4,-99,2,-99,2,-99,-1,-99,7,-99,4]`. Changing only `x` to `[0,0,3,5]` gives `[0,-99,0,-99,3,-99,5]`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[4,-99,2,-99,2,-99,-1,-99,7,-99,4]` |
| `[0,0,3,5]` | `[0,-99,0,-99,3,-99,5]` |
| `[]` | `[]` |
| `[-5]` | `[-5]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, SelectMany, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-029 --- Reverse the order of two-item batches while preserving order within batches

**question_id:** `lab-sequence-029`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Reverse the order of two-item batches while preserving order within batches. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Chunk(2).Reverse().SelectMany(g => g);
```

**Answer**

The first result is `[7,4,2,-1,4,2]`. Reverse operates on the outer batch sequence before flattening and leaves each inner array unchanged.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Chunk(2).Reverse().SelectMany(g => g);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** Every value survives with the same frequency. Only the order changes.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `[7,4,2,-1,4,2]` |
| `[0,0,3,5]` | `[3,5,0,0]` |
| `[]` | `[]` |
| `[-5]` | `[-5]` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Chunk, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-sequence-030 --- Detect whether a shipment history is nondecreasing

**question_id:** `lab-sequence-030`\
**topic_id:** `lab-sequence`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Detect whether a shipment history is nondecreasing. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Zip(x.Skip(1)).All(p => p.First<=p.Second);
```

**Answer**

The first result is `false`. Every adjacent pair must satisfy the order and zero or one reading supplies no violating pair.

**Real-world example**

```csharp
var x = new int[] { 4, 2, 2, -1, 7, 4 };
var result = x.Zip(x.Skip(1)).All(p => p.First<=p.Second);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = [4,2,2,-1,7,4]`, the result is `false`. Changing only `x` to `[0,0,3,5]` gives `true`.

| Input `x` | Observed result |
|---|---|
| `[4,2,2,-1,7,4]` | `false` |
| `[0,0,3,5]` | `true` |
| `[]` | `true` |
| `[-5]` | `true` |

**Boundary check** — Run the query over a single-use iterator and count source reads. Materializing once can be useful if multiple consumers need the same snapshot.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Zip, C#`

**Follow-ups:**

- Which step determines the result for `[0,0,3,5]`?
- How would you test this operation on a much larger input without relying on display formatting?


## lab-sequence-incident-01 --- A page changes after counting

**question_id:** `lab-sequence-incident-01`\
**topic_id:** `lab-sequence`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A page changes after counting. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
items.Count(); return items.Take(5);
```

**Answer**

**What happens.** `items` is a deferred sequence (a LINQ query, an `IQueryable`, or an iterator). `Count()` enumerates it once and `Take(5)` enumerates it again later. If the source changes in between (new rows, a live collection, a random or time-based generator), the count and the page come from different data, so the "page 1 of N" header doesn't match the rows. With a database, it is also two queries.

**Fix.** Materialise one snapshot and use it for both: `var snapshot = items.ToArray();` then `snapshot.Length` and `snapshot.Take(5)`. For large database results, don't load everything just to count: run the count and the page in one transaction with a consistent isolation level, or use keyset pagination and drop the exact total.

**Watch for.** Analyzers flag multiple enumeration (CA1851). `TryGetNonEnumeratedCount` avoids enumeration when the source is already a collection. The regression test: an iterator that yields different values per enumeration, and an assertion that the count and the returned page come from the same enumeration.

**Real-world example** — corrected fragment

```csharp
var snapshot = items.ToArray(); return snapshot.Take(5);
```

**Regression check** — Use a source that throws on second enumeration.

**Worked check.** A single-use source throws on a second enumeration. Both the count and the first five items must come from one snapshot.

**Official documentation**

- [Deferred execution and lazy evaluation (LINQ)](https://learn.microsoft.com/en-us/dotnet/standard/linq/deferred-execution-lazy-evaluation)
- [CA1851: possible multiple enumerations](https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca1851)

**Keywords:** `LINQ exercises, scenario, after, counting`

**Follow-ups:**

- What changes if the source is an unbounded stream?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- LINQ exercises
**topic_id:** `lab-labels`
**priority:** `Strong`

## lab-labels-001 --- Preserve the first spelling of each case-insensitive label explicitly

**question_id:** `lab-labels-001`\
**topic_id:** `lab-labels`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Preserve the first spelling of each case-insensitive label explicitly. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.GroupBy(s => s,StringComparer.OrdinalIgnoreCase).Select(g => g.First());
```

**Answer**

The first result is `["A1","B-3",""]`. The grouping comparer merges case variants while First retrieves the spelling from the earliest input record.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.GroupBy(s => s,StringComparer.OrdinalIgnoreCase).Select(g => g.First());
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `["A1", "a1"]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `["A1","B-3",""]` |
| `["north","NORTH","east"]` | `["north","east"]` |
| `[]` | `[]` |
| `[" "]` | `[" "]` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, GroupBy, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-labels-002 --- Order labels by width with ordinal tie breaking

**question_id:** `lab-labels-002`\
**topic_id:** `lab-labels`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Order labels by width with ordinal tie breaking. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.OrderBy(s => s.Length).ThenBy(s => s,StringComparer.Ordinal);
```

**Answer**

The first result is `["","A1","A1","a1","B-3"]`. ThenBy preserves the primary width ordering whereas a second OrderBy would replace it.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.OrderBy(s => s.Length).ThenBy(s => s,StringComparer.Ordinal);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** Every value survives with the same frequency. Only the order changes.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `["","A1","A1","a1","B-3"]` |
| `["north","NORTH","east"]` | `["east","NORTH","north"]` |
| `[]` | `[]` |
| `[" "]` | `[" "]` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, OrderBy, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-labels-003 --- Find the longest nonblank tag with a stable tie rule

**question_id:** `lab-labels-003`\
**topic_id:** `lab-labels`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the longest nonblank tag with a stable tie rule. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.Where(s => !string.IsNullOrWhiteSpace(s)).MaxBy(s => s.Length);
```

**Answer**

The first result is `"B-3"`. MaxBy selects the first maximal string and returns null when no reference-type element qualifies.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.Where(s => !string.IsNullOrWhiteSpace(s)).MaxBy(s => s.Length);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = ["A1","a1","B-3","","A1"]`, the result is `"B-3"`. Changing only `x` to `["north","NORTH","east"]` gives `"north"`.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `"B-3"` |
| `["north","NORTH","east"]` | `"north"` |
| `[]` | `null` |
| `[" "]` | `null` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, IsNullOrWhiteSpace, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-labels-004 --- Build a reverse index from each character to its source rows

**question_id:** `lab-labels-004`\
**topic_id:** `lab-labels`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Build a reverse index from each character to its source rows. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.SelectMany((s,i) => s.Distinct().Select(c => (c,i))).GroupBy(p => p.c).ToDictionary(g => g.Key,g => g.Select(p => p.i).ToArray());
```

**Answer**

The first result is `{"A":[0,4],"1":[0,1,4],"a":[1],"B":[2],"-":[2],"3":[2]}`. Deduplicating characters inside each label prevents a repeated letter from adding the same row twice.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.SelectMany((s,i) => s.Distinct().Select(c => (c,i))).GroupBy(p => p.c).ToDictionary(g => g.Key,g => g.Select(p => p.i).ToArray());
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = ["A1","a1","B-3","","A1"]`, the result is `{"A":[0,4],"1":[0,1,4],"a":[1],"B":[2],"-":[2],"3":[2]}`. Changing only `x` to `["north","NORTH","east"]` gives `{"n":[0],"o":[0],"r":[0],"t":[0,2],"h":[0],"N":[1],"O":[1],"R":[1],"T":[1],"H":[1],"e":[2],"a":[2],"s":[2]}`.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `{"A":[0,4],"1":[0,1,4],"a":[1],"B":[2],"-":[2],"3":[2]}` |
| `["north","NORTH","east"]` | `{"n":[0],"o":[0],"r":[0],"t":[0,2],"h":[0],"N":[1],"O":[1],"R":[1],"T":[1],"H":[1],"e":[2],"a":[2],"s":[2]}` |
| `[]` | `{}` |
| `[" "]` | `{" ":[0]}` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, SelectMany, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-labels-005 --- Retrieve the second appearance of a label ignoring case

**question_id:** `lab-labels-005`\
**topic_id:** `lab-labels`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Retrieve the second appearance of a label ignoring case. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.Index().GroupBy(p => p.Item,StringComparer.OrdinalIgnoreCase).Where(g => g.Count()>1).Select(g => g.ElementAt(1).Index);
```

**Answer**

The first result is `[1]`. Grouping preserves source order and the indexed record carries the original position through the grouping.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.Index().GroupBy(p => p.Item,StringComparer.OrdinalIgnoreCase).Where(g => g.Count()>1).Select(g => g.ElementAt(1).Index);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = ["A1","a1","B-3","","A1"]`, the result is `[1]`. Changing only `x` to `[" "]` gives `[]`.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `[1]` |
| `["north","NORTH","east"]` | `[1]` |
| `[]` | `[]` |
| `[" "]` | `[]` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Index, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-labels-006 --- Count all UTF-16 units across nonempty names without concatenation

**question_id:** `lab-labels-006`\
**topic_id:** `lab-labels`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count all UTF-16 units across nonempty names without concatenation. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.Sum(s => (long)s.Length);
```

**Answer**

The first result is `9`. Summing lengths avoids allocating a combined string and counts code units rather than displayed glyphs.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.Sum(s => (long)s.Length);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = ["A1","a1","B-3","","A1"]`, the result is `9`. Changing only `x` to `["north","NORTH","east"]` gives `14`.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `9` |
| `["north","NORTH","east"]` | `14` |
| `[]` | `0` |
| `[" "]` | `1` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Sum, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-labels-007 --- Retain tags ending in a digit and return their numeric suffix characters

**question_id:** `lab-labels-007`\
**topic_id:** `lab-labels`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Retain tags ending in a digit and return their numeric suffix characters. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.Where(s => s.Length>0 && char.IsAsciiDigit(s[^1])).Select(s => s[^1]);
```

**Answer**

The first result is `["1","1","3","1"]`. The length guard protects the from-end access and the ASCII check limits the accepted suffix alphabet.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.Where(s => s.Length>0 && char.IsAsciiDigit(s[^1])).Select(s => s[^1]);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = ["A1","a1","B-3","","A1"]`, the result is `["1","1","3","1"]`. Changing only `x` to `["north","NORTH","east"]` gives `[]`.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `["1","1","3","1"]` |
| `["north","NORTH","east"]` | `[]` |
| `[]` | `[]` |
| `[" "]` | `[]` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, IsAsciiDigit, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-labels-008 --- Build a label lookup that tolerates duplicate keys and missing groups

**question_id:** `lab-labels-008`\
**topic_id:** `lab-labels`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Build a label lookup that tolerates duplicate keys and missing groups. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.ToLookup(s => s.Length)[2].ToArray();
```

**Answer**

The first result is `["A1","a1","A1"]`. An absent lookup key yields an empty sequence and multiple matching labels stay in the same group.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.ToLookup(s => s.Length)[2].ToArray();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The omitted occurrences are `["B-3", ""]`. Count duplicates separately when checking the result.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `["A1","a1","A1"]` |
| `["north","NORTH","east"]` | `[]` |
| `[]` | `[]` |
| `[" "]` | `[]` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, ToLookup, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-labels-009 --- Remove blank labels and emit one delimited search field

**question_id:** `lab-labels-009`\
**topic_id:** `lab-labels`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Remove blank labels and emit one delimited search field. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = string.Join(" / ",x.Where(s => !string.IsNullOrWhiteSpace(s)));
```

**Answer**

The first result is `"A1 / a1 / B-3 / A1"`. Dropping blank entries before joining prevents a dangling delimiter and handles an empty list naturally.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = string.Join(" / ",x.Where(s => !string.IsNullOrWhiteSpace(s)));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = ["A1","a1","B-3","","A1"]`, the result is `"A1 / a1 / B-3 / A1"`. Changing only `x` to `["north","NORTH","east"]` gives `"north / NORTH / east"`.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `"A1 / a1 / B-3 / A1"` |
| `["north","NORTH","east"]` | `"north / NORTH / east"` |
| `[]` | `""` |
| `[" "]` | `""` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, Join, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-labels-010 --- Match catalog codes to display names while retaining unknown codes

**question_id:** `lab-labels-010`\
**topic_id:** `lab-labels`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Match catalog codes to display names while retaining unknown codes. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.GroupJoin(new[]{"A1","B2"},s => s,k => k,(s,g) => new { code=s,known=g.Any() },StringComparer.OrdinalIgnoreCase);
```

**Answer**

The first result is `[{"code":"A1","known":true},{"code":"a1","known":true},{"code":"B-3","known":false},{"code":"","known":false},{"code":"A1","known":true}]`. GroupJoin calls the selector for every input record even when the catalog supplies no match.

**Real-world example**

```csharp
var x = new string[] { "A1", "a1", "B-3", "", "A1" };
var result = x.GroupJoin(new[]{"A1","B2"},s => s,k => k,(s,g) => new { code=s,known=g.Any() },StringComparer.OrdinalIgnoreCase);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = ["A1","a1","B-3","","A1"]`, the result is `[{"code":"A1","known":true},{"code":"a1","known":true},{"code":"B-3","known":false},{"code":"","known":false},{"code":"A1","known":true}]`. Changing only `x` to `["north","NORTH","east"]` gives `[{"code":"north","known":false},{"code":"NORTH","known":false},{"code":"east","known":false}]`.

| Input `x` | Observed result |
|---|---|
| `["A1","a1","B-3","","A1"]` | `[{"code":"A1","known":true},{"code":"a1","known":true},{"code":"B-3","known":false},{"code":"","known":false},{"code":"A1","known":true}]` |
| `["north","NORTH","east"]` | `[{"code":"north","known":false},{"code":"NORTH","known":false},{"code":"east","known":false}]` |
| `[]` | `[]` |
| `[" "]` | `[{"code":" ","known":false}]` |

**Boundary check** — Test labels that differ only by case. An implicit comparer can turn a business rule about equivalence into a machine-dependent decision.

**Official documentation**

- [LINQ on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable)

**Keywords:** `LINQ, GroupJoin, C#`

**Follow-ups:**

- Which step determines the result for `["north","NORTH","east"]`?
- How would you test this operation on a much larger input without relying on display formatting?


## lab-labels-incident-01 --- A label list shows duplicate regions

**question_id:** `lab-labels-incident-01`\
**topic_id:** `lab-labels`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A label list shows duplicate regions. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
labels.Distinct()
```

**Answer**

**What happens.** `Distinct()` uses the default equality comparer, which for strings is ordinal and case-sensitive. `"US"` and `"us"` are different strings, so both appear in the label list, even though the business treats region codes as case-insensitive.

**Fix.** Pass the comparer that matches the contract: `labels.Distinct(StringComparer.OrdinalIgnoreCase)`. Ordinal is right for codes and identifiers, and it avoids culture-specific casing rules. Which spelling survives is the first one encountered, so normalise for display (`ToUpperInvariant()`) if a canonical form is needed.

**Watch for.** Use the same comparer for every collection that holds these keys: `HashSet`, `Dictionary`, `GroupBy` and joins. Otherwise data deduplicated here splits again elsewhere. Better still, normalise codes when they enter the system. The regression test: `["US", "us", "GB"]` yields two distinct labels.

**Real-world example** — corrected fragment

```text
labels.Distinct(StringComparer.OrdinalIgnoreCase)
```

**Regression check** — Mix US, us and UK. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Enumerable.Distinct](https://learn.microsoft.com/en-us/dotnet/api/system.linq.enumerable.distinct)
- [Best practices for comparing strings](https://learn.microsoft.com/en-us/dotnet/standard/base-types/best-practices-strings)

**Keywords:** `LINQ exercises, scenario, duplicate, regions`

**Follow-ups:**

- What changes if labels follow a locale-specific collation?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- String processing exercises
**topic_id:** `lab-text`
**priority:** `Strong`

## lab-text-001 --- Recover the final path segment after the last slash

**question_id:** `lab-text-001`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Recover the final path segment after the last slash. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x[(x.LastIndexOf('/')+1)..].Trim();
```

**Answer**

The first result is `"42"`. A missing separator gives minus one and adding one turns that into the beginning of the input.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x[(x.LastIndexOf('/')+1)..].Trim();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 2. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `"42"` |
| `"a--b-c"` | `"a--b-c"` |
| `"No separator"` | `"No separator"` |
| `""` | `""` |
| `"café"` | `"café"` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, LastIndexOf, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-002 --- Split a composite identifier at just the first dash

**question_id:** `lab-text-002`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Split a composite identifier at just the first dash. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.Split('-',2,StringSplitOptions.TrimEntries);
```

**Answer**

The first result is `["Order","AB/42"]`. The count limits the number of returned fields and leaves subsequent dashes inside the second field.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.Split('-',2,StringSplitOptions.TrimEntries);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "  Order-AB/42  "`, the result is `["Order","AB/42"]`. Changing only `x` to `"a--b-c"` gives `["a","-b-c"]`.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `["Order","AB/42"]` |
| `"a--b-c"` | `["a","-b-c"]` |
| `"No separator"` | `["No separator"]` |
| `""` | `[""]` |
| `"café"` | `["café"]` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, Split, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-003 --- Normalize a hyphenated list while removing empty fields

**question_id:** `lab-text-003`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Normalize a hyphenated list while removing empty fields. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.Split('-',StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
```

**Answer**

The first result is `["Order","AB/42"]`. Combining trimming with removal drops whitespace-only fields along with gaps between consecutive delimiters.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.Split('-',StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "  Order-AB/42  "`, the result is `["Order","AB/42"]`. Changing only `x` to `"a--b-c"` gives `["a","b","c"]`.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `["Order","AB/42"]` |
| `"a--b-c"` | `["a","b","c"]` |
| `"No separator"` | `["No separator"]` |
| `""` | `[]` |
| `"café"` | `["café"]` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, Split, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-004 --- Mask all but the final four UTF-16 units of a reference

**question_id:** `lab-text-004`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Mask all but the final four UTF-16 units of a reference. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = new string('*',Math.Max(0,x.Length-4))+x[Math.Max(0,x.Length-4)..];
```

**Answer**

The first result is `"***********42  "`. Clamp the prefix length at zero so short identifiers stay intact and no negative range reaches the slicer.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = new string('*',Math.Max(0,x.Length-4))+x[Math.Max(0,x.Length-4)..];
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "  Order-AB/42  "`, the result is `"***********42  "`. Changing only `x` to `"a--b-c"` gives `"**-b-c"`.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `"***********42  "` |
| `"a--b-c"` | `"**-b-c"` |
| `"No separator"` | `"********ator"` |
| `""` | `""` |
| `"café"` | `"café"` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, Max, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-005 --- Make a fixed-width left-aligned label of exactly eight units

**question_id:** `lab-text-005`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Make a fixed-width left-aligned label of exactly eight units. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.PadRight(8,'.')[..8];
```

**Answer**

The first result is `"  Order-"`. Padding handles short inputs while slicing separately enforces the upper bound for long inputs.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.PadRight(8,'.')[..8];
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 8. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `"  Order-"` |
| `"a--b-c"` | `"a--b-c.."` |
| `"No separator"` | `"No separ"` |
| `""` | `"........"` |
| `"café"` | `"café...."` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, PadRight, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-006 --- Count nonoverlapping pairs of adjacent dashes

**question_id:** `lab-text-006`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count nonoverlapping pairs of adjacent dashes. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = (x.Length-x.Replace("--","").Length)/2;
```

**Answer**

The first result is `0`. Each successful substitution removes exactly two units and replacement consumes matches without overlapping them.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = (x.Length-x.Replace("--","").Length)/2;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "  Order-AB/42  "`, the result is `0`. Changing only `x` to `"a--b-c"` gives `1`.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `0` |
| `"a--b-c"` | `1` |
| `"No separator"` | `0` |
| `""` | `0` |
| `"café"` | `0` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, Replace, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-007 --- Find the first occurrence of any supported path delimiter

**question_id:** `lab-text-007`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the first occurrence of any supported path delimiter. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.IndexOfAny(new[]{'-','/'});
```

**Answer**

The first result is `7`. A single search locates the earliest delimiter regardless of the order of characters in the candidate list.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.IndexOfAny(new[]{'-','/'});
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "  Order-AB/42  "`, the result is `7`. Changing only `x` to `"a--b-c"` gives `1`.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `7` |
| `"a--b-c"` | `1` |
| `"No separator"` | `-1` |
| `""` | `-1` |
| `"café"` | `-1` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, IndexOfAny, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-008 --- Strip only surrounding spaces and dashes without touching inner punctuation

**question_id:** `lab-text-008`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Strip only surrounding spaces and dashes without touching inner punctuation. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.Trim(' ','-');
```

**Answer**

The first result is `"Order-AB/42"`. Trim consumes any run of the specified characters at either edge while preserving interior positions.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.Trim(' ','-');
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 11. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `"Order-AB/42"` |
| `"a--b-c"` | `"a--b-c"` |
| `"No separator"` | `"No separator"` |
| `""` | `""` |
| `"café"` | `"café"` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, Trim, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-009 --- Recognize a case-insensitive order prefix after indentation

**question_id:** `lab-text-009`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Recognize a case-insensitive order prefix after indentation. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.TrimStart().StartsWith("order-",StringComparison.OrdinalIgnoreCase);
```

**Answer**

The first result is `true`. Removing leading whitespace before an ordinal comparison keeps protocol matching independent of the user locale.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.TrimStart().StartsWith("order-",StringComparison.OrdinalIgnoreCase);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "  Order-AB/42  "`, the result is `true`. Changing only `x` to `"a--b-c"` gives `false`.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `true` |
| `"a--b-c"` | `false` |
| `"No separator"` | `false` |
| `""` | `false` |
| `"café"` | `false` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, TrimStart, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-010 --- Insert an audit marker at the midpoint of an ASCII identifier

**question_id:** `lab-text-010`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Insert an audit marker at the midpoint of an ASCII identifier. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.Insert(x.Length/2,"#");
```

**Answer**

The first result is `"  Order#-AB/42  "`. Integer division picks the lower midpoint for odd lengths and zero is a valid insertion point for the empty string.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.Insert(x.Length/2,"#");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 16. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `"  Order#-AB/42  "` |
| `"a--b-c"` | `"a--#b-c"` |
| `"No separator"` | `"No sep#arator"` |
| `""` | `"#"` |
| `"café"` | `"ca#fé"` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, Insert, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-011 --- Delete up to three trailing units safely

**question_id:** `lab-text-011`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Delete up to three trailing units safely. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.Remove(Math.Max(0,x.Length-3));
```

**Answer**

The first result is `"  Order-AB/4"`. Remove with one argument deletes everything from the starting index and accepts the length of an empty prefix.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.Remove(Math.Max(0,x.Length-3));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 12. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `"  Order-AB/4"` |
| `"a--b-c"` | `"a--"` |
| `"No separator"` | `"No separa"` |
| `""` | `""` |
| `"café"` | `"c"` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, Remove, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-012 --- Render a three-unit excerpt starting at the first digit

**question_id:** `lab-text-012`\
**topic_id:** `lab-text`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Render a three-unit excerpt starting at the first digit. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.IndexOfAny("0123456789".ToCharArray()) is int i && i>=0 ? x.Substring(i,Math.Min(3,x.Length-i)) : "";
```

**Answer**

The first result is `"42 "`. Bound the requested length by the remaining input so a digit at the end still yields a valid excerpt.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.IndexOfAny("0123456789".ToCharArray()) is int i && i>=0 ? x.Substring(i,Math.Min(3,x.Length-i)) : "";
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 3. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `"42 "` |
| `"a--b-c"` | `""` |
| `"No separator"` | `""` |
| `""` | `""` |
| `"café"` | `""` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, IndexOfAny, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-013 --- Create a canonical uppercase identifier independent of machine culture

**question_id:** `lab-text-013`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Create a canonical uppercase identifier independent of machine culture. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = x.Trim().ToUpperInvariant();
```

**Answer**

The first result is `"ORDER-AB/42"`. Invariant casing avoids environment-dependent changes to stored identifiers but still requires an explicit whitespace policy.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = x.Trim().ToUpperInvariant();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 11. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `"ORDER-AB/42"` |
| `"a--b-c"` | `"A--B-C"` |
| `"No separator"` | `"NO SEPARATOR"` |
| `""` | `""` |
| `"café"` | `"CAFÉ"` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, Trim, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-014 --- Show the UTF-8 bytes required for an exported label

**question_id:** `lab-text-014`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Show the UTF-8 bytes required for an exported label. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = Encoding.UTF8.GetByteCount(x);
```

**Answer**

The first result is `15`. The encoded byte count can exceed the string length because non-ASCII characters use multiple bytes.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = Encoding.UTF8.GetByteCount(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "  Order-AB/42  "`, the result is `15`. Changing only `x` to `"a--b-c"` gives `6`.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `15` |
| `"a--b-c"` | `6` |
| `"No separator"` | `12` |
| `""` | `0` |
| `"café"` | `5` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [Encoding.UTF8](https://learn.microsoft.com/en-us/dotnet/api/system.text.encoding)
- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, GetByteCount, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?

## lab-text-015 --- Encode a label for a Base64 transport field

**question_id:** `lab-text-015`\
**topic_id:** `lab-text`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Encode a label for a Base64 transport field. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "  Order-AB/42  ";
var result = Convert.ToBase64String(Encoding.UTF8.GetBytes(x));
```

**Answer**

The first result is `"ICBPcmRlci1BQi80MiAg"`. UTF-8 first determines the bytes and Base64 represents them with a restricted textual alphabet including optional padding.

**Real-world example**

```csharp
var x = "  Order-AB/42  ";
var result = Convert.ToBase64String(Encoding.UTF8.GetBytes(x));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 15 Unicode code points and the displayed result contains 20. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"  Order-AB/42  "` | `"ICBPcmRlci1BQi80MiAg"` |
| `"a--b-c"` | `"YS0tYi1j"` |
| `"No separator"` | `"Tm8gc2VwYXJhdG9y"` |
| `""` | `""` |
| `"café"` | `"Y2Fmw6k="` |

**Boundary check** — Include an empty string and leading whitespace. Trimming before a positional operation changes the offsets observed by callers.

**Official documentation**

- [Encoding.UTF8](https://learn.microsoft.com/en-us/dotnet/api/system.text.encoding)
- [String processing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.string)

**Keywords:** `String processing, GetBytes, C#`

**Follow-ups:**

- Which step determines the result for `"a--b-c"`?
- What input would expose an incorrect assumption about string processing in this implementation?


## lab-text-incident-01 --- A filename loses its extension twice

**question_id:** `lab-text-incident-01`\
**topic_id:** `lab-text`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A filename loses its extension twice. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
name.Replace(".csv","")
```

**Answer**

**What happens.** `string.Replace` removes *every* occurrence, wherever it is. `report.csv.backup.csv` becomes `report.backup`, and `sales.csvx.csv` becomes `salesx`. Only the final extension was supposed to be removed.

**Fix.** Remove the suffix only at the end: `name.EndsWith(".csv", StringComparison.Ordinal) ? name[..^4] : name`. For file names in general, `Path.GetFileNameWithoutExtension(name)` removes exactly the last extension, and `Path.ChangeExtension` replaces it.

**Watch for.** Decide on case sensitivity: Windows file systems treat `.CSV` and `.csv` as the same, so `OrdinalIgnoreCase` may be correct there. `Path` methods also strip directory parts, which may or may not be wanted. The regression test: `report.csv.backup.csv` becomes `report.csv.backup`, `data.txt` is unchanged, and `.csv` alone becomes an empty string (or is rejected, depending on the contract).

**Real-world example** — corrected fragment

```text
name.EndsWith(".csv", StringComparison.Ordinal) ? name[..^4] : name
```

**Regression check** — Process a.csv.backup.csv. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Path.GetFileNameWithoutExtension](https://learn.microsoft.com/en-us/dotnet/api/system.io.path.getfilenamewithoutextension)

**Keywords:** `String processing exercises, scenario, extension, twice`

**Follow-ups:**

- What changes if the suffix is uppercase?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Unicode text exercises
**topic_id:** `lab-unicode`
**priority:** `Strong`

## lab-unicode-001 --- Count Unicode scalar values without splitting surrogate pairs

**question_id:** `lab-unicode-001`\
**topic_id:** `lab-unicode`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count Unicode scalar values without splitting surrogate pairs. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "é";
var result = x.EnumerateRunes().Count();
```

**Answer**

The first result is `2`. A valid surrogate pair contributes one scalar while combining accents and joiners remain independent scalars.

**Real-world example**

```csharp
var x = "é";
var result = x.EnumerateRunes().Count();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "é"`, the result is `2`. Changing only `x` to `"é"` gives `1`.

| Input `x` | Observed result |
|---|---|
| `"é"` | `2` |
| `"é"` | `1` |
| `"🎉Z"` | `2` |
| `"👨‍👩‍👧"` | `5` |
| `""` | `0` |

**Boundary check** — Compare a precomposed accent with the same letter and a combining mark. UTF-16 length alone cannot measure user-visible characters.

**Official documentation**

- [Unicode text on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.rune)

**Keywords:** `Unicode text, EnumerateRunes, C#`

**Follow-ups:**

- Which step determines the result for `"é"`?
- What input would expose an incorrect assumption about unicode text in this implementation?

## lab-unicode-002 --- Reverse text by grapheme cluster without separating accents

**question_id:** `lab-unicode-002`\
**topic_id:** `lab-unicode`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Reverse text by grapheme cluster without separating accents. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "é";
var result = String.Concat(StringInfo.ParseCombiningCharacters(x).Reverse().Select(i => StringInfo.GetNextTextElement(x,i)));
```

**Answer**

The first result is `"é"`. Text element boundaries preserve composed display units and reversing those boundaries avoids reversing the underlying code units.

**Real-world example**

```csharp
var x = "é";
var result = String.Concat(StringInfo.ParseCombiningCharacters(x).Reverse().Select(i => StringInfo.GetNextTextElement(x,i)));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "é"`, the result is `"é"`. Changing only `x` to `"é"` gives `"é"`.

| Input `x` | Observed result |
|---|---|
| `"é"` | `"é"` |
| `"é"` | `"é"` |
| `"🎉Z"` | `"Z🎉"` |
| `"👨‍👩‍👧"` | `"👨‍👩‍👧"` |
| `""` | `""` |

**Boundary check** — Compare a precomposed accent with the same letter and a combining mark. UTF-16 length alone cannot measure user-visible characters.

**Official documentation**

- [StringInfo](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.stringinfo)

**Keywords:** `Unicode text, Concat, C#`

**Follow-ups:**

- Which step determines the result for `"é"`?
- What input would expose an incorrect assumption about unicode text in this implementation?

## lab-unicode-003 --- Convert a label to a sequence of hexadecimal code points

**question_id:** `lab-unicode-003`\
**topic_id:** `lab-unicode`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Convert a label to a sequence of hexadecimal code points. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "é";
var result = x.EnumerateRunes().Select(r => r.Value.ToString("X4")).ToArray();
```

**Answer**

The first result is `["0065","0301"]`. The width specifies a minimum of four hexadecimal digits so supplementary values can still expand beyond four.

**Real-world example**

```csharp
var x = "é";
var result = x.EnumerateRunes().Select(r => r.Value.ToString("X4")).ToArray();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "é"`, the result is `["0065","0301"]`. Changing only `x` to `"é"` gives `["00E9"]`.

| Input `x` | Observed result |
|---|---|
| `"é"` | `["0065","0301"]` |
| `"é"` | `["00E9"]` |
| `"🎉Z"` | `["1F389","005A"]` |
| `"👨‍👩‍👧"` | `["1F468","200D","1F469","200D","1F467"]` |
| `""` | `[]` |

**Boundary check** — Compare a precomposed accent with the same letter and a combining mark. UTF-16 length alone cannot measure user-visible characters.

**Official documentation**

- [Unicode text on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.rune)

**Keywords:** `Unicode text, EnumerateRunes, C#`

**Follow-ups:**

- Which step determines the result for `"é"`?
- What input would expose an incorrect assumption about unicode text in this implementation?

## lab-unicode-004 --- Locate a supplementary scalar before converting text to a legacy encoding

**question_id:** `lab-unicode-004`\
**topic_id:** `lab-unicode`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Locate a supplementary scalar before converting text to a legacy encoding. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "é";
var result = x.EnumerateRunes().Any(r => !r.IsBmp);
```

**Answer**

The first result is `false`. The basic multilingual plane ends at U+FFFF and higher scalars require surrogate pairs in UTF-16 even when the string displays a single symbol.

**Real-world example**

```csharp
var x = "é";
var result = x.EnumerateRunes().Any(r => !r.IsBmp);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "é"`, the result is `false`. Changing only `x` to `"🎉Z"` gives `true`.

| Input `x` | Observed result |
|---|---|
| `"é"` | `false` |
| `"é"` | `false` |
| `"🎉Z"` | `true` |
| `"👨‍👩‍👧"` | `true` |
| `""` | `false` |

**Boundary check** — Compare a precomposed accent with the same letter and a combining mark. UTF-16 length alone cannot measure user-visible characters.

**Official documentation**

- [Unicode text on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.rune)

**Keywords:** `Unicode text, EnumerateRunes, C#`

**Follow-ups:**

- Which step determines the result for `"é"`?
- What input would expose an incorrect assumption about unicode text in this implementation?

## lab-unicode-005 --- Strip nonspacing accent marks after canonical decomposition

**question_id:** `lab-unicode-005`\
**topic_id:** `lab-unicode`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Strip nonspacing accent marks after canonical decomposition. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "é";
var result = string.Concat(x.Normalize(NormalizationForm.FormD).EnumerateRunes().Where(r => Rune.GetUnicodeCategory(r)!=UnicodeCategory.NonSpacingMark));
```

**Answer**

The first result is `"e"`. Decomposition exposes accents as separate scalars and category filtering also removes meaningful nonspacing marks in other scripts.

**Real-world example**

```csharp
var x = "é";
var result = string.Concat(x.Normalize(NormalizationForm.FormD).EnumerateRunes().Where(r => Rune.GetUnicodeCategory(r)!=UnicodeCategory.NonSpacingMark));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 2 Unicode code points and the displayed result contains 1. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"é"` | `"e"` |
| `"é"` | `"e"` |
| `"🎉Z"` | `"🎉Z"` |
| `"👨‍👩‍👧"` | `"👨‍👩‍👧"` |
| `""` | `""` |

**Boundary check** — Compare a precomposed accent with the same letter and a combining mark. UTF-16 length alone cannot measure user-visible characters.

**Official documentation**

- [Unicode text on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.rune)

**Keywords:** `Unicode text, Concat, C#`

**Follow-ups:**

- Which step determines the result for `"é"`?
- What input would expose an incorrect assumption about unicode text in this implementation?


## lab-unicode-incident-01 --- A preview splits an emoji

**question_id:** `lab-unicode-incident-01`\
**topic_id:** `lab-unicode`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A preview splits an emoji. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
text[..1]
```

**Answer**

**What happens.** .NET strings are UTF-16. An emoji such as 😀 (U+1F600) is two `char`s, a surrogate pair. `text[..1]` takes only the high surrogate, which isn't a valid character on its own, so the preview shows `�` or breaks when encoded to UTF-8. Combined emoji (family, flags, skin tones) are even longer sequences of code points.

**Fix.** Cut on user-perceived characters (text elements, or grapheme clusters): `StringInfo.GetNextTextElement(text)` returns the first full one, and `StringInfo.ParseCombiningCharacters` or `TextElementEnumerator` let you take the first N. Check for an empty string first.

**Watch for.** .NET 5+ follows the Unicode grapheme cluster rules, so newer emoji sequences are handled correctly. Length limits in a database are often in bytes or UTF-16 units, so enforce limits the same way storage counts them. The regression test: the first text element of `"😀abc"` is `"😀"`, of `"👨‍👩‍👧x"` is the whole family emoji, and of `""` is `""`.

**Real-world example** — corrected fragment

```text
text.Length == 0 ? "" : StringInfo.GetNextTextElement(text)
```

**Regression check** — Start with a family emoji.

**Worked check.** A family emoji can span several code points. Verify that truncation preserves the entire visible symbol.

**Official documentation**

- [StringInfo](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.stringinfo)

**Keywords:** `Unicode text exercises, scenario, splits, emoji`

**Follow-ups:**

- What changes if the first character contains combining marks?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Regular expressions exercises
**topic_id:** `lab-patterns`
**priority:** `Strong`

## lab-patterns-001 --- Extract complete alphanumeric ticket codes with one uppercase prefix

**question_id:** `lab-patterns-001`\
**topic_id:** `lab-patterns`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Extract complete alphanumeric ticket codes with one uppercase prefix. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.Matches(x,@"\b[A-Z][0-9]+\b").Select(m => m.Value);
```

**Answer**

The first result is `["A12","B034"]`. Both word boundaries matter because an otherwise valid code embedded inside a longer token must be rejected.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.Matches(x,@"\b[A-Z][0-9]+\b").Select(m => m.Value);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "A12 B034 X"`, the result is `["A12","B034"]`. Changing only `x` to `"abc22x"` gives `[]`.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `["A12","B034"]` |
| `"abc22x"` | `[]` |
| `"1999-05-08"` | `[]` |
| `""` | `[]` |
| `"cat cat dog"` | `[]` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, Matches, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?

## lab-patterns-002 --- Redact every digit while preserving punctuation and field width

**question_id:** `lab-patterns-002`\
**topic_id:** `lab-patterns`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Redact every digit while preserving punctuation and field width. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.Replace(x,@"[0-9]","#");
```

**Answer**

The first result is `"A## B### X"`. Matching one ASCII digit at a time creates one replacement per digit and keeps separator positions stable.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.Replace(x,@"[0-9]","#");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "A12 B034 X"`, the result is `"A## B### X"`. Changing only `x` to `"abc22x"` gives `"abc##x"`.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `"A## B### X"` |
| `"abc22x"` | `"abc##x"` |
| `"1999-05-08"` | `"####-##-##"` |
| `""` | `""` |
| `"cat cat dog"` | `"cat cat dog"` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, Replace, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?

## lab-patterns-003 --- Swap the components of an ISO-shaped date without validating it

**question_id:** `lab-patterns-003`\
**topic_id:** `lab-patterns`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Swap the components of an ISO-shaped date without validating it. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.Replace(x,@"\b([0-9]{4})-([0-9]{2})-([0-9]{2})\b","$3/$2/$1");
```

**Answer**

The first result is `"A12 B034 X"`. Capture groups preserve leading zeros and control the output order but structural matching alone cannot validate calendar dates.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.Replace(x,@"\b([0-9]{4})-([0-9]{2})-([0-9]{2})\b","$3/$2/$1");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "A12 B034 X"`, the result is `"A12 B034 X"`. Changing only `x` to `"abc22x"` gives `"abc22x"`.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `"A12 B034 X"` |
| `"abc22x"` | `"abc22x"` |
| `"1999-05-08"` | `"08/05/1999"` |
| `""` | `""` |
| `"cat cat dog"` | `"cat cat dog"` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, Replace, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?

## lab-patterns-004 --- Detect repeated adjacent words in a transcript

**question_id:** `lab-patterns-004`\
**topic_id:** `lab-patterns`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Detect repeated adjacent words in a transcript. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.IsMatch(x,@"\b(\w+)\s+\1\b",RegexOptions.CultureInvariant,TimeSpan.FromMilliseconds(250));
```

**Answer**

The first result is `false`. The backreference requires the captured word to recur after whitespace and a timeout bounds pathological matching work.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.IsMatch(x,@"\b(\w+)\s+\1\b",RegexOptions.CultureInvariant,TimeSpan.FromMilliseconds(250));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "A12 B034 X"`, the result is `false`. Changing only `x` to `"cat cat dog"` gives `true`.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `false` |
| `"abc22x"` | `false` |
| `"1999-05-08"` | `false` |
| `""` | `false` |
| `"cat cat dog"` | `true` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, IsMatch, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?

## lab-patterns-005 --- Split mixed identifiers where letters give way to digits

**question_id:** `lab-patterns-005`\
**topic_id:** `lab-patterns`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Split mixed identifiers where letters give way to digits. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.Split(x,@"(?<=[A-Za-z])(?=[0-9])");
```

**Answer**

The first result is `["A","12 B","034 X"]`. The two zero-width assertions identify a boundary without consuming either neighboring character.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.Split(x,@"(?<=[A-Za-z])(?=[0-9])");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "A12 B034 X"`, the result is `["A","12 B","034 X"]`. Changing only `x` to `"abc22x"` gives `["abc","22x"]`.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `["A","12 B","034 X"]` |
| `"abc22x"` | `["abc","22x"]` |
| `"1999-05-08"` | `["1999-05-08"]` |
| `""` | `[""]` |
| `"cat cat dog"` | `["cat cat dog"]` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, Split, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?

## lab-patterns-006 --- Return the location and length of each decimal run

**question_id:** `lab-patterns-006`\
**topic_id:** `lab-patterns`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Return the location and length of each decimal run. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.Matches(x,@"[0-9]+").Select(m => new[]{m.Index,m.Length});
```

**Answer**

The first result is `[[1,2],[5,3]]`. A greedy run spans contiguous digits and the match offsets refer to positions in the original UTF-16 string.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.Matches(x,@"[0-9]+").Select(m => new[]{m.Index,m.Length});
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "A12 B034 X"`, the result is `[[1,2],[5,3]]`. Changing only `x` to `"abc22x"` gives `[[3,2]]`.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `[[1,2],[5,3]]` |
| `"abc22x"` | `[[3,2]]` |
| `"1999-05-08"` | `[[0,4],[5,2],[8,2]]` |
| `""` | `[]` |
| `"cat cat dog"` | `[]` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, Matches, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?

## lab-patterns-007 --- Find the last number in a log without collecting every match

**question_id:** `lab-patterns-007`\
**topic_id:** `lab-patterns`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the last number in a log without collecting every match. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.Match(x,@"[0-9]+",RegexOptions.RightToLeft).Value;
```

**Answer**

The first result is `"034"`. Right-to-left search starts at the end and an unsuccessful match exposes an empty Value.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.Match(x,@"[0-9]+",RegexOptions.RightToLeft).Value;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 10 Unicode code points and the displayed result contains 3. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `"034"` |
| `"abc22x"` | `"22"` |
| `"1999-05-08"` | `"08"` |
| `""` | `""` |
| `"cat cat dog"` | `""` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, Match, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?

## lab-patterns-008 --- Treat punctuation in a user filter as literal search text

**question_id:** `lab-patterns-008`\
**topic_id:** `lab-patterns`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Treat punctuation in a user filter as literal search text. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.Escape(x);
```

**Answer**

The first result is `"A12\\ B034\\ X"`. Escaping turns regular-expression metacharacters into literal text for insertion into a pattern outside a character class.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.Escape(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 10 Unicode code points and the displayed result contains 12. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `"A12\\ B034\\ X"` |
| `"abc22x"` | `"abc22x"` |
| `"1999-05-08"` | `"1999-05-08"` |
| `""` | `""` |
| `"cat cat dog"` | `"cat\\ cat\\ dog"` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, Escape, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?

## lab-patterns-009 --- Replace numeric runs with their integer successors

**question_id:** `lab-patterns-009`\
**topic_id:** `lab-patterns`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Replace numeric runs with their integer successors. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.Replace(x,@"[0-9]+",m => (BigInteger.Parse(m.Value)+1).ToString());
```

**Answer**

The first result is `"A13 B35 X"`. A match evaluator computes a new value per occurrence and integer conversion intentionally drops leading zeros.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.Replace(x,@"[0-9]+",m => (BigInteger.Parse(m.Value)+1).ToString());
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 10 Unicode code points and the displayed result contains 9. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `"A13 B35 X"` |
| `"abc22x"` | `"abc23x"` |
| `"1999-05-08"` | `"2000-6-9"` |
| `""` | `""` |
| `"cat cat dog"` | `"cat cat dog"` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [BigInteger](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.biginteger)
- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, Replace, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?

## lab-patterns-010 --- Validate a whole field containing only uppercase letters and digits

**question_id:** `lab-patterns-010`\
**topic_id:** `lab-patterns`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Validate a whole field containing only uppercase letters and digits. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A12 B034 X";
var result = Regex.IsMatch(x,@"\A[A-Z0-9]+\z");
```

**Answer**

The first result is `false`. Absolute anchors prevent a valid substring or a final newline from making an invalid whole field pass.

**Real-world example**

```csharp
var x = "A12 B034 X";
var result = Regex.IsMatch(x,@"\A[A-Z0-9]+\z");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "A12 B034 X"`, the result is `false`. `"abc22x"` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `"A12 B034 X"` | `false` |
| `"abc22x"` | `false` |
| `"1999-05-08"` | `false` |
| `""` | `false` |
| `"cat cat dog"` | `false` |

**Boundary check** — Try a long near-match ending in a disallowed character. Measure failure time and configure a match timeout for untrusted input.

**Official documentation**

- [Regular expressions on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.regularexpressions.regex)

**Keywords:** `Regular expressions, IsMatch, C#`

**Follow-ups:**

- Which step determines the result for `"abc22x"`?
- What input would expose an incorrect assumption about regular expressions in this implementation?


## lab-patterns-incident-01 --- An account code accepts a trailing newline

**question_id:** `lab-patterns-incident-01`\
**topic_id:** `lab-patterns`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An account code accepts a trailing newline. Walk through a failing execution. Sketch a safer design and show how to exercise its failure path.

```text
Regex.IsMatch(code, @"^[A-Z]{3}$")
```

**Answer**

**What happens.** In .NET regular expressions, `$` matches at the very end of the input *or just before a final `\n`*. `"ABC\n"` therefore passes `^[A-Z]{3}$`. The account code is stored with a trailing newline, and later exact comparisons, lookups or CSV exports break.

**Fix.** Anchor to the absolute start and end of the input: `\A[A-Z]{3}\z`. `\z` matches only at the true end, never before a trailing newline. Don't silently trim the input to make it pass: a trailing line feed means the record is malformed, and the caller should know.

**Watch for.** `\Z` (capital) behaves like `$` and allows a final newline. With `RegexOptions.Multiline`, `^` and `$` match at every line, which is worse for validation. Use a timeout or `RegexOptions.NonBacktracking` for untrusted input. The regression test: `"ABC"` passes, while `"ABC\n"`, `"AB"` and `"abc"` fail.

**Real-world example** — corrected fragment

```text
Regex.IsMatch(code, @"\A[A-Z]{3}\z")
```

**Regression check** — Compare ABC with ABC followed by LF.

**Worked check.** Append a newline to an otherwise valid code. A strict end-of-input check must reject it.

**Official documentation**

- [Anchors in regular expressions](https://learn.microsoft.com/en-us/dotnet/standard/base-types/anchors-in-regular-expressions)

**Keywords:** `Regular expressions exercises, scenario, trailing, newline`

**Follow-ups:**

- What changes if codes accept lowercase ASCII too?
- What would the caller observe during partial failure?

# TOPIC --- Calendar arithmetic exercises
**topic_id:** `lab-calendar`
**priority:** `Strong`

## lab-calendar-001 --- Schedule the next monthly anniversary for a date near month end

**question_id:** `lab-calendar-001`\
**topic_id:** `lab-calendar`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Schedule the next monthly anniversary for a date near month end. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = DateTime.Parse(x).AddMonths(1).ToString("yyyy-MM-dd");
```

**Answer**

The first result is `"2024-03-29"`. Adding a calendar month clamps a nonexistent target day to the last valid day rather than adding a fixed duration.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = DateTime.Parse(x).AddMonths(1).ToString("yyyy-MM-dd");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2024-02-29"`, the result is `"2024-03-29"`. Changing only `x` to `"2023-01-31"` gives `"2023-02-28"`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `"2024-03-29"` |
| `"2023-01-31"` | `"2023-02-28"` |
| `"2021-01-01"` | `"2021-02-01"` |
| `"2026-12-31"` | `"2027-01-31"` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, AddMonths, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?

## lab-calendar-002 --- Find the previous quarter opening date

**question_id:** `lab-calendar-002`\
**topic_id:** `lab-calendar`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Find the previous quarter opening date. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = new DateTime(DateTime.Parse(x).Year,((DateTime.Parse(x).Month-1)/3)*3+1,1).AddMonths(-3).ToString("d");
```

**Answer**

The first result is `"10/01/2023"`. Zero-based month blocks locate the current quarter and subtracting three months also handles the year boundary.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = new DateTime(DateTime.Parse(x).Year,((DateTime.Parse(x).Month-1)/3)*3+1,1).AddMonths(-3).ToString("d");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2024-02-29"`, the result is `"10/01/2023"`. Changing only `x` to `"2023-01-31"` gives `"10/01/2022"`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `"10/01/2023"` |
| `"2023-01-31"` | `"10/01/2022"` |
| `"2021-01-01"` | `"10/01/2020"` |
| `"2026-12-31"` | `"07/01/2026"` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, AddMonths, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?

## lab-calendar-003 --- Build an ISO week key with the correct week year

**question_id:** `lab-calendar-003`\
**topic_id:** `lab-calendar`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Build an ISO week key with the correct week year. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = $"{ISOWeek.GetYear(DateTime.Parse(x))}-W{ISOWeek.GetWeekOfYear(DateTime.Parse(x)):00}";
```

**Answer**

The first result is `"2024-W09"`. The ISO week year can differ from the calendar year near January so derive both components with ISOWeek.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = $"{ISOWeek.GetYear(DateTime.Parse(x))}-W{ISOWeek.GetWeekOfYear(DateTime.Parse(x)):00}";
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 10 Unicode code points and the displayed result contains 8. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `"2024-W09"` |
| `"2023-01-31"` | `"2023-W05"` |
| `"2021-01-01"` | `"2020-W53"` |
| `"2026-12-31"` | `"2026-W53"` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [ISOWeek](https://learn.microsoft.com/en-us/dotnet/api/system.globalization.isoweek)
- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, GetYear, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?

## lab-calendar-004 --- Get the Monday starting the current work week

**question_id:** `lab-calendar-004`\
**topic_id:** `lab-calendar`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Get the Monday starting the current work week. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = DateTime.Parse(x).AddDays(-(((int)DateTime.Parse(x).DayOfWeek+6)%7)).ToString("d");
```

**Answer**

The first result is `"02/26/2024"`. Sunday has numeric value zero and rotating by six aligns Monday with offset zero.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = DateTime.Parse(x).AddDays(-(((int)DateTime.Parse(x).DayOfWeek+6)%7)).ToString("d");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2024-02-29"`, the result is `"02/26/2024"`. Changing only `x` to `"2023-01-31"` gives `"01/30/2023"`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `"02/26/2024"` |
| `"2023-01-31"` | `"01/30/2023"` |
| `"2021-01-01"` | `"12/28/2020"` |
| `"2026-12-31"` | `"12/28/2026"` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, AddDays, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?

## lab-calendar-005 --- Count days remaining after a date in its calendar year

**question_id:** `lab-calendar-005`\
**topic_id:** `lab-calendar`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count days remaining after a date in its calendar year. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = new DateTime(DateTime.Parse(x).Year,12,31).DayOfYear-DateTime.Parse(x).DayOfYear;
```

**Answer**

The first result is `306`. Day-of-year subtraction incorporates leap day and excludes the supplied date itself.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = new DateTime(DateTime.Parse(x).Year,12,31).DayOfYear-DateTime.Parse(x).DayOfYear;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2024-02-29"`, the result is `306`. Changing only `x` to `"2023-01-31"` gives `334`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `306` |
| `"2023-01-31"` | `334` |
| `"2021-01-01"` | `364` |
| `"2026-12-31"` | `0` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, Parse, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?

## lab-calendar-006 --- Return the last business weekday of a month ignoring holidays

**question_id:** `lab-calendar-006`\
**topic_id:** `lab-calendar`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Return the last business weekday of a month ignoring holidays. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = Enumerable.Range(1,DateTime.DaysInMonth(DateTime.Parse(x).Year,DateTime.Parse(x).Month)).Select(d => new DateTime(DateTime.Parse(x).Year,DateTime.Parse(x).Month,d)).Last(d => (int)d.DayOfWeek is >=1 and <=5).ToString("d");
```

**Answer**

The first result is `"02/29/2024"`. Filtering the finite month by weekday before selecting its last element handles weekends at the end of the month.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = Enumerable.Range(1,DateTime.DaysInMonth(DateTime.Parse(x).Year,DateTime.Parse(x).Month)).Select(d => new DateTime(DateTime.Parse(x).Year,DateTime.Parse(x).Month,d)).Last(d => (int)d.DayOfWeek is >=1 and <=5).ToString("d");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2024-02-29"`, the result is `"02/29/2024"`. Changing only `x` to `"2023-01-31"` gives `"01/31/2023"`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `"02/29/2024"` |
| `"2023-01-31"` | `"01/31/2023"` |
| `"2021-01-01"` | `"01/29/2021"` |
| `"2026-12-31"` | `"12/31/2026"` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, Range, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?

## lab-calendar-007 --- Turn an exact ISO date into a culture-neutral day number

**question_id:** `lab-calendar-007`\
**topic_id:** `lab-calendar`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Turn an exact ISO date into a culture-neutral day number. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = DateOnly.ParseExact(x,"yyyy-MM-dd",CultureInfo.InvariantCulture).DayNumber;
```

**Answer**

The first result is `738944`. The day number represents whole days since the beginning of the proleptic Gregorian calendar without a local time offset.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = DateOnly.ParseExact(x,"yyyy-MM-dd",CultureInfo.InvariantCulture).DayNumber;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2024-02-29"`, the result is `738944`. Changing only `x` to `"2023-01-31"` gives `738550`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `738944` |
| `"2023-01-31"` | `738550` |
| `"2021-01-01"` | `737790` |
| `"2026-12-31"` | `739980` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [DateOnly](https://learn.microsoft.com/en-us/dotnet/api/system.dateonly)
- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, ParseExact, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?

## lab-calendar-008 --- Render an anniversary in a leap year and a common year

**question_id:** `lab-calendar-008`\
**topic_id:** `lab-calendar`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Render an anniversary in a leap year and a common year. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = new[]{2028,2029}.Select(y => DateTime.Parse(x).AddYears(y-DateTime.Parse(x).Year).ToString("yyyy-MM-dd"));
```

**Answer**

The first result is `["2028-02-29","2029-02-28"]`. Calculate each anniversary from the original date because stepping through a common year can permanently lose February 29.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = new[]{2028,2029}.Select(y => DateTime.Parse(x).AddYears(y-DateTime.Parse(x).Year).ToString("yyyy-MM-dd"));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2024-02-29"`, the result is `["2028-02-29","2029-02-28"]`. Changing only `x` to `"2023-01-31"` gives `["2028-01-31","2029-01-31"]`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `["2028-02-29","2029-02-28"]` |
| `"2023-01-31"` | `["2028-01-31","2029-01-31"]` |
| `"2021-01-01"` | `["2028-01-01","2029-01-01"]` |
| `"2026-12-31"` | `["2028-12-31","2029-12-31"]` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, AddYears, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?

## lab-calendar-009 --- Derive a sortable fiscal year starting in April

**question_id:** `lab-calendar-009`\
**topic_id:** `lab-calendar`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Derive a sortable fiscal year starting in April. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = DateTime.Parse(x).AddMonths(-3).Year;
```

**Answer**

The first result is `2023`. Shifting dates back three months puts the fiscal boundary at January and labels periods by their opening year.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = DateTime.Parse(x).AddMonths(-3).Year;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2024-02-29"`, the result is `2023`. Changing only `x` to `"2023-01-31"` gives `2022`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `2023` |
| `"2023-01-31"` | `2022` |
| `"2021-01-01"` | `2020` |
| `"2026-12-31"` | `2026` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, AddMonths, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?

## lab-calendar-010 --- Count occurrences of Friday before and including the supplied day of its month

**question_id:** `lab-calendar-010`\
**topic_id:** `lab-calendar`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Count occurrences of Friday before and including the supplied day of its month. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2024-02-29";
var result = Enumerable.Range(0,DateTime.Parse(x).Day).Count(i => DateTime.Parse(x).AddDays(-i).DayOfWeek==DayOfWeek.Friday);
```

**Answer**

The first result is `4`. Walking back exactly Day positions visits the first day of the month without crossing into the previous one.

**Real-world example**

```csharp
var x = "2024-02-29";
var result = Enumerable.Range(0,DateTime.Parse(x).Day).Count(i => DateTime.Parse(x).AddDays(-i).DayOfWeek==DayOfWeek.Friday);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2024-02-29"`, the result is `4`. Changing only `x` to `"2021-01-01"` gives `1`.

| Input `x` | Observed result |
|---|---|
| `"2024-02-29"` | `4` |
| `"2023-01-31"` | `4` |
| `"2021-01-01"` | `1` |
| `"2026-12-31"` | `4` |

**Boundary check** — Repeat the calculation at month end in leap and ordinary years. Reversing a month adjustment need not restore the original date.

**Official documentation**

- [Calendar arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetime)

**Keywords:** `Calendar arithmetic, Range, C#`

**Follow-ups:**

- Which step determines the result for `"2023-01-31"`?
- What input would expose an incorrect assumption about calendar arithmetic in this implementation?


## lab-calendar-incident-01 --- A billing date drifts after February

**question_id:** `lab-calendar-incident-01`\
**topic_id:** `lab-calendar`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A billing date drifts after February. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
jan31.AddMonths(1).AddMonths(1)
```

**Answer**

**What happens.** `AddMonths` clamps to the last valid day: 31 January plus one month is 28 (or 29) February. Adding another month to *that* result gives 28 March, not 31 March. Each chained step can lose days, so a billing date anchored to the 31st drifts earlier for the rest of the year.

**Fix.** Compute each occurrence from the original anchor: occurrence n is `anchor.AddMonths(n)`. Then 31 January gives 28/29 February, 31 March, 30 April and so on, which is the usual "last valid day up to the anchor day" rule.

**Watch for.** Agree the billing rule explicitly (some contracts say "last day of month" or "1st of next month" instead). Use `DateOnly` for dates without times so time zones and DST can't shift the date. The regression test: from 31 January 2026, occurrences 1–3 are 28 February, 31 March and 30 April 2026, and from 31 January 2028 the first is 29 February.

**Real-world example** — corrected fragment

```text
jan31.AddMonths(2)
```

**Regression check** — Expect March 31 in leap and ordinary years. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [DateOnly](https://learn.microsoft.com/en-us/dotnet/api/system.dateonly)

**Keywords:** `Calendar arithmetic exercises, scenario, after, february`

**Follow-ups:**

- What changes if the contract requires the last business day?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Time conversion exercises
**topic_id:** `lab-clock`
**priority:** `Strong`

## lab-clock-001 --- Convert an event timestamp to whole Unix seconds before and after the epoch

**question_id:** `lab-clock-001`\
**topic_id:** `lab-clock`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Convert an event timestamp to whole Unix seconds before and after the epoch. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = DateTimeOffset.Parse(x).ToUnixTimeSeconds();
```

**Answer**

The first result is `1735671600`. Unix seconds represent an absolute instant and fractional seconds before the epoch round toward the preceding second.

**Real-world example**

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = DateTimeOffset.Parse(x).ToUnixTimeSeconds();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2025-01-01T00:30:00+05:30"`, the result is `1735671600`. Changing only `x` to `"1970-01-01T00:00:00Z"` gives `0`.

| Input `x` | Observed result |
|---|---|
| `"2025-01-01T00:30:00+05:30"` | `1735671600` |
| `"1970-01-01T00:00:00Z"` | `0` |
| `"1969-12-31T23:59:59.900Z"` | `-1` |

**Boundary check** — Check a timestamp on each side of midnight in two offsets. An identical instant can correspond to two different local calendar dates.

**Official documentation**

- [Time conversion on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetimeoffset)

**Keywords:** `Time conversion, ToUnixTimeSeconds, C#`

**Follow-ups:**

- Which step determines the result for `"1970-01-01T00:00:00Z"`?
- What input would expose an incorrect assumption about time conversion in this implementation?

## lab-clock-002 --- Display one event at a fixed half-hour offset without changing its instant

**question_id:** `lab-clock-002`\
**topic_id:** `lab-clock`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Display one event at a fixed half-hour offset without changing its instant. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = DateTimeOffset.Parse(x).ToOffset(TimeSpan.FromMinutes(330)).ToString("O");
```

**Answer**

The first result is `"2025-01-01T00:30:00.0000000+05:30"`. Offset conversion changes the displayed wall time while preserving UTC ticks and does not model seasonal zone rules.

**Real-world example**

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = DateTimeOffset.Parse(x).ToOffset(TimeSpan.FromMinutes(330)).ToString("O");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 25 Unicode code points and the displayed result contains 33. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"2025-01-01T00:30:00+05:30"` | `"2025-01-01T00:30:00.0000000+05:30"` |
| `"1970-01-01T00:00:00Z"` | `"1970-01-01T05:30:00.0000000+05:30"` |
| `"1969-12-31T23:59:59.900Z"` | `"1970-01-01T05:29:59.9000000+05:30"` |

**Boundary check** — Check a timestamp on each side of midnight in two offsets. An identical instant can correspond to two different local calendar dates.

**Official documentation**

- [Time conversion on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetimeoffset)

**Keywords:** `Time conversion, ToOffset, C#`

**Follow-ups:**

- Which step determines the result for `"1970-01-01T00:00:00Z"`?
- What input would expose an incorrect assumption about time conversion in this implementation?

## lab-clock-003 --- Detect an instant crossing a UTC day boundary relative to its recorded date

**question_id:** `lab-clock-003`\
**topic_id:** `lab-clock`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Detect an instant crossing a UTC day boundary relative to its recorded date. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = DateTimeOffset.Parse(x).Date!=DateTimeOffset.Parse(x).UtcDateTime.Date;
```

**Answer**

The first result is `true`. Compare dates only after selecting the two intended frames of reference because components on DateTimeOffset use its stored offset.

**Real-world example**

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = DateTimeOffset.Parse(x).Date!=DateTimeOffset.Parse(x).UtcDateTime.Date;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2025-01-01T00:30:00+05:30"`, the result is `true`. Changing only `x` to `"1970-01-01T00:00:00Z"` gives `false`.

| Input `x` | Observed result |
|---|---|
| `"2025-01-01T00:30:00+05:30"` | `true` |
| `"1970-01-01T00:00:00Z"` | `false` |
| `"1969-12-31T23:59:59.900Z"` | `false` |

**Boundary check** — Check a timestamp on each side of midnight in two offsets. An identical instant can correspond to two different local calendar dates.

**Official documentation**

- [Time conversion on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetimeoffset)

**Keywords:** `Time conversion, Parse, C#`

**Follow-ups:**

- Which step determines the result for `"1970-01-01T00:00:00Z"`?
- What input would expose an incorrect assumption about time conversion in this implementation?

## lab-clock-004 --- Measure the recorded zone displacement in signed minutes

**question_id:** `lab-clock-004`\
**topic_id:** `lab-clock`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Measure the recorded zone displacement in signed minutes. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = (int)DateTimeOffset.Parse(x).Offset.TotalMinutes;
```

**Answer**

The first result is `330`. TotalMinutes includes the hour component whereas the Minutes property would return only a partial displacement.

**Real-world example**

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = (int)DateTimeOffset.Parse(x).Offset.TotalMinutes;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2025-01-01T00:30:00+05:30"`, the result is `330`. Changing only `x` to `"1970-01-01T00:00:00Z"` gives `0`.

| Input `x` | Observed result |
|---|---|
| `"2025-01-01T00:30:00+05:30"` | `330` |
| `"1970-01-01T00:00:00Z"` | `0` |
| `"1969-12-31T23:59:59.900Z"` | `0` |

**Boundary check** — Check a timestamp on each side of midnight in two offsets. An identical instant can correspond to two different local calendar dates.

**Official documentation**

- [Time conversion on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetimeoffset)

**Keywords:** `Time conversion, Parse, C#`

**Follow-ups:**

- Which step determines the result for `"1970-01-01T00:00:00Z"`?
- What input would expose an incorrect assumption about time conversion in this implementation?

## lab-clock-005 --- Compute the exact tick distance from the Unix origin

**question_id:** `lab-clock-005`\
**topic_id:** `lab-clock`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute the exact tick distance from the Unix origin. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = (DateTimeOffset.Parse(x)-DateTimeOffset.UnixEpoch).Ticks;
```

**Answer**

The first result is `17356716000000000`. Subtracting offset-aware timestamps yields an elapsed duration and each tick represents one ten-millionth of a second.

**Real-world example**

```csharp
var x = "2025-01-01T00:30:00+05:30";
var result = (DateTimeOffset.Parse(x)-DateTimeOffset.UnixEpoch).Ticks;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "2025-01-01T00:30:00+05:30"`, the result is `17356716000000000`. Changing only `x` to `"1970-01-01T00:00:00Z"` gives `0`.

| Input `x` | Observed result |
|---|---|
| `"2025-01-01T00:30:00+05:30"` | `17356716000000000` |
| `"1970-01-01T00:00:00Z"` | `0` |
| `"1969-12-31T23:59:59.900Z"` | `-1000000` |

**Boundary check** — Check a timestamp on each side of midnight in two offsets. An identical instant can correspond to two different local calendar dates.

**Official documentation**

- [Time conversion on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.datetimeoffset)

**Keywords:** `Time conversion, Parse, C#`

**Follow-ups:**

- Which step determines the result for `"1970-01-01T00:00:00Z"`?
- What input would expose an incorrect assumption about time conversion in this implementation?


## lab-clock-incident-01 --- A duration resets after 24 hours

**question_id:** `lab-clock-incident-01`\
**topic_id:** `lab-clock`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A duration resets after 24 hours. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
elapsed.Hours
```

**Answer**

**What happens.** `TimeSpan.Hours` is only the hours *component* (0–23) after whole days are taken out. A job that ran for 1 day, 3 hours and 30 minutes reports `Hours == 3`. Dashboards and billing based on it reset every 24 hours.

**Fix.** Use `TotalHours`, the whole duration expressed in hours as a `double`: 27.5 for that interval. Round explicitly for display or billing (`Math.Ceiling(elapsed.TotalHours)` for "per started hour"), and say which rounding the contract uses.

**Watch for.** The same applies to `Minutes` vs `TotalMinutes` and `Seconds` vs `TotalSeconds`. Measure elapsed time with `Stopwatch` or `TimeProvider.GetElapsedTime`, not `DateTime.Now` differences, which jump with clock changes. Format long durations with a custom format such as `@"d\.hh\:mm"`. The regression test: `new TimeSpan(1, 3, 30, 0)` gives `TotalHours == 27.5`.

**Real-world example** — corrected fragment

```text
elapsed.TotalHours
```

**Regression check** — Measure a 27.5 hour incident.

**Worked check.** A 27-hour span has an hour component of 3 but a total duration of 27 hours.

**Official documentation**

- [TimeSpan.TotalHours](https://learn.microsoft.com/en-us/dotnet/api/system.timespan.totalhours)

**Keywords:** `Time conversion exercises, scenario, after, hours`

**Follow-ups:**

- What changes if the duration crosses a daylight-saving transition?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Integer arithmetic exercises
**topic_id:** `lab-numbers`
**priority:** `Strong`

## lab-numbers-001 --- Round an integer down to the nearest multiple of eight

**question_id:** `lab-numbers-001`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Round an integer down to the nearest multiple of eight. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = x & -8;
```

**Answer**

The first result is `0`. Clearing the lowest three bits moves negative inputs toward a lower multiple rather than truncating toward zero.

**Real-world example**

```csharp
var x = 0;
var result = x & -8;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `15` gives `8`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `0` |
| `15` | `8` |
| `16` | `16` |
| `31` | `24` |
| `-9` | `-16` |
| `-2147483648` | `-2147483648` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [C# bitwise operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/bitwise-and-shift-operators)

**Keywords:** `Integer arithmetic, numbers, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?

## lab-numbers-002 --- Divide records into pages of ten rounding up nonnegative counts

**question_id:** `lab-numbers-002`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Divide records into pages of ten rounding up nonnegative counts. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = (Math.Max(0L,x)+9)/10;
```

**Answer**

The first result is `0`. Adding one less than the page size accounts for a partial page and using long protects the addition.

**Real-world example**

```csharp
var x = 0;
var result = (Math.Max(0L,x)+9)/10;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `1` gives `1`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `1` |
| `15` | `2` |
| `16` | `2` |
| `31` | `4` |
| `-9` | `0` |
| `-2147483648` | `0` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [Integer arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `Integer arithmetic, Max, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?

## lab-numbers-003 --- Clamp a signed adjustment to a two-sided tolerance

**question_id:** `lab-numbers-003`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Clamp a signed adjustment to a two-sided tolerance. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = Math.Clamp(x,-5,12);
```

**Answer**

The first result is `0`. The lower and upper bounds are inclusive and values inside the interval survive without modification.

**Real-world example**

```csharp
var x = 0;
var result = Math.Clamp(x,-5,12);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `1` gives `1`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `1` |
| `15` | `12` |
| `16` | `12` |
| `31` | `12` |
| `-9` | `-5` |
| `-2147483648` | `-5` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [Integer arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `Integer arithmetic, Clamp, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?

## lab-numbers-004 --- Find the nearest multiple of ten with ties away from zero

**question_id:** `lab-numbers-004`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the nearest multiple of ten with ties away from zero. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = Math.Round(x/10m,MidpointRounding.AwayFromZero)*10;
```

**Answer**

The first result is `0`. Decimal division preserves the midpoint and the explicit rounding policy removes dependence on the default even tie rule.

**Real-world example**

```csharp
var x = 0;
var result = Math.Round(x/10m,MidpointRounding.AwayFromZero)*10;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `15` gives `20`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `0` |
| `15` | `20` |
| `16` | `20` |
| `31` | `30` |
| `-9` | `-10` |
| `-2147483648` | `-2147483650` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [Integer arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `Integer arithmetic, Round, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?

## lab-numbers-005 --- Split seconds into signed whole minutes and a remainder

**question_id:** `lab-numbers-005`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Split seconds into signed whole minutes and a remainder. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = new[]{Math.DivRem(x,60,out int rem),rem};
```

**Answer**

The first result is `[0,0]`. The quotient truncates toward zero and the remainder keeps the dividend sign so recombination recovers the input.

**Real-world example**

```csharp
var x = 0;
var result = new[]{Math.DivRem(x,60,out int rem),rem};
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `[0,0]`. Changing only `x` to `1` gives `[0,1]`.

| Input `x` | Observed result |
|---|---|
| `0` | `[0,0]` |
| `1` | `[0,1]` |
| `15` | `[0,15]` |
| `16` | `[0,16]` |
| `31` | `[0,31]` |
| `-9` | `[0,-9]` |
| `-2147483648` | `[-35791394,-8]` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [Integer arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `Integer arithmetic, DivRem, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?

## lab-numbers-006 --- Compute a safe absolute magnitude including the smallest signed integer

**question_id:** `lab-numbers-006`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute a safe absolute magnitude including the smallest signed integer. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = Math.Abs((long)x);
```

**Answer**

The first result is `0`. Widening first creates space for the positive counterpart of the most negative 32-bit value.

**Real-world example**

```csharp
var x = 0;
var result = Math.Abs((long)x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `1` gives `1`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `1` |
| `15` | `15` |
| `16` | `16` |
| `31` | `31` |
| `-9` | `9` |
| `-2147483648` | `2147483648` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [Integer arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `Integer arithmetic, Abs, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?

## lab-numbers-007 --- Test whether a nonnegative reading is a perfect square

**question_id:** `lab-numbers-007`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Test whether a nonnegative reading is a perfect square. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = x>=0 && (long)Math.Sqrt(x)*(long)Math.Sqrt(x)==x;
```

**Answer**

The first result is `true`. The guard excludes negatives and squaring the truncated root verifies exactness for the 32-bit input domain.

**Real-world example**

```csharp
var x = 0;
var result = x>=0 && (long)Math.Sqrt(x)*(long)Math.Sqrt(x)==x;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `true`. Changing only `x` to `15` gives `false`.

| Input `x` | Observed result |
|---|---|
| `0` | `true` |
| `1` | `true` |
| `15` | `false` |
| `16` | `true` |
| `31` | `false` |
| `-9` | `false` |
| `-2147483648` | `false` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [C# bitwise operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/bitwise-and-shift-operators)

**Keywords:** `Integer arithmetic, Sqrt, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?

## lab-numbers-008 --- Find the next even integer strictly greater than a reading

**question_id:** `lab-numbers-008`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the next even integer strictly greater than a reading. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = ((long)x | 1)+1;
```

**Answer**

The first result is `2`. Setting the low bit chooses the adjacent odd value at or above the input and incrementing it produces the next even value.

**Real-world example**

```csharp
var x = 0;
var result = ((long)x | 1)+1;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `2`. Changing only `x` to `15` gives `16`.

| Input `x` | Observed result |
|---|---|
| `0` | `2` |
| `1` | `2` |
| `15` | `16` |
| `16` | `18` |
| `31` | `32` |
| `-9` | `-8` |
| `-2147483648` | `-2147483646` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [C# bitwise operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/bitwise-and-shift-operators)

**Keywords:** `Integer arithmetic, numbers, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?

## lab-numbers-009 --- Compute a triangular total without iterating over each row

**question_id:** `lab-numbers-009`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute a triangular total without iterating over each row. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = x<0 ? 0L : x*(x+1L)/2;
```

**Answer**

The first result is `0`. A widened product of consecutive integers is even and the chosen policy assigns zero to a negative row count.

**Real-world example**

```csharp
var x = 0;
var result = x<0 ? 0L : x*(x+1L)/2;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `1` gives `1`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `1` |
| `15` | `120` |
| `16` | `136` |
| `31` | `496` |
| `-9` | `0` |
| `-2147483648` | `0` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [Integer arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `Integer arithmetic, numbers, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?

## lab-numbers-010 --- Normalize a circular dial position to the interval zero through eleven

**question_id:** `lab-numbers-010`\
**topic_id:** `lab-numbers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Normalize a circular dial position to the interval zero through eleven. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = ((x%12)+12)%12;
```

**Answer**

The first result is `0`. The first remainder may be negative and the second wraps a corrected displacement into the valid dial range.

**Real-world example**

```csharp
var x = 0;
var result = ((x%12)+12)%12;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `1` gives `1`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `1` |
| `15` | `3` |
| `16` | `4` |
| `31` | `7` |
| `-9` | `3` |
| `-2147483648` | `4` |

**Boundary check** — Run the arithmetic near both signed limits. Check intermediate types because widening the final result cannot repair earlier overflow.

**Official documentation**

- [Integer arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `Integer arithmetic, numbers, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about integer arithmetic in this implementation?


## lab-numbers-incident-01 --- A storage counter becomes negative

**question_id:** `lab-numbers-incident-01`\
**topic_id:** `lab-numbers`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A storage counter becomes negative. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
long bytes = count * size;
```

**Answer**

**What happens.** `count * size` is evaluated as `int * int` and *then* converted to `long` for the assignment. When the product exceeds `int.MaxValue` (about 2.1 billion, so roughly 2 GB of bytes), it wraps around in unchecked arithmetic and becomes negative, and that negative number is what gets stored.

**Fix.** Widen *before* multiplying: `long bytes = (long)count * size;`. Casting one operand makes the multiplication happen in 64-bit arithmetic. Use `checked(...)` if an overflow should throw rather than wrap.

**Watch for.** `(long)(count * size)` is the same bug, since the cast comes after the overflow. The same problem affects `int` sums in LINQ (`Sum` on ints throws `OverflowException`, which at least fails loudly). The regression test: `count = 50_000`, `size = 100_000` gives `5_000_000_000`, not a negative number.

**Real-world example** — corrected fragment

```text
long bytes = (long)count * size;
```

**Regression check** — Multiply 50000 by 50000. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Arithmetic operators: integer overflow](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/arithmetic-operators#integer-arithmetic-overflow)

**Keywords:** `Integer arithmetic exercises, scenario, becomes, negative`

**Follow-ups:**

- What changes if both factors are long values?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Bit operations exercises
**topic_id:** `lab-bits`
**priority:** `Strong`

## lab-bits-001 --- Count enabled feature switches in a flag mask

**question_id:** `lab-bits-001`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count enabled feature switches in a flag mask. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = BitOperations.PopCount((uint)x);
```

**Answer**

The first result is `0`. The population count measures set positions independently of their numeric weights.

**Real-world example**

```csharp
var x = 0;
var result = BitOperations.PopCount((uint)x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `1` gives `1`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `1` |
| `8` | `1` |
| `15` | `4` |
| `128` | `1` |
| `255` | `8` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, PopCount, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?

## lab-bits-002 --- Locate the lowest enabled bit with a defined empty-mask result

**question_id:** `lab-bits-002`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Locate the lowest enabled bit with a defined empty-mask result. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = BitOperations.TrailingZeroCount((uint)x);
```

**Answer**

The first result is `32`. Trailing zeros count positions before the first set bit and an all-zero uint returns its full width.

**Real-world example**

```csharp
var x = 0;
var result = BitOperations.TrailingZeroCount((uint)x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `32`. Changing only `x` to `1` gives `0`.

| Input `x` | Observed result |
|---|---|
| `0` | `32` |
| `1` | `0` |
| `8` | `3` |
| `15` | `0` |
| `128` | `7` |
| `255` | `0` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, TrailingZeroCount, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?

## lab-bits-003 --- Find the shortest positive bit width for displaying an unsigned value

**question_id:** `lab-bits-003`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the shortest positive bit width for displaying an unsigned value. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = Math.Max(1,32-BitOperations.LeadingZeroCount((uint)x));
```

**Answer**

The first result is `1`. Subtracting unused high bits yields the significant length and the display still needs one digit for zero.

**Real-world example**

```csharp
var x = 0;
var result = Math.Max(1,32-BitOperations.LeadingZeroCount((uint)x));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `1`. Changing only `x` to `8` gives `4`.

| Input `x` | Observed result |
|---|---|
| `0` | `1` |
| `1` | `1` |
| `8` | `4` |
| `15` | `4` |
| `128` | `8` |
| `255` | `8` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, Max, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?

## lab-bits-004 --- Round buffer capacity to the smallest covering power of two

**question_id:** `lab-bits-004`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Round buffer capacity to the smallest covering power of two. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = BitOperations.RoundUpToPowerOf2((uint)x);
```

**Answer**

The first result is `0`. Already aligned capacities are retained and zero is a special result that callers must handle before allocation.

**Real-world example**

```csharp
var x = 0;
var result = BitOperations.RoundUpToPowerOf2((uint)x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `1` gives `1`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `1` |
| `8` | `8` |
| `15` | `16` |
| `128` | `128` |
| `255` | `256` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, bits, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?

## lab-bits-005 --- Check whether exactly one channel is selected

**question_id:** `lab-bits-005`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Check whether exactly one channel is selected. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = BitOperations.IsPow2(x);
```

**Answer**

The first result is `false`. Only positive powers of two have one set bit and the API rejects an empty selection.

**Real-world example**

```csharp
var x = 0;
var result = BitOperations.IsPow2(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `false`. Changing only `x` to `1` gives `true`.

| Input `x` | Observed result |
|---|---|
| `0` | `false` |
| `1` | `true` |
| `8` | `true` |
| `15` | `false` |
| `128` | `true` |
| `255` | `false` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, bits, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?

## lab-bits-006 --- Move the low bit into the top position of a 32-bit register

**question_id:** `lab-bits-006`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Move the low bit into the top position of a 32-bit register. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = BitOperations.RotateRight((uint)x,1);
```

**Answer**

The first result is `0`. A rotation retains the bit shifted out of the low end and reintroduces it at the opposite end.

**Real-world example**

```csharp
var x = 0;
var result = BitOperations.RotateRight((uint)x,1);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `1` gives `2147483648`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `2147483648` |
| `8` | `4` |
| `15` | `2147483655` |
| `128` | `64` |
| `255` | `2147483775` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, RotateRight, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?

## lab-bits-007 --- Enumerate enabled positions in an eight-bit permission display

**question_id:** `lab-bits-007`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Enumerate enabled positions in an eight-bit permission display. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = Enumerable.Range(0,8).Where(i => (x & (1<<i))!=0);
```

**Answer**

The first result is `[]`. Each candidate mask isolates one position and the ascending range defines output order.

**Real-world example**

```csharp
var x = 0;
var result = Enumerable.Range(0,8).Where(i => (x & (1<<i))!=0);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `[]`. Changing only `x` to `1` gives `[0]`.

| Input `x` | Observed result |
|---|---|
| `0` | `[]` |
| `1` | `[0]` |
| `8` | `[3]` |
| `15` | `[0,1,2,3]` |
| `128` | `[7]` |
| `255` | `[0,1,2,3,4,5,6,7]` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, Range, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?

## lab-bits-008 --- Clear just the lowest active flag

**question_id:** `lab-bits-008`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Clear just the lowest active flag. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = x & (x-1);
```

**Answer**

The first result is `0`. Subtracting one flips the lowest set bit and the trailing zeros, and the intersection preserves only higher set positions.

**Real-world example**

```csharp
var x = 0;
var result = x & (x-1);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `15` gives `14`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `0` |
| `8` | `0` |
| `15` | `14` |
| `128` | `0` |
| `255` | `254` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, bits, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?

## lab-bits-009 --- Count bit changes needed to turn one status byte into 85

**question_id:** `lab-bits-009`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count bit changes needed to turn one status byte into 85. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = BitOperations.PopCount((uint)(x^85));
```

**Answer**

The first result is `4`. Exclusive OR sets precisely the positions where the two masks disagree so counting them gives the Hamming distance.

**Real-world example**

```csharp
var x = 0;
var result = BitOperations.PopCount((uint)(x^85));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `4`. Changing only `x` to `1` gives `3`.

| Input `x` | Observed result |
|---|---|
| `0` | `4` |
| `1` | `3` |
| `8` | `5` |
| `15` | `4` |
| `128` | `5` |
| `255` | `4` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, PopCount, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?

## lab-bits-010 --- Reverse byte order for a 32-bit numeric field

**question_id:** `lab-bits-010`\
**topic_id:** `lab-bits`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Reverse byte order for a 32-bit numeric field. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = BinaryPrimitives.ReverseEndianness((uint)x);
```

**Answer**

The first result is `0`. Reversing four bytes relocates the least significant byte to the high end without reversing bits inside a byte.

**Real-world example**

```csharp
var x = 0;
var result = BinaryPrimitives.ReverseEndianness((uint)x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = 0`, the result is `0`. Changing only `x` to `1` gives `16777216`.

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `16777216` |
| `8` | `134217728` |
| `15` | `251658240` |
| `128` | `2147483648` |
| `255` | `4278190080` |

**Boundary check** — Inspect the highest bit of a negative value. Arithmetic right shift extends the sign while logical right shift inserts zeros.

**Official documentation**

- [BinaryPrimitives](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives)
- [Bit operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.numerics.bitoperations)

**Keywords:** `Bit operations, ReverseEndianness, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about bit operations in this implementation?


## lab-bits-incident-01 --- A permissions check accepts partial access

**question_id:** `lab-bits-incident-01`\
**topic_id:** `lab-bits`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A permissions check accepts partial access. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
(flags & required) != 0
```

**Answer**

**What happens.** `(flags & required) != 0` is true if the user has *any* of the required bits. An operation that needs `Read | Write` is allowed for a user with only `Read`. And if `required` is 0 by mistake, the check fails closed for everyone, while `HasFlag(0)` style checks would pass for everyone.

**Fix.** Require every requested bit: `(flags & required) == required`, and reject an empty requirement explicitly (`required != 0 && ...`), since "no permission needed" should be a deliberate decision, not a default. For `[Flags]` enums, `flags.HasFlag(required)` checks all bits but returns true for 0.

**Watch for.** Decide on "any of" vs "all of" semantics and name the methods accordingly (`HasAll`, `HasAny`). Don't let callers pass permission flags in a request. The regression test: flags `Read` with required `Read | Write` is denied, flags `Read | Write` is allowed, and required `0` is rejected.

**Real-world example** — corrected fragment

```text
required != 0 && (flags & required) == required
```

**Regression check** — Request read plus write with only read granted. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Bitwise and shift operators](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/operators/bitwise-and-shift-operators)
- [Enumeration types as bit flags](https://learn.microsoft.com/en-us/dotnet/csharp/language-reference/builtin-types/enum#enumeration-types-as-bit-flags)

**Keywords:** `Bit operations exercises, scenario, partial, access`

**Follow-ups:**

- What changes if the flags include an unknown bit?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Binary data exercises
**topic_id:** `lab-binary`
**priority:** `Strong`

## lab-binary-001 --- Decode a signed network-order integer from four hex bytes

**question_id:** `lab-binary-001`\
**topic_id:** `lab-binary`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Decode a signed network-order integer from four hex bytes. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "00010203";
var result = BinaryPrimitives.ReadInt32BigEndian(Convert.FromHexString(x));
```

**Answer**

The first result is `66051`. A network integer starts with its most significant byte and the top bit determines the sign.

**Real-world example**

```csharp
var x = "00010203";
var result = BinaryPrimitives.ReadInt32BigEndian(Convert.FromHexString(x));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "00010203"`, the result is `66051`. Changing only `x` to `"FF00AA55"` gives `-16733611`.

| Input `x` | Observed result |
|---|---|
| `"00010203"` | `66051` |
| `"FF00AA55"` | `-16733611` |
| `"7FFFFFFF"` | `2147483647` |
| `"80000000"` | `-2147483648` |

**Boundary check** — Compare a known byte pattern with a reversed copy. Encoding and decoding with the same incorrect byte order can conceal a protocol bug.

**Official documentation**

- [BinaryPrimitives](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives)
- [Binary data on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.convert)

**Keywords:** `Binary data, FromHexString, C#`

**Follow-ups:**

- Which step determines the result for `"FF00AA55"`?
- What input would expose an incorrect assumption about binary data in this implementation?

## lab-binary-002 --- Interpret the first two bytes as a little-endian unsigned length

**question_id:** `lab-binary-002`\
**topic_id:** `lab-binary`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Interpret the first two bytes as a little-endian unsigned length. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "00010203";
var result = BinaryPrimitives.ReadUInt16LittleEndian(Convert.FromHexString(x));
```

**Answer**

The first result is `256`. The first byte contributes the low eight bits while the unsigned result permits values above the signed 16-bit maximum.

**Real-world example**

```csharp
var x = "00010203";
var result = BinaryPrimitives.ReadUInt16LittleEndian(Convert.FromHexString(x));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "00010203"`, the result is `256`. Changing only `x` to `"FF00AA55"` gives `255`.

| Input `x` | Observed result |
|---|---|
| `"00010203"` | `256` |
| `"FF00AA55"` | `255` |
| `"7FFFFFFF"` | `65407` |
| `"80000000"` | `128` |

**Boundary check** — Compare a known byte pattern with a reversed copy. Encoding and decoding with the same incorrect byte order can conceal a protocol bug.

**Official documentation**

- [BinaryPrimitives](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives)
- [Binary data on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.convert)

**Keywords:** `Binary data, FromHexString, C#`

**Follow-ups:**

- Which step determines the result for `"FF00AA55"`?
- What input would expose an incorrect assumption about binary data in this implementation?

## lab-binary-003 --- Build a colon-separated hardware address fragment

**question_id:** `lab-binary-003`\
**topic_id:** `lab-binary`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Build a colon-separated hardware address fragment. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "00010203";
var result = BitConverter.ToString(Convert.FromHexString(x)).Replace('-',':');
```

**Answer**

The first result is `"00:01:02:03"`. BitConverter preserves byte order and gives each byte two hexadecimal digits including leading zeros.

**Real-world example**

```csharp
var x = "00010203";
var result = BitConverter.ToString(Convert.FromHexString(x)).Replace('-',':');
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 8 Unicode code points and the displayed result contains 11. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"00010203"` | `"00:01:02:03"` |
| `"FF00AA55"` | `"FF:00:AA:55"` |
| `"7FFFFFFF"` | `"7F:FF:FF:FF"` |
| `"80000000"` | `"80:00:00:00"` |

**Boundary check** — Compare a known byte pattern with a reversed copy. Encoding and decoding with the same incorrect byte order can conceal a protocol bug.

**Official documentation**

- [Binary data on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.convert)

**Keywords:** `Binary data, Replace, C#`

**Follow-ups:**

- Which step determines the result for `"FF00AA55"`?
- What input would expose an incorrect assumption about binary data in this implementation?

## lab-binary-004 --- Compute an XOR check byte over a packet

**question_id:** `lab-binary-004`\
**topic_id:** `lab-binary`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute an XOR check byte over a packet. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "00010203";
var result = Convert.FromHexString(x).Aggregate(0,(a,b) => a^b);
```

**Answer**

The first result is `0`. Each byte toggles the corresponding accumulator bits and equal pairs cancel so this detects only limited accidental changes.

**Real-world example**

```csharp
var x = "00010203";
var result = Convert.FromHexString(x).Aggregate(0,(a,b) => a^b);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "00010203"`, the result is `0`. Changing only `x` to `"7FFFFFFF"` gives `128`.

| Input `x` | Observed result |
|---|---|
| `"00010203"` | `0` |
| `"FF00AA55"` | `0` |
| `"7FFFFFFF"` | `128` |
| `"80000000"` | `128` |

**Boundary check** — Compare a known byte pattern with a reversed copy. Encoding and decoding with the same incorrect byte order can conceal a protocol bug.

**Official documentation**

- [Binary data on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.convert)

**Keywords:** `Binary data, Aggregate, C#`

**Follow-ups:**

- Which step determines the result for `"FF00AA55"`?
- What input would expose an incorrect assumption about binary data in this implementation?

## lab-binary-005 --- Split a packet header into two four-bit fields

**question_id:** `lab-binary-005`\
**topic_id:** `lab-binary`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Split a packet header into two four-bit fields. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "00010203";
var result = new[]{Convert.FromHexString(x)[0]>>4,Convert.FromHexString(x)[0]&15};
```

**Answer**

The first result is `[0,0]`. Right shift extracts the high nibble while a four-bit mask keeps the low one.

**Real-world example**

```csharp
var x = "00010203";
var result = new[]{Convert.FromHexString(x)[0]>>4,Convert.FromHexString(x)[0]&15};
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "00010203"`, the result is `[0,0]`. Changing only `x` to `"FF00AA55"` gives `[15,15]`.

| Input `x` | Observed result |
|---|---|
| `"00010203"` | `[0,0]` |
| `"FF00AA55"` | `[15,15]` |
| `"7FFFFFFF"` | `[7,15]` |
| `"80000000"` | `[8,0]` |

**Boundary check** — Compare a known byte pattern with a reversed copy. Encoding and decoding with the same incorrect byte order can conceal a protocol bug.

**Official documentation**

- [Binary data on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.convert)

**Keywords:** `Binary data, FromHexString, C#`

**Follow-ups:**

- Which step determines the result for `"FF00AA55"`?
- What input would expose an incorrect assumption about binary data in this implementation?


## lab-binary-incident-01 --- A network length of 256 becomes 1

**question_id:** `lab-binary-incident-01`\
**topic_id:** `lab-binary`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A network length of 256 becomes 1. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
BitConverter.ToUInt16(bytes,0)
```

**Answer**

**What happens.** The protocol sends 256 as the bytes `01 00` in network (big-endian) order. `BitConverter.ToUInt16` uses the machine's byte order, which is little-endian on x86 and ARM, so it reads the bytes as `00 01` = 1. Every length field is wrong, and the parser reads the wrong number of bytes after it.

**Fix.** State the wire byte order explicitly: `BinaryPrimitives.ReadUInt16BigEndian(bytes)` (and the `Write...BigEndian` methods when sending). They work on spans, don't allocate, and give the same result on every platform.

**Watch for.** Validate length fields against the remaining buffer and a maximum before using them, since a malformed or malicious frame can claim a huge length. `BinaryReader` is always little-endian. The regression test: bytes `[0x01, 0x00]` decode to 256, and `[0x00, 0x01]` to 1.

**Real-world example** — corrected fragment

```text
BinaryPrimitives.ReadUInt16BigEndian(bytes)
```

**Regression check** — Decode bytes 01 00. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [BinaryPrimitives](https://learn.microsoft.com/en-us/dotnet/api/system.buffers.binary.binaryprimitives)

**Keywords:** `Binary data exercises, scenario, length, becomes`

**Follow-ups:**

- What changes if only one byte arrives?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Decimal arithmetic exercises
**topic_id:** `lab-decimal`
**priority:** `Strong`

## lab-decimal-001 --- Round a unit price to cents using the even-neighbor rule

**question_id:** `lab-decimal-001`\
**topic_id:** `lab-decimal`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Round a unit price to cents using the even-neighbor rule. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "12.345";
var result = decimal.Round(decimal.Parse(x),2,MidpointRounding.ToEven);
```

**Answer**

The first result is `12.34`. At an exact midpoint the retained hundredths digit becomes even and consecutive ties can round in opposite directions.

**Real-world example**

```csharp
var x = "12.345";
var result = decimal.Round(decimal.Parse(x),2,MidpointRounding.ToEven);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "12.345"`, the result is `12.34`. Changing only `x` to `"12.355"` gives `12.36`.

| Input `x` | Observed result |
|---|---|
| `"12.345"` | `12.34` |
| `"12.355"` | `12.36` |
| `"-1.225"` | `-1.22` |
| `"0"` | `0` |
| `"1234.00"` | `1234.00` |

**Boundary check** — Use a midpoint and specify the rounding convention. Rounding line items independently can produce a different total from rounding once at checkout.

**Official documentation**

- [Decimal arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.decimal)

**Keywords:** `Decimal arithmetic, Round, C#`

**Follow-ups:**

- Which step determines the result for `"12.355"`?
- What input would expose an incorrect assumption about decimal arithmetic in this implementation?

## lab-decimal-002 --- Find the signed fractional part of a monetary amount

**question_id:** `lab-decimal-002`\
**topic_id:** `lab-decimal`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the signed fractional part of a monetary amount. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "12.345";
var result = decimal.Parse(x)-decimal.Truncate(decimal.Parse(x));
```

**Answer**

The first result is `0.345`. Truncation discards digits toward zero and leaves the fractional difference with the original sign.

**Real-world example**

```csharp
var x = "12.345";
var result = decimal.Parse(x)-decimal.Truncate(decimal.Parse(x));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "12.345"`, the result is `0.345`. Changing only `x` to `"12.355"` gives `0.355`.

| Input `x` | Observed result |
|---|---|
| `"12.345"` | `0.345` |
| `"12.355"` | `0.355` |
| `"-1.225"` | `-0.225` |
| `"0"` | `0` |
| `"1234.00"` | `0.00` |

**Boundary check** — Use a midpoint and specify the rounding convention. Rounding line items independently can produce a different total from rounding once at checkout.

**Official documentation**

- [Decimal arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.decimal)

**Keywords:** `Decimal arithmetic, Truncate, C#`

**Follow-ups:**

- Which step determines the result for `"12.355"`?
- What input would expose an incorrect assumption about decimal arithmetic in this implementation?

## lab-decimal-003 --- Determine the stored decimal scale including trailing zeros

**question_id:** `lab-decimal-003`\
**topic_id:** `lab-decimal`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Determine the stored decimal scale including trailing zeros. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "12.345";
var result = decimal.Parse(x).Scale;
```

**Answer**

The first result is `3`. The scale counts decimal places in the representation even when two decimal values compare numerically equal.

**Real-world example**

```csharp
var x = "12.345";
var result = decimal.Parse(x).Scale;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "12.345"`, the result is `3`. Changing only `x` to `"0"` gives `0`.

| Input `x` | Observed result |
|---|---|
| `"12.345"` | `3` |
| `"12.355"` | `3` |
| `"-1.225"` | `3` |
| `"0"` | `0` |
| `"1234.00"` | `2` |

**Boundary check** — Use a midpoint and specify the rounding convention. Rounding line items independently can produce a different total from rounding once at checkout.

**Official documentation**

- [Decimal arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.decimal)

**Keywords:** `Decimal arithmetic, Parse, C#`

**Follow-ups:**

- Which step determines the result for `"12.355"`?
- What input would expose an incorrect assumption about decimal arithmetic in this implementation?

## lab-decimal-004 --- Compute a whole-cent ceiling for amounts with fractional cents

**question_id:** `lab-decimal-004`\
**topic_id:** `lab-decimal`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compute a whole-cent ceiling for amounts with fractional cents. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "12.345";
var result = decimal.Ceiling(decimal.Parse(x)*100m);
```

**Answer**

The first result is `1235`. Ceiling moves toward positive infinity so a negative adjustment with fractional cents becomes less negative.

**Real-world example**

```csharp
var x = "12.345";
var result = decimal.Ceiling(decimal.Parse(x)*100m);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "12.345"`, the result is `1235`. Changing only `x` to `"12.355"` gives `1236`.

| Input `x` | Observed result |
|---|---|
| `"12.345"` | `1235` |
| `"12.355"` | `1236` |
| `"-1.225"` | `-122` |
| `"0"` | `0` |
| `"1234.00"` | `123400` |

**Boundary check** — Use a midpoint and specify the rounding convention. Rounding line items independently can produce a different total from rounding once at checkout.

**Official documentation**

- [Decimal arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.decimal)

**Keywords:** `Decimal arithmetic, Ceiling, C#`

**Follow-ups:**

- Which step determines the result for `"12.355"`?
- What input would expose an incorrect assumption about decimal arithmetic in this implementation?

## lab-decimal-005 --- Format a signed ledger entry with parentheses for credits

**question_id:** `lab-decimal-005`\
**topic_id:** `lab-decimal`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Format a signed ledger entry with parentheses for credits. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "12.345";
var result = decimal.Parse(x).ToString("#,##0.00;(#,##0.00);'zero'",CultureInfo.InvariantCulture);
```

**Answer**

The first result is `"12.35"`. The three sections specify positive, negative and zero presentation separately without changing the underlying amount.

**Real-world example**

```csharp
var x = "12.345";
var result = decimal.Parse(x).ToString("#,##0.00;(#,##0.00);'zero'",CultureInfo.InvariantCulture);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 6 Unicode code points and the displayed result contains 5. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"12.345"` | `"12.35"` |
| `"12.355"` | `"12.36"` |
| `"-1.225"` | `"(1.23)"` |
| `"0"` | `"zero"` |
| `"1234.00"` | `"1,234.00"` |

**Boundary check** — Use a midpoint and specify the rounding convention. Rounding line items independently can produce a different total from rounding once at checkout.

**Official documentation**

- [Decimal arithmetic on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.decimal)

**Keywords:** `Decimal arithmetic, Parse, C#`

**Follow-ups:**

- Which step determines the result for `"12.355"`?
- What input would expose an incorrect assumption about decimal arithmetic in this implementation?


## lab-decimal-incident-01 --- A receipt rounds 2.345 down

**question_id:** `lab-decimal-incident-01`\
**topic_id:** `lab-decimal`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A receipt rounds 2.345 down. The billing contract requires rounding midpoint values away from zero. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
Math.Round(2.345m,2)
```

**Answer**

**What happens.** `Math.Round(decimal, int)` uses `MidpointRounding.ToEven` by default (banker's rounding): an exact midpoint rounds to the even neighbour. `2.345` is exactly halfway between `2.34` and `2.35`, and 4 is even, so it becomes `2.34`. The billing contract requires `2.35`.

**Fix.** Pass the rule the contract specifies: `Math.Round(2.345m, 2, MidpointRounding.AwayFromZero)` gives `2.35` (and `-2.345` gives `-2.35`). Put the rounding rule in one helper so every calculation uses it.

**Watch for.** Use `decimal`, not `double`, for money: `2.345` can't be represented exactly as a double, so it may round down regardless of the mode. Decide *when* to round (per line or on the total), since the results differ. The regression test: `2.345` becomes `2.35`, `2.344` becomes `2.34`, and `-2.345` becomes `-2.35`.

**Real-world example** — corrected fragment

```text
Math.Round(2.345m,2,MidpointRounding.AwayFromZero)
```

**Regression check** — Assert both positive and negative midpoints.

**Worked check.** At two decimal places 2.345 is halfway. The even neighbor is 2.34 and rounding away from zero yields 2.35.

**Official documentation**

- [Math.Round](https://learn.microsoft.com/en-us/dotnet/api/system.math.round)
- [MidpointRounding](https://learn.microsoft.com/en-us/dotnet/api/system.midpointrounding)

**Keywords:** `Decimal arithmetic exercises, scenario, rounds, down`

**Follow-ups:**

- What changes if tax is rounded per invoice instead of per line?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- JSON DOM exercises
**topic_id:** `lab-json`
**priority:** `Strong`

## lab-json-001 --- Distinguish a numeric identifier from a quoted identifier without coercion

**question_id:** `lab-json-001`\
**topic_id:** `lab-json`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Distinguish a numeric identifier from a quoted identifier without coercion. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).TryGetProperty("id",out var id) ? id.ValueKind.ToString() : "absent";
```

**Answer**

The first result is `"Number"`. TryGetProperty separates a missing key from an explicit null and ValueKind retains the original JSON token type.

**Real-world example**

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).TryGetProperty("id",out var id) ? id.ValueKind.ToString() : "absent";
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 25 Unicode code points and the displayed result contains 6. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"{\"id\":7,\"tags\":[\"x\",\"y\"]}"` | `"Number"` |
| `"{\"id\":null}"` | `"Null"` |
| `"{\"id\":\"09\",\"tags\":[]}"` | `"String"` |
| `"{}"` | `"absent"` |

**Boundary check** — Compare a missing property with an explicit JSON null. Test the value kind before using a typed accessor.

**Official documentation**

- [JsonSerializer](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializer)
- [JSON DOM on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonelement)

**Keywords:** `JSON DOM, TryGetProperty, C#`

**Follow-ups:**

- Which step determines the result for `"{\"id\":null}"`?
- What input would expose an incorrect assumption about json dom in this implementation?

## lab-json-002 --- Count the number of top-level properties in a JSON object

**question_id:** `lab-json-002`\
**topic_id:** `lab-json`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count the number of top-level properties in a JSON object. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).EnumerateObject().Count();
```

**Answer**

The first result is `2`. Enumerating the object yields immediate property entries without descending into nested arrays.

**Real-world example**

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).EnumerateObject().Count();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}"`, the result is `2`. Changing only `x` to `"{\"id\":null}"` gives `1`.

| Input `x` | Observed result |
|---|---|
| `"{\"id\":7,\"tags\":[\"x\",\"y\"]}"` | `2` |
| `"{\"id\":null}"` | `1` |
| `"{\"id\":\"09\",\"tags\":[]}"` | `2` |
| `"{}"` | `0` |

**Boundary check** — Compare a missing property with an explicit JSON null. Test the value kind before using a typed accessor.

**Official documentation**

- [JsonSerializer](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializer)
- [JSON DOM on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonelement)

**Keywords:** `JSON DOM, EnumerateObject, C#`

**Follow-ups:**

- Which step determines the result for `"{\"id\":null}"`?
- What input would expose an incorrect assumption about json dom in this implementation?

## lab-json-003 --- Read an optional JSON array length without treating absence as an empty array

**question_id:** `lab-json-003`\
**topic_id:** `lab-json`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Read an optional JSON array length without treating absence as an empty array. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).TryGetProperty("tags",out var tags) && tags.ValueKind==JsonValueKind.Array ? tags.GetArrayLength() : -1;
```

**Answer**

The first result is `2`. Checking the token kind prevents calling an array accessor on a scalar and the negative sentinel preserves missing information.

**Real-world example**

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).TryGetProperty("tags",out var tags) && tags.ValueKind==JsonValueKind.Array ? tags.GetArrayLength() : -1;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}"`, the result is `2`. Changing only `x` to `"{\"id\":null}"` gives `-1`.

| Input `x` | Observed result |
|---|---|
| `"{\"id\":7,\"tags\":[\"x\",\"y\"]}"` | `2` |
| `"{\"id\":null}"` | `-1` |
| `"{\"id\":\"09\",\"tags\":[]}"` | `0` |
| `"{}"` | `-1` |

**Boundary check** — Compare a missing property with an explicit JSON null. Test the value kind before using a typed accessor.

**Official documentation**

- [JsonSerializer](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializer)
- [JSON DOM on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonelement)

**Keywords:** `JSON DOM, TryGetProperty, C#`

**Follow-ups:**

- Which step determines the result for `"{\"id\":null}"`?
- What input would expose an incorrect assumption about json dom in this implementation?

## lab-json-004 --- Collect property names whose JSON values are explicitly null

**question_id:** `lab-json-004`\
**topic_id:** `lab-json`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Collect property names whose JSON values are explicitly null. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).EnumerateObject().Where(p => p.Value.ValueKind==JsonValueKind.Null).Select(p => p.Name);
```

**Answer**

The first result is `[]`. Only properties present in the payload are visited and explicit nulls remain visible to the DOM.

**Real-world example**

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).EnumerateObject().Where(p => p.Value.ValueKind==JsonValueKind.Null).Select(p => p.Name);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}"`, the result is `[]`. Changing only `x` to `"{\"id\":null}"` gives `["id"]`.

| Input `x` | Observed result |
|---|---|
| `"{\"id\":7,\"tags\":[\"x\",\"y\"]}"` | `[]` |
| `"{\"id\":null}"` | `["id"]` |
| `"{\"id\":\"09\",\"tags\":[]}"` | `[]` |
| `"{}"` | `[]` |

**Boundary check** — Compare a missing property with an explicit JSON null. Test the value kind before using a typed accessor.

**Official documentation**

- [JsonSerializer](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializer)
- [JSON DOM on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonelement)

**Keywords:** `JSON DOM, EnumerateObject, C#`

**Follow-ups:**

- Which step determines the result for `"{\"id\":null}"`?
- What input would expose an incorrect assumption about json dom in this implementation?

## lab-json-005 --- Extract the raw JSON representation of each field for a patch preview

**question_id:** `lab-json-005`\
**topic_id:** `lab-json`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Extract the raw JSON representation of each field for a patch preview. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).EnumerateObject().ToDictionary(p => p.Name,p => p.Value.GetRawText());
```

**Answer**

The first result is `{"id":"7","tags":"[\"x\",\"y\"]"}`. Raw text preserves quotes around strings and nested structure, while a dictionary requires unique field names.

**Real-world example**

```csharp
var x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}";
var result = JsonSerializer.Deserialize<JsonElement>(x).EnumerateObject().ToDictionary(p => p.Name,p => p.Value.GetRawText());
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "{\"id\":7,\"tags\":[\"x\",\"y\"]}"`, the result is `{"id":"7","tags":"[\"x\",\"y\"]"}`. Changing only `x` to `"{\"id\":null}"` gives `{"id":"null"}`.

| Input `x` | Observed result |
|---|---|
| `"{\"id\":7,\"tags\":[\"x\",\"y\"]}"` | `{"id":"7","tags":"[\"x\",\"y\"]"}` |
| `"{\"id\":null}"` | `{"id":"null"}` |
| `"{\"id\":\"09\",\"tags\":[]}"` | `{"id":"\"09\"","tags":"[]"}` |
| `"{}"` | `{}` |

**Boundary check** — Compare a missing property with an explicit JSON null. Test the value kind before using a typed accessor.

**Official documentation**

- [JsonSerializer](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializer)
- [JSON DOM on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonelement)

**Keywords:** `JSON DOM, EnumerateObject, C#`

**Follow-ups:**

- Which step determines the result for `"{\"id\":null}"`?
- What input would expose an incorrect assumption about json dom in this implementation?


## lab-json-incident-01 --- A returned JSON element throws after parsing

**question_id:** `lab-json-incident-01`\
**topic_id:** `lab-json`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A returned JSON element throws after parsing. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```javascript
using var doc = JsonDocument.Parse(json); return doc.RootElement;
```

**Answer**

**What happens.** `JsonDocument` rents pooled buffers to hold the parsed data, and `JsonElement` is a lightweight view into them. The `using` disposes the document when the method returns, returning the buffers to the pool, so the returned `RootElement` points at released memory. Using it throws `ObjectDisposedException`, or reads garbage if the memory is reused.

**Fix.** Call `doc.RootElement.Clone()` to get an element that owns its own copy of the data and outlives the document. In .NET 6+ you can also use `JsonElement.ParseValue(ref reader)`, `JsonSerializer.Deserialize<JsonElement>(json)`, or `JsonNode` when you need a mutable or long-lived tree.

**Watch for.** Cloning copies the data, so for large documents it is better to deserialize into a typed object or keep the document alive in a `using` scope for exactly as long as you need it. The regression test: return the element from the method and assert `GetProperty("id").GetInt32()` works afterwards.

**Real-world example** — corrected fragment

```javascript
using var doc = JsonDocument.Parse(json); return doc.RootElement.Clone();
```

**Regression check** — Access nested properties after the method returns.

**Worked check.** Dispose the document before reading the returned element. A detached copy should remain usable.

**Official documentation**

- [JsonElement.Clone](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonelement.clone)
- [Use a JSON DOM (JsonDocument)](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/use-dom)

**Keywords:** `JSON DOM exercises, scenario, after, parsing`

**Follow-ups:**

- What changes if the element must outlive a pooled buffer?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- LINQ to XML exercises
**topic_id:** `lab-xml`
**priority:** `Strong`

## lab-xml-001 --- Select only direct child item values in a catalog

**question_id:** `lab-xml-001`\
**topic_id:** `lab-xml`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Select only direct child item values in a catalog. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = XElement.Parse(x).Elements("item").Select(e => e.Value);
```

**Answer**

The first result is `["A","B"]`. Elements limits traversal to one level so entries below a grouping node are deliberately excluded.

**Real-world example**

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = XElement.Parse(x).Elements("item").Select(e => e.Value);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "<r><item id='1'>A</item><item>B</item></r>"`, the result is `["A","B"]`. Changing only `x` to `"<r><group><item id='2'>C</item></group></r>"` gives `[]`.

| Input `x` | Observed result |
|---|---|
| `"<r><item id='1'>A</item><item>B</item></r>"` | `["A","B"]` |
| `"<r><group><item id='2'>C</item></group></r>"` | `[]` |
| `"<r/>"` | `[]` |

**Boundary check** — Add a default namespace to the input. Matching by local text alone can merge elements from unrelated vocabularies.

**Official documentation**

- [LINQ to XML on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.xml.linq.xelement)

**Keywords:** `LINQ to XML, Elements, C#`

**Follow-ups:**

- Which step determines the result for `"<r><group><item id='2'>C</item></group></r>"`?
- What input would expose an incorrect assumption about linq to xml in this implementation?

## lab-xml-002 --- Read all descendant item identifiers with a default for absent attributes

**question_id:** `lab-xml-002`\
**topic_id:** `lab-xml`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Read all descendant item identifiers with a default for absent attributes. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = XElement.Parse(x).Descendants("item").Select(e => (int?)e.Attribute("id") ?? -1);
```

**Answer**

The first result is `[1,-1]`. A nullable attribute conversion handles missing attributes while malformed numeric text still requires validation.

**Real-world example**

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = XElement.Parse(x).Descendants("item").Select(e => (int?)e.Attribute("id") ?? -1);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "<r><item id='1'>A</item><item>B</item></r>"`, the result is `[1,-1]`. Changing only `x` to `"<r><group><item id='2'>C</item></group></r>"` gives `[2]`.

| Input `x` | Observed result |
|---|---|
| `"<r><item id='1'>A</item><item>B</item></r>"` | `[1,-1]` |
| `"<r><group><item id='2'>C</item></group></r>"` | `[2]` |
| `"<r/>"` | `[]` |

**Boundary check** — Add a default namespace to the input. Matching by local text alone can merge elements from unrelated vocabularies.

**Official documentation**

- [LINQ to XML on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.xml.linq.xelement)

**Keywords:** `LINQ to XML, Descendants, C#`

**Follow-ups:**

- Which step determines the result for `"<r><group><item id='2'>C</item></group></r>"`?
- What input would expose an incorrect assumption about linq to xml in this implementation?

## lab-xml-003 --- Produce a flattened breadcrumb of element names in document order

**question_id:** `lab-xml-003`\
**topic_id:** `lab-xml`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Produce a flattened breadcrumb of element names in document order. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = string.Join("/",XElement.Parse(x).DescendantsAndSelf().Select(e => e.Name.LocalName));
```

**Answer**

The first result is `"r/item/item"`. DescendantsAndSelf includes the root and enumerates descendants in document order, discarding namespace prefixes here.

**Real-world example**

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = string.Join("/",XElement.Parse(x).DescendantsAndSelf().Select(e => e.Name.LocalName));
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "<r><item id='1'>A</item><item>B</item></r>"`, the result is `"r/item/item"`. Changing only `x` to `"<r><group><item id='2'>C</item></group></r>"` gives `"r/group/item"`.

| Input `x` | Observed result |
|---|---|
| `"<r><item id='1'>A</item><item>B</item></r>"` | `"r/item/item"` |
| `"<r><group><item id='2'>C</item></group></r>"` | `"r/group/item"` |
| `"<r/>"` | `"r"` |

**Boundary check** — Add a default namespace to the input. Matching by local text alone can merge elements from unrelated vocabularies.

**Official documentation**

- [LINQ to XML on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.xml.linq.xelement)

**Keywords:** `LINQ to XML, Join, C#`

**Follow-ups:**

- Which step determines the result for `"<r><group><item id='2'>C</item></group></r>"`?
- What input would expose an incorrect assumption about linq to xml in this implementation?

## lab-xml-004 --- Count terminal elements in a document tree

**question_id:** `lab-xml-004`\
**topic_id:** `lab-xml`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count terminal elements in a document tree. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = XElement.Parse(x).DescendantsAndSelf().Count(e => !e.HasElements);
```

**Answer**

The first result is `2`. Text and attributes do not create child elements so a text-bearing leaf and an empty root both qualify.

**Real-world example**

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = XElement.Parse(x).DescendantsAndSelf().Count(e => !e.HasElements);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "<r><item id='1'>A</item><item>B</item></r>"`, the result is `2`. Changing only `x` to `"<r><group><item id='2'>C</item></group></r>"` gives `1`.

| Input `x` | Observed result |
|---|---|
| `"<r><item id='1'>A</item><item>B</item></r>"` | `2` |
| `"<r><group><item id='2'>C</item></group></r>"` | `1` |
| `"<r/>"` | `1` |

**Boundary check** — Add a default namespace to the input. Matching by local text alone can merge elements from unrelated vocabularies.

**Official documentation**

- [LINQ to XML on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.xml.linq.xelement)

**Keywords:** `LINQ to XML, DescendantsAndSelf, C#`

**Follow-ups:**

- Which step determines the result for `"<r><group><item id='2'>C</item></group></r>"`?
- What input would expose an incorrect assumption about linq to xml in this implementation?

## lab-xml-005 --- List the parent element of each nested item

**question_id:** `lab-xml-005`\
**topic_id:** `lab-xml`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

List the parent element of each nested item. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = XElement.Parse(x).Descendants("item").Select(e => e.Parent!.Name.LocalName);
```

**Answer**

The first result is `["r","r"]`. Descendant selection guarantees a parent within this tree and the parent name reveals the enclosing grouping level.

**Real-world example**

```csharp
var x = "<r><item id='1'>A</item><item>B</item></r>";
var result = XElement.Parse(x).Descendants("item").Select(e => e.Parent!.Name.LocalName);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "<r><item id='1'>A</item><item>B</item></r>"`, the result is `["r","r"]`. Changing only `x` to `"<r><group><item id='2'>C</item></group></r>"` gives `["group"]`.

| Input `x` | Observed result |
|---|---|
| `"<r><item id='1'>A</item><item>B</item></r>"` | `["r","r"]` |
| `"<r><group><item id='2'>C</item></group></r>"` | `["group"]` |
| `"<r/>"` | `[]` |

**Boundary check** — Add a default namespace to the input. Matching by local text alone can merge elements from unrelated vocabularies.

**Official documentation**

- [LINQ to XML on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.xml.linq.xelement)

**Keywords:** `LINQ to XML, Descendants, C#`

**Follow-ups:**

- Which step determines the result for `"<r><group><item id='2'>C</item></group></r>"`?
- What input would expose an incorrect assumption about linq to xml in this implementation?


## lab-xml-incident-01 --- A valid invoice yields no lines

**question_id:** `lab-xml-incident-01`\
**topic_id:** `lab-xml`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A valid invoice yields no lines. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
doc.Descendants("Line")
```

**Answer**

**What happens.** The invoice declares a default namespace: `<Invoice xmlns="urn:invoice"><Line>...`. Every element without a prefix is then in that namespace, so its full name is `{urn:invoice}Line`. `Descendants("Line")` looks for `Line` in *no* namespace, finds nothing, and the code reports zero lines without any error.

**Fix.** Query with the namespace: `XNamespace ns = "urn:invoice";` then `doc.Descendants(ns + "Line")`. Use the namespace for child elements too (`line.Element(ns + "Amount")`). Attributes without a prefix are *not* in the default namespace, so query them without it.

**Watch for.** Don't strip namespaces by string manipulation or match on `LocalName` only, since that can match elements from other vocabularies. Validate against the XSD if the partner provides one. The regression test: a fixture with the default namespace and two lines, asserting two lines are returned (and an assertion that the test fails with the old query).

**Real-world example** — corrected fragment

```text
XNamespace ns = "urn:invoice"; return doc.Descendants(ns + "Line");
```

**Regression check** — Switch between prefixed and default namespaces.

**Worked check.** Two elements named Line can belong to different namespaces. Match both the namespace URI and local name.

**Official documentation**

- [Namespaces in LINQ to XML](https://learn.microsoft.com/en-us/dotnet/standard/linq/namespaces-overview)

**Keywords:** `LINQ to XML exercises, scenario, yields, lines`

**Follow-ups:**

- What changes if the supplier changes only the namespace prefix?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- URI handling exercises
**topic_id:** `lab-links`
**priority:** `Strong`

## lab-links-001 --- Derive a normalized origin without a path or fragment

**question_id:** `lab-links-001`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Derive a normalized origin without a path or fragment. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(x).GetLeftPart(UriPartial.Authority);
```

**Answer**

The first result is `"https://example.com"`. For these credential-free HTTP addresses the authority includes a nondefault port and excludes path, query and fragment.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(x).GetLeftPart(UriPartial.Authority);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 39 Unicode code points and the displayed result contains 19. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `"https://example.com"` |
| `"http://localhost:8080/"` | `"http://localhost:8080"` |
| `"https://example.com/files/a.tar.gz?v=2"` | `"https://example.com"` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, GetLeftPart, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?

## lab-links-002 --- Read path segments without splitting the query string

**question_id:** `lab-links-002`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Read path segments without splitting the query string. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(x).Segments;
```

**Answer**

The first result is `["/","a%20b/","c"]`. Segments operates on the escaped path and preserves trailing separators on intermediate pieces.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(x).Segments;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "https://Example.COM:443/a%20b/c?q=1#top"`, the result is `["/","a%20b/","c"]`. Changing only `x` to `"http://localhost:8080/"` gives `["/"]`.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `["/","a%20b/","c"]` |
| `"http://localhost:8080/"` | `["/"]` |
| `"https://example.com/files/a.tar.gz?v=2"` | `["/","files/","a.tar.gz"]` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, links, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?

## lab-links-003 --- Detect whether an address uses a nonstandard port

**question_id:** `lab-links-003`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Detect whether an address uses a nonstandard port. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = !new Uri(x).IsDefaultPort;
```

**Answer**

The first result is `false`. The comparison uses the scheme default so an explicitly written standard port still counts as default.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = !new Uri(x).IsDefaultPort;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "https://Example.COM:443/a%20b/c?q=1#top"`, the result is `false`. Changing only `x` to `"http://localhost:8080/"` gives `true`.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `false` |
| `"http://localhost:8080/"` | `true` |
| `"https://example.com/files/a.tar.gz?v=2"` | `false` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, links, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?

## lab-links-004 --- Determine an extension without including URL parameters

**question_id:** `lab-links-004`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Determine an extension without including URL parameters. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = Path.GetExtension(new Uri(x).AbsolutePath);
```

**Answer**

The first result is `""`. Extract the escaped path first because query text can contain dots and the final suffix is determined by the last extension separator.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = Path.GetExtension(new Uri(x).AbsolutePath);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 39 Unicode code points and the displayed result contains 0. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `""` |
| `"http://localhost:8080/"` | `""` |
| `"https://example.com/files/a.tar.gz?v=2"` | `".gz"` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, GetExtension, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?

## lab-links-005 --- Resolve a sibling resource relative to a document address

**question_id:** `lab-links-005`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Resolve a sibling resource relative to a document address. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(new Uri(x),"next.json").AbsoluteUri;
```

**Answer**

The first result is `"https://example.com/a%20b/next.json"`. Relative resolution treats a trailing slash as a directory and otherwise replaces the last path component.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(new Uri(x),"next.json").AbsoluteUri;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 39 Unicode code points and the displayed result contains 35. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `"https://example.com/a%20b/next.json"` |
| `"http://localhost:8080/"` | `"http://localhost:8080/next.json"` |
| `"https://example.com/files/a.tar.gz?v=2"` | `"https://example.com/files/next.json"` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, links, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?

## lab-links-006 --- Create a query-safe representation of an entire return URL

**question_id:** `lab-links-006`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Create a query-safe representation of an entire return URL. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = Uri.EscapeDataString(x);
```

**Answer**

The first result is `"https%3A%2F%2FExample.COM%3A443%2Fa%2520b%2Fc%3Fq%3D1%23top"`. Escaping the whole value prevents its own query and fragment delimiters from being interpreted as part of the outer URL.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = Uri.EscapeDataString(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 39 Unicode code points and the displayed result contains 59. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `"https%3A%2F%2FExample.COM%3A443%2Fa%2520b%2Fc%3Fq%3D1%23top"` |
| `"http://localhost:8080/"` | `"http%3A%2F%2Flocalhost%3A8080%2F"` |
| `"https://example.com/files/a.tar.gz?v=2"` | `"https%3A%2F%2Fexample.com%2Ffiles%2Fa.tar.gz%3Fv%3D2"` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, EscapeDataString, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?

## lab-links-007 --- Decode the human-readable path without decoding the authority

**question_id:** `lab-links-007`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Decode the human-readable path without decoding the authority. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = Uri.UnescapeDataString(new Uri(x).AbsolutePath);
```

**Answer**

The first result is `"/a b/c"`. Separate the components before unescaping because a decoded delimiter could otherwise change how the URL is parsed.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = Uri.UnescapeDataString(new Uri(x).AbsolutePath);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 39 Unicode code points and the displayed result contains 6. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `"/a b/c"` |
| `"http://localhost:8080/"` | `"/"` |
| `"https://example.com/files/a.tar.gz?v=2"` | `"/files/a.tar.gz"` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, UnescapeDataString, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?

## lab-links-008 --- Read the effective port even when omitted in the input

**question_id:** `lab-links-008`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Read the effective port even when omitted in the input. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(x).Port;
```

**Answer**

The first result is `443`. The URI parser supplies a known default for the scheme and retains custom port values.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(x).Port;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "https://Example.COM:443/a%20b/c?q=1#top"`, the result is `443`. Changing only `x` to `"http://localhost:8080/"` gives `8080`.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `443` |
| `"http://localhost:8080/"` | `8080` |
| `"https://example.com/files/a.tar.gz?v=2"` | `443` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, links, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?

## lab-links-009 --- Build a copy of an address with its fragment removed

**question_id:** `lab-links-009`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Build a copy of an address with its fragment removed. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new UriBuilder(x){Fragment=""}.Uri.AbsoluteUri;
```

**Answer**

The first result is `"https://example.com/a%20b/c?q=1"`. Changing the fragment through UriBuilder leaves the path and query components intact and applies normal URI canonicalization.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new UriBuilder(x){Fragment=""}.Uri.AbsoluteUri;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 39 Unicode code points and the displayed result contains 31. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `"https://example.com/a%20b/c?q=1"` |
| `"http://localhost:8080/"` | `"http://localhost:8080/"` |
| `"https://example.com/files/a.tar.gz?v=2"` | `"https://example.com/files/a.tar.gz?v=2"` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, links, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?

## lab-links-010 --- Choose the DNS host label without credentials or port

**question_id:** `lab-links-010`\
**topic_id:** `lab-links`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Choose the DNS host label without credentials or port. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(x).IdnHost;
```

**Answer**

The first result is `"example.com"`. IdnHost exposes the host in a form usable for internationalized DNS lookup independently of path and port.

**Real-world example**

```csharp
var x = "https://Example.COM:443/a%20b/c?q=1#top";
var result = new Uri(x).IdnHost;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 39 Unicode code points and the displayed result contains 11. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"https://Example.COM:443/a%20b/c?q=1#top"` | `"example.com"` |
| `"http://localhost:8080/"` | `"localhost"` |
| `"https://example.com/files/a.tar.gz?v=2"` | `"example.com"` |

**Boundary check** — Resolve a relative segment against base addresses with and without a trailing slash. The final path component can be replaced during resolution.

**Official documentation**

- [URI handling on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.uri)

**Keywords:** `URI handling, links, C#`

**Follow-ups:**

- Which step determines the result for `"http://localhost:8080/"`?
- What input would expose an incorrect assumption about uri handling in this implementation?


## lab-links-incident-01 --- A client silently drops the API prefix

**question_id:** `lab-links-incident-01`\
**topic_id:** `lab-links`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A client silently drops the API prefix. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
new Uri(new Uri("https://example.org/v2"), "orders")
```

**Answer**

**What happens.** Relative URI resolution follows the same rules as a browser: a relative reference replaces the last path segment of the base unless the base ends with `/`. `https://example.org/v2` + `orders` resolves to `https://example.org/orders`, so the API version prefix silently disappears and requests hit the wrong endpoint, possibly an old version that still works.

**Fix.** End directory-like base addresses with a slash (`https://example.org/v2/`) and use relative paths without a leading slash (`orders`). A leading slash (`/orders`) would replace the whole path, including `/v2`. The same rule applies to `HttpClient.BaseAddress`.

**Watch for.** Normalise the base address when loading it from configuration (append `/` if missing) so a config edit can't reintroduce the bug. The regression test: assert `new Uri(new Uri("https://example.org/v2/"), "orders")` is `https://example.org/v2/orders`, and that configuration without the slash is normalised.

**Real-world example** — corrected fragment

```csharp
new Uri(new Uri("https://example.org/v2/"), "orders")
```

**Regression check** — Assert the exact absolute path.

**Worked check.** Resolving orders against a base ending in /api/ keeps the prefix. A leading slash starts again at the host root.

**Official documentation**

- [Uri constructors](https://learn.microsoft.com/en-us/dotnet/api/system.uri.-ctor)
- [HttpClient.BaseAddress](https://learn.microsoft.com/en-us/dotnet/api/system.net.http.httpclient.baseaddress)

**Keywords:** `URI handling exercises, scenario, drops, prefix`

**Follow-ups:**

- What changes if the relative path begins with a slash?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Path operations exercises
**topic_id:** `lab-filesystem`
**priority:** `Strong`

## lab-filesystem-001 --- Swap the final suffix for a backup extension

**question_id:** `lab-filesystem-001`\
**topic_id:** `lab-filesystem`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Swap the final suffix for a backup extension. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "archive.tar.gz";
var result = Path.ChangeExtension(x,"bak");
```

**Answer**

The first result is `"archive.tar.bak"`. Changing the extension replaces only the final suffix and appends a suffix to a name without a dot.

**Real-world example**

```csharp
var x = "archive.tar.gz";
var result = Path.ChangeExtension(x,"bak");
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 14 Unicode code points and the displayed result contains 15. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"archive.tar.gz"` | `"archive.tar.bak"` |
| `"README"` | `"README.bak"` |
| `"a.txt"` | `"a.bak"` |
| `".config"` | `".bak"` |
| `"logs/2026/sample.csv"` | `"logs/2026/sample.bak"` |
| `"logs/"` | `"logs/.bak"` |

**Boundary check** — Try rooted and relative segments using the target operating system. Joining strings does not establish that the result stays inside a chosen folder.

**Official documentation**

- [Path operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.io.path)

**Keywords:** `Path operations, ChangeExtension, C#`

**Follow-ups:**

- Which step determines the result for `"README"`?
- What input would expose an incorrect assumption about path operations in this implementation?

## lab-filesystem-002 --- Get the basename without the final file type

**question_id:** `lab-filesystem-002`\
**topic_id:** `lab-filesystem`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Get the basename without the final file type. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "archive.tar.gz";
var result = Path.GetFileNameWithoutExtension(x);
```

**Answer**

The first result is `"archive.tar"`. The directory portion is removed before the final extension so an earlier dot can remain in the base name.

**Real-world example**

```csharp
var x = "archive.tar.gz";
var result = Path.GetFileNameWithoutExtension(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 14 Unicode code points and the displayed result contains 11. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"archive.tar.gz"` | `"archive.tar"` |
| `"README"` | `"README"` |
| `"a.txt"` | `"a"` |
| `".config"` | `""` |
| `"logs/2026/sample.csv"` | `"sample"` |
| `"logs/"` | `""` |

**Boundary check** — Try rooted and relative segments using the target operating system. Joining strings does not establish that the result stays inside a chosen folder.

**Official documentation**

- [Path operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.io.path)

**Keywords:** `Path operations, GetFileNameWithoutExtension, C#`

**Follow-ups:**

- Which step determines the result for `"README"`?
- What input would expose an incorrect assumption about path operations in this implementation?

## lab-filesystem-003 --- Detect directory separators at the end of an input path

**question_id:** `lab-filesystem-003`\
**topic_id:** `lab-filesystem`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Detect directory separators at the end of an input path. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "archive.tar.gz";
var result = Path.EndsInDirectorySeparator(x);
```

**Answer**

The first result is `false`. The final character determines this lexical test and no filesystem access is needed.

**Real-world example**

```csharp
var x = "archive.tar.gz";
var result = Path.EndsInDirectorySeparator(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "archive.tar.gz"`, the result is `false`. Changing only `x` to `"logs/"` gives `true`.

| Input `x` | Observed result |
|---|---|
| `"archive.tar.gz"` | `false` |
| `"README"` | `false` |
| `"a.txt"` | `false` |
| `".config"` | `false` |
| `"logs/2026/sample.csv"` | `false` |
| `"logs/"` | `true` |

**Boundary check** — Try rooted and relative segments using the target operating system. Joining strings does not establish that the result stays inside a chosen folder.

**Official documentation**

- [Path operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.io.path)

**Keywords:** `Path operations, EndsInDirectorySeparator, C#`

**Follow-ups:**

- Which step determines the result for `"README"`?
- What input would expose an incorrect assumption about path operations in this implementation?

## lab-filesystem-004 --- Extract the parent directory portion of a relative import path

**question_id:** `lab-filesystem-004`\
**topic_id:** `lab-filesystem`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Extract the parent directory portion of a relative import path. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "archive.tar.gz";
var result = Path.GetDirectoryName(x)?.Replace('\\','/');
```

**Answer**

The first result is `""`. The directory portion excludes the filename and normalizing separator spelling makes relative examples comparable.

**Real-world example**

```csharp
var x = "archive.tar.gz";
var result = Path.GetDirectoryName(x)?.Replace('\\','/');
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 14 Unicode code points and the displayed result contains 0. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"archive.tar.gz"` | `""` |
| `"README"` | `""` |
| `"a.txt"` | `""` |
| `".config"` | `""` |
| `"logs/2026/sample.csv"` | `"logs/2026"` |
| `"logs/"` | `"logs"` |

**Boundary check** — Try rooted and relative segments using the target operating system. Joining strings does not establish that the result stays inside a chosen folder.

**Official documentation**

- [Path operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.io.path)

**Keywords:** `Path operations, GetDirectoryName, C#`

**Follow-ups:**

- Which step determines the result for `"README"`?
- What input would expose an incorrect assumption about path operations in this implementation?

## lab-filesystem-005 --- Decide whether an extension is present even for dot-prefixed files

**question_id:** `lab-filesystem-005`\
**topic_id:** `lab-filesystem`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Decide whether an extension is present even for dot-prefixed files. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "archive.tar.gz";
var result = Path.HasExtension(x);
```

**Answer**

The first result is `true`. The check searches the last path component for a dot followed by content and does not consult registered file types.

**Real-world example**

```csharp
var x = "archive.tar.gz";
var result = Path.HasExtension(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "archive.tar.gz"`, the result is `true`. Changing only `x` to `"README"` gives `false`.

| Input `x` | Observed result |
|---|---|
| `"archive.tar.gz"` | `true` |
| `"README"` | `false` |
| `"a.txt"` | `true` |
| `".config"` | `true` |
| `"logs/2026/sample.csv"` | `true` |
| `"logs/"` | `false` |

**Boundary check** — Try rooted and relative segments using the target operating system. Joining strings does not establish that the result stays inside a chosen folder.

**Official documentation**

- [Path operations on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.io.path)

**Keywords:** `Path operations, HasExtension, C#`

**Follow-ups:**

- Which step determines the result for `"README"`?
- What input would expose an incorrect assumption about path operations in this implementation?


## lab-filesystem-incident-01 --- A backup targets the drive root

**question_id:** `lab-filesystem-incident-01`\
**topic_id:** `lab-filesystem`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A backup targets the drive root. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
Path.Combine(root, "/logs")
```

**Answer**

**What happens.** `Path.Combine` treats a later argument that is *rooted* (starts with `/` or `\`, or has a drive letter) as a new starting point and discards everything before it. `Path.Combine("D:\\app", "/logs")` returns `/logs`, which on Windows means the root of the current drive. The backup writes to `D:\logs` or `C:\logs` instead of the app folder.

**Fix.** Pass a relative child without a leading separator: `Path.Combine(root, "logs")`. If part of the path comes from configuration or users, use `Path.Join` (which doesn't discard on rooted segments), then resolve with `Path.GetFullPath` and check the result is still under `root`.

**Watch for.** User-controlled names can contain `..` and escape the root (path traversal), so always validate the final full path. Use `Path.DirectorySeparatorChar` or forward slashes consistently for cross-platform code. The regression test: assert the combined path starts with `root`, and that `"../x"` is rejected.

**Real-world example** — corrected fragment

```text
Path.Combine(root, "logs")
```

**Regression check** — Check the location under two different roots.

**Worked check.** A rooted second path can discard the intended directory. Check the resolved destination before writing.

**Official documentation**

- [Path.Combine](https://learn.microsoft.com/en-us/dotnet/api/system.io.path.combine)
- [Path.Join](https://learn.microsoft.com/en-us/dotnet/api/system.io.path.join)

**Keywords:** `Path operations exercises, scenario, drive, root`

**Follow-ups:**

- What changes if the directory name comes from an upload?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- IP address parsing exercises
**topic_id:** `lab-net`
**priority:** `Strong`

## lab-net-001 --- Recognize local loopback addresses in both IP families

**question_id:** `lab-net-001`\
**topic_id:** `lab-net`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Recognize local loopback addresses in both IP families. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "127.0.0.1";
var result = IPAddress.TryParse(x,out var ip) && IPAddress.IsLoopback(ip);
```

**Answer**

The first result is `true`. The library recognizes both IPv4 and IPv6 loopback forms without a textual comparison that depends on address formatting.

**Real-world example**

```csharp
var x = "127.0.0.1";
var result = IPAddress.TryParse(x,out var ip) && IPAddress.IsLoopback(ip);
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "127.0.0.1"`, the result is `true`. Changing only `x` to `"192.0.2.1"` gives `false`.

| Input `x` | Observed result |
|---|---|
| `"127.0.0.1"` | `true` |
| `"192.0.2.1"` | `false` |
| `"::1"` | `true` |
| `"::ffff:192.0.2.5"` | `false` |
| `"invalid"` | `false` |

**Boundary check** — Include both native IPv4 and an IPv4-mapped IPv6 address. Choose a normalization policy before using an address as a lookup key.

**Official documentation**

- [IP address parsing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.net.ipaddress)

**Keywords:** `IP address parsing, TryParse, C#`

**Follow-ups:**

- Which step determines the result for `"192.0.2.1"`?
- What input would expose an incorrect assumption about ip address parsing in this implementation?

## lab-net-002 --- Report the protocol family for a parsed network address

**question_id:** `lab-net-002`\
**topic_id:** `lab-net`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Report the protocol family for a parsed network address. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "127.0.0.1";
var result = IPAddress.TryParse(x,out var ip) ? ip.AddressFamily.ToString() : "invalid";
```

**Answer**

The first result is `"InterNetwork"`. The address family records the parsed representation and an IPv4-mapped IPv6 literal still belongs to the IPv6 family.

**Real-world example**

```csharp
var x = "127.0.0.1";
var result = IPAddress.TryParse(x,out var ip) ? ip.AddressFamily.ToString() : "invalid";
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 9 Unicode code points and the displayed result contains 12. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"127.0.0.1"` | `"InterNetwork"` |
| `"192.0.2.1"` | `"InterNetwork"` |
| `"::1"` | `"InterNetworkV6"` |
| `"::ffff:192.0.2.5"` | `"InterNetworkV6"` |
| `"invalid"` | `"invalid"` |

**Boundary check** — Include both native IPv4 and an IPv4-mapped IPv6 address. Choose a normalization policy before using an address as a lookup key.

**Official documentation**

- [IP address parsing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.net.ipaddress)

**Keywords:** `IP address parsing, TryParse, C#`

**Follow-ups:**

- Which step determines the result for `"192.0.2.1"`?
- What input would expose an incorrect assumption about ip address parsing in this implementation?

## lab-net-003 --- Normalize mapped IPv4 addresses without truncating native IPv6 addresses

**question_id:** `lab-net-003`\
**topic_id:** `lab-net`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Normalize mapped IPv4 addresses without truncating native IPv6 addresses. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "127.0.0.1";
var result = IPAddress.TryParse(x,out var ip) ? (ip.IsIPv4MappedToIPv6 ? ip.MapToIPv4() : ip).ToString() : null;
```

**Answer**

The first result is `"127.0.0.1"`. Only the mapped form has an embedded IPv4 address intended for conversion and the explicit guard preserves native IPv6 data.

**Real-world example**

```csharp
var x = "127.0.0.1";
var result = IPAddress.TryParse(x,out var ip) ? (ip.IsIPv4MappedToIPv6 ? ip.MapToIPv4() : ip).ToString() : null;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "127.0.0.1"`, the result is `"127.0.0.1"`. Changing only `x` to `"192.0.2.1"` gives `"192.0.2.1"`.

| Input `x` | Observed result |
|---|---|
| `"127.0.0.1"` | `"127.0.0.1"` |
| `"192.0.2.1"` | `"192.0.2.1"` |
| `"::1"` | `"::1"` |
| `"::ffff:192.0.2.5"` | `"192.0.2.5"` |
| `"invalid"` | `null` |

**Boundary check** — Include both native IPv4 and an IPv4-mapped IPv6 address. Choose a normalization policy before using an address as a lookup key.

**Official documentation**

- [IP address parsing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.net.ipaddress)

**Keywords:** `IP address parsing, TryParse, C#`

**Follow-ups:**

- Which step determines the result for `"192.0.2.1"`?
- What input would expose an incorrect assumption about ip address parsing in this implementation?

## lab-net-004 --- Render address bytes as a fixed network-order hexadecimal field

**question_id:** `lab-net-004`\
**topic_id:** `lab-net`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Render address bytes as a fixed network-order hexadecimal field. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "127.0.0.1";
var result = IPAddress.TryParse(x,out var ip) ? Convert.ToHexString(ip.GetAddressBytes()) : null;
```

**Answer**

The first result is `"7F000001"`. The byte array exposes the address in network order and its size follows the parsed address family.

**Real-world example**

```csharp
var x = "127.0.0.1";
var result = IPAddress.TryParse(x,out var ip) ? Convert.ToHexString(ip.GetAddressBytes()) : null;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 9 Unicode code points and the displayed result contains 8. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"127.0.0.1"` | `"7F000001"` |
| `"192.0.2.1"` | `"C0000201"` |
| `"::1"` | `"00000000000000000000000000000001"` |
| `"::ffff:192.0.2.5"` | `"00000000000000000000FFFFC0000205"` |
| `"invalid"` | `null` |

**Boundary check** — Include both native IPv4 and an IPv4-mapped IPv6 address. Choose a normalization policy before using an address as a lookup key.

**Official documentation**

- [IP address parsing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.net.ipaddress)

**Keywords:** `IP address parsing, TryParse, C#`

**Follow-ups:**

- Which step determines the result for `"192.0.2.1"`?
- What input would expose an incorrect assumption about ip address parsing in this implementation?


## lab-net-incident-01 --- Loopback detection misses IPv6

**question_id:** `lab-net-incident-01`\
**topic_id:** `lab-net`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Loopback detection misses IPv6. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
ip.ToString() == "127.0.0.1"
```

**Answer**

**What happens.** Comparing `ip.ToString()` with `"127.0.0.1"` recognises exactly one address. IPv6 loopback `::1`, the rest of the `127.0.0.0/8` range (`127.0.0.2`), and IPv4-mapped IPv6 (`::ffff:127.0.0.1`, which Kestrel often reports on dual-stack sockets) all fail the check. Local admin endpoints or health checks then reject legitimate local calls.

**Fix.** Use semantic detection: `IPAddress.IsLoopback(ip)`, which handles the whole IPv4 range and `::1`. Normalise IPv4-mapped addresses first with `ip.IsIPv4MappedToIPv6 ? ip.MapToIPv4() : ip`.

**Watch for.** Behind a reverse proxy, the connection's remote IP is the proxy's, often loopback. Configure Forwarded Headers middleware with known proxies, or a "local only" check becomes "everyone through the proxy". Don't use loopback checks as the only protection for admin features. The regression test: `127.0.0.1`, `127.0.0.2`, `::1` and `::ffff:127.0.0.1` are loopback, and `10.0.0.1` isn't.

**Real-world example** — corrected fragment

```text
IPAddress.IsLoopback(ip)
```

**Regression check** — Include ::1 and a non-loopback address. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [IPAddress.IsLoopback](https://learn.microsoft.com/en-us/dotnet/api/system.net.ipaddress.isloopback)

**Keywords:** `IP address parsing exercises, scenario, misses, ipv6`

**Follow-ups:**

- What changes if the address is an IPv4-mapped IPv6 value?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Memory streams exercises
**topic_id:** `lab-streams`
**priority:** `Strong`

## lab-streams-001 --- Read the leading byte and distinguish an empty stream from a zero byte

**question_id:** `lab-streams-001`\
**topic_id:** `lab-streams`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Read the leading byte and distinguish an empty stream from a zero byte. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "ABC";
var result = new MemoryStream(Encoding.UTF8.GetBytes(x)).ReadByte();
```

**Answer**

The first result is `65`. ReadByte returns an integer so the end-of-stream sentinel lies outside the valid unsigned byte range.

**Real-world example**

```csharp
var x = "ABC";
var result = new MemoryStream(Encoding.UTF8.GetBytes(x)).ReadByte();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "ABC"`, the result is `65`. Changing only `x` to `"é"` gives `195`.

| Input `x` | Observed result |
|---|---|
| `"ABC"` | `65` |
| `"é"` | `195` |
| `""` | `-1` |
| `"0123456789"` | `48` |

**Boundary check** — Check stream position before reading a second time. A successful first read can leave the cursor at the end even though the buffer still contains data.

**Official documentation**

- [Encoding.UTF8](https://learn.microsoft.com/en-us/dotnet/api/system.text.encoding)
- [Memory streams on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.io.memorystream)

**Keywords:** `Memory streams, GetBytes, C#`

**Follow-ups:**

- Which step determines the result for `"é"`?
- What input would expose an incorrect assumption about memory streams in this implementation?

## lab-streams-002 --- Find the initial capacity of a stream wrapping existing bytes

**question_id:** `lab-streams-002`\
**topic_id:** `lab-streams`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find the initial capacity of a stream wrapping existing bytes. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "ABC";
var result = new MemoryStream(Encoding.UTF8.GetBytes(x)).Capacity;
```

**Answer**

The first result is `3`. The array-backed constructor uses a fixed backing buffer sized by encoded bytes and it cannot grow beyond the provided region.

**Real-world example**

```csharp
var x = "ABC";
var result = new MemoryStream(Encoding.UTF8.GetBytes(x)).Capacity;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "ABC"`, the result is `3`. Changing only `x` to `"é"` gives `2`.

| Input `x` | Observed result |
|---|---|
| `"ABC"` | `3` |
| `"é"` | `2` |
| `""` | `0` |
| `"0123456789"` | `10` |

**Boundary check** — Check stream position before reading a second time. A successful first read can leave the cursor at the end even though the buffer still contains data.

**Official documentation**

- [Encoding.UTF8](https://learn.microsoft.com/en-us/dotnet/api/system.text.encoding)
- [Memory streams on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.io.memorystream)

**Keywords:** `Memory streams, GetBytes, C#`

**Follow-ups:**

- Which step determines the result for `"é"`?
- What input would expose an incorrect assumption about memory streams in this implementation?

## lab-streams-003 --- Copy just a leading byte segment into a new independent array

**question_id:** `lab-streams-003`\
**topic_id:** `lab-streams`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Copy just a leading byte segment into a new independent array. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "ABC";
var result = new MemoryStream(Encoding.UTF8.GetBytes(x),0,Math.Min(2,Encoding.UTF8.GetByteCount(x))).ToArray();
```

**Answer**

The first result is `"QUI="`. ToArray copies the selected region rather than exposing the backing buffer and JSON represents a byte array as Base64.

**Real-world example**

```csharp
var x = "ABC";
var result = new MemoryStream(Encoding.UTF8.GetBytes(x),0,Math.Min(2,Encoding.UTF8.GetByteCount(x))).ToArray();
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** The input contains 3 Unicode code points and the displayed result contains 4. Compare the actual characters as well as their count.

| Input `x` | Observed result |
|---|---|
| `"ABC"` | `"QUI="` |
| `"é"` | `"w6k="` |
| `""` | `""` |
| `"0123456789"` | `"MDE="` |

**Boundary check** — Check stream position before reading a second time. A successful first read can leave the cursor at the end even though the buffer still contains data.

**Official documentation**

- [Encoding.UTF8](https://learn.microsoft.com/en-us/dotnet/api/system.text.encoding)
- [Memory streams on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.io.memorystream)

**Keywords:** `Memory streams, GetBytes, C#`

**Follow-ups:**

- Which step determines the result for `"é"`?
- What input would expose an incorrect assumption about memory streams in this implementation?

## lab-streams-004 --- Detect whether a stream constructed from bytes accepts writes

**question_id:** `lab-streams-004`\
**topic_id:** `lab-streams`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Detect whether a stream constructed from bytes accepts writes. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "ABC";
var result = new MemoryStream(Encoding.UTF8.GetBytes(x),false).CanWrite;
```

**Answer**

The first result is `false`. The explicit writable flag controls mutation independently from whether the underlying byte array is mutable.

**Real-world example**

```csharp
var x = "ABC";
var result = new MemoryStream(Encoding.UTF8.GetBytes(x),false).CanWrite;
Console.WriteLine(JsonSerializer.Serialize(result));
```

**Walkthrough.** With `x = "ABC"`, the result is `false`. `"é"` gives the same output, so the result alone cannot distinguish those inputs.

| Input `x` | Observed result |
|---|---|
| `"ABC"` | `false` |
| `"é"` | `false` |
| `""` | `false` |
| `"0123456789"` | `false` |

**Boundary check** — Check stream position before reading a second time. A successful first read can leave the cursor at the end even though the buffer still contains data.

**Official documentation**

- [Encoding.UTF8](https://learn.microsoft.com/en-us/dotnet/api/system.text.encoding)
- [Memory streams on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.io.memorystream)

**Keywords:** `Memory streams, GetBytes, C#`

**Follow-ups:**

- Which step determines the result for `"é"`?
- What input would expose an incorrect assumption about memory streams in this implementation?

## lab-streams-incident-01 --- An upload sends zero bytes after serialization

**question_id:** `lab-streams-incident-01`\
**topic_id:** `lab-streams`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An upload sends zero bytes after serialization. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
await stream.CopyToAsync(target);
```

**Answer**

**What happens.** After serializing into a `MemoryStream`, its `Position` is at the end of the data. `CopyToAsync` copies from the *current position*, finds nothing left, and the upload sends zero bytes without any error.

**Fix.** Rewind before reading: `stream.Position = 0;` (or `Seek(0, SeekOrigin.Begin)`), then copy. Alternatively build the content from the buffer directly, for example `new ByteArrayContent(stream.GetBuffer(), 0, (int)stream.Length)` or `ToArray()`.

**Watch for.** Only seekable streams can be rewound; network and request streams can't, so they must be read once or buffered. If a method receives a stream from a caller, document whether it reads from the current position or rewinds. Setting `Content-Length` from `stream.Length` while the position is at the end produces a mismatch error. The regression test: serialize an object, upload to a fake handler, and assert the received byte count equals the serialized length.

**Real-world example** — corrected fragment

```text
stream.Position = 0; await stream.CopyToAsync(target);
```

**Regression check** — Compare destination bytes to the serialized buffer.

**Worked check.** After writing 100 bytes the cursor sits at 100. Reading from there returns zero until the position is reset.

**Official documentation**

- [MemoryStream.Position](https://learn.microsoft.com/en-us/dotnet/api/system.io.memorystream.position)

**Keywords:** `Memory streams exercises, scenario, after, serialization`

**Follow-ups:**

- What changes if the source cannot seek?
- What would a caller relying on the previous behavior need to change?
