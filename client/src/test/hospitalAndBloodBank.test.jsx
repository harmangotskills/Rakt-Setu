import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { ConfirmDialogProvider } from '../context/ConfirmDialogContext';
import { AppRoutes } from '../routes/AppRouter';
import ApiClient from '../services/api';
import PrintEngine from '../utils/printEngine';

const HOSP_USER = {
  _id: 'user-hosp-1',
  name: 'Dr. Vikram Mehta',
  email: 'staff@cityhospital.org',
  role: 'HOSPITAL_STAFF',
  hospitalId: 'hosp_01',
  hospitalName: 'Government Rajindra Hospital, Patiala',
};

const BB_USER = {
  _id: 'user-bb-1',
  name: 'Dr. Harpreet Gill',
  email: 'admin@raktsetu.org',
  role: 'ADMIN',
  bloodBankId: 'bb_01',
  bloodBankName: 'Patiala Central Blood Centre',
};

const SUPER_USER = {
  _id: 'user-sa-1',
  name: 'State Director',
  email: 'director@raktsetu.org',
  role: 'SUPER_ADMIN',
};

const MOCK_FACILITIES = [
  {
    _id: 'fac-hosp-1',
    facilityId: 'hosp_01',
    name: 'Government Rajindra Hospital, Patiala',
    type: 'Hospital',
    city: 'Patiala',
    area: 'Sangrur Road',
    license: 'PB-NABH-2024-8841',
    emergencyPhone: '+91 175 221 9000',
    verified: true,
    distanceKm: 1.2,
    inventoryHealth: 'Healthy',
  },
  {
    _id: 'fac-bb-1',
    facilityId: 'bb_01',
    name: 'Patiala Central Blood Centre',
    type: 'Blood Bank',
    city: 'Patiala',
    area: 'Urban Estate, Phase 2',
    license: 'FDA-PB-BB-2024',
    emergencyPhone: '+91 175 221 9999',
    verified: true,
    distanceKm: 2.8,
    inventoryHealth: 'Healthy',
    coldStorageTemp: '3.8 °C',
    storageCapacity: '2,500 Units',
  },
];

const MOCK_INVENTORY = {
  units: [
    {
      _id: 'unit-1',
      unitId: 'RK-1001',
      bloodType: 'O-',
      componentType: 'Packed RBCs',
      donorName: 'Aarav Sharma',
      status: 'available',
      expiryDate: '2026-12-30T00:00:00.000Z',
    },
    {
      _id: 'unit-2',
      unitId: 'RK-1002',
      bloodType: 'A+',
      componentType: 'Whole Blood',
      donorName: 'Simranjit Singh',
      status: 'available',
      expiryDate: '2026-12-28T00:00:00.000Z',
    },
  ],
  summary: {
    counts: { total: 45, available: 40, reserved: 5, used: 0, expired: 0 },
    stockByGroup: {
      'A+': 12,
      'A-': 2,
      'B+': 14,
      'B-': 4,
      'AB+': 7,
      'AB-': 1,
      'O+': 16,
      'O-': 3,
    },
  },
};

const MOCK_REQUESTS = [
  {
    _id: 'req-pending-1',
    requestId: 'REQ-5001',
    bloodGroup: 'O-',
    component: 'Packed RBCs',
    unitsRequired: 2,
    urgency: 'CRITICAL (STAT)',
    patientCaseId: 'CAS-ER-77',
    department: 'Trauma ICU / OT-2',
    hospitalName: 'Government Rajindra Hospital, Patiala',
    targetBloodBank: 'Patiala Central Blood Centre',
    status: 'Pending',
    courier: 'Awaiting Dispatch',
    createdAt: '2026-12-09T10:00:00.000Z',
  },
  {
    _id: 'req-dispatched-1',
    requestId: 'REQ-5002',
    bloodGroup: 'A+',
    component: 'Whole Blood',
    unitsRequired: 3,
    urgency: 'HIGH',
    patientCaseId: 'CAS-OT-12',
    department: 'Inter-Hospital Transfer',
    hospitalName: 'Government Rajindra Hospital, Patiala',
    targetBloodBank: 'Amar Hospital, Patiala',
    status: 'Dispatched',
    courier: 'RapidCare Van #04',
    createdAt: '2026-12-09T09:00:00.000Z',
  },
];

const MOCK_DONORS = [
  {
    _id: 'd-1',
    name: 'Aarav Sharma',
    email: 'donor@raktsetu.org',
    bloodGroup: 'O+',
    phone: '+91 98765 43210',
    city: 'Patiala',
    area: 'Urban Estate',
  },
];

function renderApp(initialPath) {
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

describe('Phase 6 — Hospital & Blood Bank Portals Migration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    document.body.className = '';
    vi.spyOn(ApiClient.hospitals, 'getAll').mockResolvedValue({
      success: true,
      data: { facilities: MOCK_FACILITIES },
    });
    vi.spyOn(ApiClient.hospitals, 'getEmergencyStock').mockResolvedValue({
      success: true,
      data: { facilities: MOCK_FACILITIES },
    });
    vi.spyOn(ApiClient.inventory, 'getAll').mockResolvedValue({
      success: true,
      data: MOCK_INVENTORY,
    });
    vi.spyOn(ApiClient.requests, 'getAll').mockImplementation(async (params = {}) => ({
      success: true,
      data: {
        requests: params?.status
          ? MOCK_REQUESTS.filter((r) => r.status === params.status)
          : MOCK_REQUESTS,
      },
    }));
    vi.spyOn(ApiClient.donors, 'getAll').mockResolvedValue({
      success: true,
      data: { donors: MOCK_DONORS },
    });
    vi.spyOn(ApiClient.hospitals, 'getDocuments').mockResolvedValue({
      success: true,
      data: { documents: [] },
    });
    vi.spyOn(ApiClient.bloodBank, 'getDocuments').mockResolvedValue({
      success: true,
      data: { documents: [] },
    });
  });

  it('renders HospitalDashboardPage, HospitalInventoryPage & Print Stock Audit', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: { user: HOSP_USER },
    });
    const printSpy = vi.spyOn(PrintEngine, 'printInventoryReport').mockImplementation(() => {});
    const updateHospInvSpy = vi.spyOn(ApiClient.hospitals, 'updateProfile').mockResolvedValue({
      success: true,
    });

    const view1 = renderApp('/hospital/dashboard');
    await waitFor(() => {
      expect(document.getElementById('stat-total-stock')).toHaveTextContent('59 Units');
    });
    expect(document.getElementById('stat-active-emergencies')).toHaveTextContent('2 Active');
    expect(document.getElementById('hosp-name-title')).toHaveTextContent(
      'Government Rajindra Hospital, Patiala'
    );
    view1.unmount();

    renderApp('/hospital/inventory');
    await waitFor(() => {
      expect(document.getElementById('hospital-inventory-matrix')).toBeInTheDocument();
    });
    expect(
      screen.queryByLabelText('Super Admin portal switcher')
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Update A+ stock' }));
    fireEvent.change(document.getElementById('hosp-inv-wb'), { target: { value: '10' } });
    fireEvent.change(document.getElementById('hosp-inv-prbc'), { target: { value: '8' } });
    fireEvent.click(document.getElementById('btn-save-hosp-stock'));
    await waitFor(() => {
      expect(updateHospInvSpy).toHaveBeenCalledWith('fac-hosp-1', {
        inventory: {
          'A+': {
            wholeBlood: 10,
            prbc: 8,
            platelets: 0,
            plasma: 0,
            total: 18,
            status: 'Adequate',
          },
        },
      });
    });
    fireEvent.click(screen.getByRole('button', { name: /Print Stock Audit/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it('submits RequestBloodPage with fixed #req-blood-bank & #req-dept IDs, displays confirmation, and navigates to tracker', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: { user: HOSP_USER },
    });
    const createdReq = {
      _id: 'req-99',
      requestId: 'REQ-9999',
      bloodGroup: 'O-',
      component: 'Packed RBCs',
      unitsRequired: 4,
      urgency: 'CRITICAL (STAT)',
      targetBloodBank: 'Patiala Blood Bank',
      patientCaseId: 'CAS-SURG-108',
      department: 'Cardiothoracic Surgery',
      status: 'Pending',
    };
    const createSpy = vi.spyOn(ApiClient.requests, 'create').mockResolvedValue({
      success: true,
      data: { request: createdReq },
    });

    renderApp('/hospital/request-blood?group=O-');

    await waitFor(() => {
      expect(document.getElementById('req-blood-group')).toBeInTheDocument();
    });

    expect(document.getElementById('req-blood-group').value).toBe('O-');
    fireEvent.change(document.getElementById('req-blood-bank'), {
      target: { value: 'Patiala Blood Bank' },
    });
    fireEvent.change(document.getElementById('req-dept'), {
      target: { value: 'Cardiothoracic Surgery' },
    });
    fireEvent.change(document.getElementById('req-urgency'), {
      target: { value: 'CRITICAL (STAT)' },
    });
    fireEvent.change(document.getElementById('req-units'), { target: { value: '4' } });
    fireEvent.change(document.getElementById('req-case-id'), {
      target: { value: 'CAS-SURG-108' },
    });

    fireEvent.click(document.getElementById('btn-submit-requisition'));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1);
      expect(createSpy).toHaveBeenCalledWith({
        bloodGroup: 'O-',
        component: 'Packed RBCs',
        unitsRequired: 4,
        urgency: 'CRITICAL (STAT)',
        targetBloodBank: 'Patiala Blood Bank',
        patientCaseId: 'CAS-SURG-108',
        department: 'Cardiothoracic Surgery',
      });
      expect(
        screen.getByRole('heading', { name: /Emergency STAT Requisition Tracker/i })
      ).toBeInTheDocument();
      expect(document.getElementById('req-confirmation-banner')).toHaveTextContent('REQ-9999');
      expect(screen.getByText('REQ-9999')).toBeInTheDocument();
    });
  });

  it('validates RequestBloodPage inline, preserves inputs on API failure, and prevents duplicate submissions', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: { user: HOSP_USER },
    });

    let resolvePending;
    const createSpy = vi
      .spyOn(ApiClient.requests, 'create')
      .mockRejectedValueOnce(new Error('Blood depot gateway timeout (503).'))
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolvePending = resolve;
          })
      );

    renderApp('/hospital/request-blood');

    await waitFor(() => {
      expect(document.getElementById('btn-submit-requisition')).toBeInTheDocument();
    });

    // 1. Empty Patient Case ID should show inline validation feedback and NOT call API
    fireEvent.click(document.getElementById('btn-submit-requisition'));
    await waitFor(() => {
      expect(document.getElementById('req-form-error')).toHaveTextContent(
        /Patient Hospital Case ID/i
      );
    });
    expect(createSpy).not.toHaveBeenCalled();

    // 2. Out-of-range units should show inline validation feedback and preserve Case ID
    fireEvent.change(document.getElementById('req-case-id'), {
      target: { value: 'CAS-VAL-404' },
    });
    fireEvent.change(document.getElementById('req-units'), { target: { value: '30' } });
    fireEvent.click(document.getElementById('btn-submit-requisition'));
    await waitFor(() => {
      expect(document.getElementById('req-form-error')).toHaveTextContent(/between 1 and 25/i);
    });
    expect(document.getElementById('req-case-id').value).toBe('CAS-VAL-404');
    expect(createSpy).not.toHaveBeenCalled();

    // 3. API failure displays actual error banner and preserves user's form values
    fireEvent.change(document.getElementById('req-units'), { target: { value: '3' } });
    fireEvent.click(document.getElementById('btn-submit-requisition'));
    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(1);
      expect(document.getElementById('req-form-error')).toHaveTextContent(
        'Blood depot gateway timeout (503).'
      );
    });
    expect(document.getElementById('req-units').value).toBe('3');
    expect(document.getElementById('req-case-id').value).toBe('CAS-VAL-404');

    // 4. Rapid double submission while pending shows loading state and fires API only once
    fireEvent.click(document.getElementById('btn-submit-requisition'));
    fireEvent.submit(document.getElementById('form-hospital-requisition'));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledTimes(2);
      expect(document.getElementById('btn-submit-requisition')).toBeDisabled();
      expect(document.getElementById('req-submitting-status')).toBeInTheDocument();
    });

    resolvePending({
      success: true,
      data: {
        request: {
          _id: 'req-100',
          requestId: 'REQ-8888',
          bloodGroup: 'O+',
          component: 'Packed RBCs',
          unitsRequired: 3,
          urgency: 'ROUTINE',
          targetBloodBank: 'Patiala Central Blood Centre',
          patientCaseId: 'CAS-VAL-404',
          department: 'Trauma ICU / OT-2',
          status: 'Pending',
        },
      },
    });

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Emergency STAT Requisition Tracker/i })
      ).toBeInTheDocument();
      expect(document.getElementById('req-confirmation-banner')).toHaveTextContent('REQ-8888');
    });
  });

  it('handles EmergencyRequestsPage delivery confirmation, cancellation, and HospitalTransfersPage modal', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: { user: HOSP_USER },
    });
    const updateStatusSpy = vi.spyOn(ApiClient.requests, 'updateStatus').mockResolvedValue({
      success: true,
    });
    const createTransferSpy = vi.spyOn(ApiClient.requests, 'create').mockResolvedValue({
      success: true,
      data: { request: { _id: 'trf-1', requestId: 'REQ-TRF-1' } },
    });
    const transferPrintSpy = vi
      .spyOn(PrintEngine, 'printTransferReceipt')
      .mockImplementation(() => {});

    const view1 = renderApp('/hospital/emergency-requests');
    await waitFor(() => {
      expect(screen.getByText('CAS-OT-12')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Delivery Receipt' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Confirm Delivery' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Delivery' }));

    await waitFor(() => {
      expect(updateStatusSpy).toHaveBeenCalledWith(
        'req-dispatched-1',
        'Fulfilled',
        expect.any(String),
        'Delivered to OT/ICU'
      );
    });
    view1.unmount();

    renderApp('/hospital/transfers');
    await waitFor(() => {
      expect(document.getElementById('transfers-table-body')).toBeInTheDocument();
    });

    fireEvent.click(document.getElementById('btn-open-transfer-modal'));
    fireEvent.change(document.getElementById('trf-direction'), { target: { value: 'INBOUND' } });
    fireEvent.change(document.getElementById('trf-units'), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Transfer Log' }));

    await waitFor(() => {
      expect(createTransferSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          bloodGroup: 'O+',
          unitsRequired: 3,
          urgency: 'STAT',
          department: 'Inbound Inter-Hospital Transfer',
        })
      );
    });

    fireEvent.click(screen.getAllByRole('button', { name: /Receipt/i })[0]);
    expect(transferPrintSpy).toHaveBeenCalledTimes(1);
  });

  it('renders HospitalNetworkPage, HospitalDonorsPage, RequestHistoryPage, and HospitalProfilePage', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: { user: HOSP_USER },
    });
    const updateProfSpy = vi.spyOn(ApiClient.hospitals, 'updateProfile').mockResolvedValue({
      success: true,
    });
    const slipPrintSpy = vi.spyOn(PrintEngine, 'printRequisitionSlip').mockImplementation(() => {});

    const vNet = renderApp('/hospital/emergency-network');
    await waitFor(() => {
      expect(document.getElementById('emergency-network-list')).toHaveTextContent(
        'Government Rajindra Hospital, Patiala'
      );
    });
    vNet.unmount();

    const vDon = renderApp('/hospital/donors');
    await waitFor(() => {
      expect(document.getElementById('hospital-donors-table')).toHaveTextContent('Aarav Sharma');
    });
    vDon.unmount();

    const vHist = renderApp('/hospital/request-history');
    await waitFor(() => {
      expect(document.getElementById('request-history-table')).toHaveTextContent('REQ-5001');
    });
    fireEvent.click(screen.getAllByRole('button', { name: /Print Slip/i })[0]);
    expect(slipPrintSpy).toHaveBeenCalledTimes(1);
    vHist.unmount();

    renderApp('/hospital/profile');
    await waitFor(() => {
      expect(document.getElementById('hosp-name').value).toBe(
        'Government Rajindra Hospital, Patiala'
      );
    });
    fireEvent.change(document.getElementById('hosp-city'), { target: { value: 'Chandigarh' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Facility Credentials' }));
    await waitFor(() => {
      expect(updateProfSpy).toHaveBeenCalledWith(
        'fac-hosp-1',
        expect.objectContaining({ city: 'Chandigarh' })
      );
    });
  });

  it('operates BloodBankDashboardPage, BloodBankInventoryPage intake, and BloodBankRequestsPage match & dispatch', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: { user: BB_USER },
    });
    const addUnitSpy = vi.spyOn(ApiClient.inventory, 'addUnit').mockResolvedValue({
      success: true,
    });
    const updateUnitSpy = vi.spyOn(ApiClient.inventory, 'updateUnit').mockResolvedValue({
      success: true,
    });
    const matchSpy = vi.spyOn(ApiClient.requests, 'match').mockResolvedValue({
      success: true,
      data: {
        recipientBloodGroup: 'O-',
        compatibleBloodGroups: ['O-'],
        units: [MOCK_INVENTORY.units[0]],
      },
    });
    const reserveSpy = vi.spyOn(ApiClient.inventory, 'reserveUnit').mockResolvedValue({
      success: true,
    });
    const dispatchSpy = vi.spyOn(ApiClient.requests, 'updateStatus').mockResolvedValue({
      success: true,
    });
    const gatePassSpy = vi
      .spyOn(PrintEngine, 'printDispatchGatePass')
      .mockImplementation(() => {});

    const vDash = renderApp('/blood-bank/dashboard');
    await waitFor(() => {
      expect(document.getElementById('stat-bb-total-stock')).toHaveTextContent('40 Units');
    });
    expect(document.getElementById('stat-bb-pending-count')).toHaveTextContent('1 Orders');
    vDash.unmount();

    const vInv = renderApp('/blood-bank/inventory');
    await waitFor(() => {
      expect(document.getElementById('bloodbank-inventory-grid')).toBeInTheDocument();
    });
    fireEvent.click(screen.getAllByRole('button', { name: /\+ Intake Batch/i })[0]);
    fireEvent.change(document.getElementById('bb-batch-id'), { target: { value: 'RK-9090' } });
    fireEvent.click(document.getElementById('btn-bb-stock-submit'));
    await waitFor(() => {
      expect(addUnitSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          unitId: 'RK-9090',
          bloodType: 'A+',
        })
      );
    });
    fireEvent.click(screen.getByRole('button', { name: 'Edit RK-1001' }));
    fireEvent.change(document.getElementById('bb-edit-status'), { target: { value: 'expired' } });
    fireEvent.click(document.getElementById('btn-bb-edit-submit'));
    await waitFor(() => {
      expect(updateUnitSpy).toHaveBeenCalledWith('unit-1', {
        status: 'expired',
        componentType: 'Packed RBCs',
      });
    });
    vInv.unmount();

    renderApp('/blood-bank/requests');
    await waitFor(() => {
      expect(document.getElementById('bloodbank-requests-table')).toHaveTextContent('REQ-5001');
    });

    // Match & reserve unit
    fireEvent.click(screen.getByRole('button', { name: 'Match Units' }));
    await waitFor(() => {
      expect(matchSpy).toHaveBeenCalledWith('req-pending-1');
      expect(screen.getByRole('button', { name: 'Reserve Unit' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Reserve Unit' }));
    await waitFor(() => {
      expect(reserveSpy).toHaveBeenCalledWith('unit-1', 'req-pending-1');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Close modal' }));

    // Dispatch order
    fireEvent.click(screen.getByRole('button', { name: 'Dispatch Order' }));
    fireEvent.click(document.getElementById('btn-fulfill-submit'));
    await waitFor(() => {
      expect(dispatchSpy).toHaveBeenCalledWith(
        'req-pending-1',
        'Dispatched',
        'Order allocated and dispatched from depot',
        expect.stringContaining('RapidCare')
      );
    });

    // Gate Pass print on dispatched row
    fireEvent.click(screen.getByRole('button', { name: /Gate Pass/i }));
    expect(gatePassSpy).toHaveBeenCalledTimes(1);
  });

  it('renders BloodBankNetworkPage, BloodBankDonorsPage, and BloodBankProfilePage workflows', async () => {
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: { user: BB_USER },
    });
    const updateBankSpy = vi.spyOn(ApiClient.hospitals, 'updateProfile').mockResolvedValue({
      success: true,
    });

    const vNet = renderApp('/blood-bank/emergency-network');
    await waitFor(() => {
      expect(document.getElementById('bb-emergency-network-list')).toHaveTextContent(
        'Patiala Central Blood Centre'
      );
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Request Stock Balancing' })[0]);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Send Exchange Notice' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send Exchange Notice' }));
    vNet.unmount();

    const vDon = renderApp('/blood-bank/donors');
    await waitFor(() => {
      expect(document.getElementById('bloodbank-donors-table')).toHaveTextContent('Aarav Sharma');
    });
    fireEvent.click(screen.getByRole('button', { name: /Send Drive Invite/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Send Invitation' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send Invitation' }));
    vDon.unmount();

    renderApp('/blood-bank/profile');
    await waitFor(() => {
      expect(document.getElementById('bb-name').value).toBe('Patiala Central Blood Centre');
    });
    fireEvent.change(document.getElementById('bb-city'), { target: { value: 'Ludhiana' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Depot Credentials' }));
    await waitFor(() => {
      expect(updateBankSpy).toHaveBeenCalledWith(
        'fac-bb-1',
        expect.objectContaining({ city: 'Ludhiana' })
      );
    });
  });

  it('enforces portal role isolation and preserves SUPER_ADMIN cross-portal oversight', async () => {
    // 1. HOSPITAL_STAFF blocked from BLOOD_BANK route
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValueOnce({
      success: true,
      data: { user: HOSP_USER },
    });
    const vBlock = renderApp('/blood-bank/dashboard');
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Clinical Cockpit/i })).toBeInTheDocument();
    });
    vBlock.unmount();

    // 2. SUPER_ADMIN allowed inside Hospital & Blood Bank portals
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValueOnce({
      success: true,
      data: { user: SUPER_USER },
    });
    renderApp('/hospital/emergency-requests');
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Emergency STAT Requisition Tracker/i })
      ).toBeInTheDocument();
    });
    expect(screen.getByLabelText('Super Admin portal switcher')).toBeInTheDocument();
  });
});
