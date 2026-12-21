# luchinchang.github.io

Lu-Chin Chang's personal site, built with [Astro](https://astro.build).

## Everyday edits

| To change | Edit |
| --- | --- |
| Bio, links | `src/pages/index.astro` |
| Publications | `src/data/publications.ts` |
| News | add a Markdown file in `src/content/news/` |
| Blog | add a Markdown file in `src/content/blog/` (copy `_template.md`) |
| Music videos | `src/data/music.ts` |
| Learning progress (Abbott) | `src/data/study.ts` |
| CV | replace `public/cv.pdf` |
| Photos | `public/portrait.jpg`, `public/band.jpg` |
| Hourglass drawing | `public/hourglass.js` |
| Colours, type, layout | `src/styles/global.css` |

### Writing a blog post

1. Copy `src/content/blog/_template.md` to a new name, for example `hello-world.md`.
   The file name becomes the address: `/blog/hello-world/`.
2. Fill in `title`, `date` and `summary` at the top, then write in Markdown.
   Code blocks and maths (`$...$`, `$$...$$`) work.
3. Remove `draft: true` when it is ready. Drafts show while previewing, never on the live site.

The post then appears in the Blog section of the home page and in search.

## Preview on your computer

```sh
npm install     # first time only
npm run dev     # opens http://localhost:4321
```

## Publishing

Pushing to `master` runs `.github/workflows/deploy.yml`, which builds the site and
publishes it to GitHub Pages. For that to work, the repository's
Settings > Pages > Source must be set to "GitHub Actions".

`mockup/` holds the design mockups and is not part of the published site.
