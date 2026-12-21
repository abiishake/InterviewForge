# TOPIC --- HTTP conditional requests
**topic_id:** `lab-conditional`
**priority:** `Strong`

## lab-conditional-001 --- Why does a weak entity tag fail an optimistic update even when its text matches?

**question_id:** `lab-conditional-001`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why does a weak entity tag fail an optimistic update even when its text matches? Use the evidence below to support your answer.

```text
PUT /posts/5
If-Match: W/"abc"
current ETag: W/"abc"
```

**Answer**

If-Match uses strong comparison. A weak tag cannot satisfy that comparison, so obtain a strong validator or use a separate version contract before retrying the update.

**Real-world example**

```text
Check     Send the weak validator unchanged
Expected  412 and original representation preserved
```

**Why this test works.** Two representations can be semantically equivalent yet differ byte for byte. A weak tag cannot establish the exact revision being overwritten.

**Official documentation**

- [RFC 9110 section 13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 13.1.1`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 13.1.1 after deployment?

## lab-conditional-002 --- How can a client create a named resource only if it does not already exist?

**question_id:** `lab-conditional-002`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a client create a named resource only if it does not already exist? Use the evidence below to support your answer.

```text
PUT /profiles/42
two creators race
overwriting is forbidden
```

**Answer**

Send If-None-Match with an asterisk and enforce the condition atomically. A preexisting current representation makes this unsafe method fail with a precondition response.

**Real-world example**

```text
Check     Issue simultaneous creates
Expected  one creation succeeds and the later condition fails
```

**Why this test works.** Both clients can observe absence before either writes. The server must evaluate the condition atomically with creation.

**Official documentation**

- [RFC 9110 section 13.1.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.2)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 13.1.2`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 13.1.2 after deployment?

## lab-conditional-003 --- Which validator wins if a timestamp and a cache tag disagree?

**question_id:** `lab-conditional-003`\
**topic_id:** `lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Which validator wins if a timestamp and a cache tag disagree? Use the evidence below to support your answer.

```text
GET /catalog
If-None-Match matches
If-Modified-Since suggests newer content
```

**Answer**

Evaluate If-None-Match and ignore If-Modified-Since when both appear. For this matching GET the response can be 304 without resending the selected body.

**Real-world example**

```text
Check     Supply both validators
Expected  matching tag produces a bodyless 304
```

**Why this test works.** Change only the timestamp while retaining the matching tag to isolate which validator determines the result.

Replay the request against both an unchanged representation and a newer revision. Record the response status, validators, body length and whether the server actually changed any resource state.

**Official documentation**

- [RFC 9110 section 13.2.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.2.2)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 13.2.2`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 13.2.2 after deployment?

## lab-conditional-004 --- Can a matching modification date protect an edit when the stronger tag is stale?

**question_id:** `lab-conditional-004`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Can a matching modification date protect an edit when the stronger tag is stale? Use the evidence below to support your answer.

```text
PUT /settings
If-Match stale
If-Unmodified-Since satisfied
```

**Answer**

A supplied If-Match takes precedence over If-Unmodified-Since. The date cannot rescue the failed version condition and an unrelated stale update should receive 412.

**Real-world example**

```text
Check     Use the stale tag with a valid timestamp
Expected  no modification and 412
```

**Why this test works.** A recent date cannot rescue a mismatched strong tag. Check that the stored bytes remain unchanged.

**Official documentation**

- [RFC 9110 section 13.1.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.4)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 13.1.4`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 13.1.4 after deployment?

## lab-conditional-005 --- What should an origin return when a required precondition was omitted entirely?

**question_id:** `lab-conditional-005`\
**topic_id:** `lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

What should an origin return when a required precondition was omitted entirely? Use the evidence below to support your answer.

```text
PATCH /profile
policy requires a version
no conditional header
```

**Answer**

Use 428 Precondition Required and describe how to resubmit conditionally. Reserve 412 for a condition actually supplied and evaluated as false.

**Real-world example**

```text
Check     Omit the mandatory validator
Expected  428 with resubmission instructions
```

**Why this test works.** A missing condition gives the server nothing to evaluate. A stale condition supplies a comparison that fails.

Replay the request against both an unchanged representation and a newer revision. Record the response status, validators, body length and whether the server actually changed any resource state.

**Official documentation**

- [RFC 6585 section 3](https://www.rfc-editor.org/rfc/rfc6585.html#section-3)

**Keywords:** `HTTP, HTTP conditional requests, RFC 6585 section 3`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 6585 section 3 after deployment?

## lab-conditional-006 --- Can a 304 refresh a cached representation without transferring its content?

**question_id:** `lab-conditional-006`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Can a 304 refresh a cached representation without transferring its content? Use the evidence below to support your answer.

```text
GET /banner
cached ETag matches
cache policy has changed
```

**Answer**

Return 304 with the applicable current metadata and no content. The recipient updates the stored response fields while retaining the previously stored representation bytes.

**Real-world example**

```text
Check     Reuse the stored body after validation
Expected  response metadata reflects the refreshed policy
```

**Why this test works.** A 304 response saves bandwidth because the client already holds the representation. A missing local copy requires a full fetch.

**Official documentation**

- [RFC 9110 section 15.4.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.5)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 15.4.5`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 15.4.5 after deployment?

## lab-conditional-007 --- What happens when a resumable download's validator no longer matches?

**question_id:** `lab-conditional-007`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What happens when a resumable download's validator no longer matches? Use the evidence below to support your answer.

```text
GET /build.zip
Range: bytes=1000-
If-Range: "old"
current ETag: "new"
```

**Answer**

An unsuccessful If-Range check ignores the range and sends the current full representation under normal GET processing. Replace the partial file instead of appending incompatible bytes.

**Real-world example**

```text
Check     Resume against the changed tag
Expected  complete current bytes replace the earlier partial copy
```

**Why this test works.** Appending the tail of revision B to the prefix of A corrupts the file. Replace the partial file on a full response.

**Official documentation**

- [RFC 9110 section 13.1.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.5)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 13.1.5`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 13.1.5 after deployment?

## lab-conditional-008 --- How many bytes does an inclusive partial response contain?

**question_id:** `lab-conditional-008`\
**topic_id:** `lab-conditional`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

How many bytes does an inclusive partial response contain? Use the evidence below to support your answer.

```text
Range: bytes=100-199
object length: 500
server honors the request
```

**Answer**

Both offsets are inclusive, so a single-part 206 carries 100 bytes with Content-Range bytes 100-199/500. A length of 99 would omit the last requested byte.

**Real-world example**

```text
Check     Read offsets 100 through 199
Expected  Content-Length 100 with the full size 500 in Content-Range
```

**Why this test works.** Both endpoints count, so 199 minus 100 plus one yields exactly 100 bytes.

Replay the request against both an unchanged representation and a newer revision. Record the response status, validators, body length and whether the server actually changed any resource state.

**Official documentation**

- [RFC 9110 section 14.1.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-14.1.2)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 14.1.2`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 14.1.2 after deployment?

## lab-conditional-009 --- How does a suffix byte range behave on a short document?

**question_id:** `lab-conditional-009`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How does a suffix byte range behave on a short document? Use the evidence below to support your answer.

```text
Range: bytes=-100
selected representation length: 40
```

**Answer**

The suffix requests up to the last hundred bytes. A server honoring the range can supply the entire forty-byte representation as a partial response covering positions zero through thirty-nine.

**Real-world example**

```text
Check     Request the final 100 of 40 bytes
Expected  returned range spans 0 through 39
```

**Why this test works.** A suffix longer than the resource covers all 40 available bytes. There is no padding.

**Official documentation**

- [RFC 9110 section 14.1.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-14.1.2)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 14.1.2`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 14.1.2 after deployment?

## lab-conditional-010 --- How should a server explain that a resume offset is beyond the file?

**question_id:** `lab-conditional-010`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How should a server explain that a resume offset is beyond the file? Use the evidence below to support your answer.

```text
Range: bytes=800-
current size: 500
range processing enabled
```

**Answer**

Return 416 for an unsatisfiable byte range and normally include Content-Range bytes */500. The client can reassess its local length and restart instead of retrying the same offset.

**Real-world example**

```text
Check     Request offset 800 on 500 bytes
Expected  416 with the current size
```

**Why this test works.** The last available byte is 499. Starting at 800 leaves no overlap with the representation.

**Official documentation**

- [RFC 9110 section 15.5.17](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.17)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 15.5.17`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 15.5.17 after deployment?

## lab-conditional-011 --- How are two noncontiguous file regions returned in one response?

**question_id:** `lab-conditional-011`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How are two noncontiguous file regions returned in one response? Use the evidence below to support your answer.

```text
Range: bytes=0-9,300-309
server returns two separate regions
```

**Answer**

Use multipart/byteranges and give each part its own Content-Range. A single top-level Content-Range would fail to describe the two independent byte intervals.

**Real-world example**

```text
Check     Honor both intervals
Expected  two body parts each carry their own range metadata
```

**Why this test works.** Each part needs its own range metadata so a client can place the bytes at the right offsets.

Replay the request against both an unchanged representation and a newer revision. Record the response status, validators, body length and whether the server actually changed any resource state.

**Official documentation**

- [RFC 9110 section 14.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-14.6)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 14.6`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 14.6 after deployment?

## lab-conditional-012 --- Why do partial downloads break when the content coding changes?

**question_id:** `lab-conditional-012`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why do partial downloads break when the content coding changes? Use the evidence below to support your answer.

```text
first segment identity
later segment gzip
same application data
```

**Answer**

Ranges apply to the bytes of the selected representation including content coding. Use a consistent variant and its validator for the transfer rather than combining differently encoded offsets.

**Real-world example**

```text
Check     Switch representation encoding
Expected  restart or validate the selected byte sequence before appending
```

**Why this test works.** Compressed and uncompressed bytes have different offsets. Keep the representation stable across a resumed download.

**Official documentation**

- [RFC 9110 section 14.1.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-14.1.2)

**Keywords:** `HTTP, HTTP conditional requests, RFC 9110 section 14.1.2`

**Follow-ups:**

- What would change if the request were sent through a shared cache?
- How would you detect a regression involving RFC 9110 section 14.1.2 after deployment?


## lab-conditional-incident-01 --- A browser re-downloads an unchanged report

**question_id:** `lab-conditional-incident-01`\
**topic_id:** `lab-conditional`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A browser re-downloads an unchanged report. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
return Results.File(bytes,"application/pdf");
```

**Answer**

**What happens.** The report is returned without an `ETag` or `Last-Modified`. The browser has no validator to send back (`If-None-Match`), so every visit downloads the whole PDF again even though it hasn't changed. That is wasted bandwidth and slower page loads, especially on mobile.

**Fix.** Compute a stable, strong ETag from the representation (for example a hash of the bytes, or the report's version number) and pass it: `Results.File(bytes, "application/pdf", entityTag: new EntityTagHeaderValue("\"v42\""))`. ASP.NET Core then answers a matching `If-None-Match` with `304 Not Modified` and no body. Add `Cache-Control: private, no-cache` so the browser revalidates every time for user-specific reports.

**Watch for.** The ETag must change whenever the content changes and stay the same otherwise, and it must be quoted. For per-user content, don't let the same ETag reveal information across users, and never mark it `public`. The regression test: request once and read the ETag, then request with `If-None-Match` and assert 304 with an empty body.

**Real-world example** — corrected fragment

```csharp
return Results.File(bytes,"application/pdf",entityTag:etag);
```

**Regression check** — Send matching If-None-Match and expect 304 with no body. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [RFC 9110 section 8.8.3 — ETag](https://www.rfc-editor.org/rfc/rfc9110#section-8.8.3)
- [Results.File (ASP.NET Core)](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.http.results.file)

**Keywords:** `HTTP conditional requests, scenario, unchanged, report`

**Follow-ups:**

- What changes if compression changes the representation?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- HTTP response semantics
**topic_id:** `lab-wire`
**priority:** `Strong`

## lab-wire-001 --- How can a form submission redirect to a safe receipt view?

**question_id:** `lab-wire-001`\
**topic_id:** `lab-wire`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

How can a form submission redirect to a safe receipt view? Use the evidence below to support your answer.

```text
POST /orders creates an order
receipt lives at /orders/7
refresh should fetch the receipt
```

**Answer**

Use 303 See Other with the receipt URI as Location so retrieval follows the mutation through a separate GET rather than replaying the submitted order body.

**Real-world example**

```text
Check     Follow the receipt redirect
Expected  the next request retrieves /orders/7 without resubmission
```

**Why this test works.** A receipt lookup should read the result without repeating the purchase.

Write a contract test that captures the raw response before client conveniences such as automatic redirects or body parsing. Assert the status and the specific header or body behavior separately.

**Official documentation**

- [RFC 9110 section 15.4.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.4)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.4.4`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.4.4 after deployment?

## lab-wire-002 --- Which temporary redirect keeps an upload method and its body intact?

**question_id:** `lab-wire-002`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Which temporary redirect keeps an upload method and its body intact? Use the evidence below to support your answer.

```text
PUT /upload
temporary destination /pool/2
method must be preserved
```

**Answer**

A 307 redirect requires a client following it to preserve the request method. Ensure the upload stream can be replayed and that the destination is appropriate for the payload.

**Real-world example**

```text
Check     Replay a temporary redirect
Expected  destination receives the same method and upload bytes
```

**Why this test works.** Check the method and body at the destination. Losing either would change the operation on the second hop.

**Official documentation**

- [RFC 9110 section 15.4.8](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.8)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.4.8`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.4.8 after deployment?

## lab-wire-003 --- How can an API publish a permanent move without authorizing a POST to become a GET?

**question_id:** `lab-wire-003`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can an API publish a permanent move without authorizing a POST to become a GET? Use the evidence below to support your answer.

```text
old endpoint retired
new endpoint accepts identical request content
```

**Answer**

A 308 communicates permanent relocation while preserving the method during automatic redirection. Plan rollback carefully because clients can remember the new target.

**Real-world example**

```text
Check     Repeat a permanent redirect
Expected  the new endpoint still receives POST
```

**Why this test works.** A permanent mapping affects future requests too. The destination must still accept the original method.

**Official documentation**

- [RFC 9110 section 15.4.9](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.9)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.4.9`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.4.9 after deployment?

## lab-wire-004 --- Why is GET unsuitable for a command requiring a mandatory request body?

**question_id:** `lab-wire-004`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is GET unsuitable for a command requiring a mandatory request body? Use the evidence below to support your answer.

```text
GET /search
large JSON body
intermediary does not forward content
```

**Answer**

GET content has no generally defined semantics and clients or intermediaries may reject it. Use query parameters for a bounded lookup or define a POST-based search contract for structured input.

**Real-world example**

```text
Check     Remove transport dependence on a GET body
Expected  filters reach the application through the documented contract
```

**Why this test works.** A connection can disappear between requests. The next request must carry enough information to identify its own context.

**Official documentation**

- [RFC 9110 section 9.3.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.1)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 9.3.1`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 9.3.1 after deployment?

## lab-wire-005 --- Why can a HEAD response contain a positive Content-Length and no body?

**question_id:** `lab-wire-005`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why can a HEAD response contain a positive Content-Length and no body? Use the evidence below to support your answer.

```text
HEAD /image
Content-Length: 18000
bytes after headers: 0
```

**Answer**

HEAD omits response content. When present the length describes what the corresponding GET would have sent, allowing metadata inspection without downloading the representation.

**Real-world example**

```text
Check     Compare HEAD and GET
Expected  declared length agrees with GET and HEAD returns no bytes
```

**Why this test works.** A HEAD response may advertise the length a GET would send even though HEAD sends zero body bytes.

**Official documentation**

- [RFC 9110 section 9.3.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.3.2)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 9.3.2`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 9.3.2 after deployment?

## lab-wire-006 --- Why did a client parsing JSON throw after a successful deletion?

**question_id:** `lab-wire-006`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a client parsing JSON throw after a successful deletion? Use the evidence below to support your answer.

```text
DELETE /items/3
204 No Content
response parser expects an object
```

**Answer**

A 204 has no response content. Branch on status before invoking a JSON parser and return a documented representation with another success status when callers require a body.

**Real-world example**

```text
Check     Delete an item
Expected  204 completes without a JSON parsing attempt
```

**Why this test works.** A client expecting JSON must branch before parsing a successful response with no content.

Write a contract test that captures the raw response before client conveniences such as automatic redirects or body parsing. Assert the status and the specific header or body behavior separately.

**Official documentation**

- [RFC 9110 section 15.3.5](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.5)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.3.5`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.3.5 after deployment?

## lab-wire-007 --- Which success status explicitly asks a user agent to reset an input view?

**question_id:** `lab-wire-007`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Which success status explicitly asks a user agent to reset an input view? Use the evidence below to support your answer.

```text
POST /entries accepted
next entry should start from a clean form
no response content
```

**Answer**

205 Reset Content communicates that the initiating document view should reset. Do not send content and implement explicit form handling in clients that do not act on this automatically.

**Real-world example**

```text
Check     Submit the entry
Expected  the view resets without parsing response content
```

**Why this test works.** Resetting the input view lets the user create another entry without retaining the previous values.

**Official documentation**

- [RFC 9110 section 15.3.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.6)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.3.6`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.3.6 after deployment?

## lab-wire-008 --- How can a client locate the primary resource when a request creates several records?

**question_id:** `lab-wire-008`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a client locate the primary resource when a request creates several records? Use the evidence below to support your answer.

```text
POST /imports
one batch and ten child rows created
201 response
```

**Answer**

Set Location to the primary newly created resource, typically the batch. Include links to individual children in the representation when that navigation is useful.

**Real-world example**

```text
Check     Create the import
Expected  Location resolves to the batch containing the ten child records
```

**Why this test works.** One Location header can identify the batch. The batch representation can then link to all created items.

**Official documentation**

- [RFC 9110 section 15.3.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.2)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.3.2`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.3.2 after deployment?

## lab-wire-009 --- How does a nonauthoritative proxy communicate that it transformed an origin response?

**question_id:** `lab-wire-009`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How does a nonauthoritative proxy communicate that it transformed an origin response? Use the evidence below to support your answer.

```text
origin 200
proxy changes representation
client needs transformation signal
```

**Answer**

A transforming proxy can use 203 Non-Authoritative Information for a modified successful response. Consumers should account for the transformation path when revalidating the representation.

**Real-world example**

```text
Check     Inspect the gateway response
Expected  transformed content is identified separately from the origin 200
```

**Why this test works.** A transformed response can differ from the origin even when the gateway successfully retrieved it.

**Official documentation**

- [RFC 9110 section 15.3.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.4)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.3.4`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.3.4 after deployment?

## lab-wire-010 --- Why should a response to an unsupported method list alternative verbs?

**question_id:** `lab-wire-010`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why should a response to an unsupported method list alternative verbs? Use the evidence below to support your answer.

```text
POST /reports/7
resource supports GET and HEAD only
```

**Answer**

A 405 indicates the method is recognized but unavailable for this target. The origin must include Allow with the current supported methods so the caller can select an appropriate operation.

**Real-world example**

```text
Check     Send POST to the read-only endpoint
Expected  405 with Allow listing GET and HEAD
```

**Why this test works.** The resource exists and can be read. The allowed methods tell the client which operations it supports.

**Official documentation**

- [RFC 9110 section 15.5.6](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.6)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.5.6`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.5.6 after deployment?

## lab-wire-011 --- How does an origin distinguish an unknown HTTP method from a known disallowed one?

**question_id:** `lab-wire-011`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How does an origin distinguish an unknown HTTP method from a known disallowed one? Use the evidence below to support your answer.

```text
method token not implemented anywhere on server
resource exists
```

**Answer**

501 Not Implemented describes missing server functionality, including an unrecognized method the server cannot support for any resource. A resource-specific restriction instead calls for 405.

**Real-world example**

```text
Check     Submit an unimplemented method in the test server
Expected  501 instead of a resource-specific method list
```

**Why this test works.** Changing the target path cannot add a method the server does not implement.

**Official documentation**

- [RFC 9110 section 15.6.2](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.2)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.6.2`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.6.2 after deployment?

## lab-wire-012 --- What should a service return when a supported request format contains impossible business instructions?

**question_id:** `lab-wire-012`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What should a service return when a supported request format contains impossible business instructions? Use the evidence below to support your answer.

```text
Content-Type: application/json
syntax valid
end precedes start
```

**Answer**

422 Unprocessable Content fits syntactically valid content whose instructions cannot be processed. Return field-level details so a caller can correct the dates before submitting again.

**Real-world example**

```text
Check     Submit reversed dates
Expected  422 with actionable field errors and no accepted change
```

**Why this test works.** Both dates can parse individually while their ordering violates the business rule.

**Official documentation**

- [RFC 9110 section 15.5.21](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.21)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.5.21`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.5.21 after deployment?

## lab-wire-013 --- Which response describes a rejected upload whose representation format the server cannot consume?

**question_id:** `lab-wire-013`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Which response describes a rejected upload whose representation format the server cannot consume? Use the evidence below to support your answer.

```text
POST /documents
Content-Type: image/tiff
only image/png supported
```

**Answer**

415 Unsupported Media Type describes the incoming representation. Advertise supported request media types where appropriate and distinguish this from the client's response preferences.

**Real-world example**

```text
Check     Submit TIFF to the PNG endpoint
Expected  415 with a supported format hint
```

**Why this test works.** Changing Accept cannot fix an unsupported upload format. The request body itself needs a supported representation.

**Official documentation**

- [RFC 9110 section 15.5.16](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.16)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.5.16`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.5.16 after deployment?

## lab-wire-014 --- What should strict output negotiation do when no acceptable format exists?

**question_id:** `lab-wire-014`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What should strict output negotiation do when no acceptable format exists? Use the evidence below to support your answer.

```text
Accept: application/xml
endpoint produces JSON only
preferences must be honored
```

**Answer**

406 Not Acceptable signals that no available representation meets the request preferences under the selected strict policy. Describe available alternatives when possible.

**Real-world example**

```text
Check     Request only XML from a strictly JSON endpoint
Expected  406 with available representation details
```

**Why this test works.** A valid request can still ask for an output format the server cannot provide.

**Official documentation**

- [RFC 9110 section 15.5.7](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.7)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.5.7`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.5.7 after deployment?

## lab-wire-015 --- Why is a request timeout at an origin different from a gateway timeout?

**question_id:** `lab-wire-015`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a request timeout at an origin different from a gateway timeout? Use the evidence below to support your answer.

```text
front server receives incomplete request headers
no upstream call began
```

**Answer**

408 describes an incomplete request within the time the server was prepared to wait. A 504 describes an intermediary timing out while waiting for a required upstream response.

**Real-world example**

```text
Check     Expire an incomplete client request
Expected  408 before upstream processing
```

**Why this test works.** The missing bytes belong to the incoming client request. No upstream call needs to have started.

**Official documentation**

- [RFC 9110 section 15.5.9](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.9)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.5.9`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.5.9 after deployment?

## lab-wire-016 --- How should a gateway classify an invalid upstream response received before its deadline?

**question_id:** `lab-wire-016`\
**topic_id:** `lab-wire`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

How should a gateway classify an invalid upstream response received before its deadline? Use the evidence below to support your answer.

```text
origin response malformed
gateway receives it in 30 ms
deadline 2 seconds
```

**Answer**

502 Bad Gateway describes an invalid upstream response encountered by a gateway. Timing alone is insufficient to diagnose this as a gateway timeout.

**Real-world example**

```text
Check     Return malformed upstream data
Expected  502 even when the response arrives quickly
```

**Why this test works.** The dependency answered, but the intermediary could not use its response. A timeout would supply different evidence.

**Official documentation**

- [RFC 9110 section 15.6.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.3)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.6.3`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.6.3 after deployment?

## lab-wire-017 --- When is a permanently withdrawn document better represented by Gone?

**question_id:** `lab-wire-017`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

When is a permanently withdrawn document better represented by Gone? Use the evidence below to support your answer.

```text
resource deliberately retired
no replacement planned
origin knows removal is permanent
```

**Answer**

410 communicates likely permanent unavailability and can help clients remove obsolete links. Use 404 when permanence is unknown and account for cached negative responses during restoration.

**Real-world example**

```text
Check     Request a permanently retired URI
Expected  410 according to the documented removal policy
```

**Why this test works.** A permanent removal lets clients retire saved references instead of retrying them indefinitely.

**Official documentation**

- [RFC 9110 section 15.5.11](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.11)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.5.11`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.5.11 after deployment?

## lab-wire-018 --- How should a server guide a temporary maintenance retry?

**question_id:** `lab-wire-018`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How should a server guide a temporary maintenance retry? Use the evidence below to support your answer.

```text
planned downtime 120 seconds
service cannot handle requests now
```

**Answer**

A 503 can carry Retry-After with a delay in seconds or an HTTP date. Clients should respect the hint within their operation deadline and avoid synchronized retry bursts.

**Real-world example**

```text
Check     Check maintenance response
Expected  503 with Retry-After set to 120 seconds
```

**Why this test works.** A retry delay helps clients spread recovery traffic instead of immediately repeating every failed call.

**Official documentation**

- [RFC 9110 section 15.6.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.4)

**Keywords:** `HTTP, HTTP response semantics, RFC 9110 section 15.6.4`

**Follow-ups:**

- Which client default could hide this behavior in an integration test?
- How would you detect a regression involving RFC 9110 section 15.6.4 after deployment?


## lab-wire-incident-01 --- A delete client tries to parse an empty response

**question_id:** `lab-wire-incident-01`\
**topic_id:** `lab-wire`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A delete client tries to parse an empty response. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
await response.json()
```

**Answer**

**What happens.** A successful DELETE returns `204 No Content`, which by definition has no body. The client calls `response.json()` on every successful response, and parsing an empty body throws `SyntaxError: Unexpected end of JSON input`, so a delete that worked is reported to the user as a failure.

**Fix.** Branch on status before decoding: `if (response.status === 204) return;` More generally, decode JSON only when there is a body and the `Content-Type` is JSON. Keep checking `response.ok` first, since `fetch` doesn't reject on HTTP errors.

**Watch for.** `205 Reset Content` and `304 Not Modified` also have no body, and a `200` may have an empty body from some APIs, so a small response helper that handles all of these avoids repeating the logic. Agree in the API contract whether DELETE returns 204 or 200 with the deleted resource. The regression test: mock a 204 response and assert the client resolves without error, and mock a 404 and assert it rejects.

**Real-world example** — corrected fragment

```csharp
if(response.status===204) return;
```

**Regression check** — Return 204 and assert the JSON parser was never called. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [RFC 9110 section 15.3.5 — 204 No Content](https://www.rfc-editor.org/rfc/rfc9110#section-15.3.5)
- [Response.json() (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Response/json)

**Keywords:** `HTTP response semantics, scenario, empty, response`

**Follow-ups:**

- What changes if the API returns 200 with an empty body?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- HTTP caching cases
**topic_id:** `lab-webcache`
**priority:** `Strong`

## lab-webcache-001 --- Can a cache store a representation marked no-cache?

**question_id:** `lab-webcache-001`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Can a cache store a representation marked no-cache? Use the evidence below to support your answer.

```text
Cache-Control: no-cache
ETag: "a"
second request arrives
```

**Answer**

Storage is permitted, but a cache must successfully validate before reusing the response under an unqualified no-cache directive. No-store controls storage itself.

**Real-world example**

```text
Check     Repeat a request for a no-cache response
Expected  origin validation precedes reuse
```

**Why this test works.** Keep the response locally and watch the next request. A successful validation can reuse the stored bytes.

**Official documentation**

- [RFC 9111 section 5.2.2.4](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.4)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 5.2.2.4`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 5.2.2.4 after deployment?

## lab-webcache-002 --- Why is a browser allowed to reuse data that a shared proxy must not store?

**question_id:** `lab-webcache-002`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why is a browser allowed to reuse data that a shared proxy must not store? Use the evidence below to support your answer.

```text
Cache-Control: private, max-age=60
different behavior at browser and shared proxy
```

**Answer**

An unqualified private response directive restricts storage to private caches. The freshness lifetime still matters for the user's own cache and does not authorize shared storage.

**Real-world example**

```text
Check     Compare two users through a shared proxy
Expected  private content never crosses user boundaries
```

**Why this test works.** A shared cache can serve a second user before the application ever sees their identity.

**Official documentation**

- [RFC 9111 section 5.2.2.7](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.7)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 5.2.2.7`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 5.2.2.7 after deployment?

## lab-webcache-003 --- Which expiry clock governs a shared proxy when two lifetimes are present?

**question_id:** `lab-webcache-003`\
**topic_id:** `lab-webcache`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Which expiry clock governs a shared proxy when two lifetimes are present? Use the evidence below to support your answer.

```text
Cache-Control: max-age=20, s-maxage=180
Age: 30
```

**Answer**

Shared caches apply s-maxage in preference to max-age. A private cache sees the shorter lifetime and may need validation while a shared copy is still fresh.

**Real-world example**

```text
Check     Read after 30 seconds
Expected  shared cache fresh, private cache stale
```

**Why this test works.** Subtract elapsed age from freshness lifetime. A cache hit does not restart that lifetime.

Test two consecutive requests through a standards-compliant cache. Record the cache key, response age and any origin validation request, then repeat with a different client preference.

**Official documentation**

- [RFC 9111 section 5.2.2.10](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.10)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 5.2.2.10`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 5.2.2.10 after deployment?

## lab-webcache-004 --- What should happen to a stale must-revalidate response during an origin outage?

**question_id:** `lab-webcache-004`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What should happen to a stale must-revalidate response during an origin outage? Use the evidence below to support your answer.

```text
Cache-Control: max-age=10, must-revalidate
current age 80
origin unreachable
```

**Answer**

The cache must not reuse the stale response without successful validation. If disconnected it must generate an error rather than treating availability as permission to return stale data.

**Real-world example**

```text
Check     Disconnect after freshness expires
Expected  no stale successful representation is served
```

**Why this test works.** Force validation to fail after expiry. A disconnected cache cannot invent permission to reuse stale data.

**Official documentation**

- [RFC 9111 section 5.2.2.2](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.2.2)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 5.2.2.2`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 5.2.2.2 after deployment?

## lab-webcache-005 --- Why did users receive the wrong language despite a fresh cached page?

**question_id:** `lab-webcache-005`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did users receive the wrong language despite a fresh cached page? Use the evidence below to support your answer.

```text
origin selects language from Accept-Language
cache key uses URL only
Vary absent
```

**Answer**

Send Vary including Accept-Language so a cache compares that selecting request field before reuse. Consider normalizing the supported language choices to control variant cardinality.

**Real-world example**

```text
Check     Send two distinct language preferences
Expected  each response uses the selected language
```

**Why this test works.** Two requests to the same URL can select different translations. The cache key must preserve that distinction.

**Official documentation**

- [RFC 9111 section 4.1](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.1)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 4.1`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 4.1 after deployment?

## lab-webcache-006 --- How should a cache evaluate a response with Vary set to an asterisk?

**question_id:** `lab-webcache-006`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How should a cache evaluate a response with Vary set to an asterisk? Use the evidence below to support your answer.

```text
Vary: *
two requests have identical visible headers
```

**Answer**

An asterisk indicates that matching cannot be established from the request fields. A cache cannot declare the stored variant a normal match simply because visible headers look identical.

**Real-world example**

```text
Check     Repeat a matching visible request
Expected  wildcard variation still requires forwarding
```

**Why this test works.** A private browser cache and a shared intermediary have different audiences. Test them independently.

**Official documentation**

- [RFC 9111 section 4.1](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.1)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 4.1`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 4.1 after deployment?

## lab-webcache-007 --- Does an Expires date override an explicit max-age?

**question_id:** `lab-webcache-007`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Does an Expires date override an explicit max-age? Use the evidence below to support your answer.

```text
Cache-Control: max-age=30
Expires: tomorrow
current age 45
```

**Answer**

An applicable max-age takes precedence over Expires. The response is already stale in this example even though its absolute expiration date is still in the future.

**Real-world example**

```text
Check     Wait beyond 30 seconds
Expected  tomorrow's Expires date cannot extend max-age
```

**Why this test works.** A response can outlive one freshness window while still satisfying another cache’s policy.

Test two consecutive requests through a standards-compliant cache. Record the cache key, response age and any origin validation request, then repeat with a different client preference.

**Official documentation**

- [RFC 9111 section 4.2.1](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2.1)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 4.2.1`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 4.2.1 after deployment?

## lab-webcache-008 --- Why did a locally cached response expire only seconds after download?

**question_id:** `lab-webcache-008`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a locally cached response expire only seconds after download? Use the evidence below to support your answer.

```text
origin max-age=120
upstream Age=115
local elapsed 8 seconds
```

**Answer**

The age of a forwarded response includes time spent upstream. The local cache must account for the received age and elapsed residence rather than restarting the full freshness window.

**Real-world example**

```text
Check     Add eight local seconds to an age of 115
Expected  at least 123 seconds against a 120-second lifetime
```

**Why this test works.** Time already spent upstream counts. Eight seconds in a second cache add to the age received from the first.

**Official documentation**

- [RFC 9111 section 4.2.3](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.2.3)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 4.2.3`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 4.2.3 after deployment?

## lab-webcache-009 --- What should a cache do when a client requests only cached content on a miss?

**question_id:** `lab-webcache-009`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What should a cache do when a client requests only cached content on a miss? Use the evidence below to support your answer.

```text
Cache-Control: only-if-cached
no reusable stored representation
```

**Answer**

A cache honoring the request should return a suitable stored response or a 504 instead of going to the origin. This differs from an ordinary network timeout.

**Real-world example**

```text
Check     Miss in an only-if-cached request
Expected  no new origin call when the directive is honored
```

**Why this test works.** With an empty cache there is no stored answer. Contacting the origin would violate the request constraint.

**Official documentation**

- [RFC 9111 section 5.2.1.7](https://www.rfc-editor.org/rfc/rfc9111.html#section-5.2.1.7)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 5.2.1.7`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 5.2.1.7 after deployment?

## lab-webcache-010 --- Which cached resource must be invalidated after a successful unsafe request?

**question_id:** `lab-webcache-010`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Which cached resource must be invalidated after a successful unsafe request? Use the evidence below to support your answer.

```text
cached GET /items/4
PUT /items/4 returns 200
cached collection /items also exists
```

**Answer**

A non-error response to an unsafe request invalidates the target URI in caches along that path. Related collection entries may require explicit application-level invalidation or revalidation.

**Real-world example**

```text
Check     Read the item after PUT
Expected  target cannot reuse its previous cached representation without validation
```

**Why this test works.** A successful write can invalidate a previously fresh representation. A later read should expose the new version.

**Official documentation**

- [RFC 9111 section 4.4](https://www.rfc-editor.org/rfc/rfc9111.html#section-4.4)

**Keywords:** `HTTP, HTTP caching cases, RFC 9111 section 4.4`

**Follow-ups:**

- Which header should you inspect on the stored response before blaming the origin?
- How would you detect a regression involving RFC 9111 section 4.4 after deployment?


## lab-webcache-incident-01 --- A shared cache reuses a personal statement

**question_id:** `lab-webcache-incident-01`\
**topic_id:** `lab-webcache`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A shared cache reuses a personal statement. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
Cache-Control: public, max-age=300
```

**Answer**

**What happens.** `Cache-Control: public, max-age=300` allows *shared* caches (CDNs, corporate proxies) to store the response and serve it to anyone who requests the same URL for five minutes. A personal bank statement cached by a CDN is then returned to the next user who opens that URL. That is a data breach.

**Fix.** Mark sensitive, per-user responses as not storable: `Cache-Control: no-store` (with `private` for older intermediaries). Then purge any copies already in the CDN, and check CDN rules that might override origin headers or ignore the `Authorization` header or cookies when building the cache key.

**Watch for.** `private` alone still allows the browser to cache, which may be fine for some data but not on shared computers. `no-cache` means "revalidate", not "don't store". Responses with `Authorization` aren't cached by shared caches by default unless `public` is set, which is exactly what this header did. The regression test: request the statement endpoint and assert the header contains `no-store` and doesn't contain `public`.

**Real-world example** — corrected fragment

```text
Cache-Control: private, no-store
```

**Regression check** — Repeat an authenticated request through a test proxy with another account. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [RFC 9111 section 5.2.2.5 — no-store](https://www.rfc-editor.org/rfc/rfc9111#section-5.2.2.5)
- [Cache-Control (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control)

**Keywords:** `HTTP caching cases, scenario, personal, statement`

**Follow-ups:**

- What changes if the statement was already cached?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- HTTP representation contracts
**topic_id:** `lab-http-contract`
**priority:** `Strong`

## lab-http-contract-001 --- How can clients discover supported patch document formats?

**question_id:** `lab-http-contract-001`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can clients discover supported patch document formats? Use the evidence below to support your answer.

```text
OPTIONS /items/5
Allow includes PATCH
payload format unspecified
```

**Answer**

Advertise Accept-Patch with the supported media types. The method listing indicates that partial changes are possible, whereas the format header tells a caller how to encode those changes.

**Real-world example**

```text
Check     Issue OPTIONS
Expected  Accept-Patch advertises the supported patch document types
```

**Why this test works.** Inspect the advertised patch formats before choosing how to encode the change.

**Official documentation**

- [RFC 5789 section 3.1](https://www.rfc-editor.org/rfc/rfc5789.html#section-3.1)

**Keywords:** `HTTP, HTTP representation contracts, RFC 5789 section 3.1`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 5789 section 3.1 after deployment?

## lab-http-contract-002 --- Can a server keep the first successful change when the second operation in one PATCH fails?

**question_id:** `lab-http-contract-002`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Can a server keep the first successful change when the second operation in one PATCH fails? Use the evidence below to support your answer.

```text
two related field replacements
second replacement invalid
first temporarily valid
```

**Answer**

Apply the complete set atomically. Validate the candidate state or use a transaction and make none of the partial modifications visible if any change cannot be applied.

**Real-world example**

```text
Check     Fail operation two
Expected  neither field changes in storage
```

**Why this test works.** Read the resource again after failure. A visible first edit would expose a partial update.

Write a protocol-level test against a disposable resource. Capture the request media type, response headers and resulting representation separately so an apparently successful status cannot hide an incorrect state transition.

**Official documentation**

- [RFC 5789 section 2](https://www.rfc-editor.org/rfc/rfc5789.html#section-2)

**Keywords:** `HTTP, HTTP representation contracts, RFC 5789 section 2`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 5789 section 2 after deployment?

## lab-http-contract-003 --- How can a JSON Patch client insist that a booking is still pending?

**question_id:** `lab-http-contract-003`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

How can a JSON Patch client insist that a booking is still pending? Use the evidence below to support your answer.

```text
initial status pending
possible concurrent confirmation
patch changes status to cancelled
```

**Answer**

Place a test operation on the existing status before replace. A failed equality test aborts the patch and prevents blindly replacing a newer state.

**Real-world example**

```text
Check     Change the current state to confirmed
Expected  test operation fails and cancellation is skipped
```

**Why this test works.** A concurrent update can make a previously valid change unsafe. Recheck the expected value at application time.

**Official documentation**

- [RFC 6902 section 4.6](https://www.rfc-editor.org/rfc/rfc6902.html#section-4.6)

**Keywords:** `HTTP, HTTP representation contracts, RFC 6902 section 4.6`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 6902 section 4.6 after deployment?

## lab-http-contract-004 --- Which JSON Patch path appends an item without calculating the current array length?

**question_id:** `lab-http-contract-004`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Which JSON Patch path appends an item without calculating the current array length? Use the evidence below to support your answer.

```text
document contains tags array
client adds a new final element
```

**Answer**

Use an add operation targeting /tags/-. The dash identifies the insertion position after the final item and requires the parent array to exist.

**Real-world example**

```text
Check     Append one tag
Expected  previous order preserved and new item last
```

**Why this test works.** Appending the same item twice can create two entries. Retrying after a lost response needs a deduplication strategy.

Write a protocol-level test against a disposable resource. Capture the request media type, response headers and resulting representation separately so an apparently successful status cannot hide an incorrect state transition.

**Official documentation**

- [RFC 6902 section 4.1](https://www.rfc-editor.org/rfc/rfc6902.html#section-4.1)

**Keywords:** `HTTP, HTTP representation contracts, RFC 6902 section 4.1`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 6902 section 4.1 after deployment?

## lab-http-contract-005 --- What changes when a JSON Patch operation moves an item instead of copying it?

**question_id:** `lab-http-contract-005`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

What changes when a JSON Patch operation moves an item instead of copying it? Use the evidence below to support your answer.

```text
source /draft
target /published
original must disappear
```

**Answer**

Move removes the source and adds its value at the destination. The path must account for the state after removal, particularly when both positions lie in the same array.

**Real-world example**

```text
Check     Move draft to published
Expected  original path absent and destination holds the prior draft
```

**Why this test works.** After the move the old location should be absent and the new one should hold the original value.

**Official documentation**

- [RFC 6902 section 4.4](https://www.rfc-editor.org/rfc/rfc6902.html#section-4.4)

**Keywords:** `HTTP, HTTP representation contracts, RFC 6902 section 4.4`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 6902 section 4.4 after deployment?

## lab-http-contract-006 --- Why did setting a property to null in a merge patch remove it?

**question_id:** `lab-http-contract-006`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did setting a property to null in a merge patch remove it? Use the evidence below to support your answer.

```text
Content-Type: application/merge-patch+json
body {"middleName":null}
```

**Answer**

A null member signals removal under JSON Merge Patch. Use an explicit alternative such as JSON Patch replace when a stored null and a missing property have distinct meanings.

**Real-world example**

```text
Check     Apply merge patch null
Expected  middleName is absent from the stored representation
```

**Why this test works.** Removing a property differs from storing a JSON null. Test key presence as well as the retrieved value.

**Official documentation**

- [RFC 7396 section 2](https://www.rfc-editor.org/rfc/rfc7396.html#section-2)

**Keywords:** `HTTP, HTTP representation contracts, RFC 7396 section 2`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 7396 section 2 after deployment?

## lab-http-contract-007 --- Why did a partial list update remove unrelated entries in a merge patch?

**question_id:** `lab-http-contract-007`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Why did a partial list update remove unrelated entries in a merge patch? Use the evidence below to support your answer.

```text
original roles ["a","b"]
merge patch roles ["c"]
```

**Answer**

Merge Patch replaces an array as a unit. Use an operation-based patch for individual positions or submit the complete intended list with an appropriate concurrency check.

**Real-world example**

```text
Check     Apply replacement array
Expected  only role c remains
```

**Why this test works.** An array omitted from a merge patch survives. Supplying a replacement array removes omitted elements.

Write a protocol-level test against a disposable resource. Capture the request media type, response headers and resulting representation separately so an apparently successful status cannot hide an incorrect state transition.

**Official documentation**

- [RFC 7396 section 2](https://www.rfc-editor.org/rfc/rfc7396.html#section-2)

**Keywords:** `HTTP, HTTP representation contracts, RFC 7396 section 2`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 7396 section 2 after deployment?

## lab-http-contract-008 --- Which problem details field should a client branch on across translated error messages?

**question_id:** `lab-http-contract-008`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Which problem details field should a client branch on across translated error messages? Use the evidence below to support your answer.

```text
title changes by locale
detail includes request-specific wording
error type stable
```

**Answer**

Use the problem type URI as the primary identifier. Localized titles and details are human-facing and should not become the machine-readable decision contract.

**Real-world example**

```text
Check     Switch response language
Expected  client behavior still follows the same problem type
```

**Why this test works.** Localizing the explanation should leave the machine-readable problem identifier stable.

Write a protocol-level test against a disposable resource. Capture the request media type, response headers and resulting representation separately so an apparently successful status cannot hide an incorrect state transition.

**Official documentation**

- [RFC 9457 section 3.1.1](https://www.rfc-editor.org/rfc/rfc9457.html#section-3.1.1)

**Keywords:** `HTTP, HTTP representation contracts, RFC 9457 section 3.1.1`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 9457 section 3.1.1 after deployment?

## lab-http-contract-009 --- How can a support team identify a single occurrence of a recurring API problem?

**question_id:** `lab-http-contract-009`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a support team identify a single occurrence of a recurring API problem? Use the evidence below to support your answer.

```text
same problem type on many requests
one occurrence must be correlated with a report
```

**Answer**

The instance member identifies a specific occurrence by URI reference. Associate it with a server-side diagnostic record without placing private diagnostic details in public error text.

**Real-world example**

```text
Check     Trigger two identical failures
Expected  shared type with distinguishable occurrence references
```

**Why this test works.** The two occurrences can share a problem type while requiring separate support references.

**Official documentation**

- [RFC 9457 section 3.1.5](https://www.rfc-editor.org/rfc/rfc9457.html#section-3.1.5)

**Keywords:** `HTTP, HTTP representation contracts, RFC 9457 section 3.1.5`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 9457 section 3.1.5 after deployment?

## lab-http-contract-010 --- How can a client tell whether its minimal-response preference was honored?

**question_id:** `lab-http-contract-010`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

How can a client tell whether its minimal-response preference was honored? Use the evidence below to support your answer.

```text
Prefer: return=minimal
status successful
no representation present
```

**Answer**

A server can send Preference-Applied to indicate which preferences it honored. A missing body alone does not prove the preference caused that behavior because the endpoint may normally omit content.

**Real-world example**

```text
Check     Inspect preference acknowledgement
Expected  an explicit return=minimal confirms the chosen behavior
```

**Why this test works.** A successful response can omit content even when the preference was ignored. Look for the explicit acknowledgement.

**Official documentation**

- [RFC 7240 section 3](https://www.rfc-editor.org/rfc/rfc7240.html#section-3)

**Keywords:** `HTTP, HTTP representation contracts, RFC 7240 section 3`

**Follow-ups:**

- How would an older client handle this response without understanding the extension?
- How would you detect a regression involving RFC 7240 section 3 after deployment?

## lab-http-contract-incident-01 --- A new response field breaks strict consumers

**question_id:** `lab-http-contract-incident-01`\
**topic_id:** `lab-http-contract`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A new response field breaks strict consumers. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
if(keys.length!==3) throw Error();
```

**Answer**

**What happens.** The client validates the response by counting its keys. The API team adds a new optional field, which is a backwards-compatible change under normal API rules, and every client fails with an exception. The contract was never "exactly three fields", but the client made it so.

**Fix.** Validate what you depend on, by name and type: `typeof body.id === 'string'`, and the same for the other required fields. Ignore unknown fields. This is the *tolerant reader* principle: be strict about what you need and lenient about the rest. A schema validator (JSON Schema, zod) with `additionalProperties` allowed expresses this clearly.

**Watch for.** Clients must also handle unknown enum values gracefully. On the server side, additive changes are safe only if clients follow this rule, so state it in the API guidelines and cover it with consumer-driven contract tests. The regression test: feed the client a response with an extra field and assert it parses successfully, and one missing `id` and assert a clear error.

**Real-world example** — corrected fragment

```csharp
if(typeof body.id!=="string") throw Error("missing id");
```

**Regression check** — Add a harmless field then remove id. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Microsoft REST API guidelines — breaking changes](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md)
- [Martin Fowler — Tolerant reader](https://martinfowler.com/bliki/TolerantReader.html)

**Keywords:** `HTTP representation contracts, scenario, strict, consumers`

**Follow-ups:**

- What changes if a required field becomes nullable?
- What would a caller relying on the previous behavior need to change?
