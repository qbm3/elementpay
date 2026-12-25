# ElementPay

Landing page for ElementPay, stablecoin payment rails for Africa. Built from the Figma design as a static site, with no build step.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Edit it

- `js/content.js` holds the copy that changes most: service panels, use cases, countries, client quotes and team.
- `index.html` holds the rest of the copy and the links.
- `css/style.css` starts with the colours and fonts.
- `js/main.js` holds the animations. `js/globe.js` is the 3D globe. People who ask their device for reduced motion get a still version.

Headings are designed in Neue Montreal, a commercial font. Inter Tight stands in for it. To switch, add a licensed `.woff2` to `assets/fonts` and change the first `@font-face` in `css/style.css`.

## Publish

GitHub Pages serves the `main` branch from the root folder: Settings → Pages → Deploy from a branch → `main` / `(root)`.

## Credits

[GSAP](https://gsap.com) and [Lenis](https://lenis.darkroom.engineering) for motion, [three.js](https://threejs.org) for the globe. Inter Tight and IBM Plex Mono, both under the SIL Open Font License. Coastlines from [Natural Earth](https://www.naturalearthdata.com). The Payroll, E-commerce and Digital Economies photos are stand-ins from [Unsplash](https://unsplash.com/license).
