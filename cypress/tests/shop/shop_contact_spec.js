import contactPage from '@pages/contactPage/contactPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Shop: contact form', () => {
    const message = {
        'first-name': 'Sample',
        'last-name': 'Person',
        email: 'sample.person@example.com',
        subject: 'Warranty',
        message: 'This is a sample message, long enough for the form to accept it.',
    };

    const refusedCases = [
        {
            description: 'every field is empty',
            values: {},
            errors: {
                'first-name': 'First name is required',
                'last-name': 'Last name is required',
                email: 'Email is required',
                subject: 'Subject is required',
                message: 'Message is required',
            },
        },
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
        contactPage.fill(message);
        contactPage.submit();
        contactPage.verifySent({ email: message.email, message: message.message });
    });

    refusedCases.forEach(({ description, values, errors }) => {
        /**
         * Test Description: Submits a message with a mistake and verifies that only the wrong fields show an error.
         */
        it(`Refuses to send when ${description}`, TEST_TAG_REGRESSION, () => {
            contactPage.fill(values);
            contactPage.submit();
            contactPage.verifyErrors(errors);
            contactPage.verifyNotSent();
        });
    });
});
