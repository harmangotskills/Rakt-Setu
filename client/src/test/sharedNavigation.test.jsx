import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { UserProfileCard } from '../components/UserProfileCard';

describe('Shared Navigation, Sidebar, Topbar & MobileBottomNav', () => {
  it('renders DONOR sidebar with isolated donor identity and never leaks hospital metadata', () => {
    const donorSession = {
      userId: 'u1',
      name: 'Aarav Sharma',
      email: 'donor@raktsetu.org',
      role: 'DONOR',
      actualRole: 'DONOR',
      bloodGroup: 'O+',
      facilityName: null
    };

    const { container } = render(
      <MemoryRouter initialEntries={['/donor/dashboard']}>
        <Sidebar
          portalRole="DONOR"
          activePageKey="dashboard"
          session={donorSession}
          onLogoutClick={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Donor Portal')).toBeInTheDocument();
    expect(screen.getByText('Aarav Sharma')).toBeInTheDocument();
    expect(screen.getByText('donor@raktsetu.org')).toBeInTheDocument();
    expect(screen.getByText('Verified Donor • O+')).toBeInTheDocument();
    expect(container.textContent).not.toContain('Government Rajindra Hospital');
    expect(container.textContent).not.toContain('staff@cityhospital.org');

    const overviewLink = screen.getByText('Overview').closest('a');
    expect(overviewLink).toHaveClass('sidebar-link', 'active');
  });

  it('renders HOSPITAL sidebar navigation with facility affiliation and Live badge', () => {
    const hospitalSession = {
      userId: 'u2',
      name: 'Dr. Manpreet Kaur',
      email: 'staff@cityhospital.org',
      role: 'HOSPITAL',
      actualRole: 'HOSPITAL_STAFF',
      facilityName: 'Government Rajindra Hospital, Patiala'
    };

    render(
      <MemoryRouter initialEntries={['/hospital/inventory']}>
        <Sidebar
          portalRole="HOSPITAL"
          activePageKey="inventory"
          session={hospitalSession}
          onLogoutClick={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Hospital Portal')).toBeInTheDocument();
    expect(screen.getByText('Government Rajindra Hospital, Patiala')).toBeInTheDocument();
    expect(screen.getByText('Hospital Staff')).toBeInTheDocument();
    expect(screen.getByText('Live')).toHaveClass('sidebar-link-badge');

    const invLink = screen.getByText('Blood Inventory').closest('a');
    expect(invLink).toHaveClass('active');
  });

  it('renders BLOOD_BANK sidebar navigation with depot identity and Queue badge', () => {
    const bankSession = {
      userId: 'u3',
      name: 'Gurpreet Singh',
      email: 'admin@raktsetu.org',
      role: 'BLOOD_BANK',
      actualRole: 'ADMIN',
      facilityName: 'Patiala Central Blood Centre'
    };

    render(
      <MemoryRouter initialEntries={['/blood-bank/requests']}>
        <Sidebar
          portalRole="BLOOD_BANK"
          activePageKey="requests"
          session={bankSession}
          onLogoutClick={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Blood Bank Portal')).toBeInTheDocument();
    expect(screen.getByText('Patiala Central Blood Centre')).toBeInTheDocument();
    expect(screen.getByText('Blood Bank Admin')).toBeInTheDocument();
    expect(screen.getByText('Queue')).toHaveClass('sidebar-link-badge');
    expect(screen.getByText('Hospital Orders').closest('a')).toHaveClass('active');
  });

  it('preserves SUPER_ADMIN universal identity badge in UserProfileCard and Topbar', () => {
    const superSession = {
      userId: 'u0',
      name: 'Dr. Vikram Sethi',
      email: 'superadmin@raktsetu.org',
      role: 'SUPER_ADMIN',
      actualRole: 'SUPER_ADMIN'
    };

    const onLogout = vi.fn();
    render(
      <MemoryRouter>
        <UserProfileCard portalRole="HOSPITAL" session={superSession} />
        <Topbar
          portalRole="HOSPITAL"
          pageTitle="Clinical Cockpit"
          session={superSession}
          onLogoutClick={onLogout}
        />
      </MemoryRouter>
    );

    expect(screen.getAllByText('SUPER ADMIN')).toHaveLength(2);
    expect(screen.getByText('Hospital Clinical Portal')).toBeInTheDocument();
    expect(screen.getByText('Clinical Cockpit')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sign Out' }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it('renders MobileBottomNav with 5 items and highlights active route', () => {
    const { container } = render(
      <MemoryRouter>
        <MobileBottomNav portalRole="DONOR" activePageKey="profile" />
      </MemoryRouter>
    );

    const links = container.querySelectorAll('.mobile-nav-item');
    expect(links).toHaveLength(5);
    const profileLink = screen.getByText('Profile').closest('a');
    expect(profileLink).toHaveClass('mobile-nav-item', 'active');
  });
});
