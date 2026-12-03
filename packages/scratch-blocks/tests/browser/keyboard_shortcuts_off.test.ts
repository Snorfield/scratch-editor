/**
 * Copyright 2026 Scratch Foundation
 * SPDX-License-Identifier: Apache-2.0
 */
import * as Blockly from 'blockly/core'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import * as ScratchBlocks from '../../src/index'

// The keyboard shortcut scheme is set when the workspace is injected, so each scheme has its own test file.

let container: HTMLElement
let workspace: Blockly.WorkspaceSvg

function pressKey(target: Element, init: KeyboardEventInit) {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
  target.dispatchEvent(event)
  return event
}

beforeAll(() => {
  ScratchBlocks.ScratchMsgs.setLocale('en')
  container = document.createElement('div')
  container.style.width = '800px'
  container.style.height = '600px'
  document.body.appendChild(container)
  workspace = ScratchBlocks.inject(container, { sounds: false, keyboardShortcuts: 'off' })
})

function addFocusedBlock() {
  const block = workspace.newBlock('motion_movesteps')
  block.initSvg()
  block.render()
  Blockly.getFocusManager().focusNode(block)
  return block
}

/**
 * Records which key presses reach the page outside the blocks, where the host application passes them to the
 * project.
 * @returns The keys that reached the page so far.
 */
function keysReachingPage() {
  const keys: string[] = []
  const listener = (e: KeyboardEvent) => keys.push(e.key)
  document.addEventListener('keydown', listener)
  cleanups.push(() => document.removeEventListener('keydown', listener))
  return keys
}

const cleanups: (() => void)[] = []

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup()
})

afterAll(() => {
  workspace.dispose()
  container.remove()
})

describe('off keyboard shortcut scheme', () => {
  it('leaves only the standard editing shortcuts', () => {
    const { names } = Blockly.ShortcutItems
    expect(Object.keys(Blockly.ShortcutRegistry.registry.getRegistry()).sort()).toEqual(
      [names.ESCAPE, names.DELETE, names.COPY, names.CUT, names.PASTE, names.UNDO, names.REDO, names.MENU].sort(),
    )
  })

  it('passes keys on to the page without acting on them, except to delete a block', () => {
    const block = addFocusedBlock()
    const keys = keysReachingPage()

    pressKey(block.getSvgRoot(), { key: 'm', keyCode: 77 })
    pressKey(block.getSvgRoot(), { key: 'ArrowDown', keyCode: 40 })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(false)
    expect(keys).toEqual(['m', 'ArrowDown'])

    pressKey(block.getSvgRoot(), { key: 'Delete', keyCode: 46 })
    expect(block.isDisposed()).toBe(true)
  })
})
