/**
 * Permission checking utilities
 */

export function hasPermission(rights, permission) {
  if (!rights || !Array.isArray(rights)) {
    return false;
  }
  return rights.includes(permission);
}

export function hasAnyPermission(rights, permissions) {
  if (!rights || !Array.isArray(rights)) {
    return false;
  }
  return permissions.some(permission => rights.includes(permission));
}

export function hasAllPermissions(rights, permissions) {
  if (!rights || !Array.isArray(rights)) {
    return false;
  }
  return permissions.every(permission => rights.includes(permission));
}

/**
 * Check if user can view a specific feature based on permissions
 */
export function canViewFeature(rights, featureName) {
  // Map feature names to required permissions
  const featurePermissions = {
    'employee-manager': ['Permissions:View', 'UserManager:EditPermissions'],
    'holiday-schedule': ['Permissions:View'],
    'shipping-stats': ['Permissions:View'],
    'csr-stats': ['Permissions:View'],
    'inventory': ['Inventory:View'],
    'reports': ['ItemReports'],
  };

  const requiredPermissions = featurePermissions[featureName] || ['Permissions:View'];
  return hasAnyPermission(rights, requiredPermissions);
}

