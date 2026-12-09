/**
 * RAKT-SETU ROLE-BASED NAVIGATION CONFIGURATION
 * Exact 1:1 mirror of UIComponents.NAV_GROUPS and portal metadata from public/js/components.js.
 */

export const PORTAL_META = {
  DONOR: {
    badgeLabel: 'Donor Portal',
    badgeClass: 'badge-role-donor',
    topbarTitle: 'Donor Hub',
    dashboardPath: '/donor/dashboard',
    profilePath: '/donor/profile',
    loginPath: '/donor/login'
  },
  HOSPITAL: {
    badgeLabel: 'Hospital Portal',
    badgeClass: 'badge-role-hospital',
    topbarTitle: 'Hospital Clinical Portal',
    dashboardPath: '/hospital/dashboard',
    profilePath: '/hospital/profile',
    loginPath: '/hospital/login'
  },
  BLOOD_BANK: {
    badgeLabel: 'Blood Bank Portal',
    badgeClass: 'badge-role-blood-bank',
    topbarTitle: 'Regional Blood Center',
    dashboardPath: '/blood-bank/dashboard',
    profilePath: '/blood-bank/profile',
    loginPath: '/blood-bank/login'
  }
};

export const NAV_GROUPS = {
  DONOR: [
    {
      section: 'Main',
      items: [
        { key: 'dashboard', to: '/donor/dashboard', icon: 'dashboard', label: 'Overview' },
        { key: 'schedule', to: '/donor/schedule-donation', icon: 'calendar', label: 'Schedule Donation' },
        { key: 'appointments', to: '/donor/appointments', icon: 'clipboard', label: 'My Appointments' },
        { key: 'history', to: '/donor/donation-history', icon: 'history', label: 'Donation History' }
      ]
    },
    {
      section: 'Account',
      items: [
        { key: 'profile', to: '/donor/profile', icon: 'user', label: 'My Profile' }
      ]
    }
  ],
  HOSPITAL: [
    {
      section: 'Operations',
      items: [
        { key: 'dashboard', to: '/hospital/dashboard', icon: 'dashboard', label: 'Clinical Cockpit' },
        { key: 'inventory', to: '/hospital/inventory', icon: 'droplet', label: 'Blood Inventory' },
        { key: 'request-blood', to: '/hospital/request-blood', icon: 'clipboard', label: 'Request Blood' },
        { key: 'emergency-requests', to: '/hospital/emergency-requests', icon: 'emergency', label: 'Emergency Tracking', badge: 'Live' }
      ]
    },
    {
      section: 'Network & Resources',
      items: [
        { key: 'emergency-network', to: '/hospital/emergency-network', icon: 'network', label: 'Emergency Network' },
        { key: 'transfers', to: '/hospital/transfers', icon: 'transfer', label: 'Blood Transfers' },
        { key: 'donors', to: '/hospital/donors', icon: 'users', label: 'Authorized Donors' },
        { key: 'request-history', to: '/hospital/request-history', icon: 'history', label: 'Requisition Logs' }
      ]
    },
    {
      section: 'Settings',
      items: [
        { key: 'profile', to: '/hospital/profile', icon: 'building', label: 'Hospital Profile' }
      ]
    }
  ],
  BLOOD_BANK: [
    {
      section: 'Depot Management',
      items: [
        { key: 'dashboard', to: '/blood-bank/dashboard', icon: 'dashboard', label: 'Depot Overview' },
        { key: 'inventory', to: '/blood-bank/inventory', icon: 'flask', label: 'Cold Storage Stock' },
        { key: 'requests', to: '/blood-bank/requests', icon: 'inbox', label: 'Hospital Orders', badge: 'Queue' }
      ]
    },
    {
      section: 'Regional Grid',
      items: [
        { key: 'emergency-network', to: '/blood-bank/emergency-network', icon: 'emergency', label: 'Regional SOS Alert' },
        { key: 'donors', to: '/blood-bank/donors', icon: 'users', label: 'Donor Registry' }
      ]
    },
    {
      section: 'Facility',
      items: [
        { key: 'profile', to: '/blood-bank/profile', icon: 'building', label: 'Facility Profile' }
      ]
    }
  ]
};

export function getMobileNavItems(portalRole) {
  const groups = NAV_GROUPS[portalRole] || [];
  const flattened = groups.flatMap((g) => g.items);
  return flattened.slice(0, 4);
}
