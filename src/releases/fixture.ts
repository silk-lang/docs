import { toReleases } from '../../scripts/releases.ts'

export default toReleases({
  latest: '13210-f55904ea3859',
  pinned: '11966-ba5700315b13',
  releases: {
    '11966-ba5700315b13': {
      'linux-x86_64':
        'c012856dbb84d119d2cc826b926a156eac73a3c280117bc534ee7ba9b518f259',
      'macos-arm64':
        'ffa522a4bcccf929b29af6d52d7d66d253aeed61281240bbd5da35f55a422c3c',
    },
    '13210-f55904ea3859': {
      'linux-x86_64':
        '0b2b020b350ee994d5a58769f3805a36e419c28c90a1ab4b69b2a234e3a15cbf',
      'macos-arm64':
        '9141d6d1e68ae906c6ac6152a8a382c946c7963d6dbdb311a6966827fb50010c',
    },
  },
})
