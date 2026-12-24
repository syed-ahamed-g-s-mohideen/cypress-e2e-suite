/**
 * Accessibility checks shared by every page.
 */
class Accessibility {
    /**
     * Verifies that the page breaks no rule of the given impact. Every breach is written to the Cypress log.
     * @param {object} [options] - How strict the check is.
     * @param {string[]} [options.impacts] - Impacts that fail the test.
     * @param {string[]} [options.knownRules] - Rule ids the page is known to break, left out of the check.
     */
    verifyAccessibility({ impacts = ['critical'], knownRules = [] } = {}) {
        const rules = Object.fromEntries(knownRules.map((id) => [id, { enabled: false }]));
        cy.injectAxe();
        cy.checkA11y(null, { includedImpacts: impacts, rules }, (violations) => {
            violations.forEach(({ id, help, nodes }) => {
                Cypress.log({ name: 'a11y', message: `${id}: ${help} (${nodes.length})` });
            });
            cy.task('log', violations.map(({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map((node) => node.target).join(' ; ')}`).join('\n'));
        });
    }
}

export default new Accessibility();
