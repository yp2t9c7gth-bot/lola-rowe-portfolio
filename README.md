# Lola Rowe — Marketing & PR Portfolio

A one-page, editorial-magazine portfolio built with plain HTML, CSS and JavaScript. It's ready for GitHub Pages, with no build step.

**Palette:** Whispy Blue `#C5D4E4` · Blood Red `#600F0B` · Buttercream `#F1E3CE`
**Type:** Bodoni Moda (editorial serif) · Anton (poster) · Inter Tight (body) · Mrs Saint Delafield (script) · Caveat (handwritten notes)
**Motion:** GSAP 3.12 + ScrollTrigger + Draggable, Lenis smooth scroll (all loaded from CDN)

## Structure

```
index.html        the whole page (6 sections)
css/style.css     all styling, responsive rules and reduced-motion support
js/main.js        animation and interaction
assets/img/       placeholder images (swap for real photos)
assets/docs/      put your CV here as Lola-Rowe-CV.pdf
```

## Publishing on GitHub Pages

Settings → Pages → Deploy from a branch → choose the branch and `/ (root)`.

## Swapping in real content

| What | Where |
|---|---|
| Photos | Replace files in `assets/img/` (JPG/WebP works; update the `src` in `index.html` if the extension changes). The hero portrait is 4:5. |
| Email & LinkedIn | `index.html`, Contact section (search `your.name@email.com` and `linkedin.com`) |
| CV | Add `assets/docs/Lola-Rowe-CV.pdf` |
| Projects | `index.html`, `.project` blocks: title, category, one-liner, image. Change `href="#"` to a project page later and remove `data-soon`. |
| Experience | `index.html`, `.tl-item` blocks (bracketed placeholders) |
| About copy | `index.html`, `.about-copy` (the draft is marked) |

## Accessibility

- Honours `prefers-reduced-motion`: no intro curtain, smooth scrolling, pinning or scroll effects. The work gallery becomes a native horizontal scroll and section colours stay static.
- If the CDN scripts fail to load, the page still shows in full.
- Keyboard focus styles, a skip link, and hover effects mirrored on focus.
