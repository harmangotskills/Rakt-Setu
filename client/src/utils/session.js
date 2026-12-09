/**
 * RAKT-SETU ROLE & SESSION NORMALIZATION HELPERS
 * Preserves exact role-to-portal mappings between backend (DONOR, HOSPITAL_STAFF, ADMIN, SUPER_ADMIN)
 * and frontend portals (DONOR, HOSPITAL, BLOOD_BANK, SUPER_ADMIN).
 */

export function mapPortalRoleToServerRole(role) {
  if (!role) return role;
  const upper = String(role).toUpperCase();
  if (upper === 'HOSPITAL') return 'HOSPITAL_STAFF';
  if (upper === 'BLOOD_BANK') return 'ADMIN';
  return upper;
}

export function mapServerRoleToPortalRole(role) {
  if (!role) return null;
  const upper = String(role).toUpperCase();
  if (upper === 'HOSPITAL_STAFF') return 'HOSPITAL';
  if (upper === 'ADMIN') return 'BLOOD_BANK';
  return upper;
}

export function normalizeUserSession(user) {
  if (!user) return null;
  const actualRole = user.role;
  const portalRole = mapServerRoleToPortalRole(actualRole);
  const isDonorOrSuper = actualRole === 'DONOR' || actualRole === 'SUPER_ADMIN';

  return {
    userId: user._id || user.id,
    email: user.email,
    role: portalRole,
    actualRole,
    name: user.name,
    facilityId: isDonorOrSuper ? null : (user.hospitalId || user.bloodBankId || null),
    facilityName: isDonorOrSuper ? null : (user.hospitalName || user.bloodBankName || null),
    bloodGroup: user.bloodGroup || null,
    profilePhoto: user.profilePhoto || null,
    loginTimestamp: new Date().toISOString()
  };
}

export function getDashboardPathForRole(role) {
  const portalRole = mapServerRoleToPortalRole(role);
  if (portalRole === 'DONOR') return '/donor/dashboard';
  if (portalRole === 'HOSPITAL') return '/hospital/dashboard';
  if (portalRole === 'BLOOD_BANK' || portalRole === 'SUPER_ADMIN') return '/blood-bank/dashboard';
  return '/';
}

export function getLoginPathForRole(role) {
  const portalRole = mapServerRoleToPortalRole(role);
  if (portalRole === 'HOSPITAL') return '/hospital/login';
  if (portalRole === 'BLOOD_BANK') return '/blood-bank/login';
  return '/donor/login';
}
