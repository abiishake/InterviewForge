# TOPIC --- Networking for Backend Engineers
**topic_id:** `net-basics`
**priority:** `Core`

## net-basics-001 --- What happens between typing a URL and seeing the page?

**question_id:** `net-basics-001`\
**topic_id:** `net-basics`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

What happens between typing a URL and seeing the page?

**Answer**

The interviewer wants to see how far down you can go, so give the whole path in one minute and then offer to zoom in.

1. **URL and cache.** The browser parses the URL, applies HSTS (upgrading `http` to `https` for known hosts) and checks its HTTP cache and any service worker. A fresh cached response ends the journey here.
2. **DNS.** The name is resolved through the browser cache, the OS cache and then a recursive resolver, which walks root, TLD and authoritative servers if it has no cached answer.
3. **Connection.** TCP handshake (one round trip), then TLS 1.3 (one more). HTTP/3 combines both into one round trip over QUIC.
4. **Request.** The request reaches a CDN or load balancer, then a reverse proxy, then Kestrel. ASP.NET Core runs middleware, routing, authorization and the endpoint.
5. **Response.** Status, headers and a body, often streamed and compressed.
6. **Rendering.** HTML is parsed into the DOM and CSS into the CSSOM. The two are combined, laid out and painted. Scripts and further assets repeat steps 1 to 5, usually on the same connection.

**Why it matters in practice.** Each step is a place where latency hides. With a 100 ms round-trip time, a new HTTPS connection costs DNS + 100 ms (TCP) + 100 ms (TLS 1.3) before the first request byte is even sent. The first response byte then needs at least another 100 ms. That is why connection reuse and CDNs often help more than shaving 5 ms off a query.

**Real-world example** — `curl` shows where the time goes, step by step.

```bash
curl -s -o /dev/null https://example.com/ -w '
dns        %{time_namelookup}
tcp        %{time_connect}
tls        %{time_appconnect}
first byte %{time_starttransfer}
total      %{time_total}
'
# The values are cumulative. Server time is roughly (first byte - tls) minus one round trip.
# Large dns       -> resolver problem
# Large tcp - dns -> distance or packet loss
# Large gap before first byte -> the application or its database
```

**Common mistake.** Describing only the backend, or only the browser. Mention both, and say which part you know best.

**Official documentation**

- [Populating the page: how browsers work](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work)

**Keywords:** `URL, DNS, TCP handshake, TLS, reverse proxy, critical rendering path, latency`

**Follow-ups:**

- Which of these steps disappear on the second request?
- How would a CDN change the picture?
- Where would you look first if only the first request of the day is slow?

## net-basics-002 --- How does TCP differ from UDP, and what is ephemeral port exhaustion?

**question_id:** `net-basics-002`\
**topic_id:** `net-basics`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How does TCP differ from UDP, and what is ephemeral port exhaustion?

**Answer**

**TCP** is a connection-oriented byte stream. It gives you ordering, retransmission, flow control (do not overrun the receiver) and congestion control (do not overrun the network). **UDP** sends independent datagrams with none of those guarantees. It suits DNS, voice, video and games, and it is the base on which QUIC (HTTP/3) builds its own reliability.

| | TCP | UDP |
|---|---|---|
| Set-up | Three-way handshake: SYN, SYN-ACK, ACK | None |
| Delivery | Ordered, retransmitted | May be lost, duplicated or reordered |
| Unit | Byte stream: **no message boundaries** | Datagram: boundaries preserved |
| Cost of loss | Later bytes wait (head-of-line blocking) | Only that datagram is affected |

"No message boundaries" is the detail many candidates miss. One `SendAsync` of 1,000 bytes can arrive as two reads of 400 and 600. A protocol on top of TCP must frame its messages, for example with a length prefix.

**Port exhaustion.** An outgoing connection is identified by source IP, source port, destination IP and destination port. The side that closes first keeps the socket in `TIME_WAIT` for a while (60 seconds on Linux). Linux offers about 28,000 ephemeral ports by default, so opening and closing more than roughly 470 connections per second to one destination runs out of ports.

**Real-world example** — the length-prefix framing that TCP needs, tested with a stream that returns one byte at a time.

```csharp
using System.Buffers.Binary;
using System.Text;

var wire = new MemoryStream();
await WriteFrameAsync(wire, "hello");
await WriteFrameAsync(wire, "world!");
wire.Position = 0;

var slow = new OneByteStream(wire);              // worst case: every read returns 1 byte
Console.WriteLine(await ReadFrameAsync(slow));
Console.WriteLine(await ReadFrameAsync(slow));

static async Task WriteFrameAsync(Stream s, string text)
{
    var body = Encoding.UTF8.GetBytes(text);
    var header = new byte[4];
    BinaryPrimitives.WriteInt32BigEndian(header, body.Length);
    await s.WriteAsync(header);
    await s.WriteAsync(body);
}

static async Task<string> ReadFrameAsync(Stream s)
{
    var header = new byte[4];
    await s.ReadExactlyAsync(header);            // ReadAsync alone may return fewer bytes
    var length = BinaryPrimitives.ReadInt32BigEndian(header);
    if (length is < 0 or > 1_000_000) throw new InvalidDataException("Frame too large");
    var body = new byte[length];
    await s.ReadExactlyAsync(body);
    return Encoding.UTF8.GetString(body);
}

class OneByteStream(Stream inner) : Stream
{
    public override ValueTask<int> ReadAsync(Memory<byte> buffer, CancellationToken ct = default)
        => inner.ReadAsync(buffer[..Math.Min(1, buffer.Length)], ct);
    public override int Read(byte[] b, int o, int c) => inner.Read(b, o, Math.Min(1, c));
    public override bool CanRead => true;
    public override bool CanSeek => false;
    public override bool CanWrite => false;
    public override long Length => throw new NotSupportedException();
    public override long Position { get => throw new NotSupportedException(); set => throw new NotSupportedException(); }
    public override void Flush() { }
    public override long Seek(long o, SeekOrigin r) => throw new NotSupportedException();
    public override void SetLength(long v) => throw new NotSupportedException();
    public override void Write(byte[] b, int o, int c) => throw new NotSupportedException();
}
// Output:
// hello
// world!
```

**In .NET** the usual cause of port exhaustion is `new HttpClient()` per request. Use `IHttpClientFactory`, or one long-lived client whose `SocketsHttpHandler.PooledConnectionLifetime` is set so DNS changes are still noticed.

**Official documentation**

- [Use TcpClient and TcpListener](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/sockets/tcp-classes)
- [HttpClient guidelines](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)

**Keywords:** `TCP, UDP, handshake, TIME_WAIT, ephemeral ports, framing, HttpClient`

**Follow-ups:**

- Why does TIME_WAIT exist at all?
- How would you confirm port exhaustion on a running host?
- Why does the length check in the example matter for security?

## net-basics-003 --- How does a TLS 1.3 handshake work, and what does the client verify in the certificate?

**question_id:** `net-basics-003`\
**topic_id:** `net-basics`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

How does a TLS 1.3 handshake work, and what does the client verify in the certificate?

**Answer**

TLS provides **confidentiality**, **integrity** and **server authentication**.

1. **ClientHello.** The client sends the cipher suites it supports, its key share (an ephemeral Diffie-Hellman public key), the server name (SNI) and the application protocols it offers (ALPN, for example `h2`).
2. **ServerHello.** The server replies with its own key share. Both sides can now derive the same secret, so everything after this point is encrypted. The server sends its certificate chain, a signature proving that it holds the private key, and `Finished`.
3. **Client Finished.** The client checks the certificate and signature, then sends `Finished` together with its first request.

That is **one** round trip instead of two in TLS 1.2. Because the keys are ephemeral, a private key stolen later cannot decrypt recorded traffic (**forward secrecy**).

**The client checks that:**

- the chain ends at a trusted root
- the requested host name matches a Subject Alternative Name (the Common Name is ignored by modern clients)
- today is inside the validity period
- the certificate has not been revoked, where the client checks that

The certificate's key is used to **sign**, not to encrypt the traffic. Saying that data is "encrypted with the certificate" is a common mistake.

**Real-world example** — create a certificate and show that the host name check uses the SAN.

```csharp
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;

using var key = ECDsa.Create(ECCurve.NamedCurves.nistP256);
var request = new CertificateRequest("CN=ignored.example", key, HashAlgorithmName.SHA256);
var san = new SubjectAlternativeNameBuilder();
san.AddDnsName("api.example.com");
san.AddDnsName("*.shop.example.com");
request.CertificateExtensions.Add(san.Build());

var now = DateTimeOffset.UtcNow;
using var cert = request.CreateSelfSigned(now.AddDays(-1), now.AddDays(90));

foreach (var host in new[] { "api.example.com", "eu.shop.example.com", "a.b.shop.example.com", "ignored.example" })
    Console.WriteLine($"{host}: {cert.MatchesHostname(host, allowCommonName: false)}");
// Output:
// api.example.com: True
// eu.shop.example.com: True
// a.b.shop.example.com: False
// ignored.example: False
```

A wildcard covers exactly one label, so `a.b.shop.example.com` fails.

**In production.** Automate renewal and alert on days until expiry. Never "fix" a certificate error with `ServerCertificateCustomValidationCallback = (_, _, _, _) => true`, because that accepts any attacker in the middle. For an internal CA, install its root in the trust store.

**Official documentation**

- [TLS best practices in .NET](https://learn.microsoft.com/en-us/dotnet/core/extensions/sslstream-best-practices)
- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)

**Keywords:** `TLS 1.3, certificate, SAN, SNI, ALPN, forward secrecy, mutual TLS`

**Follow-ups:**

- What does mutual TLS add?
- Why is TLS 1.3 0-RTT data unsafe for a payment request?
- Browsers work but your .NET client reports an incomplete chain. Why?

## net-basics-004 --- How do HTTP/1.1, HTTP/2 and HTTP/3 differ, and does an API benefit from upgrading?

**question_id:** `net-basics-004`\
**topic_id:** `net-basics`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

How do HTTP/1.1, HTTP/2 and HTTP/3 differ, and does an API benefit from upgrading?

**Answer**

The semantics (methods, status codes, headers) are identical. What changes is how messages travel on the wire.

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| Transport | TCP | TCP | QUIC over UDP |
| Format | Text | Binary frames, compressed headers (HPACK) | Binary frames, compressed headers (QPACK) |
| Parallel requests | One at a time per connection; browsers open about 6 | Many streams on one connection | Many streams on one connection |
| Packet loss | Blocks that connection | Blocks **all** streams, because TCP must deliver in order | Blocks only the affected stream |
| Network change (Wi-Fi to mobile) | New connection | New connection | Can continue through the connection ID |

**Does an API benefit?**

- **Browser clients making many small calls:** yes, HTTP/2 removes the six-connection queue.
- **gRPC:** it needs HTTP/2.
- **Mobile users on lossy networks:** HTTP/3 helps most here.
- **Service to service in one data centre:** little gain for ordinary JSON. HTTP/2 can even cause trouble, because one long-lived connection pins all traffic to one backend behind an L4 load balancer.

**Real-world example** — enable all three in Kestrel and ask for a version explicitly from `HttpClient`.

```csharp
using System.Net;
using Microsoft.AspNetCore.Server.Kestrel.Core;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(k => k.ListenAnyIP(5001, o =>
{
    o.Protocols = HttpProtocols.Http1AndHttp2AndHttp3;   // HTTP/3 is announced through the Alt-Svc header
    o.UseHttps();                                        // HTTP/3 always requires TLS
}));

builder.Services.AddHttpClient("catalog", c =>
{
    c.DefaultRequestVersion = HttpVersion.Version20;
    c.DefaultVersionPolicy = HttpVersionPolicy.RequestVersionOrLower;   // fall back instead of failing
}).ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
{
    EnableMultipleHttp2Connections = true,               // open another connection when the stream limit is reached
    PooledConnectionLifetime = TimeSpan.FromMinutes(5),  // rebalance and notice DNS changes
});

var app = builder.Build();
app.MapGet("/", (HttpContext ctx) => ctx.Request.Protocol);   // for example "HTTP/2"
app.Run();
```

**Old advice to drop.** Domain sharding and sprite sheets were workarounds for HTTP/1.1. With HTTP/2 they usually hurt.

**Official documentation**

- [Use HTTP/3 with Kestrel](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/servers/kestrel/http3)
- [Evolution of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Evolution_of_HTTP)

**Keywords:** `HTTP/2, HTTP/3, QUIC, multiplexing, head-of-line blocking, HPACK, Kestrel`

**Follow-ups:**

- Why does the first visit usually not use HTTP/3?
- Why can HTTP/2 be slower than HTTP/1.1 on a lossy network?
- What happens when a corporate firewall blocks UDP 443?

## net-basics-005 --- What is the difference between layer 4 and layer 7 load balancing, and how should health checks behave?

**question_id:** `net-basics-005`\
**topic_id:** `net-basics`\
**difficulty:** `Senior / Lead`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between layer 4 and layer 7 load balancing, and how should health checks behave?

**Answer**

A **layer 4** balancer forwards TCP or UDP connections. It is fast and works for any protocol, but it decides once per **connection** and cannot see URLs or headers. A **layer 7** balancer terminates HTTP, so it can route by host, path or header, retry, rewrite, terminate TLS and balance per **request**.

| Need | Choose |
|---|---|
| Databases, MQTT, raw TCP, lowest latency | L4 |
| Path routing, WAF, canary by header, gRPC | L7 |

**Algorithms.** Round robin works when requests cost about the same. *Least requests* copes better with mixed costs. *Power of two choices* picks two backends at random and uses the less busy one, which gives most of the benefit without global knowledge. A hash of a key gives affinity.

**Health checks.** Keep two questions separate:

- **Liveness:** is this process broken beyond repair? If it fails, the process is restarted. Do not check dependencies here. Otherwise a database outage restarts every instance and makes the recovery slower.
- **Readiness:** should this instance get traffic now? It fails during start-up and shutdown.

Checking a shared database in readiness is a trade-off. If the database goes down, *every* instance becomes unready and users get the balancer's 503 instead of your own degraded response.

**Real-world example** — separate probes, and readiness that turns off first when the host shuts down.

```csharp
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<ReadyGate>();
builder.Services.AddHealthChecks().AddCheck<ReadyGate>("gate", tags: ["ready"]);
builder.Services.Configure<HostOptions>(o => o.ShutdownTimeout = TimeSpan.FromSeconds(30));

var app = builder.Build();
app.MapHealthChecks("/health/live", new HealthCheckOptions { Predicate = _ => false });              // process answers, nothing else
app.MapHealthChecks("/health/ready", new HealthCheckOptions { Predicate = c => c.Tags.Contains("ready") });

var gate = app.Services.GetRequiredService<ReadyGate>();
app.Lifetime.ApplicationStarted.Register(() => gate.Ready = true);
app.Lifetime.ApplicationStopping.Register(() =>
{
    gate.Ready = false;                       // the balancer sees 503 on the next probe
    Thread.Sleep(TimeSpan.FromSeconds(10));   // keep serving until it has stopped sending traffic
});
app.Run();

class ReadyGate : IHealthCheck
{
    public volatile bool Ready;
    public Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken ct = default) =>
        Task.FromResult(Ready ? HealthCheckResult.Healthy() : HealthCheckResult.Unhealthy("starting or draining"));
}
```

The delay must be longer than *probe interval × failure threshold*. Without it, a deployment produces a short burst of 502 responses.

**Sticky sessions** hide state in one instance and make scaling and deployments painful. Move the session to Redis or a cookie. SignalR without the Azure service is the usual exception, because its negotiation and fallback transports need affinity.

**Official documentation**

- [Health checks in ASP.NET Core](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks)
- [Azure load-balancing options](https://learn.microsoft.com/en-us/azure/architecture/guide/technology-choices/load-balancing-overview)

**Keywords:** `load balancer, L4, L7, liveness, readiness, draining, sticky session`

**Follow-ups:**

- Why does gRPC balance badly behind an L4 balancer?
- How do you find the client IP address behind an L7 proxy safely?
- What happens if the retry policies of the balancer and the client multiply?

## net-basics-006 --- How do DNS records and TTL affect a failover or a migration?

**question_id:** `net-basics-006`\
**topic_id:** `net-basics`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do DNS records and TTL affect a failover or a migration?

**Answer**

Resolvers and clients cache a DNS answer for its **TTL**. After a change, some clients keep using the old address until their cached copy expires, so changing a record is never instant.

**Records to know:** `A`/`AAAA` (name to IPv4/IPv6), `CNAME` (alias to another name, not allowed at the zone apex next to other records), `MX` (mail), `TXT` (verification, SPF) and `CAA` (which authorities may issue certificates).

**Moving a service safely:**

1. Days before, lower the TTL from, say, 3600 to 60 seconds. Wait for at least the **old** TTL so that every cached copy with the long lifetime has expired.
2. Run old and new in parallel, with the same data behind them.
3. Switch the record and watch traffic arrive at the new address.
4. Keep the old endpoint running until its traffic reaches almost zero. Some resolvers and long-lived processes ignore the TTL.
5. Raise the TTL again.

**The .NET trap.** DNS is consulted only when a **new connection** is opened. A singleton `HttpClient` that keeps busy pooled connections open never notices the change. Limit the lifetime of pooled connections.

**Real-world example** — a client that follows DNS changes, and the commands to check them.

```csharp
var client = new HttpClient(new SocketsHttpHandler
{
    // A connection older than this is not reused, so DNS is resolved again
    PooledConnectionLifetime = TimeSpan.FromMinutes(2),
})
{ BaseAddress = new Uri("https://payments.example.com") };

Console.WriteLine(client.BaseAddress);
```

```bash
dig +noall +answer payments.example.com        # the second column is the remaining TTL
dig +short payments.example.com @1.1.1.1       # ask one specific resolver
dig +trace payments.example.com                # walk from the root servers to the authoritative ones
```

**DNS as failover** is therefore slow and uneven. For recovery in seconds, use an anycast front end or a load balancer whose address does not change (Azure Front Door, for example), and let it choose the healthy region.

**Official documentation**

- [HttpClient DNS behavior](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)
- [DNS zones and records](https://learn.microsoft.com/en-us/azure/dns/dns-zones-records)

**Keywords:** `DNS, TTL, CNAME, failover, PooledConnectionLifetime, migration, anycast`

**Follow-ups:**

- What is negative caching, and how can it delay a brand new record?
- Why not keep the TTL at 5 seconds permanently?
- What does ndots do to lookups inside a Kubernetes pod?

## net-basics-incident-01 --- A nightly sync starts failing with "Cannot assign requested address"

**question_id:** `net-basics-incident-01`\
**topic_id:** `net-basics`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A nightly sync starts failing with "Cannot assign requested address"

The job calls one partner API about 900 times per second. It works for half a minute, then every call fails until the job is stopped. Explain the cause, estimate the limit and repair it.

```csharp
foreach (var batch in items.Chunk(50))
    await Task.WhenAll(batch.Select(async item =>
    {
        using var client = new HttpClient { BaseAddress = partner };
        await client.PostAsJsonAsync("/items", item, ct);
    }));
```

**Answer**

**What happens.** Each `HttpClient` owns its own handler and connection pool. Disposing it closes the connection, and the closed socket stays in `TIME_WAIT` for 60 seconds on Linux. All calls go to the same address and port, so each one needs a different source port. With the default range of 32768 to 60999 there are 28,232 ports. At 900 new connections per second they are gone after about 31 seconds, which matches the "half a minute".

**Fix.** Share one handler so connections are reused, and cap the number of parallel connections.

**Real-world example** — corrected fragment

```csharp
// Registration
builder.Services.AddHttpClient<PartnerClient>(c => c.BaseAddress = partner)
    .ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
    {
        PooledConnectionLifetime = TimeSpan.FromMinutes(5),
        MaxConnectionsPerServer = 50,
    });

// Use: bounded parallelism, no client per item
await Parallel.ForEachAsync(items,
    new ParallelOptions { MaxDegreeOfParallelism = 50, CancellationToken = ct },
    async (item, token) => await partnerClient.SendAsync(item, token));
```

**Regression check** — Run the job against a local test server and count accepted connections, for example in Kestrel connection middleware. Send 5,000 items and assert that no more than 50 connections were accepted. On a real host, `ss -tan state time-wait | wc -l` must stay flat during the run.

**Watch for.** Raising `ip_local_port_range` or enabling `tcp_tw_reuse` only postpones the failure. Behind a cloud NAT gateway the limit can be much lower, because many hosts share its SNAT ports.

**Official documentation**

- [HttpClient guidelines](https://learn.microsoft.com/en-us/dotnet/fundamentals/networking/http/httpclient-guidelines)

**Keywords:** `port exhaustion, TIME_WAIT, HttpClient, SNAT, connection pooling`

**Follow-ups:**

- Why does the problem disappear a minute after the job stops?
- How would the numbers change if the partner had four IP addresses?

# TOPIC --- Linux for .NET Engineers
**topic_id:** `linux-ops`
**priority:** `Strong`

## linux-ops-001 --- A Linux server is slow. Which commands do you run in the first five minutes?

**question_id:** `linux-ops-001`\
**topic_id:** `linux-ops`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

A Linux server is slow. Which commands do you run in the first five minutes?

**Answer**

Go from the whole machine to one process, and decide which **resource** is short before looking at code: CPU, memory, disk or network.

| Question | Command | What to look for |
|---|---|---|
| How loaded is it, and since when? | `uptime` | Load average for 1, 5 and 15 minutes compared with the number of cores (`nproc`) |
| CPU, memory or I/O? | `vmstat 1 5` | `r` above the core count: CPU queue. `si`/`so` above 0: swapping. High `wa`: waiting for disk |
| Which process? | `top` (press `P` or `M`) | Sort by CPU or memory |
| Is memory really short? | `free -h` | Read **available**, not **free**. Linux uses spare memory as page cache |
| Is the disk full or slow? | `df -h`, `df -i`, `iostat -x 1 3` | Full disk, no inodes left, high `await` |
| Was something killed? | `journalctl -k --since "1 hour ago"` | `Out of memory: Killed process` |
| Which connections? | `ss -s`, `ss -tnp` | Thousands of `CLOSE-WAIT` or `TIME-WAIT` |

**Load is not CPU usage.** On Linux, load also counts processes in uninterruptible sleep (state `D`), usually waiting for disk or NFS. A load of 40 with an idle CPU therefore points to storage.

**Then inspect the .NET process.** The runtime tools tell you more than Linux can.

**Real-world example** — from "the server is slow" to the method responsible.

```bash
uptime; nproc                        # load 15.8 on 4 cores: work is queueing
top -b -n1 | head -15                # dotnet at 390 % CPU, PID 2174
top -H -p 2174 -b -n1 | head -20     # -H shows threads: are a few busy, or all of them?

dotnet-counters monitor -p 2174 --counters System.Runtime
#   many gen 2 collections -> memory pressure
#   growing thread-pool queue with low CPU -> blocked threads (sync over async)

dotnet-trace collect -p 2174 --duration 00:00:20    # a CPU sample to open in PerfView or Speedscope
dotnet-dump collect -p 2174                         # full state; the file contains user data, so handle it with care
```

**Common mistake.** Restarting first. It destroys the evidence. If you must restart to recover, spend 20 seconds on a dump or trace before that, or take one instance out of the load balancer and keep it.

**Official documentation**

- [.NET diagnostic tools](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/tools-overview)
- [Debug high CPU usage](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/debug-highcpu)

**Keywords:** `Linux, load average, vmstat, top, dotnet-counters, dotnet-trace, page cache`

**Follow-ups:**

- What does a high load with low CPU usage tell you?
- How do you run these tools against a container without a shell?
- Why is "free" memory close to zero usually fine?

## linux-ops-002 --- What happens to a .NET process when it receives SIGTERM, and why do containers sometimes ignore it?

**question_id:** `linux-ops-002`\
**topic_id:** `linux-ops`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What happens to a .NET process when it receives SIGTERM, and why do containers sometimes ignore it?

**Answer**

**SIGTERM** is a polite request to stop and can be handled. **SIGKILL** cannot be caught, so nothing is flushed or completed. `docker stop` sends SIGTERM and follows with SIGKILL after 10 seconds. Kubernetes does the same after `terminationGracePeriodSeconds` (30 by default).

The .NET generic host turns SIGTERM into a graceful shutdown: `ApplicationStopping` fires, Kestrel stops accepting new work and finishes active requests, `StopAsync` runs on hosted services, then `ApplicationStopped` fires. All of this must fit into `HostOptions.ShutdownTimeout`, which is 30 seconds by default.

**Why a container ignores SIGTERM.** The signal goes to **PID 1** only. If the Dockerfile uses the shell form, PID 1 is `/bin/sh`, which usually does not forward it. The application never hears about the shutdown and is killed 10 seconds later.

```dockerfile
# Shell form: PID 1 can be /bin/sh, so the app may never see SIGTERM
ENTRYPOINT dotnet Api.dll

# Exec form: dotnet is PID 1 and receives the signal
ENTRYPOINT ["dotnet", "Api.dll"]
```

```bash
# If a start script is needed, replace the shell with the app in its last line
exec dotnet Api.dll "$@"
```

**Real-world example** — a console worker that finishes its current item when it is told to stop. Here the program sends the signal to itself.

```csharp
using System.Diagnostics;
using System.Runtime.InteropServices;

using var stop = new CancellationTokenSource();
using var registration = PosixSignalRegistration.Create(PosixSignal.SIGTERM, context =>
{
    context.Cancel = true;            // do not terminate immediately
    Console.WriteLine("SIGTERM received");
    stop.Cancel();
});

for (var item = 1; !stop.IsCancellationRequested; item++)
{
    if (item == 2) Process.Start("kill", ["-TERM", Environment.ProcessId.ToString()]).WaitForExit();
    await Task.Delay(300);            // no token here: the current item is allowed to finish
    Console.WriteLine($"item {item} saved");
}
Console.WriteLine("clean exit");
// Output:
// item 1 saved
// SIGTERM received
// item 2 saved
// clean exit
```

With the generic host you do not need `PosixSignalRegistration`. Pass the `stoppingToken` to waits such as queue reads, but let a unit of work that has already started complete or roll back.

**Exit codes worth knowing:** 143 = 128 + 15, ended by SIGTERM. 137 = 128 + 9, killed. In Kubernetes 137 usually means out of memory or a grace period that was too short.

**Official documentation**

- [Generic host shutdown](https://learn.microsoft.com/en-us/dotnet/core/extensions/generic-host)
- [Dockerfile ENTRYPOINT](https://docs.docker.com/reference/dockerfile/#entrypoint)

**Keywords:** `SIGTERM, SIGKILL, PID 1, graceful shutdown, exec form, exit code 137`

**Follow-ups:**

- Why must the Kubernetes grace period be longer than ShutdownTimeout?
- What does an init process such as tini solve?
- How do you make a job safe if it receives SIGKILL anyway?

## linux-ops-003 --- How do Linux file permissions work, and how do you run a .NET container as a non-root user?

**question_id:** `linux-ops-003`\
**topic_id:** `linux-ops`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

How do Linux file permissions work, and how do you run a .NET container as a non-root user?

**Answer**

Every file has an owner, a group and three permission sets: **owner, group, others**. Each set can hold read (4), write (2) and execute (1), so `640` means the owner can read and write, the group can read, and others can do nothing.

On a **directory** the letters mean something else: `r` lists names, `w` creates and deletes entries, and `x` allows entering it. Two consequences surprise people:

- Deleting a file needs write permission on the *directory*, not on the file.
- A readable file is unreachable if one parent directory lacks `x`.

**Real-world example** — see it, then use it in an image.

```bash
$ install -m 640 /dev/null app.secret && stat -c '%a %A' app.secret
640 -rw-r-----
$ chmod u=rw,go= app.secret && stat -c '%a %A' app.secret
600 -rw-------
$ umask 027; touch new.log; mkdir logs; stat -c '%a %n' new.log logs
640 new.log
750 logs
```

The umask removes bits from the defaults 666 (files) and 777 (directories).

**In a container.** Root in a container is limited, but a container escape or a writable host mount becomes much worse with it. Since .NET 8 the official images contain a non-root user, `app` (UID 1654), and listen on port 8080 because ports below 1024 traditionally need extra privileges.

```dockerfile
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .          # owned by root, so the app cannot modify its own binaries
USER $APP_UID                     # a numeric UID lets Kubernetes verify runAsNonRoot
ENTRYPOINT ["dotnet", "Api.dll"]
```

**The usual failure** is a mounted volume owned by root: `Access to the path '/data/app.db' is denied`. Fix the ownership (`chown 1654:1654` on the host, or `fsGroup` in Kubernetes). `chmod 777` makes the error disappear and gives every process write access.

**Official documentation**

- [Run .NET containers as non-root](https://learn.microsoft.com/en-us/dotnet/core/docker/container-images)
- [Kubernetes security context](https://kubernetes.io/docs/tasks/configure-pod-container/security-context/)

**Keywords:** `chmod, umask, UID, non-root, APP_UID, volume permissions, fsGroup`

**Follow-ups:**

- Why use a numeric UID in the USER instruction?
- What does the setgid bit on a shared directory do?
- How would you make the root file system read-only and still write temporary files?

## linux-ops-004 --- "Too many open files" appears in the logs. What does it mean, and how do you find the leak?

**question_id:** `linux-ops-004`\
**topic_id:** `linux-ops`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

"Too many open files" appears in the logs. What does it mean, and how do you find the leak?

**Answer**

Linux gives each process a limited number of **file descriptors**. Files, sockets, pipes, timers and inotify watches all use one, so on a web server this message is more often about sockets than files.

**Decide whether it is a leak or a low limit.** Plot the count over time. If it follows traffic up *and down*, the limit is too low. If it only climbs, something is not being disposed.

**Real-world example** — a process that leaks descriptors and one that does not.

```csharp
int Open() => Directory.GetFiles("/proc/self/fd").Length;

var path = Path.GetTempFileName();
File.OpenRead(path).Dispose();
Console.WriteLine("warm-up");                 // the runtime opens a few files lazily; exclude them
Open();
var before = Open();

var leaked = new List<FileStream>();
for (var i = 0; i < 100; i++) leaked.Add(File.OpenRead(path));     // never disposed
Console.WriteLine($"without dispose: +{Open() - before}");

leaked.ForEach(s => s.Dispose());
for (var i = 0; i < 100; i++) { using var s = File.OpenRead(path); }
Console.WriteLine($"with using: +{Open() - before}");
File.Delete(path);
// Output:
// warm-up
// without dispose: +100
// with using: +0
```

**On the server:**

```bash
grep 'open files' /proc/2174/limits                      # soft and hard limit
ls /proc/2174/fd | wc -l                                 # used now
ls -l /proc/2174/fd | awk '{print $NF}' | sed 's/:.*//' | sort | uniq -c | sort -rn
#   9120 socket      -> connections: look at ss -tnp
#     84 /app/...    -> files
ss -tnp state close-wait | grep 'pid=2174' | wc -l
```

Many sockets in **CLOSE-WAIT** mean that the peer has closed and *your* code has not. Typical causes in .NET:

- `HttpResponseMessage` not disposed after `ResponseHeadersRead`
- a new `HttpClient` or `SocketsHttpHandler` per request
- `FileSystemWatcher` instances that are never disposed
- configuration built with `reloadOnChange: true` inside a loop or per test

**Raise the limit** only after ruling out a leak: `LimitNOFILE=65536` in the systemd unit, or `--ulimit nofile=65536` for Docker.

**Official documentation**

- [Implement a Dispose method](https://learn.microsoft.com/en-us/dotnet/standard/garbage-collection/implementing-dispose)
- [Docker run ulimits](https://docs.docker.com/reference/cli/docker/container/run/#ulimit)

**Keywords:** `file descriptor, ulimit, CLOSE-WAIT, IDisposable, socket leak, systemd`

**Follow-ups:**

- What is the difference between CLOSE-WAIT and TIME-WAIT?
- Why does the garbage collector hide some of these leaks?
- How would you alert on this before it fails?

## linux-ops-incident-01 --- The disk stays full after the log file was deleted

**question_id:** `linux-ops-incident-01`\
**topic_id:** `linux-ops`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

The disk stays full after the log file was deleted

An API logs to `/var/log/api.log`. The disk reached 100 %, an operator deleted the 40 GB file, and the space did not come back. Explain why, free the space without losing service and prevent a repeat.

```bash
$ rm /var/log/api.log
$ df -h /var/log | tail -1
/dev/sda1   50G   50G     0 100% /
$ du -sh /var/log
1.2G    /var/log
```

**Answer**

**What happens.** `rm` removes the *name*. The data is freed only when the last name **and** the last open descriptor are gone. The API still holds the file open and keeps writing to it. `du` walks names, so it no longer sees the file. `df` asks the file system, so it does. A difference between the two is the signature of a deleted file that is still open.

**Fix now.** Find the descriptor and truncate the file through `/proc`, which needs no restart. Then deal with the cause.

**Real-world example** — corrected fragment

```bash
$ lsof +L1 | grep api                    # open files with a link count of 0
dotnet  2174 app  87w  REG  8,1  42949672960  0  /var/log/api.log (deleted)
$ : > /proc/2174/fd/87                   # truncate through the open descriptor
$ df -h /var/log | tail -1
/dev/sda1   50G   10G   40G  20% /

# Prevent it: rotate by size and keep a bounded history (/etc/logrotate.d/api)
/var/log/api.log {
    size 200M
    rotate 5
    compress
    copytruncate      # truncates in place, for programs that keep the file open
}
```

In a container, write logs to stdout and let the platform rotate them (`max-size` and `max-file` for Docker's `json-file` driver).

**Regression check** — On a test machine set `size 1M`, write 20 MB of logs and run `logrotate -f`. Assert that at most six files exist and that `df` and `du` agree. Also add an alert at 80 % disk usage, so somebody acts before writes fail.

**Watch for.** After truncation, a process that opened the file *without* append mode continues at its old offset and creates a sparse file. `copytruncate` can also lose the few lines written between the copy and the truncation.

**Official documentation**

- [Docker logging drivers](https://docs.docker.com/engine/logging/configure/)
- [ASP.NET Core logging](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/logging/)

**Keywords:** `disk full, deleted open file, lsof, logrotate, df versus du`

**Follow-ups:**

- What if df -h shows free space but writes still fail with "No space left on device"?
- Why is logging to stdout preferred in containers?
