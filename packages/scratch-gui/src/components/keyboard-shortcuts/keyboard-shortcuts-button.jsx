import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, useIntl} from 'react-intl';

import styles from './keyboard-shortcuts.css';

const messages = defineMessages({
    label: {
        id: 'gui.keyboardShortcuts.buttonLabel',
        defaultMessage: 'Keyboard shortcuts',
        description: 'Label for the button in the code area that shows the list of keyboard shortcuts'
    }
});

const KeyboardShortcutsButton = ({onClick}) => {
    const intl = useIntl();
    const label = intl.formatMessage(messages.label);
    return (
        <button
            aria-label={label}
            className={styles.button}
            title={label}
            type="button"
            onClick={onClick}
        >
            {'?'}
        </button>
    );
};

KeyboardShortcutsButton.propTypes = {
    onClick: PropTypes.func.isRequired
};

export default KeyboardShortcutsButton;
