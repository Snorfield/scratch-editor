/**
 * Copyright 2026 Raspberry Pi Foundation
 * SPDX-License-Identifier: Apache-2.0
 */
import * as Blockly from 'blockly/core'

/**
 * Overrides the disconnect keyboard shortcut to disallow procedure-related
 * blocks.
 */
export function registerDisconnectBlock() {
  const original = Blockly.ShortcutRegistry.registry.getRegistry()[Blockly.ShortcutItems.names.DISCONNECT]

  Blockly.ShortcutRegistry.registry.register(
    {
      ...original,
      allowCollision: true,
      preconditionFn(workspace, scope) {
        return (
          !!original.preconditionFn?.(workspace, scope) &&
          scope.focusedNode instanceof Blockly.BlockSvg &&
          !['procedures_prototype', 'argument_reporter_boolean', 'argument_reporter_string_number'].includes(
            scope.focusedNode.type,
          )
        )
      },
    },
    true,
  )
}

/**
 * Overrides the duplicate keyboard shortcut to disallow shadow blocks.
 */
export function registerDuplicate() {
  const original = Blockly.ShortcutRegistry.registry.getRegistry()[Blockly.ShortcutItems.names.DUPLICATE]

  Blockly.ShortcutRegistry.registry.register(
    {
      ...original,
      allowCollision: true,
      preconditionFn(workspace, scope) {
        const allowed = !!original.preconditionFn?.(workspace, scope)
        if (!(scope.focusedNode instanceof Blockly.BlockSvg)) {
          return allowed
        }

        return allowed && !scope.focusedNode.isShadow()
      },
    },
    true,
  )
}

/**
 * Overrides the copy keyboard shortcut so that it includes subsequent blocks
 * in the stack (via the next connection) when copying a block.
 */
export function registerCopy() {
  const original = Blockly.ShortcutRegistry.registry.getRegistry()[Blockly.ShortcutItems.names.COPY]
  Blockly.ShortcutRegistry.registry.register(
    {
      ...original,
      allowCollision: true, // we're intentionally overriding the default handler
      preconditionFn(workspace, scope) {
        const allowed = !!original.preconditionFn?.(workspace, scope)
        if (!(scope.focusedNode instanceof Blockly.BlockSvg)) {
          return allowed
        }

        return allowed && !scope.focusedNode.isShadow()
      },
      callback(workspace, e, shortcut, scope) {
        const focused = scope.focusedNode
        if (focused instanceof Blockly.BlockSvg && !focused.isInFlyout) {
          e.preventDefault()
          const copyData = focused.toCopyData(true)
          if (copyData) {
            Blockly.clipboard.setLastCopiedData(copyData)
            Blockly.clipboard.setLastCopiedWorkspace(focused.workspace)
            Blockly.clipboard.setLastCopiedLocation(focused.getRelativeToSurfaceXY())
            return true
          }
        }
        return original.callback?.(workspace, e, shortcut, scope) ?? false
      },
    },
    true, // allowOverrides: we're intentionally overriding the default handler
  )
}

/**
 * Overrides the cut keyboard shortcut so that it includes subsequent blocks
 * in the stack (via the next connection) when cutting a block.
 */
export function registerCut() {
  const original = Blockly.ShortcutRegistry.registry.getRegistry()[Blockly.ShortcutItems.names.CUT]
  Blockly.ShortcutRegistry.registry.register(
    {
      ...original,
      allowCollision: true, // we're intentionally overriding the default handler
      callback(workspace, e, shortcut, scope) {
        const focused = scope.focusedNode
        if (focused instanceof Blockly.BlockSvg && !focused.isInFlyout) {
          e.preventDefault()
          const copyData = focused.toCopyData(true)
          if (copyData && focused.isDeletable()) {
            Blockly.clipboard.setLastCopiedData(copyData)
            Blockly.clipboard.setLastCopiedWorkspace(focused.workspace)
            Blockly.clipboard.setLastCopiedLocation(focused.getRelativeToSurfaceXY())
            focused.checkAndDelete()
            return true
          }
        }
        return original.callback?.(workspace, e, shortcut, scope) ?? false
      },
    },
    true, // allowOverrides: we're intentionally overriding the default handler
  )
}

const { KeyCodes } = Blockly.utils
const { names } = Blockly.ShortcutItems

/**
 * Name of the shortcut that opens the host application's list of keyboard
 * shortcuts. Blockly looks this name up to tell the user which key shows help.
 */
const LIST_SHORTCUTS = 'list_shortcuts'

/** Name of the shortcut that runs or stops the stack of the block that has focus, as clicking the stack does. */
const RUN_STACK = 'run_stack'

/**
 * Which keyboard navigation shortcuts are available, and how they are triggered.
 * - `off`: none of them, leaving only the standard editing shortcuts (Escape, Delete, copy, cut, paste, undo, redo
 *   and the context menu keys).
 * - `modifier-option-or-alt`: those Blockly binds to bare keys take Alt (Option on macOS) too, so bare keys only
 *   reach the project.
 * - `no-modifier`: Blockly's own keys, which reach the project too.
 * - `keyboard-focus`: Blockly's own keys, which reach either the blocks or the project, never both. See
 *   `keyboard_target.ts`.
 */
export type KeyboardShortcutScheme = 'off' | 'modifier-option-or-alt' | 'no-modifier' | 'keyboard-focus'

let scheme: KeyboardShortcutScheme = 'modifier-option-or-alt'

/** The keyboard navigation shortcuts, which the `off` scheme removes. */
const NAVIGATION_SHORTCUTS: string[] = [
  names.FOCUS_WORKSPACE,
  names.FOCUS_TOOLBOX,
  names.START_MOVE,
  names.START_MOVE_STACK,
  names.FINISH_MOVE,
  names.ABORT_MOVE,
  names.MOVE_UP,
  names.MOVE_DOWN,
  names.MOVE_LEFT,
  names.MOVE_RIGHT,
  names.NAVIGATE_RIGHT,
  names.NAVIGATE_LEFT,
  names.NAVIGATE_UP,
  names.NAVIGATE_DOWN,
  names.DISCONNECT,
  names.NEXT_STACK,
  names.PREVIOUS_STACK,
  names.INFORMATION,
  names.EXTENDED_INFORMATION,
  names.PERFORM_ACTION,
  names.DUPLICATE,
  names.CLEANUP,
  names.SHOW_TOOLTIP,
  names.NEXT_HEADING,
  names.PREVIOUS_HEADING,
  names.TOGGLE_SCREENREADER,
  names.JUMP_TOP_STACK,
  names.JUMP_BOTTOM_STACK,
  names.JUMP_BLOCK_START,
  names.JUMP_BLOCK_END,
  names.JUMP_FIRST_BLOCK,
  names.JUMP_LAST_BLOCK,
  names.JUMP_PREVIOUS_PAGE,
  names.JUMP_NEXT_PAGE,
  names.SCROLL_LEFT,
  names.SCROLL_RIGHT,
  names.SCROLL_UP,
  names.SCROLL_DOWN,
]

/** The registered navigation shortcuts, saved before any scheme changes them. */
let blocklyShortcuts: Record<string, Blockly.ShortcutRegistry.KeyboardShortcut> | undefined

/**
 * Serializes a key combination that uses the Alt key (Option on macOS).
 * @param keyCode The key to combine with Alt.
 * @param shift Whether Shift is part of the combination too.
 * @returns The serialized key code.
 */
function alt(keyCode: number, shift = false) {
  return Blockly.ShortcutRegistry.registry.createSerializedKey(
    keyCode,
    shift ? [KeyCodes.SHIFT, KeyCodes.ALT] : [KeyCodes.ALT],
  )
}

/**
 * Serializes a key combination that uses Control (Command on macOS).
 * @param keyCode The key to combine with Control or Command.
 * @returns The serialized key code.
 */
function ctrlCmd(keyCode: number) {
  return Blockly.ShortcutRegistry.registry.createSerializedKey(keyCode, [KeyCodes.CTRL_CMD])
}

/**
 * The key combinations for the shortcuts that Blockly binds to bare keys.
 *
 * A Scratch project can use any bare key as a control, so these shortcuts all
 * take Alt, which is in the same place on Windows, ChromeOS and macOS
 * keyboards (where it is labelled Option).
 *
 * Two shortcuts take a different letter instead of adding Shift to their
 * Blockly key, because ChromeOS reserves Alt+Shift+M and Alt+Shift+I.
 * @returns Serialized key codes, keyed by shortcut name, in the order they should be listed.
 */
function modifierKeyCodes(): Record<string, string[]> {
  return {
    [names.NAVIGATE_UP]: [alt(KeyCodes.UP)],
    [names.NAVIGATE_DOWN]: [alt(KeyCodes.DOWN)],
    [names.NAVIGATE_LEFT]: [alt(KeyCodes.LEFT)],
    [names.NAVIGATE_RIGHT]: [alt(KeyCodes.RIGHT)],
    [names.PERFORM_ACTION]: [alt(KeyCodes.ENTER)],
    [names.FOCUS_WORKSPACE]: [alt(KeyCodes.W)],
    [names.FOCUS_TOOLBOX]: [alt(KeyCodes.T)],
    [names.NEXT_STACK]: [alt(KeyCodes.N)],
    [names.PREVIOUS_STACK]: [alt(KeyCodes.B)],
    [names.NEXT_HEADING]: [alt(KeyCodes.H)],
    [names.PREVIOUS_HEADING]: [alt(KeyCodes.H, true)],
    [names.START_MOVE]: [alt(KeyCodes.M)],
    [names.START_MOVE_STACK]: [alt(KeyCodes.S)],
    [names.MOVE_UP]: [alt(KeyCodes.UP), ctrlCmd(KeyCodes.UP)],
    [names.MOVE_DOWN]: [alt(KeyCodes.DOWN), ctrlCmd(KeyCodes.DOWN)],
    [names.MOVE_LEFT]: [alt(KeyCodes.LEFT), ctrlCmd(KeyCodes.LEFT)],
    [names.MOVE_RIGHT]: [alt(KeyCodes.RIGHT), ctrlCmd(KeyCodes.RIGHT)],
    [names.FINISH_MOVE]: [alt(KeyCodes.ENTER)],
    [names.DISCONNECT]: [alt(KeyCodes.X), alt(KeyCodes.X, true)],
    [names.DUPLICATE]: [alt(KeyCodes.D)],
    [names.CLEANUP]: [alt(KeyCodes.C)],
    [names.INFORMATION]: [alt(KeyCodes.I)],
    [names.EXTENDED_INFORMATION]: [alt(KeyCodes.P)],
  }
}

/**
 * Registers and binds the keyboard navigation shortcuts according to a scheme.
 * @param newScheme The scheme to use.
 */
export function applyKeyboardShortcutScheme(newScheme: KeyboardShortcutScheme) {
  scheme = newScheme
  const registry = Blockly.ShortcutRegistry.registry
  const modifierKeys = modifierKeyCodes()
  blocklyShortcuts ??= Object.fromEntries(
    NAVIGATION_SHORTCUTS.filter((name) => name in registry.getRegistry()).map((name) => [
      name,
      registry.getRegistry()[name],
    ]),
  )
  const useModifier = scheme === 'modifier-option-or-alt'
  for (const [name, original] of Object.entries(blocklyShortcuts)) {
    // Blockly reads a shortcut's own `keyCodes` as well as the key map (to end
    // a keyboard move when another shortcut is used), so replace the shortcut
    // rather than only its key mappings.
    if (name in registry.getRegistry()) registry.unregister(name)
    if (scheme === 'off') continue
    registry.register({
      ...original,
      keyCodes: useModifier ? (modifierKeys[name] ?? original.keyCodes) : original.keyCodes,
      allowCollision: true,
      ...(useModifier && name === String(names.START_MOVE_STACK) && { callback: withShift(original.callback) }),
    })
  }

  if (RUN_STACK in registry.getRegistry()) registry.unregister(RUN_STACK)
  if (scheme !== 'off') registry.register(runStackShortcut(useModifier ? alt(KeyCodes.R) : KeyCodes.R))
}

/**
 * Finds the block that a focused element belongs to.
 * @param node The focused element, if any.
 * @returns The block, or null when the element is not part of a block.
 */
function focusedBlock(node: Blockly.IFocusableNode | undefined): Blockly.BlockSvg | null {
  if (node instanceof Blockly.BlockSvg) return node
  if (node instanceof Blockly.Field || node instanceof Blockly.RenderedConnection) {
    // Focusable fields and connections are rendered, so their block is too.
    return node.getSourceBlock() as Blockly.BlockSvg | null
  }
  return null
}

/**
 * Makes the shortcut that runs or stops the stack of the focused block.
 *
 * It reports a click on the stack, which the host application handles as it
 * does a click with the mouse.
 * @param keyCode The key combination that triggers it.
 * @returns A shortcut to register with Blockly.
 */
function runStackShortcut(keyCode: number | string): Blockly.ShortcutRegistry.KeyboardShortcut {
  return {
    name: RUN_STACK,
    preconditionFn: (_workspace, scope) => !!focusedBlock(scope.focusedNode),
    callback(_workspace, e, _shortcut, scope) {
      const block = focusedBlock(scope.focusedNode)
      if (!block) return false
      e.preventDefault()
      Blockly.Events.fire(
        new Blockly.Events.Click(block.getRootBlock(), block.workspace.id, Blockly.Events.ClickTarget.BLOCK),
      )
      return true
    },
    keyCodes: [keyCode],
    displayText: () => Blockly.Msg.SHORTCUTS_RUN_STACK,
  }
}

/**
 * Wraps a shortcut callback so that it sees the Shift key as held.
 *
 * Blockly moves the blocks below a block along with it only when the key
 * press that starts the move has Shift, and the key combination that starts
 * such a move here has none.
 * @param callback The shortcut callback to wrap.
 * @returns A callback that passes on a copy of the key press, with Shift.
 */
function withShift(callback: Blockly.ShortcutRegistry.KeyboardShortcut['callback']) {
  const wrapped: typeof callback = (workspace, e, shortcut, scope) => {
    const shifted =
      e instanceof KeyboardEvent ? new KeyboardEvent(e.type, { ...keyboardEventInit(e), shiftKey: true }) : e
    return callback?.(workspace, shifted, shortcut, scope) ?? false
  }
  return wrapped
}

function keyboardEventInit(e: KeyboardEvent): KeyboardEventInit {
  return { key: e.key, code: e.code, altKey: e.altKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey }
}

/**
 * Registers the shortcut that opens the host application's list of keyboard
 * shortcuts, with a key that suits the current scheme. Call it after
 * `inject`, which applies the scheme.
 * @param callback Called when the user presses the shortcut.
 */
export function registerListShortcuts(callback: () => void) {
  const registry = Blockly.ShortcutRegistry.registry
  if (LIST_SHORTCUTS in registry.getRegistry()) {
    registry.unregister(LIST_SHORTCUTS)
  }
  registry.register({
    name: LIST_SHORTCUTS,
    callback() {
      callback()
      return true
    },
    // "?" without a modifier, as many web applications use.
    keyCodes: [
      scheme === 'modifier-option-or-alt'
        ? alt(KeyCodes.SLASH)
        : registry.createSerializedKey(KeyCodes.SLASH, [KeyCodes.SHIFT]),
    ],
    displayText: () => Blockly.Msg.SHORTCUTS_LIST_SHORTCUTS,
  })
}

/**
 * Keeps key presses that belong to an Alt shortcut from reaching the browser
 * or the host application.
 *
 * Blockly leaves a key press alone when no shortcut acts on it, for example
 * when there is nowhere further to navigate. Without this, such a press would
 * still do whatever the browser binds to it (Alt+Left goes back a page on
 * Windows and ChromeOS), and every press would also reach a running project.
 * @param workspace The workspace whose key presses to filter.
 */
export function captureModifierShortcutKeys(workspace: Blockly.WorkspaceSvg) {
  workspace.getInjectionDiv().addEventListener('keydown', (e) => {
    if (!e.altKey) return
    const registry = Blockly.ShortcutRegistry.registry
    const modifiers = [KeyCodes.ALT]
    if (e.shiftKey) modifiers.push(KeyCodes.SHIFT)
    if (e.ctrlKey) modifiers.push(KeyCodes.CTRL)
    if (e.metaKey) modifiers.push(KeyCodes.META)
    // Blockly identifies keys by `keyCode`, so this has to as well.
    if (registry.getShortcutNamesByKeyCode(registry.createSerializedKey(e.keyCode, modifiers))?.length) {
      e.preventDefault()
      e.stopPropagation()
    }
  })
}

/** One way to trigger a keyboard shortcut. */
export interface KeyCombination {
  /** The names of the modifier keys to hold. */
  modifiers: string[]
  /** The names of the keys to press with them. More than one means that any of them works, each doing its own variation. */
  keys: string[]
}

/** A line of the keyboard shortcut help: something the user can do, and the keys that do it. */
export interface KeyboardShortcutInfo {
  /** The name, in Blockly's shortcut registry, of the first shortcut that the line describes. */
  name: string
  /** What the keys do. */
  label: string
  /** Each alternative way to do it on this platform. */
  keys: KeyCombination[]
}

/** A group of keyboard shortcuts that serve the same task. */
export interface KeyboardShortcutSection {
  /** Identifies the task, so that the host application can give the section a title. */
  id: 'add' | 'navigate' | 'change' | 'run' | 'more'
  shortcuts: KeyboardShortcutInfo[]
}

/** The order in which to show the modifier keys of a key combination. */
const MODIFIER_ORDER = ['Meta', 'Control', 'Alt', 'Shift']

function modifierRank(key: string) {
  const rank = MODIFIER_ORDER.indexOf(key)
  return rank === -1 ? MODIFIER_ORDER.length : rank
}

/**
 * Names one key of a serialized key code.
 * @param key A modifier name or a key code, as found in a serialized key code.
 * @returns The key's name for display.
 */
function keyLabel(key: string): string {
  const labels: Record<string, string> = {
    Meta: Blockly.Msg.COMMAND_KEY,
    Control: Blockly.Msg.CONTROL_KEY,
    Alt: Blockly.utils.userAgent.APPLE ? Blockly.Msg.OPTION_KEY : Blockly.Msg.ALT_KEY,
    Shift: Blockly.Msg.SHIFT_KEY,
    [KeyCodes.BACKSPACE]: Blockly.Msg.BACKSPACE_KEY,
    [KeyCodes.ENTER]: Blockly.Msg.ENTER_KEY,
    [KeyCodes.ESC]: Blockly.Msg.ESCAPE,
    [KeyCodes.LEFT]: '←',
    [KeyCodes.UP]: '↑',
    [KeyCodes.RIGHT]: '→',
    [KeyCodes.DOWN]: '↓',
    [KeyCodes.DELETE]: Blockly.Msg.DELETE_KEY,
    [KeyCodes.CONTEXT_MENU]: Blockly.Msg.CONTEXT_MENU_KEY,
    [KeyCodes.F10]: 'F10',
    [KeyCodes.SLASH]: '/',
  }
  // Letter keys have the character code of their capital letter.
  return labels[key] ?? String.fromCharCode(Number(key))
}

/**
 * The keyboard shortcut help, arranged by what the user is trying to do and in
 * the order they need it when building a project: get a block, find their way
 * around the code, change it, then run it.
 * @returns For each section, its lines: a label and the shortcuts whose keys do what the label says.
 */
function helpLayout(): { id: KeyboardShortcutSection['id']; lines: { label: string; shortcuts: string[] }[] }[] {
  const navigate = [names.NAVIGATE_UP, names.NAVIGATE_DOWN, names.NAVIGATE_LEFT, names.NAVIGATE_RIGHT]
  const single = (name: string) => ({ label: displayText(name), shortcuts: [name] })
  return [
    {
      id: 'add',
      lines: [
        single(names.FOCUS_TOOLBOX),
        { label: Blockly.Msg.SHORTCUTS_HELP_CHOOSE_BLOCK, shortcuts: navigate },
        { label: Blockly.Msg.SHORTCUTS_HELP_PLACE_BLOCK, shortcuts: [names.PERFORM_ACTION] },
        single(names.NEXT_HEADING),
        single(names.PREVIOUS_HEADING),
      ],
    },
    {
      id: 'navigate',
      lines: [
        single(names.FOCUS_WORKSPACE),
        { label: Blockly.Msg.SHORTCUTS_HELP_NAVIGATE, shortcuts: navigate },
        single(names.NEXT_STACK),
        single(names.PREVIOUS_STACK),
      ],
    },
    {
      id: 'change',
      lines: [
        single(names.PERFORM_ACTION),
        single(names.START_MOVE),
        single(names.START_MOVE_STACK),
        {
          label: Blockly.Msg.SHORTCUTS_HELP_MOVE,
          shortcuts: [names.MOVE_UP, names.MOVE_DOWN, names.MOVE_LEFT, names.MOVE_RIGHT],
        },
        single(names.FINISH_MOVE),
        single(names.ABORT_MOVE),
        single(names.DISCONNECT),
        single(names.DUPLICATE),
        single(names.DELETE),
        single(names.COPY),
        single(names.CUT),
        single(names.PASTE),
        single(names.UNDO),
        single(names.REDO),
      ],
    },
    {
      id: 'run',
      lines: [single(RUN_STACK)],
    },
  ]
}

/**
 * Looks up the text that describes a registered shortcut.
 * @param name The shortcut's name in Blockly's shortcut registry.
 * @returns The description, or an empty string for a shortcut that has none.
 */
function displayText(name: string): string {
  const text = Blockly.ShortcutRegistry.registry.getRegistry()[name].displayText
  return (typeof text === 'function' ? text() : text) ?? ''
}

/**
 * Lists the key combinations that trigger any of a set of shortcuts on the
 * user's platform.
 *
 * Shortcuts that differ only in their last key share a combination, so that
 * the four arrow-key shortcuts read as one line.
 * @param shortcutNames Names of shortcuts in Blockly's shortcut registry.
 * @returns The combinations, with key names for display.
 */
function keyCombinations(shortcutNames: string[]): KeyCombination[] {
  const registry = Blockly.ShortcutRegistry.registry
  const combinations: (KeyCombination & { from: string })[] = []
  for (const name of shortcutNames) {
    const serialized = registry.getKeyCodesByShortcutName(name).map((keyCode) => keyCode.split('+'))
    // A shortcut bound to Control and to Command is the same shortcut on
    // different platforms, so show only the one for this platform.
    const hasCommand = serialized.some((parts) => parts.includes('Meta'))
    for (const parts of serialized) {
      if (Blockly.utils.userAgent.APPLE ? hasCommand && parts.includes('Control') : parts.includes('Meta')) continue
      // The key itself is not in MODIFIER_ORDER, and sorts last.
      const labels = parts.sort((a, b) => modifierRank(a) - modifierRank(b)).map(keyLabel)
      const key = labels[labels.length - 1]
      const modifiers = labels.slice(0, -1)
      // Two combinations of one shortcut stay separate alternatives, such as Delete and Backspace.
      const shared = combinations.find(
        (combination) => combination.from !== name && combination.modifiers.join() === modifiers.join(),
      )
      if (shared) {
        if (!shared.keys.includes(key)) shared.keys.push(key)
      } else {
        combinations.push({ modifiers, keys: [key], from: name })
      }
    }
  }
  return combinations.map(({ modifiers, keys }) => ({ modifiers, keys }))
}

/**
 * Describes the registered keyboard shortcuts for display to the user, grouped
 * by task and with key names that match the user's platform.
 * @returns The sections of the help. Shortcuts that belong to no task come last, under `more`.
 */
export function getKeyboardShortcutList(): KeyboardShortcutSection[] {
  const listed = new Set<string>()
  const toInfo = (label: string, shortcuts: string[]): KeyboardShortcutInfo => {
    for (const name of shortcuts) listed.add(name)
    return { name: shortcuts[0], label, keys: keyCombinations(shortcuts) }
  }
  const isUsable = (shortcut: KeyboardShortcutInfo) => shortcut.label && shortcut.keys.length > 0

  const sections: KeyboardShortcutSection[] = helpLayout().map(({ id, lines }) => ({
    id,
    shortcuts: lines.map(({ label, shortcuts }) => toInfo(label, shortcuts)).filter(isUsable),
  }))
  const others = Object.keys(Blockly.ShortcutRegistry.registry.getRegistry()).filter((name) => !listed.has(name))
  sections.push({
    id: 'more',
    shortcuts: others.map((name) => toInfo(displayText(name), [name])).filter(isUsable),
  })
  return sections
}
