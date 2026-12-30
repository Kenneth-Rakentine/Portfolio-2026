# Kenneth Rakentine: portfolio

**[Open the site](https://kenneth-rakentine.github.io/Portfolio-2026/)**

React and Vite, with a small WebGL2 renderer of its own and no 3D library. Every project has a figure drawn from an idea in the thing itself. As the page scrolls, one body of particles comes apart and settles into the next figure.

| Where | What |
|---|---|
| `src/content.js` | Every project: text, links, colours. Edit this to change or add one. |
| `src/engine/figures.js` | The figures, one function each |
| `src/engine/stage.js` | The renderer, the particles and the scroll |
| `scripts/prerender.mjs` | Writes the full text, structured data and sitemap into the built page for search engines |

Needs Node 18 or later.

```
npm install
npm start        # try it locally
git push         # save the source
npm run deploy   # put it live
```
