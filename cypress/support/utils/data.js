let counter = 0;

/**
 * Builds a value no earlier run or test used, so tests never depend on each other's data.
 * @param {string} prefix - What the value is for, e.g. 'note'.
 * @returns {string} The prefix, a time stamp and a counter.
 */
export function uniqueName(prefix) {
    counter += 1;
    return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

/**
 * Reads a price such as '$1,014.15' as a number.
 * @param {string} text - The price as shown.
 * @returns {number} The amount.
 */
export function toAmount(text) {
    return Number(text.replace(/[^0-9.]/g, ''));
}

/**
 * Puts two names in alphabetical order.
 * @param {string} first - One name.
 * @param {string} second - The other.
 * @returns {number} Negative when the first stands before the second.
 */
export function byName(first, second) {
    return first.localeCompare(second);
}

/**
 * Puts two prices in rising order.
 * @param {string} first - One price as shown.
 * @param {string} second - The other.
 * @returns {number} Negative when the first is lower.
 */
export function byPrice(first, second) {
    return toAmount(first) - toAmount(second);
}
