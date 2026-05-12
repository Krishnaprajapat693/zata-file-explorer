const router = require('express').Router();
const { listBuckets, createBucket, deleteBucket } = require('../controllers/bucketController');
const { authMiddleware, adminOnly } = require('../middleware/auth');
const { checkPermission } = require('../middleware/policy');

router.use(authMiddleware);
router.get('/', checkPermission('s3:ListAllMyBuckets', '*'), listBuckets);
router.post('/', adminOnly, createBucket);
router.delete('/:name', adminOnly, deleteBucket);

module.exports = router;
