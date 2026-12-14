# TOPIC --- Text, Serialization and Time
**topic_id:** `dn-text`
**priority:** `Core`

<!-- Batch 4 from dotnet-fundamentals.pdf: strings (1524-1592), regex (1820-1846), dates/times (1011-1070), System.Text.Json (1858-1980, 2037-2060). Staged outside data/question-bank. The serializer-chooser section (2200-2244) was not fully read; extend if wanted. -->

## dn-text-101 --- Why is string immutable, and when should you use StringBuilder?

**question_id:** `dn-text-101`\
**topic_id:** `dn-text`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

Why is string immutable, and when should you use StringBuilder?

**Answer**

Every `String` method that appears to modify a string (`Replace`, `Trim`, `Insert`, `+`) returns a new string object and allocates memory. For a few concatenations that is fine, but in loops or when building large text from many pieces it creates garbage and copying. `StringBuilder` (in `System.Text`) keeps a mutable buffer with a capacity and length that grows as needed, with `Append`, `Insert`, `Remove` and `Replace`; call `ToString()` to produce the final string. Pre-size it with the capacity constructor when you know the rough length. For simple known-count concatenation, interpolation or `string.Concat`/`Join` is clearer and often as fast.

Example: build in a loop with `StringBuilder`.

```csharp
var sb = new StringBuilder(capacity: 256);
foreach (var row in rows) sb.Append(row.Id).Append(',').AppendLine(row.Name);   // no new string per append
string csv = sb.ToString();
string s = ""; foreach (var row in rows) s += row.Name;                           // O(n^2) copying
```

**Keywords:** `string, immutability, StringBuilder, allocation, capacity, Append, concatenation`

**Follow-ups:**

-   How does `string.Create` or `Span<char>` avoid allocations?
-   What is string interning?

## dn-text-102 --- What is the difference between culture-sensitive, ordinal and invariant string comparison?

**question_id:** `dn-text-102`\
**topic_id:** `dn-text`\
**difficulty:** `Mid`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between culture-sensitive, ordinal and invariant string comparison?

**Answer**

`String.Compare`, `CompareTo`, `StartsWith`, `IndexOf` and `ToUpper`/`ToLower` are culture-aware by default (current culture), so results can change per machine, for example the Turkish dotless i. `String.CompareOrdinal`/`StringComparison.Ordinal` compare raw UTF-16 code units: fastest, culture-independent and right for identifiers, paths, keys and protocol text. `StringComparison.OrdinalIgnoreCase` is the safe case-insensitive choice for those. `InvariantCulture` applies fixed culture rules and suits persisted, culture-neutral linguistic data. `String.Equals` is case-sensitive and ordinal by default. Always pass an explicit `StringComparison` (analyzer CA1307/CA1309), and use `ToUpperInvariant`/`ToLowerInvariant` for normalisation.

Example: pick the comparison deliberately.

```csharp
bool a = string.Equals(x, y, StringComparison.Ordinal);               // identifiers, keys, protocols
bool b = string.Equals(x, y, StringComparison.OrdinalIgnoreCase);     // case-insensitive, culture-free
bool c = string.Compare(x, y, StringComparison.CurrentCulture) == 0;  // user-facing text
"i".ToUpper(new CultureInfo("tr-TR"));                                // "İ" - culture changes the result
```

**Keywords:** `StringComparison, Ordinal, OrdinalIgnoreCase, InvariantCulture, CurrentCulture, Turkish i`

**Follow-ups:**

-   Why does `"i".ToUpper()` differ under a Turkish culture?
-   Which comparer should a `Dictionary<string,T>` key use for case-insensitive keys?

## dn-text-103 --- How do Parse and TryParse work with culture, NumberStyles and format providers?

**question_id:** `dn-text-103`\
**topic_id:** `dn-text`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How do Parse and TryParse work with culture, NumberStyles and format providers?

**Answer**

All numeric types have static `Parse` (throws `FormatException`/`OverflowException`) and `TryParse` (returns `bool`, no exception cost). Parsing uses the conventions of a culture: if you do not pass an `IFormatProvider` (`CultureInfo` or `NumberFormatInfo`) the current thread culture applies, so `"1,304"` or `"1.5"` can mean different things on different machines. `NumberStyles` controls what is allowed: the default for integers is leading/trailing white space and a leading sign, so group separators like `1,304` fail unless you pass `NumberStyles.AllowThousands`/`Number`. For data exchanged between systems use `CultureInfo.InvariantCulture`. `BigInteger` accepts hex or binary with the right style, interpreted as two's complement. Unicode digits from other scripts are also accepted by the numeric parsers.

Example: parse with an explicit culture and styles.

```csharp
if (decimal.TryParse("1,234.56", NumberStyles.Number, CultureInfo.InvariantCulture, out var d)) Use(d);
int n = int.Parse("  42 ", NumberStyles.Integer, CultureInfo.InvariantCulture);
string text = 1234.5m.ToString("N2", CultureInfo.GetCultureInfo("de-DE"));   // 1.234,50
```

**Keywords:** `Parse, TryParse, NumberStyles, IFormatProvider, CultureInfo.InvariantCulture, FormatException`

**Follow-ups:**

-   When is `TryParse` clearly better than `Parse` with a try/catch?
-   What does `IParsable<T>` add in generic math?

## dn-text-104 --- When should you use DateTime, DateTimeOffset, DateOnly, TimeOnly, TimeSpan and TimeZoneInfo?

**question_id:** `dn-text-104`\
**topic_id:** `dn-text`\
**difficulty:** `Mid`\
**question_type:** `Conceptual`

**Question**

When should you use DateTime, DateTimeOffset, DateOnly, TimeOnly, TimeSpan and TimeZoneInfo?

**Answer**

`DateTime` is a date and time with only a limited `Kind` (Local, Utc, Unspecified), so arithmetic and comparison can silently ignore time zones. `DateTimeOffset` carries the UTC offset, so it unambiguously identifies a moment and compares by UTC instant; prefer it for timestamps, audit fields and APIs. `DateOnly` (birthdays, business dates) and `TimeOnly` (opening hours, alarms; range 00:00 to 23:59:59.9999999) arrived in .NET 6 and are supported by `System.Text.Json` from .NET 7. `TimeSpan` is an interval (or a time-of-day in older code). `TimeZoneInfo` represents a zone and converts between zones with daylight-saving rules; store UTC (or offset) and convert at the edges. Use `TimeProvider` for testable "now". Calendars: `DateTime`/`DateTimeOffset` are Gregorian internally, with `Calendar` classes used for formatting and non-Gregorian components.

Example: choose the type that fits the meaning.

```csharp
DateTimeOffset createdAt = DateTimeOffset.UtcNow;                // an instant
DateOnly birthday = new(1990, 5, 17);                            // calendar date
TimeOnly opens = new(9, 0);                                      // time of day
TimeSpan timeout = TimeSpan.FromSeconds(30);                     // duration
var tz = TimeZoneInfo.FindSystemTimeZoneById("Europe/London");
var local = TimeZoneInfo.ConvertTime(createdAt, tz);
```

**Keywords:** `DateTime, DateTimeOffset, DateOnly, TimeOnly, TimeSpan, TimeZoneInfo, DateTimeKind, UTC`

**Follow-ups:**

-   What are the pitfalls of comparing two `DateTime` values with different `Kind`?
-   How do you handle an ambiguous or invalid local time at a daylight-saving change?

## dn-text-105 --- What causes catastrophic backtracking in .NET regular expressions and how do you defend against it?

**question_id:** `dn-text-105`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What causes catastrophic backtracking in .NET regular expressions and how do you defend against it?

**Answer**

The backtracking engine tries alternatives when indeterminate quantifiers (`*`, `+`, `?`) and nested groups fail; with a nearly-matching input and a pattern like `^(([a-z])+.)+[A-Z]([a-z])+$`, the work grows exponentially with input length (the docs' timings roughly double with each extra character). It is a denial-of-service risk for unconstrained input (user-supplied). Defences: set a match time-out (`Regex` constructor or `AppContext` default; a `RegexMatchTimeoutException` is thrown), take charge of backtracking with atomic groups, lookaheads or more specific character classes, use `RegexOptions.NonBacktracking` for linear-time matching where it fits, and validate input length first. Capture only when necessary: use non-capturing groups `(?:...)` or `RegexOptions.ExplicitCapture`.

Example: bounded, non-backtracking matching.

```csharp
var rx = new Regex(@"^(a+)+$", RegexOptions.NonBacktracking);                  // linear time
var safe = new Regex(pattern, RegexOptions.None, TimeSpan.FromMilliseconds(100)); // throws RegexMatchTimeoutException
try { safe.IsMatch(input); } catch (RegexMatchTimeoutException) { /* reject */ }
```

**Keywords:** `catastrophic backtracking, ReDoS, RegexMatchTimeoutException, NonBacktracking, atomic group, ExplicitCapture`

**Follow-ups:**

-   Is the `Regex` class thread safe?
-   How would you find a ReDoS risk in a code review?

## dn-text-106 --- How should you create and use Regex objects for best performance?

**question_id:** `dn-text-106`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How should you create and use Regex objects for best performance?

**Answer**

Constructing a `Regex` is the biggest cost. Static methods (`Regex.IsMatch(input, pattern)`) cache the parsed pattern, so repeated calls are cheap; for hot paths hold a single `static readonly Regex`. The engine can run in three modes: interpreted (opcodes, fastest to construct), compiled (`RegexOptions.Compiled`, emits CIL at run time and pays start-up cost to match faster) and source-generated (`[GeneratedRegex]` on a partial method, produces readable C# at build time with no construction cost, trimming and Native AOT friendly, and is the recommended default). `Regex` instances are immutable and thread-safe, so share them.

Example: construct once; use the source generator.

```csharp
static partial class Patterns
{
    [GeneratedRegex(@"^\d{4}-\d{2}-\d{2}$", RegexOptions.CultureInvariant)]
    public static partial Regex IsoDate();
}
bool ok = Patterns.IsoDate().IsMatch(text);       // built at compile time, no per-call construction
int count = Patterns.IsoDate().Count(text);
```

**Keywords:** `Regex, GeneratedRegex, RegexOptions.Compiled, static regex cache, source generator, thread safe`

**Follow-ups:**

-   When is `RegexOptions.Compiled` not worth it?
-   Why does a source-generated regex help Native AOT?

## dn-text-107 --- How does System.Text.Json serialize by default, and how do you customize names, enums and ignored members?

**question_id:** `dn-text-107`\
**topic_id:** `dn-text`\
**difficulty:** `Mid`\
**question_type:** `Practical`

**Question**

How does System.Text.Json serialize by default, and how do you customize names, enums and ignored members?

**Answer**

Defaults: public properties only (fields need `IncludeFields` or `[JsonInclude]`), property names unchanged, enums as numbers, definition order, compact output, and an encoder that escapes non-ASCII and HTML-sensitive characters. Customize with `[JsonPropertyName]`, a `JsonNamingPolicy` (`CamelCase`, `SnakeCaseLower`, or a custom subclass, and `DictionaryKeyPolicy` for dictionary keys), `JsonStringEnumConverter<TEnum>` for string enums (the generic one works with Native AOT; .NET 9 adds `[JsonStringEnumMemberName]`), `[JsonPropertyOrder]`, `[JsonIgnore]` or global `DefaultIgnoreCondition` (`WhenWritingNull`, `WhenWritingDefault`) and `WriteIndented`. `JsonSerializerOptions.Web` gives web defaults (camelCase, case-insensitive, quoted numbers allowed).

Example: naming, enum and ignore options.

```csharp
var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
    Converters = { new JsonStringEnumConverter() },
    DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
};
public class Order { [JsonPropertyName("order_id")] public int Id { get; set; } [JsonIgnore] public string? Secret { get; set; } }
```

**Keywords:** `System.Text.Json, JsonPropertyName, JsonNamingPolicy, JsonStringEnumConverter, JsonIgnore, WriteIndented, Web defaults`

**Follow-ups:**

-   Why is serializing to a UTF-8 byte array a little faster than to a string?
-   How do you serialize `DateOnly` or a custom type?

## dn-text-108 --- How strict is System.Text.Json when deserializing, and how do you handle missing, extra and null values?

**question_id:** `dn-text-108`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How strict is System.Text.Json when deserializing, and how do you handle missing, extra and null values?

**Answer**

It is strict by default: property names are case-sensitive, comments and trailing commas are rejected, numbers in quotes are rejected, string enums are not accepted without a converter, non-public constructors are ignored, and extra JSON properties are silently skipped. Options: `PropertyNameCaseInsensitive`, `ReadCommentHandling`/`AllowTrailingCommas`, `NumberHandling`, `[JsonExtensionData]` to capture overflow properties, `UnmappedMemberHandling.Disallow` (.NET 8) to fail on extras, the `required` keyword or `[JsonRequired]` for mandatory properties, and `RespectRequiredConstructorParameters` (.NET 9; before that all constructor parameters were optional). `RespectNullableAnnotations` (.NET 9) enforces non-nullable reference types for explicit nulls, but not for missing properties, because required and non-nullable are orthogonal.

Example: strictness knobs.

```csharp
var o = new JsonSerializerOptions
{
    UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow,   // extra members throw
    RespectNullableAnnotations = true,                              // null into non-nullable throws
    NumberHandling = JsonNumberHandling.Strict
};
public class Dto { public required string Name { get; init; } }     // missing member throws
```

**Keywords:** `deserialization, JsonRequired, JsonExtensionData, UnmappedMemberHandling, RespectNullableAnnotations, case-insensitive`

**Follow-ups:**

-   Why does the serializer ignore private constructors by default?
-   How do you deserialize into immutable records?

## dn-text-109 --- How does System.Text.Json handle polymorphism, reference loops and populating existing objects?

**question_id:** `dn-text-109`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does System.Text.Json handle polymorphism, reference loops and populating existing objects?

**Answer**

**Polymorphism** (.NET 7+): annotate the base type with `[JsonDerivedType(typeof(Derived), "typeDiscriminator")]`; a type discriminator (default property `$type`, customizable with `[JsonPolymorphic]`) is needed to deserialize, and unknown derived types can be handled by opting in with `UnknownDerivedTypeHandling`. Unlike Newtonsoft's `TypeNameHandling.All`, arbitrary type names in the payload are deliberately not supported because they are a common vulnerability. **Cycles:** `ReferenceHandler.Preserve` writes `$id`/`$ref` metadata; `IgnoreCycles` writes null for the back-reference. **Populate** (.NET 8): `[JsonObjectCreationHandling(Populate)]` fills initialised properties, including read-only collections, instead of replacing them, and `MaxDepth` defaults to 64.

Example: polymorphism, cycles, populate.

```csharp
[JsonPolymorphic(TypeDiscriminatorPropertyName = "$kind")]
[JsonDerivedType(typeof(Card), "card")] [JsonDerivedType(typeof(Cash), "cash")]
public abstract class Payment { }

var o = new JsonSerializerOptions { ReferenceHandler = ReferenceHandler.IgnoreCycles, PreferredObjectCreationHandling = JsonObjectCreationHandling.Populate };
```

**Keywords:** `JsonDerivedType, JsonPolymorphic, ReferenceHandler, IgnoreCycles, JsonObjectCreationHandling, TypeNameHandling`

**Follow-ups:**

-   Why is accepting a `$type` name from untrusted JSON dangerous?
-   How would you migrate custom `JsonConverter`s from Newtonsoft?

## dn-text-110 --- Reflection versus source generation in System.Text.Json: why use JsonSerializerContext?

**question_id:** `dn-text-110`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

Reflection versus source generation in System.Text.Json: why use JsonSerializerContext?

**Answer**

By default the serializer discovers type metadata at run time using reflection, which costs start-up time and memory and is not trim- or Native AOT-safe. With source generation (built into the shared framework since .NET 6) you declare a `partial class MyContext : JsonSerializerContext` with `[JsonSerializable(typeof(Order))]` attributes; the compiler generates the metadata and, optionally, fast-path serialization code, so there is no run-time reflection, start-up is faster, and the trimmer/AOT can see everything used. Pass `MyContext.Default.Order` (or the context) to `JsonSerializer`. Everything serialised must be registered, and some features (certain converters, polymorphism edge cases) need explicit source-gen support.

Example: a source-generated context.

```csharp
[JsonSerializable(typeof(Order))]
[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]
internal partial class AppJson : JsonSerializerContext;

string json = JsonSerializer.Serialize(order, AppJson.Default.Order);   // no reflection, trim/AOT safe
Order? back = JsonSerializer.Deserialize(json, AppJson.Default.Order);
```

**Keywords:** `source generation, JsonSerializerContext, JsonSerializable, Native AOT, trimming, reflection, metadata mode`

**Follow-ups:**

-   What is the difference between metadata mode and serialization (fast-path) mode?
-   What happens when you serialize a type that is not in the context?

## dn-text-111 --- What is the difference between JsonDocument, JsonElement, JsonNode and Utf8JsonReader/Writer, and what are the thread-safety rules?

**question_id:** `dn-text-111`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What is the difference between JsonDocument, JsonElement, JsonNode and Utf8JsonReader/Writer, and what are the thread-safety rules?

**Answer**

`JsonDocument` parses into a read-only, pooled in-memory view; it is `IDisposable`, so use it in a `using` block, and `JsonElement` (a union struct for any JSON value) is only valid while the document is alive. Searching a `JsonElement` is a sequential scan of properties, unlike dictionary lookups in Newtonsoft's `JObject`. `JsonNode` (`JsonObject`, `JsonArray`) is a mutable DOM. `Utf8JsonReader` is a forward-only, allocation-free `ref struct` over `ReadOnlySpan<byte>` or `ReadOnlySequence<byte>`; `Utf8JsonWriter` writes UTF-8 and can write raw values. Reuse a single `JsonSerializerOptions` instance (it caches metadata; creating one per call is a classic performance bug). Once locked on first use, options instances can be shared across threads safely.

Example: pick the API by need.

```csharp
using JsonDocument doc = JsonDocument.Parse(json);                   // read-only, pooled memory: dispose it
string? name = doc.RootElement.GetProperty("name").GetString();
JsonNode node = JsonNode.Parse(json)!; node["total"] = 5;            // mutable DOM, not thread-safe for writes
var reader = new Utf8JsonReader(bytes); while (reader.Read()) { /* forward-only, ref struct */ }
```

**Keywords:** `JsonDocument, JsonElement, JsonNode, Utf8JsonReader, Utf8JsonWriter, ref struct, JsonSerializerOptions reuse`

**Follow-ups:**

-   Why can `Utf8JsonReader` not be stored in a field of a class?
-   When would you pick `JsonDocument` over deserialising into a POCO?

## dn-text-112 --- Why does .NET have data classification and redaction libraries, and how do you keep sensitive data out of logs?

**question_id:** `dn-text-112`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

Why does .NET have data classification and redaction libraries, and how do you keep sensitive data out of logs?

**Answer**

`Microsoft.Extensions.Compliance.Abstractions` defines `DataClassification` (a label such as PII or financial) and attributes you derive from it to tag members and parameters. `Microsoft.Extensions.Compliance.Redaction` provides redactors (erasing, HMAC hashing, custom subclasses of `Redactor`) chosen by an `IRedactorProvider` according to classification, registered via `AddRedaction`. With `Microsoft.Extensions.Telemetry` the extended logger and source-generated `[LoggerMessage]` methods apply the redactor to classified parameters, so a value such as an SSN is written as `*****` instead of plain text. An audit-report build tool can list where classified data is used for privacy reviews. Never log secrets or raw personal data even with structured logging.

Example: classify, then redact.

```csharp
public static class Taxonomy { public static DataClassification Pii => new("MyApp", "Pii"); }
public class Customer { [PrivateData] public string Email { get; set; } = ""; }   // custom classification attribute

builder.Services.AddRedaction(r => r.SetRedactor<ErasingRedactor>(new DataClassificationSet(Taxonomy.Pii)));
builder.Logging.EnableRedaction();
```

**Keywords:** `DataClassification, redaction, HMAC redactor, IRedactorProvider, compliance, LoggerMessage, privacy`

**Follow-ups:**

-   Why prefer a keyed HMAC over simply erasing a value in logs?
-   How can compile-time audit reports help a compliance review?
