# TOPIC --- Playwright UI tests
**topic_id:** `lab-pw-ui`
**priority:** `Strong`

## lab-pw-ui-001 --- Locate the Save button in the billing region without assuming screen order

**question_id:** `lab-pw-ui-001`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Locate the Save button in the billing region without assuming screen order. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Scoping to a named container removes ambiguity between duplicate button names and preserves the interaction when another panel moves.

**Real-world example**

```typescript
await page.getByRole('region',{name:'Billing'}).getByRole('button',{name:'Save'}).click();
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** Give two controls the same role in different regions. Scope the locator to the intended region when their accessible names also match.

**Official documentation**

- [Playwright locators](https://playwright.dev/docs/locators)

**Keywords:** `Playwright, Playwright UI tests, locators`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving locators after deployment?

## lab-pw-ui-002 --- Select the product card containing an exact heading before adding it

**question_id:** `lab-pw-ui-002`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Select the product card containing an exact heading before adding it. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The inner locator is matched relative to each candidate card and exact naming avoids selecting a different product that merely contains the same substring.

**Real-world example**

```typescript
await page.getByRole('listitem').filter({has:page.getByRole('heading',{name:'Tea',exact:true})}).getByRole('button',{name:'Add'}).click();
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** Give two controls the same role in different regions. Scope the locator to the intended region when their accessible names also match.

**Official documentation**

- [Playwright locators](https://playwright.dev/docs/locators)

**Keywords:** `Playwright, Playwright UI tests, locators`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving locators after deployment?

## lab-pw-ui-003 --- Check that a results panel eventually contains exactly five rows

**question_id:** `lab-pw-ui-003`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Check that a results panel eventually contains exactly five rows. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A retrying count assertion observes the changing list until it meets the contract. An immediate numeric count can capture a loading state and produce a flaky failure.

**Real-world example**

```typescript
await expect(page.getByTestId('results').getByRole('row')).toHaveCount(5);
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** A list may briefly contain zero items during loading. The retrying assertion waits for the required count.

**Official documentation**

- [Playwright test assertions](https://playwright.dev/docs/test-assertions)

**Keywords:** `Playwright, Playwright UI tests, test assertions`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving test assertions after deployment?

## lab-pw-ui-004 --- Verify that a live invoice status eventually reads Paid

**question_id:** `lab-pw-ui-004`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Verify that a live invoice status eventually reads Paid. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The locator assertion reads the current DOM repeatedly until the expected text appears. A sleep forces every successful run to wait without establishing that the update actually arrived.

**Real-world example**

```typescript
await expect(page.getByRole('status')).toHaveText('Paid');
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** A matching element can appear before its final label. The assertion retries the text check as the page updates.

**Official documentation**

- [Playwright test assertions](https://playwright.dev/docs/test-assertions)

**Keywords:** `Playwright, Playwright UI tests, test assertions`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving test assertions after deployment?

## lab-pw-ui-005 --- Confirm that a submit button stays disabled on an incomplete form

**question_id:** `lab-pw-ui-005`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Confirm that a submit button stays disabled on an incomplete form. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The disabled state is the observable interaction constraint. A CSS class assertion would couple the test to styling and could pass while the button remained usable.

**Real-world example**

```typescript
await expect(page.getByRole('button',{name:'Submit'})).toBeDisabled();
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** A grey button can still accept clicks. Test the disabled state that blocks interaction.

**Official documentation**

- [Playwright test assertions](https://playwright.dev/docs/test-assertions)

**Keywords:** `Playwright, Playwright UI tests, test assertions`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving test assertions after deployment?

## lab-pw-ui-006 --- Verify an icon-only action has a useful accessible label

**question_id:** `lab-pw-ui-006`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Verify an icon-only action has a useful accessible label. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The accessibility name is computed from the interface rather than the icon glyph. This assertion protects assistive technology users without depending on the SVG implementation.

**Real-world example**

```typescript
await expect(page.getByTestId('remove-item')).toHaveAccessibleName('Remove item');
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** A button containing only an icon can still have a name through its label. Inspect the accessibility tree when visible text is absent.

**Official documentation**

- [Playwright test assertions](https://playwright.dev/docs/test-assertions)

**Keywords:** `Playwright, Playwright UI tests, test assertions`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving test assertions after deployment?

## lab-pw-ui-007 --- Test that a modal overlay is gone before submitting the next step

**question_id:** `lab-pw-ui-007`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Test that a modal overlay is gone before submitting the next step. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The first assertion establishes that the blocking view is gone. A normal click also checks actionability and can expose a remaining overlay that still intercepts pointer events.

**Real-world example**

```typescript
await expect(page.getByRole('dialog')).toBeHidden();
await page.getByRole('button',{name:'Continue'}).click();
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** Give two controls the same role in different regions. Scope the locator to the intended region when their accessible names also match.

**Official documentation**

- [Playwright actionability](https://playwright.dev/docs/actionability)

**Keywords:** `Playwright, Playwright UI tests, actionability`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving actionability after deployment?

## lab-pw-ui-008 --- Interact with a payment form inside a named iframe

**question_id:** `lab-pw-ui-008`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Interact with a payment form inside a named iframe. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The outer page and frame have separate document scopes. A frame locator resolves the inner field against the embedded document rather than a similarly named field outside it.

**Real-world example**

```typescript
const frame=page.frameLocator('iframe[title="Card form"]');
await frame.getByLabel('Postal code').fill('411001');
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Worked example.** An input inside a frame belongs to a different document. Resolve the frame before looking up its label.

**Official documentation**

- [Playwright frames](https://playwright.dev/docs/frames)

**Keywords:** `Playwright, Playwright UI tests, frames`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving frames after deployment?

## lab-pw-ui-009 --- Handle a confirmation dialog while recording its text

**question_id:** `lab-pw-ui-009`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Handle a confirmation dialog while recording its text. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The listener must be registered before the triggering click and must settle the dialog. Logging it without accepting or dismissing would leave the action blocked.

**Real-world example**

```typescript
let message="";
page.once('dialog',async d=>{message=d.message();await d.accept();});
await page.getByRole('button',{name:'Confirm'}).click();
expect(message).toContain('Continue');
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** Give two controls the same role in different regions. Scope the locator to the intended region when their accessible names also match.

**Official documentation**

- [Playwright dialogs](https://playwright.dev/docs/dialogs)

**Keywords:** `Playwright, Playwright UI tests, dialogs`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving dialogs after deployment?

## lab-pw-ui-010 --- Capture a newly opened invoice window without missing a fast popup

**question_id:** `lab-pw-ui-010`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Capture a newly opened invoice window without missing a fast popup. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Arming the popup listener first avoids racing the browser event and confines the assertion to the actual child page.

**Real-world example**

```typescript
const opened=page.waitForEvent('popup');
await page.getByText('Open invoice').click();
const invoice=await opened;
await expect(invoice).toHaveTitle(/Invoice/);
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** Register the listener before triggering the action. A fast event can fire while the click promise is still pending.

**Official documentation**

- [Playwright pages](https://playwright.dev/docs/pages)

**Keywords:** `Playwright, Playwright UI tests, pages`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving pages after deployment?

## lab-pw-ui-011 --- Verify the export filename before the browser context closes

**question_id:** `lab-pw-ui-011`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Verify the export filename before the browser context closes. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Download files are tied to the context. Await the event and save a copy before teardown when downstream validations need durable access to the bytes.

**Real-world example**

```typescript
const pending=page.waitForEvent('download');
await page.getByRole('button',{name:'Export'}).click();
const file=await pending;
expect(file.suggestedFilename()).toMatch(/\.csv$/);
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** Register the listener before triggering the action. A fast event can fire while the click promise is still pending.

**Official documentation**

- [Playwright downloads](https://playwright.dev/docs/downloads)

**Keywords:** `Playwright, Playwright UI tests, downloads`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving downloads after deployment?

## lab-pw-ui-012 --- Simulate selecting an in-memory CSV instead of a machine-specific path

**question_id:** `lab-pw-ui-012`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Simulate selecting an in-memory CSV instead of a machine-specific path. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

An in-memory fixture controls the name, media type and content across environments. It also avoids assuming the developer and CI worker have the same working directory.

**Real-world example**

```typescript
await page.getByLabel('Import file').setInputFiles({name:'rows.csv',mimeType:'text/csv',buffer:Buffer.from('id\n7')});
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Worked example.** Check both the filename and uploaded bytes. The browser can submit the supplied buffer without opening a native picker.

**Official documentation**

- [Playwright input](https://playwright.dev/docs/input)

**Keywords:** `Playwright, Playwright UI tests, input`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving input after deployment?

## lab-pw-ui-013 --- Exercise a typeahead that handles one key at a time

**question_id:** `lab-pw-ui-013`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Exercise a typeahead that handles one key at a time. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Sequential key events exercise handlers that depend on individual keystrokes. A single fill operation is preferable only when the final text value is the behavior under test.

**Real-world example**

```typescript
await page.getByRole('combobox').pressSequentially('Tea');
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** Give two controls the same role in different regions. Scope the locator to the intended region when their accessible names also match.

**Official documentation**

- [Playwright input](https://playwright.dev/docs/input)

**Keywords:** `Playwright, Playwright UI tests, input`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving input after deployment?

## lab-pw-ui-014 --- Select a radio option by its visible label and assert the new state

**question_id:** `lab-pw-ui-014`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Select a radio option by its visible label and assert the new state. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Using check makes the operation idempotent and verifies the control is selectable. A blind click could toggle a checkbox away from the intended state.

**Real-world example**

```typescript
const option=page.getByLabel('Express delivery');
await option.check();
await expect(option).toBeChecked();
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Worked example.** Select a second option in the same group. The first should become unchecked automatically.

**Official documentation**

- [Playwright input](https://playwright.dev/docs/input)

**Keywords:** `Playwright, Playwright UI tests, input`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving input after deployment?

## lab-pw-ui-015 --- Select a country by visible option name while testing the submitted value

**question_id:** `lab-pw-ui-015`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Select a country by visible option name while testing the submitted value. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The text used by the customer can differ from the encoded value sent to the API. This test ensures the displayed choice maps to the correct domain code.

**Real-world example**

```typescript
const list=page.getByLabel('Country');
await list.selectOption({label:'India'});
await expect(list).toHaveValue('IN');
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Worked example.** A user may see Canada while the form submits CA. Check the stored value after selecting by label.

**Official documentation**

- [Playwright input](https://playwright.dev/docs/input)

**Keywords:** `Playwright, Playwright UI tests, input`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving input after deployment?

## lab-pw-ui-016 --- Drag a task card into the completed column and verify containment

**question_id:** `lab-pw-ui-016`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Drag a task card into the completed column and verify containment. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The gesture is a means to an outcome. A scoped assertion checks that the card actually moved instead of merely confirming that it remains visible somewhere on the board.

**Real-world example**

```typescript
await page.getByTestId('task-7').dragTo(page.getByTestId('done'));
await expect(page.getByTestId('done').getByTestId('task-7')).toBeVisible();
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** A node can exist while hidden. A visibility assertion also checks whether it has a visible layout box.

**Official documentation**

- [Playwright input](https://playwright.dev/docs/input)

**Keywords:** `Playwright, Playwright UI tests, input`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving input after deployment?

## lab-pw-ui-017 --- Compare a stable widget screenshot while hiding variable timestamps

**question_id:** `lab-pw-ui-017`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Compare a stable widget screenshot while hiding variable timestamps. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A small visual boundary limits unrelated changes and masking the volatile clock keeps the baseline focused on the widget's layout without masking the measured values.

**Real-world example**

```typescript
await expect(page.getByTestId('summary')).toHaveScreenshot('summary.png',{mask:[page.getByTestId('clock')]});
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Example walkthrough.** A moving timestamp can fail an otherwise identical comparison. Mask volatile content while keeping the layout under test.

**Official documentation**

- [Playwright test snapshots](https://playwright.dev/docs/test-snapshots)

**Keywords:** `Playwright, Playwright UI tests, test snapshots`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving test snapshots after deployment?

## lab-pw-ui-018 --- Capture an entire scrolling report for later investigation

**question_id:** `lab-pw-ui-018`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Capture an entire scrolling report for later investigation. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A full-page capture includes content beyond the viewport and the test-specific output directory prevents parallel workers from overwriting one another's evidence.

**Real-world example**

```typescript
await page.screenshot({path:testInfo.outputPath('report.png'),fullPage:true});
```

Run the test against both a successful flow and a controlled failure. Confirm that the assertion fails for the intended reason and that the locator still describes what a user sees after a harmless layout change.

**Worked example.** Put a known footer below the viewport and verify it appears in the captured image.

**Official documentation**

- [Playwright screenshots](https://playwright.dev/docs/screenshots)

**Keywords:** `Playwright, Playwright UI tests, screenshots`

**Follow-ups:**

- Which change to the user experience should deliberately break this test?
- How would you detect a regression involving screenshots after deployment?


## lab-pw-ui-incident-01 --- A Playwright check flakes on slow rendering

**question_id:** `lab-pw-ui-incident-01`\
**topic_id:** `lab-pw-ui`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A Playwright check flakes on slow rendering. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
expect(await page.getByRole('alert').isVisible()).toBe(true);
```

**Answer**

**What happens.** `locator.isVisible()` checks the page once, right now, and returns a boolean. If the alert renders 200 ms later (after an API response or animation), the check returns `false` and the test fails, but only sometimes, depending on machine speed. Wrapping a one-time check in `expect(...).toBe(true)` gives no retrying at all.

**Fix.** Use a web-first assertion: `await expect(page.getByRole('alert')).toBeVisible()`. It retries until the condition holds or the timeout (5 s by default) expires, so it waits exactly as long as needed and fails with a clear message otherwise.

**Watch for.** Never "fix" flakiness with `waitForTimeout`, which is slower and still flaky. Prefer role-based locators, which also check accessibility semantics. Assert the content too (`toHaveText`), not just visibility, so the test checks the right alert. The check: slow the API response in the test with `page.route` and assert the test still passes.

**Real-world example** — corrected fragment

```typescript
await expect(page.getByRole('alert')).toBeVisible();
```

**Regression check** — Insert the alert after a controlled response. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Playwright — assertions (auto-retrying)](https://playwright.dev/docs/test-assertions)

**Keywords:** `Playwright UI tests, scenario, slow, rendering`

**Follow-ups:**

- What changes if the alert disappears immediately?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Browser test isolation
**topic_id:** `lab-pw-data`
**priority:** `Strong`

## lab-pw-data-001 --- Stub a catalog endpoint with an empty successful response

**question_id:** `lab-pw-data-001`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Stub a catalog endpoint with an empty successful response. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Register the route before navigation so the initial load sees an empty successful catalog. Assert the empty-state view separately from the error-state view.

**Real-world example**

```typescript
await page.route('**/api/products',route=>route.fulfill({status:200,json:[]}));
await page.goto('/shop');
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Example walkthrough.** Inspect the request matched by the route. An overly broad mock can make unrelated operations appear successful.

**Official documentation**

- [Playwright mock](https://playwright.dev/docs/mock)

**Keywords:** `Playwright, Browser test isolation, mock`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving mock after deployment?

## lab-pw-data-002 --- Modify one property of a real backend response in a browser test

**question_id:** `lab-pw-data-002`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Modify one property of a real backend response in a browser test. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Fetching through the route obtains the original response and fulfilling it with a modified JSON body isolates the out-of-stock case while retaining other server behavior.

**Real-world example**

```typescript
await page.route('**/api/item',async route=>{const res=await route.fetch();const item=await res.json();await route.fulfill({response:res,json:{...item,stock:0}});});
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Example walkthrough.** Inspect the request matched by the route. An overly broad mock can make unrelated operations appear successful.

**Official documentation**

- [Playwright mock](https://playwright.dev/docs/mock)

**Keywords:** `Playwright, Browser test isolation, mock`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving mock after deployment?

## lab-pw-data-003 --- Test a failed transport separately from an HTTP error response

**question_id:** `lab-pw-data-003`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Test a failed transport separately from an HTTP error response. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Aborting simulates a network failure without a usable HTTP status. A fulfilled 500 response exercises a different application path because the transport still delivered headers and a body.

**Real-world example**

```typescript
await page.route('**/api/prices',route=>route.abort('connectionfailed'));
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Worked example.** A rejected connection supplies no HTTP status. A server returning 500 still completed the HTTP exchange.

**Official documentation**

- [Playwright network](https://playwright.dev/docs/network)

**Keywords:** `Playwright, Browser test isolation, network`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving network after deployment?

## lab-pw-data-004 --- Wait for the correct save response when a background poll uses the same URL

**question_id:** `lab-pw-data-004`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Wait for the correct save response when a background poll uses the same URL. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Matching both the path and request method prevents a successful background GET from satisfying the write assertion before the PUT finishes.

**Real-world example**

```typescript
const saved=page.waitForResponse(r=>r.url().endsWith('/draft') && r.request().method()==='PUT');
await page.getByText('Save').click();
expect((await saved).ok()).toBe(true);
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Example walkthrough.** Start waiting before the action and match the intended request. A successful background request must not satisfy the assertion.

**Official documentation**

- [Playwright network](https://playwright.dev/docs/network)

**Keywords:** `Playwright, Browser test isolation, network`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving network after deployment?

## lab-pw-data-005 --- Intercept requests from a popup that opens during navigation

**question_id:** `lab-pw-data-005`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Intercept requests from a popup that opens during navigation. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Context-level interception covers pages created after registration, including a popup's earliest requests that might occur before a page-level handler could be attached.

**Real-world example**

```typescript
await context.route('**/api/banner',route=>route.fulfill({json:{visible:false}}));
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Example walkthrough.** Inspect the request matched by the route. An overly broad mock can make unrelated operations appear successful.

**Official documentation**

- [Playwright network](https://playwright.dev/docs/network)

**Keywords:** `Playwright, Browser test isolation, network`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving network after deployment?

## lab-pw-data-006 --- Diagnose missing request events when a service worker returns cached data

**question_id:** `lab-pw-data-006`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Diagnose missing request events when a service worker returns cached data. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Blocking service workers in an isolated test can reveal network calls otherwise handled by a worker. Keep separate coverage with workers enabled for actual offline behavior.

**Real-world example**

```typescript
const ctx=await browser.newContext({serviceWorkers:'block'});
const page=await ctx.newPage();
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Example walkthrough.** Open a second page in the original context and compare it with the new context. Pages in one context share cookies.

**Official documentation**

- [Playwright service workers](https://playwright.dev/docs/service-workers)

**Keywords:** `Playwright, Browser test isolation, service workers`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving service workers after deployment?

## lab-pw-data-007 --- Simulate two independent shoppers in the same browser process

**question_id:** `lab-pw-data-007`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Simulate two independent shoppers in the same browser process. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Separate browser contexts isolate cookies and local storage. Multiple pages in a single context could share authentication state and invalidate a cross-account scenario.

**Real-world example**

```typescript
const a=await browser.newContext();
const b=await browser.newContext();
const buyer=await a.newPage();
const seller=await b.newPage();
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Example walkthrough.** Open a second page in the original context and compare it with the new context. Pages in one context share cookies.

**Official documentation**

- [Playwright browser contexts](https://playwright.dev/docs/browser-contexts)

**Keywords:** `Playwright, Browser test isolation, browser contexts`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving browser contexts after deployment?

## lab-pw-data-008 --- Initialize a local order fixture through the API before opening the page

**question_id:** `lab-pw-data-008`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Initialize a local order fixture through the API before opening the page. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

API setup makes the test independent of unrelated creation screens. A test-only fixture endpoint and unique returned identifier keep parallel scenarios from sharing records.

**Real-world example**

```typescript
const response=await request.post('/api/test/orders',{data:{items:[]}});
expect(response.ok()).toBeTruthy();
const order=await response.json();
await page.goto('/orders/'+order.id);
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Worked example.** Create a known order through the fixture and open its returned ID. This isolates the detail test from form entry.

**Official documentation**

- [Playwright api testing](https://playwright.dev/docs/api-testing)

**Keywords:** `Playwright, Browser test isolation, api testing`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving api testing after deployment?

## lab-pw-data-009 --- Check an API using the signed-in page's existing cookie context

**question_id:** `lab-pw-data-009`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Check an API using the signed-in page's existing cookie context. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The request context associated with a page shares its browser context's cookie storage. A separately created API request context would need its own authentication setup.

**Real-world example**

```typescript
const result=await page.request.get('/api/me');
expect(result.status()).toBe(200);
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Worked example.** Compare the identity returned to the page request with the signed-in user. An independent request context may lack those cookies.

**Official documentation**

- [Playwright api testing](https://playwright.dev/docs/api-testing)

**Keywords:** `Playwright, Browser test isolation, api testing`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving api testing after deployment?

## lab-pw-data-010 --- Verify a regional display using a controlled locale and time zone

**question_id:** `lab-pw-data-010`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Verify a regional display using a controlled locale and time zone. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Both inputs affect date and number rendering independently. Explicit values make the fixture reproducible when CI runs in a different time zone or default locale.

**Real-world example**

```typescript
const c=await browser.newContext({locale:'en-IN',timezoneId:'Asia/Kolkata'});
const p=await c.newPage();
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Example walkthrough.** Open a second page in the original context and compare it with the new context. Pages in one context share cookies.

**Official documentation**

- [Playwright emulation](https://playwright.dev/docs/emulation)

**Keywords:** `Playwright, Browser test isolation, emulation`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving emulation after deployment?

## lab-pw-data-011 --- Exercise a layout for users who prefer less animation

**question_id:** `lab-pw-data-011`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Exercise a layout for users who prefer less animation. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Media emulation changes the browser preference observed by CSS and application code. Verify both the absence of avoidable motion and the ability to complete the same interaction.

**Real-world example**

```typescript
await page.emulateMedia({reducedMotion:'reduce'});
await page.goto('/gallery');
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Worked example.** Emulate reduced motion before navigation so the first render uses the intended media query.

**Official documentation**

- [Playwright emulation](https://playwright.dev/docs/emulation)

**Keywords:** `Playwright, Browser test isolation, emulation`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving emulation after deployment?

## lab-pw-data-012 --- Freeze wall-clock dates without pausing interval callbacks

**question_id:** `lab-pw-data-012`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Freeze wall-clock dates without pausing interval callbacks. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A fixed date controls what date reads return while ordinary timers can continue. Use a fully installed clock when the test must also control timer scheduling.

**Real-world example**

```typescript
await page.clock.setFixedTime(new Date('2026-01-01T00:00:00Z'));
await page.goto('/calendar');
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Example walkthrough.** The displayed date can stay fixed while real timers continue. Test a date-dependent label independently of timer scheduling.

**Official documentation**

- [Playwright clock](https://playwright.dev/docs/clock)

**Keywords:** `Playwright, Browser test isolation, clock`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving clock after deployment?

## lab-pw-data-013 --- Advance a timed autosave deterministically without a wall-clock sleep

**question_id:** `lab-pw-data-013`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Advance a timed autosave deterministically without a wall-clock sleep. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Install the virtual clock before application timers are created and run it through the debounce period. Network completion still requires a separate observable assertion.

**Real-world example**

```typescript
await page.clock.install();
await page.goto('/edit');
await page.getByLabel('Title').fill('Draft');
await page.clock.runFor(5000);
```

Use a fresh browser context and a controlled local test endpoint. Assert the user-visible result as well as the recorded request so a stub cannot accidentally mask a broken integration.

**Example walkthrough.** Advancing the test clock executes due callbacks. Check immediately before and after the deadline to catch an early trigger.

**Official documentation**

- [Playwright clock](https://playwright.dev/docs/clock)

**Keywords:** `Playwright, Browser test isolation, clock`

**Follow-ups:**

- Which real integration risk remains after this isolated test passes?
- How would you detect a regression involving clock after deployment?


## lab-pw-data-incident-01 --- Parallel browser tests overwrite one account

**question_id:** `lab-pw-data-incident-01`\
**topic_id:** `lab-pw-data`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Parallel browser tests overwrite one account. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
const email='test@example.org';
```

**Answer**

**What happens.** Playwright gives each test its own browser context (separate cookies and storage), but all tests talk to the same backend. With parallel workers, two tests sign in as `test@example.org` and change the same account's data at the same time, so assertions see each other's changes and fail at random.

**Fix.** Give each test its own data: create a unique account (`crypto.randomUUID() + '@example.org'`) through the API in a fixture before the test, and delete it afterwards. Playwright fixtures (`test.extend`) make this reusable, and `testInfo.workerIndex` helps when you need a stable per-worker account.

**Watch for.** Creating data through the UI is slow, so seed through an API or database helper. Clean up even when a test fails (fixture teardown runs anyway). If a test truly needs shared state, mark that file `test.describe.configure({ mode: 'serial' })` rather than making the whole suite serial. The check: run the suite with `--repeat-each=5 --workers=4` and confirm it's stable.

**Real-world example** — corrected fragment

```typescript
const email=crypto.randomUUID()+'@example.org';
```

**Regression check** — Run two workers updating different profiles. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Playwright — test fixtures](https://playwright.dev/docs/test-fixtures)
- [Playwright — parallelism](https://playwright.dev/docs/test-parallel)

**Keywords:** `Browser test isolation, scenario, overwrite, account`

**Follow-ups:**

- What changes if a worker retries an interrupted test?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Test runner configuration
**topic_id:** `lab-pw-run`
**priority:** `Strong`

## lab-pw-run-001 --- Collect traces only when a failed test is retried

**question_id:** `lab-pw-run-001`\
**topic_id:** `lab-pw-run`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Collect traces only when a failed test is retried. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The first retry captures the trace and passing first attempts avoid recording overhead. Without retries this mode has no opportunity to produce a trace.

**Real-world example**

```typescript
export default defineConfig({retries:1,use:{trace:'on-first-retry'}});
```

Confirm the effective configuration in a small CI run. Include one intentional failure on a throwaway branch and inspect the resulting diagnostics and retry behavior before adopting the setting globally.

**Worked example.** Compare a clean pass with a retry. Only the selected retry should incur trace collection.

**Official documentation**

- [Playwright trace viewer](https://playwright.dev/docs/trace-viewer)

**Keywords:** `Playwright, Test runner configuration, trace viewer`

**Follow-ups:**

- What overhead does this choice introduce on a fully parallel suite?
- How would you detect a regression involving trace viewer after deployment?

## lab-pw-run-002 --- Use a short UI assertion timeout inside a longer workflow

**question_id:** `lab-pw-run-002`\
**topic_id:** `lab-pw-run`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Use a short UI assertion timeout inside a longer workflow. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The test budget covers the overall workflow while the expectation budget limits an individual auto-retrying assertion. Raising one does not automatically increase the other.

**Real-world example**

```typescript
export default defineConfig({timeout:60000,expect:{timeout:4000}});
```

Confirm the effective configuration in a small CI run. Include one intentional failure on a throwaway branch and inspect the resulting diagnostics and retry behavior before adopting the setting globally.

**Worked example.** A missing label should fail within the assertion budget even if the overall test has time left.

**Official documentation**

- [Playwright test timeouts](https://playwright.dev/docs/test-timeouts)

**Keywords:** `Playwright, Test runner configuration, test timeouts`

**Follow-ups:**

- What overhead does this choice introduce on a fully parallel suite?
- How would you detect a regression involving test timeouts after deployment?

## lab-pw-run-003 --- Give a slow setup fixture its own time budget

**question_id:** `lab-pw-run-003`\
**topic_id:** `lab-pw-run`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Give a slow setup fixture its own time budget. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A dedicated fixture timeout isolates expensive setup from ordinary test actions. Scope the fixture carefully and provide cleanup for resources created before a failure.

**Real-world example**

```typescript
const test=base.extend<{seed:string}>({seed:[async({},use)=>{await use(await createSeed());},{timeout:90000}]});
```

Confirm the effective configuration in a small CI run. Include one intentional failure on a throwaway branch and inspect the resulting diagnostics and retry behavior before adopting the setting globally.

**Worked example.** Measure setup separately so a slow fixture does not grant every interaction the same extended wait.

**Official documentation**

- [Playwright test fixtures](https://playwright.dev/docs/test-fixtures)

**Keywords:** `Playwright, Test runner configuration, test fixtures`

**Follow-ups:**

- What overhead does this choice introduce on a fully parallel suite?
- How would you detect a regression involving test fixtures after deployment?

## lab-pw-run-004 --- Ensure authentication setup runs before browser-specific projects

**question_id:** `lab-pw-run-004`\
**topic_id:** `lab-pw-run`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Ensure authentication setup runs before browser-specific projects. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A project dependency makes setup a visible prerequisite with reporting and ordering. Keep the setup test excluded from the dependent project's ordinary matching patterns.

**Real-world example**

```typescript
export default defineConfig({projects:[{name:'setup',testMatch:/auth.setup.ts/},{name:'chromium',dependencies:['setup'],testIgnore:/auth.setup.ts/}]});
```

Confirm the effective configuration in a small CI run. Include one intentional failure on a throwaway branch and inspect the resulting diagnostics and retry behavior before adopting the setting globally.

**Worked example.** Fail the authentication setup deliberately. Dependent browser tests should never start with an invalid session.

**Official documentation**

- [Playwright test projects](https://playwright.dev/docs/test-projects)

**Keywords:** `Playwright, Test runner configuration, test projects`

**Follow-ups:**

- What overhead does this choice introduce on a fully parallel suite?
- How would you detect a regression involving test projects after deployment?

## lab-pw-run-005 --- Distribute one large test file across CI shards more evenly

**question_id:** `lab-pw-run-005`\
**topic_id:** `lab-pw-run`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Distribute one large test file across CI shards more evenly. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Fully parallel execution lets sharding distribute individual tests more evenly. First eliminate shared state and ordering assumptions because tests in one file may now run concurrently.

**Real-world example**

```typescript
export default defineConfig({fullyParallel:true});
```

Confirm the effective configuration in a small CI run. Include one intentional failure on a throwaway branch and inspect the resulting diagnostics and retry behavior before adopting the setting globally.

**Worked example.** Compare shard test lists. Their union should cover the file and no test should appear twice.

**Official documentation**

- [Playwright test sharding](https://playwright.dev/docs/test-sharding)

**Keywords:** `Playwright, Test runner configuration, test sharding`

**Follow-ups:**

- What overhead does this choice introduce on a fully parallel suite?
- How would you detect a regression involving test sharding after deployment?

## lab-pw-run-006 --- Distinguish an intermittent pass from a clean pass in a retried run

**question_id:** `lab-pw-run-006`\
**topic_id:** `lab-pw-run`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Distinguish an intermittent pass from a clean pass in a retried run. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Playwright distinguishes a flaky pass after a failure from a first-attempt pass. Record retry counts as a quality signal and investigate the underlying isolation or timing issue.

**Real-world example**

```typescript
test('inventory',async({page},info)=>{if(info.retry>0) await recordRetry(info.retry); await checkStock(page);});
```

Confirm the effective configuration in a small CI run. Include one intentional failure on a throwaway branch and inspect the resulting diagnostics and retry behavior before adopting the setting globally.

**Worked example.** Keep the first failure alongside the retry. A retry that passes still identifies an unstable test.

**Official documentation**

- [Playwright test retries](https://playwright.dev/docs/test-retries)

**Keywords:** `Playwright, Test runner configuration, test retries`

**Follow-ups:**

- What overhead does this choice introduce on a fully parallel suite?
- How would you detect a regression involving test retries after deployment?

## lab-pw-run-007 --- Force independent browser projects to use the same local application URL

**question_id:** `lab-pw-run-007`\
**topic_id:** `lab-pw-run`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Force independent browser projects to use the same local application URL. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A shared base URL keeps relative navigations consistent across projects. Each project can still override device settings without embedding environment-specific hosts in every test.

**Real-world example**

```typescript
export default defineConfig({use:{baseURL:'http://127.0.0.1:4200'},projects:[{name:'desktop'},{name:'mobile'}]});
```

Confirm the effective configuration in a small CI run. Include one intentional failure on a throwaway branch and inspect the resulting diagnostics and retry behavior before adopting the setting globally.

**Worked example.** Run the projects concurrently with distinct state files and verify that each opens the intended account.

**Official documentation**

- [Playwright test configuration](https://playwright.dev/docs/test-configuration)

**Keywords:** `Playwright, Test runner configuration, test configuration`

**Follow-ups:**

- What overhead does this choice introduce on a fully parallel suite?
- How would you detect a regression involving test configuration after deployment?

## lab-pw-run-008 --- Limit workers when each browser process competes for the same constrained runner

**question_id:** `lab-pw-run-008`\
**topic_id:** `lab-pw-run`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Limit workers when each browser process competes for the same constrained runner. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The worker setting caps parallel processes and can reduce resource starvation. Compare total runtime and flakiness across multiple runs before selecting a higher concurrency level.

**Real-world example**

```typescript
export default defineConfig({workers:2});
```

Confirm the effective configuration in a small CI run. Include one intentional failure on a throwaway branch and inspect the resulting diagnostics and retry behavior before adopting the setting globally.

**Worked example.** At 500 MB per worker, six workers already need about 3 GB before the runner and application.

**Official documentation**

- [Playwright test parallel](https://playwright.dev/docs/test-parallel)

**Keywords:** `Playwright, Test runner configuration, test parallel`

**Follow-ups:**

- What overhead does this choice introduce on a fully parallel suite?
- How would you detect a regression involving test parallel after deployment?


## lab-pw-run-incident-01 --- CI hides an intermittent checkout failure

**question_id:** `lab-pw-run-incident-01`\
**topic_id:** `lab-pw-run`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

CI hides an intermittent checkout failure. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
retries:3
```

**Answer**

**What happens.** With `retries: 3`, a test that fails on its first attempt and passes on a retry counts as passed, and CI is green. The intermittent checkout failure, which may be a real race condition that customers hit, is hidden, and without traces there's no evidence of what happened on the failed attempt.

**Fix.** Keep retries if you need them, but record evidence and report flakiness. Set `use: { trace: 'retain-on-failure' }` (or `'on-first-retry'`), along with screenshots and video on failure, and upload the report as a CI artifact. Playwright's report marks tests that needed a retry as *flaky*, so track that count and treat a flaky checkout test as a bug to investigate.

**Watch for.** Some teams fail the build on flaky tests in critical areas, or set `retries: 0` locally. The trace viewer shows actions, network calls and DOM snapshots for the failed attempt, which is usually enough to find the race. The check: force a first-attempt failure and assert the CI artifact contains a trace and the report lists the test as flaky.

**Real-world example** — corrected fragment

```typescript
use:{trace:'retain-on-failure'}
```

**Regression check** — Force a first-attempt failure and inspect artifacts. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Playwright — trace viewer](https://playwright.dev/docs/trace-viewer)
- [Playwright — retries](https://playwright.dev/docs/test-retries)

**Keywords:** `Test runner configuration, scenario, checkout, failure`

**Follow-ups:**

- What changes if traces may contain customer data?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- .NET test execution
**topic_id:** `lab-dotnet-tests`
**priority:** `Strong`

## lab-dotnet-tests-001 --- Reproduce only one suite by a fragment of its fully qualified name

**question_id:** `lab-dotnet-tests-001`\
**topic_id:** `lab-dotnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Reproduce only one suite by a fragment of its fully qualified name. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The contains operator matches a substring of each qualified test name. Check the selected count because another class or namespace can contain the same fragment.

**Real-world example**

```bash
dotnet test --filter "FullyQualifiedName~PaymentTests"
```

Run the command in a disposable checkout with restored test dependencies and the VSTest runner. Verify the discovered and executed counts as well as the exit code before relying on it in CI.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [Microsoft Learn — Selective unit tests](https://learn.microsoft.com/en-us/dotnet/core/testing/selective-unit-tests)

**Keywords:** `Microsoft Learn, .NET test execution, selective unit tests`

**Follow-ups:**

- How would you make the pipeline fail when the intended test set is empty?
- How would you detect a regression involving selective unit tests after deployment?

## lab-dotnet-tests-002 --- Select only xUnit scenarios with two required traits

**question_id:** `lab-dotnet-tests-002`\
**topic_id:** `lab-dotnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Select only xUnit scenarios with two required traits. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The conjunction requires both traits to be exposed by the test adapter. Quote the expression so the shell passes the ampersand to the runner rather than interpreting it.

**Real-world example**

```bash
dotnet test --filter "Category=Integration&Area=Orders"
```

Run the command in a disposable checkout with restored test dependencies and the VSTest runner. Verify the discovered and executed counts as well as the exit code before relying on it in CI.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [Microsoft Learn — Selective unit tests](https://learn.microsoft.com/en-us/dotnet/core/testing/selective-unit-tests)

**Keywords:** `Microsoft Learn, .NET test execution, selective unit tests`

**Follow-ups:**

- How would you make the pipeline fail when the intended test set is empty?
- How would you detect a regression involving selective unit tests after deployment?

## lab-dotnet-tests-003 --- Keep a separate test result file for each target framework

**question_id:** `lab-dotnet-tests-003`\
**topic_id:** `lab-dotnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Keep a separate test result file for each target framework. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A prefix lets the TRX logger generate target-specific names. A single fixed filename can be overwritten when a multi-targeted project executes several framework runs.

**Real-world example**

```bash
dotnet test --logger "trx;LogFilePrefix=results"
```

Run the command in a disposable checkout with restored test dependencies and the VSTest runner. Verify the discovered and executed counts as well as the exit code before relying on it in CI.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [Microsoft Learn — Dotnet test vstest](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test-vstest)

**Keywords:** `Microsoft Learn, .NET test execution, dotnet test vstest`

**Follow-ups:**

- How would you make the pipeline fail when the intended test set is empty?
- How would you detect a regression involving dotnet test vstest after deployment?

## lab-dotnet-tests-004 --- Collect evidence about the last active test before a test host crash

**question_id:** `lab-dotnet-tests-004`\
**topic_id:** `lab-dotnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Collect evidence about the last active test before a test host crash. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Blame mode records test execution order when the host crashes. The final entry is a useful lead but parallel execution and earlier shared state mean it is not proof of causation.

**Real-world example**

```bash
dotnet test --blame
```

Run the command in a disposable checkout with restored test dependencies and the VSTest runner. Verify the discovered and executed counts as well as the exit code before relying on it in CI.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [Microsoft Learn — Dotnet test vstest](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test-vstest)

**Keywords:** `Microsoft Learn, .NET test execution, dotnet test vstest`

**Follow-ups:**

- How would you make the pipeline fail when the intended test set is empty?
- How would you detect a regression involving dotnet test vstest after deployment?

## lab-dotnet-tests-005 --- Capture a diagnostic dump for a hanging test host

**question_id:** `lab-dotnet-tests-005`\
**topic_id:** `lab-dotnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Capture a diagnostic dump for a hanging test host. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

The hang threshold bounds an unresponsive run and can capture diagnostic state before termination. Choose a threshold above normal test duration and restrict access to dump artifacts.

**Real-world example**

```bash
dotnet test --blame-hang --blame-hang-timeout 2m
```

Run the command in a disposable checkout with restored test dependencies and the VSTest runner. Verify the discovered and executed counts as well as the exit code before relying on it in CI.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [Microsoft Learn — Dotnet test vstest](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test-vstest)

**Keywords:** `Microsoft Learn, .NET test execution, dotnet test vstest`

**Follow-ups:**

- How would you make the pipeline fail when the intended test set is empty?
- How would you detect a regression involving dotnet test vstest after deployment?

## lab-dotnet-tests-006 --- Check test discovery without running application fixtures

**question_id:** `lab-dotnet-tests-006`\
**topic_id:** `lab-dotnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Check test discovery without running application fixtures. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Discovery lists tests visible to the installed adapter and is useful for diagnosing an unexpected zero-test run. It cannot establish that setup, test bodies or teardown will succeed.

**Real-world example**

```bash
dotnet test --list-tests
```

Run the command in a disposable checkout with restored test dependencies and the VSTest runner. Verify the discovered and executed counts as well as the exit code before relying on it in CI.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [Microsoft Learn — Dotnet test vstest](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test-vstest)

**Keywords:** `Microsoft Learn, .NET test execution, dotnet test vstest`

**Follow-ups:**

- How would you make the pipeline fail when the intended test set is empty?
- How would you detect a regression involving dotnet test vstest after deployment?

## lab-dotnet-tests-007 --- Run only the .NET 10 target of a multi-targeted project

**question_id:** `lab-dotnet-tests-007`\
**topic_id:** `lab-dotnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Run only the .NET 10 target of a multi-targeted project. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Select an existing target framework to isolate runtime-specific behavior. This narrows test execution without altering the project's other supported build targets.

**Real-world example**

```bash
dotnet test --framework net10.0
```

Run the command in a disposable checkout with restored test dependencies and the VSTest runner. Verify the discovered and executed counts as well as the exit code before relying on it in CI.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [Microsoft Learn — Dotnet test vstest](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test-vstest)

**Keywords:** `Microsoft Learn, .NET test execution, dotnet test vstest`

**Follow-ups:**

- How would you make the pipeline fail when the intended test set is empty?
- How would you detect a regression involving dotnet test vstest after deployment?

## lab-dotnet-tests-008 --- Collect cross-platform line coverage for an existing xUnit test project

**question_id:** `lab-dotnet-tests-008`\
**topic_id:** `lab-dotnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Collect cross-platform line coverage for an existing xUnit test project. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

With the Coverlet collector installed, the runner writes coverage data under test results. Inspect the included assemblies and branches before treating line coverage as evidence of meaningful assertions.

**Real-world example**

```bash
dotnet test --collect:"XPlat Code Coverage"
```

Run the command in a disposable checkout with restored test dependencies and the VSTest runner. Verify the discovered and executed counts as well as the exit code before relying on it in CI.

**Example walkthrough.** test A green run with zero discovered tests supplies no evidence about the change. Check discovery and the executed count.

**Official documentation**

- [Microsoft Learn — Unit testing code coverage](https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-code-coverage)

**Keywords:** `Microsoft Learn, .NET test execution, unit testing code coverage`

**Follow-ups:**

- How would you make the pipeline fail when the intended test set is empty?
- How would you detect a regression involving unit testing code coverage after deployment?


## lab-dotnet-tests-incident-01 --- A CI filter silently excludes regression tests

**question_id:** `lab-dotnet-tests-incident-01`\
**topic_id:** `lab-dotnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A CI filter silently excludes regression tests. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```text
dotnet test --filter Category=Smoke
```

**Answer**

**What happens.** The CI step filters on `Category=Smoke`, but this project's xUnit tests are marked with `[Trait("Suite", "Smoke")]`. The filter matches nothing, `dotnet test` runs zero tests, and the step still succeeds. Regression tests stop running and nobody notices.

**Fix.** Filter on the trait the tests actually use: `dotnet test --filter Suite=Smoke`. Then make "zero tests" a failure: check the TRX or console summary for the total count and fail the step if it is 0 (or below an expected minimum).

**Watch for.** Trait names are case-sensitive in some adapters, and other frameworks use different names (`TestCategory` in MSTest, `Category` in NUnit). Keep the filter in one shared script. In newer `dotnet test` versions on Microsoft.Testing.Platform, `--minimum-expected-tests` does the count check for you. The verification: run the CI command and assert the discovered count matches the number of smoke tests in the code.

**Real-world example** — corrected fragment

```text
dotnet test --filter Suite=Smoke
```

**Regression check** — List selected tests and check the known regression name. Start with the smallest input that exposes the difference. Run the same fixture before and after the change and assert the observable result. Add a nearby valid case to catch fixes that simply reject all inputs.

**Official documentation**

- [Run selected unit tests (dotnet test --filter)](https://learn.microsoft.com/en-us/dotnet/core/testing/selective-unit-tests)

**Keywords:** `.NET test execution, scenario, regression, tests`

**Follow-ups:**

- What changes if the CI adapter changes?
- What would a caller relying on the previous behavior need to change?

# TOPIC --- ASP.NET integration fixtures
**topic_id:** `lab-aspnet-tests`
**priority:** `Strong`

## lab-aspnet-tests-001 --- Observe an initial redirect before the integration client follows it

**question_id:** `lab-aspnet-tests-001`\
**topic_id:** `lab-aspnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Observe an initial redirect before the integration client follows it. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Automatic redirection can hide the status and Location of the first response. Inspect both directly to distinguish a redirect contract from the successful page reached afterward.

**Real-world example**

```csharp
using var client=factory.CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect=false });
```

Use WebApplicationFactory with test-only configuration and isolated storage. Assert the raw response and the persisted effect independently so a successful status cannot conceal an incorrect write.

**Example walkthrough.** Send the request through the test host. Routing and middleware can reject it before the handler runs.

**Official documentation**

- [ASP.NET Core integration testing](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests)

**Keywords:** `Microsoft Learn, ASP.NET integration fixtures, integration tests`

**Follow-ups:**

- How would parallel test runs avoid sharing application state?
- How would you detect a regression involving integration tests after deployment?

## lab-aspnet-tests-002 --- Replace a notification sender for only one test host

**question_id:** `lab-aspnet-tests-002`\
**topic_id:** `lab-aspnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Replace a notification sender for only one test host. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

A derived factory isolates the override from the shared factory. A single-service resolution uses the last registration, so remove prior descriptors explicitly if the application resolves an enumerable.

**Real-world example**

```csharp
using var scoped=factory.WithWebHostBuilder(b=>b.ConfigureTestServices(s=>s.AddSingleton<INotifier>(fake)));
```

Use WebApplicationFactory with test-only configuration and isolated storage. Assert the raw response and the persisted effect independently so a successful status cannot conceal an incorrect write.

**Example walkthrough.** Two requests can reach the same instance at once. Mutable per-request fields would let one request affect the other.

**Official documentation**

- [ASP.NET Core integration testing](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests)

**Keywords:** `Microsoft Learn, ASP.NET integration fixtures, integration tests`

**Follow-ups:**

- How would parallel test runs avoid sharing application state?
- How would you detect a regression involving integration tests after deployment?

## lab-aspnet-tests-003 --- Verify a protected endpoint with a client that forgets cookies between calls

**question_id:** `lab-aspnet-tests-003`\
**topic_id:** `lab-aspnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Verify a protected endpoint with a client that forgets cookies between calls. What would you change or configure? Give a concrete example and explain the behavior you would verify.

**Answer**

Disabling automatic cookie handling prevents an earlier sign-in response from silently authenticating a later request. Verify the resulting unauthorized response separately from ordinary signed-in behavior.

**Real-world example**

```csharp
using var client=factory.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies=false, AllowAutoRedirect=false });
```

Use WebApplicationFactory with test-only configuration and isolated storage. Assert the raw response and the persisted effect independently so a successful status cannot conceal an incorrect write.

**Example walkthrough.** Send the request through the test host. Routing and middleware can reject it before the handler runs.

**Official documentation**

- [ASP.NET Core integration testing](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests)

**Keywords:** `Microsoft Learn, ASP.NET integration fixtures, integration tests`

**Follow-ups:**

- How would parallel test runs avoid sharing application state?
- How would you detect a regression involving integration tests after deployment?

## lab-aspnet-tests-incident-01 --- An integration test mistakes a login page for success

**question_id:** `lab-aspnet-tests-incident-01`\
**topic_id:** `lab-aspnet-tests`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An integration test mistakes a login page for success. Explain the failing case, correct the fragment and give a regression test with a specific assertion.

```csharp
var client=factory.CreateClient();
```

**Answer**

**What happens.** The test calls a protected page without signing in and expects a 401 or a redirect. But `WebApplicationFactory.CreateClient()` follows redirects by default: the cookie handler redirects to `/Account/Login`, the client follows it, the login page returns 200, and the test sees "success" even though the user was rejected.

**Fix.** Create the client with `AllowAutoRedirect = false` and assert the first response: `302` with a `Location` that points to the login page for browser routes, or `401` for API routes (which should not redirect at all). For tests of the authenticated path, add a test authentication handler rather than relying on real sign-in.

**Watch for.** API endpoints that redirect to a login page instead of returning 401 are a common bug in themselves, so configure `OnRedirectToLogin` to return 401 for `/api` paths. The regression test: an anonymous request to `/admin` returns 302 to `/Account/Login`, and to `/api/admin` returns 401.

**Real-world example** — corrected fragment

```csharp
var client=factory.CreateClient(new WebApplicationFactoryClientOptions{AllowAutoRedirect=false});
```

**Regression check** — Request a protected page anonymously and verify the login location.

**Official documentation**

- [ASP.NET Core integration testing](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests)

**Keywords:** `ASP.NET integration fixtures, scenario, page, success`

**Follow-ups:**

- What changes if the API challenge should return 401?
- What would a caller relying on the previous behavior need to change?
