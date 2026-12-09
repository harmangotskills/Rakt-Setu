import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { PortalPageHeader } from '../../components/PortalPageHeader';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { SearchInput } from '../../components/SearchInput';
import { Modal } from '../../components/Modal';
import { Icons } from '../../components/Icons';
import { useFacilityProfile } from '../../hooks/useFacilityProfile';
import { useToast } from '../../hooks/useToast';
import ApiClient from '../../services/api';
import PrintEngine from '../../utils/printEngine';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const INITIAL_SUMMARY = {
  'A+': 0,
  'A-': 0,
  'B+': 0,
  'B-': 0,
  'AB+': 0,
  'AB-': 0,
  'O+': 0,
  'O-': 0,
};

export function HospitalInventoryPage() {
  const { facility: hospital, setFacility } = useFacilityProfile('HOSPITAL');
  const { showToast } = useToast();

  const [stockSummary, setStockSummary] = useState(INITIAL_SUMMARY);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [groupFilter, setGroupFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [editGroup, setEditGroup] = useState(null);
  const [wholeBlood, setWholeBlood] = useState(0);
  const [prbc, setPrbc] = useState(0);
  const [platelets, setPlatelets] = useState(0);
  const [plasma, setPlasma] = useState(0);
  const [savingStock, setSavingStock] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadInventory() {
      setLoading(true);
      try {
        const res = await ApiClient.inventory.getAll();
        if (cancelled) return;
        if (res && res.success && res.data) {
          if (res.data.summary && res.data.summary.stockByGroup) {
            setStockSummary({ ...INITIAL_SUMMARY, ...res.data.summary.stockByGroup });
          }
          if (Array.isArray(res.data.units)) {
            setUnits(res.data.units);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadInventory();
    return () => {
      cancelled = true;
    };
  }, []);

  const componentBreakdown = useMemo(() => {
    const map = {};
    const facInv = hospital?.inventory || {};
    BLOOD_GROUPS.forEach((g) => {
      const entry = facInv[g];
      if (entry && typeof entry === 'object' && entry.total !== undefined) {
        map[g] = {
          wholeBlood: Number(entry.wholeBlood) || 0,
          prbc: Number(entry.prbc) || 0,
          platelets: Number(entry.platelets) || 0,
          plasma: Number(entry.plasma) || 0,
        };
      } else {
        map[g] = { wholeBlood: 0, prbc: 0, platelets: 0, plasma: 0 };
      }
    });
    const hasHospitalEntries = BLOOD_GROUPS.some((g) => {
      const e = facInv[g];
      return e && typeof e === 'object' && e.total !== undefined;
    });
    if (!hasHospitalEntries) {
      units
        .filter((u) => !u.status || u.status === 'available')
        .forEach((u) => {
          const bucket = map[u.bloodType];
          if (!bucket) return;
          const comp = String(u.componentType || '').toLowerCase();
          if (comp.includes('platelet')) bucket.platelets += 1;
          else if (comp.includes('plasma')) bucket.plasma += 1;
          else if (comp.includes('prbc') || comp.includes('rbc') || comp.includes('packed'))
            bucket.prbc += 1;
          else bucket.wholeBlood += 1;
        });
    }
    return map;
  }, [hospital?.inventory, units]);

  const getGroupTotal = (bg) => {
    const entry = hospital?.inventory?.[bg];
    if (entry && typeof entry === 'object' && entry.total !== undefined) {
      return Number(entry.total) || 0;
    }
    if (typeof entry === 'number') return entry;
    return stockSummary[bg] || 0;
  };

  const openEditStockModal = (bg) => {
    const breakdown = componentBreakdown[bg];
    const currentTotal = getGroupTotal(bg);
    const breakdownSum =
      breakdown.wholeBlood + breakdown.prbc + breakdown.platelets + breakdown.plasma;
    setEditGroup(bg);
    setWholeBlood(breakdownSum > 0 ? breakdown.wholeBlood : currentTotal);
    setPrbc(breakdownSum > 0 ? breakdown.prbc : 0);
    setPlatelets(breakdownSum > 0 ? breakdown.platelets : 0);
    setPlasma(breakdownSum > 0 ? breakdown.plasma : 0);
  };

  const handleSaveHospitalStock = async (e) => {
    e.preventDefault();
    if (!editGroup || savingStock) return;

    const wb = Math.max(0, parseInt(wholeBlood, 10) || 0);
    const rb = Math.max(0, parseInt(prbc, 10) || 0);
    const pl = Math.max(0, parseInt(platelets, 10) || 0);
    const ps = Math.max(0, parseInt(plasma, 10) || 0);
    const total = wb + rb + pl + ps;
    const status = total >= 5 ? 'Adequate' : 'Low Stock';

    const updatedGroup = { wholeBlood: wb, prbc: rb, platelets: pl, plasma: ps, total, status };
    const targetId = hospital?._id || hospital?.facilityId || 'hosp_01';

    setSavingStock(true);
    try {
      await ApiClient.hospitals.updateProfile(targetId, {
        inventory: { [editGroup]: updatedGroup },
      });
      setFacility((prev) =>
        prev
          ? {
              ...prev,
              inventory: {
                ...(prev.inventory || {}),
                [editGroup]: updatedGroup,
              },
            }
          : prev
      );
      showToast('Inventory Updated', `${editGroup} reserve updated to ${total} units.`, 'success');
      setEditGroup(null);
    } catch (err) {
      showToast('Update Failed', err.message || 'Unable to update hospital inventory.', 'error');
    } finally {
      setSavingStock(false);
    }
  };

  const visibleGroups = useMemo(() => {
    return BLOOD_GROUPS.filter((bg) => {
      if (groupFilter !== 'ALL' && bg !== groupFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return bg.toLowerCase().includes(q);
    });
  }, [groupFilter, searchQuery]);

  const handlePrintAudit = () => {
    const auditMap = {};
    BLOOD_GROUPS.forEach((bg) => {
      const comp = componentBreakdown[bg];
      const compSum = comp.wholeBlood + comp.prbc + comp.platelets + comp.plasma;
      auditMap[bg] = compSum > 0 ? comp : stockSummary[bg] || 0;
    });
    PrintEngine.printInventoryReport(hospital || {}, auditMap);
  };

  return (
    <PortalLayout portalRole="HOSPITAL" activePageKey="inventory" pageTitle="Blood Inventory">
      <PortalPageHeader
        title="Internal Blood Inventory"
        subtitle="Component breakdown across all 8 blood groups (Whole Blood, PRBC, Platelets, Plasma)."
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handlePrintAudit}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
            >
              <Icons.printer size={13} />
              <span>Print Stock Audit</span>
            </button>
            <Link to="/hospital/request-blood" className="btn btn-primary btn-sm">
              + Order From Blood Bank
            </Link>
          </div>
        }
      />

      <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          <button
            type="button"
            className={`btn btn-sm btn-secondary${groupFilter === 'ALL' ? ' active' : ''}`}
            onClick={() => setGroupFilter('ALL')}
          >
            All Groups
          </button>
          {BLOOD_GROUPS.map((bg) => (
            <button
              key={bg}
              type="button"
              className={`btn btn-sm btn-secondary${groupFilter === bg ? ' active' : ''}`}
              onClick={() => setGroupFilter(bg)}
            >
              {bg}
            </button>
          ))}
        </div>
        <div style={{ minWidth: '220px' }}>
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Filter blood group..."
            ariaLabel="Filter blood group"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading blood group reserve matrix..." />
      ) : (
        <div className="inventory-grid" id="hospital-inventory-matrix">
          {visibleGroups.map((bg) => {
            const count = getGroupTotal(bg);
            const isLow = count < 5;
            const breakdown = componentBreakdown[bg];

            return (
              <div
                key={bg}
                className={`card p-4 animate-fade-in${isLow ? ' low-stock' : ''}`}
                style={{
                  borderTop: `4px solid ${isLow ? 'var(--crimson-500)' : 'var(--emerald-500)'}`,
                }}
              >
                <div className="flex justify-between items-center mb-3">
                  <span
                    className="blood-badge"
                    style={{ fontSize: '1.1rem', width: '44px', height: '44px' }}
                  >
                    {bg}
                  </span>
                  <span className={`badge ${isLow ? 'badge-crimson' : 'badge-emerald'}`}>
                    {isLow ? 'Low Reserve' : 'Adequate'}
                  </span>
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {count} <span className="text-xs text-muted font-normal">Units Available</span>
                </div>
                <div className="mt-2">
                  <div className="stock-count-row">
                    <span className="text-muted">Whole / PRBC</span>
                    <strong>{breakdown.wholeBlood + breakdown.prbc}</strong>
                  </div>
                  <div className="stock-count-row">
                    <span className="text-muted">Platelets / FFP</span>
                    <strong>{breakdown.platelets + breakdown.plasma}</strong>
                  </div>
                </div>
                <p className="text-xs text-muted mt-2">Monitored live in Central MongoDB</p>
                <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openEditStockModal(bg)}
                    aria-label={`Update ${bg} stock`}
                    style={{ fontSize: '0.75rem' }}
                  >
                    Update Stock
                  </button>
                  <Link
                    to={`/hospital/request-blood?group=${encodeURIComponent(bg)}`}
                    className="btn btn-danger btn-sm"
                    style={{ flex: 1, textAlign: 'center', fontSize: '0.75rem' }}
                  >
                    + Requisition
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        isOpen={Boolean(editGroup)}
        onClose={() => !savingStock && setEditGroup(null)}
        title={`Update Internal Reserve (${editGroup || ''})`}
        maxWidth="440px"
      >
        <form id="form-hospital-stock-update" onSubmit={handleSaveHospitalStock}>
          <div className="grid grid-cols-2 gap-3">
            <div className="form-group">
              <label className="form-label" htmlFor="hosp-inv-wb">
                Whole Blood
              </label>
              <input
                type="number"
                id="hosp-inv-wb"
                className="form-input"
                min={0}
                value={wholeBlood}
                onChange={(e) => setWholeBlood(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="hosp-inv-prbc">
                Packed RBC (PRBC)
              </label>
              <input
                type="number"
                id="hosp-inv-prbc"
                className="form-input"
                min={0}
                value={prbc}
                onChange={(e) => setPrbc(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="hosp-inv-platelets">
                Platelets
              </label>
              <input
                type="number"
                id="hosp-inv-platelets"
                className="form-input"
                min={0}
                value={platelets}
                onChange={(e) => setPlatelets(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="hosp-inv-plasma">
                Fresh Frozen Plasma
              </label>
              <input
                type="number"
                id="hosp-inv-plasma"
                className="form-input"
                min={0}
                value={plasma}
                onChange={(e) => setPlasma(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-200">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setEditGroup(null)}
              disabled={savingStock}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              id="btn-save-hosp-stock"
              disabled={savingStock}
            >
              {savingStock ? 'Saving Reserve...' : 'Save Stock Update'}
            </button>
          </div>
        </form>
      </Modal>
    </PortalLayout>
  );
}
