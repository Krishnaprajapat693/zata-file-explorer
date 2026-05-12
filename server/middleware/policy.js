const { evaluatePolicy } = require('../utils/policyEngine');

/**
 * Middleware factory to check if user has a specific permission.
 * Admins bypass all checks.
 * 
 * @param {string} action - The S3 action to check (e.g., 's3:PutObject')
 * @param {Function} resourceFn - Function that takes (req) and returns the resource ARN string
 * @returns Express middleware
 */
const checkPermission = (action, resourceFn) => {
  return (req, res, next) => {
    // Admins have full access
    if (req.user.role === 'admin') {
      return next();
    }

    const resource = typeof resourceFn === 'function'
      ? resourceFn(req)
      : resourceFn || '*';

    const policies = req.user.policies || [];
    const isAllowed = evaluatePolicy(policies, action, resource);

    if (!isAllowed) {
      return res.status(403).json({
        success: false,
        message: `Permission denied. Required: ${action} on ${resource}`,
      });
    }

    next();
  };
};

module.exports = { checkPermission };
