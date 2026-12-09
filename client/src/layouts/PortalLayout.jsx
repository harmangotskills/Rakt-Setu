import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { useAuth } from '../hooks/useAuth';
import { useConfirmDialog } from '../hooks/useConfirmDialog';
import { PORTAL_META } from '../utils/navigation';

export function PortalLayout({
  portalRole = 'DONOR',
  activePageKey,
  pageTitle = 'Overview',
  contentStyle,
  children
}) {
  const { session, logout } = useAuth();
  const { showConfirmDialog } = useConfirmDialog();
  const navigate = useNavigate();

  const handleLogoutClick = useCallback(() => {
    const loginPath = PORTAL_META[portalRole]?.loginPath || '/donor/login';
    showConfirmDialog({
      title: 'Sign Out',
      message: 'Are you sure you want to end your current session?',
      confirmText: 'Sign Out',
      onConfirm: async () => {
        await logout();
        navigate(loginPath, { replace: true });
      }
    });
  }, [portalRole, showConfirmDialog, logout, navigate]);

  return (
    <div className="app-layout">
      <Sidebar
        portalRole={portalRole}
        activePageKey={activePageKey}
        session={session}
        onLogoutClick={handleLogoutClick}
      />

      <div className="app-main">
        <Topbar
          portalRole={portalRole}
          pageTitle={pageTitle}
          session={session}
          onLogoutClick={handleLogoutClick}
        />

        <main className="app-content animate-fade-in" style={contentStyle}>
          {children}
        </main>

        <MobileBottomNav portalRole={portalRole} activePageKey={activePageKey} />
      </div>
    </div>
  );
}
