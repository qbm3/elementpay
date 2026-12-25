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
- `js/main.js` holds the animations. People who ask their device for reduced motion get a still version.

Headings use Neue Montreal by Pangram Pangram, cut down to Latin letters. It is here under the free personal-use terms, for a portfolio piece. Commercial or client work needs a web licence from [Pangram Pangram](https://pangrampangram.com/products/neue-montreal).

## Publish

GitHub Pages serves the `main` branch from the root folder: Settings → Pages → Deploy from a branch → `main` / `(root)`.

## Credits

[GSAP](https://gsap.com) and [Lenis](https://lenis.darkroom.engineering) for motion. IBM Plex Mono, under the SIL Open Font License. Photos for the Payroll, E-commerce and Digital Economies tabs are from [Unsplash](https://unsplash.com/license). The metal objects on the service cards were modelled in [Blender](https://www.blender.org) for this page.
