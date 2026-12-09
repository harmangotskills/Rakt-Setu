import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { ConfirmDialogProvider } from '../context/ConfirmDialogContext';
import { AppRoutes } from '../routes/AppRouter';
import ApiClient from '../services/api';

function renderAppAt(initialPath = '/') {
  return render(
    <AuthProvider>
      <ToastProvider>
        <ConfirmDialogProvider>
          <MemoryRouter initialEntries={[initialPath]}>
            <AppRoutes />
          </MemoryRouter>
        </ConfirmDialogProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

describe('Phase 4 — Landing Page & 6 Auth Pages', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    document.body.className = '';
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    document.body.className = '';
  });

  it('renders LandingPage with rs-landing-body class, 6 scroll-spy sections, and removes class on unmount', () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockRejectedValue(new Error('401 Unauthorized'));

    const { unmount } = renderAppAt('/');

    expect(document.body.classList.contains('rs-landing-body')).toBe(true);
    expect(document.getElementById('hero')).toBeInTheDocument();
    expect(document.getElementById('how-it-works')).toBeInTheDocument();
    expect(document.getElementById('impact')).toBeInTheDocument();
    expect(document.getElementById('emergency-requests')).toBeInTheDocument();
    expect(document.getElementById('compatibility')).toBeInTheDocument();
    expect(document.getElementById('portals')).toBeInTheDocument();

    expect(screen.getByText(/ONE DONATION\./i)).toBeInTheDocument();
    expect(screen.getByText(/WHEN EVERY SECOND COUNTS\./i)).toBeInTheDocument();

    unmount();
    expect(document.body.classList.contains('rs-landing-body')).toBe(false);
  });

  it('switches Blood Compatibility Explorer state interactively and toggles mobile nav drawer', async () => {
    const getMeSpy = vi.spyOn(ApiClient.auth, 'getMe').mockRejectedValue(new Error('401 Unauthorized'));

    renderAppAt('/');
    await waitFor(() => {
      expect(getMeSpy).toHaveBeenCalled();
    });

    const clinicalNote = document.getElementById('compat-clinical-note');
    expect(clinicalNote.textContent).toContain('Universal Red Cell Donor');

    const abPosBtn = document.querySelector('button.blood-type-card-btn[data-group="AB+"]');
    expect(abPosBtn).not.toBeNull();
    fireEvent.click(abPosBtn);

    expect(abPosBtn.classList.contains('active')).toBe(true);
    expect(clinicalNote.textContent).toContain('Universal Red Cell Recipient');

    const givePills = document.getElementById('compat-give-pills');
    const receivePills = document.getElementById('compat-receive-pills');
    expect(givePills.querySelectorAll('.compat-badge-pill').length).toBe(1);
    expect(receivePills.querySelectorAll('.compat-badge-pill').length).toBe(8);

    const mobileToggle = document.getElementById('rs-mobile-toggle');
    const mobileDrawer = document.getElementById('rs-mobile-drawer');
    expect(mobileDrawer.classList.contains('open')).toBe(false);
    fireEvent.click(mobileToggle);
    expect(mobileDrawer.classList.contains('open')).toBe(true);
  });

  it('handles Donor Login autofill, expectedRole DONOR, error box, and dashboard redirect', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockRejectedValue(new Error('401 Unauthorized'));
    const loginSpy = vi
      .spyOn(ApiClient.auth, 'login')
      .mockRejectedValueOnce(new Error('Invalid email or password'))
      .mockResolvedValueOnce({
        success: true,
        data: {
          user: {
            _id: 'u-donor',
            name: 'Aarav Sharma',
            email: 'donor@raktsetu.org',
            role: 'DONOR',
          },
        },
      });

    renderAppAt('/donor/login');

    await waitFor(() => {
      expect(document.querySelector('.theme-donor')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Auto Fill' }));
    expect(document.getElementById('login-email').value).toBe('donor@raktsetu.org');
    expect(document.getElementById('login-password').value).toBe('Password@123');

    fireEvent.click(screen.getByRole('button', { name: 'Sign In to Donor Portal' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password');
    });
    expect(loginSpy).toHaveBeenCalledWith('donor@raktsetu.org', 'Password@123', 'DONOR');

    fireEvent.click(screen.getByRole('button', { name: 'Sign In to Donor Portal' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Donor Overview/i })).toBeInTheDocument();
    });
  });

  it('maps Hospital Login to HOSPITAL_STAFF and Blood Bank Login to ADMIN', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockRejectedValue(new Error('401 Unauthorized'));
    const loginSpy = vi
      .spyOn(ApiClient.auth, 'login')
      .mockResolvedValueOnce({
        success: true,
        data: {
          user: {
            _id: 'u-hosp',
            name: 'City Hospital',
            email: 'staff@cityhospital.org',
            role: 'HOSPITAL_STAFF',
          },
        },
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          user: {
            _id: 'u-bb',
            name: 'Patiala Central Depot',
            email: 'admin@raktsetu.org',
            role: 'ADMIN',
          },
        },
      });

    const view1 = renderAppAt('/hospital/login');
    await waitFor(() => {
      expect(document.querySelector('.theme-hospital')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Auto Fill' }));
    expect(document.getElementById('login-email').value).toBe('staff@cityhospital.org');
    fireEvent.click(screen.getByRole('button', { name: 'Sign In to Clinical Cockpit' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Clinical Cockpit/i })).toBeInTheDocument();
    });
    expect(loginSpy).toHaveBeenNthCalledWith(
      1,
      'staff@cityhospital.org',
      'Password@123',
      'HOSPITAL_STAFF'
    );
    view1.unmount();

    renderAppAt('/blood-bank/login');
    await waitFor(() => {
      expect(document.querySelector('.theme-blood-bank')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Auto Fill' }));
    expect(document.getElementById('login-email').value).toBe('admin@raktsetu.org');
    fireEvent.click(screen.getByRole('button', { name: 'Sign In to Depot Console' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Depot Overview/i })).toBeInTheDocument();
    });
    expect(loginSpy).toHaveBeenNthCalledWith(2, 'admin@raktsetu.org', 'Password@123', 'ADMIN');
  });

  it('validates passwords and submits backend role payloads across all 3 signup pages', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockRejectedValue(new Error('401 Unauthorized'));
    const regSpy = vi
      .spyOn(ApiClient.auth, 'register')
      .mockResolvedValueOnce({
        success: true,
        data: {
          user: {
            _id: 'new-donor',
            name: 'Rahul Verma',
            email: 'rahul@example.com',
            role: 'DONOR',
          },
        },
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          user: {
            _id: 'new-hosp',
            name: 'Rajindra Care',
            email: 'ops@rajindra.org',
            role: 'HOSPITAL_STAFF',
          },
        },
      })
      .mockResolvedValueOnce({
        success: true,
        data: {
          user: {
            _id: 'new-bb',
            name: 'Apex Depot',
            email: 'apex@depot.org',
            role: 'ADMIN',
          },
        },
      });

    // 1. Donor Signup
    const view1 = renderAppAt('/donor/signup');
    await waitFor(() => {
      expect(document.getElementById('reg-name')).toBeInTheDocument();
    });
    fireEvent.change(document.getElementById('reg-name'), { target: { value: 'Rahul Verma' } });
    fireEvent.change(document.getElementById('reg-blood'), { target: { value: 'O-' } });
    fireEvent.change(document.getElementById('reg-email'), {
      target: { value: 'rahul@example.com' },
    });
    fireEvent.change(document.getElementById('reg-phone'), {
      target: { value: '+91 98765 00000' },
    });
    fireEvent.change(document.getElementById('reg-area'), { target: { value: 'Urban Estate' } });
    fireEvent.change(document.getElementById('reg-pass'), { target: { value: 'Secret123' } });
    fireEvent.change(document.getElementById('reg-pass-confirm'), {
      target: { value: 'Mismatch123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Complete Donor Registration' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.');
    });
    expect(regSpy).not.toHaveBeenCalled();

    fireEvent.change(document.getElementById('reg-pass-confirm'), {
      target: { value: 'Secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Complete Donor Registration' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Donor Overview/i })).toBeInTheDocument();
    });
    expect(regSpy).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        name: 'Rahul Verma',
        email: 'rahul@example.com',
        role: 'DONOR',
        bloodGroup: 'O-',
      })
    );
    view1.unmount();

    // 2. Hospital Signup
    const view2 = renderAppAt('/hospital/signup');
    await waitFor(() => {
      expect(document.getElementById('reg-hosp-name')).toBeInTheDocument();
    });
    fireEvent.change(document.getElementById('reg-hosp-name'), {
      target: { value: 'Rajindra Care' },
    });
    fireEvent.change(document.getElementById('reg-license'), {
      target: { value: 'PB-NABH-2026-0012' },
    });
    fireEvent.change(document.getElementById('reg-email'), {
      target: { value: 'ops@rajindra.org' },
    });
    fireEvent.change(document.getElementById('reg-phone'), {
      target: { value: '+91 175 220 0001' },
    });
    fireEvent.change(document.getElementById('reg-area'), { target: { value: 'Sangrur Road' } });
    fireEvent.change(document.getElementById('reg-pass'), { target: { value: 'Secret123' } });
    fireEvent.change(document.getElementById('reg-pass-confirm'), {
      target: { value: 'Secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Register Hospital Account' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Clinical Cockpit/i })).toBeInTheDocument();
    });
    expect(regSpy).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        name: 'Rajindra Care',
        hospitalName: 'Rajindra Care',
        role: 'HOSPITAL_STAFF',
        license: 'PB-NABH-2026-0012',
      })
    );
    view2.unmount();

    // 3. Blood Bank Signup
    renderAppAt('/blood-bank/signup');
    await waitFor(() => {
      expect(document.getElementById('reg-bb-name')).toBeInTheDocument();
    });
    fireEvent.change(document.getElementById('reg-bb-name'), {
      target: { value: 'Apex Depot' },
    });
    fireEvent.change(document.getElementById('reg-license'), {
      target: { value: 'FDA-PB-BB-0099' },
    });
    fireEvent.change(document.getElementById('reg-capacity'), {
      target: { value: '2,500 Units' },
    });
    fireEvent.change(document.getElementById('reg-email'), {
      target: { value: 'apex@depot.org' },
    });
    fireEvent.change(document.getElementById('reg-phone'), {
      target: { value: '+91 175 221 0009' },
    });
    fireEvent.change(document.getElementById('reg-area'), { target: { value: 'Rajpura Road' } });
    fireEvent.change(document.getElementById('reg-pass'), { target: { value: 'Secret123' } });
    fireEvent.change(document.getElementById('reg-pass-confirm'), {
      target: { value: 'Secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Register Blood Depot' }));

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Depot Overview/i })).toBeInTheDocument();
    });
    expect(regSpy).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({
        name: 'Apex Depot',
        bloodBankName: 'Apex Depot',
        role: 'ADMIN',
        storageCapacity: '2,500 Units',
      })
    );
  });

  it('redirects already-authenticated users away from login and .html alias routes', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: {
        user: {
          _id: 'auth-donor',
          name: 'Aarav Sharma',
          email: 'donor@raktsetu.org',
          role: 'DONOR',
        },
      },
    });

    renderAppAt('/donor/login.html');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Donor Overview/i })).toBeInTheDocument();
    });
  });
});
