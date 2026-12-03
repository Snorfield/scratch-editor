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
  workspace = ScratchBlocks.inject(container, { sounds: false, keyboardShortcuts: 'keyboard-focus' })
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
  // Give keys back to the project, where each test starts.
  workspace.getInjectionDiv().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
})

afterAll(() => {
  workspace.dispose()
  container.remove()
})

describe('keyboard-focus keyboard shortcut scheme', () => {
  const navigationStyling = () => container.classList.contains('blocklyKeyboardNavigation')

  it('sends keys to the project until Enter is pressed on a block, then only to the blocks', () => {
    const block = addFocusedBlock()
    const keys = keysReachingPage()
    const targets: string[] = []
    cleanups.push(ScratchBlocks.onKeyboardTargetChange((target) => targets.push(target)))
    expect(ScratchBlocks.getKeyboardTarget()).toBe('project')

    pressKey(block.getSvgRoot(), { key: 'm', keyCode: 77 })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(false)
    expect(navigationStyling()).toBe(false)

    const enter = pressKey(block.getSvgRoot(), { key: 'Enter', keyCode: 13 })
    expect(enter.defaultPrevented).toBe(true)
    expect(ScratchBlocks.getKeyboardTarget()).toBe('blocks')
    expect(navigationStyling()).toBe(true)

    pressKey(block.getSvgRoot(), { key: 'm', keyCode: 77 })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(true)
    // Escape cancels the move and leaves keys with the blocks.
    pressKey(block.getSvgRoot(), { key: 'Escape', keyCode: 27 })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(false)
    expect(ScratchBlocks.getKeyboardTarget()).toBe('blocks')
    // The next Escape gives keys back to the project.
    pressKey(block.getSvgRoot(), { key: 'Escape', keyCode: 27 })
    expect(ScratchBlocks.getKeyboardTarget()).toBe('project')
    expect(navigationStyling()).toBe(false)

    expect(keys).toEqual(['m', 'Escape'])
    expect(targets).toEqual(['blocks', 'project'])
    block.dispose()
  })

  it('lets Delete remove a block selected with the mouse while keys go to the project', () => {
    const block = addFocusedBlock()
    pressKey(block.getSvgRoot(), { key: 'Delete', keyCode: 46 })
    expect(block.isDisposed()).toBe(true)
    expect(ScratchBlocks.getKeyboardTarget()).toBe('project')
  })

  it('sends keys to the blocks when the user tabs in, and to the project when they tab out or use the mouse', () => {
    const button = document.createElement('button')
    document.body.appendChild(button)
    cleanups.push(() => button.remove())
    button.focus()

    // A pointer user's focus does not move keys to the blocks.
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    const block = addFocusedBlock()
    expect(ScratchBlocks.getKeyboardTarget()).toBe('project')

    button.focus()
    pressKey(button, { key: 'Tab', keyCode: 9 })
    Blockly.getFocusManager().focusNode(block)
    expect(ScratchBlocks.getKeyboardTarget()).toBe('blocks')

    button.focus()
    expect(ScratchBlocks.getKeyboardTarget()).toBe('project')

    pressKey(button, { key: 'Tab', keyCode: 9 })
    Blockly.getFocusManager().focusNode(block)
    expect(ScratchBlocks.getKeyboardTarget()).toBe('blocks')
    block.getSvgRoot().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    expect(ScratchBlocks.getKeyboardTarget()).toBe('project')
    block.dispose()
  })
})
