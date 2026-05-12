const router = require('express').Router();
const { listPolicies, createPolicy, updatePolicy, deletePolicy } = require('../controllers/policyController');
const { authMiddleware, adminOnly } = require('../middleware/auth');

router.use(authMiddleware, adminOnly);
router.get('/', listPolicies);
router.post('/', createPolicy);
router.put('/:id', updatePolicy);
router.delete('/:id', deletePolicy);

module.exports = router;
