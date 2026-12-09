import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { AuthLoadingFallback } from '../components/AuthLoadingFallback';
import { getDashboardPathForRole, getLoginPathForRole, mapServerRoleToPortalRole } from '../utils/session';

/**
 * Enforces authenticated HttpOnly cookie session & role isolation.
 * SUPER_ADMIN preserves universal oversight across all portals.
 */
export function ProtectedRoute({ requiredRole, loginRedirectPath, children }) {
  const { session, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return <AuthLoadingFallback />;
  }

  const targetLogin = loginRedirectPath || getLoginPathForRole(requiredRole);

  if (!isAuthenticated) {
    return (
      <Navigate
        to={`${targetLogin}?auth_redirect=true`}
        replace
        state={{ from: location }}
      />
    );
  }

  const normalizedRequired = mapServerRoleToPortalRole(requiredRole);
  const isSuperAdmin =
    session.role === 'SUPER_ADMIN' || session.actualRole === 'SUPER_ADMIN';

  if (normalizedRequired && session.role !== normalizedRequired && !isSuperAdmin) {
    return <Navigate to={getDashboardPathForRole(session.role)} replace />;
  }

  return children || <Outlet />;
}
