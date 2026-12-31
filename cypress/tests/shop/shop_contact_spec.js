import contactPage from '@pages/contactPage/contactPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Shop: contact form', () => {
    const message = {
        firstName: 'Sample',
        lastName: 'Person',
        email: 'sample.person@example.com',
        subject: 'Warranty',
        message: 'This is a sample message, long enough for the form to accept it.',
    };

    const REQUIRED = {
        firstName: 'First name is required',
        lastName: 'Last name is required',
        email: 'Email is required',
        subject: 'Subject is required',
        message: 'Message is required',
    };

    const refusedCases = [
        { description: 'every field is empty', values: {}, errors: REQUIRED },
        {
            description: 'the email is not an email',
            values: { ...message, email: 'not-an-email' },
            errors: { email: 'Email format is invalid' },
        },
        {
            description: 'the message is too short',
            values: { ...message, message: 'Too short' },
            errors: { message: 'Message must be minimal 50 characters' },
        },
        {
            description: 'the message is one character short',
            values: { ...message, message: 'a'.repeat(49) },
            errors: { message: 'Message must be minimal 50 characters' },
        },
        {
            description: 'only the first name is missing',
            values: { ...message, firstName: '' },
            errors: { firstName: REQUIRED.firstName },
        },
    ];

    /**
     * Keeps messages from reaching the site and opens the form before each test.
     */
    beforeEach('Open the form', () => {
        contactPage.stubSend();
        contactPage.open();
    });

    /**
     * Test Description: Sends a complete message and verifies what the form sent and the confirmation.
     */
    it('Sends a complete message', TEST_TAG_SMOKE, () => {
        contactPage.configureContactForm({ ...message, submit: true });
        contactPage.checkContactForm({
            sent: { name: 'Sample Person', email: message.email, subject: 'warranty', message: message.message },
        });
    });

    /**
     * Test Description: Sends a message of exactly the shortest length the form accepts.
     */
    it('Sends a message of exactly 50 characters', TEST_TAG_REGRESSION, () => {
        const shortest = 'a'.repeat(50);

        contactPage.configureContactForm({ ...message, message: shortest, submit: true });
        contactPage.checkContactForm({ sent: { message: shortest } });
    });

    refusedCases.forEach(({ description, values, errors }) => {
        /**
         * Test Description: Submits a message with a mistake and verifies that only the wrong fields show an error.
         */
        it(`Refuses to send when ${description}`, TEST_TAG_REGRESSION, () => {
            contactPage.configureContactForm({ ...values, submit: true });
            contactPage.checkContactForm({ errors, sent: false });
        });
    });
});
