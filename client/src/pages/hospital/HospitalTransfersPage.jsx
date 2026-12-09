import React, { useCallback, useEffect, useState } from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Modal } from '../../components/Modal';
import { Icons } from '../../components/Icons';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';
import PrintEngine from '../../utils/printEngine';

const PARTNER_HOSPITALS = [
  { value: 'Amar Hospital, Patiala', label: 'Amar Hospital, Patiala (Bank Colony)' },
  {
    value: 'Columbia Asia Hospital Patiala',
    label: 'Columbia Asia Hospital Patiala (Bhupindra Road)',
  },
  {
    value: 'Government Medical College & Hospital, Patiala',
    label: 'Government Medical College & Hospital, Patiala',
  },
];

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
const COMPONENTS = ['Packed RBCs', 'Whole Blood', 'Platelets', 'Plasma'];

export function HospitalTransfersPage() {
  const { facility: hospital } = useFacilityProfile('HOSPITAL');
  const { showToast } = useToast();

  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [direction, setDirection] = useState('OUTBOUND');
  const [partner, setPartner] = useState(PARTNER_HOSPITALS[0].value);
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [component, setComponent] = useState('Packed RBCs');
  const [units, setUnits] = useState(2);
  const [submitting, setSubmitting] = useState(false);

  const loadTransfers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiClient.requests.getAll();
      if (res && res.success && res.data && Array.isArray(res.data.requests)) {
        setTransfers(res.data.requests);
      }
    } catch {
      // Preserve current transfers on transient error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransfers();
  }, [loadTransfers]);

  const handleRecordTransfer = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const parsedUnits = parseInt(units, 10);
    if (!parsedUnits || parsedUnits < 1 || parsedUnits > 20) {
      showToast('Invalid Quantity', 'Transfer units must be between 1 and 20.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await ApiClient.requests.create({
        bloodGroup,
        component,
        unitsRequired: parsedUnits,
        urgency: 'STAT',
        targetBloodBank: partner,
        patientCaseId: `TRF-${direction.slice(0, 3)}-${Date.now().toString().slice(-4)}`,
        department:
          direction === 'INBOUND' ? 'Inbound Inter-Hospital Transfer' : 'Inter-Hospital Transfer',
      });

      showToast(
        'Transfer Dispatched',
        `${parsedUnits} units of ${bloodGroup} logged with ${partner}.`,
        'success'
      );
      setModalOpen(false);
      await loadTransfers();
    } catch (err) {
      showToast('Transfer Error', err.message || 'Unable to log blood transfer.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrintReceipt = (t) => {
    const isInbound = String(t.department || '')
      .toLowerCase()
      .includes('inbound');
    PrintEngine.printTransferReceipt(
      {
        id: t.requestId || t._id,
        partnerHospital: t.targetBloodBank || 'Patiala Central Blood Centre',
        direction: isInbound ? 'INBOUND' : 'OUTBOUND',
        bloodGroup: t.bloodGroup,
        component: t.component,
        unitsRequired: t.unitsRequired,
        transferDate: new Date(t.createdAt || Date.now()).toLocaleString(),
        status: t.status,
      },
      hospital || {}
    );
  };

  return (
    <PortalLayout portalRole="HOSPITAL" activePageKey="transfers" pageTitle="Blood Transfers">
      <PortalPageHeader
        title="Inter-Hospital Blood Unit Transfers"
        subtitle="Coordinate emergency component sharing and surgical rebalancing with regional partner hospitals."
        actions={
          <button
            type="button"
            className="btn btn-primary btn-sm"
            id="btn-open-transfer-modal"
            onClick={() => setModalOpen(true)}
          >
            + Record Transfer
          </button>
        }
      />

      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Transfer Manifest Log</h3>
            <div className="card-subtitle">Verified chain-of-custody transfer records</div>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading transfer manifest ledger..." />
        ) : (
          <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Direction</th>
                  <th>Partner Facility</th>
                  <th>Component Details</th>
                  <th>Quantity</th>
                  <th>Verification</th>
                  <th>Transfer Receipt</th>
                </tr>
              </thead>
              <tbody id="transfers-table-body">
                {transfers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-8 text-xs">
                      No inter-facility emergency transfers recorded.
                    </td>
                  </tr>
                ) : (
                  transfers.map((t) => {
                    const isInbound = String(t.department || '')
                      .toLowerCase()
                      .includes('inbound');
                    return (
                      <tr key={t._id || t.requestId}>
                        <td>{new Date(t.createdAt || Date.now()).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${isInbound ? 'badge-emerald' : 'badge-sky'}`}>
                            {isInbound ? 'INBOUND' : 'OUTBOUND'}
                          </span>
                        </td>
                        <td>
                          {t.hospitalName || 'Rajindra Hospital'} &rarr;{' '}
                          {t.targetBloodBank || 'Central Depot'}
                        </td>
                        <td>
                          <span
                            className="blood-badge"
                            style={{ width: '28px', height: '28px', fontSize: '0.75rem' }}
                          >
                            {t.bloodGroup}
                          </span>{' '}
                          {t.component}
                        </td>
                        <td>{t.unitsRequired} Units</td>
                        <td>
                          <span
                            className={`badge ${
                              t.status === 'Fulfilled' ? 'badge-emerald' : 'badge-sky'
                            }`}
                          >
                            {t.status}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handlePrintReceipt(t)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                          >
                            <Icons.printer size={13} />
                            <span>Receipt</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        title="Record Inter-Hospital Blood Transfer"
      >
        <form id="form-transfer-modal" onSubmit={handleRecordTransfer}>
          <div className="grid grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label" htmlFor="trf-direction">
                Transfer Flow
              </label>
              <select
                id="trf-direction"
                className="form-select"
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
              >
                <option value="OUTBOUND">OUTBOUND (Sent to Partner)</option>
                <option value="INBOUND">INBOUND (Received from Partner)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="trf-partner">
                Partner Hospital
              </label>
              <select
                id="trf-partner"
                className="form-select"
                value={partner}
                onChange={(e) => setPartner(e.target.value)}
              >
                {PARTNER_HOSPITALS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="form-group">
              <label className="form-label" htmlFor="trf-blood-group">
                Blood Group
              </label>
              <select
                id="trf-blood-group"
                className="form-select"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="trf-component">
                Component
              </label>
              <select
                id="trf-component"
                className="form-select"
                value={component}
                onChange={(e) => setComponent(e.target.value)}
              >
                {COMPONENTS.map((comp) => (
                  <option key={comp} value={comp}>
                    {comp}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="trf-units">
                Units
              </label>
              <input
                type="number"
                id="trf-units"
                className="form-input"
                min={1}
                max={20}
                value={units}
                onChange={(e) => setUnits(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-200">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              id="btn-cancel-trf-modal"
              onClick={() => setModalOpen(false)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
              {submitting ? 'Logging Transfer...' : 'Confirm Transfer Log'}
            </button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
}
