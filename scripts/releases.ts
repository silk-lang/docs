// Read the same release manifest as the installer. The site lists recent
// builds and the pinned build, and publishes all of them in /releases/index.json.
import { resolve } from 'node:path'
import { type Plugin } from 'vite'

import { RELEASES_URL, type Release } from '../src/releases/release.ts'

const VIRTUAL_ID = 'virtual:silk-releases'
const RESOLVED_ID = `\0${VIRTUAL_ID}`
const FIXTURE_PATH = resolve(import.meta.dirname, '../src/releases/fixture.ts')

type Manifest = Readonly<{
  latest: string
  pinned: string
  releases: Readonly<Record<string, Readonly<Record<string, string>>>>
}>

const targets = [
  { target: 'linux-x86_64', os: 'Linux', arch: 'x86_64' },
  { target: 'macos-arm64', os: 'macOS', arch: 'arm64' },
]

export const toReleases = (manifest: Manifest): ReadonlyArray<Release> => {
  const ids = Object.keys(manifest.releases)
  if (!ids.includes(manifest.latest) || !ids.includes(manifest.pinned)) {
    throw new Error('Unknown latest or pinned Silk build')
  }
  return [
    manifest.latest,
    ...ids
      .filter(id => id !== manifest.latest)
      .sort((a, b) => Number.parseInt(b, 10) - Number.parseInt(a, 10)),
  ].map(version => {
    if (!/^\d+-[0-9a-f]+$/.test(version))
      throw new Error('Invalid Silk release ID')
    const hashes = manifest.releases[version]
    const downloads = targets.flatMap(({ target, os, arch }) => {
      const sha256 = hashes?.[target]
      if (!sha256) return []
      if (!/^[0-9a-f]{64}$/.test(sha256))
        throw new Error(`Invalid checksum for ${version} ${target}`)
      const fileName = `silk-${target}.tar.gz`
      const url = new URL(`${version}/${fileName}`, RELEASES_URL).href
      return [{ target, os, arch, sha256, fileName, url }]
    })
    return {
      version,
      isPinned: version === manifest.pinned,
      sourceUrl: `https://github.com/silk-lang/silk/commit/${version.split('-')[1]}`,
      downloads,
    }
  })
}

const fetchReleases = async (): Promise<ReadonlyArray<Release>> => {
  const response = await fetch(RELEASES_URL)
  if (!response.ok) {
    throw new Error(
      `Silk manifest returned HTTP ${response.status}. Use SILK_RELEASES=fixture to build offline.`,
    )
  }
  return toReleases(await response.json())
}

export const releases = (): Plugin => {
  const useFixture = process.env['SILK_RELEASES'] === 'fixture'
  let pending: Promise<ReadonlyArray<Release>> | undefined
  const load = () => (pending ??= fetchReleases())

  return {
    name: 'silk-releases',
    resolveId: id =>
      id === VIRTUAL_ID ? (useFixture ? FIXTURE_PATH : RESOLVED_ID) : null,
    load: async id =>
      id === RESOLVED_ID
        ? `export default ${JSON.stringify(await load())}`
        : null,
    generateBundle: async function () {
      if (this.environment.name !== 'client') {
        return
      }
      const data = useFixture
        ? (await import(FIXTURE_PATH)).default
        : await load()
      this.emitFile({
        type: 'asset',
        fileName: 'releases/index.json',
        source: `${JSON.stringify({ releases: data }, null, 2)}\n`,
      })
    },
  }
}
