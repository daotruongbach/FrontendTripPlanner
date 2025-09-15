// Role constants matching Django backend
export const ROLES = {
  USER: 1,
  STAFF: 2,
  ADMIN: 3
};

export const ROLE_NAMES = {
  [ROLES.USER]: "User",
  [ROLES.STAFF]: "Nhân viên", 
  [ROLES.ADMIN]: "Admin"
};

// Helper functions for role checking
export const hasRoleAtLeast = (userRole, requiredRole) => {
  return parseInt(userRole) >= parseInt(requiredRole);
};

export const isStaff = (user) => {
  return user && hasRoleAtLeast(user.role, ROLES.STAFF);
};

export const isAdmin = (user) => {
  return user && hasRoleAtLeast(user.role, ROLES.ADMIN);
};

export const isStaffOrAdmin = (user) => {
  return isStaff(user);
};

export const getRoleName = (role) => {
  return ROLE_NAMES[role] || "Unknown";
};

export const getRoleBadgeColor = (role) => {
  switch (parseInt(role)) {
    case ROLES.ADMIN:
      return { backgroundColor: '#dc2626', color: 'white' };
    case ROLES.STAFF:
      return { backgroundColor: '#059669', color: 'white' };
    case ROLES.USER:
    default:
      return { backgroundColor: '#64748b', color: 'white' };
  }
};