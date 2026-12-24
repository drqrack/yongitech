# Add the Yongi truck to the existing website

## Prompt for your code editor's AI

Copy the `yongi-truck` folder into your project first. Then paste this:

> Read `yongi-truck/ADD-THE-TRUCK.md` and add the animated truck to this website by following it.
>
> Rules:
> - This project already has my own changes. Keep all existing content, sections, styles and behaviour. Only add what the truck needs.
> - Look at how the project is built first (plain HTML, React, Next.js, Vue or other) and use the matching steps.
> - Move `yongi-truck.js`, `yongi-truck.d.ts` (TypeScript only) and `yongi-truck.css` to where this project keeps such files. Do not rewrite the animation code.
> - If the homepage already draws the Y logo on a canvas (look for `id="y"` or a comment starting `/* The Y:`), remove that old canvas and only its script, so there are not two. Keep the scripts for projects and the contact form.
> - Put the truck in the homepage hero, and a `.yt-yard` strip at the bottom of each section listed in the guide, if that section exists.
> - When done, check everything under "Check it works", then list the files you changed.

## What is in the folder

| File | Use |
|---|---|
| `yongi-truck.js` | The whole animation. No packages to install |
| `yongi-truck.css` | The layout it needs. Every class starts with `yt-` |
| `yongi-truck.d.ts` | Types, for TypeScript projects only |
| `demo.html` | A small working example to compare with |
| `assets/` | Your four logo files. The truck does not need them: it draws the truck and the Y itself |
| `full-site/` | The complete site from Claude, for reference |

To see the demo, open the folder with a local server (Live Server in VS Code, or `npx serve`). Browsers block script modules on files opened by double-click.

## 1. The hero

The hero needs three things inside it: the text (`yt-say`), the place where the Y stands (`yt-slot`) and the place where words are built (`yt-lot`).

```html
<div class="yt-hero" id="hero">
  <!-- your existing header can stay here -->
  <div class="yt-in">
    <div class="yt-say">
      <!-- your existing headline, text and buttons -->
      <button class="yt-pause" id="truck" type="button">Pause the truck</button>
    </div>
    <div class="yt-slot" aria-hidden="true"></div>
    <div class="yt-lot" aria-hidden="true"></div>
  </div>
</div>
```

If the hero already has its own grid, keep it and leave out `yt-in`. Then make sure of these points:

- The hero has `position: relative`. The script adds its canvas to it.
- The hero has a solid background, or sits on one. The truck picks light or dark colours from it.
- `yt-slot` is the right-hand column and is as tall as the hero content. On phones it goes under the text.
- `yt-lot` is at the bottom left of the hero, `position: absolute; bottom: 0`, about 55% wide.
- The text keeps `padding-bottom: calc(var(--yt-yard) + 28px)` on desktop, so words are not built over it.
- Nothing between the hero and `yt-lot` has `position: relative` unless it reaches the bottom of the hero.

## 2. The other sections

Put an empty strip at the very end of the section, and remove the section's own bottom padding so the truck drives on its lower edge:

```html
<section>
  <!-- your existing content -->
  <div class="yt-yard" aria-hidden="true"></div>
</section>
```

| Section | Word | Colours |
|---|---|---|
| Clinette (orange `#f97a16`) | Shipped | cab `#0d1c45`, bed `#ffffff`, wheel `#0d1c45`, from `#0d1c45`, to `#0d1c45` |
| The Star Experience (black `#0c0b09`) | Served | cab `#fbd914`, bed `#f6f1e7`, wheel `#f6f1e7`, from `#f6f1e7`, to `#fbd914` |
| What we can build for you | Your idea | leave out: automatic |
| Contact (blue `#1b5682`) | Say hello | cab `#8fd0ff`, bed `#ffffff`, wheel `#0e2a45`, from `#ffffff`, to `#8fd0ff` |

`from` and `to` are the colours at the start and end of the word. All colours must be six-digit hex.

## 3. Start it

### Plain HTML

```html
<link rel="stylesheet" href="yongi-truck.css">

<script type="module">
  import { mountHero, mountYard, setPaused, isPaused } from './yongi-truck.js';

  mountHero(document.getElementById('hero'), {
    words: ['Websites', 'Portals', 'Tracking', 'Ordering', 'Apps']
  });

  mountYard(document.querySelector('#clinette .yt-yard'), {
    word: 'Shipped',
    colors: { cab: '#0d1c45', bed: '#ffffff', wheel: '#0d1c45', from: '#0d1c45', to: '#0d1c45' }
  });

  const button = document.getElementById('truck');
  button.addEventListener('click', () => {
    setPaused(!isPaused());
    button.textContent = isPaused() ? 'Start the truck' : 'Pause the truck';
  });
</script>
```

If the sections are drawn by script, as with `projects.js`, call `mountYard` after they are on the page.

### React and Next.js

Import `yongi-truck.css` once (in Next.js, in the root layout). Remove `'use client'` if this is not Next.js.

```jsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { mountHero, mountYard, setPaused } from './yongi-truck';

const WORDS = ['Websites', 'Portals', 'Tracking', 'Ordering', 'Apps'];

export function TruckHero({ header, children }) {
  const hero = useRef(null);
  const [off, setOff] = useState(false);
  useEffect(() => mountHero(hero.current, { words: WORDS }), []);
  useEffect(() => { setPaused(off); return () => setPaused(false); }, [off]);
  return (
    <div className="yt-hero" ref={hero}>
      {header}
      <div className="yt-in">
        <div className="yt-say">
          {children}
          <button className="yt-pause" type="button" onClick={() => setOff(!off)}>
            {off ? 'Start the truck' : 'Pause the truck'}
          </button>
        </div>
        <div className="yt-slot" aria-hidden="true" />
        <div className="yt-lot" aria-hidden="true" />
      </div>
    </div>
  );
}

export function TruckYard({ word, colors }) {
  const el = useRef(null);
  useEffect(() => mountYard(el.current, { word, colors }), [word]);
  return <div className="yt-yard" ref={el} aria-hidden="true" />;
}
```

In Vue or Svelte, call the same functions in `onMounted` or `onMount`, and call the function they return when the component is removed.

## 4. Changing things

- **Words:** letters A to Z, numbers and spaces. Up to ten characters stays readable on phones.
- **Phone layout:** starts at 760px. If your layout changes at another width, pass `breakpoint` to `mountHero` and change the `@media` line in the CSS.
- **Page edge:** set `--yt-pad` to your site's side padding, so words line up with your text.
- **Lettering on the truck:** uses Montserrat if the site loads it.

## Check it works

- [ ] There is one Y in the hero, not two.
- [ ] The truck takes tiles from the Y, drives left, turns and builds a word. The tiles then fly back.
- [ ] Words do not cover the headline or buttons, on desktop or at 375px wide.
- [ ] The page does not scroll sideways at 375px wide.
- [ ] Each section strip builds its word once when scrolled into view.
- [ ] The pause button stops and restarts the truck.
- [ ] With reduced motion turned on in the device settings, the words appear finished and nothing moves.
- [ ] Your own added content still works, and the browser console shows no errors.
