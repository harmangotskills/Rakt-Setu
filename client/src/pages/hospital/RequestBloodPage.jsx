import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';

const BLOOD_GROUPS = [
  { value: 'O+', label: 'O+ (Positive)' },
  { value: 'O-', label: 'O- (Universal Red Cell / Trauma)' },
  { value: 'A+', label: 'A+ (Positive)' },
  { value: 'A-', label: 'A- (Negative)' },
  { value: 'B+', label: 'B+ (Positive)' },
  { value: 'B-', label: 'B- (Negative)' },
  { value: 'AB+', label: 'AB+ (Positive)' },
  { value: 'AB-', label: 'AB- (Negative)' },
];

const COMPONENTS = [
  { value: 'Packed RBCs', label: 'Packed Red Blood Cells (PRBC)' },
  { value: 'Whole Blood', label: 'Whole Blood' },
  { value: 'Platelets (Apheresis)', label: 'Platelets (Apheresis Unit)' },
  { value: 'Fresh Frozen Plasma', label: 'Fresh Frozen Plasma (FFP)' },
];

const URGENCY_OPTIONS = [
  { value: 'ROUTINE', label: 'Routine Scheduled (Next 12-24h)' },
  { value: 'HIGH', label: 'High Priority (Within 2-4 Hours)' },
  { value: 'CRITICAL (STAT)', label: 'CRITICAL STAT (< 30 Mins Trauma)' },
];

const BLOOD_BANKS = [
  { value: 'Patiala Central Blood Centre', label: 'Patiala Central Blood Centre (Urban Estate)' },
  { value: 'Patiala Blood Bank', label: 'Patiala Blood Bank (Rajindra Campus)' },
];

const DEPARTMENTS = [
  'Trauma ICU / OT-2',
  'Cardiothoracic Surgery',
  'Oncology & Daycare',
  'General ICU',
  'Obstetrics & Gynecology',
];

export function RequestBloodPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const initialGroup = searchParams.get('group');
  const validInitialGroup = BLOOD_GROUPS.some((g) => g.value === initialGroup)
    ? initialGroup
    : 'O+';

  const [bloodGroup, setBloodGroup] = useState(validInitialGroup);
  const [component, setComponent] = useState('Packed RBCs');
  const [unitsRequired, setUnitsRequired] = useState(2);
  const [urgency, setUrgency] = useState('ROUTINE');
  const [targetBloodBank, setTargetBloodBank] = useState('Patiala Central Blood Centre');
  const [department, setDepartment] = useState('Trauma ICU / OT-2');
  const [patientCaseId, setPatientCaseId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const parsedUnits = parseInt(unitsRequired, 10);
    if (!parsedUnits || parsedUnits < 1 || parsedUnits > 25) {
      showToast('Invalid Quantity', 'Please specify between 1 and 25 blood units.', 'warning');
      return;
    }

    const resolvedCaseId =
      patientCaseId.trim() || `CAS-${Math.floor(1000 + Math.random() * 9000)}`;

    setSubmitting(true);
    try {
      const res = await ApiClient.requests.create({
        bloodGroup,
        component,
        unitsRequired: parsedUnits,
        urgency,
        targetBloodBank,
        patientCaseId: resolvedCaseId,
        department,
      });

      const createdId = res?.data?.request?.requestId;
      showToast(
        'Requisition Broadcasted',
        `Order${createdId ? ` (${createdId})` : ''} for ${parsedUnits} units of ${bloodGroup} ${component} saved in MongoDB.`,
        'success'
      );
      navigate('/hospital/emergency-requests');
    } catch (err) {
      showToast(
        'Requisition Failed',
        err.message || 'Failed to submit requisition to server.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout
      portalRole="HOSPITAL"
      activePageKey="request-blood"
      pageTitle="Request Blood"
      contentStyle={{ maxWidth: '860px' }}
    >
      <PortalPageHeader
        title="Submit Blood Requisition"
        subtitle="Issue routine or priority STAT supply requisitions to certified regional cold-chain blood banks."
        actions={<span className="badge badge-sky">Priority Dispatch Protocol</span>}
      />

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Requisition Details</h3>
        </div>
        <div className="card-body">
          <form id="form-hospital-requisition" onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="req-blood-group">
                  Blood Group Required *
                </label>
                <select
                  id="req-blood-group"
                  className="form-select"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  required
                >
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="req-component">
                  Component Type *
                </label>
                <select
                  id="req-component"
                  className="form-select"
                  value={component}
                  onChange={(e) => setComponent(e.target.value)}
                  required
                >
                  {COMPONENTS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="req-units">
                  Quantity (Units) *
                </label>
                <input
                  type="number"
                  id="req-units"
                  className="form-input"
                  min={1}
                  max={25}
                  value={unitsRequired}
                  onChange={(e) => setUnitsRequired(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="req-urgency">
                  Urgency / Priority *
                </label>
                <select
                  id="req-urgency"
                  className="form-select"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                  required
                >
                  {URGENCY_OPTIONS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="req-blood-bank">
                  Target Blood Center *
                </label>
                <select
                  id="req-blood-bank"
                  className="form-select"
                  value={targetBloodBank}
                  onChange={(e) => setTargetBloodBank(e.target.value)}
                  required
                >
                  {BLOOD_BANKS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="req-dept">
                  Requesting Ward / OT *
                </label>
                <select
                  id="req-dept"
                  className="form-select"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="req-case-id">
                Patient Hospital Case ID / Cross-Match Specimen *
              </label>
              <input
                type="text"
                id="req-case-id"
                className="form-input"
                placeholder="e.g. CAS-ER-9912 / Cross-Match #XM-44"
                value={patientCaseId}
                onChange={(e) => setPatientCaseId(e.target.value)}
                required
              />
            </div>

            <div className="pt-4 border-t border-border-light flex justify-end gap-3">
              <Link to="/hospital/dashboard" className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                id="btn-submit-requisition"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Broadcasting to Regional Depots...' : 'Transmit Requisition Order'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </PortalLayout>
  );
}
