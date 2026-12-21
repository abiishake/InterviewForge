# TOPIC --- Vue.js 3: Reactivity, Components, Pinia, Router and VeeValidate
**topic_id:** `res-vue`
**priority:** `Core`

## res-vue-001 --- What is the difference between the Options API and the Composition API with script setup, and when do you use each?

**question_id:** `res-vue-001`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What is the difference between the Options API and the Composition API with script setup, and when do you use each?

**Answer**

The **Options API** organises a component by option type (`data`, `methods`, `computed`, `watch`, lifecycle hooks) and accesses state through `this`. The **Composition API** organises code by logical concern: reactive state, computed values, watchers and hooks are plain functions imported from `vue` and can be extracted into reusable **composables**. `<script setup>` is the compile-time sugar for it: top-level bindings are automatically exposed to the template, imports of components need no registration, and `defineProps`, `defineEmits` and `defineModel` are compiler macros.

Use the Composition API for new code and for any logic that is shared or large; the Options API remains fully supported and is fine for small or legacy components, and both can coexist in one app, which matters when you are enhancing an older Vue 2 style codebase.

**Real-world example**

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
const props = defineProps<{ items: { id: number; total: number }[] }>()
const emit = defineEmits<{ (e: 'select', id: number): void }>()
const filter = ref('')
const sum = computed(() => props.items.reduce((s, i) => s + i.total, 0))
</script>
```

**Official documentation**

- [Composition API](https://vuejs.org/guide/extras/composition-api-faq.html)

**Keywords:** `Options API, Composition API, script setup, composables, defineProps, defineEmits`

**Follow-ups:**

-   Why do mixins scale badly compared with composables?
-   How do you expose methods to a parent with `defineExpose`?
-   Can you use `this` inside `setup`?

## res-vue-002 --- How does Vue 3 reactivity work, and when do you use ref, reactive, toRefs and shallowRef?

**question_id:** `res-vue-002`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

How does Vue 3 reactivity work, and when do you use ref, reactive, toRefs and shallowRef?

**Answer**

Vue 3 wraps objects in **ES `Proxy`** objects. Reading a property inside an effect (a render function, `computed` or `watch`) tracks a dependency; writing a property triggers the effects that depend on it.

Vue 2 used `Object.defineProperty`, which could not detect added or deleted properties or array index writes. `ref(x)` wraps any value in an object with a `.value` property (auto-unwrapped in templates) and is the safest default. `reactive(obj)` makes a deep proxy for objects and arrays but loses reactivity if you destructure it or replace the whole object; `toRefs`/`toRef` convert properties to refs so destructuring keeps the link. `shallowRef` and `shallowReactive` track only the top level, which is the right choice for large immutable data (a 10,000-row grid payload) where deep proxying is wasted work.

**Real-world example**

```ts
const state = reactive({ page: 1, size: 20 })
const { page } = toRefs(state)      // page is a Ref, still linked
const rows = shallowRef<Row[]>([])  // replace .value to trigger, no deep proxying
rows.value = await api.load()
```

**Official documentation**

- [Vue reactivity](https://vuejs.org/guide/essentials/reactivity-fundamentals.html)
- [Vue guide](https://vuejs.org/guide/introduction.html)

**Keywords:** `Proxy, ref, reactive, toRefs, shallowRef, dependency tracking, unwrapping`

**Follow-ups:**

-   Why does destructuring a `reactive` object break reactivity?
-   What is `triggerRef` for?
-   What are the limits of Proxy-based reactivity with class instances or `Map`?

## res-vue-003 --- How do computed, watch and watchEffect differ?

**question_id:** `res-vue-003`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do computed, watch and watchEffect differ?

**Answer**

`computed` derives a **cached, lazy, side-effect-free** value; it recomputes only when its tracked dependencies change, so use it for anything that is a pure function of state (filtered lists, totals, validity flags). `watch(source, cb)` runs a **side effect** when a specific source changes and gives you the old and new value; it is lazy by default (`immediate: true` to run at once) and supports `deep`, `flush: 'post'` and cancellation through the `onCleanup` callback. `watchEffect(fn)` runs immediately and **auto-tracks** whatever it reads, which is concise but implicit.

Rules of thumb: derive with `computed`, react with `watch` (API calls on a changed filter, saving drafts), and prefer explicit `watch` when you need the previous value or precise control.

Avoid mutating state inside `computed`, and debounce the callback when the source is a text input.

**Real-world example**

```js
import { ref, computed, watch, watchEffect } from 'vue'
const price = ref(10), qty = ref(2)

const total = computed(() => price.value * qty.value)        // cached, derived, no side effects

watch(qty, (now, before) => console.log(before, '->', now))  // explicit source, old and new values

watchEffect(() => console.log('total is', total.value))      // runs now, tracks what it reads
```

**Official documentation**

- [Vue watchers](https://vuejs.org/guide/essentials/watchers.html)

**Keywords:** `computed, watch, watchEffect, flush, onCleanup, caching, side effects`

**Follow-ups:**

-   How do you cancel a stale request inside a watcher?
-   Why can writable computed be useful for `v-model`?
-   What does `flush: 'post'` change?

## res-vue-004 --- How do components communicate in Vue 3: props, emits, v-model, slots and provide/inject?

**question_id:** `res-vue-004`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How do components communicate in Vue 3: props, emits, v-model, slots and provide/inject?

**Answer**

Data flows **down through props and up through emitted events**. Props are read-only, so a child must never mutate them; it emits an event and the parent changes state. `v-model` on a component is sugar for a `modelValue` prop plus an `update:modelValue` event, and `defineModel()` (Vue 3.4+) removes the boilerplate; you can have several named models (`v-model:title`). **Slots** let a parent inject markup, with scoped slots passing data back to the slot content (a table that renders a custom cell template). **provide/inject** passes data to any descendant without prop drilling (themes, a form context), and should carry refs so it stays reactive.

For state shared by unrelated components use a Pinia store instead of deep provide chains. Type props and emits with TypeScript generics so a wrong payload fails at compile time.

**Real-world example**

```html
<!-- Parent -->
<OrderRow :order="order" v-model:qty="qty" @remove="onRemove">
  <template #actions="{ order }"><button>Edit {{ order.id }}</button></template>
</OrderRow>

<!-- Child (script setup) -->
<script setup>
const props = defineProps({ order: Object })
const qty = defineModel('qty')
const emit = defineEmits(['remove'])
</script>
<!-- Deep trees: provide('theme', theme) in an ancestor, inject('theme') in a descendant. -->
```

**Official documentation**

- [Vue component events](https://vuejs.org/guide/components/events.html)

**Keywords:** `props, emits, v-model, defineModel, slots, scoped slots, provide, inject`

**Follow-ups:**

-   Why is mutating a prop an anti-pattern?
-   When would you choose a scoped slot over a prop that takes a render function?
-   How do `inheritAttrs` and `$attrs` work for wrapper components?

## res-vue-005 --- What are the component lifecycle hooks, and what changed from Vue 2 to Vue 3?

**question_id:** `res-vue-005`\
**topic_id:** `res-vue`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual`

**Question**

What are the component lifecycle hooks, and what changed from Vue 2 to Vue 3?

**Answer**

In the Composition API the hooks are `onBeforeMount`, `onMounted`, `onBeforeUpdate`, `onUpdated`, `onBeforeUnmount`, `onUnmounted`, plus `onErrorCaptured`, `onActivated` and `onDeactivated` for `<KeepAlive>`. `setup` itself replaces `beforeCreate` and `created`.

Vue 3 renamed `beforeDestroy`/`destroyed` to `beforeUnmount`/`unmounted`. Typical use: fetch data in `onMounted` (or with `<Suspense>`), and release timers, event listeners and subscriptions in `onUnmounted` to avoid leaks.

Other important Vue 3 changes: Proxy reactivity, fragments (several root nodes), `Teleport`, `Suspense`, `v-model` rework, the removal of filters and of `$on/$off/$once` (so event buses need a library), `emits` declaration, and a smaller, tree-shakable runtime.

Vue 2 reached end of life on 31 December 2023, so legacy apps need a migration plan using the `@vue/compat` build.

**Real-world example**

```js
import { onMounted, onUpdated, onBeforeUnmount } from 'vue'
// Vue 2 name -> Vue 3 Composition API
// beforeCreate / created -> setup() itself
// mounted        -> onMounted
// updated        -> onUpdated
// beforeDestroy  -> onBeforeUnmount
// destroyed      -> onUnmounted
onMounted(() => window.addEventListener('resize', onResize))
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
```

**Official documentation**

- [Lifecycle hooks](https://vuejs.org/guide/essentials/lifecycle.html)

**Keywords:** `lifecycle, onMounted, onUnmounted, KeepAlive, Vue 2 to Vue 3, migration build, Fragments`

**Follow-ups:**

-   How do you migrate a Vue 2 app incrementally?
-   What replaced filters?
-   What does `<KeepAlive>` preserve?

## res-vue-006 --- Why use Pinia, and how do you design stores?

**question_id:** `res-vue-006`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

Why use Pinia, and how do you design stores?

**Answer**

**Pinia** is the official state library, replacing Vuex. It drops mutations, has first-class TypeScript inference, is modular by default (one store per domain), supports both an options syntax and a setup syntax (`defineStore('cart', () => { ... })` using `ref` and `computed`), and works with Vue devtools and hot module replacement. State holds the data, getters are computed values, actions are the (async) methods. Design guidelines: keep stores small and domain-based (`useAuthStore`, `useCaseStore`), keep server data fetching in actions or a query layer, never mutate store state from components in unrelated ways, and use `storeToRefs` when destructuring state so reactivity survives. Do not put everything in global state: form drafts and UI-only state belong in the component. For SSR create the store per request, and persist selected state with a plugin only when it is safe to store in the browser.

**Real-world example**

```ts
export const useCartStore = defineStore('cart', () => {
  const lines = ref<Line[]>([])
  const total = computed(() => lines.value.reduce((s, l) => s + l.price * l.qty, 0))
  async function load() { lines.value = await api.getCart() }
  return { lines, total, load }
})
```

**Official documentation**

- [Pinia](https://pinia.vuejs.org/introduction.html)
- [Vue guide](https://vuejs.org/guide/introduction.html)

**Keywords:** `Pinia, Vuex, store, getters, actions, storeToRefs, state management`

**Follow-ups:**

-   How do you test a Pinia store?
-   How do stores call each other without circular imports?
-   When is a store the wrong tool?

## res-vue-007 --- How do Vue Router navigation guards and lazy-loaded routes work?

**question_id:** `res-vue-007`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do Vue Router navigation guards and lazy-loaded routes work?

**Answer**

Vue Router maps URLs to components, supports nested routes, dynamic params (`/cases/:id`), named routes and `meta` fields. **Guards** run at three levels: global (`beforeEach`, `beforeResolve`, `afterEach`), per route (`beforeEnter`) and in the component (`onBeforeRouteLeave`, `onBeforeRouteUpdate`).

A guard returns `true`, `false`, or a location to redirect to; the usual pattern is checking an auth store and redirecting to login with a `redirect` query. Guards are a UX convenience only, so the API must still authorise every request. **Lazy loading** uses dynamic imports (`component: () => import('./views/CaseView.vue')`), so Vite or webpack emits a separate chunk per route and the initial bundle stays small.

Reuse of a component between `/cases/1` and `/cases/2` does not re-run `onMounted`, so watch `route.params` or use `onBeforeRouteUpdate`.

**Real-world example**

```js
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/orders', component: () => import('./views/Orders.vue'), meta: { requiresAuth: true } },
  ],
})
router.beforeEach((to) => {
  if (to.meta.requiresAuth && !auth.isSignedIn) return { name: 'login', query: { next: to.fullPath } }
})
```

**Official documentation**

- [Navigation guards](https://router.vuejs.org/guide/advanced/navigation-guards.html)

**Keywords:** `Vue Router, navigation guards, meta, lazy loading, dynamic import, route params, code splitting`

**Follow-ups:**

-   How do you prevent leaving a page with unsaved changes?
-   How do you handle a 401 that happens after navigation?
-   How would you preload the next route chunk?

## res-vue-008 --- How do you build validated forms with VeeValidate?

**question_id:** `res-vue-008`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you build validated forms with VeeValidate?

**Answer**

**VeeValidate** (v4) is a form library for Vue 3 that manages values, errors, touched, dirty and submission state. It offers composables (`useForm`, `useField`, `defineField`) and components (`<Form>`, `<Field>`, `<ErrorMessage>`). Rules are normally declared as a **schema** with Yup or Zod (`toTypedSchema`), which gives typed values and one place for rules shared with TypeScript. `handleSubmit` runs validation first and only calls your handler with valid values; `setFieldError` or `setErrors` map **server-side validation errors** (for example an ASP.NET `ValidationProblemDetails`) onto the fields. Validation modes control timing (`validateOnBlur`, `validateOnInput`, `validateOnModelUpdate`). Good practice: client validation is for fast feedback, the server is the authority; show errors only after a field is touched; disable the submit button while `isSubmitting`; and put cross-field rules (end date after start date) in the schema.

**Real-world example**

```ts
const schema = toTypedSchema(z.object({
  email: z.string().email(),
  startDate: z.coerce.date(),
}))
const { handleSubmit, errors, defineField, setErrors } = useForm({ validationSchema: schema })
const [email, emailAttrs] = defineField('email')
const onSubmit = handleSubmit(async v => {
  try { await api.save(v) } catch (e) { setErrors(mapProblemDetails(e)) }
})
```

**Worked example.** Submit an invalid field, correct it and resubmit. The error should clear and the handler should receive one validated payload.

**Official documentation**

- [VeeValidate](https://vee-validate.logaretm.com/v4/guide/overview/)

**Keywords:** `VeeValidate, useForm, defineField, Yup, Zod, schema validation, server errors, handleSubmit`

**Follow-ups:**

-   How do you validate against the server asynchronously (unique email)?
-   How do you handle dynamic field arrays?
-   How does this compare with Angular reactive forms?

## res-vue-009 --- How do v-if and v-show differ, and why does the key attribute matter in v-for?

**question_id:** `res-vue-009`\
**topic_id:** `res-vue`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual`

**Question**

How do v-if and v-show differ, and why does the key attribute matter in v-for?

**Answer**

`v-if` **conditionally renders**: the element and its child components are created and destroyed, so it has a higher toggle cost but zero cost while hidden. `v-show` always renders and only toggles `display: none`, so it is cheaper for frequent toggling. `v-if` can be paired with `v-else`; `v-show` cannot.

In Vue 3, `v-if` has higher priority than `v-for` on the same element, so do not combine them: filter with a `computed` first. The `key` in `v-for` gives each item a stable identity so the diff algorithm can move, reuse or remove the right DOM nodes and keep local component state attached to the correct row.

Use a unique business id, never the array index for lists that can be reordered, filtered or inserted into, otherwise inputs keep stale text and animations misbehave.

**Real-world example**

```html
<!-- v-if adds and removes the element (cost on toggle); v-show only toggles display:none (cost on first render) -->
<Spinner v-if="loading" />
<Panel v-show="expanded" />

<!-- key must be stable and unique so Vue can reuse the right elements -->
<li v-for="o in orders" :key="o.id">{{ o.title }}</li>   <!-- not :key="index" when the list can reorder -->
```

**Official documentation**

- [Conditional rendering](https://vuejs.org/guide/essentials/conditional.html)

**Keywords:** `v-if, v-show, v-for, key, diffing, rendering, computed filtering`

**Follow-ups:**

-   What happens to child state when `v-if` flips?
-   Why is the index a bad key?
-   How does `<TransitionGroup>` use keys?

## res-vue-010 --- Why is Vite fast, and how do you configure environment variables, proxies and builds?

**question_id:** `res-vue-010`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

Why is Vite fast, and how do you configure environment variables, proxies and builds?

**Answer**

In development Vite serves source files as **native ES modules** and pre-bundles dependencies once with esbuild, so there is no full bundle step and start-up and hot module replacement stay fast regardless of app size.

Production builds use Rollup with tree-shaking, code splitting and hashed asset names. Configuration lives in `vite.config.ts`: plugins (`@vitejs/plugin-vue`), `resolve.alias`, `server.proxy` (forward `/api` to the ASP.NET backend and avoid CORS in development), `build.rollupOptions.output.manualChunks`, and `base` when hosted under a sub-path such as an IIS virtual directory.

Environment variables are loaded from `.env`, `.env.production` and so on, and only variables prefixed `VITE_` are exposed to client code through `import.meta.env`, so never put secrets there because they are embedded in the bundle.

Compared with webpack: faster dev start, simpler config, but a different plugin ecosystem.

**Real-world example**

```ts
export default defineConfig({
  plugins: [vue()],
  server: { proxy: { '/api': { target: 'https://localhost:5001', secure: false } } },
  build: { sourcemap: true, rollupOptions: { output: { manualChunks: { vendor: ['vue', 'pinia', 'vue-router'] } } } },
})
```

**Official documentation**

- [Vite configuration](https://vite.dev/config/)

**Keywords:** `Vite, ES modules, esbuild, Rollup, HMR, proxy, import.meta.env, manualChunks`

**Follow-ups:**

-   Why must client env variables be prefixed?
-   How do you serve a Vite app from an IIS sub-folder?
-   What are the Sass changes needed when moving from webpack to Vite?

## res-vue-011 --- How do you add Vue to an existing server-rendered ASP.NET application such as Web Forms or MVC?

**question_id:** `res-vue-011`\
**topic_id:** `res-vue`\
**difficulty:** `Senior / Lead`\
**question_type:** `Scenario`

**Question**

How do you add Vue to an existing server-rendered ASP.NET application such as Web Forms or MVC?

**Answer**

Vue is designed for **incremental adoption**, so you do not need a rewrite. Build the Vue code with Vite into a small number of bundles and mount components onto **islands** of the server page: `createApp(Component, props).mount('#case-grid')`, passing initial data through `data-*` attributes or a JSON script block rendered by the server.

In Web Forms avoid mounting inside an `UpdatePanel` or on elements the framework re-renders, and remember the server controls generate `ClientID` values that differ from what you wrote (use `ClientIDMode="Static"` or a wrapper `div`).

Share authentication through the existing session or cookie, call JSON endpoints (Web API or page methods) with anti-forgery or bearer protection, and keep a single CSS framework so the islands match the host page.

Avoid two-way fights over the same DOM: Vue owns its island and the server owns the rest. Over time, each screen can be replaced and the legacy page deleted, which is the strangler approach.

**Real-world example**

```html
<!-- Web Forms or MVC page: mount small Vue apps on islands, keep the server for the rest -->
<div id="order-grid" data-api="/api/orders"></div>
<script type="module">
  import { createApp } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.prod.js'
  const el = document.getElementById('order-grid')
  createApp({ data: () => ({ rows: [] }), async mounted() { this.rows = await (await fetch(el.dataset.api)).json() },
              template: '<ul><li v-for="r in rows" :key="r.id">{{ r.name }}</li></ul>' }).mount(el)
</script>
```

**Official documentation**

- [Using Vue](https://vuejs.org/guide/extras/ways-of-using-vue.html)

**Keywords:** `incremental adoption, islands, mount, Web Forms, ClientID, strangler, Vite bundle`

**Follow-ups:**

-   How do you pass server data safely to the Vue component (XSS)?
-   How do you share validation rules between server and client?
-   How would you test these islands?

## res-vue-012 --- How do you improve the performance of a Vue application with large lists or heavy screens?

**question_id:** `res-vue-012`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you improve the performance of a Vue application with large lists or heavy screens?

**Answer**

Measure first with Vue devtools (component render timeline) and the browser performance profiler. Then: use `shallowRef`/`markRaw` for large read-only data so Vue does not deep-proxy it; use `computed` rather than methods in templates for expensive derivations; `v-memo` or `v-once` for rarely changing subtrees; **virtual scrolling** for long lists (render only visible rows); server-side paging, sorting and filtering for big data sets; split code with lazy routes and `defineAsyncComponent`; debounce search inputs; avoid inline object or function props that force child re-renders; and keep component trees shallow.

Keep the images lazy-loaded and the bundle analysed (`rollup-plugin-visualizer`). In legacy-hybrid apps also check that you are not mounting many separate Vue apps each loading its own copy of Vue.

**Real-world example**

```html
<script setup>
import { shallowRef, defineAsyncComponent } from 'vue'
const rows = shallowRef([])                         // avoid deep reactivity on huge arrays
const Chart = defineAsyncComponent(() => import('./Chart.vue'))
</script>
<template>
  <RecycleScroller :items="rows" :item-size="48" key-field="id" v-slot="{ item }">  <!-- virtual list -->
    <OrderRow v-memo="[item.id, item.updatedAt]" :order="item" />
  </RecycleScroller>
</template>
```

**Official documentation**

- [Vue performance](https://vuejs.org/guide/best-practices/performance.html)

**Keywords:** `performance, shallowRef, markRaw, v-memo, virtual scrolling, async components, debounce`

**Follow-ups:**

-   How does Vue's compiler optimise static content?
-   When does a child re-render even if props did not change?
-   How do you profile a slow re-render?

## res-vue-013 --- How do you test Vue components and composables?

**question_id:** `res-vue-013`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

How do you test Vue components and composables?

**Answer**

The standard stack is **Vitest** (Vite-native, Jest-compatible API) with **Vue Test Utils** and `@testing-library/vue` for user-centric tests, and Playwright or Cypress for end-to-end tests.

Mount the component with `mount` (real children) or `shallowMount` (stubbed children), interact through DOM events (`trigger('click')`, `setValue`), `await nextTick()` or the returned promise, and assert on rendered output and emitted events (`wrapper.emitted()`).

Provide a test Pinia with `createTestingPinia` and a memory-history router. Mock the network with MSW or by stubbing the API module. Test composables as plain functions, wrapping them in a tiny host component only when they use lifecycle hooks.

Test behaviour, not implementation: query by role or label, not by CSS class, and keep a few high-value end-to-end tests for login and the critical flows.

**Real-world example**

```js
import { mount } from '@vue/test-utils'
import { test, expect } from 'vitest'
import Counter from './Counter.vue'

test('increments on click', async () => {
  const wrapper = mount(Counter)
  await wrapper.get('button').trigger('click')
  expect(wrapper.text()).toContain('1')
})
// Composables: call them inside a tiny host component, or test the pure logic directly.
```

**Official documentation**

- [Testing Vue](https://vuejs.org/guide/scaling-up/testing.html)

**Keywords:** `Vitest, Vue Test Utils, Testing Library, createTestingPinia, MSW, Playwright, nextTick`

**Follow-ups:**

-   Why avoid snapshot tests for large components?
-   How do you test a component using `provide/inject`?
-   How do you test async data loading?

## res-vue-014 --- How do you compare Vue with Angular and React, and how would you justify a choice?

**question_id:** `res-vue-014`\
**topic_id:** `res-vue`\
**difficulty:** `Senior / Lead`\
**question_type:** `Comparison`

**Question**

How do you compare Vue with Angular and React, and how would you justify a choice?

**Answer**

**Angular** is a full framework: TypeScript only, opinionated structure, built-in DI, router, forms, HTTP and testing; strong for large teams and long-lived enterprise apps. **React** is a UI library: JSX, hooks, immutable updates, and you assemble routing, state and forms from the ecosystem; the largest ecosystem and hiring pool. **Vue** sits between: template-based single-file components, built-in fine-grained reactivity (no manual immutability or dependency arrays), official router and Pinia, gentle learning curve and excellent incremental adoption. Choose by context: an existing server-rendered ASP.NET app that needs interactive islands favours Vue; a big greenfield enterprise product with many teams favours Angular's conventions; an organisation with React skills and a design system favours React. Do not decide on benchmarks, since all three are fast enough; decide on team skills, hiring, existing code, long-term support and consistency. Having worked in all three, mention the concrete mapping: `ref/computed` vs signals vs `useState/useMemo`, and `v-model` vs reactive forms vs controlled inputs.

**Real-world example**

```text
Vue       Progressive, single-file components, gentle learning curve, official router and Pinia
Angular   Full framework (DI, forms, HTTP, CLI) with strong conventions, good for large teams and TypeScript-first
React     Library with the largest ecosystem, you choose routing and state, JSX instead of templates
Choose by team skills, existing code, long-term support, hiring market and how much structure you want.
```

**Worked example.** Implement the same editable list in each framework and compare who owns state, validation and row identity.

**Official documentation**

- [Vue guide](https://vuejs.org/guide/introduction.html)

**Keywords:** `Vue vs Angular vs React, framework choice, reactivity model, ecosystem, trade-offs, signals`

**Follow-ups:**

-   How do Angular signals compare with Vue refs?
-   How would you migrate an AngularJS screen to Vue or Angular?
-   What would make you reject Vue for a project?

## res-vue-015 --- What are composables, custom directives, Teleport and Suspense, and when do you use them?

**question_id:** `res-vue-015`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are composables, custom directives, Teleport and Suspense, and when do you use them?

**Answer**

A **composable** is a function (`useXyz`) that uses the Composition API to encapsulate stateful logic and returns refs and functions: `usePagedQuery`, `useDebounce`, `useUnsavedChangesGuard`.

It replaces mixins and renderless components because the data source of every value is explicit and name clashes disappear. **Custom directives** (`v-focus`, `v-click-outside`) wrap low-level DOM access that does not fit a component. **Teleport** renders content in another place in the DOM (modals, toasts attached to `body`) while keeping it logically inside the component so props, events and CSS scope still work, and it helps escape `overflow: hidden` or `z-index` stacking problems. **Suspense** (still experimental) shows a fallback while async dependencies (`async setup`, async components) resolve.

Use composables as the main reuse mechanism and the others sparingly.

**Real-world example**

```js
// Composable: reusable stateful logic
export function useDebounced(source, ms = 300) {
  const value = ref(source.value)
  watch(source, v => { const t = setTimeout(() => (value.value = v), ms); onWatcherCleanup(() => clearTimeout(t)) })
  return value
}
// Custom directive
app.directive('focus', { mounted: el => el.focus() })
// <Teleport to="body"><Modal /></Teleport>     <Suspense><AsyncPanel /><template #fallback>Loading</template></Suspense>
```

**Official documentation**

- [Composables](https://vuejs.org/guide/reusability/composables.html)

**Keywords:** `composables, custom directives, Teleport, Suspense, mixins, reuse`

**Follow-ups:**

-   How does a composable clean up listeners it registers?
-   Why are mixins discouraged in Vue 3?
-   How would you build an accessible modal with Teleport?

## res-vue-incident-01 --- A destructured count stops updating

**question_id:** `res-vue-incident-01`\
**topic_id:** `res-vue`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A destructured count stops updating. Reproduce the symptom, explain the behavior and show a repair with a deterministic check.

```text
const {count}=reactive({count:0});
```

**Answer**

**What happens.** `reactive()` tracks access *through the proxy*. Destructuring `const { count } = reactive({ count: 0 })` reads `count` once and copies the primitive value (0) into a plain local variable. Later changes to the store don't affect it, so templates or computed values using `count` never update.

**Fix.** Keep the link to the reactive property: `const { count } = toRefs(store)` turns each property into a ref connected to the source, used as `count.value` in script and `count` in templates. Or access it through the object (`store.count`), or use `toRef(store, 'count')` for a single property. Pinia stores use `storeToRefs(store)` for the same purpose.

**Watch for.** Destructuring props in `setup` has the same problem in older Vue versions (Vue 3.5 added reactive props destructure in `<script setup>`). Passing `store.count` to a function also passes a plain value, so pass the ref instead. The check: change `store.count` and assert the rendered count updates.

**Real-world example** — corrected fragment

```text
const {count}=toRefs(store);
```

**Regression check** — Increment store.count and await nextTick. Drive the public interface in the regression test. Check the resulting value or visible behavior and count any side effects. A test that checks only whether the handler ran can pass while the user still sees the wrong result.

**Official documentation**

- [Vue — reactivity fundamentals (limitations of reactive)](https://vuejs.org/guide/essentials/reactivity-fundamentals.html#limitations-of-reactive)
- [Vue — toRefs](https://vuejs.org/api/reactivity-utilities.html#torefs)

**Keywords:** `Vue.js 3: Reactivity, Components, Pinia, Router and VeeValidate, scenario, stops, updating`

**Follow-ups:**

- What changes if the store is replaced entirely?
- How would you isolate this behavior from unrelated browser or network timing?
