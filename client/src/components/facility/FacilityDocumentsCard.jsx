import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Icons } from '../Icons';
import { useConfirmDialog } from '../../hooks/useConfirmDialog';
import { useToast } from '../../hooks/useToast';

export function FacilityDocumentsCard({
  title,
  subtitle,
  badgeLabel,
  placeholder,
  fileLabel,
  emptyText,
  formId,
  descInputId,
  fileInputId,
  uploadBtnId,
  listContainerId,
  viewBaseUrl = '/api/hospitals/documents',
  fetchDocuments,
  uploadDocument,
  deleteDocument,
}) {
  const { showConfirmDialog } = useConfirmDialog();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [documents, setDocuments] = useState([]);
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadDocs = useCallback(async () => {
    try {
      const res = await fetchDocuments();
      if (res && res.data && Array.isArray(res.data.documents)) {
        setDocuments(res.data.documents.filter((d) => d.documentType !== 'PROFILE_PHOTO'));
      }
    } catch {
      // Keep current list on transient error
    }
  }, [fetchDocuments]);

  useEffect(() => {
    loadDocs();
  }, [loadDocs]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Missing File', 'Please select a regulatory or license document.', 'warning');
      return;
    }
    if (uploading) return;

    setUploading(true);
    try {
      await uploadDocument(selectedFile, 'FACILITY_LICENSE', description.trim());
      showToast(
        'Document Uploaded',
        `${selectedFile.name} saved to facility regulatory ledger.`,
        'success'
      );
      setDescription('');
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      await loadDocs();
    } catch (err) {
      showToast('Upload Error', err.message || 'Failed to upload document.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (doc) => {
    showConfirmDialog({
      title: 'Delete Document',
      message: 'Are you sure you want to permanently delete this facility document?',
      confirmText: 'Yes, Delete',
      destructive: true,
      onConfirm: async () => {
        try {
          await deleteDocument(doc._id);
          showToast('Document Deleted', 'File removed from facility repository.', 'info');
          await loadDocs();
        } catch (err) {
          showToast('Delete Failed', err.message || 'Could not delete document.', 'error');
        }
      },
    });
  };

  return (
    <div className="card mt-6">
      <div className="card-header flex justify-between items-center">
        <div>
          <h3 className="card-title">{title}</h3>
          <p className="text-xs text-muted mt-0.5">{subtitle}</p>
        </div>
        <span className="badge badge-emerald">{badgeLabel}</span>
      </div>

      <div className="card-body">
        <form
          id={formId}
          noValidate
          onSubmit={handleUpload}
          className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-4"
        >
          <div className="grid grid-cols-12 gap-3 items-end">
            <div style={{ gridColumn: 'span 5' }}>
              <label className="form-label" htmlFor={descInputId}>
                Document Title / Description
              </label>
              <input
                type="text"
                id={descInputId}
                className="form-input text-xs"
                placeholder={placeholder}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div style={{ gridColumn: 'span 5' }}>
              <label className="form-label" htmlFor={fileInputId}>
                {fileLabel}
              </label>
              <input
                ref={fileInputRef}
                type="file"
                id={fileInputId}
                className="form-input text-xs"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                required
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <button
                type="submit"
                className="btn btn-primary btn-sm w-full"
                id={uploadBtnId}
                disabled={uploading}
                style={{ gap: '6px' }}
              >
                <Icons.upload size={14} />
                <span>{uploading ? 'Uploading...' : 'Upload'}</span>
              </button>
            </div>
          </div>
        </form>

        <div id={listContainerId}>
          {documents.length === 0 ? (
            <div className="text-center text-muted text-xs py-4">{emptyText}</div>
          ) : (
            <div className="flex flex-col gap-2">
              {documents.map((doc) => {
                const isPdf = doc.mimeType && doc.mimeType.includes('pdf');
                return (
                  <div
                    key={doc._id}
                    className="p-3 border border-slate-200 rounded-lg bg-white flex justify-between items-center"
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
                        <div className="font-bold text-xs text-slate-800">{doc.originalName}</div>
                        <div className="text-xs text-muted flex gap-2">
                          <span className="badge badge-slate" style={{ fontSize: '0.65rem' }}>
                            {doc.documentType}
                          </span>
                          <span>{(doc.fileSize / 1024).toFixed(1)} KB</span>
                          <span>{doc.description || 'Facility Record'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={`${viewBaseUrl}/${doc._id}`}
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
                        onClick={() => handleDelete(doc)}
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
  );
}
