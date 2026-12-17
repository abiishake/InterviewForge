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
  return () => target.removeEventListener("beforeinput", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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

Listen for `input` on `HTMLInputElement`. The TypeScript DOM event map in TypeScript 5.9 and earlier (the version this application's Angular frontend uses) associates that key with `Event`; TypeScript 6.0 changed it to `InputEvent`, which adds `inputType` and `data`. Typing the listener parameter as `Event` compiles on both, and the property `event.type` is available without asserting a more specific target type.

**Real-world example** — editing and form events in a view with a disposable lifetime.

```typescript
function watch(target: HTMLInputElement) {
  const listener = (event: Event) => console.log(event.type);
  target.addEventListener("input", listener);
  return () => target.removeEventListener("input", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("change", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("invalid", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("select", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("focus", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("blur", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("focusin", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("focusout", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("keydown", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("keyup", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("compositionstart", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("compositionupdate", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("compositionend", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("copy", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("paste", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("cut", listener);
}
```

Use the input reference for the current value. Programmatic assignments do not reproduce the entire user editing sequence. Removal uses the same event name, function identity and capture setting as registration.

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

Keyboard events miss paste and speech input. Observe actual edits and refresh explicitly for programmatic changes.

**Real-world example**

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
  return () => target.removeEventListener("formdata", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("submit", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("reset", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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

A click handler covers only one submission path. Handle form submission and prevent default navigation synchronously.

**Real-world example**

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
  return () => target.removeEventListener("click", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("dblclick", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("auxclick", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("contextmenu", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("mousedown", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("mouseup", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("mouseenter", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("mouseleave", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("mousemove", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("mouseover", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("mouseout", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("wheel", listener);
}
```

Check the origin of the event when controls are nested. An event on a child can also reach the parent during propagation. Removal uses the same event name, function identity and capture setting as registration.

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

Mouseout bubbles during transitions between descendants. Use a boundary crossing event for the whole menu.

**Real-world example**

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
  return () => target.removeEventListener("pointerdown", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pointerup", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pointermove", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pointercancel", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pointerenter", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pointerleave", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pointerover", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pointerout", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("gotpointercapture", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("lostpointercapture", listener);
}
```

Use the pointer identifier to keep simultaneous gestures separate. Clear gesture state on cancellation as well as release. Removal uses the same event name, function identity and capture setting as registration.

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

Subsequent pointer events can target another element. Capture the active pointer and handle cancellation and lost capture.

**Real-world example**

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
  return () => target.removeEventListener("dragstart", listener);
}
```

Inspect transfer data only during the permitted stage of a drag. Treat content crossing into the page as untrusted. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("dragend", listener);
}
```

Inspect transfer data only during the permitted stage of a drag. Treat content crossing into the page as untrusted. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("drag", listener);
}
```

Inspect transfer data only during the permitted stage of a drag. Treat content crossing into the page as untrusted. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("dragenter", listener);
}
```

Inspect transfer data only during the permitted stage of a drag. Treat content crossing into the page as untrusted. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("dragleave", listener);
}
```

Inspect transfer data only during the permitted stage of a drag. Treat content crossing into the page as untrusted. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("dragover", listener);
}
```

Inspect transfer data only during the permitted stage of a drag. Treat content crossing into the page as untrusted. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("drop", listener);
}
```

Inspect transfer data only during the permitted stage of a drag. Treat content crossing into the page as untrusted. Removal uses the same event name, function identity and capture setting as registration.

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

The default dragover action keeps the target ineligible. Cancel dragover for acceptable items and prevent native drop navigation.

**Real-world example**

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
  return () => target.removeEventListener("loadedmetadata", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("loadeddata", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("loadstart", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("canplay", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("canplaythrough", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("play", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("playing", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pause", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("waiting", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("stalled", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("suspend", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("progress", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("durationchange", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("timeupdate", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("ratechange", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("volumechange", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("seeking", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("seeked", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("ended", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("emptied", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("abort", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("error", listener);
}
```

Read the playback state on the video element when the callback runs. Media events can recur after a source change. Removal uses the same event name, function identity and capture setting as registration.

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

Playback permission can reject the returned promise. Await actual playback and offer a user gesture on refusal.

**Real-world example**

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
  return () => target.removeEventListener("animationstart", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("animationiteration", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("animationend", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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

Animation completion bubbles from descendants. Filter by originating element and animation name.

**Real-world example**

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
  return () => target.removeEventListener("transitionrun", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("transitionstart", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("transitionend", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("transitioncancel", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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

Each transitioned property emits an event. Choose the authoritative property and handle cancellation separately.

**Real-world example**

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
  return () => target.removeEventListener("beforeunload", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("beforeprint", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("afterprint", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("hashchange", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("languagechange", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("message", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("messageerror", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("offline", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("online", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pagehide", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("pageshow", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("popstate", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("rejectionhandled", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("unhandledrejection", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("storage", listener);
}
```

A page can survive a navigation in the browser cache. Guard against installing a second listener when restoring its state. Removal uses the same event name, function identity and capture setting as registration.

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

A page restored from the back-forward cache may skip load. Refresh sensitive state on persisted restoration and revalidate server access.

**Real-world example**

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
  return () => target.removeEventListener("DOMContentLoaded", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("readystatechange", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("visibilitychange", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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

Focus and page visibility represent different states. Synchronize polling with visibility changes using idempotent start and stop.

**Real-world example**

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
  return () => target.removeEventListener("dataavailable", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("resume", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("start", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("stop", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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

The final dataavailable event arrives asynchronously before stop fires. Upload from the stop handler after collecting chunks.

**Real-world example**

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
  return () => target.removeEventListener("complete", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("abort", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("error", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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

One successful request does not guarantee transaction commit. Show success on transaction completion and handle abort.

**Real-world example**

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
  return () => target.removeEventListener("blocked", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("upgradeneeded", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("success", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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

The main request target reports incoming response bytes. Listen on the upload object before sending and handle unknown totals.

**Real-world example**

```typescript
xhr.upload.onprogress=e=>e.lengthComputable?percent(e.loaded/e.total):busy();
```

**Regression check** — Simulate progress with an unknown total. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [IndexedDB requests specification](https://w3c.github.io/IndexedDB/)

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
  return () => target.removeEventListener("error", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("message", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("messageerror", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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

Transfer detaches the sender's ArrayBuffer. Use structured cloning when both sides need independent bytes.

**Real-world example**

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
  return () => target.removeEventListener("open", listener);
}
```

Check the socket instance when reconnecting. An old callback can arrive after a replacement connection has opened. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("close", listener);
}
```

Check the socket instance when reconnecting. An old callback can arrive after a replacement connection has opened. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("message", listener);
}
```

Check the socket instance when reconnecting. An old callback can arrive after a replacement connection has opened. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("error", listener);
}
```

Check the socket instance when reconnecting. An old callback can arrive after a replacement connection has opened. Removal uses the same event name, function identity and capture setting as registration.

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

A newly constructed socket can still be connecting. Send after the open event and handle early close separately.

**Real-world example**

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
  return () => target.removeEventListener("load", listener);
}
```

Each reader has a lifecycle of its own. Guard against an older read updating the preview after a new file is selected. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("loadend", listener);
}
```

Each reader has a lifecycle of its own. Guard against an older read updating the preview after a new file is selected. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("progress", listener);
}
```

Each reader has a lifecycle of its own. Guard against an older read updating the preview after a new file is selected. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("abort", listener);
}
```

Each reader has a lifecycle of its own. Guard against an older read updating the preview after a new file is selected. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("error", listener);
}
```

Each reader has a lifecycle of its own. Guard against an older read updating the preview after a new file is selected. Removal uses the same event name, function identity and capture setting as registration.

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
  return () => target.removeEventListener("loadstart", listener);
}
```

Each reader has a lifecycle of its own. Guard against an older read updating the preview after a new file is selected. Removal uses the same event name, function identity and capture setting as registration.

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

FileReader completes asynchronously. Register success and error handlers before starting the read.

**Real-world example**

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
  return () => target.removeEventListener("abort", listener);
}
```

Keep the cleanup function with the component that owns the subscription. Call it on teardown so remounting the component cannot accumulate callbacks. Removal uses the same event name, function identity and capture setting as registration.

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

An aborted signal remains aborted for its lifetime. Create a fresh controller per search and cancel the prior one.

**Real-world example**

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
