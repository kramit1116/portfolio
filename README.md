# kramit1116.me

My portfolio: [kramit1116.me](https://kramit1116.me). The home page lists what I've built, and
[/terminal](https://kramit1116.me/terminal) is the same thing as a Linux desktop you can type into.

Made with [Astro](https://astro.build): static pages, a little plain TypeScript, no trackers.

## Structure

```
src/data/work.json         every project: one-line hook, short description, tools, links
src/data/projects/*.json   the longer pages: how it works, measurements with source paths, limits
src/data/site.ts           profiles, tools, education
src/data/icons.ts          tool icons (Simple Icons, plus a few drawn here), served as one /icons.svg
src/pages/                 home, /terminal, /work/<slug>, /results, 404
src/scripts/letter.ts      the letter visitors can write, opened from the envelope or at /#letter
api/message.ts             emails that letter to me through Resend (a Vercel Function)
src/scripts/terminal.ts    the terminal: commands, history, tab completion
scripts/og.py              renders the link-preview images in public/og/ (needs rsvg-convert)
```

## Run it

```
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in dist/
```

Letters need `RESEND_API_KEY` in the Vercel project. Without it, or if sending fails, the form offers the visitor the same
letter in their own mail app. `npm run dev` doesn't run `api/`; use `vercel dev` for that.

To add a project, add an entry to `src/data/work.json`. It then shows up on the home page and in the terminal.
To give it a page of its own, also add `src/data/projects/<id>.json`, list it in `src/data/projects.ts`, and run
`python3 scripts/og.py`.
