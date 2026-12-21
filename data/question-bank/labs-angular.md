# TOPIC --- Angular forms diagnostics
**topic_id:** `lab-angular-forms`
**priority:** `Strong`

## lab-angular-forms-001 --- What does an ordinary control hold after reset?

**question_id:** `lab-angular-forms-001`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What does an ordinary control hold after reset? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("draft");
c.setValue("sent");
c.reset();
const actual = c.value;
```

**Answer**

The observed value is `null`. The nullable control uses null as its reset value when no explicit fallback was configured.

**Real-world example**

```javascript
const c=new FormControl("draft");
c.setValue("sent");
c.reset();
const actual = c.value;
expect(actual).toEqual(null);
```

**Reading the assertion.** The expression `c.value` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-002 --- Can a control return to its original nonnullable value?

**question_id:** `lab-angular-forms-002`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Can a control return to its original nonnullable value? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("draft",{nonNullable:true});
c.setValue("sent");
c.reset();
const actual = c.value;
```

**Answer**

The observed value is `"draft"`. The nonNullable option captures the constructor value as the default for a parameterless reset.

**Real-world example**

```javascript
const c=new FormControl("draft",{nonNullable:true});
c.setValue("sent");
c.reset();
const actual = c.value;
expect(actual).toEqual("draft");
```

**Reading the assertion.** The expression `c.value` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-003 --- Does setting a value from application code mark a field dirty?

**question_id:** `lab-angular-forms-003`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does setting a value from application code mark a field dirty? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("");
c.setValue("Ana");
const actual = [c.value,c.dirty,c.touched];
```

**Answer**

The observed value is `["Ana",false,false]`. Programmatic writes update the model independently from the interaction markers used to display validation feedback.

**Real-world example**

```javascript
const c=new FormControl("");
c.setValue("Ana");
const actual = [c.value,c.dirty,c.touched];
expect(actual).toEqual(["Ana",false,false]);
```

**Reading the assertion.** The expression `[c.value,c.dirty,c.touched]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-004 --- Which updates reach a valueChanges subscriber after a silent write?

**question_id:** `lab-angular-forms-004`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Which updates reach a valueChanges subscriber after a silent write? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl(0);
const seen=[];
c.valueChanges.subscribe(n=>seen.push(n));
c.setValue(1,{emitEvent:false});
c.setValue(2);
const actual = [c.value,seen];
```

**Answer**

The observed value is `[2,[2]]`. Suppressing event emission affects that operation and the next ordinary write publishes the new value without replaying the silent one.

**Real-world example**

```javascript
const c=new FormControl(0);
const seen=[];
c.valueChanges.subscribe(n=>seen.push(n));
c.setValue(1,{emitEvent:false});
c.setValue(2);
const actual = [c.value,seen];
expect(actual).toEqual([2,[2]]);
```

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-005 --- What happens to a manual server error after a valid edit?

**question_id:** `lab-angular-forms-005`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What happens to a manual server error after a valid edit? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("A");
c.setErrors({taken:true});
c.setValue("B");
const actual = [c.status,c.errors];
```

**Answer**

The observed value is `["VALID",null]`. An ordinary validation pass replaces manual errors so lasting server checks need a validator or explicit error state.

**Real-world example**

```javascript
const c=new FormControl("A");
c.setErrors({taken:true});
c.setValue("B");
const actual = [c.status,c.errors];
expect(actual).toEqual(["VALID",null]);
```

**Reading the assertion.** The expression `[c.status,c.errors]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-006 --- Can disabling a required control remove its own invalid status?

**question_id:** `lab-angular-forms-006`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Can disabling a required control remove its own invalid status? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("",Validators.required);
c.disable();
const actual = [c.status,c.valid,c.invalid];
```

**Answer**

The observed value is `["DISABLED",false,false]`. A disabled control has a separate status and therefore neither valid nor invalid evaluates to true.

**Real-world example**

```javascript
const c=new FormControl("",Validators.required);
c.disable();
const actual = [c.status,c.valid,c.invalid];
expect(actual).toEqual(["DISABLED",false,false]);
```

**Reading the assertion.** The expression `[c.status,c.valid,c.invalid]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-007 --- When does adding a validator actually change the reported errors?

**question_id:** `lab-angular-forms-007`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

When does adding a validator actually change the reported errors? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("");
c.addValidators(Validators.required);
const before=c.status;
c.updateValueAndValidity();
const actual = [before,c.status];
```

**Answer**

The observed value is `["VALID","INVALID"]`. Changing the validator collection requires an explicit recomputation before the current errors reflect it.

**Real-world example**

```javascript
const c=new FormControl("");
c.addValidators(Validators.required);
const before=c.status;
c.updateValueAndValidity();
const actual = [before,c.status];
expect(actual).toEqual(["VALID","INVALID"]);
```

**Reading the assertion.** The expression `[before,c.status]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-008 --- Why does removing an identical minimum validator fail?

**question_id:** `lab-angular-forms-008`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Why does removing an identical minimum validator fail? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const v=Validators.min(4);
const c=new FormControl(2,v);
c.removeValidators(Validators.min(4));
c.updateValueAndValidity();
const actual = [c.hasValidator(v),c.invalid];
```

**Answer**

The observed value is `[true,true]`. Each factory call creates a separate function reference and removal compares identity rather than the threshold argument.

**Real-world example**

```javascript
const v=Validators.min(4);
const c=new FormControl(2,v);
c.removeValidators(Validators.min(4));
c.updateValueAndValidity();
const actual = [c.hasValidator(v),c.invalid];
expect(actual).toEqual([true,true]);
```

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-009 --- Does a form field with deferred blur updates ignore direct model writes?

**question_id:** `lab-angular-forms-009`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does a form field with deferred blur updates ignore direct model writes? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("a",{updateOn:"blur"});
c.setValue("b");
const actual = [c.updateOn,c.value];
```

**Answer**

The observed value is `["blur","b"]`. The update strategy defers changes from the view while an explicit model write takes effect immediately.

**Real-world example**

```javascript
const c=new FormControl("a",{updateOn:"blur"});
c.setValue("b");
const actual = [c.updateOn,c.value];
expect(actual).toEqual(["blur","b"]);
```

**Reading the assertion.** The expression `[c.updateOn,c.value]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-010 --- Can a single reset change both data and enabled state?

**question_id:** `lab-angular-forms-010`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Can a single reset change both data and enabled state? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("a");
c.reset({value:"locked",disabled:true});
const actual = [c.value,c.status,c.pristine];
```

**Answer**

The observed value is `["locked","DISABLED",true]`. A form-state object supplies a value and disabled flag together and reset also clears interaction history.

**Real-world example**

```javascript
const c=new FormControl("a");
c.reset({value:"locked",disabled:true});
const actual = [c.value,c.status,c.pristine];
expect(actual).toEqual(["locked","DISABLED",true]);
```

**Reading the assertion.** The expression `[c.value,c.status,c.pristine]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular, FormControl, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormControl behavior does this assertion depend on?

## lab-angular-forms-011 --- Which disabled fields survive a form submission snapshot?

**question_id:** `lab-angular-forms-011`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Which disabled fields survive a form submission snapshot? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const g=new FormGroup({a:new FormControl(1),b:new FormControl({value:2,disabled:true})});
const actual = [g.value,g.getRawValue()];
```

**Answer**

The observed value is `[{"a":1},{"a":1,"b":2}]`. An enabled group excludes disabled controls from value but the raw snapshot retains their stored values.

**Real-world example**

```javascript
const g=new FormGroup({a:new FormControl(1),b:new FormControl({value:2,disabled:true})});
const actual = [g.value,g.getRawValue()];
expect(actual).toEqual([{"a":1},{"a":1,"b":2}]);
```

**Reading the assertion.** The expression `[g.value,g.getRawValue()]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormGroup](https://angular.dev/api/forms/FormGroup)

**Keywords:** `Angular, FormGroup, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormGroup behavior does this assertion depend on?

## lab-angular-forms-012 --- Why does contains disagree with get for a registered field?

**question_id:** `lab-angular-forms-012`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Why does contains disagree with get for a registered field? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const g=new FormGroup({a:new FormControl({value:1,disabled:true})});
const actual = [g.contains("a"),g.get("a")!==null];
```

**Answer**

The observed value is `[false,true]`. The contains method reports enabled membership while get can still resolve a disabled control by path.

**Real-world example**

```javascript
const g=new FormGroup({a:new FormControl({value:1,disabled:true})});
const actual = [g.contains("a"),g.get("a")!==null];
expect(actual).toEqual([false,true]);
```

**Reading the assertion.** The expression `[g.contains("a"),g.get("a")!==null]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormGroup](https://angular.dev/api/forms/FormGroup)

**Keywords:** `Angular, FormGroup, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormGroup behavior does this assertion depend on?

## lab-angular-forms-013 --- How does a nested patch preserve sibling settings?

**question_id:** `lab-angular-forms-013`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How does a nested patch preserve sibling settings? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const g=new FormGroup({prefs:new FormGroup({theme:new FormControl("dark"),size:new FormControl(2)})});
g.patchValue({prefs:{size:3}});
const actual = g.value;
```

**Answer**

The observed value is `{"prefs":{"theme":"dark","size":3}}`. Patching recurses through matching keys and leaves fields that were absent from the partial update untouched.

**Real-world example**

```javascript
const g=new FormGroup({prefs:new FormGroup({theme:new FormControl("dark"),size:new FormControl(2)})});
g.patchValue({prefs:{size:3}});
const actual = g.value;
expect(actual).toEqual({"prefs":{"theme":"dark","size":3}});
```

**Official documentation**

- [Angular — FormGroup](https://angular.dev/api/forms/FormGroup)

**Keywords:** `Angular, FormGroup, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormGroup behavior does this assertion depend on?

## lab-angular-forms-014 --- When can a parent still expose a stale aggregate value?

**question_id:** `lab-angular-forms-014`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

When can a parent still expose a stale aggregate value? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const g=new FormGroup({n:new FormControl(1)});
const seen=[];
g.controls.n.valueChanges.subscribe(()=>seen.push(g.value.n));
g.controls.n.setValue(2);
const actual = [seen,g.value.n];
```

**Answer**

The observed value is `[[1],2]`. The child value event runs before the parent finishes recomputing so observers needing aggregate data should subscribe to the group.

**Real-world example**

```javascript
const g=new FormGroup({n:new FormControl(1)});
const seen=[];
g.controls.n.valueChanges.subscribe(()=>seen.push(g.value.n));
g.controls.n.setValue(2);
const actual = [seen,g.value.n];
expect(actual).toEqual([[1],2]);
```

**Official documentation**

- [Angular — FormGroup](https://angular.dev/api/forms/FormGroup)

**Keywords:** `Angular, FormGroup, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormGroup behavior does this assertion depend on?

## lab-angular-forms-015 --- What changes immediately after an isolated child update?

**question_id:** `lab-angular-forms-015`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What changes immediately after an isolated child update? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const g=new FormGroup({v:new FormControl(1)});
g.controls.v.setValue(9,{onlySelf:true});
const actual = [g.value,g.getRawValue()];
```

**Answer**

The observed value is `[{"v":1},{"v":9}]`. The isolated update skips parent recomputation while raw traversal still reads the current child value directly.

**Real-world example**

```javascript
const g=new FormGroup({v:new FormControl(1)});
g.controls.v.setValue(9,{onlySelf:true});
const actual = [g.value,g.getRawValue()];
expect(actual).toEqual([{"v":1},{"v":9}]);
```

**Reading the assertion.** The expression `[g.value,g.getRawValue()]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormGroup](https://angular.dev/api/forms/FormGroup)

**Keywords:** `Angular, FormGroup, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormGroup behavior does this assertion depend on?

## lab-angular-forms-016 --- Does resetting part of a group behave like a patch?

**question_id:** `lab-angular-forms-016`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does resetting part of a group behave like a patch? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const g=new FormGroup({a:new FormControl(1),b:new FormControl(2)});
g.reset({a:8});
const actual = g.value;
```

**Answer**

The observed value is `{"a":8,"b":null}`. Reset visits every child and any omitted nullable child returns to its default rather than retaining its previous value.

**Real-world example**

```javascript
const g=new FormGroup({a:new FormControl(1),b:new FormControl(2)});
g.reset({a:8});
const actual = g.value;
expect(actual).toEqual({"a":8,"b":null});
```

**Reading the assertion.** The expression `g.value` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormGroup](https://angular.dev/api/forms/FormGroup)

**Keywords:** `Angular, FormGroup, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormGroup behavior does this assertion depend on?

## lab-angular-forms-017 --- How do you replace an existing field definition under the same name?

**question_id:** `lab-angular-forms-017`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How do you replace an existing field definition under the same name? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const g=new FormGroup({a:new FormControl("first")});
g.addControl("a",new FormControl("second"));
const old=g.value.a;
g.setControl("a",new FormControl("third"));
const actual = [old,g.value.a];
```

**Answer**

The observed value is `["first","third"]`. Adding a duplicate name preserves the original control and setControl explicitly replaces it and recalculates the group.

**Real-world example**

```javascript
const g=new FormGroup({a:new FormControl("first")});
g.addControl("a",new FormControl("second"));
const old=g.value.a;
g.setControl("a",new FormControl("third"));
const actual = [old,g.value.a];
expect(actual).toEqual(["first","third"]);
```

**Official documentation**

- [Angular — FormGroup](https://angular.dev/api/forms/FormGroup)

**Keywords:** `Angular, FormGroup, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormGroup behavior does this assertion depend on?

## lab-angular-forms-018 --- Can a submit action mark both nested and root controls touched?

**question_id:** `lab-angular-forms-018`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Can a submit action mark both nested and root controls touched? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const g=new FormGroup({user:new FormGroup({name:new FormControl("")})});
g.markAllAsTouched();
const actual = [g.touched,g.get(["user","name"]).touched,g.dirty];
```

**Answer**

The observed value is `[true,true,false]`. Touch propagation descends into the nested tree independently from the dirty state used for editing.

**Real-world example**

```javascript
const g=new FormGroup({user:new FormGroup({name:new FormControl("")})});
g.markAllAsTouched();
const actual = [g.touched,g.get(["user","name"]).touched,g.dirty];
expect(actual).toEqual([true,true,false]);
```

**Reading the assertion.** The expression `[g.touched,g.get(["user","name"]).touched,g.dirty]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormGroup](https://angular.dev/api/forms/FormGroup)

**Keywords:** `Angular, FormGroup, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormGroup behavior does this assertion depend on?

## lab-angular-forms-019 --- Do new controls count as user edits automatically?

**question_id:** `lab-angular-forms-019`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Do new controls count as user edits automatically? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const a=new FormArray([]);
a.push(new FormControl("added"));
const actual = [a.length,a.dirty];
```

**Answer**

The observed value is `[1,false]`. Changing the structure programmatically updates length and value but marking an unsaved edit is a separate decision.

**Real-world example**

```javascript
const a=new FormArray([]);
a.push(new FormControl("added"));
const actual = [a.length,a.dirty];
expect(actual).toEqual([1,false]);
```

**Reading the assertion.** The expression `[a.length,a.dirty]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormArray](https://angular.dev/api/forms/FormArray)

**Keywords:** `Angular, FormArray, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormArray behavior does this assertion depend on?

## lab-angular-forms-020 --- How are negative control positions interpreted?

**question_id:** `lab-angular-forms-020`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How are negative control positions interpreted? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const a=new FormArray([new FormControl("x"),new FormControl("y")]);
const actual = [a.at(-1).value,a.at(-3)===undefined];
```

**Answer**

The observed value is `["y",true]`. Negative indices wrap from the end and a position before the start returns undefined.

**Real-world example**

```javascript
const a=new FormArray([new FormControl("x"),new FormControl("y")]);
const actual = [a.at(-1).value,a.at(-3)===undefined];
expect(actual).toEqual(["y",true]);
```

**Reading the assertion.** The expression `[a.at(-1).value,a.at(-3)===undefined]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormArray](https://angular.dev/api/forms/FormArray)

**Keywords:** `Angular, FormArray, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormArray behavior does this assertion depend on?

## lab-angular-forms-021 --- What happens when a patch has more values than the control array?

**question_id:** `lab-angular-forms-021`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What happens when a patch has more values than the control array? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const a=new FormArray([new FormControl(1)]);
a.patchValue([2,3,4]);
const actual = [a.length,a.value];
```

**Answer**

The observed value is `[1,[2]]`. Patching writes only to existing indices and never manufactures missing controls for additional values.

**Real-world example**

```javascript
const a=new FormArray([new FormControl(1)]);
a.patchValue([2,3,4]);
const actual = [a.length,a.value];
expect(actual).toEqual([1,[2]]);
```

**Reading the assertion.** The expression `[a.length,a.value]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormArray](https://angular.dev/api/forms/FormArray)

**Keywords:** `Angular, FormArray, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormArray behavior does this assertion depend on?

## lab-angular-forms-022 --- Can removing an item change the meaning of a stored array index?

**question_id:** `lab-angular-forms-022`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Can removing an item change the meaning of a stored array index? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const a=new FormArray([new FormControl("A"),new FormControl("B"),new FormControl("C")]);
const chosen=a.at(1);
a.removeAt(0);
const actual = [chosen.value,a.at(1).value];
```

**Answer**

The observed value is `["B","C"]`. Removing an earlier row shifts subsequent positions so persistent selection should use an identifier or control reference.

**Real-world example**

```javascript
const a=new FormArray([new FormControl("A"),new FormControl("B"),new FormControl("C")]);
const chosen=a.at(1);
a.removeAt(0);
const actual = [chosen.value,a.at(1).value];
expect(actual).toEqual(["B","C"]);
```

**Official documentation**

- [Angular — FormArray](https://angular.dev/api/forms/FormArray)

**Keywords:** `Angular, FormArray, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormArray behavior does this assertion depend on?

## lab-angular-forms-023 --- How can an editor clear a dynamic array without sending intermediate notifications?

**question_id:** `lab-angular-forms-023`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How can an editor clear a dynamic array without sending intermediate notifications? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const a=new FormArray([new FormControl(1),new FormControl(2)]);
const seen=[];
a.valueChanges.subscribe(v=>seen.push(v));
a.clear({emitEvent:false});
const actual = [a.length,seen];
```

**Answer**

The observed value is `[0,[]]`. Bulk removal empties the controls collection while suppressing the notification for that operation.

**Real-world example**

```javascript
const a=new FormArray([new FormControl(1),new FormControl(2)]);
const seen=[];
a.valueChanges.subscribe(v=>seen.push(v));
a.clear({emitEvent:false});
const actual = [a.length,seen];
expect(actual).toEqual([0,[]]);
```

**Reading the assertion.** The expression `[a.length,seen]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — FormArray](https://angular.dev/api/forms/FormArray)

**Keywords:** `Angular, FormArray, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public FormArray behavior does this assertion depend on?

## lab-angular-forms-024 --- Why is an optional short text field valid when completely empty?

**question_id:** `lab-angular-forms-024`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Why is an optional short text field valid when completely empty? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const v=Validators.minLength(3);
const actual = ["","ab","abc"].map(s=>v(new FormControl(s)));
```

**Answer**

The observed value is `[null,{"minlength":{"requiredLength":3,"actualLength":2}},null]`. The minimum length validator deliberately skips empty input to support optional fields so presence needs a separate rule.

**Real-world example**

```javascript
const v=Validators.minLength(3);
const actual = ["","ab","abc"].map(s=>v(new FormControl(s)));
expect(actual).toEqual([null,{"minlength":{"requiredLength":3,"actualLength":2}},null]);
```

**Official documentation**

- [Angular — Validators](https://angular.dev/api/forms/Validators)

**Keywords:** `Angular, Validators, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public Validators behavior does this assertion depend on?

## lab-angular-forms-025 --- Which checkbox values satisfy a required acknowledgement?

**question_id:** `lab-angular-forms-025`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Which checkbox values satisfy a required acknowledgement? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const v=Validators.requiredTrue;
const actual = [false,true,1,"true"].map(x=>v(new FormControl(x)));
```

**Answer**

The observed value is `[{"required":true},null,{"required":true},{"required":true}]`. Only boolean true represents explicit consent to this validator and other truthy values still fail.

**Real-world example**

```javascript
const v=Validators.requiredTrue;
const actual = [false,true,1,"true"].map(x=>v(new FormControl(x)));
expect(actual).toEqual([{"required":true},null,{"required":true},{"required":true}]);
```

**Official documentation**

- [Angular — Validators](https://angular.dev/api/forms/Validators)

**Keywords:** `Angular, Validators, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public Validators behavior does this assertion depend on?

## lab-angular-forms-026 --- How does a string pattern differ from a partial regular expression?

**question_id:** `lab-angular-forms-026`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How does a string pattern differ from a partial regular expression? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("x12y");
const actual = [Validators.pattern("[0-9]+")(c),Validators.pattern(/[0-9]+/)(c)];
```

**Answer**

The observed value is `[{"pattern":{"requiredPattern":"^[0-9]+$","actualValue":"x12y"}},null]`. A string pattern gains whole-value anchors while a supplied regular expression retains the matching behavior it already defines.

**Real-world example**

```javascript
const c=new FormControl("x12y");
const actual = [Validators.pattern("[0-9]+")(c),Validators.pattern(/[0-9]+/)(c)];
expect(actual).toEqual([{"pattern":{"requiredPattern":"^[0-9]+$","actualValue":"x12y"}},null]);
```

**Official documentation**

- [Angular — Validators](https://angular.dev/api/forms/Validators)

**Keywords:** `Angular, Validators, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public Validators behavior does this assertion depend on?

## lab-angular-forms-027 --- What error details survive composed validations?

**question_id:** `lab-angular-forms-027`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What error details survive composed validations? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("x");
const v=Validators.compose([Validators.minLength(3),Validators.pattern("[0-9]+")]);
const actual = v(c);
```

**Answer**

The observed value is `{"minlength":{"requiredLength":3,"actualLength":1},"pattern":{"requiredPattern":"^[0-9]+$","actualValue":"x"}}`. The composed validator merges individual error maps so different failing keys can be displayed simultaneously.

**Real-world example**

```javascript
const c=new FormControl("x");
const v=Validators.compose([Validators.minLength(3),Validators.pattern("[0-9]+")]);
const actual = v(c);
expect(actual).toEqual({"minlength":{"requiredLength":3,"actualLength":1},"pattern":{"requiredPattern":"^[0-9]+$","actualValue":"x"}});
```

**Official documentation**

- [Angular — Validators](https://angular.dev/api/forms/Validators)

**Keywords:** `Angular, Validators, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public Validators behavior does this assertion depend on?

## lab-angular-forms-028 --- Does a whitespace-only comment satisfy the built-in presence rule?

**question_id:** `lab-angular-forms-028`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does a whitespace-only comment satisfy the built-in presence rule? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const c=new FormControl("   ");
const actual = Validators.required(c);
```

**Answer**

The observed value is `null`. Required checks whether the value is empty rather than trimming its contents and a nonblank text policy therefore needs a separate check.

**Real-world example**

```javascript
const c=new FormControl("   ");
const actual = Validators.required(c);
expect(actual).toEqual(null);
```

**Reading the assertion.** The expression `Validators.required(c)` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — Validators](https://angular.dev/api/forms/Validators)

**Keywords:** `Angular, Validators, forms`

**Follow-ups:**

- How would you verify the parent form state after this operation?
- Which public Validators behavior does this assertion depend on?


## lab-angular-forms-incident-01 --- A reset turns a string control into null

**question_id:** `lab-angular-forms-incident-01`\
**topic_id:** `lab-angular-forms`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A reset turns a string control into null. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
new FormControl('guest')
```

**Answer**

**What happens.** A plain `new FormControl('guest')` is *nullable*: its type is `FormControl<string | null>`, and `reset()` sets the value to `null`, not back to `'guest'`. Code and templates that expect a string then fail (`.trim()` on null) or display empty, and the server receives `null`.

**Fix.** Create the control with `{ nonNullable: true }`. Its type becomes `FormControl<string>` and `reset()` restores the initial value `'guest'`. For whole forms, `inject(NonNullableFormBuilder)` (or `fb.nonNullable.group(...)`) applies this to every control.

**Watch for.** `reset(value)` with an explicit argument sets that value instead. Typed forms make the nullability visible at compile time, so fix types rather than casting. The check: set the value to `'admin'`, call `reset()` and assert the value is `'guest'`, and that `control.value` is typed as `string`.

**Real-world example** — corrected fragment

```typescript
new FormControl('guest',{nonNullable:true})
```

**Regression check** — Edit then reset to guest. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular — FormControl](https://angular.dev/api/forms/FormControl)

**Keywords:** `Angular forms diagnostics, scenario, into, null`

**Follow-ups:**

- What changes if reset receives an explicit value?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular http diagnostics
**topic_id:** `lab-angular-http`
**priority:** `Strong`

## lab-angular-http-001 --- Why did a query builder silently lose an appended filter?

**question_id:** `lab-angular-http-001`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Why did a query builder silently lose an appended filter? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new HttpParams(); p.append("tag","blue");
const actual = p.toString();
```

**Answer**

The observed value is `""`. The original parameter object remains unchanged unless the returned instance is captured and used.

**Real-world example**

```javascript
const p=new HttpParams(); p.append("tag","blue");
const actual = p.toString();
expect(actual).toEqual("");
```

**Reading the assertion.** The expression `p.toString()` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpParams](https://angular.dev/api/common/http/HttpParams)

**Keywords:** `Angular, HttpParams, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpParams behavior does this assertion depend on?

## lab-angular-http-002 --- How does replacing a query parameter affect earlier repeated values?

**question_id:** `lab-angular-http-002`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How does replacing a query parameter affect earlier repeated values? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new HttpParams().append("a","1").append("a","2");
const actual = [p.getAll("a"),p.set("a","3").getAll("a")];
```

**Answer**

The observed value is `[["1","2"],["3"]]`. Appending retains multiple values while setting that name creates a replacement list with one value.

**Real-world example**

```javascript
const p=new HttpParams().append("a","1").append("a","2");
const actual = [p.getAll("a"),p.set("a","3").getAll("a")];
expect(actual).toEqual([["1","2"],["3"]]);
```

**Reading the assertion.** The expression `[p.getAll("a"),p.set("a","3").getAll("a")]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpParams](https://angular.dev/api/common/http/HttpParams)

**Keywords:** `Angular, HttpParams, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpParams behavior does this assertion depend on?

## lab-angular-http-003 --- Can you delete only one matching value from a repeated filter?

**question_id:** `lab-angular-http-003`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Can you delete only one matching value from a repeated filter? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new HttpParams({fromString:"tag=a&tag=b&tag=a"});
const actual = p.delete("tag","a").getAll("tag");
```

**Answer**

The observed value is `["b","a"]`. Deleting by key and value removes one matching entry while retaining the other values associated with the key.

**Real-world example**

```javascript
const p=new HttpParams({fromString:"tag=a&tag=b&tag=a"});
const actual = p.delete("tag","a").getAll("tag");
expect(actual).toEqual(["b","a"]);
```

**Reading the assertion.** The expression `p.delete("tag","a").getAll("tag")` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpParams](https://angular.dev/api/common/http/HttpParams)

**Keywords:** `Angular, HttpParams, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpParams behavior does this assertion depend on?

## lab-angular-http-004 --- What is the wire representation of booleans and numbers in query parameters?

**question_id:** `lab-angular-http-004`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What is the wire representation of booleans and numbers in query parameters? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new HttpParams({fromObject:{archived:false,page:2}});
const actual = [p.toString(),typeof p.get("page")];
```

**Answer**

The observed value is `["archived=false&page=2","string"]`. Construction accepts primitive values but the query representation and the individual accessor expose strings.

**Real-world example**

```javascript
const p=new HttpParams({fromObject:{archived:false,page:2}});
const actual = [p.toString(),typeof p.get("page")];
expect(actual).toEqual(["archived=false&page=2","string"]);
```

**Reading the assertion.** The expression `[p.toString(),typeof p.get("page")]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpParams](https://angular.dev/api/common/http/HttpParams)

**Keywords:** `Angular, HttpParams, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpParams behavior does this assertion depend on?

## lab-angular-http-005 --- How does a plus sign survive a query parameter round trip?

**question_id:** `lab-angular-http-005`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How does a plus sign survive a query parameter round trip? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new HttpParams().set("q","a+b c");
const actual = [p.toString(),new HttpParams({fromString:p.toString()}).get("q")];
```

**Answer**

The observed value is `["q=a%2Bb%20c","a+b c"]`. The parameter encoder distinguishes a literal plus from a space and parsing the encoded text reconstructs the original search term.

**Real-world example**

```javascript
const p=new HttpParams().set("q","a+b c");
const actual = [p.toString(),new HttpParams({fromString:p.toString()}).get("q")];
expect(actual).toEqual(["q=a%2Bb%20c","a+b c"]);
```

**Reading the assertion.** The expression `[p.toString(),new HttpParams({fromString:p.toString()}).get("q")]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpParams](https://angular.dev/api/common/http/HttpParams)

**Keywords:** `Angular, HttpParams, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpParams behavior does this assertion depend on?

## lab-angular-http-006 --- Which header values are visible through get versus getAll?

**question_id:** `lab-angular-http-006`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Which header values are visible through get versus getAll? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const h=new HttpHeaders().append("X-Mode","one").append("x-mode","two");
const actual = [h.get("X-MODE"),h.getAll("x-mode")];
```

**Answer**

The observed value is `["one",["one","two"]]`. Lookup normalizes the header name and the single-value accessor returns only the first stored value.

**Real-world example**

```javascript
const h=new HttpHeaders().append("X-Mode","one").append("x-mode","two");
const actual = [h.get("X-MODE"),h.getAll("x-mode")];
expect(actual).toEqual(["one",["one","two"]]);
```

**Reading the assertion.** The expression `[h.get("X-MODE"),h.getAll("x-mode")]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpHeaders](https://angular.dev/api/common/http/HttpHeaders)

**Keywords:** `Angular, HttpHeaders, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpHeaders behavior does this assertion depend on?

## lab-angular-http-007 --- Can header removal leave an explicit empty list behind?

**question_id:** `lab-angular-http-007`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Can header removal leave an explicit empty list behind? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const h=new HttpHeaders({"X":"a"}).delete("x");
const actual = [h.has("X"),h.getAll("X")];
```

**Answer**

The observed value is `[false,null]`. Removing a complete header makes it absent and the collection accessor returns null for a missing key.

**Real-world example**

```javascript
const h=new HttpHeaders({"X":"a"}).delete("x");
const actual = [h.has("X"),h.getAll("X")];
expect(actual).toEqual([false,null]);
```

**Reading the assertion.** The expression `[h.has("X"),h.getAll("X")]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpHeaders](https://angular.dev/api/common/http/HttpHeaders)

**Keywords:** `Angular, HttpHeaders, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpHeaders behavior does this assertion depend on?

## lab-angular-http-008 --- What becomes of a URL that already has parameters when a request is cloned?

**question_id:** `lab-angular-http-008`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What becomes of a URL that already has parameters when a request is cloned? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const r=new HttpRequest("GET","/api?page=2");
const c=r.clone({setParams:{sort:"asc"}});
const actual = [c.url,c.urlWithParams];
```

**Answer**

The observed value is `["/api?page=2","/api?page=2&sort=asc"]`. The base URL stays available while urlWithParams includes the separately encoded query collection with an appropriate separator.

**Real-world example**

```javascript
const r=new HttpRequest("GET","/api?page=2");
const c=r.clone({setParams:{sort:"asc"}});
const actual = [c.url,c.urlWithParams];
expect(actual).toEqual(["/api?page=2","/api?page=2&sort=asc"]);
```

**Official documentation**

- [Angular — HttpRequest](https://angular.dev/api/common/http/HttpRequest)

**Keywords:** `Angular, HttpRequest, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpRequest behavior does this assertion depend on?

## lab-angular-http-009 --- Does a request clone protect a nested body from mutation?

**question_id:** `lab-angular-http-009`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does a request clone protect a nested body from mutation? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const r=new HttpRequest("POST","/api",{tags:["a"]});
const c=r.clone();
c.body.tags.push("b");
const actual = r.body.tags;
```

**Answer**

The observed value is `["a","b"]`. Cloning copies request metadata but shares the body reference unless a replacement body is explicitly provided.

**Real-world example**

```javascript
const r=new HttpRequest("POST","/api",{tags:["a"]});
const c=r.clone();
c.body.tags.push("b");
const actual = r.body.tags;
expect(actual).toEqual(["a","b"]);
```

**Reading the assertion.** The expression `r.body.tags` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpRequest](https://angular.dev/api/common/http/HttpRequest)

**Keywords:** `Angular, HttpRequest, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpRequest behavior does this assertion depend on?

## lab-angular-http-010 --- How does a request choose serialization for a plain object body?

**question_id:** `lab-angular-http-010`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How does a request choose serialization for a plain object body? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const r=new HttpRequest("POST","/api",{ok:true});
const actual = [r.detectContentTypeHeader(),r.serializeBody()];
```

**Answer**

The observed value is `["application/json","{\"ok\":true}"]`. An ordinary object selects JSON content and serialization returns the string representation that a transport can send.

**Real-world example**

```javascript
const r=new HttpRequest("POST","/api",{ok:true});
const actual = [r.detectContentTypeHeader(),r.serializeBody()];
expect(actual).toEqual(["application/json","{\"ok\":true}"]);
```

**Reading the assertion.** The expression `[r.detectContentTypeHeader(),r.serializeBody()]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpRequest](https://angular.dev/api/common/http/HttpRequest)

**Keywords:** `Angular, HttpRequest, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpRequest behavior does this assertion depend on?

## lab-angular-http-011 --- What happens when a retry clears the request body explicitly?

**question_id:** `lab-angular-http-011`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What happens when a retry clears the request body explicitly? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const r=new HttpRequest("POST","/api","payload");
const actual = [r.clone({body:null}).body,r.clone({body:undefined}).body];
```

**Answer**

The observed value is `[null,"payload"]`. Null requests an empty body while undefined leaves the original body in place during cloning.

**Real-world example**

```javascript
const r=new HttpRequest("POST","/api","payload");
const actual = [r.clone({body:null}).body,r.clone({body:undefined}).body];
expect(actual).toEqual([null,"payload"]);
```

**Reading the assertion.** The expression `[r.clone({body:null}).body,r.clone({body:undefined}).body]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpRequest](https://angular.dev/api/common/http/HttpRequest)

**Keywords:** `Angular, HttpRequest, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpRequest behavior does this assertion depend on?

## lab-angular-http-012 --- Are interceptor context values shared across cloned requests?

**question_id:** `lab-angular-http-012`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Are interceptor context values shared across cloned requests? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const token=new HttpContextToken(()=>0);
const r=new HttpRequest("GET","/"); r.clone().context.set(token,2);
const actual = r.context.get(token);
```

**Answer**

The observed value is `2`. Context is mutable and shared across a clone by default so retry bookkeeping can survive another pass.

**Real-world example**

```javascript
const token=new HttpContextToken(()=>0);
const r=new HttpRequest("GET","/"); r.clone().context.set(token,2);
const actual = r.context.get(token);
expect(actual).toEqual(2);
```

**Reading the assertion.** The expression `r.context.get(token)` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpContext](https://angular.dev/api/common/http/HttpContext)

**Keywords:** `Angular, HttpContext, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpContext behavior does this assertion depend on?

## lab-angular-http-013 --- When is a context default factory actually invoked?

**question_id:** `lab-angular-http-013`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

When is a context default factory actually invoked? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
let calls=0;
const token=new HttpContextToken(()=>++calls);
const c=new HttpContext();
const actual = [c.has(token),c.get(token),c.get(token),calls];
```

**Answer**

The observed value is `[false,1,1,1]`. A first get initializes an absent entry and subsequent reads reuse the generated default on that same context.

**Real-world example**

```javascript
let calls=0;
const token=new HttpContextToken(()=>++calls);
const c=new HttpContext();
const actual = [c.has(token),c.get(token),c.get(token),calls];
expect(actual).toEqual([false,1,1,1]);
```

**Reading the assertion.** The expression `[c.has(token),c.get(token),c.get(token),calls]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — HttpContext](https://angular.dev/api/common/http/HttpContext)

**Keywords:** `Angular, HttpContext, http`

**Follow-ups:**

- How would you assert this behavior at the interceptor boundary?
- Which public HttpContext behavior does this assertion depend on?


## lab-angular-http-incident-01 --- A save button issues no network call

**question_id:** `lab-angular-http-incident-01`\
**topic_id:** `lab-angular-http`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A save button issues no network call. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
this.http.post('/save',dto);
```

**Answer**

**What happens.** `HttpClient.post` returns a *cold* observable. Nothing is sent until something subscribes. The handler creates the observable and throws it away, so no network request appears and no error is reported: the save button simply does nothing.

**Fix.** Subscribe once, and handle both outcomes: `this.http.post('/save', dto).subscribe({ next: done, error: showError })`. Alternatively return the observable to a caller that subscribes, use `firstValueFrom` in an async method, or connect it to the template with the async pipe.

**Watch for.** Each subscription sends a separate request, so subscribing twice posts twice. An HTTP observable completes after one response, so manual unsubscription isn't needed for leaks, but cancel it with `takeUntilDestroyed` if the component may be destroyed mid-request and the callback must not run. The check: call the save method and assert `httpTesting.expectOne({ method: 'POST', url: '/save' })` finds exactly one request.

**Real-world example** — corrected fragment

```typescript
this.http.post('/save',dto).subscribe({next:done,error:showError});
```

**Regression check** — Expect one POST and flush an error. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular — making HTTP requests](https://angular.dev/guide/http/making-requests)

**Keywords:** `Angular http diagnostics, scenario, network, call`

**Follow-ups:**

- What changes if two components subscribe to the same save?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular signals diagnostics
**topic_id:** `lab-angular-signals`
**priority:** `Strong`

## lab-angular-signals-001 --- Will equal signal writes invalidate a cached calculation?

**question_id:** `lab-angular-signals-001`\
**topic_id:** `lab-angular-signals`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Will equal signal writes invalidate a cached calculation? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const s=signal(2); let n=0;
const d=computed(()=>{n++;return s()*2}); d(); s.set(2);
const actual = [d(),n];
```

**Answer**

The observed value is `[4,1]`. The default equality check suppresses an unchanged primitive write so the computed result stays cached.

**Real-world example**

```javascript
const s=signal(2); let n=0;
const d=computed(()=>{n++;return s()*2}); d(); s.set(2);
const actual = [d(),n];
expect(actual).toEqual([4,1]);
```

**Reading the assertion.** The expression `[d(),n]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — WritableSignal](https://angular.dev/api/core/signal)

**Keywords:** `Angular, WritableSignal, signals`

**Follow-ups:**

- Which source update would cause the next read to behave differently?
- Which public WritableSignal behavior does this assertion depend on?

## lab-angular-signals-002 --- Can mutating an object inside a signal leave derived data stale?

**question_id:** `lab-angular-signals-002`\
**topic_id:** `lab-angular-signals`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Can mutating an object inside a signal leave derived data stale? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const s=signal({n:1});
const d=computed(()=>s().n*2); d(); s().n=4;
const actual = [s().n,d()];
```

**Answer**

The observed value is `[4,2]`. Direct object mutation bypasses the signal update path and an already cached derivation is never invalidated.

**Real-world example**

```javascript
const s=signal({n:1});
const d=computed(()=>s().n*2); d(); s().n=4;
const actual = [s().n,d()];
expect(actual).toEqual([4,2]);
```

**Reading the assertion.** The expression `[s().n,d()]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — WritableSignal](https://angular.dev/api/core/signal)

**Keywords:** `Angular, WritableSignal, signals`

**Follow-ups:**

- Which source update would cause the next read to behave differently?
- Which public WritableSignal behavior does this assertion depend on?

## lab-angular-signals-003 --- What happens when a custom equality rule ignores a changed field?

**question_id:** `lab-angular-signals-003`\
**topic_id:** `lab-angular-signals`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What happens when a custom equality rule ignores a changed field? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const s=signal({id:1,label:"A"},{equal:(a,b)=>a.id===b.id}); s.set({id:1,label:"B"});
const actual = s().label;
```

**Answer**

The observed value is `"A"`. Equality determines whether to store the new value at all and comparing only the identifier can discard a new label.

**Real-world example**

```javascript
const s=signal({id:1,label:"A"},{equal:(a,b)=>a.id===b.id}); s.set({id:1,label:"B"});
const actual = s().label;
expect(actual).toEqual("A");
```

**Reading the assertion.** The expression `s().label` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — WritableSignal](https://angular.dev/api/core/signal)

**Keywords:** `Angular, WritableSignal, signals`

**Follow-ups:**

- Which source update would cause the next read to behave differently?
- Which public WritableSignal behavior does this assertion depend on?

## lab-angular-signals-004 --- Does a read-only signal mirror future writes?

**question_id:** `lab-angular-signals-004`\
**topic_id:** `lab-angular-signals`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does a read-only signal mirror future writes? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const s=signal(1);
const r=s.asReadonly(); s.update(n=>n+3);
const actual = [r(),typeof r.set];
```

**Answer**

The observed value is `[4,"undefined"]`. The read-only view exposes the current value of the same source while omitting the writable interface.

**Real-world example**

```javascript
const s=signal(1);
const r=s.asReadonly(); s.update(n=>n+3);
const actual = [r(),typeof r.set];
expect(actual).toEqual([4,"undefined"]);
```

**Reading the assertion.** The expression `[r(),typeof r.set]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — WritableSignal](https://angular.dev/api/core/signal)

**Keywords:** `Angular, WritableSignal, signals`

**Follow-ups:**

- Which source update would cause the next read to behave differently?
- Which public WritableSignal behavior does this assertion depend on?

## lab-angular-signals-005 --- How many derivations run after multiple writes before the first read?

**question_id:** `lab-angular-signals-005`\
**topic_id:** `lab-angular-signals`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How many derivations run after multiple writes before the first read? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const s=signal(1); let n=0;
const d=computed(()=>{n++;return s()}); s.set(2); s.set(3);
const actual = [n,d(),n];
```

**Answer**

The observed value is `[0,3,1]`. Computed evaluation is lazy and pending changes can be observed through a single read of the latest value.

**Real-world example**

```javascript
const s=signal(1); let n=0;
const d=computed(()=>{n++;return s()}); s.set(2); s.set(3);
const actual = [n,d(),n];
expect(actual).toEqual([0,3,1]);
```

**Reading the assertion.** The expression `[n,d(),n]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — computed](https://angular.dev/api/core/computed)

**Keywords:** `Angular, computed, signals`

**Follow-ups:**

- Which source update would cause the next read to behave differently?
- Which public computed behavior does this assertion depend on?

## lab-angular-signals-006 --- Which input stops invalidating a computed after a branch switch?

**question_id:** `lab-angular-signals-006`\
**topic_id:** `lab-angular-signals`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Which input stops invalidating a computed after a branch switch? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const on=signal(true),a=signal(1); let n=0;
const d=computed(()=>{n++;return on()?a():0}); d(); on.set(false); d();
a.set(9);
const actual = [d(),n];
```

**Answer**

The observed value is `[0,2]`. Each reevaluation rebuilds dependencies from the actual reads and the inactive branch stops subscribing to its former input.

**Real-world example**

```javascript
const on=signal(true),a=signal(1); let n=0;
const d=computed(()=>{n++;return on()?a():0}); d(); on.set(false); d();
a.set(9);
const actual = [d(),n];
expect(actual).toEqual([0,2]);
```

**Reading the assertion.** The expression `[d(),n]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — computed](https://angular.dev/api/core/computed)

**Keywords:** `Angular, computed, signals`

**Follow-ups:**

- Which source update would cause the next read to behave differently?
- Which public computed behavior does this assertion depend on?

## lab-angular-signals-007 --- Can an untracked read still affect the next recomputation?

**question_id:** `lab-angular-signals-007`\
**topic_id:** `lab-angular-signals`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Can an untracked read still affect the next recomputation? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const a=signal(1),b=signal(2);
const d=computed(()=>a()+untracked(b)); d(); b.set(8);
const before=d();
a.set(2);
const actual = [before,d()];
```

**Answer**

The observed value is `[3,10]`. An untracked value does not trigger recomputation but a separate tracked update causes the expression to sample its current value again.

**Real-world example**

```javascript
const a=signal(1),b=signal(2);
const d=computed(()=>a()+untracked(b)); d(); b.set(8);
const before=d();
a.set(2);
const actual = [before,d()];
expect(actual).toEqual([3,10]);
```

**Reading the assertion.** The expression `[before,d()]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — computed](https://angular.dev/api/core/computed)

**Keywords:** `Angular, computed, signals`

**Follow-ups:**

- Which source update would cause the next read to behave differently?
- Which public computed behavior does this assertion depend on?

## lab-angular-signals-008 --- Does a computed retry a thrown calculation on every read?

**question_id:** `lab-angular-signals-008`\
**topic_id:** `lab-angular-signals`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does a computed retry a thrown calculation on every read? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const s=signal(0); let calls=0;
const d=computed(()=>{calls++;if(!s())throw Error("missing");return s()}); for(let i=0;i<2;i++){try{d()}catch{}} s.set(5);
const actual = [calls,d(),calls];
```

**Answer**

The observed value is `[1,5,2]`. A failed computation caches the error until a tracked dependency changes and the next evaluation can then recover.

**Real-world example**

```javascript
const s=signal(0); let calls=0;
const d=computed(()=>{calls++;if(!s())throw Error("missing");return s()}); for(let i=0;i<2;i++){try{d()}catch{}} s.set(5);
const actual = [calls,d(),calls];
expect(actual).toEqual([1,5,2]);
```

**Official documentation**

- [Angular — computed](https://angular.dev/api/core/computed)

**Keywords:** `Angular, computed, signals`

**Follow-ups:**

- Which source update would cause the next read to behave differently?
- Which public computed behavior does this assertion depend on?


## lab-angular-signals-incident-01 --- A computed total ignores a changed multiplier

**question_id:** `lab-angular-signals-incident-01`\
**topic_id:** `lab-angular-signals`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A computed total ignores a changed multiplier. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
total=computed(()=>this.count()*this.factor);
```

**Answer**

**What happens.** A `computed` signal tracks only the *signals* read while it runs. `this.factor` is a plain property, so changing it doesn't notify anything. `total` keeps its cached value until `count` changes, and the UI shows the old total.

**Fix.** Make every input to the computation reactive: `factor = signal(2)` and `total = computed(() => this.count() * this.factor())`. Update it with `this.factor.set(3)`. If the value comes from a component input, use `input()` (which is a signal) instead of a plain `@Input()` property.

**Watch for.** Reading a signal inside `untracked()` or after an early `return` in the computed function means that dependency isn't tracked for that run. Don't mutate objects inside signals, since that doesn't notify either. The check: set `count` to 5 and `factor` to 3, and assert `total()` is 15 without touching `count` again.

**Real-world example** — corrected fragment

```typescript
factor=signal(2); total=computed(()=>this.count()*this.factor());
```

**Regression check** — Change only factor and reread total. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular — signals](https://angular.dev/guide/signals)

**Keywords:** `Angular signals diagnostics, scenario, changed, multiplier`

**Follow-ups:**

- What changes if the multiplier is read only on one branch?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular routing diagnostics
**topic_id:** `lab-angular-routing`
**priority:** `Strong`

## lab-angular-routing-001 --- Where does Angular store per-segment matrix parameters?

**question_id:** `lab-angular-routing-001`\
**topic_id:** `lab-angular-routing`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Where does Angular store per-segment matrix parameters? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const t=new DefaultUrlSerializer().parse("/items;mode=grid/5;tab=info?q=1");
const actual = t.root.children.primary.segments.map(s=>[s.path,s.parameters]);
```

**Answer**

The observed value is `[["items",{"mode":"grid"}],["5",{"tab":"info"}]]`. Semicolon parameters attach to individual path segments and remain independent from the query parameters on the tree.

**Real-world example**

```javascript
const t=new DefaultUrlSerializer().parse("/items;mode=grid/5;tab=info?q=1");
const actual = t.root.children.primary.segments.map(s=>[s.path,s.parameters]);
expect(actual).toEqual([["items",{"mode":"grid"}],["5",{"tab":"info"}]]);
```

**Official documentation**

- [Angular — DefaultUrlSerializer](https://angular.dev/api/router/DefaultUrlSerializer)

**Keywords:** `Angular, DefaultUrlSerializer, routing`

**Follow-ups:**

- What changes with an empty path or a repeated parameter?
- Which public DefaultUrlSerializer behavior does this assertion depend on?

## lab-angular-routing-002 --- How are repeated query values retrieved from a route URL tree?

**question_id:** `lab-angular-routing-002`\
**topic_id:** `lab-angular-routing`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How are repeated query values retrieved from a route URL tree? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const t=new DefaultUrlSerializer().parse("/list?tag=a&tag=b#end");
const actual = [t.queryParamMap.getAll("tag"),t.fragment];
```

**Answer**

The observed value is `[["a","b"],"end"]`. The parameter map retains repeated names and the fragment follows a separate parsing path after the hash delimiter.

**Real-world example**

```javascript
const t=new DefaultUrlSerializer().parse("/list?tag=a&tag=b#end");
const actual = [t.queryParamMap.getAll("tag"),t.fragment];
expect(actual).toEqual([["a","b"],"end"]);
```

**Reading the assertion.** The expression `[t.queryParamMap.getAll("tag"),t.fragment]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — DefaultUrlSerializer](https://angular.dev/api/router/DefaultUrlSerializer)

**Keywords:** `Angular, DefaultUrlSerializer, routing`

**Follow-ups:**

- What changes with an empty path or a repeated parameter?
- Which public DefaultUrlSerializer behavior does this assertion depend on?

## lab-angular-routing-003 --- Which outlet names are created by a parallel route syntax?

**question_id:** `lab-angular-routing-003`\
**topic_id:** `lab-angular-routing`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Which outlet names are created by a parallel route syntax? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const t=new DefaultUrlSerializer().parse("/inbox(aux:chat)");
const actual = Object.keys(t.root.children).sort();
```

**Answer**

The observed value is `["aux","primary"]`. A named auxiliary outlet produces a sibling branch rather than an extra segment in the primary route.

**Real-world example**

```javascript
const t=new DefaultUrlSerializer().parse("/inbox(aux:chat)");
const actual = Object.keys(t.root.children).sort();
expect(actual).toEqual(["aux","primary"]);
```

**Reading the assertion.** The expression `Object.keys(t.root.children).sort()` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — DefaultUrlSerializer](https://angular.dev/api/router/DefaultUrlSerializer)

**Keywords:** `Angular, DefaultUrlSerializer, routing`

**Follow-ups:**

- What changes with an empty path or a repeated parameter?
- Which public DefaultUrlSerializer behavior does this assertion depend on?

## lab-angular-routing-004 --- Does an escaped slash split a route parameter into two segments?

**question_id:** `lab-angular-routing-004`\
**topic_id:** `lab-angular-routing`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does an escaped slash split a route parameter into two segments? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const t=new DefaultUrlSerializer().parse("/docs/a%2Fb");
const actual = t.root.children.primary.segments.map(s=>s.path);
```

**Answer**

The observed value is `["docs","a/b"]`. The parser recognizes structural separators before decoding a segment so a percent-encoded slash stays within one value.

**Real-world example**

```javascript
const t=new DefaultUrlSerializer().parse("/docs/a%2Fb");
const actual = t.root.children.primary.segments.map(s=>s.path);
expect(actual).toEqual(["docs","a/b"]);
```

**Reading the assertion.** The expression `t.root.children.primary.segments.map(s=>s.path)` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — DefaultUrlSerializer](https://angular.dev/api/router/DefaultUrlSerializer)

**Keywords:** `Angular, DefaultUrlSerializer, routing`

**Follow-ups:**

- What changes with an empty path or a repeated parameter?
- Which public DefaultUrlSerializer behavior does this assertion depend on?


## lab-angular-routing-incident-01 --- A redirect loops on nested paths

**question_id:** `lab-angular-routing-incident-01`\
**topic_id:** `lab-angular-routing`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A redirect loops on nested paths. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```typescript
{path:'',redirectTo:'home'}
```

**Answer**

**What happens.** The default `pathMatch` is `'prefix'`, and the empty path `''` is a prefix of *every* URL. The redirect `{ path: '', redirectTo: 'home' }` therefore matches nested paths too, so the router keeps redirecting and reports an infinite redirect error or never reaches the child route.

**Fix.** Use `pathMatch: 'full'` on empty-path redirects: `{ path: '', pathMatch: 'full', redirectTo: 'home' }`. It then applies only when the whole remaining URL is empty.

**Watch for.** Angular requires `pathMatch: 'full'` for empty-path redirects in most configurations, and the compiler warns otherwise. Order also matters, so put specific routes before the wildcard. The check: in a router test, navigate to `''` and assert the URL becomes `/home`, then navigate to `/reports/2024` and assert it stays there.

**Real-world example** — corrected fragment

```typescript
{path:'',pathMatch:'full',redirectTo:'home'}
```

**Regression check** — Navigate directly to a deep link. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular — redirecting routes](https://angular.dev/guide/routing/redirecting-routes)
- [Angular — Route.pathMatch](https://angular.dev/api/router/Route#pathMatch)

**Keywords:** `Angular routing diagnostics, scenario, nested, paths`

**Follow-ups:**

- What changes if the app lives under a parent route?
- How would you isolate this behavior from unrelated browser or network timing?

# TOPIC --- Angular templates diagnostics
**topic_id:** `lab-angular-templates`
**priority:** `Strong`

## lab-angular-templates-001 --- How does a decimal pipe enforce minimum integer digits?

**question_id:** `lab-angular-templates-001`\
**topic_id:** `lab-angular-templates`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How does a decimal pipe enforce minimum integer digits? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new DecimalPipe("en-US");
const actual = p.transform(4.2,"3.2-3");
```

**Answer**

The observed value is `"004.20"`. The first digit requirement pads the integer portion and the fractional interval supplies a trailing zero when needed.

**Real-world example**

```javascript
const p=new DecimalPipe("en-US");
const actual = p.transform(4.2,"3.2-3");
expect(actual).toEqual("004.20");
```

**Reading the assertion.** The expression `p.transform(4.2,"3.2-3")` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — DecimalPipe](https://angular.dev/api/common/DecimalPipe)

**Keywords:** `Angular, DecimalPipe, templates`

**Follow-ups:**

- Which boundary input would you add to the pipe test?
- Which public DecimalPipe behavior does this assertion depend on?

## lab-angular-templates-002 --- What does the number pipe display for a negative halfway value?

**question_id:** `lab-angular-templates-002`\
**topic_id:** `lab-angular-templates`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

What does the number pipe display for a negative halfway value? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new DecimalPipe("en-US");
const actual = p.transform(-2.5,"1.0-0");
```

**Answer**

The observed value is `"-3"`. The decimal formatter rounds to the requested display precision and negative midpoint behavior differs from JavaScript Math.round.

**Real-world example**

```javascript
const p=new DecimalPipe("en-US");
const actual = p.transform(-2.5,"1.0-0");
expect(actual).toEqual("-3");
```

**Reading the assertion.** The expression `p.transform(-2.5,"1.0-0")` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — DecimalPipe](https://angular.dev/api/common/DecimalPipe)

**Keywords:** `Angular, DecimalPipe, templates`

**Follow-ups:**

- Which boundary input would you add to the pipe test?
- Which public DecimalPipe behavior does this assertion depend on?

## lab-angular-templates-003 --- Why does a stored percentage appear a hundred times too large?

**question_id:** `lab-angular-templates-003`\
**topic_id:** `lab-angular-templates`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Why does a stored percentage appear a hundred times too large? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new PercentPipe("en-US");
const actual = [p.transform(0.25),p.transform(25)];
```

**Answer**

The observed value is `["25%","2,500%"]`. The formatter expects a ratio and scales the incoming number by a hundred before appending the percent marker.

**Real-world example**

```javascript
const p=new PercentPipe("en-US");
const actual = [p.transform(0.25),p.transform(25)];
expect(actual).toEqual(["25%","2,500%"]);
```

**Reading the assertion.** The expression `[p.transform(0.25),p.transform(25)]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — PercentPipe](https://angular.dev/api/common/PercentPipe)

**Keywords:** `Angular, PercentPipe, templates`

**Follow-ups:**

- Which boundary input would you add to the pipe test?
- Which public PercentPipe behavior does this assertion depend on?

## lab-angular-templates-004 --- How does a currency code determine default decimal places?

**question_id:** `lab-angular-templates-004`\
**topic_id:** `lab-angular-templates`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

How does a currency code determine default decimal places? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new CurrencyPipe("en-US");
const actual = [p.transform(12.3,"JPY","code"),p.transform(12.3,"USD","code")];
```

**Answer**

The observed value is `["JPY12","USD12.30"]`. Without digit overrides the currency metadata supplies the fractional precision and different currencies have different minor units.

**Real-world example**

```javascript
const p=new CurrencyPipe("en-US");
const actual = [p.transform(12.3,"JPY","code"),p.transform(12.3,"USD","code")];
expect(actual).toEqual(["JPY12","USD12.30"]);
```

**Reading the assertion.** The expression `[p.transform(12.3,"JPY","code"),p.transform(12.3,"USD","code")]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — CurrencyPipe](https://angular.dev/api/common/CurrencyPipe)

**Keywords:** `Angular, CurrencyPipe, templates`

**Follow-ups:**

- Which boundary input would you add to the pipe test?
- Which public CurrencyPipe behavior does this assertion depend on?

## lab-angular-templates-005 --- Will a hyphen create a new title-case word?

**question_id:** `lab-angular-templates-005`\
**topic_id:** `lab-angular-templates`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Will a hyphen create a new title-case word? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new TitleCasePipe();
const actual = p.transform("aPI-FIRST design");
```

**Answer**

The observed value is `"Api-first Design"`. The pipe treats whitespace as a word boundary and lowercases the remaining characters inside a hyphenated token.

**Real-world example**

```javascript
const p=new TitleCasePipe();
const actual = p.transform("aPI-FIRST design");
expect(actual).toEqual("Api-first Design");
```

**Reading the assertion.** The expression `p.transform("aPI-FIRST design")` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — TitleCasePipe](https://angular.dev/api/common/TitleCasePipe)

**Keywords:** `Angular, TitleCasePipe, templates`

**Follow-ups:**

- Which boundary input would you add to the pipe test?
- Which public TitleCasePipe behavior does this assertion depend on?

## lab-angular-templates-006 --- Does slicing an entire list in a template preserve array identity?

**question_id:** `lab-angular-templates-006`\
**topic_id:** `lab-angular-templates`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does slicing an entire list in a template preserve array identity? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new SlicePipe(), a=[1,2];
const actual = [p.transform(a,0)===a,p.transform(a,-1)];
```

**Answer**

The observed value is `[false,[2]]`. Even a full array slice creates a new reference and a negative start counts from the end.

**Real-world example**

```javascript
const p=new SlicePipe(), a=[1,2];
const actual = [p.transform(a,0)===a,p.transform(a,-1)];
expect(actual).toEqual([false,[2]]);
```

**Reading the assertion.** The expression `[p.transform(a,0)===a,p.transform(a,-1)]` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — SlicePipe](https://angular.dev/api/common/SlicePipe)

**Keywords:** `Angular, SlicePipe, templates`

**Follow-ups:**

- Which boundary input would you add to the pipe test?
- Which public SlicePipe behavior does this assertion depend on?

## lab-angular-templates-007 --- Does an explicit time offset change the calendar date printed by a pipe?

**question_id:** `lab-angular-templates-007`\
**topic_id:** `lab-angular-templates`\
**difficulty:** `Mid`\
**question_type:** `Angular / Code reading`

**Question**

Does an explicit time offset change the calendar date printed by a pipe? Predict the value of `actual` in Angular 21, with the named APIs already imported.

```javascript
const p=new DatePipe("en-US");
const actual = p.transform("2025-01-01T01:00:00Z","yyyy-MM-dd HH:mm","-0500");
```

**Answer**

The observed value is `"2024-12-31 20:00"`. The offset changes the display clock before the formatter selects calendar fields and can shift a January instant into the previous year.

**Real-world example**

```javascript
const p=new DatePipe("en-US");
const actual = p.transform("2025-01-01T01:00:00Z","yyyy-MM-dd HH:mm","-0500");
expect(actual).toEqual("2024-12-31 20:00");
```

**Reading the assertion.** The expression `p.transform("2025-01-01T01:00:00Z","yyyy-MM-dd HH:mm","-0500")` captures the value at this point in the test. Run the setup in a fresh test with the APIs from the question imported. The assertion compares the result directly, so it can pass before any corresponding DOM update. A rendered view needs a separate check after change detection.

**Official documentation**

- [Angular — DatePipe](https://angular.dev/api/common/DatePipe)

**Keywords:** `Angular, DatePipe, templates`

**Follow-ups:**

- Which boundary input would you add to the pipe test?
- Which public DatePipe behavior does this assertion depend on?

## lab-angular-templates-incident-01 --- A child receives the literal word selectedId

**question_id:** `lab-angular-templates-incident-01`\
**topic_id:** `lab-angular-templates`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A child receives the literal word selectedId. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```html
<app-card id="selectedId" />
```

**Answer**

**What happens.** `id="selectedId"` is a static attribute. Angular passes the *literal string* `"selectedId"` to the `id` input, not the value of the `selectedId` property. The child receives the word itself, and in this case it also sets the HTML `id` attribute on the host element.

**Fix.** Use property binding to evaluate the expression: `<app-card [id]="selectedId" />`. Use plain attributes only for constant strings, and interpolation (`id="{{selectedId}}"`) only when you deliberately want a string.

**Watch for.** Naming an input `id` collides with the native DOM `id` attribute, so a more specific name such as `cardId` avoids confusion. With strict templates, a numeric input bound to a static string produces a type error, which catches this at build time. The check: render the host with `selectedId = 42` and assert the child's input is `42`, not `'selectedId'`.

**Real-world example** — corrected fragment

```html
<app-card [id]="selectedId" />
```

**Regression check** — Change selectedId and check the child input. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Angular — binding to properties](https://angular.dev/guide/templates/binding#binding-dynamic-properties-and-attributes)

**Keywords:** `Angular templates diagnostics, scenario, word, selected`

**Follow-ups:**

- What changes if the input expects a number?
- How would you isolate this behavior from unrelated browser or network timing?
