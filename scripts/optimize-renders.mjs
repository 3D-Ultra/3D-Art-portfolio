/**
 * Convert your Blender renders into optimised WebP + AVIF + tiny blur placeholders.
 *
 * Usage:
 *   npm run optimize:art                       # optimises every image in public/projects/
 *   node scripts/optimize-renders.mjs public/images/my-render.png
 *   node scripts/optimize-renders.mjs public/projects/my-project
 *
 * Existing .webp/.avif/.blur.webp files are left untouched; source PNG/JPG files
 * are kept so you always retain the originals.
 */
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, extname, resolve } from 'node:path'
import sharp from 'sharp'

const root = resolve(import.meta.dirname, '..')
const targets = process.argv.slice(2)
const input = targets.length ? targets.map((p) => resolve(root, p)) : [resolve(root, 'public/projects')]

const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.tif', '.tiff', '.bmp'])

async function filesFrom(path) {
  const info = await stat(path)
  if (info.isFile()) return [path]
  const entries = await readdir(path, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((entry) => filesFrom(resolve(path, entry.name))),
  )
  return nested.flat()
}

const allFiles = (await Promise.all(input.map(filesFrom))).flat()
let count = 0
for (const file of allFiles) {
  // When a directory was passed, process all supported raster images inside it.
  const ext = extname(file).toLowerCase()
  if (!IMAGE_EXT.has(ext)) continue
  const dest = file.replace(/\.[^.]+$/, '')
  await mkdir(dirname(dest), { recursive: true })
  const buffer = await readFile(file)
  const [webp, avif, blur] = await Promise.all([
    sharp(buffer).resize({ width: 2200, withoutEnlargement: true }).webp({ quality: 84, effort: 5 }).toBuffer(),
    sharp(buffer).resize({ width: 2200, withoutEnlargement: true }).avif({ quality: 56, effort: 4 }).toBuffer(),
    sharp(buffer).resize({ width: 28 }).webp({ quality: 40 }).toBuffer(),
  ])
  await Promise.all([
    writeFile(`${dest}.webp`, webp),
    writeFile(`${dest}.avif`, avif),
    writeFile(`${dest}.blur.webp`, blur),
  ])
  count += 1
  console.log(
    `✓ ${dest}.{webp,avif} (${Math.round(webp.length / 1024)} KB webp / ${Math.round(avif.length / 1024)} KB avif)`,
  )
}
console.log(count ? `\nOptimised ${count} render(s).` : '\nNo PNG/JPG renders found to optimise. Your WebP/AVIF files are ready to use.')
