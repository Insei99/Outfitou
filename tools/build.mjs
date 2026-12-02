#!/usr/bin/env node
/**
 * Build script for Party Wardrobe Manager (Lumiverse Spindle).
 *
 * There is no bundler or TypeScript step. `dist/` files are plain ES modules that
 * Lumiverse loads directly:
 *
 *   src/frontend.template.js  --UI code with __STYLES__ / __CATALOG__ placeholders
 *   src/catalog.json          --224 default outfits (EN + TH)
 *   src/styles.css            --all CSS
 *   src/backend.js            --backend worker source
 *
 * Run: node tools/build.mjs
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => readFileSync(join(root, p), 'utf8')

const template = read('src/frontend.template.js')
const catalog = JSON.parse(read('src/catalog.json'))
const styles = read('src/styles.css')
const backend = read('src/backend.js')

if (!template.includes('__STYLES__') || !template.includes('__CATALOG__')) {
  throw new Error('frontend.template.js is missing __STYLES__ or __CATALOG__ placeholders')
}

const frontend = template
  .replace('__STYLES__', JSON.stringify(styles))
  .replace('__CATALOG__', JSON.stringify(catalog))

mkdirSync(join(root, 'dist'), { recursive: true })
writeFileSync(join(root, 'dist/frontend.js'), frontend, 'utf8')
writeFileSync(join(root, 'dist/backend.js'), backend.replace('__CATALOG__', JSON.stringify(catalog)), 'utf8')

console.log(`dist/frontend.js  ${frontend.length.toLocaleString()} bytes`)
console.log(`dist/backend.js   ${backend.length.toLocaleString()} bytes`)
console.log(`catalog items     ${catalog.length}`)
