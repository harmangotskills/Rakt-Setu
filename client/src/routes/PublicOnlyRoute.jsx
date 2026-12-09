import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { AuthLoadingFallback } from '../components/AuthLoadingFallback';
import { getDashboardPathForRole } from '../utils/session';

/**
 * Mirrors Guard.redirectIfAuthenticated(): redirects already-authenticated users
 * away from login/signup routes to their assigned portal dashboard.
 */
export function PublicOnlyRoute({ children }) {
  const { session, loading, isAuthenticated } = useAuth();

  if (loading) {
    return <AuthLoadingFallback />;
  }

  if (isAuthenticated && session?.role) {
    return <Navigate to={getDashboardPathForRole(session.role)} replace />;
  }

  return children || <Outlet />;
}
