const router = require('express').Router();
const { verifyCredentials, getProfile } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/auth');

router.post('/verify', verifyCredentials);
router.get('/me', authMiddleware, getProfile);

module.exports = router;
