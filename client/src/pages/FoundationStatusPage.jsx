import React, { useEffect, useState } from 'react';
import { healthService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { useConfirmDialog } from '../hooks/useConfirmDialog';
import { PortalLayout } from '../layouts/PortalLayout';
import {
  BloodGroupBadge,
  Button,
  DataTable,
  Dropdown,
  EmptyState,
  FormInput,
  FormSelect,
  Modal,
  PortalPageHeader,
  SearchInput,
  StatCard,
  StatusBadge
} from '../components';
import PrintEngine from '../utils/printEngine';

const SAMPLE_MATRIX = [
  { id: '1', group: 'O-', component: 'Packed RBCs', status: 'Adequate', units: 12 },
  { id: '2', group: 'AB-', component: 'Platelets', status: 'Critical', units: 2 },
  { id: '3', group: 'O+', component: 'Whole Blood', status: 'Confirmed', units: 24 }
];

export function FoundationStatusPage() {
  const { session, loading: authLoading, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const { showConfirmDialog } = useConfirmDialog();

  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(null);
  const [previewRole, setPreviewRole] = useState('DONOR');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    healthService
      .check()
      .then((res) => {
        if (active) {
          setHealth(res);
          setHealthError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setHealthError(err.message || 'Backend health check unavailable');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredRows = SAMPLE_MATRIX.filter(
    (row) =>
      row.group.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.component.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <PortalLayout portalRole={previewRole} activePageKey="dashboard" pageTitle="Shared Shell Verification">
      <PortalPageHeader
        title="Rakt-Setu Shared Component Architecture"
        subtitle="Phase 3 shared layout, navigation, feedback, form, table, and isolated printing component verification."
        actions={
          <div className="flex items-center gap-2">
            <Dropdown
              label={`Role Shell: ${previewRole}`}
              items={[
                { key: 'DONOR', label: 'Donor Shell', onClick: () => setPreviewRole('DONOR') },
                { key: 'HOSPITAL', label: 'Hospital Shell', onClick: () => setPreviewRole('HOSPITAL') },
                { key: 'BLOOD_BANK', label: 'Blood Bank Shell', onClick: () => setPreviewRole('BLOOD_BANK') }
              ]}
            />
            <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)}>
              Open Modal
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-6 mb-8">
        <StatCard
          label="Backend API Proxy"
          value={health ? 'Connected' : healthError ? 'Offline' : 'Checking...'}
          icon="activity"
          iconTone="emerald"
          meta={health ? `${health.database} • ${health.environment}` : healthError || 'Probing /api/health'}
        />
        <StatCard
          label="AuthContext Cookie Check"
          value={authLoading ? '...' : isAuthenticated ? session.name : 'Guest'}
          icon="user"
          iconTone="crimson"
          meta={isAuthenticated ? session.role : 'HttpOnly session check ready'}
        />
        <StatCard
          label="Shared Print Templates"
          value={7}
          animateCount
          icon="printer"
          iconTone="purple"
          meta="Requisition, Pass, Cert, Transfer, Dispatch, Inventory, HTML"
        />
      </div>

      <div className="card mb-8">
        <div className="card-header">
          <div>
            <h3 className="card-title">Interactive Feedback &amp; Print Controls</h3>
            <div className="card-subtitle">ToastContext, ConfirmDialogContext, DataTable, and PrintEngine</div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => showToast('System Ready', 'Toast notification system active.', 'success')}
            >
              Trigger Toast
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() =>
                showConfirmDialog({
                  title: 'Verify Confirm Dialog',
                  message: 'Confirm async safety dialog interaction?',
                  confirmText: 'Confirm Action',
                  isDanger: true,
                  onConfirm: async () => {
                    showToast('Confirmed', 'Async confirmation resolved cleanly.', 'info');
                  }
                })
              }
            >
              Confirm Dialog
            </Button>
            <Button
              variant="purple"
              size="sm"
              onClick={() => PrintEngine.printInventoryReport({ name: 'Patiala Central Blood Centre' })}
            >
              Print Audit
            </Button>
          </div>
        </div>
        <div className="card-body">
          <div className="flex justify-between items-center mb-4 gap-4">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              onClear={() => setSearchQuery('')}
              placeholder="Filter component preview..."
              style={{ maxWidth: '280px', width: '100%' }}
            />
            <div className="flex gap-2">
              <StatusBadge>Confirmed</StatusBadge>
              <StatusBadge>Dispatched</StatusBadge>
              <StatusBadge>Pending</StatusBadge>
              <StatusBadge>Critical</StatusBadge>
            </div>
          </div>

          <DataTable
            columns={[
              {
                key: 'group',
                header: 'Blood Group',
                render: (r) => <BloodGroupBadge group={r.group} size="sm" />
              },
              { key: 'component', header: 'Component' },
              {
                key: 'units',
                header: 'Available',
                render: (r) => <strong>{r.units} Units</strong>
              },
              {
                key: 'status',
                header: 'Status',
                render: (r) => <StatusBadge>{r.status}</StatusBadge>
              }
            ]}
            data={filteredRows}
            emptyMessage={
              <EmptyState
                icon="search"
                title="No Matching Rows"
                subtitle="Clear the filter to view shared table entries."
              />
            }
          />
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Shared Modal & Form Controls"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setIsModalOpen(false);
                showToast('Modal Action', 'Form controls verified inside shared Modal.', 'success');
              }}
            >
              Confirm
            </Button>
          </>
        }
      >
        <FormInput label="Sample Facility Input" defaultValue="Patiala Central Blood Centre" />
        <FormSelect
          label="Portal Theme Selector"
          value={previewRole}
          onChange={(e) => setPreviewRole(e.target.value)}
          options={[
            { value: 'DONOR', label: 'Donor Portal' },
            { value: 'HOSPITAL', label: 'Hospital Portal' },
            { value: 'BLOOD_BANK', label: 'Blood Bank Portal' }
          ]}
        />
      </Modal>
    </PortalLayout>
  );
}
