import { Schema } from 'effect'

export const Download = Schema.Struct({
  os: Schema.String,
  arch: Schema.String,
  target: Schema.String,
  fileName: Schema.String,
  url: Schema.String,
  sha256: Schema.String,
})
export type Download = typeof Download.Type

export const Release = Schema.Struct({
  version: Schema.String,
  isPinned: Schema.Boolean,
  sourceUrl: Schema.String,
  downloads: Schema.Array(Download),
})
export type Release = typeof Release.Type

export const RELEASES_URL = 'https://releases.silklang.org/releases.json'
export const INDEX_PATH = '/releases/index.json'
