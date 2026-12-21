# TOPIC --- Editing and form events
**topic_id:** `case-ui-edit`
**priority:** `Strong`

## case-ui-edit-001 --- Intercept an edit before the browser updates the field

**question_id:** `case-ui-edit-001`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Intercept an edit before the browser updates the field. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `beforeinput` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `InputEvent`. The property `event.inputType` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: InputEvent) => console.log(event.inputType);
  target.addEventListener("beforeinput", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("beforeinput", listener);
}
```

**Walkthrough.** Typing a letter fires this before the field changes. Read the old value here and the updated value in input. Some edits cannot be cancelled. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, beforeinput, InputEvent, TypeScript`

**Follow-ups:**

- What does event.inputType tell the handler?
- How would you test unmounting before the next beforeinput event?

## case-ui-edit-002 --- Mirror a user edit as the value changes

**question_id:** `case-ui-edit-002`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Mirror a user edit as the value changes. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `input` on `HTMLInputElement`. The TypeScript DOM event map in TypeScript 5.9 and earlier (the version this application's Angular frontend uses) associates that key with `Event`; TypeScript 6.0 changed it to `InputEvent`, which adds `inputType` and `data`.

Typing the listener parameter as `Event` compiles on both, and the property `event.type` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("input", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("input", listener);
}
```

**Walkthrough.** Type two letters without leaving the field. Watch the value grow twice before a blur can commit the edit. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, input, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next input event?

## case-ui-edit-003 --- React to a committed field change

**question_id:** `case-ui-edit-003`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

React to a committed field change. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `change` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("change", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("change", listener);
}
```

**Walkthrough.** In a text field, edit the value and tab away. A checkbox commits on toggle, so it need not wait for blur. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, change, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next change event?

## case-ui-edit-004 --- Highlight a field that fails native constraint validation

**question_id:** `case-ui-edit-004`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Highlight a field that fails native constraint validation. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `invalid` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("invalid", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("invalid", listener);
}
```

**Walkthrough.** Leave a required input empty and request validation. This fires on the invalid control and does not bubble to the form. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, invalid, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next invalid event?

## case-ui-edit-005 --- Display actions when text is selected in a field

**question_id:** `case-ui-edit-005`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Display actions when text is selected in a field. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `select` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("select", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("select", listener);
}
```

**Walkthrough.** Select part of the text without typing. The selection range changes while the field value stays the same. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, select, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next select event?

## case-ui-edit-006 --- Begin field-specific help on focus

**question_id:** `case-ui-edit-006`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Begin field-specific help on focus. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `focus` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `FocusEvent`. The property `event.relatedTarget` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: FocusEvent) => console.log(event.relatedTarget);
  target.addEventListener("focus", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("focus", listener);
}
```

**Walkthrough.** Focus a field without editing it. Focus describes the active control and says nothing about whether its value changed. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, focus, FocusEvent, TypeScript`

**Follow-ups:**

- What does event.relatedTarget tell the handler?
- How would you test unmounting before the next focus event?

## case-ui-edit-007 --- End a field editing session on focus loss

**question_id:** `case-ui-edit-007`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

End a field editing session on focus loss. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `blur` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `FocusEvent`. The property `event.relatedTarget` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: FocusEvent) => console.log(event.relatedTarget);
  target.addEventListener("blur", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("blur", listener);
}
```

**Walkthrough.** Tab away without typing. Losing focus alone cannot prove the field needs saving. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, blur, FocusEvent, TypeScript`

**Follow-ups:**

- What does event.relatedTarget tell the handler?
- How would you test unmounting before the next blur event?

## case-ui-edit-008 --- Observe focus arriving through a bubbling listener

**question_id:** `case-ui-edit-008`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Observe focus arriving through a bubbling listener. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `focusin` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `FocusEvent`. The property `event.relatedTarget` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: FocusEvent) => console.log(event.relatedTarget);
  target.addEventListener("focusin", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("focusin", listener);
}
```

**Walkthrough.** Move focus into a nested input. A form can observe this bubbling event even though focus itself does not bubble. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, focusin, FocusEvent, TypeScript`

**Follow-ups:**

- What does event.relatedTarget tell the handler?
- How would you test unmounting before the next focusin event?

## case-ui-edit-009 --- Detect a descendant losing focus via delegation

**question_id:** `case-ui-edit-009`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Detect a descendant losing focus via delegation. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `focusout` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `FocusEvent`. The property `event.relatedTarget` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: FocusEvent) => console.log(event.relatedTarget);
  target.addEventListener("focusout", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("focusout", listener);
}
```

**Walkthrough.** Moving between two fields can trigger this while focus stays inside the form. Check relatedTarget before closing it. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, focusout, FocusEvent, TypeScript`

**Follow-ups:**

- What does event.relatedTarget tell the handler?
- How would you test unmounting before the next focusout event?

## case-ui-edit-010 --- Detect a shortcut at key press

**question_id:** `case-ui-edit-010`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Detect a shortcut at key press. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `keydown` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `KeyboardEvent`. The property `event.key` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: KeyboardEvent) => console.log(event.key);
  target.addEventListener("keydown", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("keydown", listener);
}
```

**Walkthrough.** Hold a key down. Repeated notifications can share the same key, so inspect repeat for one-shot shortcuts. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, keydown, KeyboardEvent, TypeScript`

**Follow-ups:**

- What does event.key tell the handler?
- How would you test unmounting before the next keydown event?

## case-ui-edit-011 --- Clear a held-key indicator on release

**question_id:** `case-ui-edit-011`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Clear a held-key indicator on release. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `keyup` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `KeyboardEvent`. The property `event.key` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: KeyboardEvent) => console.log(event.key);
  target.addEventListener("keyup", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("keyup", listener);
}
```

**Walkthrough.** Holding a key may repeat keydown many times before the single release. Clear held-key state when the window loses focus too. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, keyup, KeyboardEvent, TypeScript`

**Follow-ups:**

- What does event.key tell the handler?
- How would you test unmounting before the next keyup event?

## case-ui-edit-012 --- Pause suggestion queries when IME composition begins

**question_id:** `case-ui-edit-012`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Pause suggestion queries when IME composition begins. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `compositionstart` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `CompositionEvent`. The property `event.data` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: CompositionEvent) => console.log(event.data);
  target.addEventListener("compositionstart", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("compositionstart", listener);
}
```

**Walkthrough.** An input method has started building a character. Defer validation of the candidate until composition ends. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, compositionstart, CompositionEvent, TypeScript`

**Follow-ups:**

- What does event.data tell the handler?
- How would you test unmounting before the next compositionstart event?

## case-ui-edit-013 --- Show intermediate IME text

**question_id:** `case-ui-edit-013`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Show intermediate IME text. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `compositionupdate` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `CompositionEvent`. The property `event.data` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: CompositionEvent) => console.log(event.data);
  target.addEventListener("compositionupdate", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("compositionupdate", listener);
}
```

**Walkthrough.** A candidate may change several times during one input session. Wait for compositionend before treating it as final. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, compositionupdate, CompositionEvent, TypeScript`

**Follow-ups:**

- What does event.data tell the handler?
- How would you test unmounting before the next compositionupdate event?

## case-ui-edit-014 --- Resume normal editing after IME composition ends

**question_id:** `case-ui-edit-014`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Resume normal editing after IME composition ends. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `compositionend` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `CompositionEvent`. The property `event.data` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: CompositionEvent) => console.log(event.data);
  target.addEventListener("compositionend", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("compositionend", listener);
}
```

**Walkthrough.** A composition session finished. Read the final field value on the corresponding input update before searching. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, compositionend, CompositionEvent, TypeScript`

**Follow-ups:**

- What does event.data tell the handler?
- How would you test unmounting before the next compositionend event?

## case-ui-edit-015 --- Customize content copied to the clipboard

**question_id:** `case-ui-edit-015`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Customize content copied to the clipboard. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `copy` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `ClipboardEvent`. The property `event.clipboardData` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: ClipboardEvent) => console.log(event.clipboardData);
  target.addEventListener("copy", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("copy", listener);
}
```

**Walkthrough.** A selection can be copied without changing the field. A value-change listener would miss this operation. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, copy, ClipboardEvent, TypeScript`

**Follow-ups:**

- What does event.clipboardData tell the handler?
- How would you test unmounting before the next copy event?

## case-ui-edit-016 --- Inspect clipboard data during a paste

**question_id:** `case-ui-edit-016`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Inspect clipboard data during a paste. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `paste` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `ClipboardEvent`. The property `event.clipboardData` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: ClipboardEvent) => console.log(event.clipboardData);
  target.addEventListener("paste", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("paste", listener);
}
```

**Walkthrough.** The clipboard payload is available before insertion. Read the resulting field value from the later input event. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, paste, ClipboardEvent, TypeScript`

**Follow-ups:**

- What does event.clipboardData tell the handler?
- How would you test unmounting before the next paste event?

## case-ui-edit-017 --- Track clipboard removal from an editor

**question_id:** `case-ui-edit-017`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Track clipboard removal from an editor. For a TypeScript component holding a reference of type `HTMLInputElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `cut` on `HTMLInputElement`. The TypeScript DOM event map associates that key with `ClipboardEvent`. The property `event.clipboardData` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: ClipboardEvent) => console.log(event.clipboardData);
  target.addEventListener("cut", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("cut", listener);
}
```

**Walkthrough.** Read the selected range before the browser removes it. The later input event reflects the remaining text. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLInputElement, cut, ClipboardEvent, TypeScript`

**Follow-ups:**

- What does event.clipboardData tell the handler?
- How would you test unmounting before the next cut event?


## case-ui-edit-incident-01 --- A paste bypasses the character counter

**question_id:** `case-ui-edit-incident-01`\
**topic_id:** `case-ui-edit`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A paste bypasses the character counter. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
editor.onkeyup = refresh;
```

**Answer**

**What happens.** `keyup` fires only for physical key presses. Pasting with the mouse or context menu, drag-and-drop of text, autocorrect, IME composition and speech input all change the text without a `keyup`, so the counter shows the old length and the user can exceed the limit.

**Fix.** Listen to the `input` event. It fires after *every* user-initiated change to the value, whatever the source. Code that sets `editor.value` programmatically doesn't fire `input`, so call `refresh()` explicitly after those writes.

**Watch for.** Count what the server counts. `value.length` counts UTF-16 code units, so an emoji counts as 2. Use `[...value].length` or `Intl.Segmenter` if the limit is in characters, and enforce the limit on the server too. During IME composition you may want to wait for `compositionend` before showing errors. The check: dispatch `new InputEvent('input')` after setting a pasted value and assert the counter updates.

**Real-world example** — corrected fragment

```typescript
editor.addEventListener("input",refresh);
```

**Regression check** — Paste without a key press. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Editing and form events specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)

**Keywords:** `Editing and form events, scenario, character, counter`

**Follow-ups:**

- What changes if an IME composition is in progress?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Form lifecycle
**topic_id:** `case-ui-form`
**priority:** `Strong`

## case-ui-form-001 --- Append a value when the form data set is constructed

**question_id:** `case-ui-form-001`\
**topic_id:** `case-ui-form`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Append a value when the form data set is constructed. For a TypeScript component holding a reference of type `HTMLFormElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `formdata` on `HTMLFormElement`. The TypeScript DOM event map associates that key with `FormDataEvent`. The property `event.formData` is available without asserting a more specific target type.

**Real-world example** — form lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: HTMLFormElement) {
  const listener = (event: FormDataEvent) => console.log(event.formData);
  target.addEventListener("formdata", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("formdata", listener);
}
```

**Walkthrough.** Construct FormData from a form. The entry list is available here even if no network request follows. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Form lifecycle specification](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLFormElement, formdata, FormDataEvent, TypeScript`

**Follow-ups:**

- What does event.formData tell the handler?
- How would you test unmounting before the next formdata event?

## case-ui-form-002 --- Inspect the submitter before normal form submission

**question_id:** `case-ui-form-002`\
**topic_id:** `case-ui-form`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Inspect the submitter before normal form submission. For a TypeScript component holding a reference of type `HTMLFormElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `submit` on `HTMLFormElement`. The TypeScript DOM event map associates that key with `SubmitEvent`. The property `event.submitter` is available without asserting a more specific target type.

**Real-world example** — form lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: HTMLFormElement) {
  const listener = (event: SubmitEvent) => console.log(event.submitter);
  target.addEventListener("submit", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("submit", listener);
}
```

**Walkthrough.** Press Enter in a valid form. Submission can occur without clicking the button that a click-only handler watches. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Form lifecycle specification](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLFormElement, submit, SubmitEvent, TypeScript`

**Follow-ups:**

- What does event.submitter tell the handler?
- How would you test unmounting before the next submit event?

## case-ui-form-003 --- Clear custom indicators when a form is reset

**question_id:** `case-ui-form-003`\
**topic_id:** `case-ui-form`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Clear custom indicators when a form is reset. For a TypeScript component holding a reference of type `HTMLFormElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `reset` on `HTMLFormElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — form lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: HTMLFormElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("reset", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("reset", listener);
}
```

**Walkthrough.** Edit a field and reset the form. The listener runs before the default action restores the initial value. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Form lifecycle specification](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLFormElement, reset, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next reset event?


## case-ui-form-incident-01 --- Pressing Enter bypasses a save handler

**question_id:** `case-ui-form-incident-01`\
**topic_id:** `case-ui-form`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Pressing Enter bypasses a save handler. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
button.onclick = save;
```

**Answer**

**What happens.** The save logic is attached to the button's `click`. Pressing Enter in a text field performs *implicit submission* of the form: the browser fires `submit` on the form (and may synthesize a click only in some cases), so the form posts or reloads the page without running your validation and save code. The result is a full-page navigation and lost state.

**Fix.** Handle the form's `submit` event and call `e.preventDefault()` synchronously, before any `await`, so the browser doesn't navigate. That covers the button, Enter, and assistive technology submissions in one place. Make the button `type="submit"`, and give other buttons in the form `type="button"`.

**Watch for.** `preventDefault()` after an `await` is too late. Use `form.requestSubmit()` from code so constraint validation and the submit handler still run (`form.submit()` skips both). Guard against double submission while saving. The check: focus an input, dispatch Enter (or call `requestSubmit()`), and assert `save` ran once and no navigation happened.

**Real-world example** — corrected fragment

```typescript
form.onsubmit=e=>{e.preventDefault(); save()};
```

**Regression check** — Submit via Enter with no button. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Form lifecycle specification](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html)

**Keywords:** `Form lifecycle, scenario, save, handler`

**Follow-ups:**

- What changes if the form has several submit buttons?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Mouse interactions
**topic_id:** `case-ui-mouse`
**priority:** `Strong`

## case-ui-mouse-001 --- Handle primary activation including keyboard activation

**question_id:** `case-ui-mouse-001`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Handle primary activation including keyboard activation. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `click` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("click", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("click", listener);
}
```

**Walkthrough.** A keyboard activation of a button can produce a click without a mouse press. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, click, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next click event?

## case-ui-mouse-002 --- Open an inspector on a double click

**question_id:** `case-ui-mouse-002`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Open an inspector on a double click. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `dblclick` on `HTMLElement`. The TypeScript DOM event map associates that key with `MouseEvent`. The property `event.button` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("dblclick", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("dblclick", listener);
}
```

**Walkthrough.** Two ordinary clicks can already have executed by the time the double click arrives. Avoid destructive work on the first click. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, dblclick, MouseEvent, TypeScript`

**Follow-ups:**

- What does event.button tell the handler?
- How would you test unmounting before the next dblclick event?

## case-ui-mouse-003 --- Handle a completed nonprimary mouse click

**question_id:** `case-ui-mouse-003`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Handle a completed nonprimary mouse click. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `auxclick` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("auxclick", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("auxclick", listener);
}
```

**Walkthrough.** Use the middle button. A primary-button click handler would miss this activation. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, auxclick, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next auxclick event?

## case-ui-mouse-004 --- Offer a custom menu on a context menu request

**question_id:** `case-ui-mouse-004`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Offer a custom menu on a context menu request. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `contextmenu` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("contextmenu", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("contextmenu", listener);
}
```

**Walkthrough.** A keyboard can request a context menu too. Avoid assuming the pointer marks the active item. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, contextmenu, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next contextmenu event?

## case-ui-mouse-005 --- Start a mouse gesture on button depression

**question_id:** `case-ui-mouse-005`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Start a mouse gesture on button depression. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `mousedown` on `HTMLElement`. The TypeScript DOM event map associates that key with `MouseEvent`. The property `event.button` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mousedown", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("mousedown", listener);
}
```

**Walkthrough.** The press begins a possible drag. The user can still move away before completing a click. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, mousedown, MouseEvent, TypeScript`

**Follow-ups:**

- What does event.button tell the handler?
- How would you test unmounting before the next mousedown event?

## case-ui-mouse-006 --- Finish a mouse gesture on button release

**question_id:** `case-ui-mouse-006`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Finish a mouse gesture on button release. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `mouseup` on `HTMLElement`. The TypeScript DOM event map associates that key with `MouseEvent`. The property `event.button` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseup", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("mouseup", listener);
}
```

**Walkthrough.** Releasing outside the element may send the event elsewhere. Use pointer capture when tracking a drag. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, mouseup, MouseEvent, TypeScript`

**Follow-ups:**

- What does event.button tell the handler?
- How would you test unmounting before the next mouseup event?

## case-ui-mouse-007 --- Enter a hover area without bubbling from children

**question_id:** `case-ui-mouse-007`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Enter a hover area without bubbling from children. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `mouseenter` on `HTMLElement`. The TypeScript DOM event map associates that key with `MouseEvent`. The property `event.button` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseenter", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("mouseenter", listener);
}
```

**Walkthrough.** Moving between children keeps the pointer inside the parent. The parent does not receive a new entry for every child. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, mouseenter, MouseEvent, TypeScript`

**Follow-ups:**

- What does event.button tell the handler?
- How would you test unmounting before the next mouseenter event?

## case-ui-mouse-008 --- Close a hover preview after exiting the entire subtree

**question_id:** `case-ui-mouse-008`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Close a hover preview after exiting the entire subtree. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `mouseleave` on `HTMLElement`. The TypeScript DOM event map associates that key with `MouseEvent`. The property `event.button` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseleave", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("mouseleave", listener);
}
```

**Walkthrough.** The pointer must leave the element and its descendants. Moving between children keeps the parent active. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, mouseleave, MouseEvent, TypeScript`

**Follow-ups:**

- What does event.button tell the handler?
- How would you test unmounting before the next mouseleave event?

## case-ui-mouse-009 --- Sample mouse coordinates during motion

**question_id:** `case-ui-mouse-009`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Sample mouse coordinates during motion. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `mousemove` on `HTMLElement`. The TypeScript DOM event map associates that key with `MouseEvent`. The property `event.button` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mousemove", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("mousemove", listener);
}
```

**Walkthrough.** A single gesture produces many coordinates. Coalesce expensive visual updates to the next animation frame. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, mousemove, MouseEvent, TypeScript`

**Follow-ups:**

- What does event.button tell the handler?
- How would you test unmounting before the next mousemove event?

## case-ui-mouse-010 --- Track entry using delegated mouse events

**question_id:** `case-ui-mouse-010`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Track entry using delegated mouse events. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `mouseover` on `HTMLElement`. The TypeScript DOM event map associates that key with `MouseEvent`. The property `event.button` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseover", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("mouseover", listener);
}
```

**Walkthrough.** Crossing from the parent into a child can trigger a fresh bubbling notification. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, mouseover, MouseEvent, TypeScript`

**Follow-ups:**

- What does event.button tell the handler?
- How would you test unmounting before the next mouseover event?

## case-ui-mouse-011 --- Track delegated exits including movement into descendants

**question_id:** `case-ui-mouse-011`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Track delegated exits including movement into descendants. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `mouseout` on `HTMLElement`. The TypeScript DOM event map associates that key with `MouseEvent`. The property `event.button` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: MouseEvent) => console.log(event.button);
  target.addEventListener("mouseout", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("mouseout", listener);
}
```

**Walkthrough.** Moving into a child can also produce this on the parent. Check relatedTarget before hiding a menu. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, mouseout, MouseEvent, TypeScript`

**Follow-ups:**

- What does event.button tell the handler?
- How would you test unmounting before the next mouseout event?

## case-ui-mouse-012 --- Inspect scroll wheel deltas before applying zoom

**question_id:** `case-ui-mouse-012`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Inspect scroll wheel deltas before applying zoom. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `wheel` on `HTMLElement`. The TypeScript DOM event map associates that key with `WheelEvent`. The property `event.deltaY` is available without asserting a more specific target type.

**Real-world example** — mouse interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: WheelEvent) => console.log(event.deltaY);
  target.addEventListener("wheel", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("wheel", listener);
}
```

**Walkthrough.** A wheel gesture can zoom or hit a scroll boundary. Check the actual scroll position before inferring movement. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Mouse interactions specification](https://www.w3.org/TR/uievents/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, wheel, WheelEvent, TypeScript`

**Follow-ups:**

- What does event.deltaY tell the handler?
- How would you test unmounting before the next wheel event?


## case-ui-mouse-incident-01 --- A hover menu shuts when entering a child

**question_id:** `case-ui-mouse-incident-01`\
**topic_id:** `case-ui-mouse`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A hover menu shuts when entering a child. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
menu.onmouseout=closeMenu;
```

**Answer**

**What happens.** `mouseout` bubbles and fires whenever the pointer leaves *any* element, including when it moves from the menu container into one of its own child items. The handler sees a `mouseout` on the menu (bubbled from the child transition) and closes the menu just as the user reaches the item.

**Fix.** Use `mouseleave` (or `pointerleave`). It doesn't bubble and fires only when the pointer leaves the element *and all its descendants*. If you must use `mouseout`, ignore events where `menu.contains(e.relatedTarget)`.

**Watch for.** Submenus rendered in a portal (outside the menu's DOM subtree) still trigger `mouseleave`, so treat them as part of the menu explicitly. Add a short close delay so diagonal movement to a submenu doesn't close it. Hover-only menus also fail on touch and keyboard, so provide click and focus handling. The check: dispatch pointer movement from the menu to a child and assert it stays open, then out of the menu and assert it closes.

**Real-world example** — corrected fragment

```typescript
menu.onmouseleave=closeMenu;
```

**Regression check** — Move from the menu to an inner icon. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Mouse interactions, scenario, entering, child`

**Follow-ups:**

- What changes if the menu is keyboard accessible?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Pointer capture
**topic_id:** `case-ui-pointer`
**priority:** `Strong`

## case-ui-pointer-001 --- Begin drawing when a pointer becomes active

**question_id:** `case-ui-pointer-001`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Begin drawing when a pointer becomes active. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pointerdown` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerdown", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pointerdown", listener);
}
```

**Walkthrough.** The press begins a possible drag. The user can still move away before completing a click. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, pointerdown, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next pointerdown event?

## case-ui-pointer-002 --- Commit a stroke when a pointer leaves active button state

**question_id:** `case-ui-pointer-002`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Commit a stroke when a pointer leaves active button state. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pointerup` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerup", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pointerup", listener);
}
```

**Walkthrough.** Releasing outside the element may send the event elsewhere. Use pointer capture when tracking a drag. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, pointerup, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next pointerup event?

## case-ui-pointer-003 --- Extend a stroke using pen movement

**question_id:** `case-ui-pointer-003`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Extend a stroke using pen movement. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pointermove` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointermove", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pointermove", listener);
}
```

**Walkthrough.** A single gesture produces many coordinates. Coalesce expensive visual updates to the next animation frame. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, pointermove, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next pointermove event?

## case-ui-pointer-004 --- Discard a stroke abandoned by the browser

**question_id:** `case-ui-pointer-004`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Discard a stroke abandoned by the browser. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pointercancel` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointercancel", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pointercancel", listener);
}
```

**Walkthrough.** A touch drag can become a browser scroll. Clear drag state here because pointerup may never arrive. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, pointercancel, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next pointercancel event?

## case-ui-pointer-005 --- Show a stylus preview on nonbubbling entry

**question_id:** `case-ui-pointer-005`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Show a stylus preview on nonbubbling entry. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pointerenter` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerenter", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pointerenter", listener);
}
```

**Walkthrough.** Moving between children keeps the pointer inside the parent. The parent does not receive a new entry for every child. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, pointerenter, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next pointerenter event?

## case-ui-pointer-006 --- Remove a stylus preview after leaving the subtree

**question_id:** `case-ui-pointer-006`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Remove a stylus preview after leaving the subtree. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pointerleave` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerleave", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pointerleave", listener);
}
```

**Walkthrough.** The pointer must leave the element and its descendants. Moving between children keeps the parent active. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, pointerleave, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next pointerleave event?

## case-ui-pointer-007 --- Delegate pointer arrival across child hit targets

**question_id:** `case-ui-pointer-007`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Delegate pointer arrival across child hit targets. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pointerover` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerover", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pointerover", listener);
}
```

**Walkthrough.** Crossing from the parent into a child can trigger a fresh bubbling notification. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, pointerover, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next pointerover event?

## case-ui-pointer-008 --- Track a pointer leaving a nested hit area

**question_id:** `case-ui-pointer-008`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Track a pointer leaving a nested hit area. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pointerout` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("pointerout", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pointerout", listener);
}
```

**Walkthrough.** Moving into a child can also produce this on the parent. Check relatedTarget before hiding a menu. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, pointerout, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next pointerout event?

## case-ui-pointer-009 --- Confirm that pointer capture has taken effect

**question_id:** `case-ui-pointer-009`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Confirm that pointer capture has taken effect. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `gotpointercapture` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("gotpointercapture", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("gotpointercapture", listener);
}
```

**Walkthrough.** After capture, movement outside the handle can still reach it. Match pointerId to the active drag. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, gotpointercapture, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next gotpointercapture event?

## case-ui-pointer-010 --- Clean up when a captured pointer is released

**question_id:** `case-ui-pointer-010`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Clean up when a captured pointer is released. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `lostpointercapture` on `HTMLElement`. The TypeScript DOM event map associates that key with `PointerEvent`. The property `event.pointerId` is available without asserting a more specific target type.

**Real-world example** — pointer capture in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: PointerEvent) => console.log(event.pointerId);
  target.addEventListener("lostpointercapture", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("lostpointercapture", listener);
}
```

**Walkthrough.** The drag handle no longer owns routing for this pointer. Release local drag state even if no final move arrived. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, lostpointercapture, PointerEvent, TypeScript`

**Follow-ups:**

- What does event.pointerId tell the handler?
- How would you test unmounting before the next lostpointercapture event?


## case-ui-pointer-incident-01 --- A slider loses a drag outside its bounds

**question_id:** `case-ui-pointer-incident-01`\
**topic_id:** `case-ui-pointer`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A slider loses a drag outside its bounds. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
slider.onpointerdown=start;
```

**Answer**

**What happens.** After `pointerdown` on the thumb, `pointermove` and `pointerup` events go to whatever element is under the pointer. When the user drags fast or leaves the slider, the moves go elsewhere, the slider stops updating, and if the release happens outside, `pointerup` never reaches it, so the slider stays stuck in "dragging".

**Fix.** Call `slider.setPointerCapture(e.pointerId)` in `pointerdown`. All subsequent events for that pointer are routed to the slider until release. End the drag on `pointerup` *and* on `pointercancel` and `lostpointercapture`, which fire when the browser takes over (scrolling, a system gesture) or capture is lost.

**Watch for.** Add `touch-action: none` on the slider so touch drags aren't hijacked for scrolling. Track the pointer ID so a second finger doesn't move the thumb, and support keyboard arrows for accessibility. The check: dispatch `pointerdown`, then `pointermove` with coordinates outside the slider, and assert the value changed. Then dispatch `pointercancel` and assert dragging ended.

**Real-world example** — corrected fragment

```typescript
slider.onpointerdown=e=>{slider.setPointerCapture(e.pointerId); start(e)};
```

**Regression check** — Drag beyond the element and release. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Pointer capture specification](https://www.w3.org/TR/pointerevents3/)

**Keywords:** `Pointer capture, scenario, outside, bounds`

**Follow-ups:**

- What changes if the browser emits pointercancel?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Drag interactions
**topic_id:** `case-ui-drag`
**priority:** `Strong`

## case-ui-drag-001 --- Attach transfer data as dragging starts

**question_id:** `case-ui-drag-001`\
**topic_id:** `case-ui-drag`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Attach transfer data as dragging starts. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `dragstart` on `HTMLElement`. The TypeScript DOM event map associates that key with `DragEvent`. The property `event.dataTransfer` is available without asserting a more specific target type.

**Real-world example** — drag interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragstart", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("dragstart", listener);
}
```

**Walkthrough.** Populate dataTransfer while starting the drag. The drop target reads the transferred data later. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Drag interactions specification](https://html.spec.whatwg.org/multipage/dnd.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, dragstart, DragEvent, TypeScript`

**Follow-ups:**

- What does event.dataTransfer tell the handler?
- How would you test unmounting before the next dragstart event?

## case-ui-drag-002 --- Restore the source style after a drag finishes

**question_id:** `case-ui-drag-002`\
**topic_id:** `case-ui-drag`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Restore the source style after a drag finishes. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `dragend` on `HTMLElement`. The TypeScript DOM event map associates that key with `DragEvent`. The property `event.dataTransfer` is available without asserting a more specific target type.

**Real-world example** — drag interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragend", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("dragend", listener);
}
```

**Walkthrough.** The source sees this even after cancellation. A finished drag alone cannot prove a successful drop. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Drag interactions specification](https://html.spec.whatwg.org/multipage/dnd.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, dragend, DragEvent, TypeScript`

**Follow-ups:**

- What does event.dataTransfer tell the handler?
- How would you test unmounting before the next dragend event?

## case-ui-drag-003 --- Track the source during an ongoing native drag

**question_id:** `case-ui-drag-003`\
**topic_id:** `case-ui-drag`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Track the source during an ongoing native drag. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `drag` on `HTMLElement`. The TypeScript DOM event map associates that key with `DragEvent`. The property `event.dataTransfer` is available without asserting a more specific target type.

**Real-world example** — drag interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("drag", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("drag", listener);
}
```

**Walkthrough.** The source receives repeated updates during the gesture. Commit the change only after a successful drop. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Drag interactions specification](https://html.spec.whatwg.org/multipage/dnd.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, drag, DragEvent, TypeScript`

**Follow-ups:**

- What does event.dataTransfer tell the handler?
- How would you test unmounting before the next drag event?

## case-ui-drag-004 --- Mark a candidate drop zone on arrival

**question_id:** `case-ui-drag-004`\
**topic_id:** `case-ui-drag`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Mark a candidate drop zone on arrival. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `dragenter` on `HTMLElement`. The TypeScript DOM event map associates that key with `DragEvent`. The property `event.dataTransfer` is available without asserting a more specific target type.

**Real-world example** — drag interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragenter", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("dragenter", listener);
}
```

**Walkthrough.** Entering a child can trigger another enter. Track the zone boundary to avoid flickering highlights. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Drag interactions specification](https://html.spec.whatwg.org/multipage/dnd.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, dragenter, DragEvent, TypeScript`

**Follow-ups:**

- What does event.dataTransfer tell the handler?
- How would you test unmounting before the next dragenter event?

## case-ui-drag-005 --- Clear a drop highlight on departure

**question_id:** `case-ui-drag-005`\
**topic_id:** `case-ui-drag`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Clear a drop highlight on departure. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `dragleave` on `HTMLElement`. The TypeScript DOM event map associates that key with `DragEvent`. The property `event.dataTransfer` is available without asserting a more specific target type.

**Real-world example** — drag interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragleave", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("dragleave", listener);
}
```

**Walkthrough.** Moving into a descendant can look like leaving a zone. Check the destination before clearing feedback. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Drag interactions specification](https://html.spec.whatwg.org/multipage/dnd.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, dragleave, DragEvent, TypeScript`

**Follow-ups:**

- What does event.dataTransfer tell the handler?
- How would you test unmounting before the next dragleave event?

## case-ui-drag-006 --- Allow dropping during repeated drag target checks

**question_id:** `case-ui-drag-006`\
**topic_id:** `case-ui-drag`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Allow dropping during repeated drag target checks. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `dragover` on `HTMLElement`. The TypeScript DOM event map associates that key with `DragEvent`. The property `event.dataTransfer` is available without asserting a more specific target type.

**Real-world example** — drag interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("dragover", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("dragover", listener);
}
```

**Walkthrough.** A valid drop zone usually calls preventDefault here. Logging alone leaves the browser free to reject the drop. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Drag interactions specification](https://html.spec.whatwg.org/multipage/dnd.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, dragover, DragEvent, TypeScript`

**Follow-ups:**

- What does event.dataTransfer tell the handler?
- How would you test unmounting before the next dragover event?

## case-ui-drag-007 --- Consume transferred data after a successful drop

**question_id:** `case-ui-drag-007`\
**topic_id:** `case-ui-drag`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Consume transferred data after a successful drop. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `drop` on `HTMLElement`. The TypeScript DOM event map associates that key with `DragEvent`. The property `event.dataTransfer` is available without asserting a more specific target type.

**Real-world example** — drag interactions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: DragEvent) => console.log(event.dataTransfer);
  target.addEventListener("drop", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("drop", listener);
}
```

**Walkthrough.** Read dataTransfer here after accepting dragover. Recheck the payload before applying the edit. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Drag interactions specification](https://html.spec.whatwg.org/multipage/dnd.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, drop, DragEvent, TypeScript`

**Follow-ups:**

- What does event.dataTransfer tell the handler?
- How would you test unmounting before the next drop event?


## case-ui-drag-incident-01 --- A drop zone ignores files

**question_id:** `case-ui-drag-incident-01`\
**topic_id:** `case-ui-drag`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A drop zone ignores files. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
zone.ondrop=receive;
```

**Answer**

**What happens.** By default an element is *not* a valid drop target. The browser cancels the operation unless the `dragover` (and `dragenter`) handler calls `preventDefault()`, so `drop` never fires. And when files are dropped anywhere that doesn't cancel the default, the browser navigates to or opens the file, replacing the page.

**Fix.** In `dragover`, check that the drag carries files (`e.dataTransfer.types.includes('Files')`), call `e.preventDefault()` and set `e.dataTransfer.dropEffect = 'copy'`. In `drop`, call `preventDefault()` and read `e.dataTransfer.files`. Consider also cancelling `dragover` and `drop` on `window` so a missed drop doesn't navigate away.

**Watch for.** `dragleave` fires when moving over children, so a highlight state needs a counter or a `contains` check. Validate file type and size again on the server. Provide a normal `<input type="file">` for keyboard and screen reader users. The check: dispatch a `dragover` with a mock DataTransfer and assert `defaultPrevented`, then a `drop` and assert `receive` got the files.

**Real-world example** — corrected fragment

```typescript
zone.ondragover=e=>e.preventDefault(); zone.ondrop=e=>{e.preventDefault(); receive(e)};
```

**Regression check** — Drop a supported file and count one import. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Drag interactions specification](https://html.spec.whatwg.org/multipage/dnd.html)

**Keywords:** `Drag interactions, scenario, ignores, files`

**Follow-ups:**

- What changes if multiple files are dropped?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Media playback
**topic_id:** `case-ui-media`
**priority:** `Strong`

## case-ui-media-001 --- Read video dimensions once metadata becomes available

**question_id:** `case-ui-media-001`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Read video dimensions once metadata becomes available. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `loadedmetadata` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("loadedmetadata", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("loadedmetadata", listener);
}
```

**Walkthrough.** Duration and dimensions may now be available even if there is no decoded frame to display. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, loadedmetadata, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next loadedmetadata event?

## case-ui-media-002 --- Replace a poster when the current frame is available

**question_id:** `case-ui-media-002`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Replace a poster when the current frame is available. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `loadeddata` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("loadeddata", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("loadeddata", listener);
}
```

**Walkthrough.** The current frame is available. Later frames can still require buffering. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, loadeddata, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next loadeddata event?

## case-ui-media-003 --- Show the beginning of resource loading

**question_id:** `case-ui-media-003`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Show the beginning of resource loading. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `loadstart` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("loadstart", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("loadstart", listener);
}
```

**Walkthrough.** The operation has begun. No complete result is available yet. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, loadstart, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next loadstart event?

## case-ui-media-004 --- Enable playback when the browser can start

**question_id:** `case-ui-media-004`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Enable playback when the browser can start. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `canplay` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("canplay", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("canplay", listener);
}
```

**Walkthrough.** The player can start now but may pause later to buffer. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, canplay, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next canplay event?

## case-ui-media-005 --- Detect estimated uninterrupted playback to the end

**question_id:** `case-ui-media-005`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Detect estimated uninterrupted playback to the end. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `canplaythrough` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("canplaythrough", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("canplaythrough", listener);
}
```

**Walkthrough.** This is a buffering estimate. A slower connection after the event can still interrupt playback. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, canplaythrough, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next canplaythrough event?

## case-ui-media-006 --- Reflect the transition out of paused state

**question_id:** `case-ui-media-006`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Reflect the transition out of paused state. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `play` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("play", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("play", listener);
}
```

**Walkthrough.** The paused flag has cleared. Playback can still be waiting for data. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, play, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next play event?

## case-ui-media-007 --- Hide the buffering indicator when playback actually starts

**question_id:** `case-ui-media-007`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Hide the buffering indicator when playback actually starts. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `playing` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("playing", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("playing", listener);
}
```

**Walkthrough.** Frames can advance again after buffering. A single play request can lead to multiple playing events. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, playing, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next playing event?

## case-ui-media-008 --- Synchronize controls with paused playback

**question_id:** `case-ui-media-008`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Synchronize controls with paused playback. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pause` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("pause", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pause", listener);
}
```

**Walkthrough.** Check the current time. Pausing halfway leaves a resumable position and differs from reaching the end. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, pause, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next pause event?

## case-ui-media-009 --- Explain a temporary playback stop due to unavailable data

**question_id:** `case-ui-media-009`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Explain a temporary playback stop due to unavailable data. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `waiting` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("waiting", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("waiting", listener);
}
```

**Walkthrough.** Playback needs more data. Keep the play intent so a later playing event can dismiss the spinner. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, waiting, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next waiting event?

## case-ui-media-010 --- Signal a fetch that unexpectedly stops delivering data

**question_id:** `case-ui-media-010`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Signal a fetch that unexpectedly stops delivering data. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `stalled` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("stalled", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("stalled", listener);
}
```

**Walkthrough.** The browser is trying to fetch media but data has stopped arriving. Buffered frames might still play. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, stalled, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next stalled event?

## case-ui-media-011 --- Observe intentional suspension of media fetching

**question_id:** `case-ui-media-011`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Observe intentional suspension of media fetching. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `suspend` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("suspend", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("suspend", listener);
}
```

**Walkthrough.** The browser deliberately paused fetching. It may already have enough data. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, suspend, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next suspend event?

## case-ui-media-012 --- Refresh buffered ranges during loading

**question_id:** `case-ui-media-012`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Refresh buffered ranges during loading. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `progress` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `ProgressEvent`. The property `event.loaded` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: ProgressEvent) => console.log(event.loaded);
  target.addEventListener("progress", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("progress", listener);
}
```

**Walkthrough.** Bytes are arriving. Transfer progress and the current playback position measure different things. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, progress, ProgressEvent, TypeScript`

**Follow-ups:**

- What does event.loaded tell the handler?
- How would you test unmounting before the next progress event?

## case-ui-media-013 --- Recalculate timeline scale when duration changes

**question_id:** `case-ui-media-013`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Recalculate timeline scale when duration changes. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `durationchange` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("durationchange", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("durationchange", listener);
}
```

**Walkthrough.** A stream can acquire a finite duration after loading. Recompute the seek range using the new duration. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, durationchange, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next durationchange event?

## case-ui-media-014 --- Refresh captions as playback position changes

**question_id:** `case-ui-media-014`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Refresh captions as playback position changes. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `timeupdate` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("timeupdate", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("timeupdate", listener);
}
```

**Walkthrough.** Read currentTime on each update. Event frequency varies with load, so counting events cannot measure elapsed seconds. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, timeupdate, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next timeupdate event?

## case-ui-media-015 --- Reflect a playback speed adjustment

**question_id:** `case-ui-media-015`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Reflect a playback speed adjustment. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `ratechange` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("ratechange", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("ratechange", listener);
}
```

**Walkthrough.** At double speed, two seconds of media can pass in one second of wall time. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, ratechange, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next ratechange event?

## case-ui-media-016 --- Synchronize mute and volume controls

**question_id:** `case-ui-media-016`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Synchronize mute and volume controls. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `volumechange` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("volumechange", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("volumechange", listener);
}
```

**Walkthrough.** Muting can trigger this while volume remains unchanged. Read both muted and volume. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, volumechange, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next volumechange event?

## case-ui-media-017 --- Show a pending seek operation

**question_id:** `case-ui-media-017`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Show a pending seek operation. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `seeking` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("seeking", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("seeking", listener);
}
```

**Walkthrough.** A new position was requested. Wait for seeked before treating the target frame as ready. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, seeking, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next seeking event?

## case-ui-media-018 --- Confirm completion of a seek

**question_id:** `case-ui-media-018`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Confirm completion of a seek. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `seeked` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("seeked", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("seeked", listener);
}
```

**Walkthrough.** The seek finished but the player may still be paused. Check paused before changing the play icon. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, seeked, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next seeked event?

## case-ui-media-019 --- Advance a playlist after natural completion

**question_id:** `case-ui-media-019`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Advance a playlist after natural completion. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `ended` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("ended", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("ended", listener);
}
```

**Walkthrough.** Reaching the end differs from pausing halfway. A looping player can start again without this notification. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, ended, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next ended event?

## case-ui-media-020 --- Clear a timeline when the media returns to its empty state

**question_id:** `case-ui-media-020`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Clear a timeline when the media returns to its empty state. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `emptied` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("emptied", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("emptied", listener);
}
```

**Walkthrough.** Replacing the source can invalidate the old duration and buffered ranges. Clear those values before rendering the new item. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, emptied, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next emptied event?

## case-ui-media-021 --- Track aborted resource loading without an error

**question_id:** `case-ui-media-021`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Track aborted resource loading without an error. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `abort` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `UIEvent`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: UIEvent) => console.log(event.type);
  target.addEventListener("abort", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("abort", listener);
}
```

**Walkthrough.** Cancellation is terminal for the current operation. Start a fresh operation for a retry. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, abort, UIEvent, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next abort event?

## case-ui-media-022 --- Distinguish a media resource failure from cancellation

**question_id:** `case-ui-media-022`\
**topic_id:** `case-ui-media`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Distinguish a media resource failure from cancellation. For a TypeScript component holding a reference of type `HTMLVideoElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `error` on `HTMLVideoElement`. The TypeScript DOM event map associates that key with `ErrorEvent`. The property `event.message` is available without asserting a more specific target type.

**Real-world example** — media playback in a view with a disposable lifetime.

```typescript
function watch(target: HTMLVideoElement) {
  const listener = (event: ErrorEvent) => console.log(event.message);
  target.addEventListener("error", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("error", listener);
}
```

**Walkthrough.** The operation failed. Use the diagnostics available on the target before deciding whether retrying makes sense. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLVideoElement, error, ErrorEvent, TypeScript`

**Follow-ups:**

- What does event.message tell the handler?
- How would you test unmounting before the next error event?


## case-ui-media-incident-01 --- A video UI claims playback while blocked

**question_id:** `case-ui-media-incident-01`\
**topic_id:** `case-ui-media`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A video UI claims playback while blocked. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
player.play(); showPlaying();
```

**Answer**

**What happens.** `media.play()` returns a promise. Autoplay policies reject it with `NotAllowedError` when there has been no user gesture (or sound is on), and it rejects with `AbortError` if a `pause()` or source change interrupts it. The code ignores the promise and calls `showPlaying()` immediately, so the UI shows a pause button for a video that is not playing.

**Fix.** `await player.play()` and only then show the playing state. On rejection, show a play button so the user's click provides the gesture. Better still, drive the UI from the element's own `playing`, `pause` and `waiting` events, so the state reflects reality even when buffering or another tab's controls intervene.

**Watch for.** Muted autoplay (`muted` + `playsinline`) is usually allowed. Don't treat `AbortError` from an intentional pause as an error. The check: stub `play` to reject with `NotAllowedError` and assert the play button appears and the "playing" state is not shown.

**Real-world example** — corrected fragment

```typescript
try{await player.play(); showPlaying()}catch{showPlayButton()}
```

**Regression check** — Reject play with a simulated permission error. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Media playback specification](https://html.spec.whatwg.org/multipage/media.html)

**Keywords:** `Media playback, scenario, while, blocked`

**Follow-ups:**

- What changes if the player stalls after playback begins?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- CSS motion events
**topic_id:** `case-ui-animation`
**priority:** `Strong`

## case-ui-animation-001 --- Mark the start of a CSS keyframe sequence

**question_id:** `case-ui-animation-001`\
**topic_id:** `case-ui-animation`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Mark the start of a CSS keyframe sequence. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `animationstart` on `HTMLElement`. The TypeScript DOM event map associates that key with `AnimationEvent`. The property `event.animationName` is available without asserting a more specific target type.

**Real-world example** — css motion events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: AnimationEvent) => console.log(event.animationName);
  target.addEventListener("animationstart", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("animationstart", listener);
}
```

**Walkthrough.** A positive animation delay expires before this event. Compare registration time with actual motion. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [CSS motion events specification](https://www.w3.org/TR/css-animations-1/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, animationstart, AnimationEvent, TypeScript`

**Follow-ups:**

- What does event.animationName tell the handler?
- How would you test unmounting before the next animationstart event?

## case-ui-animation-002 --- Count completed animation cycles before the final cycle

**question_id:** `case-ui-animation-002`\
**topic_id:** `case-ui-animation`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Count completed animation cycles before the final cycle. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `animationiteration` on `HTMLElement`. The TypeScript DOM event map associates that key with `AnimationEvent`. The property `event.animationName` is available without asserting a more specific target type.

**Real-world example** — css motion events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: AnimationEvent) => console.log(event.animationName);
  target.addEventListener("animationiteration", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("animationiteration", listener);
}
```

**Walkthrough.** A three-cycle animation normally crosses two iteration boundaries before its final end. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [CSS motion events specification](https://www.w3.org/TR/css-animations-1/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, animationiteration, AnimationEvent, TypeScript`

**Follow-ups:**

- What does event.animationName tell the handler?
- How would you test unmounting before the next animationiteration event?

## case-ui-animation-003 --- Remove an animation class on normal completion

**question_id:** `case-ui-animation-003`\
**topic_id:** `case-ui-animation`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Remove an animation class on normal completion. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `animationend` on `HTMLElement`. The TypeScript DOM event map associates that key with `AnimationEvent`. The property `event.animationName` is available without asserting a more specific target type.

**Real-world example** — css motion events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: AnimationEvent) => console.log(event.animationName);
  target.addEventListener("animationend", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("animationend", listener);
}
```

**Walkthrough.** Removing the animation early can skip this event. Cleanup needs a cancellation path too. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [CSS motion events specification](https://www.w3.org/TR/css-animations-1/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, animationend, AnimationEvent, TypeScript`

**Follow-ups:**

- What does event.animationName tell the handler?
- How would you test unmounting before the next animationend event?


## case-ui-animation-incident-01 --- A child animation dismisses the whole toast

**question_id:** `case-ui-animation-incident-01`\
**topic_id:** `case-ui-animation`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A child animation dismisses the whole toast. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
toast.onanimationend=dismiss;
```

**Answer**

**What happens.** `animationend` bubbles. When a child inside the toast (a spinner, an icon pulse, a progress bar) finishes its own animation, the event reaches the toast's handler and `dismiss()` runs, so the toast disappears long before its own exit animation.

**Fix.** Act only on the event you mean: check `e.target === toast` and `e.animationName === 'exit'`. With multiple animations on the toast itself, the name check is what distinguishes the entry animation from the exit one.

**Watch for.** `animationend` doesn't fire if the animation is cancelled (element removed, `display: none`, animation changed), and with `prefers-reduced-motion` you may disable the animation entirely, so keep a fallback timeout or call `dismiss()` directly when there's no animation. `element.getAnimations()` with `finished` promises is a cleaner alternative. The check: dispatch an `animationend` from a child and assert the toast remains, then one from the toast with name `exit` and assert it is removed.

**Real-world example** — corrected fragment

```typescript
toast.onanimationend=e=>{if(e.target===toast && e.animationName==="exit") dismiss()};
```

**Regression check** — Complete a child spinner before the parent exit. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [CSS motion events specification](https://www.w3.org/TR/css-animations-1/)

**Keywords:** `CSS motion events, scenario, whole, toast`

**Follow-ups:**

- What changes if reduced motion disables the animation?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- CSS transitions
**topic_id:** `case-ui-transition`
**priority:** `Strong`

## case-ui-transition-001 --- Observe creation of a transition before a positive delay expires

**question_id:** `case-ui-transition-001`\
**topic_id:** `case-ui-transition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Observe creation of a transition before a positive delay expires. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `transitionrun` on `HTMLElement`. The TypeScript DOM event map associates that key with `TransitionEvent`. The property `event.propertyName` is available without asserting a more specific target type.

**Real-world example** — css transitions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: TransitionEvent) => console.log(event.propertyName);
  target.addEventListener("transitionrun", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("transitionrun", listener);
}
```

**Walkthrough.** A delayed transition can enter its run phase before visible interpolation starts. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [CSS transitions specification](https://www.w3.org/TR/css-transitions-1/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, transitionrun, TransitionEvent, TypeScript`

**Follow-ups:**

- What does event.propertyName tell the handler?
- How would you test unmounting before the next transitionrun event?

## case-ui-transition-002 --- Observe a transition entering its active phase

**question_id:** `case-ui-transition-002`\
**topic_id:** `case-ui-transition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Observe a transition entering its active phase. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `transitionstart` on `HTMLElement`. The TypeScript DOM event map associates that key with `TransitionEvent`. The property `event.propertyName` is available without asserting a more specific target type.

**Real-world example** — css transitions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: TransitionEvent) => console.log(event.propertyName);
  target.addEventListener("transitionstart", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("transitionstart", listener);
}
```

**Walkthrough.** With a positive delay, this follows transitionrun once the delay has elapsed. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [CSS transitions specification](https://www.w3.org/TR/css-transitions-1/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, transitionstart, TransitionEvent, TypeScript`

**Follow-ups:**

- What does event.propertyName tell the handler?
- How would you test unmounting before the next transitionstart event?

## case-ui-transition-003 --- Finalize a panel after a property finishes transitioning

**question_id:** `case-ui-transition-003`\
**topic_id:** `case-ui-transition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Finalize a panel after a property finishes transitioning. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `transitionend` on `HTMLElement`. The TypeScript DOM event map associates that key with `TransitionEvent`. The property `event.propertyName` is available without asserting a more specific target type.

**Real-world example** — css transitions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: TransitionEvent) => console.log(event.propertyName);
  target.addEventListener("transitionend", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("transitionend", listener);
}
```

**Walkthrough.** Changing opacity and width can produce two events. Filter propertyName before removing the element. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [CSS transitions specification](https://www.w3.org/TR/css-transitions-1/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, transitionend, TransitionEvent, TypeScript`

**Follow-ups:**

- What does event.propertyName tell the handler?
- How would you test unmounting before the next transitionend event?

## case-ui-transition-004 --- Handle interrupted CSS transitions

**question_id:** `case-ui-transition-004`\
**topic_id:** `case-ui-transition`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Handle interrupted CSS transitions. For a TypeScript component holding a reference of type `HTMLElement`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `transitioncancel` on `HTMLElement`. The TypeScript DOM event map associates that key with `TransitionEvent`. The property `event.propertyName` is available without asserting a more specific target type.

**Real-world example** — css transitions in a view with a disposable lifetime.

```typescript
function watch(target: HTMLElement) {
  const listener = (event: TransitionEvent) => console.log(event.propertyName);
  target.addEventListener("transitioncancel", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("transitioncancel", listener);
}
```

**Walkthrough.** Reversing a transition midway may cancel it. Waiting for the original end alone can leave the UI stuck. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [CSS transitions specification](https://www.w3.org/TR/css-transitions-1/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `HTMLElement, transitioncancel, TransitionEvent, TypeScript`

**Follow-ups:**

- What does event.propertyName tell the handler?
- How would you test unmounting before the next transitioncancel event?


## case-ui-transition-incident-01 --- Panel cleanup runs once per CSS property

**question_id:** `case-ui-transition-incident-01`\
**topic_id:** `case-ui-transition`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A panel cleanup runs once per CSS property. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
panel.ontransitionend=cleanup;
```

**Answer**

**What happens.** A CSS transition on several properties (`transition: opacity .2s, transform .2s, height .2s`) fires one `transitionend` per property, and it bubbles from transitioning children too. `cleanup()` runs three or more times, and for example removes the panel before the other transitions finish or toggles classes back.

**Fix.** Choose one authoritative property and target: `if (e.target === panel && e.propertyName === 'opacity') cleanup()`. Make `cleanup` idempotent so a stray extra call is harmless.

**Watch for.** If the transition is interrupted (the value changes back mid-flight, or the element is hidden), `transitionend` never fires and `transitioncancel` fires instead, so handle both or the panel stays half-open. If the computed value didn't actually change, no transition runs at all, so call `cleanup` directly in that case. The check: dispatch `transitionend` for `transform` and assert nothing happened, then for `opacity` and assert `cleanup` ran exactly once.

**Real-world example** — corrected fragment

```typescript
panel.ontransitionend=e=>{if(e.target===panel && e.propertyName==="opacity") cleanup()};
```

**Regression check** — Transition width and opacity together. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `CSS transitions, scenario, once, property`

**Follow-ups:**

- What changes if the transition is interrupted?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Page lifecycle
**topic_id:** `case-ui-page`
**priority:** `Strong`

## case-ui-page-001 --- Request a warning before leaving a dirty editor

**question_id:** `case-ui-page-001`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Request a warning before leaving a dirty editor. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `beforeunload` on `Window`. The TypeScript DOM event map associates that key with `BeforeUnloadEvent`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: BeforeUnloadEvent) => console.log(event.type);
  target.addEventListener("beforeunload", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("beforeunload", listener);
}
```

**Walkthrough.** Browsers may skip this on mobile. Save drafts earlier and reserve the prompt for unsaved edits. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, beforeunload, BeforeUnloadEvent, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next beforeunload event?

## case-ui-page-002 --- Expand sections for the print preview

**question_id:** `case-ui-page-002`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Expand sections for the print preview. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `beforeprint` on `Window`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("beforeprint", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("beforeprint", listener);
}
```

**Walkthrough.** Expand collapsed content before the print layout is captured. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, beforeprint, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next beforeprint event?

## case-ui-page-003 --- Restore collapsed panels after printing

**question_id:** `case-ui-page-003`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Restore collapsed panels after printing. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `afterprint` on `Window`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("afterprint", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("afterprint", listener);
}
```

**Walkthrough.** Restore the normal layout even if the user closed preview without printing. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, afterprint, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next afterprint event?

## case-ui-page-004 --- Synchronize a fragment router on a hash navigation

**question_id:** `case-ui-page-004`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Synchronize a fragment router on a hash navigation. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `hashchange` on `Window`. The TypeScript DOM event map associates that key with `HashChangeEvent`. The property `event.newURL` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: HashChangeEvent) => console.log(event.newURL);
  target.addEventListener("hashchange", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("hashchange", listener);
}
```

**Walkthrough.** Change only the fragment using a link. Calling pushState directly does not generate this notification. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, hashchange, HashChangeEvent, TypeScript`

**Follow-ups:**

- What does event.newURL tell the handler?
- How would you test unmounting before the next hashchange event?

## case-ui-page-005 --- Refresh locale choices after preferred languages change

**question_id:** `case-ui-page-005`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Refresh locale choices after preferred languages change. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `languagechange` on `Window`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("languagechange", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("languagechange", listener);
}
```

**Walkthrough.** Reformat the same date after a language preference change. The stored instant stays fixed. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, languagechange, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next languagechange event?

## case-ui-page-006 --- Receive a cross-window posted value

**question_id:** `case-ui-page-006`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Receive a cross-window posted value. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `message` on `Window`. The TypeScript DOM event map associates that key with `MessageEvent`. The property `event.data` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("message", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("message", listener);
}
```

**Walkthrough.** Receiving a message proves delivery to the handler. Validate the payload before updating the UI. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, message, MessageEvent, TypeScript`

**Follow-ups:**

- What does event.data tell the handler?
- How would you test unmounting before the next message event?

## case-ui-page-007 --- Detect a posted value that cannot be deserialized

**question_id:** `case-ui-page-007`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Detect a posted value that cannot be deserialized. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `messageerror` on `Window`. The TypeScript DOM event map associates that key with `MessageEvent`. The property `event.data` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("messageerror", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("messageerror", listener);
}
```

**Walkthrough.** Deserialization failed before the ordinary message handler could consume the payload. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, messageerror, MessageEvent, TypeScript`

**Follow-ups:**

- What does event.data tell the handler?
- How would you test unmounting before the next messageerror event?

## case-ui-page-008 --- Show a browser-reported loss of network connectivity

**question_id:** `case-ui-page-008`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Show a browser-reported loss of network connectivity. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `offline` on `Window`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("offline", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("offline", listener);
}
```

**Walkthrough.** The browser reports lost connectivity. Keep unsent edits locally until a later successful request. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, offline, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next offline event?

## case-ui-page-009 --- Trigger a connectivity probe after network recovery

**question_id:** `case-ui-page-009`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Trigger a connectivity probe after network recovery. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `online` on `Window`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("online", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("online", listener);
}
```

**Walkthrough.** A restored network interface can still leave the API unreachable. Confirm with a real request before clearing retry state. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, online, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next online event?

## case-ui-page-010 --- Suspend work as the browser hides a page during navigation

**question_id:** `case-ui-page-010`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Suspend work as the browser hides a page during navigation. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pagehide` on `Window`. The TypeScript DOM event map associates that key with `PageTransitionEvent`. The property `event.persisted` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: PageTransitionEvent) => console.log(event.persisted);
  target.addEventListener("pagehide", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pagehide", listener);
}
```

**Walkthrough.** Inspect persisted before discarding state. A cached page may return with its JavaScript objects intact. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, pagehide, PageTransitionEvent, TypeScript`

**Follow-ups:**

- What does event.persisted tell the handler?
- How would you test unmounting before the next pagehide event?

## case-ui-page-011 --- Detect a page restored from the back-forward cache

**question_id:** `case-ui-page-011`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Detect a page restored from the back-forward cache. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `pageshow` on `Window`. The TypeScript DOM event map associates that key with `PageTransitionEvent`. The property `event.persisted` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: PageTransitionEvent) => console.log(event.persisted);
  target.addEventListener("pageshow", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("pageshow", listener);
}
```

**Walkthrough.** Navigate back to a cached page. This can fire again without a fresh load. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, pageshow, PageTransitionEvent, TypeScript`

**Follow-ups:**

- What does event.persisted tell the handler?
- How would you test unmounting before the next pageshow event?

## case-ui-page-012 --- Restore history entry state on traversal

**question_id:** `case-ui-page-012`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Restore history entry state on traversal. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `popstate` on `Window`. The TypeScript DOM event map associates that key with `PopStateEvent`. The property `event.state` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: PopStateEvent) => console.log(event.state);
  target.addEventListener("popstate", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("popstate", listener);
}
```

**Walkthrough.** Going Back can activate a previous history entry. Calling pushState itself does not fire this event. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, popstate, PopStateEvent, TypeScript`

**Follow-ups:**

- What does event.state tell the handler?
- How would you test unmounting before the next popstate event?

## case-ui-page-013 --- Remove an earlier warning when a promise gains a late handler

**question_id:** `case-ui-page-013`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Remove an earlier warning when a promise gains a late handler. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `rejectionhandled` on `Window`. The TypeScript DOM event map associates that key with `PromiseRejectionEvent`. The property `event.reason` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: PromiseRejectionEvent) => console.log(event.reason);
  target.addEventListener("rejectionhandled", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("rejectionhandled", listener);
}
```

**Walkthrough.** A catch handler arrived after the rejection was reported. Correlate both reports using the promise. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, rejectionhandled, PromiseRejectionEvent, TypeScript`

**Follow-ups:**

- What does event.reason tell the handler?
- How would you test unmounting before the next rejectionhandled event?

## case-ui-page-014 --- Surface a promise rejection without a handler

**question_id:** `case-ui-page-014`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Surface a promise rejection without a handler. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `unhandledrejection` on `Window`. The TypeScript DOM event map associates that key with `PromiseRejectionEvent`. The property `event.reason` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: PromiseRejectionEvent) => console.log(event.reason);
  target.addEventListener("unhandledrejection", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("unhandledrejection", listener);
}
```

**Walkthrough.** A rejected promise currently lacks a handler. A late catch can still produce rejectionhandled. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, unhandledrejection, PromiseRejectionEvent, TypeScript`

**Follow-ups:**

- What does event.reason tell the handler?
- How would you test unmounting before the next unhandledrejection event?

## case-ui-page-015 --- Observe a local storage edit made in another tab

**question_id:** `case-ui-page-015`\
**topic_id:** `case-ui-page`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Observe a local storage edit made in another tab. For a TypeScript component holding a reference of type `Window`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `storage` on `Window`. The TypeScript DOM event map associates that key with `StorageEvent`. The property `event.key` is available without asserting a more specific target type.

**Real-world example** — page lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: Window) {
  const listener = (event: StorageEvent) => console.log(event.key);
  target.addEventListener("storage", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("storage", listener);
}
```

**Walkthrough.** Write localStorage in one tab and observe a second same-origin tab. The writing tab does not receive its own event. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Window, storage, StorageEvent, TypeScript`

**Follow-ups:**

- What does event.key tell the handler?
- How would you test unmounting before the next storage event?


## case-ui-page-incident-01 --- Browser Back restores stale account details

**question_id:** `case-ui-page-incident-01`\
**topic_id:** `case-ui-page`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

Browser Back restores stale account details. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
window.onload=refresh;
```

**Answer**

**What happens.** Browsers keep recently visited pages in the back-forward cache (bfcache), a frozen snapshot of the page including the JavaScript heap. When the user presses Back, the page is restored as it was: `load` and `DOMContentLoaded` don't fire again, so `refresh()` never runs and the user sees account details from before they changed them, or after they logged out.

**Fix.** Listen to `pageshow` and refresh when `e.persisted` is true, which means the page came from the bfcache. For sensitive pages, also re-check the session with the server, because a restored page may show data the user should no longer see.

**Watch for.** `Cache-Control: no-store` on the HTML currently stops many browsers from using the bfcache for that page, which is an alternative for highly sensitive views but costs performance. Use `pagehide` instead of `unload` (which blocks bfcache). The check: in an end-to-end test, change data, navigate away, go back, and assert the new value is shown.

**Real-world example** — corrected fragment

```typescript
window.onpageshow=e=>{if(e.persisted) refresh()};
```

**Regression check** — Navigate back after a session change. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Page lifecycle specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)

**Keywords:** `Page lifecycle, scenario, account, details`

**Follow-ups:**

- What changes if the signed-in account changes while away?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Document state
**topic_id:** `case-ui-document`
**priority:** `Strong`

## case-ui-document-001 --- Initialize an editor after parsing and deferred scripts

**question_id:** `case-ui-document-001`\
**topic_id:** `case-ui-document`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Initialize an editor after parsing and deferred scripts. For a TypeScript component holding a reference of type `Document`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `DOMContentLoaded` on `Document`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — document state in a view with a disposable lifetime.

```typescript
function watch(target: Document) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("DOMContentLoaded", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("DOMContentLoaded", listener);
}
```

**Walkthrough.** Parsing and deferred scripts have finished. Images can still be loading. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Document state specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Document, DOMContentLoaded, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next DOMContentLoaded event?

## case-ui-document-002 --- Report changes to the document loading state

**question_id:** `case-ui-document-002`\
**topic_id:** `case-ui-document`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Report changes to the document loading state. For a TypeScript component holding a reference of type `Document`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `readystatechange` on `Document`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — document state in a view with a disposable lifetime.

```typescript
function watch(target: Document) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("readystatechange", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("readystatechange", listener);
}
```

**Walkthrough.** Inspect readyState on each change. Interactive allows DOM access before all resources finish. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Document state specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Document, readystatechange, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next readystatechange event?

## case-ui-document-003 --- Pause polling when a tab becomes hidden

**question_id:** `case-ui-document-003`\
**topic_id:** `case-ui-document`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Pause polling when a tab becomes hidden. For a TypeScript component holding a reference of type `Document`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `visibilitychange` on `Document`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — document state in a view with a disposable lifetime.

```typescript
function watch(target: Document) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("visibilitychange", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("visibilitychange", listener);
}
```

**Walkthrough.** Switch tabs and read document.visibilityState. The same event describes hiding and returning. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Document state specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Document, visibilitychange, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next visibilitychange event?


## case-ui-document-incident-01 --- A hidden tab continues polling

**question_id:** `case-ui-document-incident-01`\
**topic_id:** `case-ui-document`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A hidden tab continues polling. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
window.onblur=stop;
```

**Answer**

**What happens.** `blur` means the window lost keyboard focus, not that the page is hidden. Clicking into DevTools or another window side by side blurs a page that is still visible, and switching tabs on mobile or minimizing may not fire `blur` reliably. Polling keeps running in background tabs, wasting battery and server capacity, while visible-but-unfocused dashboards stop updating.

**Fix.** Use the Page Visibility API: on `visibilitychange`, stop when `document.hidden` and start when visible. Make `start` and `stop` idempotent (ignore start when already running) and refresh immediately when the page becomes visible, so the user doesn't see stale data until the next tick.

**Watch for.** Browsers throttle timers in background tabs anyway, but not to zero. A dashboard that must update while visible-but-unfocused should not depend on focus at all. Consider server push (SSE or WebSocket) instead of polling. The check: mock `document.hidden`, dispatch `visibilitychange`, and assert the timer was cleared, then restarted exactly once.

**Real-world example** — corrected fragment

```typescript
document.onvisibilitychange=()=>document.hidden?stop():start();
```

**Regression check** — Hide and restore the tab twice. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Document state specification](https://html.spec.whatwg.org/multipage/indices.html#events-2)

**Keywords:** `Document state, scenario, continues, polling`

**Follow-ups:**

- What changes if a request is pending when the tab hides?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Media recording
**topic_id:** `case-ui-record`
**priority:** `Strong`

## case-ui-record-001 --- Collect a recorded blob delivered by the browser

**question_id:** `case-ui-record-001`\
**topic_id:** `case-ui-record`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Collect a recorded blob delivered by the browser. For a TypeScript component holding a reference of type `MediaRecorder`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `dataavailable` on `MediaRecorder`. The TypeScript DOM event map associates that key with `BlobEvent`. The property `event.data` is available without asserting a more specific target type.

**Real-world example** — media recording in a view with a disposable lifetime.

```typescript
function watch(target: MediaRecorder) {
  const listener = (event: BlobEvent) => console.log(event.data);
  target.addEventListener("dataavailable", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("dataavailable", listener);
}
```

**Walkthrough.** Collect each blob in order. Stopping the recorder can deliver one final chunk before stop. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media recording specification](https://www.w3.org/TR/mediastream-recording/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `MediaRecorder, dataavailable, BlobEvent, TypeScript`

**Follow-ups:**

- What does event.data tell the handler?
- How would you test unmounting before the next dataavailable event?

## case-ui-record-002 --- Update the recording badge on resumption

**question_id:** `case-ui-record-002`\
**topic_id:** `case-ui-record`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Update the recording badge on resumption. For a TypeScript component holding a reference of type `MediaRecorder`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `resume` on `MediaRecorder`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media recording in a view with a disposable lifetime.

```typescript
function watch(target: MediaRecorder) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("resume", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("resume", listener);
}
```

**Walkthrough.** New data can accumulate again after a recording pause. Existing chunks still belong to the same recording. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media recording specification](https://www.w3.org/TR/mediastream-recording/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `MediaRecorder, resume, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next resume event?

## case-ui-record-003 --- Start the recording clock when capture begins

**question_id:** `case-ui-record-003`\
**topic_id:** `case-ui-record`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Start the recording clock when capture begins. For a TypeScript component holding a reference of type `MediaRecorder`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `start` on `MediaRecorder`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media recording in a view with a disposable lifetime.

```typescript
function watch(target: MediaRecorder) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("start", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("start", listener);
}
```

**Walkthrough.** Recording has begun. The first data chunk can arrive later. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media recording specification](https://www.w3.org/TR/mediastream-recording/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `MediaRecorder, start, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next start event?

## case-ui-record-004 --- Finish recording after the final data delivery

**question_id:** `case-ui-record-004`\
**topic_id:** `case-ui-record`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Finish recording after the final data delivery. For a TypeScript component holding a reference of type `MediaRecorder`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `stop` on `MediaRecorder`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — media recording in a view with a disposable lifetime.

```typescript
function watch(target: MediaRecorder) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("stop", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("stop", listener);
}
```

**Walkthrough.** The recorder delivers its last dataavailable before this point, so assemble the collected chunks here. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Media recording specification](https://www.w3.org/TR/mediastream-recording/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `MediaRecorder, stop, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next stop event?


## case-ui-record-incident-01 --- A recorded clip misses the final chunk

**question_id:** `case-ui-record-incident-01`\
**topic_id:** `case-ui-record`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A recorded clip misses the final chunk. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
recorder.stop(); upload(chunks);
```

**Answer**

**What happens.** `MediaRecorder.stop()` is asynchronous. It schedules a final `dataavailable` event carrying the last buffered data, followed by the `stop` event. Calling `upload(chunks)` right after `stop()` runs *before* that last chunk is added, so the end of the recording is missing.

**Fix.** Collect chunks in `ondataavailable` (skip empty ones), and do the upload in `onstop`, which fires after the final `dataavailable`. Register the handlers before calling `stop()`. Build the file with `new Blob(chunks, { type: recorder.mimeType })`.

**Watch for.** Handle `onerror`, and stop the `MediaStream` tracks afterwards so the camera or microphone indicator turns off. Use `start(timeslice)` for long recordings so data arrives incrementally and a crash doesn't lose everything. The check: with a fake recorder that emits a final chunk asynchronously, assert the uploaded blob contains every chunk, including the last.

**Real-world example** — corrected fragment

```typescript
recorder.onstop=()=>upload(chunks); recorder.stop();
```

**Regression check** — Emit a final chunk before stop. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Media recording, scenario, final, chunk`

**Follow-ups:**

- What changes if the final chunk is empty?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- IndexedDB transactions
**topic_id:** `case-ui-idb`
**priority:** `Strong`

## case-ui-idb-001 --- Show saved status only after transaction commit

**question_id:** `case-ui-idb-001`\
**topic_id:** `case-ui-idb`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Show saved status only after transaction commit. For a TypeScript component holding a reference of type `IDBTransaction`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `complete` on `IDBTransaction`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — indexeddb transactions in a view with a disposable lifetime.

```typescript
function watch(target: IDBTransaction) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("complete", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("complete", listener);
}
```

**Walkthrough.** An IndexedDB request may succeed before a later write fails. This transaction event confirms the group committed. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [IndexedDB transactions specification](https://w3c.github.io/IndexedDB/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `IDBTransaction, complete, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next complete event?

## case-ui-idb-002 --- Roll back optimistic UI when the database transaction aborts

**question_id:** `case-ui-idb-002`\
**topic_id:** `case-ui-idb`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Roll back optimistic UI when the database transaction aborts. For a TypeScript component holding a reference of type `IDBTransaction`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `abort` on `IDBTransaction`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — indexeddb transactions in a view with a disposable lifetime.

```typescript
function watch(target: IDBTransaction) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("abort", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("abort", listener);
}
```

**Walkthrough.** Cancellation is terminal for the current operation. Start a fresh operation for a retry. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [IndexedDB transactions specification](https://w3c.github.io/IndexedDB/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `IDBTransaction, abort, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next abort event?

## case-ui-idb-003 --- Report a request error bubbling through the transaction

**question_id:** `case-ui-idb-003`\
**topic_id:** `case-ui-idb`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Report a request error bubbling through the transaction. For a TypeScript component holding a reference of type `IDBTransaction`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `error` on `IDBTransaction`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — indexeddb transactions in a view with a disposable lifetime.

```typescript
function watch(target: IDBTransaction) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("error", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("error", listener);
}
```

**Walkthrough.** The operation failed. Use the diagnostics available on the target before deciding whether retrying makes sense. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [IndexedDB transactions specification](https://w3c.github.io/IndexedDB/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `IDBTransaction, error, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next error event?


## case-ui-idb-incident-01 --- An IndexedDB save reports success before rollback

**question_id:** `case-ui-idb-incident-01`\
**topic_id:** `case-ui-idb`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An IndexedDB save reports success before rollback. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
request.onsuccess=showSaved;
```

**Answer**

**What happens.** In IndexedDB, a request's `success` means that one operation executed inside the transaction. The transaction can still abort afterwards: a later request in the same transaction fails (constraint error), quota is exceeded at commit, or the code calls `abort()`. Everything is then rolled back, but the user was already told "Saved".

**Fix.** Report the outcome on the *transaction*: `tx.oncomplete` for success, and `tx.onabort` / `tx.onerror` for failure (`tx.error` has the reason). With a promise wrapper, resolve on `complete`, not on the last request's `success`.

**Watch for.** Transactions auto-commit when there are no pending requests and control returns to the event loop, so awaiting an unrelated promise (like `fetch`) in the middle closes the transaction and later requests fail with `TransactionInactiveError`. Durability defaults vary by browser; pass `{ durability: 'strict' }` if needed. The check: add a second put that violates a unique index and assert the UI shows failure and the first record was not persisted.

**Real-world example** — corrected fragment

```typescript
tx.oncomplete=showSaved; tx.onabort=showFailure;
```

**Regression check** — Abort after the first successful write. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [IndexedDB transactions specification](https://w3c.github.io/IndexedDB/)

**Keywords:** `IndexedDB transactions, scenario, before, rollback`

**Follow-ups:**

- What changes if a second object store write fails?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- IndexedDB requests
**topic_id:** `case-ui-request`
**priority:** `Strong`

## case-ui-request-001 --- Prompt other tabs to close connections delaying an upgrade

**question_id:** `case-ui-request-001`\
**topic_id:** `case-ui-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Prompt other tabs to close connections delaying an upgrade. For a TypeScript component holding a reference of type `IDBOpenDBRequest`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `blocked` on `IDBOpenDBRequest`. The TypeScript DOM event map associates that key with `IDBVersionChangeEvent`. The property `event.oldVersion` is available without asserting a more specific target type.

**Real-world example** — indexeddb requests in a view with a disposable lifetime.

```typescript
function watch(target: IDBOpenDBRequest) {
  const listener = (event: IDBVersionChangeEvent) => console.log(event.oldVersion);
  target.addEventListener("blocked", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("blocked", listener);
}
```

**Walkthrough.** Keep an older database connection open in another tab. The upgrade waits until blocking connections close. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [IndexedDB requests specification](https://w3c.github.io/IndexedDB/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `IDBOpenDBRequest, blocked, IDBVersionChangeEvent, TypeScript`

**Follow-ups:**

- What does event.oldVersion tell the handler?
- How would you test unmounting before the next blocked event?

## case-ui-request-002 --- Create indexes during a database version upgrade

**question_id:** `case-ui-request-002`\
**topic_id:** `case-ui-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Create indexes during a database version upgrade. For a TypeScript component holding a reference of type `IDBOpenDBRequest`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `upgradeneeded` on `IDBOpenDBRequest`. The TypeScript DOM event map associates that key with `IDBVersionChangeEvent`. The property `event.oldVersion` is available without asserting a more specific target type.

**Real-world example** — indexeddb requests in a view with a disposable lifetime.

```typescript
function watch(target: IDBOpenDBRequest) {
  const listener = (event: IDBVersionChangeEvent) => console.log(event.oldVersion);
  target.addEventListener("upgradeneeded", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("upgradeneeded", listener);
}
```

**Walkthrough.** Open a higher database version. Perform schema changes in this version change transaction. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [IndexedDB requests specification](https://w3c.github.io/IndexedDB/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `IDBOpenDBRequest, upgradeneeded, IDBVersionChangeEvent, TypeScript`

**Follow-ups:**

- What does event.oldVersion tell the handler?
- How would you test unmounting before the next upgradeneeded event?

## case-ui-request-003 --- Use an opened database after a successful open request

**question_id:** `case-ui-request-003`\
**topic_id:** `case-ui-request`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Use an opened database after a successful open request. For a TypeScript component holding a reference of type `IDBOpenDBRequest`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `success` on `IDBOpenDBRequest`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — indexeddb requests in a view with a disposable lifetime.

```typescript
function watch(target: IDBOpenDBRequest) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("success", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("success", listener);
}
```

**Walkthrough.** Read the request result here. A later failure can still roll back the enclosing transaction. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [IndexedDB requests specification](https://w3c.github.io/IndexedDB/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `IDBOpenDBRequest, success, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next success event?


## case-ui-request-incident-01 --- An upload progress bar tracks the response

**question_id:** `case-ui-request-incident-01`\
**topic_id:** `case-ui-request`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

An upload progress bar tracks the response. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
xhr.onprogress=update;
```

**Answer**

**What happens.** On `XMLHttpRequest`, `xhr.onprogress` reports *download* progress (response bytes arriving). During a large upload it doesn't fire until the server starts responding, so the bar sits at zero and then jumps to 100 %. Upload progress is reported on a separate object, `xhr.upload`.

**Fix.** Attach `xhr.upload.onprogress` *before* calling `send()`, because listeners added after `send` may not trigger the progress events. Use `e.loaded / e.total` when `e.lengthComputable`, otherwise show an indeterminate indicator. Handle `upload.onload`, `onerror`, `onabort` and `ontimeout` too.

**Watch for.** Attaching an upload listener makes a cross-origin request non-simple, so CORS preflight is required. `fetch()` has no upload progress events in most browsers, which is why XHR is still used here. 100 % uploaded is not "saved": wait for the server's response before showing success. The check: with a fake XHR, emit upload progress events and assert the bar values.

**Real-world example** — corrected fragment

```typescript
xhr.upload.onprogress=e=>e.lengthComputable?percent(e.loaded/e.total):busy();
```

**Regression check** — Simulate progress with an unknown total. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [XMLHttpRequest: upload property](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/upload)
- [ProgressEvent](https://developer.mozilla.org/en-US/docs/Web/API/ProgressEvent)

**Keywords:** `IndexedDB requests, scenario, tracks, response`

**Follow-ups:**

- What changes if the server rejects the upload after all bytes arrive?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Web workers
**topic_id:** `case-ui-worker`
**priority:** `Strong`

## case-ui-worker-001 --- Report a worker script execution failure

**question_id:** `case-ui-worker-001`\
**topic_id:** `case-ui-worker`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Report a worker script execution failure. For a TypeScript component holding a reference of type `Worker`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `error` on `Worker`. The TypeScript DOM event map associates that key with `ErrorEvent`. The property `event.message` is available without asserting a more specific target type.

**Real-world example** — web workers in a view with a disposable lifetime.

```typescript
function watch(target: Worker) {
  const listener = (event: ErrorEvent) => console.log(event.message);
  target.addEventListener("error", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("error", listener);
}
```

**Walkthrough.** The operation failed. Use the diagnostics available on the target before deciding whether retrying makes sense. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Web workers specification](https://html.spec.whatwg.org/multipage/workers.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Worker, error, ErrorEvent, TypeScript`

**Follow-ups:**

- What does event.message tell the handler?
- How would you test unmounting before the next error event?

## case-ui-worker-002 --- Accept a computed result from a background worker

**question_id:** `case-ui-worker-002`\
**topic_id:** `case-ui-worker`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Accept a computed result from a background worker. For a TypeScript component holding a reference of type `Worker`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `message` on `Worker`. The TypeScript DOM event map associates that key with `MessageEvent`. The property `event.data` is available without asserting a more specific target type.

**Real-world example** — web workers in a view with a disposable lifetime.

```typescript
function watch(target: Worker) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("message", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("message", listener);
}
```

**Walkthrough.** Receiving a message proves delivery to the handler. Validate the payload before updating the UI. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Web workers specification](https://html.spec.whatwg.org/multipage/workers.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Worker, message, MessageEvent, TypeScript`

**Follow-ups:**

- What does event.data tell the handler?
- How would you test unmounting before the next message event?

## case-ui-worker-003 --- Diagnose failure to deserialize a worker response

**question_id:** `case-ui-worker-003`\
**topic_id:** `case-ui-worker`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Diagnose failure to deserialize a worker response. For a TypeScript component holding a reference of type `Worker`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `messageerror` on `Worker`. The TypeScript DOM event map associates that key with `MessageEvent`. The property `event.data` is available without asserting a more specific target type.

**Real-world example** — web workers in a view with a disposable lifetime.

```typescript
function watch(target: Worker) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("messageerror", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("messageerror", listener);
}
```

**Walkthrough.** Deserialization failed before the ordinary message handler could consume the payload. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Web workers specification](https://html.spec.whatwg.org/multipage/workers.html)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `Worker, messageerror, MessageEvent, TypeScript`

**Follow-ups:**

- What does event.data tell the handler?
- How would you test unmounting before the next messageerror event?


## case-ui-worker-incident-01 --- A transferred buffer appears empty

**question_id:** `case-ui-worker-incident-01`\
**topic_id:** `case-ui-worker`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A transferred buffer appears empty. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
worker.postMessage(buffer,[buffer]);
```

**Answer**

**What happens.** The second argument to `postMessage` is the *transfer list*. Transferring an `ArrayBuffer` moves ownership to the worker without copying, and the sender's buffer is *detached*: its `byteLength` becomes 0 and any view over it is empty. Code that keeps using `buffer` after sending sees nothing.

**Fix.** Decide who owns the bytes. If both sides need them, omit the transfer list so the data is structured-cloned (a copy). If only the worker needs it, transfer it for speed and stop using it in the sender. Alternatively transfer a copy (`buffer.slice(0)`) and keep the original.

**Watch for.** Copying large buffers costs time and memory, so transfer for big payloads and hand the result back by transferring again. `SharedArrayBuffer` shares memory without copying but needs cross-origin isolation and `Atomics` for correct synchronisation. The check: after `postMessage(buffer)` without a transfer list, assert `buffer.byteLength` is unchanged, and with transfer assert it is 0.

**Real-world example** — corrected fragment

```typescript
worker.postMessage(buffer);
```

**Regression check** — Read the sender byte length after posting. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Web workers specification](https://html.spec.whatwg.org/multipage/workers.html)

**Keywords:** `Web workers, scenario, appears, empty`

**Follow-ups:**

- What changes if the worker needs exclusive ownership?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- WebSocket lifecycle
**topic_id:** `case-ui-socket`
**priority:** `Strong`

## case-ui-socket-001 --- Flush queued messages after a socket connects

**question_id:** `case-ui-socket-001`\
**topic_id:** `case-ui-socket`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Flush queued messages after a socket connects. For a TypeScript component holding a reference of type `WebSocket`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `open` on `WebSocket`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — websocket lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: WebSocket) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("open", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("open", listener);
}
```

**Walkthrough.** The connection is available. Application messages arrive separately and may still fail validation. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [WebSocket lifecycle specification](https://websockets.spec.whatwg.org/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `WebSocket, open, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next open event?

## case-ui-socket-002 --- Inspect the close code after a socket shuts down

**question_id:** `case-ui-socket-002`\
**topic_id:** `case-ui-socket`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Inspect the close code after a socket shuts down. For a TypeScript component holding a reference of type `WebSocket`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `close` on `WebSocket`. The TypeScript DOM event map associates that key with `CloseEvent`. The property `event.code` is available without asserting a more specific target type.

**Real-world example** — websocket lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: WebSocket) {
  const listener = (event: CloseEvent) => console.log(event.code);
  target.addEventListener("close", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("close", listener);
}
```

**Walkthrough.** Inspect the close code and reason before deciding whether to reconnect. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [WebSocket lifecycle specification](https://websockets.spec.whatwg.org/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `WebSocket, close, CloseEvent, TypeScript`

**Follow-ups:**

- What does event.code tell the handler?
- How would you test unmounting before the next close event?

## case-ui-socket-003 --- Decode an inbound WebSocket frame payload

**question_id:** `case-ui-socket-003`\
**topic_id:** `case-ui-socket`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Decode an inbound WebSocket frame payload. For a TypeScript component holding a reference of type `WebSocket`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `message` on `WebSocket`. The TypeScript DOM event map associates that key with `MessageEvent`. The property `event.data` is available without asserting a more specific target type.

**Real-world example** — websocket lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: WebSocket) {
  const listener = (event: MessageEvent) => console.log(event.data);
  target.addEventListener("message", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("message", listener);
}
```

**Walkthrough.** Receiving a message proves delivery to the handler. Validate the payload before updating the UI. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [WebSocket lifecycle specification](https://websockets.spec.whatwg.org/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `WebSocket, message, MessageEvent, TypeScript`

**Follow-ups:**

- What does event.data tell the handler?
- How would you test unmounting before the next message event?

## case-ui-socket-004 --- Observe a socket transport failure

**question_id:** `case-ui-socket-004`\
**topic_id:** `case-ui-socket`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Observe a socket transport failure. For a TypeScript component holding a reference of type `WebSocket`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `error` on `WebSocket`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — websocket lifecycle in a view with a disposable lifetime.

```typescript
function watch(target: WebSocket) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("error", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("error", listener);
}
```

**Walkthrough.** The operation failed. Use the diagnostics available on the target before deciding whether retrying makes sense. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [WebSocket lifecycle specification](https://websockets.spec.whatwg.org/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `WebSocket, error, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next error event?


## case-ui-socket-incident-01 --- A greeting fails on slow connections

**question_id:** `case-ui-socket-incident-01`\
**topic_id:** `case-ui-socket`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A greeting fails on slow connections. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
socket.send("hello");
```

**Answer**

**What happens.** `new WebSocket(url)` returns immediately in the `CONNECTING` state. Calling `send()` before the handshake completes throws `InvalidStateError`. On a fast local network the handshake often completes before your code runs, so the bug shows up only on slow or mobile connections.

**Fix.** Send after the `open` event: `socket.addEventListener('open', () => socket.send('hello'), { once: true })`. For an app that sends at any time, wrap the socket with a small outbox: queue messages while connecting and flush them on `open`.

**Watch for.** Handle `close` before `open` (server rejected the connection) and reconnect with exponential backoff and jitter. On reconnect, re-send the greeting or authentication, because it applies per connection. Check `bufferedAmount` if you send a lot, to avoid unbounded buffering. The check: with a fake socket that opens after a delay, assert nothing is sent before `open` and the greeting is sent exactly once after.

**Real-world example** — corrected fragment

```typescript
socket.addEventListener("open",()=>socket.send("hello"),{once:true});
```

**Regression check** — Delay the open event and verify no premature send. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [WebSocket lifecycle specification](https://websockets.spec.whatwg.org/)

**Keywords:** `WebSocket lifecycle, scenario, slow, connections`

**Follow-ups:**

- What changes if the connection closes before opening?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Local file reads
**topic_id:** `case-ui-reader`
**priority:** `Strong`

## case-ui-reader-001 --- Parse a successfully read local file

**question_id:** `case-ui-reader-001`\
**topic_id:** `case-ui-reader`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Parse a successfully read local file. For a TypeScript component holding a reference of type `FileReader`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `load` on `FileReader`. The TypeScript DOM event map associates that key with `ProgressEvent<FileReader>`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — local file reads in a view with a disposable lifetime.

```typescript
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("load", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("load", listener);
}
```

**Walkthrough.** A successful read now exposes the result. A cancelled read follows the abort path instead. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Local file reads specification](https://www.w3.org/TR/FileAPI/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `FileReader, load, ProgressEvent<FileReader>, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next load event?

## case-ui-reader-002 --- Release the reader indicator after any terminal outcome

**question_id:** `case-ui-reader-002`\
**topic_id:** `case-ui-reader`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Release the reader indicator after any terminal outcome. For a TypeScript component holding a reference of type `FileReader`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `loadend` on `FileReader`. The TypeScript DOM event map associates that key with `ProgressEvent<FileReader>`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — local file reads in a view with a disposable lifetime.

```typescript
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("loadend", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("loadend", listener);
}
```

**Walkthrough.** A failed or cancelled read also ends. Use this for cleanup and handle successful data separately. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Local file reads specification](https://www.w3.org/TR/FileAPI/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `FileReader, loadend, ProgressEvent<FileReader>, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next loadend event?

## case-ui-reader-003 --- Update a file read percentage as bytes arrive

**question_id:** `case-ui-reader-003`\
**topic_id:** `case-ui-reader`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Update a file read percentage as bytes arrive. For a TypeScript component holding a reference of type `FileReader`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `progress` on `FileReader`. The TypeScript DOM event map associates that key with `ProgressEvent<FileReader>`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — local file reads in a view with a disposable lifetime.

```typescript
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("progress", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("progress", listener);
}
```

**Walkthrough.** Compare loaded with total only when lengthComputable is true. The final result belongs to the load handler. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Local file reads specification](https://www.w3.org/TR/FileAPI/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `FileReader, progress, ProgressEvent<FileReader>, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next progress event?

## case-ui-reader-004 --- Discard a canceled local file read

**question_id:** `case-ui-reader-004`\
**topic_id:** `case-ui-reader`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Discard a canceled local file read. For a TypeScript component holding a reference of type `FileReader`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `abort` on `FileReader`. The TypeScript DOM event map associates that key with `ProgressEvent<FileReader>`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — local file reads in a view with a disposable lifetime.

```typescript
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("abort", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("abort", listener);
}
```

**Walkthrough.** Cancellation is terminal for the current operation. Start a fresh operation for a retry. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Local file reads specification](https://www.w3.org/TR/FileAPI/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `FileReader, abort, ProgressEvent<FileReader>, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next abort event?

## case-ui-reader-005 --- Display a local file access failure

**question_id:** `case-ui-reader-005`\
**topic_id:** `case-ui-reader`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Display a local file access failure. For a TypeScript component holding a reference of type `FileReader`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `error` on `FileReader`. The TypeScript DOM event map associates that key with `ProgressEvent<FileReader>`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — local file reads in a view with a disposable lifetime.

```typescript
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("error", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("error", listener);
}
```

**Walkthrough.** The operation failed. Use the diagnostics available on the target before deciding whether retrying makes sense. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Local file reads specification](https://www.w3.org/TR/FileAPI/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `FileReader, error, ProgressEvent<FileReader>, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next error event?

## case-ui-reader-006 --- Mark a local file read as in progress

**question_id:** `case-ui-reader-006`\
**topic_id:** `case-ui-reader`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

Mark a local file read as in progress. For a TypeScript component holding a reference of type `FileReader`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `loadstart` on `FileReader`. The TypeScript DOM event map associates that key with `ProgressEvent<FileReader>`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — local file reads in a view with a disposable lifetime.

```typescript
function watch(target: FileReader) {
  const listener = (event: ProgressEvent<FileReader>) => console.log(event.type);
  target.addEventListener("loadstart", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("loadstart", listener);
}
```

**Walkthrough.** The operation has begun. No complete result is available yet. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Local file reads specification](https://www.w3.org/TR/FileAPI/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `FileReader, loadstart, ProgressEvent<FileReader>, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next loadstart event?


## case-ui-reader-incident-01 --- A file preview shows null

**question_id:** `case-ui-reader-incident-01`\
**topic_id:** `case-ui-reader`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A file preview shows null. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
reader.readAsText(file); preview(reader.result);
```

**Answer**

**What happens.** `FileReader.readAsText` starts an asynchronous read and returns immediately. `reader.result` is `null` until the `load` event fires, so `preview(reader.result)` runs too early and shows nothing.

**Fix.** Register `onload` (and `onerror`) before starting the read, and use `reader.result` inside the handler. In modern code the simplest option is the promise API on `Blob`/`File`: `const text = await file.text();` (or `arrayBuffer()`), wrapped in `try/catch` for the error case.

**Watch for.** Reading a large file into memory can freeze or crash the tab, so check `file.size` first and use `file.stream()` or `slice()` for big files. `readAsText` assumes UTF-8 unless told otherwise. The file type from the browser is only a hint, so validate content on the server. The check: call the preview function with a `new File(['hello'], 'a.txt')` and assert the preview shows `hello` after awaiting.

**Real-world example** — corrected fragment

```typescript
reader.onload=()=>preview(reader.result); reader.onerror=showError; reader.readAsText(file);
```

**Regression check** — Simulate an error and verify preview remains untouched. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Local file reads specification](https://www.w3.org/TR/FileAPI/)

**Keywords:** `Local file reads, scenario, shows, null`

**Follow-ups:**

- What changes if a second file is selected mid-read?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Cancellation
**topic_id:** `case-ui-signal`
**priority:** `Strong`

## case-ui-signal-001 --- React when a shared cancellation signal trips

**question_id:** `case-ui-signal-001`\
**topic_id:** `case-ui-signal`\
**difficulty:** `Mid`\
**question_type:** `Scenario / Practical`

**Question**

React when a shared cancellation signal trips. For a TypeScript component holding a reference of type `AbortSignal`, which event should it listen for? Show a typed subscription with teardown.

**Answer**

Listen for `abort` on `AbortSignal`. The TypeScript DOM event map associates that key with `Event`. The property `event.type` is available without asserting a more specific target type.

**Real-world example** — cancellation in a view with a disposable lifetime.

```typescript
function watch(target: AbortSignal) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("abort", listener);
  // Keep the original function reference for teardown.
  return () => target.removeEventListener("abort", listener);
}
```

**Walkthrough.** Abort the controller twice. The signal transitions only once. A listener attached after that transition must inspect aborted because the event is not replayed. Call the function returned by `watch` and repeat the action. This listener should now stay silent.

**Official documentation**

- [Cancellation specification](https://dom.spec.whatwg.org/)
- [DOM event listeners](https://dom.spec.whatwg.org/#interface-eventtarget)

**Keywords:** `AbortSignal, abort, Event, TypeScript`

**Follow-ups:**

- What does event.type tell the handler?
- How would you test unmounting before the next abort event?

## case-ui-signal-incident-01 --- A second search cancels immediately

**question_id:** `case-ui-signal-incident-01`\
**topic_id:** `case-ui-signal`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A second search cancels immediately. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
fetch(url,{signal:previous.signal});
```

**Answer**

**What happens.** An `AbortSignal` is one-way: once its controller has called `abort()`, the signal stays aborted forever. The code aborts the previous search and then reuses the same signal for the next `fetch`, which rejects immediately with `AbortError`, so every search after the first fails.

**Fix.** Use one controller per request. Abort the previous controller, create a new `AbortController`, and pass its signal to the new fetch. Catch `AbortError` and ignore it, because it is an expected outcome, not a failure to show the user.

**Watch for.** Even with abort, check that the response belongs to the latest query before rendering, because a response can complete just before `abort()` runs. `AbortSignal.timeout(ms)` and `AbortSignal.any([...])` combine a timeout with user cancellation. The check: start search A, start search B, resolve A late, and assert only B's results are rendered and no error is shown.

**Real-world example** — corrected fragment

```typescript
previous.abort(); previous=new AbortController(); await fetch(url,{signal:previous.signal});
```

**Regression check** — Cancel the first search and resolve the next. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Cancellation specification](https://dom.spec.whatwg.org/)

**Keywords:** `Cancellation, scenario, cancels, immediately`

**Follow-ups:**

- What changes if the previous fetch has already resolved?
- How would you isolate this behavior from unrelated browser or network timing?
