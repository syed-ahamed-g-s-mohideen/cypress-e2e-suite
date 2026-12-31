/**
 * Refuses an option value a method does not know.
 * @param {string} option - Name of the option.
 * @param {string} value - What was given.
 * @param {string[]} choices - What the method accepts.
 */
export function requireChoice(option, value, choices) {
    if (!choices.includes(value)) {
        throw new Error(`Invalid ${option} "${value}". Valid values: ${choices.join(', ')}.`);
    }
}

/**
 * Refuses an options object with a key the method does not know, which would otherwise be ignored in silence.
 * @param {object} options - What the method was given.
 * @param {string[]} keys - The keys it knows.
 */
export function requireKeys(options, keys) {
    Object.keys(options).forEach((key) => requireChoice('option', key, keys));
}

/**
 * Refuses an expectation with an unknown key or nothing in it, which would pass without checking anything.
 * @param {object} expected - What a check method was given.
 * @param {string[]} keys - The keys it can check.
 */
export function requireExpectations(expected, keys) {
    requireKeys(expected, keys);
    if (Object.values(expected).every((value) => value === undefined)) {
        throw new Error(`Nothing to check: give at least one of ${keys.join(', ')}.`);
    }
}
