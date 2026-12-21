# TOPIC --- Route and path parsing in JavaScript
**topic_id:** `case-match-routes`
**priority:** `Strong`

## case-match-routes-001 --- Root-level version namespace

**question_id:** `case-match-routes-001`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Root-level version namespace**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Anchor to the root so nested versions are ignored. Use `^/v\d+/` with the `u` flags. The matching subset is `["/v1/", "/v0/0", "/v02/a.js", "/v2/users/42"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("^/v\\d+/", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/v0/0`, the engine matches only `/v0/`. The filter still returns the whole input. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `/v1/` as a positive fixture and `/docs/v12/guide.md` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /v1/?
- How do string escapes differ from a regular expression literal?

## case-match-routes-002 --- Markdown pages regardless of case

**question_id:** `case-match-routes-002`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Markdown pages regardless of case**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Escape the extension separator. Use `\.md$` with the `iu` flags. The matching subset is `["/docs/v12/guide.md", "/docs/Intro.MD"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("\\.md$", "iu");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/docs/v12/guide.md`, the engine matches only `.md`. The filter still returns the whole input. Escaping the dot requires a literal period. A bare dot would accept other separators. The i flag permits case differences.

**Review check** — retain `/docs/v12/guide.md` as a positive fixture and `/v1/` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /docs/v12/guide.md?
- How do string escapes differ from a regular expression literal?

## case-match-routes-003 --- Nested directories with a final file

**question_id:** `case-match-routes-003`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Nested directories with a final file**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Require two complete directory segments. Use `^/(?:[^/]+/){2,}[^/]+$` with the `u` flags. The matching subset is `["/docs/v12/guide.md", "/a/b/c.tar.gz", "/v2/users/42"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("^/(?:[^/]+/){2,}[^/]+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/docs/v12/guide.md`, the engine matches the entire value. A negated class consumes one character outside its excluded set per repetition.

**Review check** — retain `/docs/v12/guide.md` as a positive fixture and `/v1/` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /docs/v12/guide.md?
- How do string escapes differ from a regular expression literal?

## case-match-routes-004 --- Directory paths ending in a separator

**question_id:** `case-match-routes-004`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Directory paths ending in a separator**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Inspect only the terminal character. Use `/$` with the `u` flags. The matching subset is `["/v1/", "/docs/"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("/$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/v1/`, the engine matches only `/`. The filter still returns the whole input. The closing anchor prevents trailing text after the match.

**Review check** — retain `/v1/` as a positive fixture and `/docs/v12/guide.md` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /v1/?
- How do string escapes differ from a regular expression literal?

## case-match-routes-005 --- Paths containing an empty interior segment

**question_id:** `case-match-routes-005`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Paths containing an empty interior segment**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Two literal adjacent separators expose the gap. Use `//` with the `u` flags. The matching subset is `["/dir//a"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("//", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/dir//a`, the engine matches only `//`. The filter still returns the whole input.

**Review check** — retain `/dir//a` as a positive fixture and `/docs/v12/guide.md` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /dir//a?
- How do string escapes differ from a regular expression literal?

## case-match-routes-006 --- Noncanonical version with leading zero

**question_id:** `case-match-routes-006`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Noncanonical version with leading zero**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Require a second digit to spare version zero. Use `/v0\d+/` with the `u` flags. The matching subset is `["/v02/a.js"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("/v0\\d+/", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/v02/a.js`, the engine matches only `/v02/`. The filter still returns the whole input. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `/v02/a.js` as a positive fixture and `/docs/v12/guide.md` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /v02/a.js?
- How do string escapes differ from a regular expression literal?

## case-match-routes-007 --- Numeric terminal resource identifier

**question_id:** `case-match-routes-007`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Numeric terminal resource identifier**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

The slash prevents a numeric suffix inside a slug from qualifying. Use `/\d+$` with the `u` flags. The matching subset is `["/v0/0", "/v2/users/42"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("/\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/v0/0`, the engine matches only `/0`. The filter still returns the whole input. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `/v0/0` as a positive fixture and `/docs/v12/guide.md` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /v0/0?
- How do string escapes differ from a regular expression literal?

## case-match-routes-008 --- Exact docs namespace or descendants

**question_id:** `case-match-routes-008`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Exact docs namespace or descendants**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Check a segment boundary after the namespace. Use `^/docs(?:/|$)` with the `u` flags. The matching subset is `["/docs/v12/guide.md", "/docs/", "/docs", "/docs/Intro.MD"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("^/docs(?:/|$)", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/docs/v12/guide.md`, the engine matches only `/docs/`. The filter still returns the whole input. The opening anchor prevents skipping an unwanted prefix.

**Review check** — retain `/docs/v12/guide.md` as a positive fixture and `/v1/` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /docs/v12/guide.md?
- How do string escapes differ from a regular expression literal?

## case-match-routes-009 --- File names with compound extensions

**question_id:** `case-match-routes-009`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**File names with compound extensions**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Count extensions within one segment. Use `/[^/.]+(?:\.[^/.]+){2,}$` with the `u` flags. The matching subset is `["/a/b/c.tar.gz"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("/[^/.]+(?:\\.[^/.]+){2,}$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/a/b/c.tar.gz`, the engine matches only `/c.tar.gz`. The filter still returns the whole input. A negated class consumes one character outside its excluded set per repetition.

**Review check** — retain `/a/b/c.tar.gz` as a positive fixture and `/docs/v12/guide.md` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /a/b/c.tar.gz?
- How do string escapes differ from a regular expression literal?

## case-match-routes-010 --- Directories starting with a capital letter

**question_id:** `case-match-routes-010`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Directories starting with a capital letter**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Look for an uppercase initial followed by another separator. Use `/[A-Z][^/]*/` with the `u` flags. The matching subset is `["/ABC/file.pdf"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("/[A-Z][^/]*/", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/ABC/file.pdf`, the engine matches only `/ABC/`. The filter still returns the whole input. A negated class consumes one character outside its excluded set per repetition.

**Review check** — retain `/ABC/file.pdf` as a positive fixture and `/docs/v12/guide.md` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /ABC/file.pdf?
- How do string escapes differ from a regular expression literal?

## case-match-routes-011 --- Slug containing both underscore and hyphen in that order

**question_id:** `case-match-routes-011`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Slug containing both underscore and hyphen in that order**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Keep both delimiters inside the final segment. Use `/[^/]*_[^/]*-[^/]*$` with the `u` flags. The matching subset is `["/u/A_B-8"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("/[^/]*_[^/]*-[^/]*$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/u/A_B-8`, the engine matches only `/A_B-8`. The filter still returns the whole input. A negated class consumes one character outside its excluded set per repetition.

**Review check** — retain `/u/A_B-8` as a positive fixture and `/docs/v12/guide.md` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /u/A_B-8?
- How do string escapes differ from a regular expression literal?

## case-match-routes-012 --- Versioned root with no resource

**question_id:** `case-match-routes-012`\
**topic_id:** `case-match-routes`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Versioned root with no resource**

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
```

**Answer**

Both anchors enforce a complete match. Use `^/v\d+/$` with the `u` flags. The matching subset is `["/v1/"]`.

**Real-world example** — route and path parsing in a client-side preview.

```javascript
const inputs = ["/docs/v12/guide.md", "/v1/", "/ABC/file.pdf", "/v0/0", "/v02/a.js", "/a/b/c.tar.gz", "/v2/users/42", "/docs/", "/docs", "/dir//a", "/docs/Intro.MD", "/u/A_B-8"];
const rule = new RegExp("^/v\\d+/$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `/v1/`, the engine matches the entire value. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `/v1/` as a positive fixture and `/docs/v12/guide.md` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Route and path parsing`

**Follow-ups:**

- Why does the expression accept /v1/?
- How do string escapes differ from a regular expression literal?


## case-match-routes-incident-01 --- A product route accepts extra segments

**question_id:** `case-match-routes-incident-01`\
**topic_id:** `case-match-routes`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A product route accepts extra segments. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```javascript
/\/p\/[0-9]+/.test(path)
```

**Answer**

**What happens.** `RegExp.test` succeeds if the pattern matches *anywhere* in the string. Without anchors, `/\/p\/[0-9]+/` matches `/p/12/delete`, `/admin/p/12` and `/p/12abc`, so routes or authorization checks built on it accept paths they shouldn't.

**Fix.** Anchor the whole path: `/^\/p\/[0-9]+$/`. `^` and `$` force the pattern to cover the entire string. If a trailing slash is allowed, make it explicit (`\/?$`). Better still, use the framework's router or a URL pattern matcher (`URLPattern`) instead of hand-written regexes.

**Watch for.** With the `m` flag, `$` matches at line ends, so a value containing a newline could still slip through. Normalise and decode the path consistently before matching, because `%2F` and `//` can otherwise bypass the check. The regression test: assert `/p/12` matches and `/p/12/delete`, `/x/p/12` and `/p/` don't.

**Real-world example** — corrected fragment

```javascript
/^\/p\/[0-9]+$/.test(path)
```

**Regression check** — Reject /p/42/details. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `Route and path parsing in JavaScript, scenario, extra, segments`

**Follow-ups:**

- What changes if the route permits a trailing slash?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Invoice input in JavaScript
**topic_id:** `case-match-money`
**priority:** `Strong`

## case-match-money-001 --- Canonical nonnegative integer

**question_id:** `case-match-money-001`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Canonical nonnegative integer**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Treat zero as a separate branch. Use `^(?:0|[1-9]\d*)$` with the `u` flags. The matching subset is `["0", "101"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^(?:0|[1-9]\\d*)$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `0`, the engine matches the entire value. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `0` as a positive fixture and `00` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept 0?
- How do string escapes differ from a regular expression literal?

## case-match-money-002 --- Unsigned price with exact cents and no grouping

**question_id:** `case-match-money-002`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Unsigned price with exact cents and no grouping**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Require exactly two fractional digits. Use `^\d+\.\d{2}$` with the `u` flags. The matching subset is `["0.25", "12.00", "12.34"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^\\d+\\.\\d{2}$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `0.25`, the engine matches the entire value. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `0.25` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept 0.25?
- How do string escapes differ from a regular expression literal?

## case-match-money-003 --- Either explicit sign on a decimal or integer

**question_id:** `case-match-money-003`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Either explicit sign on a decimal or integer**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Make only the fractional part optional. Use `^[+-]\d+(?:\.\d+)?$` with the `u` flags. The matching subset is `["-0", "+5", "-9.5"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^[+-]\\d+(?:\\.\\d+)?$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `-0`, the engine matches the entire value. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `-0` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept -0?
- How do string escapes differ from a regular expression literal?

## case-match-money-004 --- Missing integer portion before decimal

**question_id:** `case-match-money-004`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Missing integer portion before decimal**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

A literal point must begin the input. Use `^\.\d+$` with the `u` flags. The matching subset is `[".25"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^\\.\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `.25`, the engine matches the entire value. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `.25` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept .25?
- How do string escapes differ from a regular expression literal?

## case-match-money-005 --- Dangling decimal point

**question_id:** `case-match-money-005`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Dangling decimal point**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

An end anchor prevents matching complete fractions. Use `^\d+\.$` with the `u` flags. The matching subset is `["5."]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^\\d+\\.$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `5.`, the engine matches the entire value. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `5.` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept 5.?
- How do string escapes differ from a regular expression literal?

## case-match-money-006 --- Currency prefix on whole units

**question_id:** `case-match-money-006`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Currency prefix on whole units**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Place the currency before the digits. Use `^USD\d+$` with the `u` flags. The matching subset is `["USD4"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^USD\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `USD4`, the engine matches the entire value. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `USD4` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept USD4?
- How do string escapes differ from a regular expression literal?

## case-match-money-007 --- Match a trailing USD code after digits

**question_id:** `case-match-money-007`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Match a trailing USD code after digits**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Require the unit after the number. Use `^\d+USD$` with the `u` flags. The matching subset is `["4USD"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^\\d+USD$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `4USD`, the engine matches the entire value. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `4USD` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept 4USD?
- How do string escapes differ from a regular expression literal?

## case-match-money-008 --- Valid grouped dollars with cents

**question_id:** `case-match-money-008`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Valid grouped dollars with cents**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Every group after the first contains three digits. Use `^\d{1,3}(?:,\d{3})+\.\d\d$` with the `u` flags. The matching subset is `["1,200.00"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^\\d{1,3}(?:,\\d{3})+\\.\\d\\d$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `1,200.00`, the engine matches the entire value. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `1,200.00` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept 1,200.00?
- How do string escapes differ from a regular expression literal?

## case-match-money-009 --- Whole percentage with a unit

**question_id:** `case-match-money-009`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Whole percentage with a unit**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Include the percent marker in the grammar. Use `^\d+%$` with the `u` flags. The matching subset is `["8%"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^\\d+%$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `8%`, the engine matches the entire value. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `8%` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept 8%?
- How do string escapes differ from a regular expression literal?

## case-match-money-010 --- Zero with optional minus but no padding

**question_id:** `case-match-money-010`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Zero with optional minus but no padding**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Allow the sign independently of the single digit. Use `^-?0$` with the `u` flags. The matching subset is `["0", "-0"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^-?0$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `0`, the engine matches the entire value. The opening anchor prevents skipping an unwanted prefix.

**Review check** — retain `0` as a positive fixture and `00` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept 0?
- How do string escapes differ from a regular expression literal?

## case-match-money-011 --- Scientific notation with unsigned integer mantissa

**question_id:** `case-match-money-011`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Scientific notation with unsigned integer mantissa**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Require digits after the exponent marker. Use `^\d+[eE][+-]?\d+$` with the `u` flags. The matching subset is `["1e3"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^\\d+[eE][+-]?\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `1e3`, the engine matches the entire value. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `1e3` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept 1e3?
- How do string escapes differ from a regular expression literal?

## case-match-money-012 --- Nonzero cents on a plain unsigned price

**question_id:** `case-match-money-012`\
**topic_id:** `case-match-money`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Nonzero cents on a plain unsigned price**

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
```

**Answer**

Reject the all-zero fraction using lookahead. Use `^\d+\.(?!00)\d\d$` with the `u` flags. The matching subset is `["0.25", "12.34"]`.

**Real-world example** — invoice input in a client-side preview.

```javascript
const inputs = ["0", "00", "-0", "+5", "5.", ".25", "0.25", "101", "12.00", "1,200.00", "1,00.00", "-9.5", "USD4", "4USD", "8%", "1e3", "12.34"];
const rule = new RegExp("^\\d+\\.(?!00)\\d\\d$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `0.25`, the engine matches the entire value. The negative lookahead rules out a continuation without consuming it.

**Review check** — retain `0.25` as a positive fixture and `0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Invoice input`

**Follow-ups:**

- Why does the expression accept 0.25?
- How do string escapes differ from a regular expression literal?


## case-match-money-incident-01 --- A decimal validator accepts 12x34

**question_id:** `case-match-money-incident-01`\
**topic_id:** `case-match-money`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A decimal validator accepts 12x34. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```javascript
/^[0-9]+.[0-9]{2}$/
```

**Answer**

**What happens.** In a regex, an unescaped `.` matches *any* character except line breaks. `/^[0-9]+.[0-9]{2}$/` therefore accepts `12x34`, `12,34` and `12 34` as valid amounts, and later parsing turns them into the wrong number or throws.

**Fix.** Escape the dot so it means a literal decimal point: `/^[0-9]+\.[0-9]{2}$/`. Inside a character class (`[.]`) it is also literal.

**Watch for.** This format rejects `12`, `.5` and `1,234.50` and allows leading zeros. Decide whether that's right for the partner format. For user input in different locales, don't validate with a regex at all: parse with a locale-aware parser and store amounts as integer minor units or `decimal`, never floating point. The regression test: `12.34` matches, and `12x34`, `12.3` and `12.345` don't.

**Real-world example** — corrected fragment

```javascript
/^[0-9]+\.[0-9]{2}$/
```

**Regression check** — Reject 12x34 and accept 12.34. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)

**Keywords:** `Invoice input in JavaScript, scenario, accepts, 12x34`

**Follow-ups:**

- What changes if negative amounts are allowed?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Package version labels in JavaScript
**topic_id:** `case-match-releases`
**priority:** `Strong`

## case-match-releases-001 --- Three numeric components without labels

**question_id:** `case-match-releases-001`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Three numeric components without labels**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

Reject extra text before or after the triple. Use `^\d+\.\d+\.\d+$` with the `u` flags. The matching subset is `["2.3.4", "0.0.1", "01.2.0", "2.2.2"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("^\\d+\\.\\d+\\.\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `2.3.4`, the engine matches the entire value. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `2.3.4` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 2.3.4?
- How do string escapes differ from a regular expression literal?

## case-match-releases-002 --- Version tag with a lowercase v prefix

**question_id:** `case-match-releases-002`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Version tag with a lowercase v prefix**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

The prefix is required. Use `^v\d+\.\d+\.\d+$` with the `u` flags. The matching subset is `["v1.0.0"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("^v\\d+\\.\\d+\\.\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `v1.0.0`, the engine matches the entire value. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `v1.0.0` as a positive fixture and `2.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept v1.0.0?
- How do string escapes differ from a regular expression literal?

## case-match-releases-003 --- Numbered release candidate suffix

**question_id:** `case-match-releases-003`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Numbered release candidate suffix**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

Escape the suffix separator. Use `-rc\.\d+$` with the `u` flags. The matching subset is `["1.2.3-rc.1"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("-rc\\.\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `1.2.3-rc.1`, the engine matches only `-rc.1`. The filter still returns the whole input. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `1.2.3-rc.1` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 1.2.3-rc.1?
- How do string escapes differ from a regular expression literal?

## case-match-releases-004 --- Any build metadata marker

**question_id:** `case-match-releases-004`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Any build metadata marker**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

Plus needs escaping outside a character class. Use `\+` with the `u` flags. The matching subset is `["1.2.3+42", "1.0.0+ci.4"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("\\+", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `1.2.3+42`, the engine matches only `+`. The filter still returns the whole input.

**Review check** — retain `1.2.3+42` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 1.2.3+42?
- How do string escapes differ from a regular expression literal?

## case-match-releases-005 --- Pre-release marker without its own sequence number

**question_id:** `case-match-releases-005`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Pre-release marker without its own sequence number**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

Limit the suffix to lowercase letters. Use `-[a-z]+$` with the `u` flags. The matching subset is `["1.2.3-alpha"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("-[a-z]+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `1.2.3-alpha`, the engine matches only `-alpha`. The filter still returns the whole input. The closing anchor prevents trailing text after the match.

**Review check** — retain `1.2.3-alpha` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 1.2.3-alpha?
- How do string escapes differ from a regular expression literal?

## case-match-releases-006 --- Padded major component

**question_id:** `case-match-releases-006`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Padded major component**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

A second digit distinguishes padding from zero. Use `^0\d+\.` with the `u` flags. The matching subset is `["01.2.0"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("^0\\d+\\.", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `01.2.0`, the engine matches only `01.`. The filter still returns the whole input. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `01.2.0` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 01.2.0?
- How do string escapes differ from a regular expression literal?

## case-match-releases-007 --- Same digit in all three version positions

**question_id:** `case-match-releases-007`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Same digit in all three version positions**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

Backreferences enforce equality. Use `^(\d)\.\1\.\1$` with the `u` flags. The matching subset is `["2.2.2"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("^(\\d)\\.\\1\\.\\1$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `2.2.2`, the engine matches the entire value. The backreference must repeat the exact text captured earlier.

**Review check** — retain `2.2.2` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 2.2.2?
- How do string escapes differ from a regular expression literal?

## case-match-releases-008 --- Two component compatibility label

**question_id:** `case-match-releases-008`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Two component compatibility label**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

Exactly one literal separator is allowed. Use `^\d+\.\d+$` with the `u` flags. The matching subset is `["2.0"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("^\\d+\\.\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `2.0`, the engine matches the entire value. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `2.0` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 2.0?
- How do string escapes differ from a regular expression literal?

## case-match-releases-009 --- Unversioned lowercase channel name

**question_id:** `case-match-releases-009`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Unversioned lowercase channel name**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

Disallow punctuation and numeric characters. Use `^[a-z]+$` with the `u` flags. The matching subset is `["latest", "main"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("^[a-z]+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `latest`, the engine matches the entire value. The opening anchor prevents skipping an unwanted prefix.

**Review check** — retain `latest` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept latest?
- How do string escapes differ from a regular expression literal?

## case-match-releases-010 --- Zero major version with numeric minor

**question_id:** `case-match-releases-010`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Zero major version with numeric minor**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

The point immediately after zero rejects padded majors. Use `^0\.\d+\.` with the `u` flags. The matching subset is `["0.0.1"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("^0\\.\\d+\\.", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `0.0.1`, the engine matches only `0.0.`. The filter still returns the whole input. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `0.0.1` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 0.0.1?
- How do string escapes differ from a regular expression literal?

## case-match-releases-011 --- CI metadata with a numeric build

**question_id:** `case-match-releases-011`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**CI metadata with a numeric build**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

Check the namespace before accepting a build number. Use `\+ci\.\d+$` with the `u` flags. The matching subset is `["1.0.0+ci.4"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("\\+ci\\.\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `1.0.0+ci.4`, the engine matches only `+ci.4`. The filter still returns the whole input. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `1.0.0+ci.4` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 1.0.0+ci.4?
- How do string escapes differ from a regular expression literal?

## case-match-releases-012 --- Numbered beta on major one

**question_id:** `case-match-releases-012`\
**topic_id:** `case-match-releases`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Numbered beta on major one**

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
```

**Answer**

Constrain both the major and the release channel. Use `^1\.\d+\.\d+-beta\.\d+$` with the `u` flags. The matching subset is `["1.0.0-beta.3"]`.

**Real-world example** — package version labels in a client-side preview.

```javascript
const inputs = ["v1.0.0", "2.0", "2.3.4", "1.2.3-rc.1", "1.2.3-alpha", "1.2.3+42", "0.0.1", "01.2.0", "2.2.2", "1.0.0-beta.3", "latest", "main", "1.0.0+ci.4"];
const rule = new RegExp("^1\\.\\d+\\.\\d+-beta\\.\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `1.0.0-beta.3`, the engine matches the entire value. Escaping the dot requires a literal period. A bare dot would accept other separators.

**Review check** — retain `1.0.0-beta.3` as a positive fixture and `v1.0.0` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Package version labels`

**Follow-ups:**

- Why does the expression accept 1.0.0-beta.3?
- How do string escapes differ from a regular expression literal?


## case-match-releases-incident-01 --- A release filter admits v2beta

**question_id:** `case-match-releases-incident-01`\
**topic_id:** `case-match-releases`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A release filter admits v2beta. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```javascript
/^v[0-9]+/
```

**Answer**

**What happens.** `/^v[0-9]+/` checks only that the tag starts with `v` and a number. It is anchored at the start but not the end, so `v2beta`, `v2.0-rc1` and `v2-hotfix-test` all pass, and pre-release builds get treated as releases.

**Fix.** Match the whole convention: `/^v[0-9]+(?:\.[0-9]+){2}$/` requires exactly `vMAJOR.MINOR.PATCH` and nothing after it. If pre-release or build metadata is allowed, model it explicitly, or use the official SemVer regex or a library (`semver.valid`) and check `prerelease` separately.

**Watch for.** Decide whether leading zeros (`v01.2.3`) are allowed, because SemVer forbids them. Compare versions numerically with a parser, not as strings, since `v1.10.0` sorts before `v1.9.0` alphabetically. The regression test: `v2.1.0` passes, and `v2beta`, `v2.1`, `v2.1.0-rc1` and `xv2.1.0` fail.

**Real-world example** — corrected fragment

```javascript
/^v[0-9]+(?:\.[0-9]+){2}$/
```

**Regression check** — Reject v2beta and accept v2.1.0. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)

**Keywords:** `Package version labels in JavaScript, scenario, admits, v2beta`

**Follow-ups:**

- What changes if the release has a prerelease suffix?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Unicode identifiers in JavaScript
**topic_id:** `case-match-unicode`
**priority:** `Strong`

## case-match-unicode-001 --- Only Unicode letters

**question_id:** `case-match-unicode-001`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Only Unicode letters**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

Combining marks are a separate category from letters. Use `^\p{L}+$` with the `u` flags. The matching subset is `["Ada", "Zoë", "東京", "Δx", "Привет", "é", "café"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("^\\p{L}+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `Ada`, the engine matches the entire value. The Unicode property tests code points. A visible character may span several of them.

**Review check** — retain `Ada` as a positive fixture and `A1` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept Ada?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-002 --- Any combining mark

**question_id:** `case-match-unicode-002`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Any combining mark**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

A decomposed accent contributes a mark. Use `\p{M}` with the `u` flags. The matching subset is `["é", "🏳️‍🌈"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("\\p{M}", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `é`, the engine matches only `́`. The filter still returns the whole input. The Unicode property tests code points. A visible character may span several of them.

**Review check** — retain `é` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept é?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-003 --- Only decimal digits across scripts

**question_id:** `case-match-unicode-003`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Only decimal digits across scripts**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

Unicode decimal digits include fullwidth forms. Use `^\p{Nd}+$` with the `u` flags. The matching subset is `["１２３"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("^\\p{Nd}+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `１２３`, the engine matches the entire value. The Unicode property tests code points. A visible character may span several of them.

**Review check** — retain `１２３` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept １２３?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-004 --- At least one Han character

**question_id:** `case-match-unicode-004`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**At least one Han character**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

Check the script independently of surrounding text. Use `\p{Script=Han}` with the `u` flags. The matching subset is `["東京", "李4"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("\\p{Script=Han}", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `東京`, the engine matches only `東`. The filter still returns the whole input. The Unicode property tests code points. A visible character may span several of them.

**Review check** — retain `東京` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept 東京?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-005 --- Names beginning in Greek

**question_id:** `case-match-unicode-005`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Names beginning in Greek**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

Anchor the script check at the start. Use `^\p{Script=Greek}` with the `u` flags. The matching subset is `["Δx"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("^\\p{Script=Greek}", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `Δx`, the engine matches only `Δ`. The filter still returns the whole input. The Unicode property tests code points. A visible character may span several of them.

**Review check** — retain `Δx` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept Δx?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-006 --- Names entirely in Cyrillic

**question_id:** `case-match-unicode-006`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Names entirely in Cyrillic**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

Repeat a script property across the whole label. Use `^\p{Script=Cyrillic}+$` with the `u` flags. The matching subset is `["Привет"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("^\\p{Script=Cyrillic}+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `Привет`, the engine matches the entire value. The Unicode property tests code points. A visible character may span several of them.

**Review check** — retain `Привет` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept Привет?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-007 --- Extended pictograph present

**question_id:** `case-match-unicode-007`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Extended pictograph present**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

A pictograph may form part of a longer grapheme. Use `\p{Extended_Pictographic}` with the `u` flags. The matching subset is `["😀", "👩‍💻", "🏳️‍🌈"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("\\p{Extended_Pictographic}", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `👩‍💻`, the engine matches only `👩`. The filter still returns the whole input. The Unicode property tests code points. A visible character may span several of them.

**Review check** — retain `😀` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept 😀?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-008 --- Joined emoji sequence marker

**question_id:** `case-match-unicode-008`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Joined emoji sequence marker**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

Detect the zero width joiner itself. Use `\u200D` with the `u` flags. The matching subset is `["👩‍💻", "🏳️‍🌈"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("\\u200D", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `👩‍💻`, the engine matches only `‍`. The filter still returns the whole input.

**Review check** — retain `👩‍💻` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept 👩‍💻?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-009 --- One non-ASCII code point only

**question_id:** `case-match-unicode-009`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**One non-ASCII code point only**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

Unicode mode treats a surrogate pair as one code point. Use `^[^\x00-\x7F]$` with the `u` flags. The matching subset is `["😀", "é"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("^[^\\x00-\\x7F]$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `😀`, the engine matches the entire value. A negated class consumes one character outside its excluded set per repetition.

**Review check** — retain `😀` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept 😀?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-010 --- ASCII programming identifier subset

**question_id:** `case-match-unicode-010`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**ASCII programming identifier subset**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

The initial class disallows leading digits. Use `^[A-Za-z_]\w*$` with the `u` flags. The matching subset is `["Ada", "A1", "user_2"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("^[A-Za-z_]\\w*$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `Ada`, the engine matches the entire value. The opening anchor prevents skipping an unwanted prefix.

**Review check** — retain `Ada` as a positive fixture and `Zoë` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept Ada?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-011 --- Letter directly followed by a decimal digit

**question_id:** `case-match-unicode-011`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Letter directly followed by a decimal digit**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

No separator may intervene. Use `\p{L}\p{Nd}` with the `u` flags. The matching subset is `["A1", "李4"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("\\p{L}\\p{Nd}", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `A1`, the engine matches the entire value. The Unicode property tests code points. A visible character may span several of them.

**Review check** — retain `A1` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept A1?
- How do string escapes differ from a regular expression literal?

## case-match-unicode-012 --- Lowercase Latin ASCII pieces separated by one dash

**question_id:** `case-match-unicode-012`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Lowercase Latin ASCII pieces separated by one dash**

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
```

**Answer**

Both sides must contain at least one letter. Use `^[a-z]+-[a-z]+$` with the `u` flags. The matching subset is `["a-b"]`.

**Real-world example** — unicode identifiers in a client-side preview.

```javascript
const inputs = ["Ada", "Zoë", "東京", "A1", "Δx", "Привет", "😀", "👩‍💻", "１２３", "user_2", "é", "é", "🏳️‍🌈", "a-b", "李4", "café"];
const rule = new RegExp("^[a-z]+-[a-z]+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `a-b`, the engine matches the entire value. The opening anchor prevents skipping an unwanted prefix.

**Review check** — retain `a-b` as a positive fixture and `Ada` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Unicode identifiers`

**Follow-ups:**

- Why does the expression accept a-b?
- How do string escapes differ from a regular expression literal?


## case-match-unicode-incident-01 --- An ASCII order code accepts other digit scripts

**question_id:** `case-match-unicode-incident-01`\
**topic_id:** `case-match-unicode`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An ASCII order code accepts other digit scripts. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```javascript
/^\p{Nd}{6}$/u
```

**Answer**

**What happens.** `\p{Nd}` with the `u` flag matches any Unicode decimal digit: Arabic-Indic `٣`, Devanagari `३`, full-width `３` and many more. An order code like `١٢٣٤٥٦` passes validation, and then the partner system, which only accepts ASCII digits, rejects it or misreads it.

**Fix.** When the protocol means ASCII, say so: `/^[0-9]{6}$/`. Without the `u` flag, `\d` in JavaScript is also ASCII-only, but in .NET `\d` matches Unicode digits unless you use `RegexOptions.ECMAScript` or write `[0-9]`, so the explicit range is clearer across languages.

**Watch for.** If users type on devices with other numeral systems, decide whether to *normalize* (convert full-width or Arabic-Indic digits to ASCII) before validation, rather than just rejecting. The regression test: `123456` passes, while `١٢٣٤٥٦`, `１２３４５６` and `12345` fail.

**Real-world example** — corrected fragment

```javascript
/^[0-9]{6}$/
```

**Regression check** — Compare ASCII and Arabic-Indic digits. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)

**Keywords:** `Unicode identifiers in JavaScript, scenario, digit, scripts`

**Follow-ups:**

- What changes if leading zeros must survive parsing?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- Log classification in JavaScript
**topic_id:** `case-match-logs`
**priority:** `Strong`

## case-match-logs-001 --- Server failure with uppercase error marker

**question_id:** `case-match-logs-001`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Server failure with uppercase error marker**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

Require a three-digit server code. Use `^ERR:5\d\d$` with the `u` flags. The matching subset is `["ERR:502", "ERR:500", "ERR:503"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^ERR:5\\d\\d$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `ERR:502`, the engine matches the entire value. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `ERR:502` as a positive fixture and `WARN:42` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept ERR:502?
- How do string escapes differ from a regular expression literal?

## case-match-logs-002 --- Warning with a missing payload

**question_id:** `case-match-logs-002`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Warning with a missing payload**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

The colon is present even though the value is empty. Use `^WARN:$` with the `u` flags. The matching subset is `["WARN:"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^WARN:$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `WARN:`, the engine matches the entire value. The opening anchor prevents skipping an unwanted prefix.

**Review check** — retain `WARN:` as a positive fixture and `ERR:502` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept WARN:?
- How do string escapes differ from a regular expression literal?

## case-match-logs-003 --- Log entries with two delimiters

**question_id:** `case-match-logs-003`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Log entries with two delimiters**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

Exclude delimiters inside each field. Use `^[^:]+:[^:]+:[^:]+$` with the `u` flags. The matching subset is `["INFO:200:ok"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^[^:]+:[^:]+:[^:]+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `INFO:200:ok`, the engine matches the entire value. A negated class consumes one character outside its excluded set per repetition.

**Review check** — retain `INFO:200:ok` as a positive fixture and `ERR:502` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept INFO:200:ok?
- How do string escapes differ from a regular expression literal?

## case-match-logs-004 --- Numeric client error in either case

**question_id:** `case-match-logs-004`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Numeric client error in either case**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

Ignore case only for the severity label. Use `^err:4\d\d$` with the `iu` flags. The matching subset is `["ERR:400", "err:405"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^err:4\\d\\d$", "iu");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `ERR:400`, the engine matches the entire value. Each digit escape matches one ASCII digit. A quantifier changes how many are required. The i flag permits case differences.

**Review check** — retain `ERR:400` as a positive fixture and `ERR:502` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept ERR:400?
- How do string escapes differ from a regular expression literal?

## case-match-logs-005 --- Repeated label as payload

**question_id:** `case-match-logs-005`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Repeated label as payload**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

Compare the captured label with the full value. Use `^([A-Z]+):\1$` with the `u` flags. The matching subset is `["ERR:ERR"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^([A-Z]+):\\1$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `ERR:ERR`, the engine matches the entire value. The backreference must repeat the exact text captured earlier.

**Review check** — retain `ERR:ERR` as a positive fixture and `ERR:502` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept ERR:ERR?
- How do string escapes differ from a regular expression literal?

## case-match-logs-006 --- Trace token containing a decimal suffix

**question_id:** `case-match-logs-006`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Trace token containing a decimal suffix**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

Require a letter prefix before the sequence number. Use `^trace:[a-z]+\d+$` with the `u` flags. The matching subset is `["trace:abc123"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^trace:[a-z]+\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `trace:abc123`, the engine matches the entire value. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `trace:abc123` as a positive fixture and `ERR:502` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept trace:abc123?
- How do string escapes differ from a regular expression literal?

## case-match-logs-007 --- Diagnostics without numeric values

**question_id:** `case-match-logs-007`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Diagnostics without numeric values**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

Require at least one nondigit. Use `^DEBUG:\D+$` with the `u` flags. The matching subset is `["DEBUG:x"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^DEBUG:\\D+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `DEBUG:x`, the engine matches the entire value. The opening anchor prevents skipping an unwanted prefix.

**Review check** — retain `DEBUG:x` as a positive fixture and `ERR:502` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept DEBUG:x?
- How do string escapes differ from a regular expression literal?

## case-match-logs-008 --- Success codes 200 or 201 with optional detail

**question_id:** `case-match-logs-008`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Success codes 200 or 201 with optional detail**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

Group the detail delimiter with the optional text. Use `^INFO:20[01](?::.*)?$` with the `u` flags. The matching subset is `["INFO:200", "INFO:201", "INFO:200:ok"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^INFO:20[01](?::.*)?$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `INFO:200`, the engine matches the entire value. The opening anchor prevents skipping an unwanted prefix.

**Review check** — retain `INFO:200` as a positive fixture and `ERR:502` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept INFO:200?
- How do string escapes differ from a regular expression literal?

## case-match-logs-009 --- Numeric code on a non-error uppercase level

**question_id:** `case-match-logs-009`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Numeric code on a non-error uppercase level**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

Eliminate error rows before matching the general shape. Use `^(?!ERR:)[A-Z]+:\d+$` with the `u` flags. The matching subset is `["WARN:42", "INFO:200", "INFO:201"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^(?!ERR:)[A-Z]+:\\d+$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `WARN:42`, the engine matches the entire value. The negative lookahead rules out a continuation without consuming it.

**Review check** — retain `WARN:42` as a positive fixture and `ERR:502` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept WARN:42?
- How do string escapes differ from a regular expression literal?

## case-match-logs-010 --- Strict three digit payload without trailing detail

**question_id:** `case-match-logs-010`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Strict three digit payload without trailing detail**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

End the match directly after the third digit. Use `:\d{3}$` with the `u` flags. The matching subset is `["ERR:502", "INFO:200", "ERR:400", "ERR:500", "INFO:201", "ERR:503", "err:405"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp(":\\d{3}$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `ERR:502`, the engine matches only `:502`. The filter still returns the whole input. Each digit escape matches one ASCII digit. A quantifier changes how many are required.

**Review check** — retain `ERR:502` as a positive fixture and `WARN:42` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept ERR:502?
- How do string escapes differ from a regular expression literal?

## case-match-logs-011 --- Only gateway failures or unavailable services

**question_id:** `case-match-logs-011`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Only gateway failures or unavailable services**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

A final character class restricts the two possible codes. Use `:50[23]$` with the `u` flags. The matching subset is `["ERR:502", "ERR:503"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp(":50[23]$", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `ERR:502`, the engine matches only `:502`. The filter still returns the whole input. The closing anchor prevents trailing text after the match.

**Review check** — retain `ERR:502` as a positive fixture and `WARN:42` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept ERR:502?
- How do string escapes differ from a regular expression literal?

## case-match-logs-012 --- Lowercase logging namespace

**question_id:** `case-match-logs-012`\
**topic_id:** `case-match-logs`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Build a JavaScript regular expression for this requirement, then list the matching entries in input order. Treat each array item as one independent value.

**Lowercase logging namespace**

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
```

**Answer**

Stop matching at the first field separator. Use `^[a-z]+:` with the `u` flags. The matching subset is `["trace:abc123", "err:405"]`.

**Real-world example** — log classification in a client-side preview.

```javascript
const inputs = ["ERR:502", "WARN:42", "INFO:200", "ERR:400", "ERR:500", "DEBUG:x", "trace:abc123", "INFO:201", "ERR:503", "WARN:", "INFO:200:ok", "err:405", "ERR:ERR"];
const rule = new RegExp("^[a-z]+:", "u");
console.log(inputs.filter(value => rule.test(value)));
```

**Match trace.** In `trace:abc123`, the engine matches only `trace:`. The filter still returns the whole input. The opening anchor prevents skipping an unwanted prefix.

**Review check** — retain `trace:abc123` as a positive fixture and `ERR:502` as a negative one. Avoid a global flag on a reused test expression because the next call could start at the previous match's end.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)
- [RegExp.prototype.test](https://tc39.es/ecma262/multipage/text-processing.html#sec-regexp.prototype.test)

**Keywords:** `JavaScript, RegExp, Log classification`

**Follow-ups:**

- Why does the expression accept trace:abc123?
- How do string escapes differ from a regular expression literal?

## case-match-logs-incident-01 --- A log parser combines two bracketed fields

**question_id:** `case-match-logs-incident-01`\
**topic_id:** `case-match-logs`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A log parser combines two bracketed fields. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```javascript
/\[(.*)\]/
```

**Answer**

**What happens.** `.*` is greedy: it matches as much as possible and then backtracks. For `[INFO] user [42] logged in`, `\[(.*)\]` captures `INFO] user [42` because it runs to the *last* `]`. Fields merge and the parser reports nonsense.

**Fix.** Stop at the first closing bracket with a negated class: `\[([^\]\r\n]*)\]`. It can't cross a `]` or a line break and doesn't need backtracking. A lazy quantifier (`\[(.*?)\]`) also works but can still cross line boundaries and backtracks more.

**Watch for.** If fields can contain escaped brackets, a regex is the wrong tool, so write a small tokenizer. Use the global flag (`matchAll`) to get every bracketed field rather than just the first. For structured logs, prefer emitting JSON so nothing needs to be parsed. The regression test: the sample line yields `INFO` as the first match, and `matchAll` yields `INFO` and `42`.

**Real-world example** — corrected fragment

```javascript
/\[([^\]\r\n]*)\]/
```

**Regression check** — Extract INFO alone from [INFO] [api]. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [ECMAScript regular expression patterns](https://tc39.es/ecma262/multipage/text-processing.html#sec-patterns)

**Keywords:** `Log classification in JavaScript, scenario, bracketed, fields`

**Follow-ups:**

- What changes if the log has escaped delimiters?
- What would a caller relying on the previous behavior need to change?
