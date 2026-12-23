# TOPIC --- Threat Modeling and Secure Design
**topic_id:** `appsec-design`
**priority:** `Core`

## appsec-design-001 --- How do you run a threat modeling session for a new feature?

**question_id:** `appsec-design-001`\
**topic_id:** `appsec-design`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

How do you run a threat modeling session for a new feature?

**Answer**

Threat modeling asks what can go wrong *before* the code exists, when changes are cheap. Four questions structure an hour:

1. **What are we building?** Draw the data flow: users, services, stores, and above all the **trust boundaries**, where data moves from less trusted to more trusted.
2. **What can go wrong?** Go through **STRIDE** at every arrow that crosses a boundary.
3. **What do we do about it?** Mitigate, remove the feature, transfer the risk or accept it, with a named owner.
4. **Did we do a good job?** Check that the actions became tickets and tests.

**Real-world example** — STRIDE for "customers upload claim documents through a public link".

| Threat | Question at this boundary | Decision |
|---|---|---|
| **S**poofing | Can someone guess or reuse the link? | 256-bit random token, 24-hour expiry, single claim |
| **T**ampering | Can the file name or claim id be changed? | Claim id comes from the token, not from the request |
| **R**epudiation | Can a customer deny an upload? | Audit row with time, IP address and file hash |
| **I**nformation disclosure | Can the link show other documents? | Upload only: the token gives no read access |
| **D**enial of service | 10,000 uploads of 5 GB? | Size limit, count limit per token, rate limit |
| **E**levation of privilege | Can an uploaded file run in our domain? | Separate storage domain, `Content-Disposition: attachment` |

A finding becomes a test, so it stays fixed:

```csharp
using System.Security.Cryptography;

// Spoofing: unguessable token; the database stores only the hash, so a leaked table gives no valid links
var token = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
var stored = SHA256.HashData(Convert.FromHexString(token));

Console.WriteLine($"token bits: {token.Length * 4}");
Console.WriteLine($"valid: {Verify(token, stored)}");
Console.WriteLine($"changed: {Verify(new string('0', 64), stored)}");

static bool Verify(string candidate, byte[] hash) =>
    candidate.Length == 64 &&
    CryptographicOperations.FixedTimeEquals(SHA256.HashData(Convert.FromHexString(candidate)), hash);
// Output:
// token bits: 256
// valid: True
// changed: False
```

A real endpoint must also reject input that is not valid hexadecimal, which `Convert.FromHexString` reports with a `FormatException`.

**Making it work in a team.** Include a developer, a tester and someone from operations. Limit it to one feature. Repeat it when a trust boundary changes, not on a calendar. Avoid the two typical failures: a 60-page document that nobody reads, and a list of generic threats ("SQL injection") without a decision.

**Official documentation**

- [Microsoft Threat Modeling Tool: STRIDE](https://learn.microsoft.com/en-us/azure/security/develop/threat-modeling-tool-threats)
- [Security design principles](https://learn.microsoft.com/en-us/azure/well-architected/security/principles)

**Keywords:** `threat modeling, STRIDE, trust boundary, data flow diagram, mitigation, risk acceptance`

**Follow-ups:**

- Who may accept a risk?
- How do you prioritise 30 findings?
- What changes in the model when an AI agent can call your API?

## appsec-design-002 --- How do you accept file uploads safely?

**question_id:** `appsec-design-002`\
**topic_id:** `appsec-design`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you accept file uploads safely?

**Answer**

Everything in an upload is controlled by the sender: the name, the `Content-Type` header, the size and the bytes. Protect in layers.

1. **Limit size and number** before reading: request size limit, form limits, rate limit.
2. **Create your own name.** Never use the client's name in a path. Keep it only as a label.
3. **Check the content,** not the extension alone: an allowlist of types, with the file signature compared to the claimed type.
4. **Store outside the web root,** ideally in blob storage with a private container.
5. **Scan for malware asynchronously.** Keep the file in quarantine until it is clean.
6. **Serve carefully:** `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, and a separate domain, so an HTML or SVG file cannot run scripts in your application's origin.

**Real-world example** — signature check and path safety, with hostile inputs.

```csharp
byte[] png = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0];
byte[] script = "<script>alert(1)</script>"u8.ToArray();

Console.WriteLine($"real png: {Upload.IsAllowed("photo.png", png)}");
Console.WriteLine($"html named .png: {Upload.IsAllowed("photo.png", script)}");
Console.WriteLine($"double extension: {Upload.IsAllowed("photo.png.exe", png)}");

// Why the client's file name must never reach Path.Combine
Console.WriteLine(Path.GetFullPath(Path.Combine("/data/uploads", "../../etc/cron.d/job")));
Console.WriteLine(Path.Combine("/data/uploads", "/etc/passwd"));     // an absolute second part wins

static class Upload
{
    private static readonly Dictionary<string, byte[][]> Signatures = new(StringComparer.OrdinalIgnoreCase)
    {
        [".png"] = [[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]],
        [".jpg"] = [[0xFF, 0xD8, 0xFF]],
        [".pdf"] = ["%PDF-"u8.ToArray()],
    };

    public static bool IsAllowed(string clientName, ReadOnlySpan<byte> head)
    {
        if (!Signatures.TryGetValue(Path.GetExtension(clientName), out var signatures)) return false;
        foreach (var signature in signatures) if (head.StartsWith(signature)) return true;
        return false;
    }

    public static string NewStorageName(string clientName) =>
        $"{Guid.NewGuid():N}{Path.GetExtension(clientName).ToLowerInvariant()}";
}
// Output:
// real png: True
// html named .png: False
// double extension: False
// /etc/cron.d/job
// /etc/passwd
```

**A signature is not proof.** A file can be a valid PDF *and* contain something harmful. For images, decoding and saving them again removes hidden data, but keep the image library updated and run it with memory and time limits.

**Archives** need extra care. Check entry names for `..` (zip slip), and limit the *extracted* size and the number of entries (zip bomb).

**Large files** should not go through the API at all. Issue a short-lived SAS or presigned URL and let the browser upload directly to storage. Then validate in the background.

**Official documentation**

- [File uploads in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/mvc/models/file-uploads)
- [User delegation SAS](https://learn.microsoft.com/en-us/azure/storage/common/storage-sas-overview)

**Keywords:** `file upload, path traversal, file signature, content sniffing, malware scan, zip bomb, SAS`

**Follow-ups:**

- Why is SVG more dangerous than PNG?
- How do you stream a 2 GB upload without filling memory?
- How does the user learn that the scan rejected the file?

## appsec-design-003 --- What is the difference between hashing, encryption, signing and encoding, and what do you use in .NET?

**question_id:** `appsec-design-003`\
**topic_id:** `appsec-design`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between hashing, encryption, signing and encoding, and what do you use in .NET?

**Answer**

| | Purpose | Reversible | Key | .NET |
|---|---|---|---|---|
| **Encoding** | Represent bytes as text | Yes, by everyone | None | `Convert.ToBase64String` |
| **Hash** | Fingerprint, integrity | No | None | `SHA256.HashData` |
| **Password hash** | Slow on purpose, salted | No | None | `PasswordHasher<T>`, `Rfc2898DeriveBytes.Pbkdf2` |
| **MAC** | Integrity and origin, shared secret | No | Symmetric | `HMACSHA256` |
| **Signature** | Integrity and origin, publicly checkable | No | Private signs, public verifies | `ECDsa`, `RSA` |
| **Encryption** | Confidentiality | Yes, with the key | Symmetric or key pair | `AesGcm` |

Two classic mistakes: calling Base64 "encryption", and storing passwords with plain SHA-256. SHA-256 is *fast*, and a graphics card can test billions of guesses per second.

**Real-world example** — authenticated encryption that detects manipulation and swapped records.

```csharp
using System.Security.Cryptography;
using System.Text;

var key = RandomNumberGenerator.GetBytes(32);           // from Key Vault in reality, never in code or config

var sealedData = Encrypt("IBAN DE89...", key, context: "customer:42");
Console.WriteLine(Decrypt(sealedData, key, "customer:42"));

Console.WriteLine(Try(() => Decrypt(sealedData, key, "customer:7")));    // copied into another row
sealedData[^1] ^= 1;                                                     // one flipped bit
Console.WriteLine(Try(() => Decrypt(sealedData, key, "customer:42")));

static byte[] Encrypt(string text, byte[] key, string context)
{
    var plain = Encoding.UTF8.GetBytes(text);
    var result = new byte[12 + 16 + plain.Length];                       // nonce | tag | ciphertext
    var nonce = result.AsSpan(0, 12);
    RandomNumberGenerator.Fill(nonce);                                   // must be new for every encryption
    using var aes = new AesGcm(key, tagSizeInBytes: 16);
    aes.Encrypt(nonce, plain, result.AsSpan(28), result.AsSpan(12, 16), Encoding.UTF8.GetBytes(context));
    return result;
}

static string Decrypt(byte[] data, byte[] key, string context)
{
    var plain = new byte[data.Length - 28];
    using var aes = new AesGcm(key, tagSizeInBytes: 16);
    aes.Decrypt(data.AsSpan(0, 12), data.AsSpan(28), data.AsSpan(12, 16), plain, Encoding.UTF8.GetBytes(context));
    return Encoding.UTF8.GetString(plain);
}

static string Try(Func<string> action)
{ try { return action(); } catch (AuthenticationTagMismatchException) { return "rejected"; } }
// Output:
// IBAN DE89...
// rejected
// rejected
```

**Never reuse a nonce with the same key in GCM.** It reveals information about both texts and lets an attacker forge messages.

**In application code, prefer higher levels:** ASP.NET Core Data Protection for cookies and tokens (it also rotates keys), Always Encrypted or TDE for databases, Key Vault for keys. TDE protects stolen *files*, not data read through a SQL injection.

**Rotation.** Store a key id next to the ciphertext. Then new data uses the new key, while old data stays readable until it has been re-encrypted.

**Official documentation**

- [.NET cryptography model](https://learn.microsoft.com/en-us/dotnet/standard/security/cryptography-model)
- [ASP.NET Core Data Protection](https://learn.microsoft.com/en-us/aspnet/core/security/data-protection/introduction)
- [AesGcm class](https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.aesgcm)

**Keywords:** `hashing, encryption, HMAC, AES-GCM, nonce, digital signature, Data Protection, key rotation`

**Follow-ups:**

- What is envelope encryption?
- How do you search in an encrypted column?
- Why compare a MAC with FixedTimeEquals?

## appsec-design-004 --- How do you verify that a webhook really comes from the claimed sender?

**question_id:** `appsec-design-004`\
**topic_id:** `appsec-design`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you verify that a webhook really comes from the claimed sender?

**Answer**

A webhook endpoint is a public URL that changes your data. The sender proves its identity with an **HMAC** over the request body, using a secret that both sides know.

Four checks:

1. Calculate the HMAC over the **raw bytes** of the body, before any JSON parsing.
2. Compare in **constant time**.
3. Check the **timestamp**, which must be part of the signed content, to limit replay.
4. Store the event id and ignore ids you have already processed.

**Real-world example** — a verifier with a valid, a changed and an old request.

```csharp
using System.Security.Cryptography;
using System.Text;

var secret = "whsec_demo"u8.ToArray();
var now = DateTimeOffset.FromUnixTimeSeconds(1_800_000_000);
var body = """{"id":"evt_1","amount":100}"""u8.ToArray();
var signature = Webhook.Sign(secret, now, body);

Console.WriteLine(Webhook.IsValid(secret, now, body, signature, now.AddSeconds(20)));
Console.WriteLine(Webhook.IsValid(secret, now, """{"id":"evt_1","amount":999}"""u8.ToArray(), signature, now));
Console.WriteLine(Webhook.IsValid(secret, now, body, signature, now.AddMinutes(30)));

// Parsing and writing JSON again changes the bytes, so the signature no longer matches
var formatted = """{ "id": "evt_1", "amount": 100 }"""u8.ToArray();
Console.WriteLine(Webhook.IsValid(secret, now, formatted, signature, now));

static class Webhook
{
    private static readonly TimeSpan Tolerance = TimeSpan.FromMinutes(5);

    public static string Sign(byte[] secret, DateTimeOffset sentAt, byte[] body)
    {
        byte[] signed = [.. Encoding.ASCII.GetBytes($"{sentAt.ToUnixTimeSeconds()}."), .. body];
        return Convert.ToHexString(HMACSHA256.HashData(secret, signed));
    }

    public static bool IsValid(byte[] secret, DateTimeOffset sentAt, byte[] body, string signature, DateTimeOffset now) =>
        (now - sentAt).Duration() <= Tolerance &&
        CryptographicOperations.FixedTimeEquals(
            Encoding.ASCII.GetBytes(Sign(secret, sentAt, body)),
            Encoding.ASCII.GetBytes(signature.ToUpperInvariant()));
}
// Output:
// True
// False
// False
// False
```

**In ASP.NET Core** read the raw body from `Request.Body` in the endpoint, with a size limit. A bound model comes too late, because the original bytes are gone.

**After the check,** store the event, answer `200` quickly and process it in the background. Most senders give up after a few seconds and send again.

**Rotating the secret** without failures: accept the old and the new secret for a while. Several providers send two signatures during that period.

**An IP allowlist** is a useful second layer but no replacement, because addresses change and are shared.

**Official documentation**

- [Stripe webhook signatures](https://docs.stripe.com/webhooks)
- [HMACSHA256 class](https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.hmacsha256)

**Keywords:** `webhook, HMAC, replay attack, constant time comparison, raw body, idempotency`

**Follow-ups:**

- Why is a normal string comparison a risk?
- When would asymmetric signatures be better than a shared secret?
- How do you test the endpoint locally?

## appsec-design-incident-01 --- A report endpoint reveals another tenant's data by id

**question_id:** `appsec-design-incident-01`\
**topic_id:** `appsec-design`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario / Practical`

**Question**

A report endpoint reveals another tenant's data by id

A list endpoint is filtered correctly by tenant. The new PDF endpoint returns any report whose id is known. A test for the list passed. Explain the pattern behind the bug, repair it and prevent the next one.

```csharp
app.MapGet("/reports/{id:guid}/pdf", async (Guid id, AppDbContext db) =>
{
    var report = await db.Reports.FindAsync(id);
    return report is null ? Results.NotFound() : Results.File(report.Pdf, "application/pdf");
}).RequireAuthorization();
```

**Answer**

**What happens.** `RequireAuthorization()` checks *who* the caller is, not whether this object belongs to them. This is broken object level authorization (BOLA, also called IDOR), number one in the OWASP API Security Top 10. A GUID is hard to guess, but ids leak through logs, links and other API responses, so it is no access control.

The deeper cause is that protection depends on every developer remembering a `Where`. The list had it and the new endpoint did not.

**Fix.** Put the rule where it cannot be forgotten, and test it for every endpoint.

**Real-world example** — corrected fragment

```csharp
// 1. A default that applies to every query. _tenant comes from the validated claims, never from the request
modelBuilder.Entity<Report>().HasQueryFilter(r => r.TenantId == _tenant.Id);

// 2. A query that applies the filter, and one answer for "missing" and "not yours"
app.MapGet("/reports/{id:guid}/pdf", async (Guid id, AppDbContext db, CancellationToken ct) =>
{
    var pdf = await db.Reports.Where(r => r.Id == id).Select(r => r.Pdf).SingleOrDefaultAsync(ct);
    return pdf is null ? Results.NotFound() : Results.File(pdf, "application/pdf");
}).RequireAuthorization();
```

Returning 404 and not 403 avoids confirming that the id exists.

**Regression check** — Create one object for tenant B. In an integration test, enumerate all endpoints with an `{id}` through `EndpointDataSource`, call each as tenant A with B's id and assert 404. A new endpoint is then covered automatically. That is the part that prevents the *next* bug.

**Watch for.** `IgnoreQueryFilters`, raw SQL, caches with keys that lack the tenant, and background jobs without a current user all bypass the filter. For strict separation add row-level security in the database as a second layer.

**Official documentation**

- [Resource-based authorization](https://learn.microsoft.com/en-us/aspnet/core/security/authorization/resourcebased)
- [EF Core global query filters](https://learn.microsoft.com/en-us/ef/core/querying/filters)

**Keywords:** `BOLA, IDOR, tenant isolation, query filter, authorization test, OWASP API`

**Follow-ups:**

- How would you find out whether the bug was used before the repair?
- How should an administrator endpoint bypass the filter safely?

# TOPIC --- OpenTelemetry and Diagnostics in .NET
**topic_id:** `otel-net`
**priority:** `Core`

## otel-net-001 --- How do you add OpenTelemetry traces, metrics and logs to an ASP.NET Core service?

**question_id:** `otel-net-001`\
**topic_id:** `otel-net`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do you add OpenTelemetry traces, metrics and logs to an ASP.NET Core service?

**Answer**

OpenTelemetry is a vendor-neutral standard. Your code creates signals, and an **exporter** sends them over OTLP, usually to a **Collector** that filters and forwards them. Changing the vendor then means changing the Collector, not the application.

In .NET the API is part of the runtime: `ActivitySource` and `Activity` are traces and spans, `Meter` creates metrics, and `ILogger` writes logs. A library can create signals without depending on any OpenTelemetry package.

**Real-world example** — set-up plus one custom span and one custom metric.

```csharp
using System.Diagnostics;
using System.Diagnostics.Metrics;
using OpenTelemetry;
using OpenTelemetry.Metrics;
using OpenTelemetry.Resources;
using OpenTelemetry.Trace;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenTelemetry()
    .ConfigureResource(r => r.AddService("claims-api", serviceVersion: "4.2.1"))
    .WithTracing(t => t
        .AddSource(Telemetry.Name)                          // without this line custom spans are silently ignored
        .AddAspNetCoreInstrumentation(o => o.Filter = c => !c.Request.Path.StartsWithSegments("/health"))
        .AddHttpClientInstrumentation())
    .WithMetrics(m => m.AddMeter(Telemetry.Name).AddAspNetCoreInstrumentation().AddHttpClientInstrumentation())
    .WithLogging()                                          // log records carry the trace id
    .UseOtlpExporter();                                     // reads OTEL_EXPORTER_OTLP_ENDPOINT

var app = builder.Build();
app.MapPost("/claims/{id}/approve", (string id) =>
{
    using var span = Telemetry.Source.StartActivity("claim.approve");
    span?.SetTag("claim.id", id);                           // high cardinality is fine on a span
    Telemetry.Approved.Add(1, new KeyValuePair<string, object?>("channel", "web"));   // low cardinality only
    return Results.NoContent();
});
app.Run();

static class Telemetry
{
    public const string Name = "Claims";
    public static readonly ActivitySource Source = new(Name);
    private static readonly Meter Meter = new(Name);
    public static readonly Counter<long> Approved = Meter.CreateCounter<long>("claims.approved", "{claim}");
}
```

**The most important rule:** never use an id, an email address or a raw URL as a **metric** tag. Every combination of tag values creates a new time series, and the metrics store fills up. Put such values on spans or logs.

**Mistakes to mention:**

- `StartActivity` returns `null` when nobody listens or the trace is not sampled, so use `span?.`.
- Names are case sensitive and must match in `AddSource` and `AddMeter`.
- A short-lived process must flush before it exits (dispose the providers), or the last signals are lost.
- Request bodies and tokens do not belong in tags. Telemetry systems usually have wider access than the database.

**Official documentation**

- [.NET observability with OpenTelemetry](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/observability-with-otel)
- [Distributed tracing instrumentation](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/distributed-tracing-instrumentation-walkthroughs)

**Keywords:** `OpenTelemetry, ActivitySource, Meter, OTLP, Collector, cardinality, span`

**Follow-ups:**

- Why send to a Collector and not directly to the vendor?
- How do you see traces on a developer machine?
- What belongs on a resource and what on a span?

## otel-net-002 --- How does trace context travel across HTTP calls and message queues, and how does sampling affect it?

**question_id:** `otel-net-002`\
**topic_id:** `otel-net`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

How does trace context travel across HTTP calls and message queues, and how does sampling affect it?

**Answer**

Each trace has a 16-byte trace id, and each span an 8-byte span id. The W3C `traceparent` header carries both to the next service:

```text
00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
|  trace id                         parent span id   flags: 01 = sampled
version
```

`HttpClient` and ASP.NET Core write and read it automatically. **Queues often need your help:** the consumer runs later in another process, so the context must be stored in the message headers.

**Real-world example** — pass the context through a queue and continue the same trace.

```csharp
using System.Diagnostics;

using var listener = new ActivityListener        // the OpenTelemetry SDK does this in a real application
{
    ShouldListenTo = s => s.Name == "Shop",
    Sample = (ref ActivityCreationOptions<ActivityContext> _) => ActivitySamplingResult.AllDataAndRecorded,
};
ActivitySource.AddActivityListener(listener);
var source = new ActivitySource("Shop");
var queue = new Queue<Message>();

string producerTrace;
using (var send = source.StartActivity("orders publish", ActivityKind.Producer)!)
{
    producerTrace = send.TraceId.ToHexString();
    queue.Enqueue(new Message("order 1", new() { ["traceparent"] = send.Id! }));
}

// Later, in another process
var message = queue.Dequeue();
ActivityContext.TryParse(message.Headers["traceparent"], null, isRemote: true, out var parent);
using (var process = source.StartActivity("orders process", ActivityKind.Consumer, parent)!)
{
    Console.WriteLine($"same trace: {process.TraceId.ToHexString() == producerTrace}");
    Console.WriteLine($"linked to the producer: {process.ParentSpanId == parent.SpanId}");
}

record Message(string Body, Dictionary<string, string> Headers);
// Output:
// same trace: True
// linked to the producer: True
```

For a **batch** consumer, one span cannot have 100 parents. Start a new span and add the messages' contexts as `ActivityLink`s.

**Sampling** decides which traces are kept:

- **Head sampling:** decided at the start (for example 5 %) and passed on in the flags. Cheap, but it drops most of the rare errors.
- **Tail sampling:** the Collector waits for the complete trace and keeps, for example, all errors, everything above 2 seconds, and 1 % of the rest. More useful, but it needs memory, and all spans of a trace must reach the same Collector instance.

Use a **parent-based** sampler in services. If each service decides on its own, traces have holes. Take request rates and error rates from metrics, not from sampled traces.

**At a public edge,** do not trust an incoming `traceparent` blindly. A client could force sampling for every request.

**Official documentation**

- [Distributed tracing concepts in .NET](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/distributed-tracing-concepts)
- [W3C Trace Context](https://www.w3.org/TR/trace-context/)

**Keywords:** `traceparent, context propagation, head sampling, tail sampling, ActivityLink, W3C trace context`

**Follow-ups:**

- What is baggage, and why is it risky?
- What does a trace look like if one service does not forward the header?
- How would you trace a job that runs a day later?

## otel-net-003 --- A production .NET service uses too much memory. How do you find out what holds it?

**question_id:** `otel-net-003`\
**topic_id:** `otel-net`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

A production .NET service uses too much memory. How do you find out what holds it?

**Answer**

First separate the three possible meanings, because each has its own tool:

1. **Managed heap grows.** Objects are still referenced. Use a dump or gcdump.
2. **Managed heap is stable but the process grows.** Native memory: a native library, many threads, or memory not yet returned to the system.
3. **It is high but stable.** Probably no leak. Server GC deliberately uses available memory to run less often.

**Real-world example** — the sequence from symptom to root cause.

```bash
# 1. Which kind of growth? Compare the heap size with the working set over 10 minutes
dotnet-counters monitor -p 1 --counters System.Runtime

# 2. Two light snapshots, some minutes apart, compared by type (they pause the process briefly)
dotnet-gcdump collect -p 1 -o before.gcdump
dotnet-gcdump collect -p 1 -o after.gcdump
dotnet-gcdump report after.gcdump | head

# 3. A full dump, to see who holds the objects
dotnet-dump collect -p 1 -o /tmp/app.dmp
dotnet-dump analyze /tmp/app.dmp
> dumpheap -stat                  # types sorted by total size, the largest at the end
> dumpheap -type Claims.Session   # addresses of the suspicious type
> gcroot 00007f3c5c0211a8         # the chain of references that keeps one object alive
```

`gcroot` gives the answer. A chain that ends in a static dictionary, an event handler, a timer or a singleton names the owner.

The same idea in code, small enough to try:

```csharp
var cache = new Dictionary<int, byte[]>();
long Managed() => GC.GetTotalMemory(forceFullCollection: true) / 1_000_000;

var start = Managed();
for (var i = 0; i < 50; i++) cache[i] = new byte[1_000_000];
var held = Managed() - start;
Console.WriteLine($"held by the dictionary: at least 49 MB = {held >= 49}");

cache.Clear();
Console.WriteLine($"after Clear: less than 5 MB = {Managed() - start < 5}");
// Output:
// held by the dictionary: at least 49 MB = True
// after Clear: less than 5 MB = True
```

**The usual suspects in .NET services:** a `static` or singleton collection without a limit, `IMemoryCache` without `SizeLimit` or expiry, event handlers that are never removed, a scoped service captured by a singleton, a `CancellationTokenSource` with a timer that is never disposed, and many large arrays (above 85,000 bytes) that fragment the large object heap.

**In containers** set a memory limit. The GC reads it and by default uses at most 75 % of it for the heap. An `OOMKilled` pod with a small managed heap points to native memory or to a limit that is simply too low.

**Handle dumps as confidential data.** They contain passwords, tokens and customer data in plain text.

**Official documentation**

- [Debug a memory leak in .NET](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/debug-memory-leak)
- [dotnet-dump](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-dump)
- [Garbage collector configuration](https://learn.microsoft.com/en-us/dotnet/core/runtime-config/garbage-collector)

**Keywords:** `memory leak, dotnet-dump, gcroot, dotnet-gcdump, dotnet-counters, large object heap, OOMKilled`

**Follow-ups:**

- How do you collect a dump from a container without the tools?
- What does a very high gen 2 count tell you?
- When is Workstation GC the better choice in a small container?

## otel-net-incident-01 --- Custom spans never appear in the trace

**question_id:** `otel-net-incident-01`\
**topic_id:** `otel-net`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Custom spans never appear in the trace

HTTP spans arrive in the tracing tool, but the custom span around the payment call is missing, and the line that sets a tag throws `NullReferenceException` in the test project. Explain both with one cause and repair it.

```csharp
private static readonly ActivitySource Source = new("Payments.Api");

using var span = Source.StartActivity("payment.charge");
span.SetTag("payment.provider", "acme");

// Program.cs
.WithTracing(t => t.AddSource("payments-api").AddAspNetCoreInstrumentation())
```

**Answer**

**What happens.** `StartActivity` creates an activity only when a listener is interested in the source. The registered name is `payments-api`, but the source is called `Payments.Api`, so nobody listens and the method returns `null`. In the running application, a caught exception or a `span?.` elsewhere hides it. The test project has no OpenTelemetry at all, so there is never a listener, and `span.SetTag` throws.

There is no warning, because "nobody listens" is a normal state for a library.

**Fix.** Share one constant for the name and accept `null`.

**Real-world example** — corrected fragment

```csharp
public static class PaymentTelemetry
{
    public const string SourceName = "Payments.Api";
    public static readonly ActivitySource Source = new(SourceName);
}

using var span = PaymentTelemetry.Source.StartActivity("payment.charge");
span?.SetTag("payment.provider", "acme");

.WithTracing(t => t.AddSource(PaymentTelemetry.SourceName).AddAspNetCoreInstrumentation())
```

**Regression check** — Build the tracer provider with the application's own registration method plus `AddInMemoryExporter(list)`. Call the payment service and assert that `list` contains one activity named `payment.charge` with the provider tag. Run the same service once without any listener and assert that it does not throw.

**Watch for.** Sampling also makes `StartActivity` return `null`, so the null check is needed even with the right name. Enable nullable reference types: `StartActivity` is annotated as `Activity?`, and the compiler would have reported the second problem.

**Official documentation**

- [Add distributed tracing instrumentation](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/distributed-tracing-instrumentation-walkthroughs)

**Keywords:** `ActivitySource, StartActivity null, AddSource, custom span, listener, sampling`

**Follow-ups:**

- How would you record an exception on the span?
- How do wildcards in AddSource help, and what is their disadvantage?
