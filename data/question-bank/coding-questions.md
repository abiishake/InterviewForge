# TOPIC --- String Manipulation

**topic_id:** `coding-strings`\
**priority:** `Core`\
**category:** `Coding`

## coding-strings-001 --- Minimum Replacements to Eliminate Adjacent Equal Characters

**question_id:** `coding-strings-001`\
**topic_id:** `coding-strings`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Given a string `s`, replace as few characters as possible (each with any other letter) so that no two adjacent characters are equal. Return the number of replacements.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** A run of `k` equal characters needs `k / 2` replacements: change every second character of the run to a letter that differs from both neighbours. Count runs in one pass.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static int MinReplacements(string s)
{
    var count = 0;
    for (var i = 0; i < s.Length;)
    {
        var j = i;
        while (j < s.Length && s[j] == s[i]) j++;   // end of the run
        count += (j - i) / 2;
        i = j;
    }
    return count;
}
```

**Walkthrough.** Split `aaaaa` into `aa | aa | a`. Each disjoint pair forces one edit because changing a letter outside that pair cannot separate it. Editing positions 1 and 3 gives `ababa`, meeting that lower bound. Integer division discards exactly the unpaired last letter.

**Quick checks.** `"aaab"` → `1` (e.g. `abab`); `"aaaa"` → `2`; `"abab"` → `0`.

**Official documentation**

- [Strings in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `string, greedy, c#, interview`

**Follow-ups:**

-   How would you also return the modified string?
-   What changes if the replacement alphabet is limited to two letters?

## coding-strings-002 --- Construct a minimum-edit string with unequal neighbors

**question_id:** `coding-strings-002`\
**topic_id:** `coding-strings`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Given a lowercase string, replace the fewest letters possible so adjacent letters differ. Return both the count and a valid resulting string.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Scan left to right. When `s[i] == s[i-1]`, replace `s[i]` with the first letter that differs from the previous character **and** the next one — that also stops the new character colliding with `s[i+1]`, so the run is fixed greedily with the minimum count.

**Complexity.** Time O(n); space O(n).

**Real-world example**

```csharp
public static (int Count, string Result) AvoidEqualAdjacent(string s)
{
    var chars = s.ToCharArray();
    var count = 0;
    for (var i = 1; i < chars.Length; i++)
    {
        if (chars[i] != chars[i - 1]) continue;
        var next = i + 1 < chars.Length ? chars[i + 1] : '\0';
        var replacement = 'a';
        while (replacement == chars[i - 1] || replacement == next) replacement++;
        chars[i] = replacement;
        count++;
    }
    return (count, new string(chars));
}
```

**Walkthrough.** In `aab`, choosing `b` for the second letter fixes the first pair but creates `bb`. Looking ahead rules out both `a` and `b`, so the code chooses `c` and finishes with `acb` in one edit. Later comparisons must read the edited array.

**Quick checks.** `"aaab"` → `(1, "abab")`; `"aab"` → `(1, "acb")`.

**Official documentation**

- [Strings in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `string, greedy, c#, interview`

**Follow-ups:**

-   Why must the replacement differ from the next character too?
-   Can the greedy ever use more replacements than necessary?

## coding-strings-003 --- Minimum Deletions to Eliminate Adjacent Equal Characters

**question_id:** `coding-strings-003`\
**topic_id:** `coding-strings`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Delete as few characters as possible from `s` so that no two adjacent characters are equal. Return the number of deletions.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** In each run of `k` equal characters keep one and delete `k - 1`. That is simply the number of positions where `s[i] == s[i-1]`.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static int MinDeletions(string s)
{
    var deletions = 0;
    for (var i = 1; i < s.Length; i++)
        if (s[i] == s[i - 1]) deletions++;
    return deletions;
}
```

**Walkthrough.** For `aaabb`, the equal pairs end at indices 1, 2 and 4. Keeping one letter per run gives `ab`. Deleting the middle of `aaa` still leaves `aa`, which explains why a run of three needs two deletions even though a single substitution would suffice.

**Quick checks.** `"aaabbb"` → `4` (result `"ab"`); `"abab"` → `0`.

**Official documentation**

- [Strings in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `string, greedy, c#, interview`

**Follow-ups:**

-   How does this differ from the replacement version?
-   How would you return the resulting string in O(n)?

## coding-strings-004 --- Reverse Last Two Characters with a Space

**question_id:** `coding-strings-004`\
**topic_id:** `coding-strings`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Swap the last two characters of the string and put a single space between them. Strings shorter than two characters are returned unchanged.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Use C# ranges: keep everything before the last two characters, then append the last character, a space and the second-to-last character. Check the real prompt — if it means "replace" or "reverse words", only this one expression changes.

**Complexity.** Time O(n); space O(n).

**Real-world example**

```csharp
public static string ReverseLastTwoWithSpace(string s)
{
    if (s.Length < 2) return s;
    return s[..^2] + s[^1] + " " + s[^2];
}
```

**Walkthrough.** For `abcd`, `^1` points at `d` and `^2` at `c`. The range excludes its end, so `[..^2]` contributes just `ab`. Appending the two indexed characters around a space produces `abd c`. With exactly two characters the prefix is empty.

**Quick checks.** `"hello"` → `"helo l"`.

**Official documentation**

- [Strings in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `string manipulation, c#, interview`

**Follow-ups:**

-   How would the code change if the string has fewer than two characters?
-   Would you use StringBuilder for repeated edits?

## coding-strings-005 --- Group Words by Character Frequency

**question_id:** `coding-strings-005`\
**topic_id:** `coding-strings`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Group words that contain exactly the same letters with the same counts (anagrams). Words are lowercase `a–z`.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Build a canonical key from the 26 letter counts (cheaper than sorting each word) and group in a dictionary.

**Complexity.** Time O(total characters); space O(n).

**Real-world example**

```csharp
public static List<List<string>> GroupByCharacterFrequency(IEnumerable<string> words)
{
    var groups = new Dictionary<string, List<string>>();
    foreach (var word in words)
    {
        var counts = new int[26];
        foreach (var ch in word) counts[ch - 'a']++;
        var key = string.Join(",", counts);

        if (!groups.TryGetValue(key, out var list))
            groups[key] = list = new List<string>();
        list.Add(word);
    }
    return groups.Values.ToList();
}
```

**Walkthrough.** Both `aab` and `aba` start their count vectors with `2,1`, while `abb` starts with `1,2`. Sorting the counts would lose which letter occurs twice. The commas also distinguish counts `1,11` from `11,1`, which would otherwise both serialize as `111`.

**Quick checks.** `["eat","tea","tan","ate","nat","bat"]` → `[[eat,tea,ate],[tan,nat],[bat]]`.

**Official documentation**

- [Strings in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `string, hash map, c#, interview`

**Follow-ups:**

-   Why is a count signature cheaper than sorting each word?
-   How would you support Unicode characters?

## coding-strings-006 --- Return the Last Lexicographical Substring

**question_id:** `coding-strings-006`\
**topic_id:** `coding-strings`\
**difficulty:** `Senior`\
**question_type:** `Coding / Practical`

**Question**

Among all substrings of `s`, return the one that is largest in lexicographic order.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** The answer is always a suffix. Compare two candidate suffixes starting at `i` and `j` with a running match length `k`; the loser (and the positions it covers) is skipped, so each index is visited a constant number of times.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static string LastSubstring(string s)
{
    int i = 0, j = 1, k = 0, n = s.Length;
    while (j + k < n)
    {
        if (s[i + k] == s[j + k]) { k++; continue; }
        if (s[i + k] < s[j + k]) { i = Math.Max(i + k + 1, j); j = i + 1; }
        else j += k + 1;
        k = 0;
    }
    return s[i..];
}
```

**Walkthrough.** Compare the suffixes at 0 and 2 in `babae`. They share `ba`, then `b` loses to `e`. Starting one position later on both sides gives `abae` versus `ae`, and the same mismatch decides it. Starting two later gives `bae` versus `e`. That eliminates starts 0 through 2 together and explains the jump by `k + 1`.

**Quick checks.** `"abab"` → `"bab"`; `"leetcode"` → `"tcode"`.

**Official documentation**

- [Strings in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `string, two pointers, c#, interview`

**Follow-ups:**

-   Why is the answer always a suffix?
-   How would you prove the two-pointer skipping is safe?

## coding-strings-007 --- Longest substring without repeating characters

**question_id:** `coding-strings-007`\
**topic_id:** `coding-strings`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Find the length of the longest substring whose characters are all distinct (the largest "set" you can read contiguously).

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Sliding window with a dictionary of each character's last index. When a character repeats inside the window, move `start` just past its previous position.

**Complexity.** Time O(n); space O(σ).

**Real-world example**

```csharp
public static int LongestDistinctSubstring(string s)
{
    var lastSeen = new Dictionary<char, int>();
    int best = 0, start = 0;
    for (var i = 0; i < s.Length; i++)
    {
        if (lastSeen.TryGetValue(s[i], out var prev) && prev >= start)
            start = prev + 1;
        lastSeen[s[i]] = i;
        best = Math.Max(best, i - start + 1);
    }
    return best;
}
```

**Walkthrough.** In `abba`, the second `b` moves `start` to 2. The final `a` was last seen at 0, outside the current window. Moving back to 1 would count `bba` as distinct. Taking the larger boundary keeps `ba` and the correct best length of 2.

**Quick checks.** `"abcabcbb"` → `3` (`"abc"`); `"bbbb"` → `1`.

**Official documentation**

- [Strings in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `string, set, c#, interview`

**Follow-ups:**

-   How does the answer change if the substring may skip characters (a true subset)?
-   What data structure replaces the dictionary for ASCII-only input?

## coding-strings-008 --- Simulate a keyboard that reverses text

**question_id:** `coding-strings-008`\
**topic_id:** `coding-strings`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Type the characters of `s` one by one; typing `'i'` reverses everything typed so far instead of adding a character. Return the final text.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Reversing on every `i` would be O(n²). Instead keep a deque-like list and a `reversed` flag: when reversed, new characters go to the **front**; flip the flag on `i`. Reverse once at the end if the flag is set.

**Complexity.** Time O(n); space O(n).

**Real-world example**

```csharp
public static string GetFinalString(string s)
{
    var buffer = new LinkedList<char>();
    var reversed = false;
    foreach (var ch in s)
    {
        if (ch == 'i') { reversed = !reversed; continue; }
        if (reversed) buffer.AddFirst(ch);
        else buffer.AddLast(ch);
    }
    var chars = buffer.ToArray();
    if (reversed) Array.Reverse(chars);
    return new string(chars);
}
```

**Walkthrough.** Type `abic`. The buffer holds `ab` when `i` flips the reading direction. The visible text is now `ba`, so appending `c` visually means inserting it at the physical front. Reading `cab` backwards gives `bac`. Each reversal costs one flag change.

**Quick checks.** `"string"` → `"rtsng"`; `"poiinter"` → `"ponter"`.

**Official documentation**

- [Strings in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `string, simulation, c#, interview`

**Follow-ups:**

-   Why is reversing on every i too slow?
-   Which collection gives O(1) adds at both ends?


## coding-strings-incident-01 --- A palindrome check rejects mixed case

**question_id:** `coding-strings-incident-01`\
**topic_id:** `coding-strings`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A palindrome check rejects mixed case. Inputs contain only ASCII letters. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
s[left] == s[right]
```

**Answer**

**What happens.** The product rule is that letter case doesn't matter, but `s[left] == s[right]` compares UTF-16 code units exactly, so `'L' != 'l'` and `"Level"` is rejected. The two-pointer algorithm is correct; the comparison isn't.

**Fix.** Normalise both characters the same way before comparing: `char.ToUpperInvariant(a) != char.ToUpperInvariant(b)`. Use the *invariant* culture so the result doesn't depend on the server's culture. Turkish `i` / `İ` casing is the classic example. The loop stays O(n) time and O(1) extra space, with no allocation of a lowered copy.

**Watch for.** This is correct for the stated input (ASCII letters only). For general text you would also need to decide about spaces, punctuation and Unicode: combining characters and surrogate pairs mean "character" isn't the same as `char`, so you would compare text elements or normalised strings instead. The regression test: `"Level"` is a palindrome, `"Lever"` isn't, and the empty string and a single letter are.

**Real-world example**

```csharp
static bool IsPalindrome(string s)
{
    for (int left = 0, right = s.Length - 1; left < right; left++, right--)
        if (char.ToUpperInvariant(s[left]) != char.ToUpperInvariant(s[right]))
            return false;
    return true;
}

System.Diagnostics.Debug.Assert(IsPalindrome("Level"));
System.Diagnostics.Debug.Assert(!IsPalindrome("Lever"));
```

**Walkthrough.** For `Level`, the outer pair becomes `L/L` and the inner pair becomes `E/E`. The middle character matches itself, so the loop can stop when the pointers meet. `Lever` fails immediately on `L/R`. The ASCII restriction lets each comparison use one character per side.

**Official documentation**

- [Strings in C#](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/strings/)

**Keywords:** `String Manipulation, scenario, mixed, case`

**Follow-ups:**

- What changes if punctuation should be ignored?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Array Scans and Counting

**topic_id:** `coding-arrays`\
**priority:** `Core`\
**category:** `Coding`

## coding-arrays-001 --- Count strictly decreasing-by-1 subarrays of length at least 2

**question_id:** `coding-arrays-001`\
**topic_id:** `coding-arrays`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Count subarrays of length ≥ 2 in which every element is exactly 1 less than the previous one (e.g. `5, 4, 3`).

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Track `run`, the number of consecutive "drop by 1" steps ending at `i`. Every such step extends `run` subarrays that end at `i`, so add `run` to the answer. Reset `run` to 0 when the step is not −1.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static long CountDecreasingByOne(int[] a)
{
    long total = 0, run = 0;
    for (var i = 1; i < a.Length; i++)
    {
        run = (long)a[i - 1] - a[i] == 1 ? run + 1 : 0;
        total += run;
    }
    return total;
}
```

**Walkthrough.** In `[5,4,3,1]`, the 4 ends one valid slice. The 3 ends two, `[4,3]` and `[5,4,3]`. Each previous slice extends by one, and the last pair starts a new slice. The gap to 1 resets the run. Summing `1 + 2 + 0` counts each slice at its unique right endpoint.

**Quick checks.** `[5, 4, 3, 7, 6]` → `[5,4] [4,3] [5,4,3] [7,6]` = `4`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `array, counting, c#, interview`

**Follow-ups:**

-   How would you list the subarrays instead of counting them?
-   What if the step could be any fixed value k?

## coding-arrays-002 --- Minimum increments for a strictly increasing array

**question_id:** `coding-arrays-002`\
**topic_id:** `coding-arrays`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

You may only add 1 to elements. Return the minimum total number of increments that makes the array strictly increasing.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Walk left to right keeping the previous (already fixed) value. If `a[i] <= prev`, raise it to `prev + 1` and add the difference; otherwise keep it. Raising as little as possible keeps later elements cheap.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static long GetMinimumIncrement(int[] a)
{
    if (a.Length == 0) return 0;
    long ops = 0, prev = a[0];
    for (var i = 1; i < a.Length; i++)
    {
        if (a[i] <= prev)
        {
            prev++;                  // smallest legal value
            ops += prev - a[i];
        }
        else prev = a[i];
    }
    return ops;
}
```

**Walkthrough.** With `[3,2,2]`, the first 2 must reach 4, costing 2. The second must now reach 5, costing 3. Comparing against the original predecessor would miss that dependency. Raising either earlier value any further only increases the minimum allowed for its successor.

**Quick checks.** `[1, 1, 1]` → `0 + 1 + 2 = 3`; `[1, 5, 2, 4, 1]` → `14`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `array, greedy, c#, interview`

**Follow-ups:**

-   How does the result change if equal neighbours are allowed (non-decreasing)?
-   Can a decrement also be allowed? What then?

## coding-arrays-003 --- Minimum unit moves to equalize an array

**question_id:** `coding-arrays-003`\
**topic_id:** `coding-arrays`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

One operation adds or subtracts 1 from a single element. Return the minimum operations to make all elements equal.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** The target that minimises the sum of absolute differences is the median. Sort, take the median, sum the distances.

**Complexity.** Time O(n log n); space O(n).

**Real-world example**

```csharp
public static long GetMinimumOperations(int[] a)
{
    if (a.Length == 0) return 0;
    var sorted = (int[])a.Clone();
    Array.Sort(sorted);
    long median = sorted[sorted.Length / 2];
    long ops = 0;
    foreach (var x in sorted) ops += Math.Abs(x - median);
    return ops;
}
```

**Walkthrough.** Pair the extremes of `[1,2,9,100]`. Any target between 1 and 100 costs 99 moves for that pair. The inner pair costs its minimum of 7 anywhere from 2 to 9. A median lies in both intervals, so the code can choose 9 and achieve 106 moves.

**Quick checks.** `[1, 10, 2, 9]` → target 9 or 2 → `16`; `[1, 2, 3]` → `2`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `array, greedy, c#, interview`

**Follow-ups:**

-   Why is the median optimal and not the mean?
-   How would you do it in O(n) on average?

## coding-arrays-004 --- Minimum Hits Needed

**question_id:** `coding-arrays-004`\
**topic_id:** `coding-arrays`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Each enemy has a health value and one hit removes `damage` health from one enemy. Return the minimum number of hits to defeat all of them.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Enemies are independent, so the answer is the sum of `ceil(health / damage)`. Use integer arithmetic `(h + d - 1) / d` in `long` to avoid overflow.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static long MinimumHits(int[] health, int damage)
{
    long hits = 0;
    foreach (var h in health)
        if (h > 0) hits += ((long)h + damage - 1) / damage;
    return hits;
}
```

**Walkthrough.** With damage 4 and health `[5,3]`, the first target takes two hits and the second takes one. Pooling health would predict two hits because the total is 8, but unused damage cannot transfer. Adding 3 before integer division rounds each positive target up separately.

**Quick checks.** `health = [10, 4, 7]`, `damage = 3` → `4 + 2 + 3 = 9`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `greedy, math, c#, interview`

**Follow-ups:**

-   What if a hit can also splash damage to a neighbour?
-   How do you guard against integer overflow?

## coding-arrays-005 --- Total and peak increments for a non-decreasing array

**question_id:** `coding-arrays-005`\
**topic_id:** `coding-arrays`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

You may only increase elements. Make the array non-decreasing with the fewest total increments, and report both the total and the largest increment applied to any one element.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Keep the running maximum. Any element below it must be raised to exactly that maximum — no less (still not ascending) and no more (wasted). The largest single increment is the biggest gap `runningMax - a[i]`.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static (long Total, long MaxSingle) MakeAscending(int[] a)
{
    if (a.Length == 0) return (0, 0);
    long total = 0;
    long maxSingle = 0;
    var ceiling = a[0];
    for (var i = 1; i < a.Length; i++)
    {
        if (a[i] < ceiling)
        {
            long gap = (long)ceiling - a[i];
            total += gap;
            maxSingle = Math.Max(maxSingle, gap);
        }
        else ceiling = a[i];
    }
    return (total, maxSingle);
}
```

**Walkthrough.** For `[6,2,5,8]`, the corrected prefix ends at 6 after raising 2 by 4. The next 5 still needs 1 because it follows the corrected 6. The gaps sum to 5 and the largest is 4. A gap can exceed `int.MaxValue` even when both inputs fit in an `int`.

**Quick checks.** `[3, 1, 4, 1, 5]` → total `2 + 3 = 5`, max single `3`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `array, greedy, c#, interview`

**Follow-ups:**

-   Why raise an element to exactly the running maximum and no higher?
-   How would you report which elements were changed?

## coding-arrays-006 --- Find Length of Longest Bitonic Subarray

**question_id:** `coding-arrays-006`\
**topic_id:** `coding-arrays`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

A bitonic subarray strictly increases and then strictly decreases (either part may be a single element). Return the length of the longest one.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Precompute `inc[i]` = length of the strictly increasing run ending at `i`, and `dec[i]` = length of the strictly decreasing run starting at `i`. The best bitonic subarray peaking at `i` has length `inc[i] + dec[i] - 1`.

**Complexity.** Time O(n); space O(n).

**Real-world example**

```csharp
public static int LongestBitonicSubarray(int[] a)
{
    var n = a.Length;
    if (n == 0) return 0;
    var inc = new int[n];
    var dec = new int[n];
    Array.Fill(inc, 1);
    Array.Fill(dec, 1);

    for (var i = 1; i < n; i++)
        if (a[i] > a[i - 1]) inc[i] = inc[i - 1] + 1;
    for (var i = n - 2; i >= 0; i--)
        if (a[i] > a[i + 1]) dec[i] = dec[i + 1] + 1;

    var best = 1;
    for (var i = 0; i < n; i++)
        best = Math.Max(best, inc[i] + dec[i] - 1);
    return best;
}
```

**Walkthrough.** At the 5 in `[1,3,5,4,2]`, the forward pass records 3 elements ending there and the reverse pass records 3 starting there. Both include 5, so the combined length is `3 + 3 - 1 = 5`. Equal neighbours break a strict slope.

**Quick checks.** `[1, 3, 5, 4, 2, 6]` → `[1,3,5,4,2]` = `5`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `array, dynamic programming, c#, interview`

**Follow-ups:**

-   Can you solve it in O(1) extra space?
-   How does this differ from the longest increasing subsequence?

## coding-arrays-007 --- Merge 2 Arrays

**question_id:** `coding-arrays-007`\
**topic_id:** `coding-arrays`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Merge two sorted arrays into a single sorted array.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Two pointers, always copying the smaller head; then drain whichever array remains. Using `<=` keeps the merge stable.

**Complexity.** Time O(n + m); space O(n + m).

**Real-world example**

```csharp
public static int[] MergeSorted(int[] a, int[] b)
{
    var result = new int[a.Length + b.Length];
    int i = 0, j = 0, k = 0;
    while (i < a.Length && j < b.Length)
        result[k++] = a[i] <= b[j] ? a[i++] : b[j++];
    while (i < a.Length) result[k++] = a[i++];
    while (j < b.Length) result[k++] = b[j++];
    return result;
}
```

**Walkthrough.** Merge `[1,4]` with `[2,3]`. After emitting 1, the left pointer stays on 4 while 2 and 3 win the next comparisons. The right side is now empty, so only the tail loop can copy 4. Every emitted element advances exactly one input pointer.

**Quick checks.** `[1, 4, 7]` + `[2, 3, 9]` → `[1, 2, 3, 4, 7, 9]`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `array, merge, c#, interview`

**Follow-ups:**

-   How would you merge in place when the first array has spare capacity?
-   How would you merge k sorted arrays?

## coding-arrays-008 --- First missing positive integer

**question_id:** `coding-arrays-008`\
**topic_id:** `coding-arrays`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Return the smallest positive integer that is missing from an unsorted array.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Cyclic placement: swap each value `v` in `1..n` into index `v - 1`. A second pass finds the first index where `nums[i] != i + 1`. (For the single-missing version `n(n+1)/2 − sum` also works.) Note: it mutates the input — copy first if needed.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static int FirstMissingPositive(int[] nums)
{
    var n = nums.Length;
    for (var i = 0; i < n; i++)
    {
        while (nums[i] > 0 && nums[i] <= n && nums[nums[i] - 1] != nums[i])
        {
            var target = nums[i] - 1;
            (nums[i], nums[target]) = (nums[target], nums[i]);
        }
    }
    for (var i = 0; i < n; i++)
        if (nums[i] != i + 1) return i + 1;
    return n + 1;
}
```

**Walkthrough.** On `[3,4,-1,1]`, placing 3 and then 4 yields `[-1,1,3,4]`. Rechecking the same slot places 1 at index 0. The first mismatch in `[1,-1,3,4]` is index 1, so 2 is missing. On `[1,1]` the destination check prevents swapping equal values forever.

**Quick checks.** `[3, 4, -1, 1]` → `2`; `[1, 2, 3]` → `4`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `array, math, c#, interview`

**Follow-ups:**

-   What if the input may not be modified?
-   How does the sum-formula version fail on duplicates?

## coding-arrays-009 --- Find Non-Repeated Elements

**question_id:** `coding-arrays-009`\
**topic_id:** `coding-arrays`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Return the elements that appear exactly once in the array, in their original order.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** One pass builds a frequency map; a second pass keeps elements whose count is 1, which preserves input order.

**Complexity.** Time O(n); space O(n).

**Real-world example**

```csharp
public static List<int> NonRepeated(int[] a)
{
    var counts = new Dictionary<int, int>();
    foreach (var x in a) counts[x] = counts.GetValueOrDefault(x) + 1;
    return a.Where(x => counts[x] == 1).ToList();
}
```

**Walkthrough.** In `[8,3,8,2]`, the first 8 looks unique until the third item arrives. Waiting until the counts are complete excludes both copies. Filtering the original sequence then returns `[3,2]` in encounter order.

**Quick checks.** `[4, 3, 2, 4, 1, 3]` → `[2, 1]`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `array, hash set, c#, interview`

**Follow-ups:**

-   How would you do it with O(1) extra space on sorted input?
-   What if elements are objects instead of integers?

## coding-arrays-010 --- Answer inclusive range sums with prefix sums

**question_id:** `coding-arrays-010`\
**topic_id:** `coding-arrays`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Given an array and queries `[l, r]` (inclusive, 0-based), return the sum of `a[l..r]` for each query.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Build a prefix-sum array once; each query is then `prefix[r + 1] - prefix[l]` in O(1). If the array also changes between queries, switch to a Fenwick tree.

**Complexity.** Time O(n + q); space O(n).

**Real-world example**

```csharp
public static long[] GetQueryAnswers(int[] a, int[][] queries)
{
    var prefix = new long[a.Length + 1];
    for (var i = 0; i < a.Length; i++) prefix[i + 1] = prefix[i] + a[i];
    return queries.Select(q => prefix[q[1] + 1] - prefix[q[0]]).ToArray();
}
```

**Walkthrough.** For `[4,-2,7]`, the prefix array is `[0,4,2,9]`. Entry 3 includes index 2, while entry 1 contains only the 4 before the requested range. Subtracting gives `9 - 4 = 5` for `[1,2]`. The leading zero lets the same formula handle ranges starting at 0.

**Quick checks.** `a = [1, 2, 3, 4]`, queries `[[0,1],[1,3]]` → `[3, 9]`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `queries, data structures, c#, interview`

**Follow-ups:**

-   How would you support updates between queries (Fenwick tree)?
-   How do you avoid overflow in the prefix sums?


## coding-arrays-incident-01 --- A rotation fails for long offsets

**question_id:** `coding-arrays-incident-01`\
**topic_id:** `coding-arrays`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A rotation fails for long offsets. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
var start = n - k;
```

**Answer**

**What happens.** `start = n - k` assumes `k <= n`. Rotating a 3-character string by 7 gives `start = -4`, and slicing with a negative index throws `ArgumentOutOfRangeException`. Rotation is periodic: rotating by 7 is the same as rotating by `7 % 3 = 1`.

**Fix.** Reduce the offset first: `start = (n - k % n) % n`. The outer `% n` turns a rotation by a multiple of n into `start = 0` instead of `n`. Handle the empty string before the modulo, since `k % 0` throws `DivideByZeroException`, and reject negative `k` (or define it as a left rotation) explicitly.

**Watch for.** For arrays rotated in place, the three-reversal trick (reverse all, reverse the first k, reverse the rest) gives O(n) time and O(1) extra space. The string version here allocates a new string, which is fine. The regression test: `"ABC"` rotated by 7 is `"CAB"`, by 3 is `"ABC"`, by 0 is `"ABC"`, and `""` by 7 is `""`.

**Real-world example**

```csharp
static string RotateRight(string text, int k)
{
    ArgumentOutOfRangeException.ThrowIfNegative(k);
    int n = text.Length;
    if (n == 0) return text;
    int start = (n - k % n) % n;
    return text[start..] + text[..start];
}

System.Diagnostics.Debug.Assert(RotateRight("ABC", 7) == "CAB");
System.Diagnostics.Debug.Assert(RotateRight("ABC", 3) == "ABC");
System.Diagnostics.Debug.Assert(RotateRight("", 7) == "");
```

**Walkthrough.** A right rotation by 7 on `ABC` is two complete turns plus one step. Reading from index 2 gives `CAB`. The outer remainder converts a full turn's starting index from 3 to 0. Empty input has no valid index, so return before taking a remainder.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `Array Scans and Counting, scenario, long, offsets`

**Follow-ups:**

- What changes if negative rotation means rotate left?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Greedy and Heap Problems

**topic_id:** `coding-greedy`\
**priority:** `Core`\
**category:** `Coding`

## coding-greedy-001 --- Maximum Revenue from Renting Highest-Stock VMs

**question_id:** `coding-greedy-001`\
**topic_id:** `coding-greedy`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

There are several VM types; `stock[i]` is the number of units of type `i`. Each of `customers` renters takes the type with the highest remaining stock and pays a price equal to that stock, then the stock drops by one. Return the maximum total revenue.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Greedy: always rent from the largest stock. Use a max-heap — pop the largest, add it to revenue, push back `stock - 1` if still positive. C# `PriorityQueue` is a min-heap, so negate the priority.

**Complexity.** Time O((n + m) log(n + 1)) for n stocks and up to m rentals. Space O(n).

**Real-world example**

```csharp
public static long MaxRevenue(IEnumerable<int> stock, int customers)
{
    var heap = new PriorityQueue<int, int>();
    foreach (var s in stock)
        if (s > 0) heap.Enqueue(s, -s);          // negate: max-heap

    long revenue = 0;
    while (customers-- > 0 && heap.TryDequeue(out var top, out _))
    {
        revenue += top;
        if (top > 1) heap.Enqueue(top - 1, -(top - 1));
    }
    return revenue;
}
```

**Walkthrough.** For stocks `[3,2]`, renting from the first earns 3 and leaves `[2,2]`. Either choice now earns 2, then the untouched 2 beats the remaining 1. The first three sales earn 7. Negative priorities make the largest available price leave the min-heap first.

**Quick checks.** `stock = [5, 3]`, `customers = 3` → `5 + 4 + 3 = 12`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `heap, greedy, c#, interview`

**Follow-ups:**

-   Why does a plain max-heap solution time out for very large customer counts?
-   How do you avoid overflow in the revenue total?

## coding-greedy-002 --- Batch VM rentals for a billion customers

**question_id:** `coding-greedy-002`\
**topic_id:** `coding-greedy`\
**difficulty:** `Senior`\
**question_type:** `Coding / Practical`

**Question**

A rental takes one unit from the VM type with the highest remaining stock and earns that pre-rental stock count. Given initial stocks, the number of customers can be huge (up to ~10^9), so a one-customer-at-a-time heap is too slow. Return the maximum revenue.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Sort stocks descending. Process the "layers" between consecutive distinct heights at once: with `width` types at the top height, dropping all of them from `high` to `low` sells `width * (high - low)` units whose total price is an arithmetic series. If customers run out mid-layer, sell whole levels, then the remainder at the next price.

**Complexity.** Time O(n log n); space O(n).

**Real-world example**

```csharp
public static long MaxRevenueLarge(int[] stock, long customers)
{
    var a = stock.Where(x => x > 0).OrderByDescending(x => x).ToArray();
    long revenue = 0;
    var width = 1;                                   // types currently at the top height
    for (var i = 0; i < a.Length && customers > 0; i++, width++)
    {
        long high = a[i];
        long low = i + 1 < a.Length ? a[i + 1] : 0;
        long full = (high - low) * width;            // units sold to flatten this layer

        if (customers >= full)
        {
            revenue += width * (Tri(high) - Tri(low));
            customers -= full;
        }
        else
        {
            var levels = customers / width;
            var rest = customers % width;
            var newHigh = high - levels;
            revenue += width * (Tri(high) - Tri(newHigh)) + rest * newHigh;
            customers = 0;
        }
    }
    return revenue;

    static long Tri(long v) => v * (v + 1) / 2;
}
```

**Walkthrough.** With `[5,5,2]` and five customers, draining both top stocks to 2 would take six sales. Dividing five by `width = 2` gives two full levels and one leftover sale. The levels earn `2 * (5 + 4)` and the leftover earns 3, for 21. The triangular difference sums just the full levels.

**Quick checks.** `stock = [5, 3]`, `customers = 3` → `12`; `customers = 100` → `15 + 6 = 21` (everything sold).

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `heap, greedy, c#, interview`

**Follow-ups:**

-   Why does processing whole price layers beat a heap here?
-   What happens when customers exceed the total stock?

## coding-greedy-003 --- Maximize Integer with Swap

**question_id:** `coding-greedy-003`\
**topic_id:** `coding-greedy`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

You may swap two digits of a non-negative integer at most once. Return the largest number you can make.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Record the last index of each digit 0–9. For each position left to right, look for a larger digit (9 down) that occurs later; swap with its **last** occurrence and stop. If none exists the number is already maximal. Use `long` because a swap can push the value past `int.MaxValue`.

**Complexity.** Time O(d); space O(1).

**Real-world example**

```csharp
public static long MaximumSwap(long num)
{
    var digits = num.ToString().ToCharArray();
    var last = new int[10];
    for (var i = 0; i < digits.Length; i++) last[digits[i] - '0'] = i;

    for (var i = 0; i < digits.Length; i++)
    {
        for (var d = 9; d > digits[i] - '0'; d--)
        {
            if (last[d] > i)
            {
                (digits[i], digits[last[d]]) = (digits[last[d]], digits[i]);
                return long.Parse(new string(digits));
            }
        }
    }
    return num;
}
```

**Walkthrough.** For `1993`, swapping with the first 9 yields `9193`, while swapping with the last yields `9913`. Both improve the thousands digit equally. Moving the displaced 1 as far right as possible preserves the larger hundreds digit.

**Quick checks.** `2736` → `7236`; `9973` → `9973`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `greedy, string or array, c#, interview`

**Follow-ups:**

-   Why swap with the last occurrence of the larger digit?
-   How would you allow k swaps?

## coding-greedy-004 --- Merge card packets at minimum cost

**question_id:** `coding-greedy-004`\
**topic_id:** `coding-greedy`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

There are packets of cards with sizes `packets[i]`. Merging two packets costs the sum of their sizes. Return the minimum total cost to merge all packets into one.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Optimal merge pattern (Huffman-style): always merge the two smallest packets, because small packets get re-added to the cost the most times. A min-heap does this in `O(log n)` per merge.

**Complexity.** Time O(n log n); space O(n).

**Real-world example**

```csharp
public static long MinMergeCost(IEnumerable<int> packets)
{
    var heap = new PriorityQueue<long, long>();
    foreach (var p in packets) heap.Enqueue(p, p);

    long cost = 0;
    while (heap.Count > 1)
    {
        var merged = heap.Dequeue() + heap.Dequeue();
        cost += merged;
        heap.Enqueue(merged, merged);
    }
    return cost;
}
```

**Walkthrough.** With packets `[2,3,9]`, merging 2 and 3 costs 5, then merging 5 with 9 costs 14. Starting with 3 and 9 costs `12 + 14` instead. The first pair contributes twice, which is why the smallest weights should bear those repeated charges.

**Quick checks.** `[4, 3, 2, 6]` → `5 + 9 + 15 = 29`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `greedy, heap, c#, interview`

**Follow-ups:**

-   Why do the two smallest packets merge first?
-   How does this relate to Huffman coding?


## coding-greedy-incident-01 --- A scheduler books only one of three slots

**question_id:** `coding-greedy-incident-01`\
**topic_id:** `coding-greedy`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A scheduler books only one of three slots. Maximize the number of non-overlapping jobs with nonnegative start times. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
jobs.OrderBy(j => j.Start)
```

**Answer**

**What happens.** Sorting by *start* time and greedily taking each job that fits picks `(0,9)` first because it starts earliest. It occupies the whole range, and the two short jobs `(1,3)` and `(3,5)` that could both have run are rejected. The answer is 1 instead of 2.

**Fix.** Sort by *end* time and take each job whose start is at or after the end of the last accepted job. Finishing earliest leaves the most room for the remaining jobs, and an exchange argument proves it is optimal: any optimal schedule can swap its first job for the earliest-finishing one without losing a job. That is O(n log n) for the sort plus O(n) for the scan.

**Watch for.** The boundary rule: here a job starting exactly when the previous one ends is allowed (`job.Start < end` rejects only overlaps). If intervals are closed, change it to `<=`. This greedy maximises the *count*. If jobs have weights or values, you need dynamic programming instead. The regression test: `[(0,9),(1,3),(3,5)]` gives 2, and `[(1,4),(2,5)]` gives 1.

**Real-world example**

```csharp
static int MaxJobs((int Start, int End)[] jobs)
{
    int end = 0, count = 0;
    foreach (var job in jobs.OrderBy(j => j.End))
    {
        if (job.Start < end) continue;
        end = job.End;
        count++;
    }
    return count;
}

System.Diagnostics.Debug.Assert(MaxJobs([(0,9), (1,3), (3,5)]) == 2);
System.Diagnostics.Debug.Assert(MaxJobs([(1,4), (2,5)]) == 1);
```

**Walkthrough.** Sorting by start takes `[0,9)` and blocks both shorter jobs. Sorting by finish takes `[1,3)` then `[3,5)` because the end is exclusive. Replacing the first job of any optimal schedule with the earliest finisher leaves every later job feasible. Repeat that argument on the remaining jobs.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `Greedy and Heap Problems, scenario, three, slots`

**Follow-ups:**

- What changes if jobs have different rewards?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Hash Maps and Simulation

**topic_id:** `coding-hashing`\
**priority:** `Strong`\
**category:** `Coding`

## coding-hashing-001 --- Design Authentication Manager

**question_id:** `coding-hashing-001`\
**topic_id:** `coding-hashing`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Tokens live for `timeToLive` seconds. Implement `Generate(tokenId, t)`, `Renew(tokenId, t)` (only if the token has not expired at `t`; it then expires at `t + timeToLive`) and `CountUnexpiredTokens(t)`. A token expiring exactly at `t` counts as expired.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Store each token's expiry time in a dictionary. Renew only when `expiry > t`. Counting scans the values; for very large inputs keep a time-ordered structure and drop expired entries lazily.

**Complexity.** Time O(1) generate/renew, O(n) count; space O(n).

**Real-world example**

```csharp
public sealed class AuthenticationManager
{
    private readonly int _ttl;
    private readonly Dictionary<string, int> _expiry = new();

    public AuthenticationManager(int timeToLive) => _ttl = timeToLive;

    public void Generate(string tokenId, int currentTime)
        => _expiry[tokenId] = currentTime + _ttl;

    public void Renew(string tokenId, int currentTime)
    {
        if (_expiry.TryGetValue(tokenId, out var expiresAt) && expiresAt > currentTime)
            _expiry[tokenId] = currentTime + _ttl;
    }

    public int CountUnexpiredTokens(int currentTime)
    {
        var count = 0;
        foreach (var expiresAt in _expiry.Values)
            if (expiresAt > currentTime) count++;
        return count;
    }
}
```

**Walkthrough.** With a lifetime of 5, generation at time 10 sets expiry to 15. Renewal at 14 replaces it with 19. At 19 the strict comparison fails, so renewal cannot revive the token. Counting must use the same boundary even if the dictionary still contains the key.

**Quick checks.** `ttl = 5`: `Generate("a", 2)` → expires 7; `Renew("a", 6)` → expires 11; `CountUnexpiredTokens(10)` → `1`; `Renew("a", 11)` is ignored.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `hash map, simulation, c#, interview`

**Follow-ups:**

-   How would you make CountUnexpiredTokens faster than O(n)?
-   How would you make this thread-safe?

## coding-hashing-002 --- Find Common Keys in Product Recommendations

**question_id:** `coding-hashing-002`\
**topic_id:** `coding-hashing`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Several users each have a list of recommended product keys. Return the keys that appear in every list, sorted.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Count in how many lists each key appears, de-duplicating inside a list with a `HashSet` so repeats do not inflate the count. Keys whose count equals the number of lists are common.

**Complexity.** Time O(total items); space O(distinct keys).

**Real-world example**

```csharp
public static List<string> CommonKeys(IReadOnlyList<IEnumerable<string>> lists)
{
    if (lists.Count == 0) return new List<string>();
    var counts = new Dictionary<string, int>();
    foreach (var list in lists)
        foreach (var key in new HashSet<string>(list))
            counts[key] = counts.GetValueOrDefault(key) + 1;

    return counts.Where(kv => kv.Value == lists.Count)
                 .Select(kv => kv.Key)
                 .OrderBy(k => k, StringComparer.Ordinal)
                 .ToList();
}
```

**Walkthrough.** For lists `[A,A,B]` and `[B,C]`, counting occurrences would give A two votes even though the second list lacks it. Deduplicating within each list gives A one vote and B two. Only B reaches the number of lists.

**Quick checks.** `[["a","b","c"], ["b","c","d"], ["c","b"]]` → `["b", "c"]`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `hash set, hash map, c#, interview`

**Follow-ups:**

-   How would you handle a very large number of lists?
-   What changes if keys need only appear in a majority of lists?

## coding-hashing-003 --- Compare Products from Three Separate Lists

**question_id:** `coding-hashing-003`\
**topic_id:** `coding-hashing`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Three lists of product IDs from three sources. Return the IDs that appear in at least two of the lists, sorted ascending.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Count the number of *lists* (not occurrences) containing each ID using a `HashSet` per list, then keep IDs with count ≥ 2. Changing the threshold to 3 gives "in all three".

**Complexity.** Time O(n); space O(n).

**Real-world example**

```csharp
public static List<int> ProductsInAtLeastTwo(int[] a, int[] b, int[] c)
{
    var seen = new Dictionary<int, int>();
    foreach (var list in new[] { a, b, c })
        foreach (var id in new HashSet<int>(list))
            seen[id] = seen.GetValueOrDefault(id) + 1;

    return seen.Where(kv => kv.Value >= 2)
               .Select(kv => kv.Key)
               .OrderBy(id => id)
               .ToList();
}
```

**Walkthrough.** For `[4,4,7]`, `[7,9]` and `[9]`, the list counts are 1 for 4 and 2 each for 7 and 9. Deduplicating each source prevents 4 from qualifying. Requiring all three sources would discard both valid products.

**Quick checks.** `a=[1,1,3], b=[3,4], c=[4,5]` → `[3, 4]`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `array, hash map, c#, interview`

**Follow-ups:**

-   How would you require presence in all three lists instead?
-   How would you keep memory low for huge lists?


## coding-hashing-incident-01 --- A pair finder reuses one element

**question_id:** `coding-hashing-incident-01`\
**topic_id:** `coding-hashing`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A pair finder reuses one element. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
seen.Add(x); if(seen.Contains(target-x)) return true;
```

**Answer**

**What happens.** The code adds `x` to the set and *then* checks for `target - x`. When `x` is exactly half the target (5 with target 10), it finds itself and reports a pair even though there is only one 5. The question requires two different elements.

**Fix.** Check before inserting: look for `target - x` among the values seen *so far*, then add `x`. A match must then come from an earlier index. This is still a single O(n) pass with O(n) extra memory. Using `long` for `target - x` avoids integer overflow when values are near `int.MinValue` or `int.MaxValue`.

**Watch for.** If the question asks for indices rather than a boolean, store `value → index` in a `Dictionary`. If it asks for *all* pairs, duplicates and counting rules need a precise definition. The regression test: `[5]` with target 10 returns false, `[5,5]` returns true, and `[int.MaxValue, 1]` with target `int.MinValue` doesn't overflow.

**Real-world example**

```csharp
static bool HasPair(int[] values, int target)
{
    var seen = new HashSet<long>();
    foreach (int x in values)
    {
        if (seen.Contains((long)target - x)) return true;
        seen.Add(x);
    }
    return false;
}

System.Diagnostics.Debug.Assert(!HasPair([5], 10));
System.Diagnostics.Debug.Assert(HasPair([5, 5], 10));
```

**Walkthrough.** Before each lookup, the set represents earlier indices only. For target 10 the first 5 finds nothing and is stored. A second 5 can then match the first. Inserting before the lookup would let a single 5 supply both indices.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `Hash Maps and Simulation, scenario, reuses, element`

**Follow-ups:**

- What changes if the caller needs the original indices?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Intervals and Range Sweeps

**topic_id:** `coding-windows`\
**priority:** `Strong`\
**category:** `Coding`

## coding-windows-001 --- Minimum rooms for half-open meeting intervals

**question_id:** `coding-windows-001`\
**topic_id:** `coding-windows`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Given meeting intervals `[start, end)`, return the minimum number of rooms so no two overlapping meetings share one. A meeting ending at `t` frees its room for one starting at `t`.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Sort start times and end times separately and sweep: if the next start is ≥ the earliest unfinished end, reuse that room; otherwise open a new one. (A min-heap of end times gives the same result.)

**Complexity.** Time O(n log n); space O(n).

**Real-world example**

```csharp
public static int MinMeetingRooms(List<List<int>> intervals)
{
    var starts = intervals.Select(i => i[0]).OrderBy(x => x).ToArray();
    var ends = intervals.Select(i => i[1]).OrderBy(x => x).ToArray();

    int rooms = 0, endPtr = 0;
    foreach (var start in starts)
    {
        if (start >= ends[endPtr]) endPtr++;   // a meeting finished: reuse its room
        else rooms++;                          // everything still running: need another room
    }
    return rooms;
}
```

**Walkthrough.** For `[1,4)`, `[2,3)` and `[3,5)`, the first two starts allocate two rooms. At 3 the earliest end is also 3, so advancing `endPtr` reuses that room. The counter stays at 2 because it tracks rooms allocated across the schedule, even after some become free.

**Quick checks.** `[[0,30],[5,10],[15,20]]` → `2`; `[[7,10],[2,4]]` → `1`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `intervals, sorting, heap, c#, interview`

**Follow-ups:**

-   Solve it again with a min-heap of end times.
-   What if a meeting ending at t must not share a room with one starting at t?

## coding-windows-002 --- Optimize Streaming Platform Sessions

**question_id:** `coding-windows-002`\
**topic_id:** `coding-windows`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

`usage[i]` is the data used by session `i` (positive). Find the longest run of consecutive sessions whose total usage fits within `capacity`.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Variable-size sliding window: extend `right`, and while the total exceeds `capacity` shrink from `left`. Because all values are positive, each pointer only moves forward.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static int LongestSessionRun(int[] usage, int capacity)
{
    long sum = 0;
    int left = 0, best = 0;
    for (var right = 0; right < usage.Length; right++)
    {
        sum += usage[right];
        while (sum > capacity && left <= right)
            sum -= usage[left++];
        best = Math.Max(best, right - left + 1);
    }
    return best;
}
```

**Walkthrough.** With capacity 5 and usage `[2,3,4,1]`, adding 4 raises the sum to 9. Dropping 2 leaves 7, so a single removal is insufficient. Dropping 3 leaves 4 and the next 1 fits. Nonnegative usage guarantees extending an over-budget window cannot repair it.

**Quick checks.** `usage = [2, 1, 3, 2, 1]`, `capacity = 6` → `[1,3,2]` or `[3,2,1]` = `3`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `sliding window, queue, c#, interview`

**Follow-ups:**

-   Why does the sliding window need strictly positive values?
-   How would you also return the window position?


## coding-windows-incident-01 --- A rolling sum double counts the first item

**question_id:** `coding-windows-incident-01`\
**topic_id:** `coding-windows`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A rolling sum double counts the first item. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
sum += a[i];
```

**Answer**

**What happens.** A sliding window sum should add the element entering the window and subtract the one leaving. The buggy loop only adds, so after the window moves the first element is still counted. Each output after the first includes every earlier element, and the "rolling" sum is really a running total.

**Fix.** Sum the first `k` items, emit that, then for each new index `i` do `sum += a[i] - a[i - k]` and emit. That is O(n) time and O(1) extra space instead of O(n·k) for re-summing each window. Validate `1 <= k <= a.Length` up front, and accumulate in `long` so large values don't overflow.

**Watch for.** Off-by-one errors: the outgoing element for the window ending at `i` is `a[i - k]`. With floating-point values, repeated add/subtract accumulates rounding error, so recompute periodically or use decimal. The regression test: `[1,2,4]` with `k = 2` yields `[3, 6]`, with `k = 3` yields `[7]`, and `k = 0` or `k = 4` throws.

**Real-world example**

```csharp
static IEnumerable<long> WindowSums(int[] a, int k)
{
    if (k < 1 || k > a.Length) throw new ArgumentOutOfRangeException(nameof(k));
    long sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    yield return sum;
    for (int i = k; i < a.Length; i++)
    {
        sum += (long)a[i] - a[i - k];
        yield return sum;
    }
}

System.Diagnostics.Debug.Assert(WindowSums([1,2,4], 2).SequenceEqual([3L,6L]));
System.Diagnostics.Debug.Assert(WindowSums([1,2,4], 3).Single() == 7);
```

**Walkthrough.** For width 2 over `[1,2,4]`, the initial sum is 3. Adding 4 alone gives 7, which still includes 1. Index `i - k` identifies exactly that outgoing value. The update gives `3 + 4 - 1 = 6` while retaining the shared 2.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `Intervals and Range Sweeps, scenario, first, item`

**Follow-ups:**

- What changes if the sum exceeds the integer range?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Binary Search Trees and JSON Filtering

**topic_id:** `coding-trees`\
**priority:** `Strong`\
**category:** `Coding`

## coding-trees-001 --- Search Values in a Binary Search Tree

**question_id:** `coding-trees-001`\
**topic_id:** `coding-trees`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Given the root of a BST and a list of query values, return for each query whether it exists in the tree.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** Walk down iteratively: go left when the value is smaller than the node, right when larger. Each query costs the tree height — O(log n) when balanced.

**Complexity.** Time O(q · h); space O(1) extra.

**Real-world example**

```csharp
public sealed class TreeNode
{
    public int Val;
    public TreeNode? Left, Right;
    public TreeNode(int val) => Val = val;
}

public static bool Contains(TreeNode? root, int value)
{
    while (root is not null)
    {
        if (value == root.Val) return true;
        root = value < root.Val ? root.Left : root.Right;
    }
    return false;
}

public static bool[] SearchValues(TreeNode? root, int[] queries)
    => queries.Select(q => Contains(root, q)).ToArray();
```

**Walkthrough.** Searching for 6 under root 8 sends the search left. At 3 it goes right to 6. Each comparison rules out an entire subtree because of the ordering constraint. In a chain of increasing keys there may be no substantial subtree to skip, so the search can visit every node.

**Quick checks.** BST `4 / (2, 7)`, queries `[2, 5, 7]` → `[true, false, true]`.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `tree, bst, c#, interview`

**Follow-ups:**

-   How would you write this recursively and what is the stack risk?
-   How would you handle duplicates in the tree?

## coding-trees-002 --- Retrieve and Filter Elite Clubs from Football Teams API

**question_id:** `coding-trees-002`\
**topic_id:** `coding-trees`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Call a paginated REST endpoint that returns `{ page, total_pages, data: [...] }`, fetch **every** page, and return the names of clubs that qualify as "elite" (here: at least `minTitles` titles). The field names are assumed — adapt the record to the real payload.

**Answer**

*Statement note: the source list only gives the title, so this problem statement is a best-guess reconstruction. Verify it against the real prompt.*

**Approach.** Loop pages until `total_pages`, deserialising with `HttpClient.GetFromJsonAsync` and `JsonPropertyName` for snake_case. Filter with LINQ, sort for deterministic output. Take an injected `HttpClient` so the function is testable with a fake handler.

**Complexity.** Time O(pages + clubs); space O(clubs).

**Real-world example**

```csharp
using System.Net.Http.Json;
using System.Text.Json.Serialization;

public sealed record Team(
    [property: JsonPropertyName("name")] string Name,
    [property: JsonPropertyName("country")] string Country,
    [property: JsonPropertyName("titles")] int Titles);

public sealed record TeamsPage(
    [property: JsonPropertyName("page")] int Page,
    [property: JsonPropertyName("total_pages")] int TotalPages,
    [property: JsonPropertyName("data")] List<Team> Data);

public static async Task<List<string>> GetEliteClubsAsync(
    HttpClient http, string baseUrl, int minTitles, CancellationToken ct = default)
{
    var elite = new List<string>();
    var page = 1;
    int totalPages;
    do
    {
        var result = await http.GetFromJsonAsync<TeamsPage>($"{baseUrl}?page={page}", ct)
                     ?? throw new InvalidOperationException("Empty response.");
        elite.AddRange(result.Data.Where(t => t.Titles >= minTitles).Select(t => t.Name));
        totalPages = result.TotalPages;
    } while (++page <= totalPages);

    elite.Sort(StringComparer.Ordinal);
    return elite;
}
```

**Walkthrough.** Suppose page 1 contains Zeta with 4 titles and page 2 contains Alpha with 3 and Beta with 2. At a threshold of 3, Alpha qualifies by equality. Sorting after collecting both pages returns Alpha then Zeta. Sorting each page independently would leave Zeta first.

**Quick checks.** Pages return teams with titles `[12, 3]` and `[20, 1]`; `minTitles = 10` → the two clubs with 12 and 20 titles.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `api, json, filtering, c#, interview`

**Follow-ups:**

-   How would you add retries and a timeout with HttpClient?
-   How would you unit test it without calling the network?


## coding-trees-incident-01 --- A breadth-first report mixes depths

**question_id:** `coding-trees-incident-01`\
**topic_id:** `coding-trees`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A breadth-first report mixes depths. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
for(int i=0;i<q.Count;i++) VisitAndEnqueue(q);
```

**Answer**

**What happens.** The loop condition `i < q.Count` is re-evaluated every iteration, but the queue changes inside the loop: parents are dequeued and children enqueued. The loop processes some nodes from the next level as part of the current one (or stops early), so a level-by-level report mixes depths.

**Fix.** Freeze the level width before processing it: `int width = queue.Count;`, then dequeue exactly `width` nodes, enqueueing their children. After that loop, everything in the queue belongs to the next level. Each node is enqueued and dequeued once, so it's O(n) time and O(w) memory, where w is the widest level.

**Watch for.** For a general graph rather than a tree, keep a `visited` set or cycles loop forever. An alternative is to enqueue `(node, depth)` pairs, which is useful when you need the depth of individual nodes. The regression test: a root with three leaf children gives level sizes `[1, 3]`, an empty tree gives `[]`, and a chain of three gives `[1, 1, 1]`.

**Real-world example**

```csharp
static IEnumerable<int> LevelSizes(int[][] children)
{
    var queue = new Queue<int>();
    if (children.Length > 0) queue.Enqueue(0); // Tree rooted at node 0
    while (queue.Count > 0)
    {
        int width = queue.Count;
        for (int i = 0; i < width; i++)
        {
            int parent = queue.Dequeue();
            foreach (int child in children[parent]) queue.Enqueue(child);
        }
        yield return width;
    }
}

int[][] tree = [[1,2,3], [], [], []];
System.Diagnostics.Debug.Assert(LevelSizes(tree).SequenceEqual([1,3]));
```

**Walkthrough.** Start with just the root. Dequeuing it and adding three children changes the live count from 1 to 3. A loop testing that count again would process a child in the root's level. Capturing the initial width consumes exactly one node and leaves all three children for the next pass.

**Official documentation**

- [.NET collections](https://learn.microsoft.com/en-us/dotnet/standard/collections/)

**Keywords:** `Binary Search Trees and JSON Filtering, scenario, mixes, depths`

**Follow-ups:**

- What changes if the input is a graph with cycles?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Math and Circular Movement

**topic_id:** `coding-math`\
**priority:** `Useful`\
**category:** `Coding`

## coding-math-001 --- Count numbers of the form 3^x * 5^y within a range

**question_id:** `coding-math-001`\
**topic_id:** `coding-math`\
**difficulty:** `Mid`\
**question_type:** `Coding / Practical`

**Question**

Given `low` and `high`, count integers in `[low, high]` that can be written as `3^x * 5^y` with `x, y ≥ 0`.

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** There are only ~40 × ~27 such numbers below 10^18, so enumerate them. Each is unique (prime factorisation). Guard multiplication with a `> high / base` check to avoid overflow.

**Complexity.** Time O(log₃ high · log₅ high); space O(1).

**Real-world example**

```csharp
public static int CountThreeFive(long low, long high)
{
    var count = 0;
    for (long p3 = 1; p3 <= high;)
    {
        for (long v = p3; v <= high;)
        {
            if (v >= low) count++;
            if (v > high / 5) break;     // next *5 would pass high (or overflow)
            v *= 5;
        }
        if (p3 > high / 3) break;
        p3 *= 3;
    }
    return count;
}
```

**Walkthrough.** For `[1,15]`, successive powers of 3 start the rows `[1,5]`, `[3,15]` and `[9]`. Each number has a unique pair of prime exponents, so the count is 5 without a set. Testing against `high / 5` before multiplication prevents overflow on the final step.

**Quick checks.** `[1, 100]` → `1, 3, 5, 9, 15, 25, 27, 45, 75, 81` = `10`.

**Official documentation**

- [System.Math](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `math, enumeration, c#, interview`

**Follow-ups:**

-   What if x and y had to be strictly positive?
-   Why is enumeration enough and no search needed?

## coding-math-002 --- Shortest path to a tool on a circular carousel

**question_id:** `coding-math-002`\
**topic_id:** `coding-math`\
**difficulty:** `Junior`\
**question_type:** `Coding / Practical`

**Question**

Signature `toolchanger(List<string> tools, int startIndex, string target)`. The tools sit on a circular carousel. Each step moves one position left or right. Return the minimum number of moves from `startIndex` to reach `target` (−1 if absent; 0 if already there).

**Answer**

*Statement note: reconstructed from the title (the full prompt was not available).*

**Approach.** For every index holding `target` take the shorter way round the circle: `min(d, n - d)` where `d = |i - startIndex|`. Return the minimum across all matches.

**Complexity.** Time O(n); space O(1).

**Real-world example**

```csharp
public static int Toolchanger(List<string> tools, int startIndex, string target)
{
    var n = tools.Count;
    var best = -1;
    for (var i = 0; i < n; i++)
    {
        if (tools[i] != target) continue;
        var d = Math.Abs(i - startIndex);
        var steps = Math.Min(d, n - d);          // clockwise vs counter-clockwise
        if (best < 0 || steps < best) best = steps;
    }
    return best;
}
```

**Walkthrough.** On eight slots, moving from index 1 to 7 takes six steps directly or two via 0. These distances sum to eight. A second copy at index 2 takes just one step, so finding a matching name alone cannot end the search.

**Quick checks.** `["ballendmill","keywaycutter","slotdrill","facemill"]`, start 1, `"ballendmill"` → `1`; `["ballendmill","facemill","keywaycutter","slotdrill"]`, start 1, `"slotdrill"` → `2`.

**Official documentation**

- [System.Math](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `circular array, simulation, c#, interview`

**Follow-ups:**

-   What if the target appears more than once?
-   How would you return the direction as well as the distance?

## coding-math-incident-01 --- A midpoint wraps during binary search

**question_id:** `coding-math-incident-01`\
**topic_id:** `coding-math`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A midpoint wraps during binary search. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
(lo + hi) / 2
```

**Answer**

**What happens.** `(lo + hi) / 2` adds two large indices first. With `lo = 2,000,000,000` and `hi = 2,100,000,000`, the sum is 4.1 billion, above `int.MaxValue` (about 2.147 billion). In unchecked C# arithmetic it wraps to a negative number, so the midpoint is negative and the search indexes out of range or loops forever.

**Fix.** Halve the gap instead: `lo + (hi - lo) / 2`. For `0 <= lo <= hi`, `hi - lo` can't overflow, and the result always lies between `lo` and `hi`. Here the gap is 100,000,000 and the midpoint is 2,050,000,000.

**Watch for.** This rounds down, which matters for termination. With `lo = 4, hi = 5` the midpoint is 4, so the update rules (`lo = mid + 1` or `hi = mid`) must guarantee progress. Alternatives are `(int)(((uint)lo + (uint)hi) >> 1)` or doing the arithmetic in `long`. The regression test: the large bounds above give 2,050,000,000, and `(4, 5)` gives 4.

**Real-world example**

```csharp
static int Midpoint(int lo, int hi) => lo + (hi - lo) / 2;

System.Diagnostics.Debug.Assert(Midpoint(2_000_000_000, 2_100_000_000) == 2_050_000_000);
System.Diagnostics.Debug.Assert(Midpoint(4, 5) == 4);
```

**Walkthrough.** For ordered nonnegative indices, `hi - lo` fits in an `int`. Adding half that distance to `lo` cannot exceed `hi`. With an odd distance the division rounds down, so adjacent indices return the lower one. A search that discards that midpoint must advance to `mid + 1`.

**Official documentation**

- [System.Math](https://learn.microsoft.com/en-us/dotnet/api/system.math)

**Keywords:** `Math and Circular Movement, scenario, binary, search`

**Follow-ups:**

- What changes if the search uses signed negative bounds?
- What would a caller relying on the previous behavior need to change?
