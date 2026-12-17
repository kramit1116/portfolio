# kramit1116.me

My portfolio: [kramit1116.me](https://kramit1116.me). Nine public systems, each with a datasheet page, and every
measured number linked to the results file in its repository that produced it.

Built from scratch with [Astro](https://astro.build): static pages, no framework runtime, no trackers. The only
scripts are the area filters and the copy-email button.

## Structure

```
src/data/projects/*.json   one file per project: summary, results with source paths, limits, stack, diagram
src/data/projects.ts       order and the one headline figure per project
src/data/site.ts           profile, links, education; typing speed read from Monkeytype at build time
src/pages/                 home, /work/<slug> datasheets, /results index, 404
src/components/            hero, work list, about, contact, filters, the four-layer mark
scripts/og.py              renders the link-preview images in public/og/ (needs rsvg-convert)
```

## Run it

```
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in dist/
```

To add a project: add its JSON file, add it to the `order` list in `src/data/projects.ts`, then run
`python3 scripts/og.py` for its preview image.
