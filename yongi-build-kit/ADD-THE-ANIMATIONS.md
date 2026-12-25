# Add the Yongi construction animations to the inner pages

The truck stays on the homepage only. Every other page gets a different crew, all working with the same tiles from the Y logo.

| Page | Crew | What the visitor sees |
|---|---|---|
| Home | The truck (already added) | No change |
| Work, projects | X-ray lens | The page arrives as a blueprint and a slanted edge wipes it into the finished page. A button turns on a lens that shows the real boxes, sizes and fonts under the pointer, and traces the photos into line drawings |
| Services | Live bench | CSS types itself while the interface beside it takes shape. Visitors can then drag any number or press any colour in the code, and the interface changes |
| About, process | Branch and merge | Two git branches, design and code, grow down the page as you scroll. They merge into the Y, and the stem carries on as the main branch |
| Contact | Tower crane | A crane builds the Y as the visitor fills in the form. When the message is sent, the Y flies off |
| 404 | Wrecking ball | The ball swings through the number 404. Visitors can grab it and throw it. The tiles then rebuild themselves |

## Prompt for your code editor's AI

Copy the `yongi-build-kit` folder into your project first. Then paste this:

> Read `yongi-build-kit/ADD-THE-ANIMATIONS.md` and add these animations to this website by following it.
>
> Rules:
> - This project already has my own work in it. Keep all existing content, pages, styles and behaviour. Only add what the animations need.
> - Look at how the project is built first (plain HTML, React, Next.js, Vue or other), list its pages, and tell me which animation goes on which page before you edit. Use each animation on one page only.
> - The truck (`yongi-truck.js`) runs on the homepage only. Remove any `mountHero` or `mountYard` call, and any `.yt-yard` strip, from every other page. Leave the homepage as it is.
> - If one of the pages in the guide does not exist, skip its animation and tell me. Do not invent a page. The one exception is a 404 page: add it if there is none.
> - Move `yongi-build.js`, `yongi-build.d.ts` (TypeScript only) and `yongi-build.css` to where this project keeps such files. Do not rewrite the animation code.
> - Use my real page content. The text in the `demo` folder is sample text.
> - In a framework, call the function each mount returns when the page closes.
> - When done, go through "Check it works", then list the files you changed.

## What is in the folder

| File | Use |
|---|---|
| `yongi-build.js` | All five animations. No packages to install |
| `yongi-build.css` | Their styles. Every class starts with `yb-` |
| `yongi-build.d.ts` | Types, for TypeScript projects only |
| `yongi-transition.css` | Optional wipe between pages, for sites with separate HTML pages |
| `demo/` | A working page for each animation, to compare with |

To see the demos, open the folder with a local server (Live Server in VS Code, or `npx serve`) and go to `demo/index.html`. They do not run by double-click.

Load the stylesheet once for the whole site:

```html
<link rel="stylesheet" href="yongi-build.css">
```

## Work: the X-ray lens

Needs only a button. It reads whatever is already on the page.

```html
<button id="xray" type="button">X-ray this page</button>

<script type="module">
  import { mountXray } from './yongi-build.js';
  mountXray(document.body, { button: document.getElementById('xray') });
</script>
```

- Style the button to match the site. It gets `aria-pressed="true"` while the lens is on. Escape also turns it off.
- `intro`: `'once'` (default) plays the blueprint opening once per visit, `true` plays it every time, `false` never.
- `radius`: lens size in pixels, 150 by default.
- Links and buttons keep working under the lens.
- Photos are traced only if they come from the site's own address. Others show as a crossed box.

## Services: the live bench

Give it an empty element, under the page heading or between the services.

```html
<div id="bench"></div>

<script type="module">
  import { mountBench } from './yongi-build.js';
  mountBench(document.getElementById('bench'));
</script>
```

It comes with three examples: Website, Tracking and Ordering. To write your own, pass `builds`:

```js
mountBench(el, { builds: [
  { name: 'Button',
    html: '<a class="button">Book now</a>',
    css: [ ['.button', [ ['padding', '16px 28px'], ['background', '#2a7fba'], ['color', '#ffffff'] ]] ] }
] });
```

- Write colours as six-digit hex, so they become clickable.
- The examples run inside a shadow root, so they cannot affect the site's styles.
- `html` is inserted as written. Use only markup you wrote yourself, never text from visitors.

## About: branch and merge

The steps are normal HTML lists. Keep the class names and the order.

```html
<div class="yb-merge" id="merge">
  <ol class="yb-left">
    <li><h3>Sketch</h3><p>Rough screens, before anyone writes code.</p></li>
  </ol>
  <ol class="yb-right">
    <li><h3>Plan</h3><p>Data, accounts and payments, mapped out early.</p></li>
  </ol>
  <div class="yb-mark"></div>
  <ol class="yb-main">
    <li><h3>Launch</h3><p>Design and code go live as one product.</p></li>
  </ol>
</div>

<script type="module">
  import { mountMerge } from './yongi-build.js';
  mountMerge(document.getElementById('merge'));
</script>
```

- Left is design, right is code, main is what happens after they meet. Three steps on each side and two or more after the merge looks best.
- Replace the steps with how Yongi really works.
- For a dark theme, put `dark` on the `<html>` element or `yb-dark` on any element around it.

## Contact: the tower crane

Put an empty element beside the existing form. Do not change the form.

```html
<div class="yb-crane" id="crane"></div>

<script type="module">
  import { mountCrane } from './yongi-build.js';
  mountCrane(document.getElementById('crane'), { form: document.getElementById('form') });
</script>
```

- Progress counts the fields marked `required`, plus any text area. Mark the important fields `required`, and give every field a `name`.
- It only looks at how complete the form is. It does not store or send what people type.
- After the form has really been sent, and not before, let the Y fly off:

```js
document.getElementById('crane').dispatchEvent(new Event('yb:sent'));
```

- If the form only opens the visitor's email app, leave that line out, because the site cannot know the message was sent.

## 404: the wrecking ball

```html
<h1>This page has been knocked down</h1>
<a href="/">Go to the homepage</a>
<button id="swing" type="button">Swing the ball</button>
<div class="yb-wreck" id="wreck" aria-hidden="true"></div>

<script type="module">
  import { mountWreck } from '/yongi-build.js';
  mountWreck(document.getElementById('wreck'), { button: document.getElementById('swing') });
</script>
```

- Use addresses that start with `/` on this page, because a 404 can appear at any address.
- `word` changes the text, for example `{ word: 'Oops' }`. Letters, numbers and spaces only.

## React and Next.js

One small component covers all five. In Next.js, import the CSS in the root layout. The 404 page is `not-found`.

```jsx
'use client';
import { useEffect, useRef } from 'react';
import { mountXray, mountBench, mountMerge, mountCrane, mountWreck } from './yongi-build';

export function Bench() {
  const el = useRef(null);
  useEffect(() => mountBench(el.current), []);
  return <div ref={el} />;
}

export function Merge({ children }) {            // children: the lists and .yb-mark shown above
  const el = useRef(null);
  useEffect(() => mountMerge(el.current), []);
  return <div className="yb-merge" ref={el}>{children}</div>;
}

export function Crane({ formId, sent }) {        // set sent to true after the form has gone
  const el = useRef(null);
  useEffect(() => mountCrane(el.current, { form: document.getElementById(formId) }), [formId]);
  useEffect(() => { if (sent) el.current.dispatchEvent(new Event('yb:sent')); }, [sent]);
  return <div className="yb-crane" ref={el} />;
}

export function XrayButton() {
  const el = useRef(null);
  useEffect(() => mountXray(document.body, { button: el.current }), []);
  return <button ref={el} type="button">X-ray this page</button>;
}

export function Wreck() {
  const el = useRef(null), button = useRef(null);
  useEffect(() => mountWreck(el.current, { button: button.current }), []);
  return <><button ref={button} type="button">Swing the ball</button><div className="yb-wreck" ref={el} aria-hidden="true" /></>;
}
```

In Vue or Svelte, call the same functions in `onMounted` or `onMount`, and call the function they return when the page closes.

## Optional: the wipe between pages

For sites made of separate HTML files, load `yongi-transition.css` on every page. The next page then slides in behind an edge cut at the angle of the Y. Browsers that do not support it change page as usual. It has no effect in apps that change page without reloading.

## Check it works

- [ ] The truck is on the homepage and nowhere else.
- [ ] Each animation is on one page only.
- [ ] Work: the blueprint opening plays once. The lens turns on, follows the pointer, and turns off with Escape.
- [ ] Services: all three tabs type and finish. Dragging a number changes the interface. Arrow keys work too.
- [ ] About: the squares sit on the lines, and the lines meet the top of the Y and leave from its stem.
- [ ] Contact: the crane builds as the form fills in, takes tiles down if text is deleted, and the form still sends.
- [ ] 404: the ball can be thrown, and the homepage link works.
- [ ] No page scrolls sideways at 375px wide.
- [ ] With reduced motion turned on in the device settings, every page is readable and still.
- [ ] Your own content still works, and the browser console shows no errors.
