# TOPIC --- ASP.NET query strings exercises
**topic_id:** `lab-query`
**priority:** `Strong`

## lab-query-001 --- Collect all submitted values for a repeated query key

**question_id:** `lab-query-001`\
**topic_id:** `lab-query`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Collect all submitted values for a repeated query key. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).TryGetValue("a",out var values) ? values.ToArray() : Array.Empty<string>();
```

**Answer**

The first result is `["red","blue"]`. The query parser groups repeated keys into StringValues and exposes case-insensitive lookup without collapsing values into one comma-separated string.

**Real-world example**

Collect all submitted values for a repeated query key. Enumerate the result before comparing it. The rows show the materialized values in iteration order.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).TryGetValue("a",out var values) ? values.ToArray() : Array.Empty<string>();
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"?a=red&a=blue&b="` | `["red","blue"]` |
| `"?A=3&sort=desc"` | `["3"]` |
| `"?q=a+b%2Bc"` | `[]` |
| `""` | `[]` |

**Official documentation**

- [ASP.NET query strings on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.queryhelpers?view=aspnetcore-10.0)

**Keywords:** `ASP.NET query strings, ParseQuery, C#`

**Follow-ups:**

- Which step determines the result for `"?A=3&sort=desc"`?
- What input would expose an incorrect assumption about asp.net query strings in this implementation?

## lab-query-002 --- Find query parameters with multiple supplied values

**question_id:** `lab-query-002`\
**topic_id:** `lab-query`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Find query parameters with multiple supplied values. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).Where(p => p.Value.Count>1).Select(p => p.Key);
```

**Answer**

The first result is `["a"]`. Count refers to parsed entries for a key and a literal comma within a single value need not mean multiple entries.

**Real-world example**

Find query parameters with multiple supplied values. Enumerate the result before comparing it. The rows show the materialized values in iteration order.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).Where(p => p.Value.Count>1).Select(p => p.Key);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"?a=red&a=blue&b="` | `["a"]` |
| `"?A=3&sort=desc"` | `[]` |
| `"?q=a+b%2Bc"` | `[]` |
| `""` | `[]` |

**Official documentation**

- [ASP.NET query strings on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.queryhelpers?view=aspnetcore-10.0)

**Keywords:** `ASP.NET query strings, ParseQuery, C#`

**Follow-ups:**

- Which step determines the result for `"?A=3&sort=desc"`?
- What input would expose an incorrect assumption about asp.net query strings in this implementation?

## lab-query-003 --- Decode search terms containing literal plus signs and spaces

**question_id:** `lab-query-003`\
**topic_id:** `lab-query`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Decode search terms containing literal plus signs and spaces. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).TryGetValue("q",out var search) ? search.ToString() : null;
```

**Answer**

The first result is `null`. An unescaped plus represents a space in form-style parsing while a percent-encoded plus remains data.

**Real-world example**

Decode search terms containing literal plus signs and spaces. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).TryGetValue("q",out var search) ? search.ToString() : null;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"?a=red&a=blue&b="` | `null` |
| `"?A=3&sort=desc"` | `null` |
| `"?q=a+b%2Bc"` | `"a b+c"` |
| `""` | `null` |

**Official documentation**

- [ASP.NET query strings on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.queryhelpers?view=aspnetcore-10.0)

**Keywords:** `ASP.NET query strings, ParseQuery, C#`

**Follow-ups:**

- Which step determines the result for `"?A=3&sort=desc"`?
- What input would expose an incorrect assumption about asp.net query strings in this implementation?

## lab-query-004 --- Append an encoded search term to a URL with an optional query

**question_id:** `lab-query-004`\
**topic_id:** `lab-query`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Append an encoded search term to a URL with an optional query. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.AddQueryString("/items"+x,"tag","A&B + C");
```

**Answer**

The first result is `"/items?a=red&a=blue&b=&tag=A%26B%20%2B%20C"`. The helper selects the correct separator and encodes the added value so punctuation cannot create extra query fields.

**Real-world example**

Append an encoded search term to a URL with an optional query. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.AddQueryString("/items"+x,"tag","A&B + C");
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"?a=red&a=blue&b="` | `"/items?a=red&a=blue&b=&tag=A%26B%20%2B%20C"` |
| `"?A=3&sort=desc"` | `"/items?A=3&sort=desc&tag=A%26B%20%2B%20C"` |
| `"?q=a+b%2Bc"` | `"/items?q=a+b%2Bc&tag=A%26B%20%2B%20C"` |
| `""` | `"/items?tag=A%26B%20%2B%20C"` |

**Official documentation**

- [ASP.NET query strings on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.queryhelpers?view=aspnetcore-10.0)

**Keywords:** `ASP.NET query strings, AddQueryString, C#`

**Follow-ups:**

- Which step determines the result for `"?A=3&sort=desc"`?
- What input would expose an incorrect assumption about asp.net query strings in this implementation?

## lab-query-005 --- Distinguish an explicitly empty filter from an omitted filter

**question_id:** `lab-query-005`\
**topic_id:** `lab-query`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Distinguish an explicitly empty filter from an omitted filter. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).TryGetValue("b",out var field) ? field.ToString() : "(omitted)";
```

**Answer**

The first result is `""`. TryGetValue checks key presence independently from the displayed field contents.

**Real-world example**

Distinguish an explicitly empty filter from an omitted filter. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).TryGetValue("b",out var field) ? field.ToString() : "(omitted)";
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"?a=red&a=blue&b="` | `""` |
| `"?A=3&sort=desc"` | `"(omitted)"` |
| `"?q=a+b%2Bc"` | `"(omitted)"` |
| `""` | `"(omitted)"` |

**Official documentation**

- [ASP.NET query strings on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.queryhelpers?view=aspnetcore-10.0)

**Keywords:** `ASP.NET query strings, ParseQuery, C#`

**Follow-ups:**

- Which step determines the result for `"?A=3&sort=desc"`?
- What input would expose an incorrect assumption about asp.net query strings in this implementation?

## lab-query-006 --- Order query parameter names for a diagnostics view

**question_id:** `lab-query-006`\
**topic_id:** `lab-query`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Order query parameter names for a diagnostics view. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).Keys.Order(StringComparer.OrdinalIgnoreCase);
```

**Answer**

The first result is `["a","b"]`. Sorting the parsed keys stabilizes diagnostics while the original spelling and value ordering are left alone.

**Real-world example**

Order query parameter names for a diagnostics view. Enumerate the result before comparing it. The rows show the materialized values in iteration order.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).Keys.Order(StringComparer.OrdinalIgnoreCase);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"?a=red&a=blue&b="` | `["a","b"]` |
| `"?A=3&sort=desc"` | `["A","sort"]` |
| `"?q=a+b%2Bc"` | `["q"]` |
| `""` | `[]` |

**Official documentation**

- [ASP.NET query strings on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.queryhelpers?view=aspnetcore-10.0)

**Keywords:** `ASP.NET query strings, ParseQuery, C#`

**Follow-ups:**

- Which step determines the result for `"?A=3&sort=desc"`?
- What input would expose an incorrect assumption about asp.net query strings in this implementation?

## lab-query-007 --- Rebuild a query after dropping just the sort option

**question_id:** `lab-query-007`\
**topic_id:** `lab-query`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Rebuild a query after dropping just the sort option. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryString.Create(QueryHelpers.ParseQuery(x).Where(p => !p.Key.Equals("sort",StringComparison.OrdinalIgnoreCase))).Value;
```

**Answer**

The first result is `"?a=red&a=blue&b="`. Filtering at the key level preserves repeated values on other fields and reconstruction can normalize percent encoding.

**Real-world example**

Rebuild a query after dropping just the sort option. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryString.Create(QueryHelpers.ParseQuery(x).Where(p => !p.Key.Equals("sort",StringComparison.OrdinalIgnoreCase))).Value;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"?a=red&a=blue&b="` | `"?a=red&a=blue&b="` |
| `"?A=3&sort=desc"` | `"?A=3"` |
| `"?q=a+b%2Bc"` | `"?q=a%20b%2Bc"` |
| `""` | `""` |

**Official documentation**

- [QueryString.Create](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.querystring?view=aspnetcore-10.0)
- [ASP.NET query strings on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.queryhelpers?view=aspnetcore-10.0)

**Keywords:** `ASP.NET query strings, Create, C#`

**Follow-ups:**

- Which step determines the result for `"?A=3&sort=desc"`?
- What input would expose an incorrect assumption about asp.net query strings in this implementation?

## lab-query-008 --- Count individual query entries after parsing repeated names

**question_id:** `lab-query-008`\
**topic_id:** `lab-query`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Count individual query entries after parsing repeated names. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).Sum(p => p.Value.Count);
```

**Answer**

The first result is `3`. Summing value counts differs from counting dictionary keys because a submitted field can appear several times.

**Real-world example**

Count individual query entries after parsing repeated names. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "?a=red&a=blue&b=";
var result = QueryHelpers.ParseQuery(x).Sum(p => p.Value.Count);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"?a=red&a=blue&b="` | `3` |
| `"?A=3&sort=desc"` | `2` |
| `"?q=a+b%2Bc"` | `1` |
| `""` | `0` |

**Official documentation**

- [ASP.NET query strings on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.queryhelpers?view=aspnetcore-10.0)

**Keywords:** `ASP.NET query strings, ParseQuery, C#`

**Follow-ups:**

- Which step determines the result for `"?A=3&sort=desc"`?
- What input would expose an incorrect assumption about asp.net query strings in this implementation?

# TOPIC --- ASP.NET paths exercises
**topic_id:** `lab-requestpath`
**priority:** `Strong`

## lab-requestpath-001 --- Separate a mounted API prefix from its remaining request path

**question_id:** `lab-requestpath-001`\
**topic_id:** `lab-requestpath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Separate a mounted API prefix from its remaining request path. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).StartsWithSegments("/api",out var rest) ? rest.Value : null;
```

**Answer**

The first result is `"/orders/4"`. Segment matching requires a path boundary after the prefix and the remaining path can be empty on an exact match.

**Real-world example**

Separate a mounted API prefix from its remaining request path. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).StartsWithSegments("/api",out var rest) ? rest.Value : null;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"/api/orders/4"` | `"/orders/4"` |
| `"/API"` | `""` |
| `"/apix"` | `null` |
| `"/api/a b"` | `"/a b"` |
| `""` | `null` |

**Official documentation**

- [ASP.NET paths on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.pathstring?view=aspnetcore-10.0)

**Keywords:** `ASP.NET paths, StartsWithSegments, C#`

**Follow-ups:**

- Which step determines the result for `"/API"`?
- What input would expose an incorrect assumption about asp.net paths in this implementation?

## lab-requestpath-002 --- Append a resource path without producing repeated boundary slashes

**question_id:** `lab-requestpath-002`\
**topic_id:** `lab-requestpath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Append a resource path without producing repeated boundary slashes. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).Add(new PathString("/details")).Value;
```

**Answer**

The first result is `"/api/orders/4/details"`. PathString joins at the boundary and treats an empty prefix as the root of the supplied resource.

**Real-world example**

Append a resource path without producing repeated boundary slashes. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).Add(new PathString("/details")).Value;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"/api/orders/4"` | `"/api/orders/4/details"` |
| `"/API"` | `"/API/details"` |
| `"/apix"` | `"/apix/details"` |
| `"/api/a b"` | `"/api/a b/details"` |
| `""` | `"/details"` |

**Official documentation**

- [ASP.NET paths on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.pathstring?view=aspnetcore-10.0)

**Keywords:** `ASP.NET paths, Add, C#`

**Follow-ups:**

- Which step determines the result for `"/API"`?
- What input would expose an incorrect assumption about asp.net paths in this implementation?

## lab-requestpath-003 --- Encode a path containing a space for use in a URL

**question_id:** `lab-requestpath-003`\
**topic_id:** `lab-requestpath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Encode a path containing a space for use in a URL. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).ToUriComponent();
```

**Answer**

The first result is `"/api/orders/4"`. Path escaping leaves structural slashes available for routing while encoding characters that require an escaped representation.

**Real-world example**

Encode a path containing a space for use in a URL. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).ToUriComponent();
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"/api/orders/4"` | `"/api/orders/4"` |
| `"/API"` | `"/API"` |
| `"/apix"` | `"/apix"` |
| `"/api/a b"` | `"/api/a%20b"` |
| `""` | `""` |

**Official documentation**

- [ASP.NET paths on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.pathstring?view=aspnetcore-10.0)

**Keywords:** `ASP.NET paths, ToUriComponent, C#`

**Follow-ups:**

- Which step determines the result for `"/API"`?
- What input would expose an incorrect assumption about asp.net paths in this implementation?

## lab-requestpath-004 --- Compare an entire request path using an explicit ordinal case rule

**question_id:** `lab-requestpath-004`\
**topic_id:** `lab-requestpath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Compare an entire request path using an explicit ordinal case rule. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).Equals(new PathString("/api"),StringComparison.Ordinal);
```

**Answer**

The first result is `false`. An ordinal comparison distinguishes uppercase segments and equality requires the entire path to match.

**Real-world example**

Compare an entire request path using an explicit ordinal case rule. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).Equals(new PathString("/api"),StringComparison.Ordinal);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"/api/orders/4"` | `false` |
| `"/API"` | `false` |
| `"/apix"` | `false` |
| `"/api/a b"` | `false` |
| `""` | `false` |

**Official documentation**

- [ASP.NET paths on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.pathstring?view=aspnetcore-10.0)

**Keywords:** `ASP.NET paths, Equals, C#`

**Follow-ups:**

- Which step determines the result for `"/API"`?
- What input would expose an incorrect assumption about asp.net paths in this implementation?

## lab-requestpath-005 --- Build a request target from a path and a filter containing punctuation

**question_id:** `lab-requestpath-005`\
**topic_id:** `lab-requestpath`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Build a request target from a path and a filter containing punctuation. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).Add(QueryString.Create("filter","a/b&c"));
```

**Answer**

The first result is `"/api/orders/4?filter=a%2Fb%26c"`. Path and query are encoded in their own components so embedded punctuation in the filter stays inside its value.

**Real-world example**

Build a request target from a path and a filter containing punctuation. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "/api/orders/4";
var result = new PathString(x).Add(QueryString.Create("filter","a/b&c"));
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"/api/orders/4"` | `"/api/orders/4?filter=a%2Fb%26c"` |
| `"/API"` | `"/API?filter=a%2Fb%26c"` |
| `"/apix"` | `"/apix?filter=a%2Fb%26c"` |
| `"/api/a b"` | `"/api/a%20b?filter=a%2Fb%26c"` |
| `""` | `"?filter=a%2Fb%26c"` |

**Official documentation**

- [QueryString.Create](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.querystring?view=aspnetcore-10.0)
- [ASP.NET paths on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.pathstring?view=aspnetcore-10.0)

**Keywords:** `ASP.NET paths, Add, C#`

**Follow-ups:**

- Which step determines the result for `"/API"`?
- What input would expose an incorrect assumption about asp.net paths in this implementation?

# TOPIC --- ASP.NET host parsing exercises
**topic_id:** `lab-host`
**priority:** `Strong`

## lab-host-001 --- Identify an explicitly supplied HTTP host port

**question_id:** `lab-host-001`\
**topic_id:** `lab-host`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Identify an explicitly supplied HTTP host port. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "api.example.com:8080";
var result = new HostString(x).Port;
```

**Answer**

The first result is `8080`. HostString has no scheme from which to infer a default and returns a nullable port for a bare hostname.

**Real-world example**

Identify an explicitly supplied HTTP host port. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "api.example.com:8080";
var result = new HostString(x).Port;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"api.example.com:8080"` | `8080` |
| `"EXAMPLE.org"` | `null` |
| `"[::1]:5050"` | `5050` |
| `"localhost:443"` | `443` |

**Official documentation**

- [ASP.NET host parsing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.hoststring?view=aspnetcore-10.0)

**Keywords:** `ASP.NET host parsing, host, C#`

**Follow-ups:**

- Which step determines the result for `"EXAMPLE.org"`?
- What input would expose an incorrect assumption about asp.net host parsing in this implementation?

## lab-host-002 --- Extract an IPv6 host without splitting on its internal colons

**question_id:** `lab-host-002`\
**topic_id:** `lab-host`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Extract an IPv6 host without splitting on its internal colons. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "api.example.com:8080";
var result = new HostString(x).Host;
```

**Answer**

The first result is `"api.example.com"`. Host parsing recognizes brackets around an IPv6 literal and separates the optional port after its closing bracket.

**Real-world example**

Extract an IPv6 host without splitting on its internal colons. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "api.example.com:8080";
var result = new HostString(x).Host;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"api.example.com:8080"` | `"api.example.com"` |
| `"EXAMPLE.org"` | `"EXAMPLE.org"` |
| `"[::1]:5050"` | `"[::1]"` |
| `"localhost:443"` | `"localhost"` |

**Official documentation**

- [ASP.NET host parsing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.hoststring?view=aspnetcore-10.0)

**Keywords:** `ASP.NET host parsing, host, C#`

**Follow-ups:**

- Which step determines the result for `"EXAMPLE.org"`?
- What input would expose an incorrect assumption about asp.net host parsing in this implementation?

## lab-host-003 --- Create an absolute callback URL from a configured public host

**question_id:** `lab-host-003`\
**topic_id:** `lab-host`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Create an absolute callback URL from a configured public host. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "api.example.com:8080";
var result = UriHelper.BuildAbsolute("https",new HostString(x),"/app","/done",QueryString.Create("step","1"));
```

**Answer**

The first result is `"https://api.example.com:8080/app/done?step=1"`. Use a trusted configured authority for callback construction because an incoming request header alone cannot establish the public address.

**Real-world example**

Create an absolute callback URL from a configured public host. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "api.example.com:8080";
var result = UriHelper.BuildAbsolute("https",new HostString(x),"/app","/done",QueryString.Create("step","1"));
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"api.example.com:8080"` | `"https://api.example.com:8080/app/done?step=1"` |
| `"EXAMPLE.org"` | `"https://EXAMPLE.org/app/done?step=1"` |
| `"[::1]:5050"` | `"https://[::1]:5050/app/done?step=1"` |
| `"localhost:443"` | `"https://localhost:443/app/done?step=1"` |

**Official documentation**

- [UriHelper](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.extensions.urihelper?view=aspnetcore-10.0)
- [QueryString.Create](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.querystring?view=aspnetcore-10.0)
- [ASP.NET host parsing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.hoststring?view=aspnetcore-10.0)

**Keywords:** `ASP.NET host parsing, BuildAbsolute, C#`

**Follow-ups:**

- Which step determines the result for `"EXAMPLE.org"`?
- What input would expose an incorrect assumption about asp.net host parsing in this implementation?

# TOPIC --- HTTP methods exercises
**topic_id:** `lab-verbs`
**priority:** `Strong`

## lab-verbs-001 --- Route HEAD and GET to the same metadata lookup

**question_id:** `lab-verbs-001`\
**topic_id:** `lab-verbs`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Route HEAD and GET to the same metadata lookup. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "GET";
var result = new[]{"GET","HEAD"}.Contains(x,StringComparer.OrdinalIgnoreCase);
```

**Answer**

The first result is `true`. A dispatcher can reuse lookup logic while the response writer separately suppresses a body for HEAD.

**Real-world example**

Route HEAD and GET to the same metadata lookup. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "GET";
var result = new[]{"GET","HEAD"}.Contains(x,StringComparer.OrdinalIgnoreCase);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"GET"` | `true` |
| `"head"` | `true` |
| `"POST"` | `false` |
| `"patch"` | `false` |
| `"OPTIONS"` | `false` |
| `"TRACE"` | `false` |

**Official documentation**

- [HTTP methods on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.httpmethods?view=aspnetcore-10.0)

**Keywords:** `HTTP methods, Contains, C#`

**Follow-ups:**

- Which step determines the result for `"head"`?
- What input would expose an incorrect assumption about http methods in this implementation?

## lab-verbs-002 --- Canonicalize recognized method spellings before aggregating metrics

**question_id:** `lab-verbs-002`\
**topic_id:** `lab-verbs`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Canonicalize recognized method spellings before aggregating metrics. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "GET";
var result = HttpMethods.GetCanonicalizedValue(x);
```

**Answer**

The first result is `"GET"`. Known method tokens map to canonical values while application-defined verbs may need their own normalization policy.

**Real-world example**

Canonicalize recognized method spellings before aggregating metrics. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "GET";
var result = HttpMethods.GetCanonicalizedValue(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"GET"` | `"GET"` |
| `"head"` | `"HEAD"` |
| `"POST"` | `"POST"` |
| `"patch"` | `"PATCH"` |
| `"OPTIONS"` | `"OPTIONS"` |
| `"TRACE"` | `"TRACE"` |

**Official documentation**

- [HTTP methods on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.httpmethods?view=aspnetcore-10.0)

**Keywords:** `HTTP methods, GetCanonicalizedValue, C#`

**Follow-ups:**

- Which step determines the result for `"head"`?
- What input would expose an incorrect assumption about http methods in this implementation?

## lab-verbs-003 --- Select operations eligible for an explicit partial-update handler

**question_id:** `lab-verbs-003`\
**topic_id:** `lab-verbs`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Select operations eligible for an explicit partial-update handler. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "GET";
var result = HttpMethods.IsPatch(x);
```

**Answer**

The first result is `false`. The framework comparison recognizes PATCH independently of case and does not infer a partial update from the presence of a body.

**Real-world example**

Select operations eligible for an explicit partial-update handler. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "GET";
var result = HttpMethods.IsPatch(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"GET"` | `false` |
| `"head"` | `false` |
| `"POST"` | `false` |
| `"patch"` | `true` |
| `"OPTIONS"` | `false` |
| `"TRACE"` | `false` |

**Official documentation**

- [HTTP methods on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.httpmethods?view=aspnetcore-10.0)

**Keywords:** `HTTP methods, IsPatch, C#`

**Follow-ups:**

- Which step determines the result for `"head"`?
- What input would expose an incorrect assumption about http methods in this implementation?

# TOPIC --- ASP.NET status codes exercises
**topic_id:** `lab-status`
**priority:** `Strong`

## lab-status-001 --- Generate a human-readable status label for a diagnostics report

**question_id:** `lab-status-001`\
**topic_id:** `lab-status`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Generate a human-readable status label for a diagnostics report. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 200;
var result = ReasonPhrases.GetReasonPhrase(x);
```

**Answer**

The first result is `"OK"`. The framework lookup supplies standard phrases for recognized codes and an empty phrase can signal an unknown extension code.

**Real-world example**

Generate a human-readable status label for a diagnostics report. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = 200;
var result = ReasonPhrases.GetReasonPhrase(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `200` | `"OK"` |
| `204` | `"No Content"` |
| `301` | `"Moved Permanently"` |
| `404` | `"Not Found"` |
| `429` | `"Too Many Requests"` |
| `503` | `"Service Unavailable"` |
| `599` | `""` |

**Official documentation**

- [ASP.NET status codes on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.reasonphrases?view=aspnetcore-10.0)

**Keywords:** `ASP.NET status codes, GetReasonPhrase, C#`

**Follow-ups:**

- Which step determines the result for `204`?
- What input would expose an incorrect assumption about asp.net status codes in this implementation?

## lab-status-002 --- Group response codes into status families for counters

**question_id:** `lab-status-002`\
**topic_id:** `lab-status`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Group response codes into status families for counters. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 200;
var result = $"{x/100}xx";
```

**Answer**

The first result is `"2xx"`. Integer division retains the hundreds digit for valid three-digit responses and reduces the number of metric labels.

**Real-world example**

Group response codes into status families for counters. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = 200;
var result = $"{x/100}xx";
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `200` | `"2xx"` |
| `204` | `"2xx"` |
| `301` | `"3xx"` |
| `404` | `"4xx"` |
| `429` | `"4xx"` |
| `503` | `"5xx"` |
| `599` | `"5xx"` |

**Official documentation**

- [HTTP status codes](https://www.rfc-editor.org/rfc/rfc9110.html#section-15)

**Keywords:** `ASP.NET status codes, status, C#`

**Follow-ups:**

- Which step determines the result for `204`?
- What input would expose an incorrect assumption about asp.net status codes in this implementation?

## lab-status-003 --- Identify a response code that carries no content after a successful delete

**question_id:** `lab-status-003`\
**topic_id:** `lab-status`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Identify a response code that carries no content after a successful delete. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 200;
var result = x==StatusCodes.Status204NoContent;
```

**Answer**

The first result is `false`. Comparing the named status code captures the endpoint contract more precisely than accepting every successful family member.

**Real-world example**

Identify a response code that carries no content after a successful delete. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = 200;
var result = x==StatusCodes.Status204NoContent;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `200` | `false` |
| `204` | `true` |
| `301` | `false` |
| `404` | `false` |
| `429` | `false` |
| `503` | `false` |
| `599` | `false` |

**Official documentation**

- [StatusCodes](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.statuscodes?view=aspnetcore-10.0)
- [ASP.NET status codes on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.reasonphrases?view=aspnetcore-10.0)

**Keywords:** `ASP.NET status codes, status, C#`

**Follow-ups:**

- Which step determines the result for `204`?
- What input would expose an incorrect assumption about asp.net status codes in this implementation?

# TOPIC --- HTTP header values exercises
**topic_id:** `lab-headers`
**priority:** `Strong`

## lab-headers-001 --- Preserve a multi-value response header during middleware append

**question_id:** `lab-headers-001`\
**topic_id:** `lab-headers`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Preserve a multi-value response header during middleware append. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "red", "green" };
var result = new HeaderDictionary { ["X-Label"]=StringValues.Concat(new StringValues(x),"final") }["X-Label"].ToArray();
```

**Answer**

The first result is `["red","green","final"]`. Concatenation preserves existing values and appends the new value without rewriting earlier entries.

**Real-world example**

Preserve a multi-value response header during middleware append. Enumerate the result before comparing it. The rows show the materialized values in iteration order.

```csharp
var x = new string[] { "red", "green" };
var result = new HeaderDictionary { ["X-Label"]=StringValues.Concat(new StringValues(x),"final") }["X-Label"].ToArray();
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `["red","green"]` | `["red","green","final"]` |
| `["a,b"]` | `["a,b","final"]` |
| `[""]` | `["","final"]` |
| `[]` | `["final"]` |
| `["x","x"]` | `["x","x","final"]` |

**Official documentation**

- [StringValues](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.primitives.stringvalues)
- [HTTP header values on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.headerdictionary?view=aspnetcore-10.0)

**Keywords:** `HTTP header values, Concat, C#`

**Follow-ups:**

- Which step determines the result for `["a,b"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-headers-002 --- Read a missing header without throwing a dictionary exception

**question_id:** `lab-headers-002`\
**topic_id:** `lab-headers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Read a missing header without throwing a dictionary exception. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "red", "green" };
var result = new HeaderDictionary { ["X-Label"]=x }["X-Missing"].Count;
```

**Answer**

The first result is `0`. The HeaderDictionary indexer returns an empty StringValues for a missing name and callers can inspect Count before accessing a value.

**Real-world example**

Read a missing header without throwing a dictionary exception. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = new string[] { "red", "green" };
var result = new HeaderDictionary { ["X-Label"]=x }["X-Missing"].Count;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `["red","green"]` | `0` |
| `["a,b"]` | `0` |
| `[""]` | `0` |
| `[]` | `0` |
| `["x","x"]` | `0` |

**Official documentation**

- [HTTP header values on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.headerdictionary?view=aspnetcore-10.0)

**Keywords:** `HTTP header values, headers, C#`

**Follow-ups:**

- Which step determines the result for `["a,b"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-headers-003 --- Decide whether a header collection has any nonempty payload

**question_id:** `lab-headers-003`\
**topic_id:** `lab-headers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Decide whether a header collection has any nonempty payload. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "red", "green" };
var result = !StringValues.IsNullOrEmpty(new StringValues(x));
```

**Answer**

The first result is `true`. The helper recognizes empty collections and a single empty value but multiple entries need separate validation if blanks are disallowed.

**Real-world example**

Decide whether a header collection has any nonempty payload. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = new string[] { "red", "green" };
var result = !StringValues.IsNullOrEmpty(new StringValues(x));
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `["red","green"]` | `true` |
| `["a,b"]` | `true` |
| `[""]` | `false` |
| `[]` | `false` |
| `["x","x"]` | `true` |

**Official documentation**

- [StringValues](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.primitives.stringvalues)
- [HTTP header values on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.headerdictionary?view=aspnetcore-10.0)

**Keywords:** `HTTP header values, IsNullOrEmpty, C#`

**Follow-ups:**

- Which step determines the result for `["a,b"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-headers-004 --- Inspect the flattened representation of multiple header values

**question_id:** `lab-headers-004`\
**topic_id:** `lab-headers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Inspect the flattened representation of multiple header values. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "red", "green" };
var result = new StringValues(x).ToString();
```

**Answer**

The first result is `"red,green"`. String conversion joins values with commas and loses the boundary between a literal comma and multiple original entries.

**Real-world example**

Inspect the flattened representation of multiple header values. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = new string[] { "red", "green" };
var result = new StringValues(x).ToString();
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `["red","green"]` | `"red,green"` |
| `["a,b"]` | `"a,b"` |
| `[""]` | `""` |
| `[]` | `""` |
| `["x","x"]` | `"x,x"` |

**Official documentation**

- [StringValues](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.primitives.stringvalues)
- [HTTP header values on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.headerdictionary?view=aspnetcore-10.0)

**Keywords:** `HTTP header values, ToString, C#`

**Follow-ups:**

- Which step determines the result for `["a,b"]`?
- How would you test this operation on a much larger input without relying on display formatting?

## lab-headers-005 --- Check a header using a different capitalization from the assignment

**question_id:** `lab-headers-005`\
**topic_id:** `lab-headers`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Check a header using a different capitalization from the assignment. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = new string[] { "red", "green" };
var result = new HeaderDictionary { ["X-Label"]=x }.ContainsKey("x-label");
```

**Answer**

The first result is `true`. Header lookup ignores letter case and assigning an empty value collection can remove the key entirely.

**Real-world example**

Check a header using a different capitalization from the assignment. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = new string[] { "red", "green" };
var result = new HeaderDictionary { ["X-Label"]=x }.ContainsKey("x-label");
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `["red","green"]` | `true` |
| `["a,b"]` | `true` |
| `[""]` | `true` |
| `[]` | `false` |
| `["x","x"]` | `true` |

**Official documentation**

- [HTTP header values on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.headerdictionary?view=aspnetcore-10.0)

**Keywords:** `HTTP header values, ContainsKey, C#`

**Follow-ups:**

- Which step determines the result for `["a,b"]`?
- How would you test this operation on a much larger input without relying on display formatting?

# TOPIC --- HTTP media types exercises
**topic_id:** `lab-media`
**priority:** `Strong`

## lab-media-001 --- Extract the structured suffix from a response media type

**question_id:** `lab-media-001`\
**topic_id:** `lab-media`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Extract the structured suffix from a response media type. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "application/problem+json; charset=utf-8";
var result = MediaTypeHeaderValue.TryParse(x,out var m) ? m.Suffix.Value : null;
```

**Answer**

The first result is `"json"`. A plus suffix identifies a shared representation such as JSON and is distinct from the complete subtype and optional parameters.

**Real-world example**

Extract the structured suffix from a response media type. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "application/problem+json; charset=utf-8";
var result = MediaTypeHeaderValue.TryParse(x,out var m) ? m.Suffix.Value : null;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"application/problem+json; charset=utf-8"` | `"json"` |
| `"text/plain"` | `null` |
| `"application/json"` | `null` |
| `"image/*"` | `null` |
| `"bad"` | `null` |

**Official documentation**

- [HTTP media types on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.net.http.headers.mediatypeheadervalue?view=aspnetcore-10.0)

**Keywords:** `HTTP media types, TryParse, C#`

**Follow-ups:**

- Which step determines the result for `"text/plain"`?
- What input would expose an incorrect assumption about http media types in this implementation?

## lab-media-002 --- Detect a wildcard media subtype during negotiation

**question_id:** `lab-media-002`\
**topic_id:** `lab-media`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Detect a wildcard media subtype during negotiation. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "application/problem+json; charset=utf-8";
var result = MediaTypeHeaderValue.TryParse(x,out var m) && m.MatchesAllSubTypes;
```

**Answer**

The first result is `false`. An asterisk subtype expresses a range and parsing first avoids treating arbitrary malformed text as a wildcard.

**Real-world example**

Detect a wildcard media subtype during negotiation. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "application/problem+json; charset=utf-8";
var result = MediaTypeHeaderValue.TryParse(x,out var m) && m.MatchesAllSubTypes;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"application/problem+json; charset=utf-8"` | `false` |
| `"text/plain"` | `false` |
| `"application/json"` | `false` |
| `"image/*"` | `true` |
| `"bad"` | `false` |

**Official documentation**

- [HTTP media types on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.net.http.headers.mediatypeheadervalue?view=aspnetcore-10.0)

**Keywords:** `HTTP media types, TryParse, C#`

**Follow-ups:**

- Which step determines the result for `"text/plain"`?
- What input would expose an incorrect assumption about http media types in this implementation?

## lab-media-003 --- Read a declared response character set without assuming UTF-8

**question_id:** `lab-media-003`\
**topic_id:** `lab-media`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Read a declared response character set without assuming UTF-8. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "application/problem+json; charset=utf-8";
var result = MediaTypeHeaderValue.TryParse(x,out var m) ? m.Charset.Value : null;
```

**Answer**

The first result is `"utf-8"`. The charset parameter can be absent even on text content so a fallback decision belongs to the consumer.

**Real-world example**

Read a declared response character set without assuming UTF-8. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "application/problem+json; charset=utf-8";
var result = MediaTypeHeaderValue.TryParse(x,out var m) ? m.Charset.Value : null;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"application/problem+json; charset=utf-8"` | `"utf-8"` |
| `"text/plain"` | `null` |
| `"application/json"` | `null` |
| `"image/*"` | `null` |
| `"bad"` | `null` |

**Official documentation**

- [HTTP media types on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.net.http.headers.mediatypeheadervalue?view=aspnetcore-10.0)

**Keywords:** `HTTP media types, TryParse, C#`

**Follow-ups:**

- Which step determines the result for `"text/plain"`?
- What input would expose an incorrect assumption about http media types in this implementation?

## lab-media-004 --- Match application representations against a media range

**question_id:** `lab-media-004`\
**topic_id:** `lab-media`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Match application representations against a media range. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "application/problem+json; charset=utf-8";
var result = MediaTypeHeaderValue.TryParse(x,out var m) && m.IsSubsetOf(new MediaTypeHeaderValue("application/*"));
```

**Answer**

The first result is `true`. The concrete candidate belongs on the left of the subset test and the wildcard range belongs on the right.

**Real-world example**

Match application representations against a media range. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "application/problem+json; charset=utf-8";
var result = MediaTypeHeaderValue.TryParse(x,out var m) && m.IsSubsetOf(new MediaTypeHeaderValue("application/*"));
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"application/problem+json; charset=utf-8"` | `true` |
| `"text/plain"` | `false` |
| `"application/json"` | `true` |
| `"image/*"` | `false` |
| `"bad"` | `false` |

**Official documentation**

- [HTTP media types on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.net.http.headers.mediatypeheadervalue?view=aspnetcore-10.0)

**Keywords:** `HTTP media types, TryParse, C#`

**Follow-ups:**

- Which step determines the result for `"text/plain"`?
- What input would expose an incorrect assumption about http media types in this implementation?

# TOPIC --- HTTP form data exercises
**topic_id:** `lab-forms`
**priority:** `Strong`

## lab-forms-001 --- Parse a form body into individual fields without losing duplicate submissions

**question_id:** `lab-forms-001`\
**topic_id:** `lab-forms`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Parse a form body into individual fields without losing duplicate submissions. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "name=Ana+Lee&age=20";
var result = new FormReader(x).ReadForm().ToDictionary(p => p.Key,p => p.Value.ToArray());
```

**Answer**

The first result is `{"name":["Ana Lee"],"age":["20"]}`. A URL-encoded form can repeat a field and decoding occurs after identifying the field separators so escaped ampersands remain part of a value.

**Real-world example**

Parse a form body into individual fields without losing duplicate submissions. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "name=Ana+Lee&age=20";
var result = new FormReader(x).ReadForm().ToDictionary(p => p.Key,p => p.Value.ToArray());
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"name=Ana+Lee&age=20"` | `{"name":["Ana Lee"],"age":["20"]}` |
| `"name=A%26B&name=C"` | `{"name":["A&B","C"]}` |
| `"empty="` | `{"empty":[""]}` |
| `""` | `{}` |

**Official documentation**

- [HTTP form data on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.formreader?view=aspnetcore-10.0)

**Keywords:** `HTTP form data, ReadForm, C#`

**Follow-ups:**

- Which step determines the result for `"name=A%26B&name=C"`?
- What input would expose an incorrect assumption about http form data in this implementation?

## lab-forms-002 --- Inspect the first field of a streaming form reader

**question_id:** `lab-forms-002`\
**topic_id:** `lab-forms`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Inspect the first field of a streaming form reader. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "name=Ana+Lee&age=20";
var result = new FormReader(x).ReadNextPair()?.Key;
```

**Answer**

The first result is `"name"`. Reading one pair advances the reader only far enough for the first field and an exhausted reader returns no pair.

**Real-world example**

Inspect the first field of a streaming form reader. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "name=Ana+Lee&age=20";
var result = new FormReader(x).ReadNextPair()?.Key;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"name=Ana+Lee&age=20"` | `"name"` |
| `"name=A%26B&name=C"` | `"name"` |
| `"empty="` | `"empty"` |
| `""` | `null` |

**Official documentation**

- [HTTP form data on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.webutilities.formreader?view=aspnetcore-10.0)

**Keywords:** `HTTP form data, ReadNextPair, C#`

**Follow-ups:**

- Which step determines the result for `"name=A%26B&name=C"`?
- What input would expose an incorrect assumption about http form data in this implementation?

# TOPIC --- ASP.NET routing exercises
**topic_id:** `lab-routes`
**priority:** `Strong`

## lab-routes-001 --- Project anonymous route values into a case-insensitive route dictionary

**question_id:** `lab-routes-001`\
**topic_id:** `lab-routes`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Project anonymous route values into a case-insensitive route dictionary. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "orders";
var result = new RouteValueDictionary(new { controller=x,action="List" })["Controller"];
```

**Answer**

The first result is `"orders"`. The object constructor exposes public properties as keys and route name comparison tolerates different casing.

**Real-world example**

Project anonymous route values into a case-insensitive route dictionary. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "orders";
var result = new RouteValueDictionary(new { controller=x,action="List" })["Controller"];
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"orders"` | `"orders"` |
| `"0"` | `"0"` |
| `""` | `""` |
| `"Products"` | `"Products"` |

**Official documentation**

- [ASP.NET routing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.routing.routevaluedictionary?view=aspnetcore-10.0)

**Keywords:** `ASP.NET routing, routes, C#`

**Follow-ups:**

- Which step determines the result for `"0"`?
- What input would expose an incorrect assumption about asp.net routing in this implementation?

## lab-routes-002 --- Read a missing optional route value from a route bag

**question_id:** `lab-routes-002`\
**topic_id:** `lab-routes`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Read a missing optional route value from a route bag. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "orders";
var result = new RouteValueDictionary(new { slug=x })["page"] ?? "first";
```

**Answer**

The first result is `"first"`. A missing indexer value becomes null and coalescing applies a default without replacing the supplied slug.

**Real-world example**

Read a missing optional route value from a route bag. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "orders";
var result = new RouteValueDictionary(new { slug=x })["page"] ?? "first";
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"orders"` | `"first"` |
| `"0"` | `"first"` |
| `""` | `"first"` |
| `"Products"` | `"first"` |

**Official documentation**

- [ASP.NET routing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.routing.routevaluedictionary?view=aspnetcore-10.0)

**Keywords:** `ASP.NET routing, routes, C#`

**Follow-ups:**

- Which step determines the result for `"0"`?
- What input would expose an incorrect assumption about asp.net routing in this implementation?

## lab-routes-003 --- Generate a lowercase DOM identifier using the built-in HTML ID sanitizer

**question_id:** `lab-routes-003`\
**topic_id:** `lab-routes`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Generate a lowercase DOM identifier using the built-in HTML ID sanitizer. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "orders";
var result = Microsoft.AspNetCore.Mvc.Rendering.TagBuilder.CreateSanitizedId(x.ToLowerInvariant(),"-");
```

**Answer**

The first result is `"orders"`. A generated HTML id has stricter first-character rules than an arbitrary route value and invalid characters are handled by the sanitizer.

**Real-world example**

Generate a lowercase DOM identifier using the built-in HTML ID sanitizer. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "orders";
var result = Microsoft.AspNetCore.Mvc.Rendering.TagBuilder.CreateSanitizedId(x.ToLowerInvariant(),"-");
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"orders"` | `"orders"` |
| `"0"` | `"z"` |
| `""` | `""` |
| `"Products"` | `"products"` |

**Official documentation**

- [TagBuilder](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.rendering.tagbuilder?view=aspnetcore-10.0)
- [ASP.NET routing on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.routing.routevaluedictionary?view=aspnetcore-10.0)

**Keywords:** `ASP.NET routing, CreateSanitizedId, C#`

**Follow-ups:**

- Which step determines the result for `"0"`?
- What input would expose an incorrect assumption about asp.net routing in this implementation?

# TOPIC --- ASP.NET encoding exercises
**topic_id:** `lab-encoding`
**priority:** `Strong`

## lab-encoding-001 --- Encode an untrusted label for an HTML text node

**question_id:** `lab-encoding-001`\
**topic_id:** `lab-encoding`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Encode an untrusted label for an HTML text node. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A&B <tag>";
var result = HtmlEncoder.Default.Encode(x);
```

**Answer**

The first result is `"A&amp;B &lt;tag&gt;"`. HTML encoding replaces markup delimiters with character references for text rendering and must be applied for the actual output context.

**Real-world example**

Encode an untrusted label for an HTML text node. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "A&B <tag>";
var result = HtmlEncoder.Default.Encode(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"A&B <tag>"` | `"A&amp;B &lt;tag&gt;"` |
| `"a+b c"` | `"a&#x2B;b c"` |
| `"café"` | `"caf&#xE9;"` |
| `"\"quoted\""` | `"&quot;quoted&quot;"` |
| `""` | `""` |

**Official documentation**

- [ASP.NET encoding on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.encodings.web.htmlencoder)

**Keywords:** `ASP.NET encoding, Encode, C#`

**Follow-ups:**

- Which step determines the result for `"a+b c"`?
- What input would expose an incorrect assumption about asp.net encoding in this implementation?

## lab-encoding-002 --- Escape a string value for a JavaScript string literal

**question_id:** `lab-encoding-002`\
**topic_id:** `lab-encoding`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Escape a string value for a JavaScript string literal. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A&B <tag>";
var result = JavaScriptEncoder.Default.Encode(x);
```

**Answer**

The first result is `"A\\u0026B \\u003Ctag\\u003E"`. JavaScript escaping represents quotes and selected characters as escape sequences and the result still needs a surrounding literal or serializer.

**Real-world example**

Escape a string value for a JavaScript string literal. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "A&B <tag>";
var result = JavaScriptEncoder.Default.Encode(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"A&B <tag>"` | `"A\\u0026B \\u003Ctag\\u003E"` |
| `"a+b c"` | `"a\\u002Bb c"` |
| `"café"` | `"caf\\u00E9"` |
| `"\"quoted\""` | `"\\u0022quoted\\u0022"` |
| `""` | `""` |

**Official documentation**

- [JavaScriptEncoder](https://learn.microsoft.com/en-us/dotnet/api/system.text.encodings.web.javascriptencoder)
- [ASP.NET encoding on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.encodings.web.htmlencoder)

**Keywords:** `ASP.NET encoding, Encode, C#`

**Follow-ups:**

- Which step determines the result for `"a+b c"`?
- What input would expose an incorrect assumption about asp.net encoding in this implementation?

## lab-encoding-003 --- Encode a single URL parameter using the default URL encoder

**question_id:** `lab-encoding-003`\
**topic_id:** `lab-encoding`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Encode a single URL parameter using the default URL encoder. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A&B <tag>";
var result = UrlEncoder.Default.Encode(x);
```

**Answer**

The first result is `"A%26B%20%3Ctag%3E"`. The encoder represents data bytes using percent escapes and spaces remain distinct from literal plus signs.

**Real-world example**

Encode a single URL parameter using the default URL encoder. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "A&B <tag>";
var result = UrlEncoder.Default.Encode(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"A&B <tag>"` | `"A%26B%20%3Ctag%3E"` |
| `"a+b c"` | `"a%2Bb%20c"` |
| `"café"` | `"caf%C3%A9"` |
| `"\"quoted\""` | `"%22quoted%22"` |
| `""` | `""` |

**Official documentation**

- [UrlEncoder](https://learn.microsoft.com/en-us/dotnet/api/system.text.encodings.web.urlencoder)
- [ASP.NET encoding on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.encodings.web.htmlencoder)

**Keywords:** `ASP.NET encoding, Encode, C#`

**Follow-ups:**

- Which step determines the result for `"a+b c"`?
- What input would expose an incorrect assumption about asp.net encoding in this implementation?

## lab-encoding-004 --- Serialize a label as a complete JSON string including its surrounding quotes

**question_id:** `lab-encoding-004`\
**topic_id:** `lab-encoding`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Serialize a label as a complete JSON string including its surrounding quotes. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "A&B <tag>";
var result = JsonSerializer.Serialize(x);
```

**Answer**

The first result is `"\"A\\u0026B \\u003Ctag\\u003E\""`. A JSON serializer provides both the string delimiters and escaping rules, avoiding manual concatenation of quoted input.

**Real-world example**

Serialize a label as a complete JSON string including its surrounding quotes. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "A&B <tag>";
var result = JsonSerializer.Serialize(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"A&B <tag>"` | `"\"A\\u0026B \\u003Ctag\\u003E\""` |
| `"a+b c"` | `"\"a\\u002Bb c\""` |
| `"café"` | `"\"caf\\u00E9\""` |
| `"\"quoted\""` | `"\"\\u0022quoted\\u0022\""` |
| `""` | `"\"\""` |

**Official documentation**

- [JsonSerializer](https://learn.microsoft.com/en-us/dotnet/api/system.text.json.jsonserializer)
- [ASP.NET encoding on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/system.text.encodings.web.htmlencoder)

**Keywords:** `ASP.NET encoding, Serialize, C#`

**Follow-ups:**

- Which step determines the result for `"a+b c"`?
- What input would expose an incorrect assumption about asp.net encoding in this implementation?

# TOPIC --- Configuration keys exercises
**topic_id:** `lab-configuration`
**priority:** `Strong`

## lab-configuration-001 --- Extract the leaf name of a nested setting

**question_id:** `lab-configuration-001`\
**topic_id:** `lab-configuration`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Extract the leaf name of a nested setting. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "Logging:LogLevel:Default";
var result = ConfigurationPath.GetSectionKey(x);
```

**Answer**

The first result is `"Default"`. The last delimiter determines the local key and a top-level name is already its own section key.

**Real-world example**

Extract the leaf name of a nested setting. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "Logging:LogLevel:Default";
var result = ConfigurationPath.GetSectionKey(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"Logging:LogLevel:Default"` | `"Default"` |
| `"Servers:0:Name"` | `"Name"` |
| `"Simple"` | `"Simple"` |
| `"App:Region"` | `"Region"` |

**Official documentation**

- [Configuration keys on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.configuration.configurationpath?view=net-10.0-pp)

**Keywords:** `Configuration keys, GetSectionKey, C#`

**Follow-ups:**

- Which step determines the result for `"Servers:0:Name"`?
- What input would expose an incorrect assumption about configuration keys in this implementation?

## lab-configuration-002 --- Navigate from a setting to its immediate configuration parent

**question_id:** `lab-configuration-002`\
**topic_id:** `lab-configuration`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Navigate from a setting to its immediate configuration parent. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "Logging:LogLevel:Default";
var result = ConfigurationPath.GetParentPath(x);
```

**Answer**

The first result is `"Logging:LogLevel"`. The parent omits the last path segment and a root-level setting has no parent path.

**Real-world example**

Navigate from a setting to its immediate configuration parent. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "Logging:LogLevel:Default";
var result = ConfigurationPath.GetParentPath(x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"Logging:LogLevel:Default"` | `"Logging:LogLevel"` |
| `"Servers:0:Name"` | `"Servers:0"` |
| `"Simple"` | `null` |
| `"App:Region"` | `"App"` |

**Official documentation**

- [Configuration keys on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.configuration.configurationpath?view=net-10.0-pp)

**Keywords:** `Configuration keys, GetParentPath, C#`

**Follow-ups:**

- Which step determines the result for `"Servers:0:Name"`?
- What input would expose an incorrect assumption about configuration keys in this implementation?

## lab-configuration-003 --- Build a hierarchical setting under a named deployment

**question_id:** `lab-configuration-003`\
**topic_id:** `lab-configuration`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Build a hierarchical setting under a named deployment. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "Logging:LogLevel:Default";
var result = ConfigurationPath.Combine("Production",x);
```

**Answer**

The first result is `"Production:Logging:LogLevel:Default"`. The configuration delimiter joins path fragments and existing nested segments retain their meaning.

**Real-world example**

Build a hierarchical setting under a named deployment. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "Logging:LogLevel:Default";
var result = ConfigurationPath.Combine("Production",x);
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"Logging:LogLevel:Default"` | `"Production:Logging:LogLevel:Default"` |
| `"Servers:0:Name"` | `"Production:Servers:0:Name"` |
| `"Simple"` | `"Production:Simple"` |
| `"App:Region"` | `"Production:App:Region"` |

**Official documentation**

- [Configuration keys on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.configuration.configurationpath?view=net-10.0-pp)

**Keywords:** `Configuration keys, Combine, C#`

**Follow-ups:**

- Which step determines the result for `"Servers:0:Name"`?
- What input would expose an incorrect assumption about configuration keys in this implementation?

## lab-configuration-004 --- Map a nested configuration key to an environment-variable spelling

**question_id:** `lab-configuration-004`\
**topic_id:** `lab-configuration`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Map a nested configuration key to an environment-variable spelling. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = "Logging:LogLevel:Default";
var result = x.Replace(ConfigurationPath.KeyDelimiter,"__");
```

**Answer**

The first result is `"Logging__LogLevel__Default"`. Double underscores are portable environment key separators and the configuration provider maps them back to hierarchical delimiters.

**Real-world example**

Map a nested configuration key to an environment-variable spelling. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = "Logging:LogLevel:Default";
var result = x.Replace(ConfigurationPath.KeyDelimiter,"__");
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `"Logging:LogLevel:Default"` | `"Logging__LogLevel__Default"` |
| `"Servers:0:Name"` | `"Servers__0__Name"` |
| `"Simple"` | `"Simple"` |
| `"App:Region"` | `"App__Region"` |

**Official documentation**

- [Configuration keys on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.configuration.configurationpath?view=net-10.0-pp)

**Keywords:** `Configuration keys, Replace, C#`

**Follow-ups:**

- Which step determines the result for `"Servers:0:Name"`?
- What input would expose an incorrect assumption about configuration keys in this implementation?

# TOPIC --- Dependency injection exercises
**topic_id:** `lab-services`
**priority:** `Strong`

## lab-services-001 --- Count descriptors added by repeated service registration

**question_id:** `lab-services-001`\
**topic_id:** `lab-services`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Count descriptors added by repeated service registration. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = Enumerable.Range(0,x).Aggregate(new ServiceCollection(),(s,i) => {s.AddSingleton<string>(i.ToString());return s;}).Count;
```

**Answer**

The first result is `0`. Ordinary registration appends descriptors for the same service type rather than overwriting the earlier list entries.

**Real-world example**

Count descriptors added by repeated service registration. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = 0;
var result = Enumerable.Range(0,x).Aggregate(new ServiceCollection(),(s,i) => {s.AddSingleton<string>(i.ToString());return s;}).Count;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `0` | `0` |
| `1` | `1` |
| `3` | `3` |

**Official documentation**

- [Dependency injection on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.dependencyinjection.servicecollection)

**Keywords:** `Dependency injection, Range, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about dependency injection in this implementation?

## lab-services-002 --- Inspect service lifetimes before building a provider

**question_id:** `lab-services-002`\
**topic_id:** `lab-services`\
**difficulty:** `Senior`\
**question_type:** `Code reading / Practical`

**Question**

Inspect service lifetimes before building a provider. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = Enumerable.Range(0,x).Select(i => new ServiceDescriptor(typeof(object),typeof(object),(ServiceLifetime)(i%3)).Lifetime.ToString());
```

**Answer**

The first result is `[]`. Each descriptor records its lifetime at registration and cycling through the enum exposes the available policies without resolving instances.

**Real-world example**

Inspect service lifetimes before building a provider. Enumerate the result before comparing it. The rows show the materialized values in iteration order.

```csharp
var x = 0;
var result = Enumerable.Range(0,x).Select(i => new ServiceDescriptor(typeof(object),typeof(object),(ServiceLifetime)(i%3)).Lifetime.ToString());
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `0` | `[]` |
| `1` | `["Singleton"]` |
| `3` | `["Singleton","Scoped","Transient"]` |

**Official documentation**

- [Dependency injection on Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.dependencyinjection.servicecollection)

**Keywords:** `Dependency injection, Range, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about dependency injection in this implementation?

## lab-services-003 --- Create a named options policy that matches only one tenant label

**question_id:** `lab-services-003`\
**topic_id:** `lab-services`\
**difficulty:** `Mid`\
**question_type:** `Code reading / Practical`

**Question**

Create a named options policy that matches only one tenant label. What does `result` contain for this input? Explain the rule that determines it in C# on .NET 10 with invariant culture.

```csharp
var x = 0;
var result = new ConfigureNamedOptions<object>("tenant1",_ => {}).Name=="tenant"+x;
```

**Answer**

The first result is `false`. Named options separate configurations by a string key and an exact match prevents settings for a different tenant name from being selected.

**Real-world example**

Create a named options policy that matches only one tenant label. The table uses JSON notation. Quoted outputs are strings, even when their contents resemble numbers or structured data.

```csharp
var x = 0;
var result = new ConfigureNamedOptions<object>("tenant1",_ => {}).Name=="tenant"+x;
Console.WriteLine(JsonSerializer.Serialize(result));
```

| Input `x` | Observed result |
|---|---|
| `0` | `false` |
| `1` | `true` |
| `3` | `false` |

**Official documentation**

- [ConfigureNamedOptions](https://learn.microsoft.com/en-us/dotnet/api/microsoft.extensions.options.configurenamedoptions-1)

**Keywords:** `Dependency injection, services, C#`

**Follow-ups:**

- Which step determines the result for `1`?
- What input would expose an incorrect assumption about dependency injection in this implementation?
