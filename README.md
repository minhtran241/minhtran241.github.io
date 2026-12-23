# minhtran-site

Personal site of Minh Tran: research, experience and honors on one page.
Live at [tranmq.vercel.app](https://tranmq.vercel.app).

Built with Next.js, React, Tailwind CSS and TypeScript. Every page is static.

## Edit the content

All text lives in [`src/content/site.tsx`](src/content/site.tsx), so a new paper
is one new entry there. News items are in
[`src/content/news.tsx`](src/content/news.tsx).

The CV is a separate file. Replace `public/minh-tran-cv.pdf` to update it.

## Environment

| Variable        | Effect                                                  |
| --------------- | ------------------------------------------------------- |
| `CONTACT_EMAIL` | Shows the email link on the site. Optional, build-time. |

## Commands

| Command             | What it does                               |
| ------------------- | ------------------------------------------ |
| `bun run dev`       | Start the dev server                       |
| `bun run build`     | Build for production                       |
| `bun run typecheck` | Check types                                |
| `bun run format`    | Lint and format with Biome                 |
| `bun run test`      | Test the production build in real browsers |
| `bun run unused`    | Find unused files, exports and packages    |

Every push runs all of these on GitHub Actions.
