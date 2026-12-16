import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sitePages } from './src/data/sitePages.js'
import { projectPath, workProjects } from './src/data/workProjects.js'

const staticRoutes = [
  ...sitePages,
  ...workProjects.map(({ slug, client }) => ({ slug: projectPath(slug), title: client })),
]

// GitHub Pages serves a real HTML file for each page URL.
const staticPages = {
  name: 'mark-twelve-static-pages',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const html = String(bundle['index.html'].source)
      for (const { slug, title } of staticRoutes) {
        this.emitFile({
          type: 'asset',
          fileName: `${slug}/index.html`,
          source: html.replace('<title>MARK TWELVE</title>', `<title>${title.replaceAll('&', '&amp;').replaceAll('<', '&lt;')} | MARK TWELVE</title>`),
        })
      }
    },
  },
}

const pagesBasePath = process.env.PAGES_BASE_PATH?.replace(/\/+$/, '') ?? ''

export default defineConfig({
  base: `${pagesBasePath}/`,
  plugins: [react(), staticPages],
  server: {
    host: '0.0.0.0',
  },
})
