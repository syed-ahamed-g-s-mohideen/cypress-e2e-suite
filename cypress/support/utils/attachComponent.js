/**
 * Copies a component's methods onto a page.
 * @param {object} page - Target.
 * @param {object} component - Source.
 */
export function attachComponent(page, component) {
    Object.getOwnPropertyNames(Object.getPrototypeOf(component))
        .filter((name) => name !== 'constructor')
        .forEach((name) => {
            if (name in page) throw new Error(`${page.constructor.name} already has a method named ${name}.`);
            page[name] = component[name].bind(component);
        });
}
