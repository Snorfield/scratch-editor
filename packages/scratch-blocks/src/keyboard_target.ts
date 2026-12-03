/**
 * Copyright 2026 Scratch Foundation
 * SPDX-License-Identifier: Apache-2.0
 */
import * as Blockly from 'blockly/core'

/**
 * Where key presses go under the `keyboard-focus` keyboard shortcut scheme: to the
 * blocks, for keyboard navigation and editing, or to the project, which the
 * host application runs.
 *
 * Keys go to one of them at a time, so that a key never moves a sprite and a
 * block at once, and the host application can show which one has them.
 */
export type KeyboardTarget = 'blocks' | 'project'

type KeyboardTargetListener = (target: KeyboardTarget) => void

let target: KeyboardTarget = 'project'
const listeners = new Set<KeyboardTargetListener>()
let lastKeyWasTab = false
let isRouting = false

/** @returns Where key presses go. */
export function getKeyboardTarget(): KeyboardTarget {
  return target
}

/**
 * Calls a function whenever key presses start going somewhere else.
 * @param listener Called with where key presses go.
 * @returns A function that stops calling the listener.
 */
export function onKeyboardTargetChange(listener: KeyboardTargetListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function setTarget(newTarget: KeyboardTarget) {
  if (newTarget === target) return
  target = newTarget
  Blockly.keyboardNavigationController.setIsActive(target === 'blocks')
  for (const listener of listeners) listener(target)
}

function hasModifier(e: KeyboardEvent) {
  return e.ctrlKey || e.metaKey || e.altKey
}

/**
 * Decides whether a key press may run a shortcut while keys go to the project.
 * Those that may are the editing keys that Scratch has always handled for a
 * block selected with the mouse, none of which a project can respond to.
 * @param e The key press.
 * @returns Whether Blockly may handle the key press.
 */
function worksWhileProjectHasKeys(e: KeyboardEvent) {
  return e.ctrlKey || e.metaKey || ['Escape', 'Delete', 'Backspace'].includes(e.key)
}

/**
 * Decides whether an element is part of the blocks area: the workspace,
 * palette and zoom controls, or a field editor or menu opened from them.
 * @param element The element, if any.
 * @returns Whether the element is in the blocks area.
 */
function isInBlocks(element: EventTarget | null) {
  return element instanceof Element && !!element.closest('.injectionDiv, .blocklyWidgetDiv, .blocklyDropDownDiv')
}

/** Changes Blockly so that it follows the keyboard target. Done once, for every workspace. */
function startRouting() {
  if (isRouting) return
  isRouting = true

  const registry = Blockly.ShortcutRegistry.registry
  const onKeyDown = registry.onKeyDown.bind(registry)
  registry.onKeyDown = (workspace, e) =>
    (target === 'blocks' || worksWhileProjectHasKeys(e)) && onKeyDown(workspace, e)

  // Blockly turns on its keyboard navigation styling, which shows where
  // keyboard focus is, whenever a shortcut runs. Show it only while keys go to
  // the blocks.
  const controller = Blockly.keyboardNavigationController
  const setIsActive = controller.setIsActive.bind(controller)
  controller.setIsActive = (isUsing = true) => setIsActive(isUsing && target === 'blocks')

  document.addEventListener('keydown', (e) => (lastKeyWasTab = e.key === 'Tab'), true)
  document.addEventListener('pointerdown', () => (lastKeyWasTab = false), true)
}

/**
 * Sends key presses in a workspace's blocks area either to the blocks or to
 * the project.
 *
 * Keys go to the blocks after the user tabs into the blocks area, or presses
 * Enter while a block has focus. They go back to the project when the user
 * presses Escape (unless it cancels a keyboard move), uses the mouse in the
 * blocks area, or moves focus out of it. Using the mouse sends keys to the
 * project so that clicking a block and then pressing a key works as it always
 * has in Scratch.
 * @param workspace The main workspace.
 */
export function routeKeysByTarget(workspace: Blockly.WorkspaceSvg) {
  startRouting()
  const injectionDiv = workspace.getInjectionDiv()

  injectionDiv.addEventListener('pointerdown', () => setTarget('project'), true)
  injectionDiv.addEventListener('focusin', (e) => {
    if (lastKeyWasTab && !isInBlocks(e.relatedTarget)) setTarget('blocks')
  })
  injectionDiv.addEventListener('focusout', (e) => {
    // Focus moves to nothing for a moment while Blockly rearranges blocks.
    if (e.relatedTarget && !isInBlocks(e.relatedTarget)) setTarget('project')
  })

  // Runs before Blockly sees the key press.
  injectionDiv.addEventListener(
    'keydown',
    (e) => {
      if (target === 'project') {
        if (e.key === 'Enter' && !hasModifier(e)) {
          setTarget('blocks')
          e.preventDefault()
          e.stopPropagation()
        }
      } else if (e.key === 'Escape' && !Blockly.KeyboardMover.mover.isMoving()) {
        setTarget('project')
      }
    },
    true,
  )

  // Runs after Blockly has handled the key press.
  injectionDiv.addEventListener('keydown', (e) => {
    // Tab moves focus, and Control and Command combinations are browser and
    // editor commands, so those go on to the page.
    if (target !== 'blocks' || e.key === 'Tab' || e.ctrlKey || e.metaKey) return
    e.stopPropagation()
    // Keep arrow keys and Space from scrolling the page, as the project would.
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault()
  })
}
