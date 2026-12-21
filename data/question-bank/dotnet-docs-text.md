# TOPIC --- Text, Serialization and Time
**topic_id:** `dn-text`
**priority:** `Core`

## dn-text-001 --- How does System.Text.Json differ from Newtonsoft.Json, and how do you customize it?

**question_id:** `dn-text-001`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How does System.Text.Json differ from Newtonsoft.Json, and how do you customize serialization?

**Answer**

`System.Text.Json` (STJ) is the built-in, UTF-8-native, allocation-light serializer with source generation and Native AOT/trimming support; `Newtonsoft.Json` is older and more permissive (more types, implicit conversions, `JObject` model, flexible converters).

STJ is **strict by default**: case-sensitive property names, no comments/trailing commas, fields ignored unless enabled, no automatic string-to-number coercion. Customise with `JsonSerializerOptions` (reuse and cache one instance - creating options per call is slow), attributes (`[JsonPropertyName]`, `[JsonIgnore]`, `[JsonRequired]`, `[JsonPolymorphic]`/`[JsonDerivedType]`), **custom converters** (`JsonConverter<T>`), naming policy (`JsonNamingPolicy.CamelCase`), `JsonNode`/`JsonDocument` for dynamic JSON, and `Utf8JsonReader/Writer` for streaming. .NET 8+ added polymorphism, `[JsonRequired]`, and respecting nullable annotations; .NET 9/10 added more (strict options, `JsonSerializerOptions.Strict`, schema export).

Migrate by testing contracts, not assuming identical behaviour.

**Real-world example** — configure web defaults, a custom converter and polymorphism.

```csharp
[JsonPolymorphic(TypeDiscriminatorPropertyName = "kind")]
[JsonDerivedType(typeof(CardPayment), "card")]
[JsonDerivedType(typeof(BankTransfer), "bank")]
public abstract record Payment(decimal Amount);
public sealed record CardPayment(decimal Amount, string Last4) : Payment(Amount);
public sealed record BankTransfer(decimal Amount, string Iban) : Payment(Amount);

public sealed class DateOnlyConverter : JsonConverter<DateOnly>
{
    public override DateOnly Read(ref Utf8JsonReader r, Type t, JsonSerializerOptions o) => DateOnly.ParseExact(r.GetString()!, "yyyy-MM-dd");
    public override void Write(Utf8JsonWriter w, DateOnly v, JsonSerializerOptions o) => w.WriteStringValue(v.ToString("yyyy-MM-dd"));
}

builder.Services.ConfigureHttpJsonOptions(o =>
{
    o.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    o.SerializerOptions.Converters.Add(new DateOnlyConverter());
    o.SerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
});
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)

**Keywords:** `System.Text.Json, Newtonsoft.Json, JsonSerializerOptions, JsonConverter, JsonPolymorphic, JsonNode, naming policy, migration`

**Follow-ups:**

-   Why should JsonSerializerOptions be a singleton?
-   What breaks when migrating from Newtonsoft.Json?
-   How do you serialize an object graph with cycles?

## dn-text-002 --- What is System.Text.Json source generation and why does it matter for performance and Native AOT?

**question_id:** `dn-text-002`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

What is System.Text.Json source generation and why does it matter for startup, performance and Native AOT?

**Answer**

By default STJ uses **reflection** to discover a type's members at first use, which costs startup time and memory and is unsafe for trimming and Native AOT (the linker cannot see what will be reflected over).

With **source generation**, a Roslyn generator emits the metadata and serialization code at compile time into a `JsonSerializerContext`: faster first call, lower memory, no runtime reflection, trim- and AOT-friendly.

You declare a partial context with `[JsonSerializable(typeof(T))]` for each root type (and options with `[JsonSourceGenerationOptions]`), then pass `Context.T` (`JsonTypeInfo<T>`) to `Serialize/Deserialize`, or add the context to ASP.NET Core's `TypeInfoResolverChain`.

Limits: every type reachable must be known at compile time, polymorphic/dynamic scenarios need explicit declaration, and some features need `JsonSerializerOptions` compatibility. The same idea powers Regex, logging and configuration source generators.

**Real-world example** — a source-generated context used by a minimal API (AOT friendly).

```csharp
[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase, DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull)]
[JsonSerializable(typeof(Todo))]
[JsonSerializable(typeof(List<Todo>))]
internal partial class AppJsonContext : JsonSerializerContext;

public sealed record Todo(int Id, string Title, bool Done);

var builder = WebApplication.CreateSlimBuilder(args);
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.TypeInfoResolverChain.Insert(0, AppJsonContext.Default));

var app = builder.Build();
app.MapGet("/todos", () => new List<Todo> { new(1, "Write tests", false) });
app.Run();

string json = JsonSerializer.Serialize(new Todo(1, "x", true), AppJsonContext.Default.Todo);
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)

**Keywords:** `source generation, JsonSerializerContext, JsonSerializable, Native AOT, trimming, reflection, startup time`

**Follow-ups:**

-   Which other .NET features use compile-time source generation instead of reflection?
-   How do you serialize a type that is only known at runtime with a source-generated context?
-   What does the analyzer warn about when you use reflection-based serialization in an AOT app?

## dn-text-003 --- Which DateTime type should you use, and how do TimeProvider and time zones work?

**question_id:** `dn-text-003`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical / Scenario`

**Question**

Which date and time type should you use (DateTime, DateTimeOffset, DateOnly, TimeOnly), and how do TimeProvider and time zones help?

**Answer**

`DateTime` carries a `Kind` (Utc/Local/Unspecified) but no offset, which causes ambiguity bugs. `DateTimeOffset` stores an instant with its UTC offset - the right choice for timestamps (audit, events, API payloads), stored as UTC. `DateOnly` and `TimeOnly` model calendar dates (birthdays, due dates) and times of day (opening hours) without fake midnight times. `TimeSpan` is a duration. `TimeZoneInfo` converts instants to a user's local zone using the OS (IANA/Windows) database - store UTC, convert at the edges, and handle **daylight-saving gaps and ambiguous times**.

Scheduling "every day at 09:00 local" needs the zone, not an offset. **`TimeProvider`** (abstract, .NET 8+) replaces `DateTime.UtcNow` so time is injectable; `FakeTimeProvider` (Microsoft.Extensions.TimeProvider.Testing) lets tests advance time deterministically, including timers and `Task.Delay`/`PeriodicTimer`.

Inject `TimeProvider`, call `GetUtcNow()`.

**Real-world example** — expiry logic that is testable without sleeping.

```csharp
public sealed class TokenService(TimeProvider time)
{
    public Token Issue(TimeSpan lifetime) => new(Guid.NewGuid(), time.GetUtcNow().Add(lifetime));
    public bool IsExpired(Token t) => time.GetUtcNow() >= t.ExpiresAt;
}
public sealed record Token(Guid Id, DateTimeOffset ExpiresAt);

builder.Services.AddSingleton(TimeProvider.System);

[Fact]
public void Token_expires_after_lifetime()
{
    var clock = new FakeTimeProvider(new DateTimeOffset(2026, 1, 1, 0, 0, 0, TimeSpan.Zero));
    var sut = new TokenService(clock);
    var token = sut.Issue(TimeSpan.FromMinutes(30));
    clock.Advance(TimeSpan.FromMinutes(31));
    Assert.True(sut.IsExpired(token));
}
```

**Official documentation**

- [Date and time types](https://learn.microsoft.com/en-us/dotnet/standard/datetime/choosing-between-datetime)
- [TimeProvider](https://learn.microsoft.com/en-us/dotnet/standard/datetime/timeprovider-overview)

**Keywords:** `DateTimeOffset, DateOnly, TimeOnly, TimeZoneInfo, TimeProvider, FakeTimeProvider, UTC, daylight saving`

**Follow-ups:**

-   Why is DateTime.Now in business logic a testing and correctness problem?
-   How do you schedule a recurring local-time job across DST changes?
-   What does DateTimeOffset not tell you that a time zone does?

## dn-text-004 --- How do Regex backtracking and ReDoS work, and how do you write safe, fast regular expressions in .NET?

**question_id:** `dn-text-004`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical / Security`

**Question**

How do regex backtracking and ReDoS work, and how do you write safe, fast regular expressions in .NET?

**Answer**

The default .NET regex engine is a **backtracking** engine: with nested quantifiers and overlapping alternatives (for example `(a+)+$`) a non-matching input can trigger exponential work, tying up a CPU - a **ReDoS** (regular expression denial of service) when the input is user-controlled.

Defences: **always set a match timeout** (`new Regex(pattern, options, TimeSpan.FromMilliseconds(100))` or `[GeneratedRegex(..., matchTimeoutMilliseconds: 100)]`), avoid nested/ambiguous quantifiers, anchor patterns, limit input length before matching, prefer specific character classes over `.*`, and consider `RegexOptions.NonBacktracking` (linear-time guarantee, a few features unsupported).

For speed use the **regex source generator** (`[GeneratedRegex]` on a `partial` method) which emits optimised code at compile time (AOT-friendly) instead of constructing and interpreting at runtime; static `Regex.IsMatch` calls cache patterns, but instances should be reused.

Prefer `string` methods/`Span` APIs when a regex is overkill.

**Real-world example** — a source-generated, time-limited regex for validating an order code.

```csharp
public static partial class OrderCode
{
    [GeneratedRegex(@"^ORD-(?<year>\d{4})-(?<seq>\d{6})$", RegexOptions.CultureInvariant, matchTimeoutMilliseconds: 100)]
    private static partial Regex Pattern();

    public static bool TryParse(string? input, out int year, out int seq)
    {
        year = seq = 0;
        if (input is null || input.Length > 20) return false;     // bound the input first
        try
        {
            var m = Pattern().Match(input);
            if (!m.Success) return false;
            year = int.Parse(m.Groups["year"].ValueSpan);
            seq = int.Parse(m.Groups["seq"].ValueSpan);
            return true;
        }
        catch (RegexMatchTimeoutException) { return false; }
    }
}
```

**Official documentation**

- [Regular expressions](https://learn.microsoft.com/en-us/dotnet/standard/base-types/regular-expressions)

**Keywords:** `Regex, backtracking, ReDoS, GeneratedRegex, NonBacktracking, match timeout, source generator`

**Follow-ups:**

-   What does RegexOptions.NonBacktracking trade away?
-   Why is a catastrophic pattern a security issue and not just a bug?
-   When is string.Split or Span parsing better than a regex?

## dn-text-005 --- How does XML serialization work in .NET, and why was BinaryFormatter removed?

**question_id:** `dn-text-005`\
**topic_id:** `dn-text`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Security`

**Question**

How does XML serialization work in .NET, and why was BinaryFormatter removed?

**Answer**

`XmlSerializer` maps public read/write properties and fields to XML using attributes (`[XmlElement]`, `[XmlAttribute]`, `[XmlArray]`, `[XmlIgnore]`, `[XmlInclude]` for derived types) and generates serialization code; it needs a public parameterless constructor and cannot handle cycles or interfaces. `DataContractSerializer` is opt-in (`[DataContract]/[DataMember]`) and was the WCF default.

For XML documents use `XDocument`/LINQ to XML or `XmlReader/XmlWriter` for streaming large files. Use `XmlReaderSettings` with `DtdProcessing.Prohibit` and no `XmlResolver` to prevent **XXE** attacks. **BinaryFormatter** (and SoapFormatter, NetDataContractSerializer, LosFormatter) is **insecure by design**: deserialising attacker-controlled bytes can instantiate arbitrary types and run code, and it cannot be made safe; it was obsoleted in .NET 5-7 and removed from .NET 9.

Replace with System.Text.Json, protobuf, MessagePack or XmlSerializer with known types, and migrate persisted binary blobs deliberately.

**Real-world example** — hardened XML reading and a replacement for a binary-serialised cache.

```csharp
var settings = new XmlReaderSettings { DtdProcessing = DtdProcessing.Prohibit, XmlResolver = null, MaxCharactersFromEntities = 1024 };
using var reader = XmlReader.Create(stream, settings);
var order = (Order)new XmlSerializer(typeof(Order)).Deserialize(reader)!;

[XmlRoot("order")]
public sealed class Order
{
    [XmlAttribute("id")] public int Id { get; set; }
    [XmlElement("line")] public List<OrderLine> Lines { get; set; } = [];
    [XmlIgnore] public string InternalNote { get; set; } = "";
}

// replace BinaryFormatter cache entries
byte[] bytes = JsonSerializer.SerializeToUtf8Bytes(order, AppJsonContext.Default.Order);
```

**Official documentation**

- [XML serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/xml-and-soap-serialization)

**Keywords:** `XmlSerializer, DataContractSerializer, XXE, BinaryFormatter, deserialization attack, XDocument, XmlReaderSettings`

**Follow-ups:**

-   What is an XXE attack and how do you prevent it in .NET?
-   Why can BinaryFormatter not be made safe with a type allow-list?
-   How would you migrate existing BinaryFormatter data?

## dn-text-006 --- How do globalization, ICU and localization work in .NET apps?

**question_id:** `dn-text-006`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do globalization, ICU and localization work in .NET apps?

**Answer**

**Globalization** is making code culture-aware; **localization** is translating UI and formats per culture. Key rules: use `CultureInfo.InvariantCulture` (or ordinal comparison) for machine data - parsing, persistence, protocols, keys - and the user's culture only for display; always pass `StringComparison` explicitly; avoid `ToLower()` for comparisons (Turkish i). `CurrentCulture` drives formats, `CurrentUICulture` drives resource lookup. On Linux and modern .NET, culture data comes from **ICU** (not NLS); containers without ICU fail at startup unless you install `libicu` or set `InvariantGlobalization=true` (smaller and faster, but only invariant behaviour - wrong for real localisation). Localise text with `.resx` resources and `IStringLocalizer<T>` in ASP.NET Core (`AddLocalization`, `UseRequestLocalization` picking culture from the Accept-Language header, cookie or route), satellite assemblies, pluralisation-aware libraries and right-to-left layout. Store dates in UTC, format at the edge, and test with pseudo-locales.

**Real-world example** — request localization with supported cultures and a localised message.

```csharp
builder.Services.AddLocalization(o => o.ResourcesPath = "Resources");

var supported = new[] { "en-US", "de-DE", "ar-SA" };
app.UseRequestLocalization(new RequestLocalizationOptions()
    .SetDefaultCulture("en-US").AddSupportedCultures(supported).AddSupportedUICultures(supported));

app.MapGet("/greeting", (IStringLocalizer<Shared> L) => Results.Ok(new
{
    text = L["Welcome", "Ada"].Value,                       // Resources/Shared.de-DE.resx
    price = 1234.5m.ToString("C", CultureInfo.CurrentCulture)
}));

bool same = string.Equals(a, b, StringComparison.OrdinalIgnoreCase);   // never culture-sensitive for identifiers
```

**Official documentation**

- [Globalization](https://learn.microsoft.com/en-us/dotnet/core/extensions/globalization-and-localization)

**Keywords:** `globalization, localization, ICU, InvariantGlobalization, CultureInfo, IStringLocalizer, resx, UseRequestLocalization`

**Follow-ups:**

-   Why do Alpine containers sometimes crash with an ICU error?
-   What is the Turkish-i problem?
-   Which culture do you use when parsing a number from a JSON file?

## dn-text-101 --- Why is string immutable, and when should you use StringBuilder?

**question_id:** `dn-text-101`\
**topic_id:** `dn-text`\
**difficulty:** `Junior`\
**question_type:** `Conceptual`

**Question**

Why is string immutable, and when should you use StringBuilder?

**Answer**

Every `String` method that appears to modify a string (`Replace`, `Trim`, `Insert`, `+`) returns a new string object and allocates memory. For a few concatenations that is fine, but in loops or when building large text from many pieces it creates garbage and copying. `StringBuilder` (in `System.Text`) keeps a mutable buffer with a capacity and length that grows as needed, with `Append`, `Insert`, `Remove` and `Replace`; call `ToString()` to produce the final string.

Pre-size it with the capacity constructor when you know the rough length. For simple known-count concatenation, interpolation or `string.Concat`/`Join` is clearer and often as fast.

**Real-world example** build in a loop with `StringBuilder`.

```csharp
var sb = new StringBuilder(capacity: 256);
foreach (var row in rows) sb.Append(row.Id).Append(',').AppendLine(row.Name);   // no new string per append
string csv = sb.ToString();
string s = ""; foreach (var row in rows) s += row.Name;                           // O(n^2) copying
```

**Official documentation**

- [StringBuilder](https://learn.microsoft.com/en-us/dotnet/standard/base-types/stringbuilder)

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

`String.Compare`, `CompareTo`, `StartsWith`, `IndexOf` and `ToUpper`/`ToLower` are culture-aware by default (current culture), so results can change per machine, for example the Turkish dotless i. `String.CompareOrdinal`/`StringComparison.Ordinal` compare raw UTF-16 code units: fastest, culture-independent and right for identifiers, paths, keys and protocol text. `StringComparison.OrdinalIgnoreCase` is the safe case-insensitive choice for those. `InvariantCulture` applies fixed culture rules and suits persisted, culture-neutral linguistic data. `String.Equals` is case-sensitive and ordinal by default.

Always pass an explicit `StringComparison` (analyzer CA1307/CA1309), and use `ToUpperInvariant`/`ToLowerInvariant` for normalisation.

**Real-world example** pick the comparison deliberately.

```csharp
bool a = string.Equals(x, y, StringComparison.Ordinal);               // identifiers, keys, protocols
bool b = string.Equals(x, y, StringComparison.OrdinalIgnoreCase);     // case-insensitive, culture-free
bool c = string.Compare(x, y, StringComparison.CurrentCulture) == 0;  // user-facing text
"i".ToUpper(new CultureInfo("tr-TR"));                                // "İ" - culture changes the result
```

**Official documentation**

- [Strings in .NET](https://learn.microsoft.com/en-us/dotnet/standard/base-types/best-practices-strings)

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

All numeric types have static `Parse` (throws `FormatException`/`OverflowException`) and `TryParse` (returns `bool`, no exception cost). Parsing uses the conventions of a culture: if you do not pass an `IFormatProvider` (`CultureInfo` or `NumberFormatInfo`) the current thread culture applies, so `"1,304"` or `"1.5"` can mean different things on different machines. `NumberStyles` controls what is allowed: the default for integers is leading/trailing white space and a leading sign, so group separators like `1,304` fail unless you pass `NumberStyles.AllowThousands`/`Number`.

For data exchanged between systems use `CultureInfo.InvariantCulture`. `BigInteger` accepts hex or binary with the right style, interpreted as two's complement. Unicode digits from other scripts are also accepted by the numeric parsers.

**Real-world example** parse with an explicit culture and styles.

```csharp
if (decimal.TryParse("1,234.56", NumberStyles.Number, CultureInfo.InvariantCulture, out var d)) Use(d);
int n = int.Parse("  42 ", NumberStyles.Integer, CultureInfo.InvariantCulture);
string text = 1234.5m.ToString("N2", CultureInfo.GetCultureInfo("de-DE"));   // 1.234,50
```

**Official documentation**

- [Number parsing](https://learn.microsoft.com/en-us/dotnet/standard/base-types/parsing-numeric)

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

`DateTime` is a date and time with only a limited `Kind` (Local, Utc, Unspecified), so arithmetic and comparison can silently ignore time zones. `DateTimeOffset` carries the UTC offset, so it unambiguously identifies a moment and compares by UTC instant; prefer it for timestamps, audit fields and APIs. `DateOnly` (birthdays, business dates) and `TimeOnly` (opening hours, alarms; range 00:00 to 23:59:59.9999999) arrived in .NET 6 and are supported by `System.Text.Json` from .NET 7. `TimeSpan` is an interval (or a time-of-day in older code). `TimeZoneInfo` represents a zone and converts between zones with daylight-saving rules; store UTC (or offset) and convert at the edges.

Use `TimeProvider` for testable "now". Calendars: `DateTime`/`DateTimeOffset` are Gregorian internally, with `Calendar` classes used for formatting and non-Gregorian components.

**Real-world example** choose the type that fits the meaning.

```csharp
DateTimeOffset createdAt = DateTimeOffset.UtcNow;                // an instant
DateOnly birthday = new(1990, 5, 17);                            // calendar date
TimeOnly opens = new(9, 0);                                      // time of day
TimeSpan timeout = TimeSpan.FromSeconds(30);                     // duration
var tz = TimeZoneInfo.FindSystemTimeZoneById("Europe/London");
var local = TimeZoneInfo.ConvertTime(createdAt, tz);
```

**Official documentation**

- [Date and time types](https://learn.microsoft.com/en-us/dotnet/standard/datetime/choosing-between-datetime)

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

The backtracking engine tries alternatives when indeterminate quantifiers (`*`, `+`, `?`) and nested groups fail; with a nearly-matching input and a pattern like `^(([a-z])+.)+[A-Z]([a-z])+$`, the work grows exponentially with input length (the docs' timings roughly double with each extra character).

It is a denial-of-service risk for unconstrained input (user-supplied). Defences: set a match time-out (`Regex` constructor or `AppContext` default; a `RegexMatchTimeoutException` is thrown), take charge of backtracking with atomic groups, lookaheads or more specific character classes, use `RegexOptions.NonBacktracking` for linear-time matching where it fits, and validate input length first.

Capture only when necessary: use non-capturing groups `(?:...)` or `RegexOptions.ExplicitCapture`.

**Real-world example** bounded, non-backtracking matching.

```csharp
var rx = new Regex(@"^(a+)+$", RegexOptions.NonBacktracking);                  // linear time
var safe = new Regex(pattern, RegexOptions.None, TimeSpan.FromMilliseconds(100)); // throws RegexMatchTimeoutException
try { safe.IsMatch(input); } catch (RegexMatchTimeoutException) { /* reject */ }
```

**Official documentation**

- [Regular expression best practices](https://learn.microsoft.com/en-us/dotnet/standard/base-types/best-practices-regex)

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

Constructing a `Regex` is the biggest cost. Static methods (`Regex.IsMatch(input, pattern)`) cache the parsed pattern, so repeated calls are cheap; for hot paths hold a single `static readonly Regex`.

The engine can run in three modes: interpreted (opcodes, fastest to construct), compiled (`RegexOptions.Compiled`, emits CIL at run time and pays start-up cost to match faster) and source-generated (`[GeneratedRegex]` on a partial method, produces readable C# at build time with no construction cost, trimming and Native AOT friendly, and is the recommended default). `Regex` instances are immutable and thread-safe, so share them.

**Real-world example** construct once; use the source generator.

```csharp
static partial class Patterns
{
    [GeneratedRegex(@"^\d{4}-\d{2}-\d{2}$", RegexOptions.CultureInvariant)]
    public static partial Regex IsoDate();
}
bool ok = Patterns.IsoDate().IsMatch(text);       // built at compile time, no per-call construction
int count = Patterns.IsoDate().Count(text);
```

**Official documentation**

- [Regular expressions](https://learn.microsoft.com/en-us/dotnet/standard/base-types/regular-expressions)
- [Regular expression best practices](https://learn.microsoft.com/en-us/dotnet/standard/base-types/best-practices-regex)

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

Defaults: public properties only (fields need `IncludeFields` or `[JsonInclude]`), property names unchanged, enums as numbers, definition order, compact output, and an encoder that escapes non-ASCII and HTML-sensitive characters.

Customize with `[JsonPropertyName]`, a `JsonNamingPolicy` (`CamelCase`, `SnakeCaseLower`, or a custom subclass, and `DictionaryKeyPolicy` for dictionary keys), `JsonStringEnumConverter<TEnum>` for string enums (the generic one works with Native AOT; .NET 9 adds `[JsonStringEnumMemberName]`), `[JsonPropertyOrder]`, `[JsonIgnore]` or global `DefaultIgnoreCondition` (`WhenWritingNull`, `WhenWritingDefault`) and `WriteIndented`. `JsonSerializerOptions.Web` gives web defaults (camelCase, case-insensitive, quoted numbers allowed).

**Real-world example** naming, enum and ignore options.

```csharp
var options = new JsonSerializerOptions(JsonSerializerDefaults.Web)
{
    PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower,
    Converters = { new JsonStringEnumConverter() },
    DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
};
public class Order { [JsonPropertyName("order_id")] public int Id { get; set; } [JsonIgnore] public string? Secret { get; set; } }
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)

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

It is strict by default: property names are case-sensitive, comments and trailing commas are rejected, numbers in quotes are rejected, string enums are not accepted without a converter, non-public constructors are ignored, and extra JSON properties are silently skipped.

Options: `PropertyNameCaseInsensitive`, `ReadCommentHandling`/`AllowTrailingCommas`, `NumberHandling`, `[JsonExtensionData]` to capture overflow properties, `UnmappedMemberHandling.Disallow` (.NET 8) to fail on extras, the `required` keyword or `[JsonRequired]` for mandatory properties, and `RespectRequiredConstructorParameters` (.NET 9; before that all constructor parameters were optional). `RespectNullableAnnotations` (.NET 9) enforces non-nullable reference types for explicit nulls, but not for missing properties, because required and non-nullable are orthogonal.

**Real-world example** strictness knobs.

```csharp
var o = new JsonSerializerOptions
{
    UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow,   // extra members throw
    RespectNullableAnnotations = true,                              // null into non-nullable throws
    NumberHandling = JsonNumberHandling.Strict
};
public class Dto { public required string Name { get; init; } }     // missing member throws
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)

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

**Real-world example** polymorphism, cycles, populate.

```csharp
[JsonPolymorphic(TypeDiscriminatorPropertyName = "$kind")]
[JsonDerivedType(typeof(Card), "card")] [JsonDerivedType(typeof(Cash), "cash")]
public abstract class Payment { }

var o = new JsonSerializerOptions { ReferenceHandler = ReferenceHandler.IgnoreCycles, PreferredObjectCreationHandling = JsonObjectCreationHandling.Populate };
```

**Worked example.** Serialize through the base type and deserialize through that same type. Check the concrete subtype as well as the shared properties.

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)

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

By default the serializer discovers type metadata at run time using reflection, which costs start-up time and memory and is not trim- or Native AOT-safe. With source generation (built into the shared framework since .NET 6) you declare a `partial class MyContext : JsonSerializerContext` with `[JsonSerializable(typeof(Order))]` attributes; the compiler generates the metadata and, optionally, fast-path serialization code, so there is no run-time reflection, start-up is faster, and the trimmer/AOT can see everything used.

Pass `MyContext.Default.Order` (or the context) to `JsonSerializer`. Everything serialised must be registered, and some features (certain converters, polymorphism edge cases) need explicit source-gen support.

**Real-world example** a source-generated context.

```csharp
[JsonSerializable(typeof(Order))]
[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]
internal partial class AppJson : JsonSerializerContext;

string json = JsonSerializer.Serialize(order, AppJson.Default.Order);   // no reflection, trim/AOT safe
Order? back = JsonSerializer.Deserialize(json, AppJson.Default.Order);
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)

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

`JsonDocument` parses into a read-only, pooled in-memory view; it is `IDisposable`, so use it in a `using` block, and `JsonElement` (a union struct for any JSON value) is only valid while the document is alive.

Searching a `JsonElement` is a sequential scan of properties, unlike dictionary lookups in Newtonsoft's `JObject`. `JsonNode` (`JsonObject`, `JsonArray`) is a mutable DOM. `Utf8JsonReader` is a forward-only, allocation-free `ref struct` over `ReadOnlySpan<byte>` or `ReadOnlySequence<byte>`; `Utf8JsonWriter` writes UTF-8 and can write raw values.

Reuse a single `JsonSerializerOptions` instance (it caches metadata; creating one per call is a classic performance bug). Once locked on first use, options instances can be shared across threads safely.

**Real-world example** pick the API by need.

```csharp
using JsonDocument doc = JsonDocument.Parse(json);                   // read-only, pooled memory: dispose it
string? name = doc.RootElement.GetProperty("name").GetString();
JsonNode node = JsonNode.Parse(json)!; node["total"] = 5;            // mutable DOM, not thread-safe for writes
var reader = new Utf8JsonReader(bytes); while (reader.Read()) { /* forward-only, ref struct */ }
```

**Official documentation**

- [JSON serialization](https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview)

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

`Microsoft.Extensions.Compliance.Abstractions` defines `DataClassification` (a label such as PII or financial) and attributes you derive from it to tag members and parameters. `Microsoft.Extensions.Compliance.Redaction` provides redactors (erasing, HMAC hashing, custom subclasses of `Redactor`) chosen by an `IRedactorProvider` according to classification, registered via `AddRedaction`.

With `Microsoft.Extensions.Telemetry` the extended logger and source-generated `[LoggerMessage]` methods apply the redactor to classified parameters, so a value such as an SSN is written as `*****` instead of plain text.

An audit-report build tool can list where classified data is used for privacy reviews. Never log secrets or raw personal data even with structured logging.

**Real-world example** classify, then redact.

```csharp
public static class Taxonomy { public static DataClassification Pii => new("MyApp", "Pii"); }
public class Customer { [PrivateData] public string Email { get; set; } = ""; }   // custom classification attribute

builder.Services.AddRedaction(r => r.SetRedactor<ErasingRedactor>(new DataClassificationSet(Taxonomy.Pii)));
builder.Logging.EnableRedaction();
```

**Official documentation**

- [Data redaction](https://learn.microsoft.com/en-us/dotnet/core/extensions/data-redaction)

**Keywords:** `DataClassification, redaction, HMAC redactor, IRedactorProvider, compliance, LoggerMessage, privacy`

**Follow-ups:**

-   Why prefer a keyed HMAC over simply erasing a value in logs?
-   How can compile-time audit reports help a compliance review?

## dn-text-incident-01 --- A machine identifier changes under Turkish culture

**question_id:** `dn-text-incident-01`\
**topic_id:** `dn-text`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A machine identifier changes under Turkish culture. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
key.ToUpper()==expected
```

**Answer**

**What happens.** `ToUpper()` uses the current culture. Under Turkish (`tr-TR`), lowercase `i` becomes `İ` (dotted capital I), not `I`. A machine identifier such as `"config-id"` becomes `"CONFİG-ID"`, which doesn't equal `"CONFIG-ID"`, so lookups and comparisons fail only on servers or users with that culture.

**Fix.** For identifiers, protocol keys, file extensions and anything not shown to humans, compare ordinally: `string.Equals(key, expected, StringComparison.OrdinalIgnoreCase)` or `StringComparer.OrdinalIgnoreCase` for dictionaries. It's also faster because it doesn't allocate uppercase copies. Use culture-aware comparison only for sorting or matching user-visible text.

**Watch for.** Analyzer rules CA1304, CA1309 and CA1862 flag culture-sensitive calls. `ToUpperInvariant` works for comparisons too but still allocates. Turkish is the classic case, and other cultures have their own rules. The regression test: set `CultureInfo.CurrentCulture = new CultureInfo("tr-TR")` and assert `"config-id"` matches `"CONFIG-ID"`.

**Real-world example** — corrected fragment

```text
StringComparer.OrdinalIgnoreCase.Equals(key,expected)
```

**Regression check** — Compare id and ID under tr-TR. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Best practices for comparing strings](https://learn.microsoft.com/en-us/dotnet/standard/base-types/best-practices-strings)

**Keywords:** `Text, Serialization and Time, scenario, turkish, culture`

**Follow-ups:**

- What changes if the value is a human name?
- What would a caller relying on the previous behavior need to change?
