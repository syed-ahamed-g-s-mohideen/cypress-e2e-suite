/**
 * Accessibility check shared by pages.
 */
class Accessibility {
    /**
     * Fails on critical or serious violations and logs all.
     * @param {object} [options] - Strictness.
     * @param {string[]} [options.knownRules] - Rule ids to skip.
     */
    verifyAccessibility({ knownRules = [] } = {}) {
        const rules = Object.fromEntries(knownRules.map((id) => [id, { enabled: false }]));
        cy.injectAxe();
        cy.checkA11y(null, { includedImpacts: ['critical', 'serious'], rules }, (violations) => {
            violations.forEach(({ id, help, nodes }) => {
                Cypress.log({ name: 'a11y', message: `${id}: ${help} (${nodes.length})` });
            });
            cy.task('log', violations.map(({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map((node) => node.target).join(' ; ')}`).join('\n'));
        });
    }
}

export default new Accessibility();
