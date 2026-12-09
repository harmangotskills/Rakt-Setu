import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { Icons } from '../../components/Icons';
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

const DEFAULT_BLOOD_BANKS = [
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
  const [unitsRequired, setUnitsRequired] = useState('2');
  const [urgency, setUrgency] = useState('ROUTINE');
  const [targetBloodBank, setTargetBloodBank] = useState('Patiala Central Blood Centre');
  const [department, setDepartment] = useState('Trauma ICU / OT-2');
  const [patientCaseId, setPatientCaseId] = useState('');
  const [bloodBankFacilities, setBloodBankFacilities] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const submittingRef = useRef(false);
  const unitsInputRef = useRef(null);
  const caseIdInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function loadBloodBanks() {
      try {
        const res = await ApiClient.hospitals.getAll({ type: 'Blood Bank' });
        if (!cancelled && res && res.success && res.data && Array.isArray(res.data.facilities)) {
          setBloodBankFacilities(
            res.data.facilities.filter((f) => f && f.type === 'Blood Bank' && f.name)
          );
        }
      } catch {
        // Retain default regional blood bank centres if facility directory fetch fails
      }
    }
    loadBloodBanks();
    return () => {
      cancelled = true;
    };
  }, []);

  const bloodBankOptions = useMemo(() => {
    const map = new Map();
    DEFAULT_BLOOD_BANKS.forEach((b) => map.set(b.value, b));
    bloodBankFacilities.forEach((f) => {
      if (!map.has(f.name)) {
        map.set(f.name, {
          value: f.name,
          label: f.area ? `${f.name} (${f.area})` : f.name,
        });
      }
    });
    return Array.from(map.values());
  }, [bloodBankFacilities]);

  const clearFieldError = (key) => {
    if (formError) setFormError('');
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validateRequisition = () => {
    const errors = {};
    const trimmedUnits = String(unitsRequired).trim();
    const parsedUnits = /^\d+$/.test(trimmedUnits) ? parseInt(trimmedUnits, 10) : NaN;
    const trimmedCaseId = patientCaseId.trim();

    if (!bloodGroup || !BLOOD_GROUPS.some((g) => g.value === bloodGroup)) {
      errors.bloodGroup = 'Select a valid blood group.';
    }
    if (!component || !COMPONENTS.some((c) => c.value === component)) {
      errors.component = 'Select a blood component type.';
    }
    if (!Number.isInteger(parsedUnits) || parsedUnits < 1 || parsedUnits > 25) {
      errors.unitsRequired = 'Specify a whole number of units between 1 and 25.';
    }
    if (!urgency || !URGENCY_OPTIONS.some((u) => u.value === urgency)) {
      errors.urgency = 'Select an urgency or priority level.';
    }
    if (!String(targetBloodBank || '').trim()) {
      errors.targetBloodBank = 'Select a target blood centre.';
    }
    if (!String(department || '').trim()) {
      errors.department = 'Select the requesting ward or OT.';
    }
    if (!trimmedCaseId) {
      errors.patientCaseId = 'Enter the Patient Hospital Case ID or Cross-Match Specimen reference.';
    }

    return { errors, parsedUnits, trimmedCaseId };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || submitting) return;

    const { errors, parsedUnits, trimmedCaseId } = validateRequisition();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const summaryMessage =
        errors.unitsRequired ||
        errors.patientCaseId ||
        Object.values(errors)[0] ||
        'Please review the highlighted requisition fields.';
      setFormError(summaryMessage);
      showToast('Validation Error', summaryMessage, 'warning');
      if (errors.unitsRequired && unitsInputRef.current) {
        unitsInputRef.current.focus();
      } else if (errors.patientCaseId && caseIdInputRef.current) {
        caseIdInputRef.current.focus();
      }
      return;
    }

    setFieldErrors({});
    setFormError('');
    submittingRef.current = true;
    setSubmitting(true);

    try {
      const res = await ApiClient.requests.create({
        bloodGroup,
        component,
        unitsRequired: parsedUnits,
        urgency,
        targetBloodBank: targetBloodBank.trim(),
        patientCaseId: trimmedCaseId,
        department: department.trim(),
      });

      if (!res || res.success === false || !res.data || !res.data.request) {
        throw new Error(res?.message || 'Unexpected response from blood requisition service.');
      }

      const createdRequest = res.data.request;
      const createdId = createdRequest.requestId || createdRequest._id;

      showToast(
        'Requisition Broadcasted',
        `Order${createdId ? ` (${createdId})` : ''} for ${parsedUnits} units of ${bloodGroup} ${component} saved in MongoDB.`,
        'success'
      );

      navigate('/hospital/emergency-requests', {
        state: {
          createdRequest,
          confirmationMessage: `Requisition ${createdId ? `${createdId} ` : ''}transmitted to ${targetBloodBank.trim()} for ${parsedUnits} units of ${bloodGroup} ${component}.`,
        },
      });
    } catch (err) {
      const message = err?.message || 'Failed to submit requisition to server.';
      setFormError(message);
      showToast('Requisition Failed', message, 'error');
    } finally {
      submittingRef.current = false;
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
          <form id="form-hospital-requisition" onSubmit={handleSubmit} noValidate>
            {formError && (
              <div
                id="req-form-error"
                role="alert"
                className="mb-4"
                style={{
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: '#FEF2F2',
                  border: '1px solid #FECACA',
                  color: '#991B1B',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                }}
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="req-blood-group">
                  Blood Group Required *
                </label>
                <select
                  id="req-blood-group"
                  className="form-select"
                  value={bloodGroup}
                  onChange={(e) => {
                    setBloodGroup(e.target.value);
                    clearFieldError('bloodGroup');
                  }}
                  aria-invalid={Boolean(fieldErrors.bloodGroup)}
                  required
                >
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.bloodGroup && (
                  <p className="text-xs text-crimson mt-1">{fieldErrors.bloodGroup}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="req-component">
                  Component Type *
                </label>
                <select
                  id="req-component"
                  className="form-select"
                  value={component}
                  onChange={(e) => {
                    setComponent(e.target.value);
                    clearFieldError('component');
                  }}
                  aria-invalid={Boolean(fieldErrors.component)}
                  required
                >
                  {COMPONENTS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.component && (
                  <p className="text-xs text-crimson mt-1">{fieldErrors.component}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="req-units">
                  Quantity (Units) *
                </label>
                <input
                  ref={unitsInputRef}
                  type="number"
                  id="req-units"
                  className="form-input"
                  min={1}
                  max={25}
                  value={unitsRequired}
                  onChange={(e) => {
                    setUnitsRequired(e.target.value);
                    clearFieldError('unitsRequired');
                  }}
                  aria-invalid={Boolean(fieldErrors.unitsRequired)}
                  required
                />
                {fieldErrors.unitsRequired && (
                  <p className="text-xs text-crimson mt-1">{fieldErrors.unitsRequired}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="req-urgency">
                  Urgency / Priority *
                </label>
                <select
                  id="req-urgency"
                  className="form-select"
                  value={urgency}
                  onChange={(e) => {
                    setUrgency(e.target.value);
                    clearFieldError('urgency');
                  }}
                  aria-invalid={Boolean(fieldErrors.urgency)}
                  required
                >
                  {URGENCY_OPTIONS.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.urgency && (
                  <p className="text-xs text-crimson mt-1">{fieldErrors.urgency}</p>
                )}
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
                  onChange={(e) => {
                    setTargetBloodBank(e.target.value);
                    clearFieldError('targetBloodBank');
                  }}
                  aria-invalid={Boolean(fieldErrors.targetBloodBank)}
                  required
                >
                  {bloodBankOptions.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.targetBloodBank && (
                  <p className="text-xs text-crimson mt-1">{fieldErrors.targetBloodBank}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="req-dept">
                  Requesting Ward / OT *
                </label>
                <select
                  id="req-dept"
                  className="form-select"
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    clearFieldError('department');
                  }}
                  aria-invalid={Boolean(fieldErrors.department)}
                  required
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
                {fieldErrors.department && (
                  <p className="text-xs text-crimson mt-1">{fieldErrors.department}</p>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="req-case-id">
                Patient Hospital Case ID / Cross-Match Specimen *
              </label>
              <input
                ref={caseIdInputRef}
                type="text"
                id="req-case-id"
                className="form-input"
                placeholder="e.g. CAS-ER-9912 / Cross-Match #XM-44"
                value={patientCaseId}
                onChange={(e) => {
                  setPatientCaseId(e.target.value);
                  clearFieldError('patientCaseId');
                }}
                aria-invalid={Boolean(fieldErrors.patientCaseId)}
                required
              />
              {fieldErrors.patientCaseId && (
                <p className="text-xs text-crimson mt-1">{fieldErrors.patientCaseId}</p>
              )}
            </div>

            {submitting && (
              <div
                id="req-submitting-status"
                role="status"
                aria-live="polite"
                className="mb-4 text-xs font-medium text-slate-600 flex items-center gap-2"
              >
                <Icons.activity size={14} />
                <span>Transmitting requisition order to {targetBloodBank}...</span>
              </div>
            )}

            <div className="pt-4 border-t border-border-light flex justify-end gap-3">
              <Link to="/hospital/dashboard" className="btn btn-secondary">
                Cancel
              </Link>
              <button
                type="submit"
                id="btn-submit-requisition"
                className="btn btn-primary"
                disabled={submitting}
                aria-busy={submitting}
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
