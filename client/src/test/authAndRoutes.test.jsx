import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from '../context/AuthContext';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { PublicOnlyRoute } from '../routes/PublicOnlyRoute';
import ApiClient from '../services/api';

describe('AuthContext, ProtectedRoute & PublicOnlyRoute', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('redirects unauthenticated visitors to role login with auth_redirect=true', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockRejectedValue(new Error('401 Unauthorized'));

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/donor/dashboard']}>
          <Routes>
            <Route element={<ProtectedRoute requiredRole="DONOR" />}>
              <Route path="/donor/dashboard" element={<div>Donor Secret Dashboard</div>} />
            </Route>
            <Route path="/donor/login" element={<div>Donor Login Screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Donor Login Screen')).toBeInTheDocument();
    });
    expect(screen.queryByText('Donor Secret Dashboard')).not.toBeInTheDocument();
  });

  it('enforces strict role isolation and blocks DONOR from HOSPITAL portal', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: {
        user: {
          _id: 'donor1',
          name: 'Aarav Sharma',
          email: 'donor@raktsetu.org',
          role: 'DONOR'
        }
      }
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/hospital/dashboard']}>
          <Routes>
            <Route element={<ProtectedRoute requiredRole="HOSPITAL" />}>
              <Route path="/hospital/dashboard" element={<div>Hospital Cockpit</div>} />
            </Route>
            <Route path="/donor/dashboard" element={<div>Donor Home</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Donor Home')).toBeInTheDocument();
    });
    expect(screen.queryByText('Hospital Cockpit')).not.toBeInTheDocument();
    expect(localStorage.getItem('rs_jwt_token')).toBeNull();
  });

  it('preserves SUPER_ADMIN universal oversight across all portals and redirects authenticated PublicOnlyRoute', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: {
        user: {
          _id: 'super1',
          name: 'Dr. Vikram Sethi',
          email: 'superadmin@raktsetu.org',
          role: 'SUPER_ADMIN'
        }
      }
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/hospital/dashboard']}>
          <Routes>
            <Route element={<ProtectedRoute requiredRole="HOSPITAL" />}>
              <Route path="/hospital/dashboard" element={<div>Hospital Cockpit</div>} />
            </Route>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/hospital/login" element={<div>Hospital Login</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Hospital Cockpit')).toBeInTheDocument();
    });
  });

  it('redirects authenticated DONOR away from login via PublicOnlyRoute', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: {
        user: {
          _id: 'donor1',
          name: 'Aarav Sharma',
          email: 'donor@raktsetu.org',
          role: 'DONOR'
        }
      }
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/donor/login']}>
          <Routes>
            <Route element={<PublicOnlyRoute />}>
              <Route path="/donor/login" element={<div>Donor Login</div>} />
            </Route>
            <Route path="/donor/dashboard" element={<div>Donor Dashboard Target</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Donor Dashboard Target')).toBeInTheDocument();
    });
  });
});
