/**
 * Evaluate whether an action on a resource is allowed by a set of policies.
 * Follows AWS IAM evaluation logic:
 *   - Default: DENY
 *   - Explicit Allow grants access
 *   - Explicit Deny always wins
 * 
 * @param {Array} policies - Array of policy documents with statements
 * @param {string} action - e.g., 's3:GetObject'
 * @param {string} resource - e.g., 'arn:aws:s3:::my-bucket/file.txt'
 * @returns {boolean}
 */
const evaluatePolicy = (policies, action, resource) => {
  let allowed = false;
  let denied = false;

  for (const policy of policies) {
    for (const statement of policy.statements) {
      const actionMatch = statement.actions.some(a => matchGlob(a, action));
      const resourceMatch = statement.resources.some(r => matchGlob(r, resource));

      if (actionMatch && resourceMatch) {
        if (statement.effect === 'Deny') {
          denied = true;
        } else if (statement.effect === 'Allow') {
          allowed = true;
        }
      }
    }
  }

  // Explicit Deny always trumps
  if (denied) return false;
  return allowed;
};

/**
 * Simple glob matcher supporting '*' wildcard.
 * e.g., 's3:*' matches 's3:GetObject'
 * e.g., 'arn:aws:s3:::bucket/*' matches 'arn:aws:s3:::bucket/folder/file.txt'
 */
const matchGlob = (pattern, value) => {
  if (pattern === '*') return true;
  const escaped = pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp('^' + escaped.replace(/\*/g, '.*') + '$');
  return regex.test(value);
};

/**
 * Get all effective permissions from user's policies.
 * Returns an object { allowed: Set, denied: Set } of action strings.
 */
const getEffectivePermissions = (policies) => {
  const allowed = new Set();
  const denied = new Set();

  for (const policy of policies) {
    for (const statement of policy.statements) {
      for (const action of statement.actions) {
        if (statement.effect === 'Allow') {
          allowed.add(action);
        } else if (statement.effect === 'Deny') {
          denied.add(action);
        }
      }
    }
  }

  return {
    allowed: [...allowed].filter(a => !denied.has(a)),
    denied: [...denied],
  };
};

module.exports = { evaluatePolicy, matchGlob, getEffectivePermissions };
