import downloadPage from '@pages/downloadPage/downloadPage';
import uploadPage from '@pages/uploadPage/uploadPage';
import { uniqueName } from '@utils/data';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Files: upload and download', () => {
    /**
     * Test Description: a round trip keeps the text.
     */
    it('Gives back the file that was uploaded', TEST_TAG_SMOKE, () => {
        const fileName = `${uniqueName('sample')}.txt`;
        const contents = 'Sample text';

        uploadPage.open();
        uploadPage.configureUpload({ fileName, contents });
        uploadPage.checkUpload({ uploaded: fileName });

        downloadPage.open();
        downloadPage.checkDownload({ fileName, contents });
    });

    /**
     * Test Description: picking a file sends nothing.
     */
    it('Uploads nothing until Upload is pressed', TEST_TAG_REGRESSION, () => {
        uploadPage.open();
        uploadPage.configureUpload({ fileName: `${uniqueName('unsent')}.txt`, contents: 'Sample text', submit: false });
        uploadPage.checkUpload({ uploaded: false });
    });
});
