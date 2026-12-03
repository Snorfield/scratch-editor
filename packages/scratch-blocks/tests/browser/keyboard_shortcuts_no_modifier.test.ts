/**
 * Copyright 2026 Scratch Foundation
 * SPDX-License-Identifier: Apache-2.0
 */
import * as Blockly from 'blockly/core'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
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
  workspace = ScratchBlocks.inject(container, { sounds: false, keyboardShortcuts: 'no-modifier' })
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

describe('no-modifier keyboard shortcut scheme', () => {
  it('uses Blockly keys, and passes them on to the page too', () => {
    const block = addFocusedBlock()
    const keys = keysReachingPage()

    pressKey(block.getSvgRoot(), { key: 'm', keyCode: 77 })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(true)
    pressKey(block.getSvgRoot(), { key: 'Escape', keyCode: 27 })
    expect(keys).toEqual(['m', 'Escape'])
    block.dispose()
  })

  it('runs the stack of the focused block with R', async () => {
    const block = addFocusedBlock()
    const clicks: string[] = []
    const listener = (e: Blockly.Events.Abstract) => {
      if (e instanceof Blockly.Events.Click && e.blockId) clicks.push(e.blockId)
    }
    workspace.addChangeListener(listener)

    pressKey(block.getSvgRoot(), { key: 'r', keyCode: 82 })
    // Blockly reports events to listeners after the next animation frame.
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)))
    workspace.removeChangeListener(listener)
    expect(clicks).toEqual([block.id])
    block.dispose()
  })

  it('opens the list of shortcuts with "?" and gives hints without Alt', () => {
    const callback = vi.fn()
    ScratchBlocks.registerListShortcuts(callback)
    pressKey(workspace.getSvgGroup(), { key: '?', keyCode: 191, shiftKey: true })
    expect(callback).toHaveBeenCalledTimes(1)
    Blockly.ShortcutRegistry.registry.unregister('list_shortcuts')

    expect(Blockly.Msg.KEYBOARD_NAV_WORKSPACE_NAVIGATION_HINT).toBe('Use the arrow keys to navigate.')
  })
})
