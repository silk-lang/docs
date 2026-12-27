import { Schema } from 'effect'
import releasesData from 'virtual:silk-releases'

import { Release } from './release'

// The current development build comes first.
export const releases: ReadonlyArray<Release> = Schema.decodeUnknownSync(
  Schema.Array(Release),
)(releasesData)
