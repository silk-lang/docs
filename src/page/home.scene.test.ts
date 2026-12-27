import {
  Command,
  all,
  click,
  expect,
  first,
  given,
  role,
  scene,
  text,
} from 'foldkit/scene'
import { describe, test } from 'vitest'

import { CopyCode, WaitBeforeHidingCopied, update, view } from '../main'
import { Message } from '../message'
import { AppRoute } from '../route'
import { testModel } from '../testModel'

const homeModel = testModel(AppRoute.Home())

describe('landing page', () => {
  test('shows the hero and the calls to action', () => {
    scene(
      { update, view },
      given(homeModel),
      expect(role('heading', { level: 1 })).toHaveText(
        'Systems programming with Silk.',
      ),
      expect(role('link', { name: 'Take the tour' })).toExist(),
      expect(role('link', { name: 'Start the tutorial' })).toExist(),
      expect(role('link', { name: 'Effects in Silk' })).toExist(),
      expect(role('link', { name: 'Install' })).toExist(),
      expect(text('One program, annotated.')).toExist(),
      expect(text('--latest', { exact: false })).toExist(),
    )
  })

  test('the install tabs switch the command', () => {
    scene(
      { update, view },
      given(homeModel),
      expect(role('tab', { name: 'Latest', selected: true })).toExist(),
      click(role('tab', { name: 'Pinned' })),
      expect(role('tab', { name: 'Pinned', selected: true })).toExist(),
      expect(
        text('releases.silklang.org/install.sh', { exact: false }),
      ).toExist(),
      expect(text('--latest', { exact: false })).not.toExist(),
    )
  })

  test('copying a code sample marks it as copied', () => {
    scene(
      { update, view },
      given(homeModel),
      click(first(all.role('button', { name: 'Copy code' }))),
      Command.resolve(
        CopyCode,
        Message.SucceededCopyCode({ codeId: 'home-hero' }),
      ),
      expect(role('button', { name: 'Copied' })).toExist(),
      Command.resolve(
        WaitBeforeHidingCopied,
        Message.CompletedWaitBeforeHidingCopied({ codeId: 'home-hero' }),
      ),
      expect(role('button', { name: 'Copied' })).not.toExist(),
    )
  })
})
