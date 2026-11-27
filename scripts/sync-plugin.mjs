#!/usr/bin/env node
/**
 * Syncs a committed plugin repository HEAD into orca-catalog.json using `orca plugin release-entry`.
 *
 * Usage:
 *   node scripts/sync-plugin.mjs <path-to-plugin-repo> [--ref v0.4.1] [--publisher peterhiroshi-hub]
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const catalogRoot = path.resolve(__dirname, '..')
const catalogPath = path.join(catalogRoot, 'orca-catalog.json')
const orcaBin = process.env.ORCA_CLI_COMMAND || 'orca'

const args = process.argv.slice(2)
const pluginDir = args.find((a) => !a.startsWith('--'))
if (!pluginDir) {
  console.error('Usage: node scripts/sync-plugin.mjs <path-to-plugin-repo> [--ref vX.Y.Z] [--publisher <owner>]')
  process.exit(2)
}

function getFlag(name) {
  const idx = args.indexOf(name)
  return idx >= 0 ? args[idx + 1] : null
}

const resolvedPluginDir = path.resolve(pluginDir)
const manifest = JSON.parse(await fs.readFile(path.join(resolvedPluginDir, 'orca-plugin.json'), 'utf8'))
const releaseRaw = execFileSync(orcaBin, ['plugin', 'release-entry', resolvedPluginDir, '--json'], { encoding: 'utf8' })
const releaseParsed = JSON.parse(releaseRaw)
if (!releaseParsed?.ok || !releaseParsed?.result?.entry) {
  console.error('Failed to compute release-entry:', releaseRaw)
  process.exit(1)
}

const entry = releaseParsed.result.entry
const repoUrl = String(manifest.repository || '').replace(/\.git$/i, '').replace(/\/+$/, '')
const matchOwner = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/i)
const publisher = (getFlag('--publisher') || matchOwner?.[1] || 'peterhiroshi-hub').toLowerCase()
const pluginId = `${publisher}.${manifest.id}`
const ref = getFlag('--ref') || `v${entry.version}`
const gitUrl = repoUrl ? `${repoUrl}.git` : `https://github.com/${publisher}/${manifest.id}.git`

const assetDirRel = path.posix.join('assets', pluginId)
const assetDirAbs = path.join(catalogRoot, assetDirRel)
await fs.mkdir(assetDirAbs, { recursive: true })

async function copyImageObj(img) {
  if (!img || !img.path) return img
  const srcAbs = path.join(resolvedPluginDir, img.path)
  const fileName = path.basename(img.path)
  const dstRel = path.posix.join(assetDirRel, fileName)
  const dstAbs = path.join(catalogRoot, dstRel)
  await fs.copyFile(srcAbs, dstAbs)
  return { ...img, path: dstRel }
}

if (entry.images) {
  if (entry.images.icon) entry.images.icon = await copyImageObj(entry.images.icon)
  if (entry.images.cover) entry.images.cover = await copyImageObj(entry.images.cover)
  if (Array.isArray(entry.images.screenshots)) {
    const nextShots = []
    for (const s of entry.images.screenshots) nextShots.push(await copyImageObj(s))
    entry.images.screenshots = nextShots
  }
}

entry.license = manifest.license || 'MIT'
if (repoUrl) entry.repository = repoUrl
entry.updatedAt = new Date().toISOString()

const catalog = JSON.parse(await fs.readFile(catalogPath, 'utf8'))
let pluginRecord = (catalog.plugins || []).find((p) => p.id === pluginId)
if (!pluginRecord) {
  pluginRecord = {
    id: pluginId,
    source: { kind: 'git', url: gitUrl, ref },
    description: manifest.description || entry.name,
    categories: ['panels', 'commands', 'integrations'],
    releases: []
  }
  catalog.plugins.push(pluginRecord)
}

pluginRecord.source = { kind: 'git', url: gitUrl, ref }
if (manifest.description) pluginRecord.description = manifest.description
const filteredReleases = (pluginRecord.releases || []).filter((r) => r.version !== entry.version)
pluginRecord.releases = [entry, ...filteredReleases].slice(0, 32)

await fs.writeFile(catalogPath, `${JSON.stringify(catalog, null, 2)}\n`, 'utf8')
execFileSync(orcaBin, ['plugin', 'validate', catalogPath], { stdio: 'inherit' })
console.log(`Synced ${pluginId}@${entry.version} (${entry.commit.slice(0, 7)}) into orca-catalog.json`)
