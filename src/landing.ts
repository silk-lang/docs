import { defineTaggedUnion } from 'foldkit/schema'

export const InstallMethod = defineTaggedUnion({
  Latest: {},
  Pinned: {},
})
export type InstallMethod = typeof InstallMethod.Type
