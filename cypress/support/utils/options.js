/**
 * Rejects an unknown option value.
 * @param {string} option - Name of the option.
 * @param {string} value - Given value.
 * @param {string[]} choices - Allowed values.
 */
export function requireChoice(option, value, choices) {
    if (!choices.includes(value)) {
        throw new Error(`Invalid ${option} "${value}". Valid values: ${choices.join(', ')}.`);
    }
}

/**
 * Rejects unknown option keys.
 * @param {object} options - Options given.
 * @param {string[]} keys - Known keys.
 */
export function requireKeys(options, keys) {
    Object.keys(options).forEach((key) => requireChoice('option', key, keys));
}

/**
 * Calls the method of every given option, in table order.
 * @param {object} page - Owner of the methods.
 * @param {object} options - Options given.
 * @param {object} actions - Method by option name.
 */
export function applyOptions(page, options, actions) {
    Object.entries(actions)
        .filter(([name]) => options[name] !== undefined)
        .forEach(([name, action]) => action.call(page, options[name]));
}

/**
 * Rejects empty or unknown expectations.
 * @param {object} expected - Expectations given.
 * @param {string[]} keys - Known keys.
 */
export function requireExpectations(expected, keys) {
    requireKeys(expected, keys);
    if (Object.values(expected).every((value) => value === undefined)) {
        throw new Error(`Nothing to check: give at least one of ${keys.join(', ')}.`);
    }
}
