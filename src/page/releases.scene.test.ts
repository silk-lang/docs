import { Command, click, expect, given, role, scene, text } from 'foldkit/scene'
import { describe, test } from 'vitest'

import { CopyCode, WaitBeforeHidingCopied, update, view } from '../main'
import { Message } from '../message'
import { AppRoute } from '../route'
import { testModel } from '../testModel'

describe('releases page', () => {
  test('lists releases newest first with their downloads', () => {
    scene(
      { update, view },
      given(testModel(AppRoute.Releases())),
      expect(role('heading', { name: 'Download Silk.' })).toExist(),
      expect(role('heading', { name: '13210-f55904ea3859' })).toExist(),
      expect(role('heading', { name: '11966-ba5700315b13' })).toExist(),
      expect(text('Latest')).toExist(),
      expect(text('Pinned')).toExist(),
      expect(role('link', { name: 'silk-macos-arm64.tar.gz' })).toExist(),
      expect(role('link', { name: 'silk-linux-x86_64.tar.gz' })).toExist(),
      expect(
        text(
          '0b2b020b350ee994d5a58769f3805a36e419c28c90a1ab4b69b2a234e3a15cbf',
        ),
      ).toExist(),
    )
  })

  test('the latest install command can be copied', () => {
    scene(
      { update, view },
      given(testModel(AppRoute.Releases())),
      click(role('button', { name: 'Copy code' })),
      Command.resolve(
        CopyCode,
        Message.SucceededCopyCode({ codeId: 'install-latest' }),
      ),
      expect(role('button', { name: 'Copied' })).toExist(),
      Command.resolve(
        WaitBeforeHidingCopied,
        Message.CompletedWaitBeforeHidingCopied({ codeId: 'install-latest' }),
      ),
    )
  })
})
