# minhtran241.github.io

Personal site of Minh Tran: research, experience and honors on one page.
Live at [minhtran241.github.io](https://minhtran241.github.io).

Built with Next.js, React, Tailwind CSS and TypeScript. Every page is static.

## Edit the content

All text lives in [`src/content/site.tsx`](src/content/site.tsx), so a new paper
is one new entry there. News items are in
[`src/content/news.tsx`](src/content/news.tsx).

Papers and projects can have a small picture. Put it in
[`src/content/images`](src/content/images), about 480×300 pixels, and set
`image` on the entry. Without one, the text uses the full row.

Links named Paper, PDF, Code, Model or a known profile get an icon by their
label, from [`icon.tsx`](src/components/icon.tsx). Any other label shows as text.

The CV is a separate file. Replace `public/minh-tran-cv.pdf` to update it.

## Environment

| Variable        | Effect                                                  |
| --------------- | ------------------------------------------------------- |
| `CONTACT_EMAIL` | Shows the email link on the site. Optional, build-time. |

## Commands

| Command             | What it does                               |
| ------------------- | ------------------------------------------ |
| `bun run dev`       | Start the dev server                       |
| `bun run build`     | Build the site into `out`                  |
| `bun run start`     | Serve the finished build                   |
| `bun run typecheck` | Check types                                |
| `bun run format`    | Lint and format with Biome                 |
| `bun run test`      | Test the production build in real browsers |
| `bun run unused`    | Find unused files, exports and packages    |

Every push runs all of these on GitHub Actions. When they pass on `main`, the
same workflow publishes the site to GitHub Pages.

The old address on Vercel only forwards visitors to the new one. The rules are in
[`vercel.json`](vercel.json). It still serves the Google verification file, which
Search Console needs to confirm the move.
