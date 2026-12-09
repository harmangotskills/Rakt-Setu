import React, { useEffect, useState } from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { FacilityDocumentsCard } from '../../components/facility/FacilityDocumentsCard';
import { useAuth } from '../../hooks/useAuth';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';

export function BloodBankProfilePage() {
  const { updateSessionFields } = useAuth();
  const { facility: bank, setFacility } = useFacilityProfile('BLOOD_BANK');
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [license, setLicense] = useState('');
  const [capacity, setCapacity] = useState('2,500 Units');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [city, setCity] = useState('Patiala');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!bank) return;
    setName(bank.name || '');
    setLicense(bank.license || '');
    setCapacity(bank.storageCapacity || '2,500 Units');
    setEmergencyPhone(bank.emergencyPhone || '+91 175 221 9999');
    setCity(bank.city || 'Patiala');
  }, [bank]);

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
      const targetId = bank?._id || bank?.facilityId || 'bb_01';
      await ApiClient.hospitals.updateProfile(targetId, updated);
      setFacility((prev) => (prev ? { ...prev, ...updated } : prev));
      updateSessionFields({ facilityName: updated.name });
      showToast('Profile Updated', 'Depot information saved to MongoDB.', 'success');
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to update depot profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalLayout
      portalRole="BLOOD_BANK"
      activePageKey="profile"
      pageTitle="Facility Profile"
      contentStyle={{ maxWidth: '900px' }}
    >
      <PortalPageHeader
        title="Depot Facility Profile & Regulatory Credentials"
        subtitle="FDA drug license records, cold storage unit capacity, and regional emergency distribution jurisdiction."
        actions={<span className="badge badge-emerald">&#10003; Licensed Central Depot</span>}
      />

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Facility Profile &amp; Storage Specs</h3>
        </div>
        <div className="card-body">
          <form id="form-bloodbank-profile" onSubmit={handleSave}>
            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="bb-name">
                  Blood Bank Name
                </label>
                <input
                  type="text"
                  id="bb-name"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="bb-lic">
                  FDA License / Registration ID
                </label>
                <input
                  type="text"
                  id="bb-lic"
                  className="form-input"
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label" htmlFor="bb-cap">
                  Cold Storage Max Capacity
                </label>
                <input
                  type="text"
                  id="bb-cap"
                  className="form-input"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="bb-phone">
                  Dispatch Desk Hotline
                </label>
                <input
                  type="tel"
                  id="bb-phone"
                  className="form-input"
                  value={emergencyPhone}
                  onChange={(e) => setEmergencyPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="bb-city">
                Operational Sector / District
              </label>
              <input
                type="text"
                id="bb-city"
                className="form-input"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>

            <div className="pt-4 border-t border-border-light flex justify-end">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving Credentials...' : 'Save Depot Credentials'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <FacilityDocumentsCard
        title="Regulatory & License Documentation"
        subtitle="Upload verified FDA Drug License or State Blood Transfusion Council accreditation (Multer File Upload: PDF, JPEG, PNG, WEBP)."
        badgeLabel="Verified Compliance"
        placeholder="e.g. FDA Blood Bank License 2026-2028"
        fileLabel="Select License Document (PDF / Images up to 5MB)"
        emptyText="No regulatory licenses or certificates uploaded yet."
        formId="form-upload-bb-doc"
        descInputId="bb-doc-desc"
        fileInputId="bb-doc-file"
        uploadBtnId="btn-upload-bb-doc"
        listContainerId="bloodbank-docs-list"
        viewBaseUrl="/api/documents"
        fetchDocuments={ApiClient.bloodBank.getDocuments}
        uploadDocument={ApiClient.bloodBank.uploadDocument}
        deleteDocument={ApiClient.bloodBank.deleteDocument}
      />
    </PortalLayout>
  );
}
