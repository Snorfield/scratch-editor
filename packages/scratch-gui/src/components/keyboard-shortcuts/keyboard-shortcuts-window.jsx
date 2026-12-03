import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, useIntl} from 'react-intl';
import Draggable from 'react-draggable';

import closeIcon from '../cards/icon--close.svg';

import styles from './keyboard-shortcuts.css';

const messages = defineMessages({
    title: {
        id: 'gui.keyboardShortcuts.title',
        defaultMessage: 'Keyboard Shortcuts',
        description: 'Title of the floating window that lists the keyboard shortcuts for the code area'
    },
    close: {
        id: 'gui.keyboardShortcuts.close',
        defaultMessage: 'Close',
        description: 'Label for the button that closes the keyboard shortcuts window'
    },
    intro: {
        id: 'gui.keyboardShortcuts.intro',
        defaultMessage: 'To start, press Tab until you reach the blocks, or click a block.',
        description: 'First line of the keyboard shortcuts window. Explains how to get to the place where the ' +
            'shortcuts listed below it work.'
    },
    introKeyboardFocus: {
        id: 'gui.keyboardShortcuts.introKeyboardFocus',
        defaultMessage: 'To start, press Tab until you reach the blocks, or click a block and press Enter.',
        description: 'First line of the keyboard shortcuts window. Explains how to get to the place where the ' +
            'shortcuts listed below it work. Tab and Enter are the names of keys.'
    },
    add: {
        id: 'gui.keyboardShortcuts.add',
        defaultMessage: 'Add a block',
        description: 'Heading for the keyboard shortcuts used to add a block from the palette to the code area'
    },
    navigate: {
        id: 'gui.keyboardShortcuts.navigate',
        defaultMessage: 'Move around your code',
        description: 'Heading for the keyboard shortcuts used to move keyboard focus between blocks'
    },
    change: {
        id: 'gui.keyboardShortcuts.change',
        defaultMessage: 'Change your code',
        description: 'Heading for the keyboard shortcuts used to edit, move, copy and delete blocks'
    },
    run: {
        id: 'gui.keyboardShortcuts.run',
        defaultMessage: 'Run your project',
        description: 'Heading for the keyboard shortcuts and explanations of how to run the project and its ' +
            'stacks of blocks using the keyboard'
    },
    runGreenFlag: {
        id: 'gui.keyboardShortcuts.runGreenFlag',
        defaultMessage: 'Press Tab until you reach the green flag, then press Enter. ' +
            'Press Shift + Tab to go back to your blocks.',
        description: 'Explains how to click the green flag using the keyboard. ' +
            'Tab, Enter and Shift are the names of keys.'
    },
    runKeysModifier: {
        id: 'gui.keyboardShortcuts.runKeys',
        defaultMessage: 'Keys you press on their own go to your project, so blocks like ' +
            '“when space key pressed” work while you are in the code area.',
        description: 'Explains that keys pressed without a modifier key (Alt, Option, Control or Command) ' +
            'control the running project rather than the editor'
    },
    runKeysNoModifier: {
        id: 'gui.keyboardShortcuts.runKeysNoModifier',
        defaultMessage: 'Keys also go to your project while you use them on your blocks. ' +
            'To send keys only to your project, click the stage.',
        description: 'Explains that each key press both edits the blocks and controls the running project'
    },
    runKeysKeyboardFocus: {
        id: 'gui.keyboardShortcuts.runKeysKeyboardFocus',
        defaultMessage: 'Keys go either to your blocks or to your project, as the label at the top of the code ' +
            'area shows. Press Esc to send keys to your project.',
        description: 'Explains that key presses go to one place at a time, and how to switch. Esc is the name of a key.'
    },
    more: {
        id: 'gui.keyboardShortcuts.more',
        defaultMessage: 'More',
        description: 'Heading for the keyboard shortcuts that are used less often'
    },
    or: {
        id: 'gui.keyboardShortcuts.or',
        defaultMessage: 'or',
        description: 'Separates two alternative key combinations for the same keyboard shortcut, ' +
            'as in "Backspace or Delete"'
    }
});

// Keeps keyboard focus on the block being worked on while the window is clicked, dragged or scrolled.
const keepFocus = e => e.preventDefault();

const shortcutShape = PropTypes.shape({
    name: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    keys: PropTypes.arrayOf(PropTypes.shape({
        modifiers: PropTypes.arrayOf(PropTypes.string).isRequired,
        keys: PropTypes.arrayOf(PropTypes.string).isRequired
    })).isRequired
});

const ShortcutRow = ({shortcut}) => {
    const intl = useIntl();
    return (
        <tr>
            <th scope="row">{shortcut.label}</th>
            <td>
                {shortcut.keys.map((combination, combinationIndex) => (
                    <React.Fragment key={[...combination.modifiers, ...combination.keys].join('+')}>
                        {combinationIndex > 0 && (
                            <span className={styles.or}>
                                {intl.formatMessage(messages.or)}
                            </span>
                        )}
                        <span className={styles.combination}>
                            {combination.modifiers.map(modifier => (
                                <React.Fragment key={modifier}>
                                    <kbd className={styles.key}>{modifier}</kbd>
                                    {' + '}
                                </React.Fragment>
                            ))}
                            {combination.keys.map(key => (
                                <kbd
                                    className={styles.key}
                                    key={key}
                                >
                                    {key}
                                </kbd>
                            ))}
                        </span>
                    </React.Fragment>
                ))}
            </td>
        </tr>
    );
};

ShortcutRow.propTypes = {
    shortcut: shortcutShape.isRequired
};

// The window is not shown when the scheme is 'off'.
const SCHEME_PROP_TYPE = PropTypes.oneOf(['modifier-option-or-alt', 'no-modifier', 'keyboard-focus']);

const RUN_KEYS_MESSAGES = {
    'modifier-option-or-alt': messages.runKeysModifier,
    'no-modifier': messages.runKeysNoModifier,
    'keyboard-focus': messages.runKeysKeyboardFocus
};

// The green flag and the keys a project responds to are not shortcuts of the blocks area, so they are explained in
// words after the shortcuts for running a stack.
const RunExplanation = ({scheme}) => {
    const intl = useIntl();
    return (
        <React.Fragment>
            <p className={styles.explanation}>{intl.formatMessage(messages.runGreenFlag)}</p>
            <p className={styles.explanation}>{intl.formatMessage(RUN_KEYS_MESSAGES[scheme])}</p>
        </React.Fragment>
    );
};

RunExplanation.propTypes = {
    scheme: SCHEME_PROP_TYPE.isRequired
};

const KeyboardShortcutsWindow = ({onRequestClose, scheme, sections}) => {
    const intl = useIntl();
    return (
        // Fills the editor below the menu bar, as the bounds the window can be dragged within.
        <div className={styles.windowOverlay}>
            <Draggable
                bounds="parent"
                handle={`.${styles.header}`}
            >
                <div className={styles.windowContainer}>
                    <div
                        aria-label={intl.formatMessage(messages.title)}
                        className={styles.window}
                        role="region"
                        onMouseDown={keepFocus}
                    >
                        <div className={styles.header}>
                            <span className={styles.title}>{intl.formatMessage(messages.title)}</span>
                            <button
                                className={styles.closeButton}
                                type="button"
                                onClick={onRequestClose}
                            >
                                <img
                                    alt=""
                                    className={styles.closeIcon}
                                    draggable={false}
                                    src={closeIcon}
                                />
                                {intl.formatMessage(messages.close)}
                            </button>
                        </div>
                        <div className={styles.body}>
                            <p className={styles.intro}>
                                {intl.formatMessage(
                                    scheme === 'keyboard-focus' ? messages.introKeyboardFocus : messages.intro
                                )}
                            </p>
                            {sections.map(section => (
                                <React.Fragment key={section.id}>
                                    <h2 className={styles.sectionTitle}>
                                        {intl.formatMessage(messages[section.id])}
                                    </h2>
                                    <table className={styles.shortcuts}>
                                        <tbody>
                                            {section.shortcuts.map(shortcut => (
                                                <ShortcutRow
                                                    key={shortcut.name}
                                                    shortcut={shortcut}
                                                />
                                            ))}
                                        </tbody>
                                    </table>
                                    {section.id === 'run' && <RunExplanation scheme={scheme} />}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                </div>
            </Draggable>
        </div>
    );
};

KeyboardShortcutsWindow.propTypes = {
    onRequestClose: PropTypes.func.isRequired,
    scheme: SCHEME_PROP_TYPE.isRequired,
    sections: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.oneOf(['add', 'navigate', 'change', 'run', 'more']).isRequired,
        shortcuts: PropTypes.arrayOf(shortcutShape).isRequired
    })).isRequired
};

export default KeyboardShortcutsWindow;
