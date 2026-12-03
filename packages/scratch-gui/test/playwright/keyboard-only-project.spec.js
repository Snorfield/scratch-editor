// @ts-check
const path = require('path');
const {test, expect} = require('@playwright/test');

// Builds, runs, changes and re-runs a project without touching the mouse, the way someone who relies on
// the keyboard has to. Only loading the blank project it starts from uses the mouse. Each step presses a key until focus reaches the thing it names rather than counting
// presses, so the test follows what a person would do and survives changes to the tab order.
//
// It runs once for each version of the keyboard shortcuts that the `keyboard` URL parameter chooses, except `off`,
// which has no keyboard navigation.
const SCHEMES = [
    {scheme: 'modifier-option-or-alt', modifier: 'Alt+', listShortcuts: 'Alt+Slash'},
    {scheme: 'no-modifier', modifier: '', listShortcuts: 'Shift+Slash'},
    {scheme: 'keyboard-focus', modifier: '', listShortcuts: 'Shift+Slash'}
];

/**
 * Describe the element that has keyboard focus.
 * @param {import('@playwright/test').Page} page The editor page.
 * @returns {Promise<{id: string, label: string, inBlocks: boolean, inCode: boolean}>} The focused element.
 */
const focused = page => page.evaluate(() => {
    const element = document.activeElement;
    return {
        id: element.id,
        label: element.getAttribute('aria-label') ?? '',
        inBlocks: !!element.closest('.injectionDiv'),
        // A block or one of its values, in the code area rather than the palette.
        inCode: !!element.closest('.blocklyBlockCanvas') && !element.closest('.blocklyFlyout')
    };
});

/**
 * Press a key until the focused element satisfies a condition.
 * @param {import('@playwright/test').Page} page The editor page.
 * @param {string} key The key combination to press.
 * @param {function({id: string, label: string, inBlocks: boolean, inCode: boolean}): boolean} isThere
 * Whether focus has arrived.
 * @param {string} destination What the key presses are trying to reach, for the failure message.
 */
const pressUntil = async (page, key, isThere, destination) => {
    const visited = [];
    for (let presses = 0; presses < 40; presses++) {
        await page.keyboard.press(key);
        const element = await focused(page);
        if (isThere(element)) return;
        visited.push(element.label || element.id);
    }
    throw new Error(`Pressing ${key} never reached ${destination}. Focus visited: ${visited.join(' > ')}`);
};

/**
 * Open the editor and replace the default project with one that has a single sprite and no code.
 * @param {import('@playwright/test').Page} page The editor page.
 * @param {string} scheme The value of the `keyboard` URL parameter.
 */
const openBlankProject = async (page, scheme) => {
    await page.goto(`index.html?keyboard=${scheme}`);
    page.on('dialog', dialog => dialog.accept());
    await page.getByText('File', {exact: true}).click();
    const fileChooser = page.waitForEvent('filechooser');
    await page.getByText('Load from your computer').click();
    await (await fileChooser).setFiles(path.join(__dirname, '../fixtures/blank-project.sb3'));
    const spriteTiles = page.locator('[role="button"][class*="sprite-selector-item"]');
    await expect(spriteTiles).toHaveCount(1);
    await expect(spriteTiles).toContainText('Sprite1');
};

/**
 * Wait for the blocks area to finish what the last key press started. It reorders stacks and reports
 * changes to the project on the next animation frame, which a person never notices but a test can outrun.
 * @param {import('@playwright/test').Page} page The editor page.
 * @returns {Promise<void>} Resolves after the next two animation frames.
 */
const blocksSettle = page => page.evaluate(
    () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
);

/**
 * Add a block from the palette to the stack that was last worked on, or start a new stack with a hat block.
 * Focus must already be somewhere in the blocks area.
 * @param {import('@playwright/test').Page} page The editor page.
 * @param {string} mod The modifier that shortcuts take, such as `Alt+`, if any.
 * @param {string} category The id of the block's category.
 * @param {RegExp} block Matches the block's spoken label.
 */
const addBlock = async (page, mod, category, block) => {
    await page.keyboard.press(`${mod}t`);
    // The category list wraps, so going down reaches every category.
    if ((await focused(page)).id !== category) {
        await pressUntil(page, `${mod}ArrowDown`, element => element.id === category, `the ${category} category`);
    }
    await page.keyboard.press(`${mod}ArrowRight`);
    await pressUntil(page, `${mod}ArrowDown`, element => block.test(element.label), `the block ${block}`);
    // The first press picks the block up and offers a place for it; the second drops it there.
    await page.keyboard.press(`${mod}Enter`);
    await page.keyboard.press(`${mod}Enter`);
    await blocksSettle(page);
    expect((await focused(page)).label).toMatch(block);
};

/**
 * Leave the blocks area, start the project with the green flag, and come back to the block that had focus.
 * @param {import('@playwright/test').Page} page The editor page.
 */
const clickGreenFlag = async page => {
    await pressUntil(page, 'Tab', element => element.label === 'Start project', 'the green flag');
    await page.keyboard.press('Enter');
    // The green flag gives up focus when pressed, so that the project gets the keyboard. Shift+Tab usually
    // carries on from where the flag is, but Firefox sometimes starts again from the top of the page, and
    // from there the way back to the blocks is forwards.
    let key = 'Shift+Tab';
    await pressUntil(page, key, element => {
        if (element.label === 'Home') key = 'Tab';
        return element.inCode || key === 'Tab';
    }, 'the code area');
    if (key === 'Tab') await pressUntil(page, key, element => element.inCode, 'the code area');
};

for (const {scheme, modifier: mod, listShortcuts} of SCHEMES) {
    test(`a project can be built, run, changed and run again using only the keyboard, with keyboard=${scheme}`, async ({page}) => {
        const pageErrors = [];
        page.on('pageerror', err => pageErrors.push(err.stack || err.message || String(err)));

        await openBlankProject(page, scheme);

        // With keyboard-focus, keys go to the blocks or the project, and the code area says which.
        const keyboardTarget = page.getByRole('status').filter({hasText: /^Keys/});
        const expectKeysFor = async target => {
            if (scheme !== 'keyboard-focus') return;
            await expect(keyboardTarget).toContainText(target === 'blocks' ? 'Keys edit your blocks' : 'Keys go to your project');
        };
        // With keyboard-focus, Escape gives keys to the project, so that Space reaches it instead of the blocks.
        const sendKeysToProject = async () => {
            if (scheme !== 'keyboard-focus') return;
            await page.keyboard.press('Escape');
            await expectKeysFor('project');
        };

        const spriteInfo = page.locator('[class*="sprite-info_sprite-info"]');
        const spriteX = spriteInfo.getByRole('textbox', {name: 'x'});
        const spriteY = spriteInfo.getByRole('textbox', {name: 'y'});
        await expect(spriteX).toHaveValue('0');
        await expect(spriteY).toHaveValue('0');

        // Tab from the top of the page into the block palette.
        await pressUntil(page, 'Tab', element => element.inBlocks, 'the blocks area');
        await expectKeysFor('blocks');

        // Open the list of shortcuts. It stays open, and out of the way of the keyboard, for the rest of the test.
        await page.keyboard.press(listShortcuts);
        const help = page.getByRole('region', {name: 'Keyboard Shortcuts'});
        await expect(help.getByRole('heading').first()).toHaveText('Add a block');

        // Stack one: when green flag clicked, change x by 10.
        await addBlock(page, mod, 'events', /^when, flag, clicked/);
        await addBlock(page, mod, 'motion', /^change x by/);
        // Stack two: when space key pressed, change y by 10.
        await addBlock(page, mod, 'events', /^when, space, key pressed/);
        await addBlock(page, mod, 'motion', /^change y by/);

        const stacks = page.locator('.blocklyWorkspace:not(.blocklyFlyout *) > .blocklyBlockCanvas > .blocklyDraggable');
        await expect(stacks).toHaveCount(2);

        // Run both stacks.
        await blocksSettle(page);
        await sendKeysToProject();
        await page.keyboard.press('Space');
        await expect(spriteY).toHaveValue('10');
        await clickGreenFlag(page);
        await expect(spriteX).toHaveValue('10');
        // Tabbing back into the blocks gives them the keys again.
        await expectKeysFor('blocks');

        // Change the first stack's "change x by 10" to 50.
        await page.keyboard.press(`${mod}b`);
        expect((await focused(page)).label).toMatch(/when, flag, clicked/);
        await page.keyboard.press(`${mod}ArrowDown`);
        expect((await focused(page)).label).toMatch(/^change x by/);
        await page.keyboard.press(`${mod}ArrowRight`);
        await page.keyboard.press(`${mod}Enter`);
        await page.keyboard.type('50');
        await page.keyboard.press('Enter');
        await blocksSettle(page);

        // Run just that stack, as clicking it would.
        await page.keyboard.press(`${mod}r`);
        await expect(spriteX).toHaveValue('60');

        // Run both stacks again.
        await clickGreenFlag(page);
        await expect(spriteX).toHaveValue('110');
        await sendKeysToProject();
        await page.keyboard.press('Space');
        await expect(spriteY).toHaveValue('20');

        await expect(help).toBeVisible();
        expect(pageErrors, 'uncaught exceptions while using the keyboard').toEqual([]);
    });
}

test('with keyboard=off, the code area has no keyboard shortcut help, as in production', async ({page}) => {
    await page.goto('index.html?keyboard=off');
    await expect(page.getByText('Backpack', {exact: true})).toBeVisible();
    await expect(page.getByRole('button', {name: 'Keyboard shortcuts'})).toHaveCount(0);

    await pressUntil(page, 'Tab', element => element.inBlocks, 'the blocks area');
    await page.keyboard.press('Alt+Slash');
    await page.keyboard.press('Shift+Slash');
    await expect(page.getByRole('region', {name: 'Keyboard Shortcuts'})).toHaveCount(0);
});
