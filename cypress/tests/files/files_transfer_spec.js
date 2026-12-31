import downloadPage from '@pages/downloadPage/downloadPage';
import uploadPage from '@pages/uploadPage/uploadPage';
import { uniqueName } from '@utils/data';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Files: upload and download', () => {
    /**
     * Test Description: Uploads a file, then downloads it and verifies the text is unchanged.
     */
    it('Gives back the file that was uploaded', TEST_TAG_SMOKE, () => {
        const fileName = `${uniqueName('sample')}.txt`;
        const contents = 'Sample text';

        // --- Step 1: Upload ---
        uploadPage.open();
        uploadPage.configureUpload({ fileName, contents });
        uploadPage.checkUpload({ uploaded: fileName });

        // --- Step 2: Download the same file ---
        downloadPage.open();
        downloadPage.checkDownload({ fileName, contents });
    });

    /**
     * Test Description: Picks a file without pressing Upload and verifies that nothing is sent.
     */
    it('Uploads nothing until Upload is pressed', TEST_TAG_REGRESSION, () => {
        uploadPage.open();
        uploadPage.configureUpload({ fileName: `${uniqueName('unsent')}.txt`, contents: 'Sample text', submit: false });
        uploadPage.checkUpload({ uploaded: false });
    });
});
