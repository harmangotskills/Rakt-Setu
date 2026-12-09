import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { Icons } from '../../components/Icons';
import { useAuth } from '../../hooks/useAuth';
import { useDonorProfile } from '../../hooks/useDonorProfile';
import { useConfirmDialog } from '../../hooks/useConfirmDialog';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export function DonorProfilePage() {
  const { updateSessionFields } = useAuth();
  const { donor, setDonor } = useDonorProfile();
  const { showConfirmDialog } = useConfirmDialog();
  const { showToast } = useToast();

  const photoInputRef = useRef(null);
  const docFileInputRef = useRef(null);

  const [name, setName] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Patiala');
  const [area, setArea] = useState('Urban Estate, Phase 2');
  const [savingProfile, setSavingProfile] = useState(false);

  const [photoUploading, setPhotoUploading] = useState(false);

  const [documents, setDocuments] = useState([]);
  const [docType, setDocType] = useState('DONOR_ID');
  const [docDescription, setDocDescription] = useState('');
  const [docFile, setDocFile] = useState(null);
  const [docUploading, setDocUploading] = useState(false);
  const [docFeedback, setDocFeedback] = useState(
    'Allowed formats: PDF, JPEG, PNG, WEBP (Max 5MB)'
  );

  useEffect(() => {
    if (!donor) return;
    setName(donor.name || '');
    setBloodGroup(donor.bloodGroup || 'O+');
    setEmail(donor.email || '');
    setPhone(donor.phone || '');
    setCity(donor.city || 'Patiala');
    setArea(donor.area || 'Urban Estate, Phase 2');
  }, [donor]);

  const loadDocuments = useCallback(async () => {
    try {
      const res = await ApiClient.donor.getDocuments();
      if (res && res.data && Array.isArray(res.data.documents)) {
        setDocuments(res.data.documents.filter((d) => d.documentType !== 'PROFILE_PHOTO'));
      }
    } catch {
      // Silently preserve existing docs if network fails temporarily
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);

    const updatedFields = {
      name: name.trim(),
      phone: phone.trim(),
      bloodGroup,
      city: city.trim(),
      area: area.trim(),
    };

    try {
      await ApiClient.donor.updateProfile(updatedFields);
      setDonor((prev) => (prev ? { ...prev, ...updatedFields } : prev));
      updateSessionFields({
        name: updatedFields.name,
        bloodGroup: updatedFields.bloodGroup,
      });
      showToast(
        'Profile Updated',
        'Your donor information has been saved in MongoDB.',
        'success'
      );
    } catch (err) {
      showToast('Update Failed', err.message || 'Could not update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoUploading(true);
    try {
      const res = await ApiClient.donor.uploadPhoto(file);
      const photoUrl = res?.data?.photoUrl;
      if (photoUrl) {
        setDonor((prev) => (prev ? { ...prev, profilePhoto: photoUrl } : prev));
        updateSessionFields({ profilePhoto: photoUrl });
        showToast('Avatar Updated', 'Your profile photograph has been uploaded.', 'success');
      }
    } catch (err) {
      showToast('Upload Failed', err.message || 'Failed to upload photo.', 'error');
    } finally {
      setPhotoUploading(false);
      e.target.value = '';
    }
  };

  const handleUploadDocument = async (e) => {
    e.preventDefault();
    if (!docFile) {
      showToast('Missing File', 'Please select a file to upload.', 'warning');
      return;
    }

    if (docUploading) return;
    setDocUploading(true);
    setDocFeedback('Processing multipart upload via Multer...');

    try {
      await ApiClient.donor.uploadDocument(docFile, docType, docDescription.trim());
      showToast(
        'Document Uploaded',
        `${docFile.name} saved to secure healthcare repository.`,
        'success'
      );
      setDocDescription('');
      setDocFile(null);
      if (docFileInputRef.current) {
        docFileInputRef.current.value = '';
      }
      setDocFeedback('Allowed formats: PDF, JPEG, PNG, WEBP (Max 5MB)');
      await loadDocuments();
    } catch (err) {
      showToast('Upload Error', err.message || 'Failed to upload document.', 'error');
      setDocFeedback(`Error: ${err.message || 'Failed to upload document.'}`);
    } finally {
      setDocUploading(false);
    }
  };

  const handleDeleteDocument = (doc) => {
    showConfirmDialog({
      title: 'Delete Document',
      message: 'Are you sure you want to permanently delete this document?',
      confirmText: 'Yes, Delete',
      destructive: true,
      onConfirm: async () => {
        try {
          await ApiClient.donor.deleteDocument(doc._id);
          showToast('Document Deleted', 'File removed from storage.', 'info');
          await loadDocuments();
        } catch (err) {
          showToast('Delete Failed', err.message || 'Could not delete document.', 'error');
        }
      },
    });
  };

  const vitals = donor?.healthVitals || {};
  const weightDisplay = vitals.weight || (donor?.weight ? `${donor.weight} kg` : '70 kg');
  const hbDisplay =
    vitals.hemoglobin ||
    (donor?.hemoglobin ? `${donor.hemoglobin} g/dL (Normal)` : '14.4 g/dL (Normal)');
  const bpDisplay = vitals.bloodPressure || donor?.bloodPressure || '120/80 mmHg';
  const avatarInitial = donor?.name ? donor.name.charAt(0).toUpperCase() : 'D';

  return (
    <PortalLayout
      portalRole="DONOR"
      activePageKey="profile"
      pageTitle="My Profile"
      contentStyle={{ maxWidth: '960px' }}
    >
      <PortalPageHeader
        title="Donor Profile & Health Metrics"
        subtitle="Manage your personal identification, verified blood group, contact details, and clinical vitals."
        actions={<span className="badge badge-emerald">&#10003; Verified Healthcare Identity</span>}
      />

      <div className="grid grid-cols-12 gap-6">
        <div style={{ gridColumn: 'span 4' }}>
          <div className="card p-5" style={{ padding: '24px', textAlign: 'center' }}>
            <div
              className="sidebar-user-avatar"
              id="prof-card-avatar"
              style={{
                width: '72px',
                height: '72px',
                margin: '0 auto 10px',
                fontSize: '1.5rem',
                background: 'var(--crimson-primary)',
                color: '#ffffff',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
              }}
            >
              {donor?.profilePhoto ? (
                <img
                  src={donor.profilePhoto}
                  alt={donor.name || 'Avatar'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                />
              ) : (
                avatarInitial
              )}
            </div>

            <div className="mb-3">
              <input
                ref={photoInputRef}
                type="file"
                id="donor-photo-input"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                id="btn-change-photo"
                onClick={() => photoInputRef.current?.click()}
                disabled={photoUploading}
                style={{ fontSize: '0.75rem', padding: '5px 12px', gap: '6px' }}
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                <span>{photoUploading ? 'Uploading...' : 'Upload Photo'}</span>
              </button>
              {photoUploading && (
                <div id="photo-upload-status" className="text-xs text-muted mt-1">
                  Uploading avatar photo...
                </div>
              )}
            </div>

            <h3 className="font-bold text-base text-primary" id="prof-card-name">
              {donor?.name || 'Donor Name'}
            </h3>
            <div className="badge badge-crimson mt-1 mb-4" id="prof-card-badge">
              {donor?.badge || 'Verified Donor'}
            </div>

            <div className="text-left pt-4 border-t border-border-light text-xs flex flex-col gap-3">
              <div className="flex justify-between">
                <span className="text-muted">Recorded Blood Group:</span>
                <strong className="text-crimson font-bold" id="prof-card-blood">
                  {donor?.bloodGroup || 'O+'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Weight:</span>
                <strong id="prof-card-weight">{weightDisplay}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Hemoglobin:</span>
                <strong className="text-emerald" id="prof-card-hb">
                  {hbDisplay}
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Blood Pressure:</span>
                <strong id="prof-card-bp">{bpDisplay}</strong>
              </div>
            </div>
          </div>
        </div>

        <div style={{ gridColumn: 'span 8' }}>
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Personal &amp; Contact Information</h3>
            </div>
            <div className="card-body">
              <form id="form-donor-profile" onSubmit={handleSaveProfile}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="prof-name">
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="prof-name"
                      className="form-input"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="prof-blood">
                      Blood Group
                    </label>
                    <select
                      id="prof-blood"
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
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="prof-email">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="prof-email"
                      className="form-input"
                      value={email}
                      readOnly
                      style={{ background: 'var(--slate-100)' }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="prof-phone">
                      Mobile Phone
                    </label>
                    <input
                      type="tel"
                      id="prof-phone"
                      className="form-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="form-group">
                    <label className="form-label" htmlFor="prof-city">
                      City
                    </label>
                    <input
                      type="text"
                      id="prof-city"
                      className="form-input"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="prof-area">
                      Area / Locality
                    </label>
                    <input
                      type="text"
                      id="prof-area"
                      className="form-input"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-border-light flex justify-end">
                  <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                    {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="card mt-6">
            <div className="card-header flex justify-between items-center">
              <div>
                <h3 className="card-title">Verified Identity &amp; Clinical Documents</h3>
                <p className="text-xs text-muted mt-0.5">
                  Upload identity proof or medical reports (Multer File Upload: JPEG, PNG, WEBP,
                  PDF up to 5MB).
                </p>
              </div>
              <span className="badge badge-slate" id="doc-count-badge">
                {documents.length} Document{documents.length === 1 ? '' : 's'}
              </span>
            </div>

            <div className="card-body">
              <form
                id="form-upload-document"
                noValidate
                onSubmit={handleUploadDocument}
                className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-4"
              >
                <div className="grid grid-cols-12 gap-3 items-end">
                  <div style={{ gridColumn: 'span 4' }}>
                    <label className="form-label" htmlFor="doc-type-select">
                      Document Classification
                    </label>
                    <select
                      id="doc-type-select"
                      className="form-select text-xs"
                      value={docType}
                      onChange={(e) => setDocType(e.target.value)}
                    >
                      <option value="DONOR_ID">
                        Government Photo ID (Aadhaar / Voter / License)
                      </option>
                      <option value="MEDICAL_CERT">
                        Clinical Vitals &amp; Blood Screening Report
                      </option>
                    </select>
                  </div>

                  <div style={{ gridColumn: 'span 4' }}>
                    <label className="form-label" htmlFor="doc-desc-input">
                      Document Description
                    </label>
                    <input
                      type="text"
                      id="doc-desc-input"
                      className="form-input text-xs"
                      placeholder="e.g. Identity Proof / Medical Certificate"
                      value={docDescription}
                      onChange={(e) => setDocDescription(e.target.value)}
                    />
                  </div>

                  <div style={{ gridColumn: 'span 4' }}>
                    <label className="form-label" htmlFor="doc-file-input">
                      Select File (Max 5MB)
                    </label>
                    <input
                      ref={docFileInputRef}
                      type="file"
                      id="doc-file-input"
                      className="form-input text-xs"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                      required
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-200">
                  <div className="text-xs text-muted" id="doc-upload-feedback">
                    {docFeedback}
                  </div>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    id="btn-upload-doc"
                    disabled={docUploading}
                    style={{ gap: '6px' }}
                  >
                    <Icons.upload size={14} />
                    <span>{docUploading ? 'Uploading...' : 'Upload Document'}</span>
                  </button>
                </div>
              </form>

              <div id="donor-documents-container">
                {documents.length === 0 ? (
                  <div className="text-center text-muted text-xs py-4">
                    No verified documents uploaded yet. Upload your ID or medical certificate above.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {documents.map((doc) => {
                      const isPdf = doc.mimeType && doc.mimeType.includes('pdf');
                      return (
                        <div
                          key={doc._id}
                          className="flex justify-between items-center p-3 border border-slate-200 rounded-lg bg-white"
                          style={{ transition: 'border-color 0.15s ease' }}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '6px',
                                background: 'var(--slate-100)',
                                color: 'var(--text-secondary)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                              }}
                            >
                              {isPdf ? <Icons.fileText size={16} /> : <Icons.image size={16} />}
                            </div>
                            <div>
                              <div className="font-bold text-xs text-slate-800">
                                {doc.originalName}
                              </div>
                              <div className="text-xs text-muted flex gap-2">
                                <span className="badge badge-slate" style={{ fontSize: '0.65rem' }}>
                                  {doc.documentType}
                                </span>
                                <span>{(doc.fileSize / 1024).toFixed(1)} KB</span>
                                <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <a
                              href={`/api/donors/documents/${doc._id}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-secondary btn-sm"
                              style={{
                                fontSize: '0.75rem',
                                padding: '5px 10px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                              }}
                            >
                              <Icons.eye size={14} />
                              <span>View</span>
                            </a>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm text-crimson"
                              onClick={() => handleDeleteDocument(doc)}
                              style={{ padding: '5px 8px' }}
                              title="Delete Document"
                              aria-label={`Delete ${doc.originalName}`}
                            >
                              <Icons.trash size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
