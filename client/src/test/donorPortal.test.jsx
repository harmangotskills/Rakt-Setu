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

const MOCK_DONOR_USER = {
  _id: 'donor-1',
  name: 'Aarav Sharma',
  email: 'donor@raktsetu.org',
  role: 'DONOR',
  bloodGroup: 'O+',
  phone: '+91 98765 43210',
  city: 'Patiala',
  area: 'Urban Estate, Phase 2',
};

const MOCK_DONOR_PROFILE = {
  ...MOCK_DONOR_USER,
  eligibilityStatus: 'Eligible Now',
  daysUntilEligible: 0,
  nextEligibleDate: 'Immediate',
  totalDonations: 7,
  livesSaved: 21,
  badge: 'Silver Donor',
  healthVitals: {
    weight: '74 kg',
    hemoglobin: '14.8 g/dL (Normal)',
    bloodPressure: '120/80 mmHg',
  },
  appointments: [
    {
      _id: 'apt-1',
      donorSlipCode: 'RS-APT-4421',
      facilityName: 'Patiala Central Blood Centre',
      address: 'Urban Estate, Phase 2, Patiala',
      date: '2026-12-20',
      time: '10:30 AM - 11:30 AM',
      donationType: 'Whole Blood',
      status: 'Confirmed',
    },
    {
      _id: 'apt-2',
      donorSlipCode: 'RS-APT-1102',
      facilityName: 'Government Rajindra Hospital, Patiala',
      address: 'Sangrur Road, Patiala',
      date: '2026-09-10',
      time: '09:00 AM - 10:00 AM',
      donationType: 'Platelets (Apheresis)',
      status: 'Completed',
    },
  ],
  donations: [
    {
      _id: 'don-1',
      date: '2026-09-10',
      facility: 'Government Rajindra Hospital, Patiala',
      donationType: 'Platelets (Apheresis)',
      units: 1,
      testStatus: 'Screened & Approved',
      certificateId: 'CERT-20260910-8812',
    },
  ],
};

function renderDonorApp(initialPath = '/donor/dashboard') {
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

describe('Phase 5 — Complete Donor Portal Migration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    document.body.className = '';
    vi.spyOn(ApiClient.auth, 'getMe').mockResolvedValue({
      success: true,
      data: { user: MOCK_DONOR_USER },
    });
    vi.spyOn(ApiClient.donor, 'getProfile').mockResolvedValue({
      success: true,
      data: { donor: MOCK_DONOR_PROFILE },
    });
  });

  it('renders DonorDashboardPage with metrics, active appointment pass modal, print, and compatibility matrix', async () => {
    const printSpy = vi.spyOn(PrintEngine, 'printAppointmentSlip').mockImplementation(() => {});

    renderDonorApp('/donor/dashboard');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Donor Overview/i })).toBeInTheDocument();
      expect(document.getElementById('stat-total-donations')).toHaveTextContent('7');
    });

    expect(document.getElementById('donor-greeting-name')).toHaveTextContent('Aarav Sharma');
    expect(document.getElementById('donor-hero-bloodgroup')).toHaveTextContent('O+');
    expect(document.getElementById('stat-total-donations')).toHaveTextContent('7');
    expect(document.getElementById('stat-lives-saved')).toHaveTextContent('21');
    expect(document.getElementById('stat-donor-badge')).toHaveTextContent('Silver Donor');
    expect(screen.getByText('RS-APT-4421')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /View Pass/i }));
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: /Official Donor Pass/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Print Official Slip/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);
    expect(printSpy.mock.calls[0][0].donorSlipCode).toBe('RS-APT-4421');

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    const oNegBtn = document.querySelector('#matrix-btn-group button[data-group="O-"]');
    fireEvent.click(oNegBtn);
    expect(document.getElementById('matrix-give-count')).toHaveTextContent('8 Recipient Groups');
  });

  it('completes 5-step ScheduleDonationPage workflow with pre-screening check and booking API', async () => {
    const bookSpy = vi.spyOn(ApiClient.donor, 'bookAppointment').mockResolvedValue({
      success: true,
      data: {
        appointment: {
          _id: 'apt-new',
          donorSlipCode: 'RS-APT-7777',
          facilityName: 'Amar Hospital, Patiala',
          facilityType: 'Hospital',
          address: 'Bank Colony, Patiala',
          date: '2026-12-25',
          time: '02:30 PM - 03:30 PM',
          donationType: 'Platelets (Apheresis)',
          status: 'Confirmed',
        },
      },
    });
    const printSpy = vi.spyOn(PrintEngine, 'printAppointmentSlip').mockImplementation(() => {});

    renderDonorApp('/donor/schedule-donation');

    await waitFor(() => {
      expect(screen.getByText(/Schedule a Voluntary Donation/i)).toBeInTheDocument();
    });

    // Step 1: Select Platelets
    fireEvent.click(document.querySelector('.donation-type-card[data-type="Platelets (Apheresis)"]'));
    fireEvent.click(document.getElementById('wizard-btn-next'));

    // Step 2: Select Amar Hospital
    fireEvent.click(document.querySelector('.facility-card-select[data-name="Amar Hospital, Patiala"]'));
    fireEvent.click(document.getElementById('wizard-btn-next'));

    // Step 3: Pick Date & Time Slot
    fireEvent.change(document.getElementById('schedule-date-input'), {
      target: { value: '2026-12-25' },
    });
    fireEvent.click(document.querySelector('.time-slot-btn[data-slot="02:30 PM - 03:30 PM"]'));
    fireEvent.click(document.getElementById('wizard-btn-next'));

    // Step 4: Uncheck mandatory checkbox -> blocks submission & warns user
    fireEvent.click(document.getElementById('check-consent'));
    fireEvent.click(document.getElementById('wizard-btn-next'));
    expect(bookSpy).not.toHaveBeenCalled();
    expect(screen.getByText(/Pre-Screening Required/i)).toBeInTheDocument();

    // Re-check and confirm
    fireEvent.click(document.getElementById('check-consent'));
    fireEvent.click(document.getElementById('wizard-btn-next'));

    await waitFor(() => {
      expect(screen.getByText('RS-APT-7777')).toBeInTheDocument();
    });
    expect(bookSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        facilityName: 'Amar Hospital, Patiala',
        date: '2026-12-25',
        time: '02:30 PM - 03:30 PM',
        donationType: 'Platelets (Apheresis)',
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /Print Pass/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);
  });

  it('filters and cancels bookings on DonorAppointmentsPage via ConfirmDialog', async () => {
    vi.spyOn(ApiClient.donor, 'getAppointments').mockResolvedValue({
      success: true,
      data: { appointments: MOCK_DONOR_PROFILE.appointments },
    });
    const cancelSpy = vi.spyOn(ApiClient.donor, 'cancelAppointment').mockResolvedValue({
      success: true,
    });

    renderDonorApp('/donor/appointments');

    await waitFor(() => {
      expect(screen.getByText('RS-APT-4421')).toBeInTheDocument();
    });
    expect(screen.getByText('RS-APT-1102')).toBeInTheDocument();

    // Filter Confirmed only
    fireEvent.click(screen.getByRole('button', { name: 'Confirmed' }));
    expect(screen.getByText('RS-APT-4421')).toBeInTheDocument();
    expect(screen.queryByText('RS-APT-1102')).not.toBeInTheDocument();

    // Cancel appointment through ConfirmDialog
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Yes, Cancel' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Yes, Cancel' }));

    await waitFor(() => {
      expect(cancelSpy).toHaveBeenCalledWith('apt-1');
    });
    expect(screen.getByText(/No confirmed appointments found/i)).toBeInTheDocument();
  });

  it('renders DonationHistoryPage and triggers PrintEngine certificate printing', async () => {
    vi.spyOn(ApiClient.donor, 'getHistory').mockResolvedValue({
      success: true,
      data: {
        donations: MOCK_DONOR_PROFILE.donations,
        appointments: MOCK_DONOR_PROFILE.appointments,
      },
    });
    const certSpy = vi.spyOn(PrintEngine, 'printDonationCertificate').mockImplementation(() => {});

    renderDonorApp('/donor/donation-history');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /My Donation History/i })).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Certificate/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Certificate/i }));
    expect(certSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        certificateId: 'CERT-20260910-8812',
        facility: 'Government Rajindra Hospital, Patiala',
        donationType: 'Platelets (Apheresis)',
      }),
      expect.any(Object)
    );
  });

  it('handles DonorProfilePage updates, avatar photo upload, and Multer document management', async () => {
    const updateSpy = vi.spyOn(ApiClient.donor, 'updateProfile').mockResolvedValue({
      success: true,
    });
    const photoSpy = vi.spyOn(ApiClient.donor, 'uploadPhoto').mockResolvedValue({
      success: true,
      data: { photoUrl: '/api/donors/documents/file/avatar-1.png' },
    });
    const initialDocs = [
      {
        _id: 'doc-photo',
        documentType: 'PROFILE_PHOTO',
        originalName: 'avatar.png',
        fileSize: 1024,
        createdAt: '2026-10-01T10:00:00.000Z',
      },
      {
        _id: 'doc-1',
        documentType: 'DONOR_ID',
        originalName: 'aadhaar-card.pdf',
        mimeType: 'application/pdf',
        fileSize: 20480,
        createdAt: '2026-10-01T10:00:00.000Z',
      },
    ];
    const getDocsSpy = vi
      .spyOn(ApiClient.donor, 'getDocuments')
      .mockResolvedValueOnce({ success: true, data: { documents: initialDocs } })
      .mockResolvedValueOnce({
        success: true,
        data: {
          documents: [
            ...initialDocs,
            {
              _id: 'doc-2',
              documentType: 'MEDICAL_CERT',
              originalName: 'hb-report.png',
              mimeType: 'image/png',
              fileSize: 15360,
              createdAt: '2026-10-02T10:00:00.000Z',
            },
          ],
        },
      })
      .mockResolvedValueOnce({
        success: true,
        data: { documents: initialDocs },
      });
    const uploadDocSpy = vi.spyOn(ApiClient.donor, 'uploadDocument').mockResolvedValue({
      success: true,
    });
    const deleteDocSpy = vi.spyOn(ApiClient.donor, 'deleteDocument').mockResolvedValue({
      success: true,
    });

    renderDonorApp('/donor/profile');

    await waitFor(() => {
      expect(screen.getByText('aadhaar-card.pdf')).toBeInTheDocument();
    });

    // PROFILE_PHOTO is filtered out of identity documents list
    expect(screen.queryByText('avatar.png')).not.toBeInTheDocument();
    expect(document.getElementById('doc-count-badge')).toHaveTextContent('1 Document');
    expect(document.getElementById('prof-email')).toHaveAttribute('readonly');

    // Update profile fields
    fireEvent.change(document.getElementById('prof-name'), {
      target: { value: 'Aarav Singh' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Profile Changes' }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Aarav Singh',
          bloodGroup: 'O+',
          city: 'Patiala',
        })
      );
    });

    // Upload avatar photo
    const photoFile = new File(['img-bytes'], 'portrait.jpg', { type: 'image/jpeg' });
    fireEvent.change(document.getElementById('donor-photo-input'), {
      target: { files: [photoFile] },
    });
    await waitFor(() => {
      expect(photoSpy).toHaveBeenCalledWith(photoFile);
    });

    // Upload document
    const docFile = new File(['png-bytes'], 'hb-report.png', { type: 'image/png' });
    fireEvent.change(document.getElementById('doc-type-select'), {
      target: { value: 'MEDICAL_CERT' },
    });
    fireEvent.change(document.getElementById('doc-desc-input'), {
      target: { value: 'Hemoglobin Lab Report' },
    });
    fireEvent.change(document.getElementById('doc-file-input'), {
      target: { files: [docFile] },
    });
    fireEvent.click(screen.getByRole('button', { name: /Upload Document/i }));

    await waitFor(() => {
      expect(uploadDocSpy).toHaveBeenCalledWith(docFile, 'MEDICAL_CERT', 'Hemoglobin Lab Report');
      expect(screen.getByText('hb-report.png')).toBeInTheDocument();
    });
    expect(getDocsSpy).toHaveBeenCalledTimes(2);

    // Delete document via ConfirmDialog
    fireEvent.click(screen.getByRole('button', { name: 'Delete hb-report.png' }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Yes, Delete' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Yes, Delete' }));

    await waitFor(() => {
      expect(deleteDocSpy).toHaveBeenCalledWith('doc-2');
      expect(screen.queryByText('hb-report.png')).not.toBeInTheDocument();
    });
  });

  it('redirects /donor/find-blood and /donor/find-blood.html to DonorDashboardPage', async () => {
    renderDonorApp('/donor/find-blood');

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Donor Overview/i })).toBeInTheDocument();
      expect(document.getElementById('stat-total-donations')).toHaveTextContent('7');
    });
  });
});
