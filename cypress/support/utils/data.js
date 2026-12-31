let counter = 0;

/**
 * Builds a unique value.
 * @param {string} prefix - E.g. 'note'.
 * @returns {string} Prefix, time stamp and counter.
 */
export function uniqueName(prefix) {
    counter += 1;
    return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

/**
 * Parses a price like '$1,014.15'.
 * @param {string} text - Price text.
 * @returns {number} Number.
 */
export function toAmount(text) {
    return Number(text.replace(/[^0-9.]/g, ''));
}

/**
 * Compares names alphabetically.
 * @param {string} first - Name.
 * @param {string} second - Name.
 * @returns {number} Sort order.
 */
export function byName(first, second) {
    return first.localeCompare(second);
}

/**
 * Compares prices ascending.
 * @param {string} first - Price text.
 * @param {string} second - Price text.
 * @returns {number} Sort order.
 */
export function byPrice(first, second) {
    return toAmount(first) - toAmount(second);
}
