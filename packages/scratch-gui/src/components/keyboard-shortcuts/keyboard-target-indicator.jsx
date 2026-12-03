import classNames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';
import {defineMessages, useIntl} from 'react-intl';

import styles from './keyboard-shortcuts.css';

const messages = defineMessages({
    blocksTitle: {
        id: 'gui.keyboardShortcuts.target.blocksTitle',
        defaultMessage: 'Keys edit your blocks',
        description: 'Shown in the code area while key presses go to the blocks (to move around and change them) ' +
            'instead of to the running project'
    },
    blocksHint: {
        id: 'gui.keyboardShortcuts.target.blocksHint',
        defaultMessage: 'Press Esc to send keys to your project',
        description: 'Shown under "Keys edit your blocks". Esc is the name of a key.'
    },
    projectTitle: {
        id: 'gui.keyboardShortcuts.target.projectTitle',
        defaultMessage: 'Keys go to your project',
        description: 'Shown in the code area while key presses go to the running project instead of to the blocks'
    },
    projectHint: {
        id: 'gui.keyboardShortcuts.target.projectHint',
        defaultMessage: 'To edit blocks with keys, Tab to them or press Enter on one',
        description: 'Shown under "Keys go to your project". Tab and Enter are the names of keys.'
    }
});

/**
 * Shows whether key presses go to the blocks or to the project, and outlines the code area while they go to the
 * blocks.
 * @param {object} props Component props.
 * @param {string} props.target Where key presses go: 'blocks' or 'project'.
 * @returns {React.ReactElement} The indicator.
 */
const KeyboardTargetIndicator = ({target}) => {
    const intl = useIntl();
    const isBlocks = target === 'blocks';
    return (
        <React.Fragment>
            {isBlocks && <div className={styles.targetFrame} />}
            <div
                className={classNames(styles.targetLabel, {[styles.targetLabelBlocks]: isBlocks})}
                role="status"
            >
                <span className={styles.targetTitle}>
                    {intl.formatMessage(isBlocks ? messages.blocksTitle : messages.projectTitle)}
                </span>
                <span className={styles.targetHint}>
                    {intl.formatMessage(isBlocks ? messages.blocksHint : messages.projectHint)}
                </span>
            </div>
        </React.Fragment>
    );
};

KeyboardTargetIndicator.propTypes = {
    target: PropTypes.oneOf(['blocks', 'project']).isRequired
};

export default KeyboardTargetIndicator;
