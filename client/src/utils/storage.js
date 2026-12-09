/**
 * RAKT-SETU STORAGE & PREFERENCES UTILITY (DATABASE-FIRST)
 * MongoDB is the authoritative single source of truth for all persistent business data.
 * Purges legacy client-side auth/business keys and limits localStorage strictly to non-sensitive UI preferences.
 */

const LEGACY_STORAGE_KEYS = [
  'rs_users_store',
  'rs_donors_store',
  'rs_hospitals_store',
  'rs_blood_banks_store',
  'rs_requests_store',
  'rs_appointments_store',
  'rs_transfers_store',
  'rs_active_session_token',
  'rs_jwt_token',
  'rs_data_version'
];

export function purgeLegacyStorage() {
  try {
    if (typeof localStorage !== 'undefined') {
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    }
    if (typeof sessionStorage !== 'undefined') {
      LEGACY_STORAGE_KEYS.forEach((key) => sessionStorage.removeItem(key));
    }
  } catch (e) {
    // Ignore storage access errors in restricted contexts
  }
}

export function getPreference(key, defaultValue = null) {
  try {
    if (typeof localStorage !== 'undefined') {
      const item = localStorage.getItem(`rs_pref_${key}`);
      return item ? JSON.parse(item) : defaultValue;
    }
  } catch (e) {
    // Ignore malformed preference JSON
  }
  return defaultValue;
}

export function setPreference(key, value) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`rs_pref_${key}`, JSON.stringify(value));
      return true;
    }
  } catch (e) {
    // Ignore storage quota errors
  }
  return false;
}
