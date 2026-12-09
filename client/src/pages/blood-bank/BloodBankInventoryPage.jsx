import React, { useCallback, useEffect, useState } from 'react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { Modal } from '../../components/Modal';
import { SearchInput } from '../../components/SearchInput';
import { Icons } from '../../components/Icons';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import { useConfirmDialog } from '../../hooks/useConfirmDialog';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';
import PrintEngine from '../../utils/printEngine';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const COMPONENT_TYPES = ['Whole Blood', 'Packed RBCs', 'Platelets', 'Plasma'];
const UNIT_STATUSES = ['available', 'reserved', 'used', 'expired'];

const INITIAL_STOCK = {
  'A+': 0,
  'A-': 0,
  'B+': 0,
  'B-': 0,
  'AB+': 0,
  'AB-': 0,
  'O+': 0,
  'O-': 0,
};

export function BloodBankInventoryPage() {
  const { facility: bank } = useFacilityProfile('BLOOD_BANK');
  const { showConfirmDialog } = useConfirmDialog();
  const { showToast } = useToast();

  const [stockSummary, setStockSummary] = useState(INITIAL_STOCK);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [intakeGroup, setIntakeGroup] = useState(null);
  const [componentType, setComponentType] = useState('Whole Blood');
  const [unitBarcode, setUnitBarcode] = useState('');
  const [donorName, setDonorName] = useState('Registered Voluntary Donor');
  const [submitting, setSubmitting] = useState(false);

  const [editingUnit, setEditingUnit] = useState(null);
  const [editStatus, setEditStatus] = useState('available');
  const [editComponent, setEditComponent] = useState('Whole Blood');
  const [updatingUnit, setUpdatingUnit] = useState(false);

  const openEditUnitModal = (unit) => {
    setEditingUnit(unit);
    setEditStatus(unit.status || 'available');
    setEditComponent(unit.componentType || 'Whole Blood');
  };

  const handleConfirmUnitUpdate = async (e) => {
    e.preventDefault();
    if (!editingUnit || updatingUnit) return;

    setUpdatingUnit(true);
    try {
      await ApiClient.inventory.updateUnit(editingUnit._id, {
        status: editStatus,
        componentType: editComponent,
      });
      showToast('Unit Updated', `Blood unit ${editingUnit.unitId} updated.`, 'success');
      setEditingUnit(null);
      await loadInventory();
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to update blood unit.', 'error');
    } finally {
      setUpdatingUnit(false);
    }
  };

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await ApiClient.inventory.getAll(params);
      if (res && res.success && res.data) {
        if (res.data.summary && res.data.summary.stockByGroup) {
          setStockSummary({ ...INITIAL_STOCK, ...res.data.summary.stockByGroup });
        }
        if (Array.isArray(res.data.units)) {
          setUnits(res.data.units);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const openRestockModal = (bg) => {
    setIntakeGroup(bg);
    setComponentType('Whole Blood');
    setUnitBarcode(`RK-${Math.floor(1000 + Math.random() * 9000)}`);
    setDonorName('Registered Voluntary Donor');
  };

  const handleConfirmIntake = async (e) => {
    e.preventDefault();
    if (!intakeGroup || submitting) return;

    setSubmitting(true);
    const resolvedUnitId = unitBarcode.trim() || `RK-${Date.now()}`;
    const resolvedDonorName = donorName.trim() || 'Voluntary Donor';

    try {
      await ApiClient.inventory.addUnit({
        unitId: resolvedUnitId,
        bloodType: intakeGroup,
        componentType,
        donorName: resolvedDonorName,
        facilityName: bank?.name || 'Patiala Central Blood Centre',
      });
      setIntakeGroup(null);
      showToast(
        'Batch Logged',
        `Blood unit ${resolvedUnitId} (${intakeGroup}) saved in MongoDB.`,
        'success'
      );
      await loadInventory();
    } catch (err) {
      showToast('Intake Error', err.message || 'Failed to add blood unit.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUnit = (unit) => {
    showConfirmDialog({
      title: 'Discard Blood Unit',
      message: `Are you sure you want to remove unit ${unit.unitId} (${unit.bloodType}) from active storage?`,
      confirmText: 'Remove Unit',
      destructive: true,
      onConfirm: async () => {
        try {
          await ApiClient.inventory.deleteUnit(unit._id);
          showToast('Unit Removed', `Unit ${unit.unitId} removed from registry.`, 'info');
          await loadInventory();
        } catch (err) {
          showToast('Delete Failed', err.message || 'Unable to delete unit.', 'error');
        }
      },
    });
  };

  return (
    <PortalLayout
      portalRole="BLOOD_BANK"
      activePageKey="inventory"
      pageTitle="Cold Storage Stock"
    >
      <PortalPageHeader
        title="Cold Storage Component Inventory"
        subtitle="Temperature-controlled storage management for Whole Blood, Packed RBCs, Platelets, and Frozen Plasma."
        actions={
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => PrintEngine.printInventoryReport(bank || {}, stockSummary)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            >
              <Icons.printer size={13} />
              <span>Print Stock Audit</span>
            </button>
            <span className="cold-chain-temp-chip">
              <span className="rack-temp-indicator" /> {bank?.coldStorageTemp || '3.8 °C'} Calibrated
            </span>
          </div>
        }
      />

      {loading && units.length === 0 ? (
        <LoadingSpinner label="Loading cold-storage rack inventory..." />
      ) : (
        <>
          <div className="inventory-grid" id="bloodbank-inventory-grid">
            {BLOOD_GROUPS.map((group) => {
              const count = stockSummary[group] || 0;
              const isCritical = count < 5;

              return (
                <div
                  key={group}
                  className={`bloodbank-batch-card${isCritical ? ' border-red-300' : ''}`}
                >
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <span className="blood-badge" style={{ fontSize: '1.1rem' }}>
                        {group}
                      </span>
                      <span className={`badge ${isCritical ? 'badge-crimson' : 'badge-emerald'}`}>
                        {isCritical ? 'Low Reserve' : 'Optimal'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-extrabold text-slate-900">{count}</span>
                      <span className="text-xs text-muted"> Units Available</span>
                    </div>
                  </div>

                  <div className="stock-count-row">
                    <span className="text-muted">Storage Protocol:</span>
                    <span className="font-bold">Cold Chain Tested</span>
                  </div>
                  <div className="stock-count-row">
                    <span className="text-muted">Storage Temp:</span>
                    <span className="font-bold">2.0&deg;C - 6.0&deg;C</span>
                  </div>

                  <div className="flex gap-2 mt-4 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm flex-1"
                      onClick={() => openRestockModal(group)}
                    >
                      + Intake Batch
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="card mt-8">
            <div
              className="card-header"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <h3 className="card-title">Individual Unit Batch Ledger</h3>
                <div className="card-subtitle">
                  Barcode-tracked bags with expiry and reservation status
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {['ALL', 'available', 'reserved', 'used', 'expired'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`btn btn-sm btn-secondary${statusFilter === st ? ' active' : ''}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st === 'ALL' ? 'All Statuses' : st}
                  </button>
                ))}
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search barcode or donor..."
                  ariaLabel="Search inventory batches"
                />
              </div>
            </div>

            <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Unit Barcode</th>
                    <th>Group</th>
                    <th>Component</th>
                    <th>Donor Source</th>
                    <th>Expiry Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {units.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center text-muted py-6 text-xs">
                        No blood units found matching your filter.
                      </td>
                    </tr>
                  ) : (
                    units.map((u) => (
                      <tr key={u._id || u.unitId}>
                        <td>
                          <strong className="font-mono">{u.unitId}</strong>
                        </td>
                        <td>
                          <span className="blood-badge">{u.bloodType}</span>
                        </td>
                        <td>{u.componentType}</td>
                        <td>{u.donorName || 'Voluntary Donor'}</td>
                        <td>
                          {u.expiryDate
                            ? new Date(u.expiryDate).toLocaleDateString()
                            : 'Scheduled'}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              u.status === 'available'
                                ? 'badge-emerald'
                                : u.status === 'reserved'
                                ? 'badge-amber'
                                : u.status === 'used'
                                ? 'badge-sky'
                                : 'badge-crimson'
                            }`}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => openEditUnitModal(u)}
                              aria-label={`Edit ${u.unitId}`}
                            >
                              Edit
                            </button>
                            {u.status === 'available' && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm text-crimson"
                                onClick={() => handleDeleteUnit(u)}
                                aria-label={`Remove ${u.unitId}`}
                              >
                                <Icons.trash size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal
        isOpen={Boolean(intakeGroup)}
        onClose={() => !submitting && setIntakeGroup(null)}
        title={`Intake & Screen Component Batch (${intakeGroup || ''})`}
        maxWidth="460px"
      >
        <form id="form-bb-stock" onSubmit={handleConfirmIntake}>
          <div className="form-group">
            <label className="form-label" htmlFor="bb-stock-component">
              Component Type
            </label>
            <select
              id="bb-stock-component"
              className="form-select"
              value={componentType}
              onChange={(e) => setComponentType(e.target.value)}
            >
              {COMPONENT_TYPES.map((comp) => (
                <option key={comp} value={comp}>
                  {comp}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bb-batch-id">
              Unit Barcode / Screening ID
            </label>
            <input
              type="text"
              id="bb-batch-id"
              className="form-input"
              value={unitBarcode}
              onChange={(e) => setUnitBarcode(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bb-donor-name">
              Voluntary Donor Name
            </label>
            <input
              type="text"
              id="bb-donor-name"
              className="form-input"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-200">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              id="btn-bb-stock-cancel"
              onClick={() => setIntakeGroup(null)}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-purple btn-sm"
              id="btn-bb-stock-submit"
              disabled={submitting}
            >
              {submitting ? 'Logging Batch...' : 'Confirm Storage Intake'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(editingUnit)}
        onClose={() => !updatingUnit && setEditingUnit(null)}
        title={`Update Blood Unit (${editingUnit?.unitId || ''})`}
        maxWidth="440px"
      >
        <form id="form-bb-edit-unit" onSubmit={handleConfirmUnitUpdate}>
          <div className="form-group">
            <label className="form-label" htmlFor="bb-edit-status">
              Storage Status
            </label>
            <select
              id="bb-edit-status"
              className="form-select"
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
            >
              {UNIT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="bb-edit-component">
              Component Type
            </label>
            <select
              id="bb-edit-component"
              className="form-select"
              value={editComponent}
              onChange={(e) => setEditComponent(e.target.value)}
            >
              {COMPONENT_TYPES.map((comp) => (
                <option key={comp} value={comp}>
                  {comp}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-200">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setEditingUnit(null)}
              disabled={updatingUnit}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-purple btn-sm"
              id="btn-bb-edit-submit"
              disabled={updatingUnit}
            >
              {updatingUnit ? 'Saving...' : 'Save Unit Update'}
            </button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
}
