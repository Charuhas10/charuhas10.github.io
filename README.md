# charuhas10.github.io

My portfolio, built as a small retro desktop: a BIOS-style boot screen, a three.js wireframe
background, and draggable windows for my work, experience, skills and more. There's also a
terminal window; type `help` in it.

Live at https://charuhas10.github.io/

## Run it locally

Needs Node 20.19 or newer.

```bash
npm install
npm run dev
```

| Script | What it does |
|---|---|
| `npm run dev` | Dev server at http://localhost:5173 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | ESLint (zero warnings allowed) |
| `npm test` | Unit tests (Vitest) |

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`.

## Where things live

| Path | Contents |
|---|---|
| `src/config/content.js` | All the text: about, projects, experience, press, skills |
| `src/config/site.js` | Name, email, social links, layout constants |
| `src/config/panelRegistry.js` | The list of windows (icons, titles, sizes) |
| `src/styles/tokens.css` | Colours, fonts and other design tokens |
| `src/shell/` | Desktop, windows, taskbar, start menu, boot screen |
| `src/shell/backdrop/` | The three.js background |
| `src/terminal/commands.js` | Terminal commands (add new ones here) |

Open windows are kept in the URL, so `/?work&contact` opens those two windows.
