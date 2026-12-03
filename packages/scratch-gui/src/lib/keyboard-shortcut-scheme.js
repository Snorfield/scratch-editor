import queryString from 'query-string';

import log from './log.js';

/**
 * The versions of the code area's keyboard shortcuts that the `keyboard` URL parameter can choose. Each is also the
 * name scratch-blocks uses for it.
 * - off: no keyboard navigation, as in the editor before it had any.
 * - modifier-option-or-alt: shortcuts take Alt (Option on Mac), so keys on their own only reach the project.
 * - no-modifier: shortcuts use keys on their own, which reach the blocks and the project at once.
 * - keyboard-focus: shortcuts use keys on their own, which reach either the blocks or the project, as the code area
 *   shows.
 */
const SCHEMES = ['off', 'modifier-option-or-alt', 'no-modifier', 'keyboard-focus'];

const DEFAULT_SCHEME = 'no-modifier';

/**
 * Reads which version of the keyboard shortcuts to use from the URL, as in `?keyboard=no-modifier`.
 * @returns {string} The scratch-blocks keyboard shortcut scheme.
 */
const getKeyboardShortcutScheme = () => {
    const {keyboard} = queryString.parse(location.search);
    if (keyboard === null || typeof keyboard === 'undefined') return DEFAULT_SCHEME;
    if (!SCHEMES.includes(keyboard)) {
        log.warn(`Ignoring keyboard URL parameter "${keyboard}": expected one of ${SCHEMES.join(', ')}. ` +
            `Using ${DEFAULT_SCHEME}.`);
        return DEFAULT_SCHEME;
    }
    return keyboard;
};

export default getKeyboardShortcutScheme;
