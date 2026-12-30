// Writes the finished text into the page so search engines and slow connections get all of it at once.
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { html, jsonld } from '../.ssr/entry-server.js'

const base = '/Portfolio-2026/', file = 'build/index.html'
const font = readdirSync('build/assets').find((f) => /^archivo-latin-wdth-normal.*\.woff2$/.test(f))
if (!font) throw new Error('font file not found in build/assets')
let page = readFileSync(file, 'utf8')
for (const mark of ['<!--APP-->', '/*JSONLD*/']) if (!page.includes(mark)) throw new Error('missing ' + mark)
page = page.replace('<!--APP-->', () => html()).replace('/*JSONLD*/', () => jsonld())
  .replace('</title>', () => `</title>\n    <link rel="preload" href="${base}assets/${font}" as="font" type="font/woff2" crossorigin />`)
writeFileSync(file, page)
writeFileSync('build/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://kenneth-rakentine.github.io${base}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>
</urlset>
`)
rmSync('.ssr', { recursive: true, force: true })
console.log('prerendered', (page.length / 1024).toFixed(0) + ' KB of HTML')
