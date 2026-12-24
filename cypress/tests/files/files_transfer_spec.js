import downloadPage from '@pages/downloadPage/downloadPage';
import uploadPage from '@pages/uploadPage/uploadPage';
import { uniqueName } from '@utils/data';
import { TEST_TAG_SMOKE } from '@utils/tags';

describe('Files: upload and download', () => {
    /**
     * Test Description: Uploads a file, then downloads it and verifies the text is unchanged.
     */
    it('Gives back the file that was uploaded', TEST_TAG_SMOKE, () => {
        const fileName = `${uniqueName('sample')}.txt`;
        const contents = 'Sample text';

        // --- Step 1: Upload ---
        uploadPage.open();
        uploadPage.upload(fileName, contents);
        uploadPage.verifyUploaded(fileName);

        // --- Step 2: Download the same file ---
        downloadPage.open();
        downloadPage.verifyDownload(fileName, contents);
    });
});
