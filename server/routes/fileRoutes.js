const router = require('express').Router();
const { listFiles, uploadFile, downloadFile, deleteFile, createFolder, upload } = require('../controllers/fileController');
const { authMiddleware } = require('../middleware/auth');
const { checkPermission } = require('../middleware/policy');

router.use(authMiddleware);

const bucketResource = (req) => `arn:aws:s3:::${req.params.bucket}/*`;

router.get('/:bucket', checkPermission('s3:ListBucket', bucketResource), listFiles);
router.post('/:bucket/upload', checkPermission('s3:PutObject', bucketResource), upload.single('file'), uploadFile);
router.get('/:bucket/download', checkPermission('s3:GetObject', bucketResource), downloadFile);
router.delete('/:bucket', checkPermission('s3:DeleteObject', bucketResource), deleteFile);
router.post('/:bucket/folder', checkPermission('s3:PutObject', bucketResource), createFolder);

module.exports = router;
