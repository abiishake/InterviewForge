# TOPIC --- CSS Layout and the Cascade
**topic_id:** `css-layout`
**priority:** `Core`

## css-layout-001 --- How does the CSS box model work, and why do most projects set box-sizing to border-box?

**question_id:** `css-layout-001`\
**topic_id:** `css-layout`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How does the CSS box model work, and why do most projects set box-sizing to border-box?

**Answer**

Every element is a box: **content**, then **padding**, then **border**, then **margin**. With the default `box-sizing: content-box`, `width` sets only the content. Padding and border are added outside it, so the box on screen is larger than the number you wrote. With `border-box`, `width` includes padding and border.

**Real-world example** — the same declaration with both settings.

```css
.card { width: 300px; padding: 20px; border: 1px solid; }
/* content-box (default): 300 + 40 + 2 = 342px on screen, breaks a 300px column */
/* border-box:            300px on screen, content shrinks to 258px */

*, *::before, *::after { box-sizing: border-box; }   /* the usual reset */
```

**Margin collapsing** is the other surprise. Vertical margins of neighbouring blocks do not add up. The larger one wins.

```html
<p style="margin-bottom: 24px">First</p>
<p style="margin-top: 16px">Second</p>
<!-- the gap is 24px, not 40px -->
```

A child's top margin can also collapse *through* its parent and push the whole parent down. Margins do not collapse in flex or grid containers, or when padding, a border or `display: flow-root` separates them. In new code, put `gap` on the parent and avoid most margins between siblings.

**`display` in one line each:** `block` takes the full width. `inline` ignores `width`, `height` and vertical layout effects of margins. `inline-block` flows with text but accepts sizes.

**Official documentation**

- [The box model](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model)
- [Mastering margin collapsing](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Margin_collapsing)

**Keywords:** `box model, box-sizing, border-box, margin collapsing, padding, flow-root`

**Follow-ups:**

- Is outline part of the box model?
- Why does width: 100% plus padding overflow with content-box?
- What are logical properties such as margin-inline?

## css-layout-002 --- When do you use flexbox and when CSS grid?

**question_id:** `css-layout-002`\
**topic_id:** `css-layout`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

When do you use flexbox and when CSS grid?

**Answer**

**Flexbox** lays out items along **one** axis and lets the content decide the sizes: toolbars, button rows, a label next to a field. **Grid** defines rows **and** columns on the parent and places items into them: page layouts, card galleries, forms with aligned labels. They combine well, for example a grid of cards where each card is a flex column.

**Real-world example** — a responsive gallery without a single media query.

```css
.gallery {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
}
/* measured with 3 cards: 1000px wide -> 3 columns, 600px -> 2, 300px -> 1, 200px -> 1 (no overflow) */

.card        { display: flex; flex-direction: column; }
.card footer { margin-top: auto; }     /* pushes the footer to the bottom of every card */
```

`min(100%, 240px)` prevents overflow when the container is narrower than 240 px. `auto-fit` collapses empty columns, so few cards stretch to fill the row. `auto-fill` keeps the empty columns.

**What `flex: 1 1 100px` means:** grow factor, shrink factor, starting size. Two items with `flex: 1 1 100px` and `flex: 2 1 100px` in a 600 px row first take 100 px each. The remaining 400 px is shared 1:2, which gives about 233 px and 367 px. The factor divides the *remaining* space, not the total.

**The bug everyone meets:** a long file name pushes a flex layout wider than its container.

```css
.row  { display: flex; }
.name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
```

Flex items have `min-width: auto`, so by default they refuse to become narrower than their longest unbreakable content. `min-width: 0` allows it. In grid, `minmax(0, 1fr)` solves the same problem.

**Official documentation**

- [Relationship of grid layout to other layout methods](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Relationship_with_other_layout_methods)
- [Basic concepts of flexbox](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Flexible_box_layout/Basic_concepts)

**Keywords:** `flexbox, CSS grid, auto-fit, minmax, flex-basis, min-width 0, gap`

**Follow-ups:**

- What is subgrid useful for?
- Why can the order property harm keyboard users?
- How do you centre one element in both directions?

## css-layout-003 --- How does the browser decide which CSS rule wins?

**question_id:** `css-layout-003`\
**topic_id:** `css-layout`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

How does the browser decide which CSS rule wins?

**Answer**

The cascade compares rules step by step and stops at the first difference:

1. **Origin and importance.** Author styles beat browser defaults. `!important` reverses the order.
2. **Cascade layers.** For normal declarations, later layers beat earlier ones, and styles outside any layer beat all layers.
3. **Specificity**, written as (ids, classes, elements). Compare from left to right. It is not a decimal number: ten classes do not beat one id.
4. **Order.** With everything equal, the later rule wins.

An inline `style` attribute beats selectors from stylesheets.

| Selector | Specificity |
|---|---|
| `nav a` | (0,0,2) |
| `.menu a:hover` | (0,2,1): a pseudo-class counts as a class |
| `#nav .item` | (1,1,0) |
| `.nav .item.active` | (0,3,0): loses against the row above |
| `:where(#nav) .item` | (0,1,0): `:where()` always counts as zero |
| `:is(#nav, .menu) a` | (1,0,1): takes its **most specific** argument, even when `.menu` is what matched |

**Real-world example** — a utility class that loses against component styles, and layers as the solution.

```css
@layer reset, components, utilities;      /* the order is fixed once, here */

@layer utilities  { .mt-0 { margin-top: 0; } }
@layer components { #page .card.featured { margin-top: 32px; } }

/* <div class="card featured mt-0"> gets margin-top: 0.
   The layer order decides before specificity is even looked at. */
```

Without layers, `.mt-0` needs `!important`, and the next override needs something stronger still.

**Practical rules.** Style with classes, not ids. Keep specificity low and flat. Put third-party CSS into an early layer (`@import url("lib.css") layer(vendor);`), so your own styles always win. Angular's component styles add an attribute such as `[_ngcontent-abc]` to selectors, which adds one class level.

**Official documentation**

- [Specificity](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity)
- [Cascade layers](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Cascade_layers)

**Keywords:** `specificity, cascade, @layer, :where, :is, !important, inheritance`

**Follow-ups:**

- How does !important behave inside layers?
- What is the difference between inherit, initial, unset and revert?
- How does @scope help?

## css-layout-004 --- A dropdown with z-index 9999 is hidden behind another element. Why?

**question_id:** `css-layout-004`\
**topic_id:** `css-layout`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

A dropdown with z-index 9999 is hidden behind another element. Why?

**Answer**

`z-index` is compared only **inside the same stacking context**. A stacking context is a sealed group: its children are painted together, and the group as a whole takes one position among its siblings. A child with 9999 cannot leave a parent whose own level is lower.

**What creates a stacking context** (the common ones):

- `position: relative` or `absolute` with a `z-index` other than `auto`
- `position: fixed` or `sticky`
- `opacity` below 1
- `transform`, `filter`, `backdrop-filter` or `perspective` other than `none`
- `isolation: isolate`, `contain: paint`, and `will-change` naming one of these properties

**Real-world example** — one harmless-looking line hides the menu.

```html
<style>
  .panel { opacity: 0.99; }                               /* creates a stacking context */
  .menu  { position: absolute; top: 0; z-index: 9999; }   /* 9999 counts only inside .panel */
  .bar   { position: absolute; top: 0; z-index: 10; }     /* competes with .panel, whose level is 0 */
</style>
<div class="panel"><div class="menu">Menu</div></div>
<div class="bar">Toolbar</div>
<!-- With the opacity line the toolbar covers the menu. Remove it and the menu is on top. -->
```

**How to debug it.** Start at the hidden element and walk up its ancestors. Find the first one that creates a context, and compare *that* element with the one covering it.

**Real solutions, best first:**

1. Use the browser's **top layer**: `<dialog>` with `showModal()`, or the `popover` attribute. It is painted above everything, and no `z-index` or `overflow: hidden` affects it.
2. Render overlays at the end of `<body>` (React portals, Angular CDK Overlay).
3. Use a small documented scale (`--z-dropdown: 10; --z-modal: 20`) and `isolation: isolate` on components, so that internal values stay internal.

**Related trap:** a `transform` on an ancestor also makes `position: fixed` relative to that ancestor and no longer to the viewport.

**Official documentation**

- [Stacking context](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Positioned_layout/Stacking_context)
- [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)

**Keywords:** `z-index, stacking context, top layer, popover, isolation, portal, position fixed`

**Follow-ups:**

- Why does popover escape overflow: hidden?
- What is the painting order inside one stacking context?
- How does the Angular CDK position an overlay?

## css-layout-005 --- How do you build a responsive layout today: media queries, container queries or fluid sizes?

**question_id:** `css-layout-005`\
**topic_id:** `css-layout`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How do you build a responsive layout today: media queries, container queries or fluid sizes?

**Answer**

Use the least powerful tool that works:

1. **Intrinsic layout first.** Flexbox wrapping and `auto-fit` grids adapt without breakpoints.
2. **Fluid values.** `clamp(min, preferred, max)` scales type and spacing smoothly.
3. **Container queries** for components. They react to the space the component *gets*.
4. **Media queries** for the page and for user preferences: `prefers-reduced-motion`, `prefers-color-scheme`, `print`.

**Real-world example** — one card that works in a wide main column and in a narrow sidebar on the *same* page. A media query cannot do that, because the viewport width is the same for both.

```css
.slot { container-type: inline-size; }             /* the element that is measured */

.claim-card { display: block; }

@container (min-width: 400px) {
  .claim-card { display: grid; grid-template-columns: 120px 1fr; gap: 1rem; }
}

h1 { font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem); }   /* rem part keeps browser zoom and text size working */

@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

**An element cannot query itself.** The container must be an *ancestor* of the styled element, otherwise changing the size could change the condition that caused it.

**Images** need their own treatment: `srcset` and `sizes` let the browser choose the file, and `width` and `height` attributes reserve space so the page does not jump.

**Also mention:** the viewport meta tag, `dvh` units (`100vh` is too tall under mobile browser bars), touch targets of at least 24 × 24 CSS pixels (WCAG 2.2 AA), and testing at 400 % zoom, which produces the same layout as a 320 px wide screen.

**Official documentation**

- [CSS container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries)
- [Responsive images](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images)

**Keywords:** `responsive design, container queries, clamp, media queries, srcset, dvh, mobile first`

**Follow-ups:**

- Why should font-size not use only vw units?
- What are container query units such as cqi?
- What does mobile first change in the CSS you write?

## css-layout-incident-01 --- A sticky table header stops sticking after a small fix

**question_id:** `css-layout-incident-01`\
**topic_id:** `css-layout`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A sticky table header stops sticking after a small fix

Someone added `overflow: hidden` to the page wrapper to hide a horizontal scrollbar. Since then the table header scrolls away with the page. Explain why and repair it with a check.

```html
<style>
  .page  { overflow: hidden; }          /* added to hide a horizontal scrollbar */
  thead th { position: sticky; top: 0; }
</style>
<main class="page"><table>...</table></main>
```

**Answer**

**What happens.** A sticky element sticks to its nearest ancestor that is a **scroll container**. `overflow: hidden` turns `.page` into one, even though the user cannot scroll it. The header now waits for `.page` to scroll. Only the document scrolls, so the header leaves the screen with its parent.

**Fix.** Use `overflow-x: clip`. It cuts off the content without creating a scroll container. Better still, find the element that is too wide and fix that.

**Real-world example** — corrected fragment

```css
.page { overflow-x: clip; }                 /* no scroll container, sticky works again */
thead th { position: sticky; top: 0; background: Canvas; }

/* The real cause was often one wide child */
.toolbar { display: flex; flex-wrap: wrap; min-width: 0; }
```

**Regression check** — In a browser test, scroll the page by 500 px and read the header's `getBoundingClientRect().top`. In Chromium it is `-500` with `overflow: hidden` and `0` with `overflow: clip`. A screenshot at the top of the page cannot find this bug, because the test must scroll first.

**Watch for.** Sticky also fails without a `top`, `bottom` or similar offset, and when the parent is only as tall as the sticky element, because it never leaves its parent. Finding the wide element is easy in the console: list all elements whose `right` edge is larger than `document.documentElement.clientWidth`.

**Official documentation**

- [position: sticky](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/position)
- [overflow](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow)

**Keywords:** `position sticky, overflow hidden, overflow clip, scroll container, regression test`

**Follow-ups:**

- Why does a sticky header need a background?
- How would you make both the header row and the first column sticky?

# TOPIC --- Semantic HTML, Loading and Core Web Vitals
**topic_id:** `html-semantics`
**priority:** `Core`

## html-semantics-001 --- Why use semantic HTML when a div with a click handler looks the same?

**question_id:** `html-semantics-001`\
**topic_id:** `html-semantics`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

Why use semantic HTML when a div with a click handler looks the same?

**Answer**

Native elements come with behaviour that a `div` does not have. A `<button>` can be focused with Tab, reacts to Enter **and** Space, is announced as "button", can be disabled and can submit a form. To copy this you need `role`, `tabindex`, key handlers and styles, and most hand-made versions forget something.

**Real-world example** — the same control twice.

```html
<!-- Works only with a mouse. A screen reader says "Delete" without saying it can be activated -->
<div class="btn" onclick="remove()">Delete</div>

<!-- Keyboard, focus, role and disabled state are included -->
<button type="button" onclick="remove()">Delete</button>

<form>
  <label for="amount">Amount</label>
  <input id="amount" name="amount" inputmode="decimal" required aria-describedby="amount-error" aria-invalid="true">
  <p id="amount-error" role="alert">Enter an amount above 0.</p>
</form>
```

**Rules that cover most cases:**

- Navigation to a URL is an `<a href>`. An action is a `<button>`. Add `type="button"` inside forms, because the default type is `submit`.
- Use one `<main>`, plus `<nav>`, `<header>` and `<footer>`. Screen reader users jump between these landmarks.
- Headings describe the structure. Choose the level by meaning and the size with CSS.
- Every input has a real `<label>`. A placeholder disappears while typing and is not a replacement.
- **The first rule of ARIA is not to use ARIA** when a native element does the job. ARIA changes what is announced, never what the element does.

**The business argument** is worth adding in an interview: tests become more stable with role-based queries (`getByRole('button', { name: 'Delete' })`), search engines understand the page better, and accessibility is a legal requirement for many products, for example under the European Accessibility Act.

**Official documentation**

- [HTML: a good basis for accessibility](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/HTML)
- [ARIA Authoring Practices: button](https://www.w3.org/WAI/ARIA/apg/patterns/button/)

**Keywords:** `semantic HTML, accessibility, ARIA, button versus link, landmarks, label`

**Follow-ups:**

- When is ARIA really needed?
- What is the difference between aria-label, aria-labelledby and aria-describedby?
- How do you hide text visually but keep it for screen readers?

## html-semantics-002 --- What do async, defer, preload and preconnect change about page loading?

**question_id:** `html-semantics-002`\
**topic_id:** `html-semantics`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

What do async, defer, preload and preconnect change about page loading?

**Answer**

A classic `<script src>` **blocks the HTML parser**: the browser stops, downloads the file, runs it and only then continues.

| Markup | Download | Runs | Order kept |
|---|---|---|---|
| `<script>` | Blocks parsing | Immediately | Yes |
| `<script async>` | In parallel | As soon as it arrives, possibly in the middle of parsing | **No** |
| `<script defer>` | In parallel | After parsing, before `DOMContentLoaded` | Yes |
| `<script type="module">` | In parallel | Like `defer` | Yes |

Use `defer` or modules for application code and `async` for independent scripts such as analytics.

**CSS blocks rendering,** because painting before the styles arrive would flash unstyled content. A script that follows a stylesheet also waits for that stylesheet, since it might read computed styles.

**Resource hints** tell the browser early what it will discover late:

- `preconnect`: open DNS, TCP and TLS to another origin now. Use it for one or two important origins.
- `preload`: download this file now with high priority. Typical for a font referenced deep inside CSS.
- `prefetch`: download at low priority for the *next* page.
- `fetchpriority="high"`: raise an image that is already in the HTML, usually the largest one.

**Real-world example** — the head of a fast page.

```html
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Claims</title>
  <link rel="preconnect" href="https://api.example.com" crossorigin>
  <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/app.css">
  <script type="module" src="/main.js"></script>
</head>
<body>
  <img src="/hero.avif" width="1200" height="600" fetchpriority="high" alt="Claims dashboard">
  <img src="/later.avif" width="600" height="400" loading="lazy" alt="Monthly report">
</body>
```

**Common mistakes.** Lazy-loading the main image above the fold, which delays the most important paint. Preloading ten files, so that nothing has priority any more. Leaving out `crossorigin` on a font preload, which downloads the font twice.

**Official documentation**

- [script element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script)
- [Resource hints](https://web.dev/learn/performance/resource-hints)

**Keywords:** `async, defer, preload, preconnect, render blocking, fetchpriority, critical rendering path`

**Follow-ups:**

- What is the preload scanner?
- Why can two async scripts that depend on each other fail at random?
- How does a content security policy affect inline scripts?

## html-semantics-003 --- What are the Core Web Vitals, and how do you fix a poor score?

**question_id:** `html-semantics-003`\
**topic_id:** `html-semantics`\
**difficulty:** `Senior`\
**question_type:** `Conceptual / Practical`

**Question**

What are the Core Web Vitals, and how do you fix a poor score?

**Answer**

They are three metrics measured on **real visits** at the 75th percentile, separately for mobile and desktop.

| Metric | Measures | Good | Poor |
|---|---|---|---|
| **LCP**, Largest Contentful Paint | When the main content appears | ≤ 2.5 s | > 4 s |
| **INP**, Interaction to Next Paint | How quickly the page reacts to input | ≤ 200 ms | > 500 ms |
| **CLS**, Cumulative Layout Shift | How much the content jumps | ≤ 0.1 | > 0.25 |

INP replaced First Input Delay in 2024. It looks at interactions during the *whole* visit, not only the first.

**Typical causes and fixes:**

- **LCP:** slow server response, an image that only JavaScript or CSS reveals, render-blocking files. Send HTML quickly (CDN, caching, SSR), put the image in the HTML with `fetchpriority="high"`, use AVIF or WebP.
- **INP:** long tasks on the main thread. Split them, update the visible part first, move heavy work to a worker, reduce third-party scripts.
- **CLS:** images without dimensions, banners inserted above content, late fonts. Set `width` and `height`, reserve space with `min-height`, and choose a fallback font with similar metrics.

**Real-world example** — a click handler that paints first and does the slow work afterwards.

```js
// Lets the browser handle input and paint, then continues
const yieldToMain = () =>
  globalThis.scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve));

async function sumInChunks(rows, chunk = 1000) {
  let total = 0;
  for (let i = 0; i < rows.length; i += chunk) {
    for (const row of rows.slice(i, i + chunk)) total += row.amount;
    await yieldToMain();                 // no task runs longer than one chunk
  }
  return total;
}

const rows = Array.from({ length: 5000 }, (_, i) => ({ amount: i }));
let otherWork = 0;
const timer = setInterval(() => otherWork++, 0);
const total = await sumInChunks(rows);
clearInterval(timer);
console.log(total);           // 12497500
console.log(otherWork > 0);   // true
```

The second line shows that other tasks could run *between* the chunks. In a page, that is where clicks and painting happen.

**Lab data and field data.** Lighthouse runs one simulated load on one machine. It is good for debugging and in CI, but it cannot measure INP, because nobody interacts. Decide priorities with field data: the Chrome UX Report, or the `web-vitals` library sending values to your own backend.

**Official documentation**

- [Web Vitals](https://web.dev/articles/vitals)
- [Optimize INP](https://web.dev/articles/optimize-inp)

**Keywords:** `Core Web Vitals, LCP, INP, CLS, long task, field data, Lighthouse`

**Follow-ups:**

- Why is the 75th percentile used and not the average?
- How can a single-page application have good vitals and still feel slow?
- How would you stop regressions in CI?

## html-semantics-incident-01 --- Clicking Delete submits the form instead

**question_id:** `html-semantics-incident-01`\
**topic_id:** `html-semantics`\
**difficulty:** `Intermediate`\
**question_type:** `Scenario / Practical`

**Question**

Clicking Delete submits the form instead

A "Delete attachment" button inside a form removes the attachment, but the page also reloads and saves half-finished data. It happens for some users when they press Enter in a text field, too. Explain both symptoms and repair the markup.

```html
<form action="/claims/42" method="post">
  <button onclick="removeAttachment(7)">Delete attachment</button>
  <input name="title">
  <button>Save</button>
</form>
```

**Answer**

**What happens.** A `<button>` without a `type` is a **submit** button. Clicking *Delete attachment* runs the handler and then submits the form.

The Enter key uses the form's **default button**, which is the first submit button in document order. Here that is *Delete attachment*. Pressing Enter in the title field therefore clicks Delete, so a user can lose an attachment without touching the button.

**Fix.** Give every button an explicit type.

**Real-world example** — corrected fragment

```html
<form action="/claims/42" method="post">
  <button type="button" onclick="removeAttachment(7)">Delete attachment</button>
  <label for="title">Title</label>
  <input id="title" name="title">
  <button type="submit">Save</button>
</form>
```

**Regression check** — In a browser test, focus the title field and press Enter. Assert that the attachment still exists and that exactly one POST was sent. Then click *Delete attachment* and assert that no POST to `/claims/42` was sent. Test the keyboard path on its own, because a test that only clicks cannot find the second symptom.

**Watch for.** Calling `event.preventDefault()` in the handler hides the first symptom, but Delete remains the default button for Enter. A lint rule (`react/button-has-type`, or `@angular-eslint/template/button-has-type`) prevents the whole class of bug.

**Official documentation**

- [button element: type](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button)

**Keywords:** `button type, form submit, implicit submission, Enter key, default button`

**Follow-ups:**

- How would you ask for confirmation before the delete accessibly?
- What changes if the delete button uses the formaction attribute?
