import React, { useEffect, useState } from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { FacilityDocumentsCard } from '../../components/facility/FacilityDocumentsCard';
import { useAuth } from '../../hooks/useAuth';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';

export function HospitalProfilePage() {
  const { updateSessionFields } = useAuth();
  const { facility: hospital, setFacility } = useFacilityProfile('HOSPITAL');
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [license, setLicense] = useState('');
  const [facilityType, setFacilityType] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [city, setCity] = useState('Patiala');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!hospital) return;
    setName(hospital.name || '');
    setLicense(hospital.license || '');
    setFacilityType(hospital.type || 'Hospital');
    setEmergencyPhone(hospital.emergencyPhone || '');
    setCity(hospital.city || 'Patiala');
  }, [hospital]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);

    const updated = {
      name: name.trim(),
      emergencyPhone: emergencyPhone.trim(),
      city: city.trim(),
    };

    try {
      const targetId = hospital?._id || hospital?.facilityId || 'hosp_01';
      await ApiClient.hospitals.updateProfile(targetId, updated);
      setFacility((prev) => (prev ? { ...prev, ...updated } : prev));
      updateSessionFields({ facilityName: updated.name });
      showToast(
        'Hospital Profile Saved',
        'Clinical facility credentials updated in MongoDB.',
        'success'
      );
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to update hospital profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout
      portalRole="HOSPITAL"
      activePageKey="profile"
      pageTitle="Hospital Profile"
      contentStyle={{ maxWidth: '900px' }}
    >
      <PortalPageHeader
        title="Hospital Profile & Accreditation"
        subtitle="Facility credentials, NABH accreditation ID, trauma tier, and emergency contact points."
        actions={<span className="badge badge-emerald">&#10003; Verified Healthcare Provider</span>}
      />

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Facility Information</h3>
        </div>
        <div className="card-body">
          <form id="form-hospital-profile" onSubmit={handleSave}>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="hosp-name">
                  Hospital Name
                </label>
                <input
                  type="text"
                  id="hosp-name"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="hosp-lic">
                  NABH License / Registration ID
                </label>
                <input
                  type="text"
                  id="hosp-lic"
                  className="form-input"
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="hosp-type">
                  Clinical Tier
                </label>
                <input
                  type="text"
                  id="hosp-type"
                  className="form-input"
                  value={facilityType}
                  onChange={(e) => setFacilityType(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="hosp-phone">
                  Emergency Hotline Phone
                </label>
                <input
                  type="tel"
                  id="hosp-phone"
                  className="form-input"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="hosp-city">
                Operational City / District
              </label>
              <input
                type="text"
                id="hosp-city"
                className="form-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>

            <div className="pt-4 border-t border-border-light flex justify-end">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving Credentials...' : 'Save Facility Credentials'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <FacilityDocumentsCard
        title="Hospital Accreditation & License Documentation"
        subtitle="Upload verified NABH Certification or State Health Department Registration (Multer File Upload: PDF, JPEG, PNG, WEBP)."
        badgeLabel="Verified Hospital"
        placeholder="e.g. NABH Accreditation Certificate 2024-2027"
        fileLabel="Select Certificate Document (PDF / Images up to 5MB)"
        emptyText="No regulatory or accreditation documents uploaded yet. Upload NABH or State Health registration above."
        formId="form-upload-hospital-doc"
        descInputId="hosp-doc-desc"
        fileInputId="hosp-doc-file"
        uploadBtnId="btn-upload-hosp-doc"
        listContainerId="hospital-docs-list"
        viewBaseUrl="/api/hospitals/documents"
        fetchDocuments={ApiClient.hospitals.getDocuments}
        uploadDocument={ApiClient.hospitals.uploadDocument}
        deleteDocument={ApiClient.hospitals.deleteDocument}
      />
    </PortalLayout>
  );
}
