import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { sitePages } from './src/data/sitePages.js'

// GitHub Pages serves a real HTML file for each page URL.
const staticPages = {
  name: 'mark-twelve-static-pages',
  apply: 'build',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const html = String(bundle['index.html'].source)
      for (const { slug, title } of sitePages) {
        this.emitFile({
          type: 'asset',
          fileName: `${slug}/index.html`,
          source: html.replace('<title>MARK TWELVE</title>', `<title>${title} | MARK TWELVE</title>`),
        })
      }
    },
  },
}

export default defineConfig({
  base: process.env.GITHUB_ACTIONS
    ? `/${process.env.GITHUB_REPOSITORY?.split('/')[1]}/`
    : '/',
  plugins: [react(), staticPages],
  server: {
    host: '0.0.0.0',
  },
})
