/**
 * Copyright 2026 Scratch Foundation
 * SPDX-License-Identifier: Apache-2.0
 */
import * as Blockly from 'blockly/core'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import * as ScratchBlocks from '../../src/index'

const MODIFIERS = ['Shift', 'Control', 'Alt', 'Meta']

// Shortcuts that work without a modifier key in the production editor, where they are part of standard editing.
const BARE_KEY_SHORTCUTS = [
  Blockly.ShortcutItems.names.ESCAPE,
  Blockly.ShortcutItems.names.DELETE,
  Blockly.ShortcutItems.names.ABORT_MOVE,
  // The dedicated context menu key.
  Blockly.ShortcutItems.names.MENU,
]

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
  workspace = ScratchBlocks.inject(container, { comments: true, collapse: false, sounds: false })
})

afterAll(() => {
  workspace.dispose()
  container.remove()
})

describe('keyboard shortcuts', () => {
  it('requires a modifier key for every shortcut outside standard editing', () => {
    const keyMap = Blockly.ShortcutRegistry.registry.getKeyMap()
    const bareKeyShortcuts = Object.entries(keyMap)
      .filter(([keyCode]) => !MODIFIERS.some((modifier) => keyCode.includes(modifier)))
      .flatMap(([, shortcutNames]) => shortcutNames)
    expect(bareKeyShortcuts.filter((name) => !BARE_KEY_SHORTCUTS.includes(name))).toEqual([])
  })

  it('keeps every key of a shortcut that Blockly binds to Control or Command', () => {
    const keyMap = Blockly.ShortcutRegistry.registry.getKeyMap()
    const commandKey = Blockly.utils.userAgent.APPLE ? 'Meta' : 'Control'
    for (const key of ['C', 'X', 'V', 'Z']) {
      expect(keyMap[`${commandKey}+${key.charCodeAt(0)}`]).toHaveLength(1)
    }
  })

  it('keeps a handled Alt shortcut from reaching the page', () => {
    const onDocumentKeyDown = vi.fn()
    document.addEventListener('keydown', onDocumentKeyDown)
    // Alt+Left has nowhere to navigate to in an empty workspace, and is still kept from the browser.
    const altLeft = pressKey(workspace.getSvgGroup(), { key: 'ArrowLeft', keyCode: 37, altKey: true })
    const bareLeft = pressKey(workspace.getSvgGroup(), { key: 'ArrowLeft', keyCode: 37 })
    const altQ = pressKey(workspace.getSvgGroup(), { key: 'q', keyCode: 81, altKey: true })
    document.removeEventListener('keydown', onDocumentKeyDown)

    expect(altLeft.defaultPrevented).toBe(true)
    expect(bareLeft.defaultPrevented).toBe(false)
    expect(altQ.defaultPrevented).toBe(false)
    expect(onDocumentKeyDown.mock.calls.map(([event]) => event as KeyboardEvent)).toEqual([bareLeft, altQ])
  })

  it('starts a keyboard move with Alt+M and not with M alone', () => {
    const block = workspace.newBlock('motion_movesteps')
    block.initSvg()
    block.render()
    Blockly.getFocusManager().focusNode(block)

    pressKey(block.getSvgRoot(), { key: 'm', keyCode: 77 })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(false)

    pressKey(block.getSvgRoot(), { key: 'm', keyCode: 77, altKey: true })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(true)

    pressKey(block.getSvgRoot(), { key: 'Escape', keyCode: 27 })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(false)
    block.dispose()
  })

  it('moves one block with Alt+M and the blocks below it too with Alt+S', () => {
    const [top, middle, bottom] = ['looks_show', 'looks_hide', 'looks_nextcostume'].map((type) => {
      const block = workspace.newBlock(type)
      block.initSvg()
      block.render()
      return block
    })
    top.nextConnection?.connect(middle.previousConnection)
    middle.nextConnection?.connect(bottom.previousConnection)
    expect(middle.getNextBlock()).toBe(bottom)
    Blockly.getFocusManager().focusNode(middle)

    pressKey(middle.getSvgRoot(), { key: 'm', keyCode: 77, altKey: true })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(true)
    expect(middle.getNextBlock()).toBe(null)
    pressKey(middle.getSvgRoot(), { key: 'Escape', keyCode: 27 })
    expect(middle.getNextBlock()).toBe(bottom)

    pressKey(middle.getSvgRoot(), { key: 's', keyCode: 83, altKey: true })
    expect(Blockly.KeyboardMover.mover.isMoving()).toBe(true)
    expect(middle.getNextBlock()).toBe(bottom)
    pressKey(middle.getSvgRoot(), { key: 'Escape', keyCode: 27 })
    top.dispose()
  })

  it('runs the stack of the focused block with Alt+R, as clicking the stack does', async () => {
    const [hat, block] = ['event_whenflagclicked', 'motion_movesteps'].map((type) => {
      const created = workspace.newBlock(type)
      created.initSvg()
      created.render()
      return created
    })
    hat.nextConnection?.connect(block.previousConnection)
    const clicks: Blockly.Events.Click[] = []
    const listener = (e: Blockly.Events.Abstract) => {
      if (e instanceof Blockly.Events.Click) clicks.push(e)
    }
    workspace.addChangeListener(listener)
    Blockly.getFocusManager().focusNode(block)

    pressKey(block.getSvgRoot(), { key: 'r', keyCode: 82 })
    const altR = pressKey(block.getSvgRoot(), { key: 'r', keyCode: 82, altKey: true })
    // Blockly reports events to listeners after the next animation frame.
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)))
    workspace.removeChangeListener(listener)
    expect(altR.defaultPrevented).toBe(true)
    expect(clicks.map((click) => [click.blockId, click.targetType])).toEqual([[hat.id, 'block']])
    hat.dispose()
  })

  it('groups the shortcuts by task, with the keys for this platform', () => {
    const altKey = Blockly.utils.userAgent.APPLE ? 'Option' : 'Alt'
    const commandKey = Blockly.utils.userAgent.APPLE ? 'Command' : 'Control'
    const sections = ScratchBlocks.getKeyboardShortcutList()
    const find = (id: string, name: string) =>
      sections.find((section) => section.id === id)?.shortcuts.find((shortcut) => shortcut.name === name)

    expect(sections.map((section) => section.id)).toEqual(['add', 'navigate', 'change', 'run', 'more'])
    // Adding a block starts at the palette.
    expect(sections[0].shortcuts[0]).toEqual({
      name: 'focus_toolbox',
      label: 'Go to the block palette',
      keys: [{ modifiers: [altKey], keys: ['T'] }],
    })
    // The four arrow keys share a line.
    expect(find('navigate', 'up')?.keys).toEqual([{ modifiers: [altKey], keys: ['↑', '↓', '←', '→'] }])
    expect(find('change', 'move_up')?.keys).toEqual([
      { modifiers: [altKey], keys: ['↑', '↓', '←', '→'] },
      { modifiers: [commandKey], keys: ['↑', '↓', '←', '→'] },
    ])
    expect(find('add', 'previous_heading')?.keys).toEqual([{ modifiers: [altKey, 'Shift'], keys: ['H'] }])
    expect(find('change', 'copy')?.keys).toEqual([{ modifiers: [commandKey], keys: ['C'] }])
    // Two keys for one shortcut are alternatives.
    expect(find('change', 'delete')?.keys).toHaveLength(2)

    const all = sections.flatMap((section) => section.shortcuts)
    for (const shortcut of all) {
      expect(shortcut.label, shortcut.name).toBeTruthy()
      expect(shortcut.keys.flatMap((combination) => combination.keys).every(Boolean), shortcut.name).toBe(true)
    }
    // Every shortcut with a description and a key appears somewhere.
    const registry = Blockly.ShortcutRegistry.registry
    for (const [name, shortcut] of Object.entries(registry.getRegistry())) {
      if (!shortcut.displayText || registry.getKeyCodesByShortcutName(name).length === 0) continue
      const lines = name.startsWith('move_')
        ? ['move_up']
        : ['up', 'down', 'left', 'right'].includes(name)
          ? ['up']
          : [name]
      expect(
        all.some((listed) => lines.includes(listed.name)),
        name,
      ).toBe(true)
    }
  })

  it('lists the shortcut that opens the list of shortcuts once it is registered', () => {
    const callback = vi.fn()
    ScratchBlocks.registerListShortcuts(callback)
    // Registering again replaces the callback, as when the host application remounts the editor.
    ScratchBlocks.registerListShortcuts(callback)
    pressKey(workspace.getSvgGroup(), { key: '/', keyCode: 191, altKey: true })

    expect(callback).toHaveBeenCalledTimes(1)
    expect(ScratchBlocks.getKeyboardShortcutList().at(-1)?.shortcuts.at(-1)?.label).toBe('Show or hide this list')
    Blockly.ShortcutRegistry.registry.unregister('list_shortcuts')
  })
})
