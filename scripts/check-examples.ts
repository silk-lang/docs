// Run complete Silk fences in isolation. Never execute shell fences.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { contentFiles } from './content-files.ts'

const pages = contentFiles()
const examples = [...pages].flatMap(([key, path]) => {
  const markdown = readFileSync(path, 'utf8')
  for (const [, target] of markdown.matchAll(/\]\(\/docs\/([\w/-]+)/g)) {
    if (!target || !pages.has(target)) {
      throw new Error(`${key}: missing page ${target}`)
    }
  }
  const blocks = [...markdown.matchAll(/^```silk([^\n]*)\n([\s\S]*?)^```$/gm)]
    .filter(match => match[1]?.trim() !== 'fragment')
    .map(match => ({
      location: `${key}:${markdown.slice(0, match.index).split('\n').length}`,
      mode: match[1]?.replace(/\btwoslash\b/, '').trim() ?? '',
      source: match[2] ?? '',
    }))
  const parts = blocks.filter(block => block.mode === 'test-part')
  if (parts.length === 0) return blocks
  return [
    ...blocks.filter(block => block.mode !== 'test-part'),
    {
      location: key,
      mode: 'test',
      source: parts.map(block => block.source).join('\n'),
    },
  ]
})

for (const { location, mode, source } of examples) {
  const cwd = mkdtempSync(join(tmpdir(), 'silk-example-'))
  const run = (command: string, args: Array<string>, expected = 0) => {
    const result = spawnSync(command, args, {
      cwd,
      encoding: 'utf8',
      timeout: 30000,
    })
    if (result.error || result.status !== expected) {
      throw new Error(
        `${location}: ${command} ${args.join(' ')} expected ${expected}, got ${result.status}\n${result.error ?? ''}${result.stdout}${result.stderr}`,
      )
    }
    return result.stderr
  }
  try {
    writeFileSync(join(cwd, 'main.silk'), source)
    if (/^error=V\d+$/.test(mode)) {
      const error = run('silk', ['-o', 'demo', 'main.silk'], 1)
      if (!error.includes(`error[${mode.slice(6)}]`)) {
        throw new Error(`${location}: expected ${mode}\n${error}`)
      }
      continue
    }
    if (mode === 'verify' || /^\s*(requires|ensures)\s+\{/m.test(source)) {
      run('silk', ['verify', 'main.silk'])
    }
    if (mode === 'test' || /^test "/m.test(source)) {
      run('silk', ['test', 'main.silk'])
    }
    if (mode === 'verify' || mode === 'test') continue
    if (mode && !/^exit=\d+$/.test(mode)) {
      throw new Error(`${location}: unrecognized example mode ${mode}`)
    }
    run('silk', ['-o', 'demo', 'main.silk'])
    run('./demo', [], Number(mode.match(/^exit=(\d+)$/)?.[1] ?? 0))
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}
console.log(
  `Checked ${examples.length} Silk examples and links across ${pages.size} pages.`,
)
