import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';
import { LandingPage } from '../pages/public/LandingPage';
import { DonorLoginPage } from '../pages/auth/DonorLoginPage';
import { DonorSignupPage } from '../pages/auth/DonorSignupPage';
import { HospitalLoginPage } from '../pages/auth/HospitalLoginPage';
import { HospitalSignupPage } from '../pages/auth/HospitalSignupPage';
import { BloodBankLoginPage } from '../pages/auth/BloodBankLoginPage';
import { BloodBankSignupPage } from '../pages/auth/BloodBankSignupPage';
import { DonorDashboardPage } from '../pages/donor/DonorDashboardPage';
import { ScheduleDonationPage } from '../pages/donor/ScheduleDonationPage';
import { DonorAppointmentsPage } from '../pages/donor/DonorAppointmentsPage';
import { DonationHistoryPage } from '../pages/donor/DonationHistoryPage';
import { DonorProfilePage } from '../pages/donor/DonorProfilePage';
import { HospitalDashboardPage } from '../pages/hospital/HospitalDashboardPage';
import { HospitalInventoryPage } from '../pages/hospital/HospitalInventoryPage';
import { RequestBloodPage } from '../pages/hospital/RequestBloodPage';
import { EmergencyRequestsPage } from '../pages/hospital/EmergencyRequestsPage';
import { HospitalNetworkPage } from '../pages/hospital/HospitalNetworkPage';
import { HospitalTransfersPage } from '../pages/hospital/HospitalTransfersPage';
import { HospitalDonorsPage } from '../pages/hospital/HospitalDonorsPage';
import { RequestHistoryPage } from '../pages/hospital/RequestHistoryPage';
import { HospitalProfilePage } from '../pages/hospital/HospitalProfilePage';
import { BloodBankDashboardPage } from '../pages/blood-bank/BloodBankDashboardPage';
import { BloodBankInventoryPage } from '../pages/blood-bank/BloodBankInventoryPage';
import { BloodBankRequestsPage } from '../pages/blood-bank/BloodBankRequestsPage';
import { BloodBankNetworkPage } from '../pages/blood-bank/BloodBankNetworkPage';
import { BloodBankDonorsPage } from '../pages/blood-bank/BloodBankDonorsPage';
import { BloodBankProfilePage } from '../pages/blood-bank/BloodBankProfilePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/index.html" element={<Navigate to="/" replace />} />

      <Route element={<PublicOnlyRoute />}>
        <Route path="/donor/login" element={<DonorLoginPage />} />
        <Route path="/donor/login.html" element={<Navigate to="/donor/login" replace />} />
        <Route path="/donor/signup" element={<DonorSignupPage />} />
        <Route path="/donor/signup.html" element={<Navigate to="/donor/signup" replace />} />

        <Route path="/hospital/login" element={<HospitalLoginPage />} />
        <Route path="/hospital/login.html" element={<Navigate to="/hospital/login" replace />} />
        <Route path="/hospital/signup" element={<HospitalSignupPage />} />
        <Route path="/hospital/signup.html" element={<Navigate to="/hospital/signup" replace />} />

        <Route path="/blood-bank/login" element={<BloodBankLoginPage />} />
        <Route
          path="/blood-bank/login.html"
          element={<Navigate to="/blood-bank/login" replace />}
        />
        <Route path="/blood-bank/signup" element={<BloodBankSignupPage />} />
        <Route
          path="/blood-bank/signup.html"
          element={<Navigate to="/blood-bank/signup" replace />}
        />
      </Route>

      <Route element={<ProtectedRoute requiredRole="DONOR" />}>
        <Route path="/donor/dashboard" element={<DonorDashboardPage />} />
        <Route path="/donor/dashboard.html" element={<Navigate to="/donor/dashboard" replace />} />
        <Route path="/donor/schedule-donation" element={<ScheduleDonationPage />} />
        <Route
          path="/donor/schedule-donation.html"
          element={<Navigate to="/donor/schedule-donation" replace />}
        />
        <Route path="/donor/appointments" element={<DonorAppointmentsPage />} />
        <Route
          path="/donor/appointments.html"
          element={<Navigate to="/donor/appointments" replace />}
        />
        <Route path="/donor/donation-history" element={<DonationHistoryPage />} />
        <Route
          path="/donor/donation-history.html"
          element={<Navigate to="/donor/donation-history" replace />}
        />
        <Route path="/donor/profile" element={<DonorProfilePage />} />
        <Route path="/donor/profile.html" element={<Navigate to="/donor/profile" replace />} />
        <Route path="/donor/find-blood" element={<Navigate to="/donor/dashboard" replace />} />
        <Route
          path="/donor/find-blood.html"
          element={<Navigate to="/donor/dashboard" replace />}
        />
      </Route>

      <Route element={<ProtectedRoute requiredRole="HOSPITAL" />}>
        <Route path="/hospital/dashboard" element={<HospitalDashboardPage />} />
        <Route
          path="/hospital/dashboard.html"
          element={<Navigate to="/hospital/dashboard" replace />}
        />
        <Route path="/hospital/inventory" element={<HospitalInventoryPage />} />
        <Route
          path="/hospital/inventory.html"
          element={<Navigate to="/hospital/inventory" replace />}
        />
        <Route path="/hospital/request-blood" element={<RequestBloodPage />} />
        <Route
          path="/hospital/request-blood.html"
          element={<Navigate to="/hospital/request-blood" replace />}
        />
        <Route path="/hospital/emergency-requests" element={<EmergencyRequestsPage />} />
        <Route
          path="/hospital/emergency-requests.html"
          element={<Navigate to="/hospital/emergency-requests" replace />}
        />
        <Route path="/hospital/emergency-network" element={<HospitalNetworkPage />} />
        <Route
          path="/hospital/emergency-network.html"
          element={<Navigate to="/hospital/emergency-network" replace />}
        />
        <Route path="/hospital/transfers" element={<HospitalTransfersPage />} />
        <Route
          path="/hospital/transfers.html"
          element={<Navigate to="/hospital/transfers" replace />}
        />
        <Route path="/hospital/donors" element={<HospitalDonorsPage />} />
        <Route path="/hospital/donors.html" element={<Navigate to="/hospital/donors" replace />} />
        <Route path="/hospital/request-history" element={<RequestHistoryPage />} />
        <Route
          path="/hospital/request-history.html"
          element={<Navigate to="/hospital/request-history" replace />}
        />
        <Route path="/hospital/profile" element={<HospitalProfilePage />} />
        <Route
          path="/hospital/profile.html"
          element={<Navigate to="/hospital/profile" replace />}
        />
      </Route>

      <Route element={<ProtectedRoute requiredRole="BLOOD_BANK" />}>
        <Route path="/blood-bank/dashboard" element={<BloodBankDashboardPage />} />
        <Route
          path="/blood-bank/dashboard.html"
          element={<Navigate to="/blood-bank/dashboard" replace />}
        />
        <Route path="/blood-bank/inventory" element={<BloodBankInventoryPage />} />
        <Route
          path="/blood-bank/inventory.html"
          element={<Navigate to="/blood-bank/inventory" replace />}
        />
        <Route path="/blood-bank/requests" element={<BloodBankRequestsPage />} />
        <Route
          path="/blood-bank/requests.html"
          element={<Navigate to="/blood-bank/requests" replace />}
        />
        <Route path="/blood-bank/emergency-network" element={<BloodBankNetworkPage />} />
        <Route
          path="/blood-bank/emergency-network.html"
          element={<Navigate to="/blood-bank/emergency-network" replace />}
        />
        <Route path="/blood-bank/donors" element={<BloodBankDonorsPage />} />
        <Route
          path="/blood-bank/donors.html"
          element={<Navigate to="/blood-bank/donors" replace />}
        />
        <Route path="/blood-bank/profile" element={<BloodBankProfilePage />} />
        <Route
          path="/blood-bank/profile.html"
          element={<Navigate to="/blood-bank/profile" replace />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
