# Sasha Zolotarenko — portfolio

Live: https://tzoutiar.github.io/sasha-zolotarenko/

Built with [Astro](https://astro.build). Every change to `main` is published by GitHub Actions to GitHub Pages in a minute or two.

## Where things live

| What | Where |
|---|---|
| Cases (text, facts, photos, figures) | `src/content/cases/<slug>.yaml` — one file per case |
| Intro, contacts, FAQ, CV links | `src/content/site/site.yaml` |
| Images | `src/assets/covers/`, `src/assets/cases/<slug>/` (WebP, 2× of the layout size) |
| CV files | `public/cv/` |
| Colours, type, tracing paper | `src/styles/global.css` |
| Page templates | `src/pages/`, `src/components/` |

A case shows on Home as soon as its file exists; its page is built when `ready: true`. `hidden: true` keeps it off the site.

## Links for recruiters

- `…/?for=brand` — brand projects first, Brand CV in the header
- `…/?for=product` — product projects first, Product CV in the header
- `…/?pick=kolo,harbour` — these projects first

## Fonts

Periodica (Mint Type) is licensed for desktop only, so it is **not** in this repository. Until the Rentafont web hosting is bought, the site uses Source Serif 4 as a stand-in. Local previews with the real files: put them in `public/_local/` and run `npm run local`.

Design source: Figma "Portfolio", page "Layout v6".
