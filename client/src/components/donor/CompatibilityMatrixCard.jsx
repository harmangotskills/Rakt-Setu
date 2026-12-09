import React, { useEffect, useState } from 'react';

const ALL_BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

const MATRIX_RULES = {
  'O-': {
    give: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    receive: ['O-'],
    badgeText: 'Universal Red Cell Donor',
    clinicalNote:
      'O- red blood cells lack A, B, and Rh antigens, making them life-saving for any patient in trauma resuscitations when typing cannot wait.',
  },
  'O+': {
    give: ['O+', 'A+', 'B+', 'AB+'],
    receive: ['O+', 'O-'],
    badgeText: 'Highest Frequency Population Donor',
    clinicalNote:
      'O+ is present in ~38% of the population. Transfused to all Rh-positive patients across critical trauma and routine surgeries.',
  },
  'A-': {
    give: ['A-', 'A+', 'AB-', 'AB+'],
    receive: ['A-', 'O-'],
    badgeText: 'Platelet & Red Cell Contributor',
    clinicalNote:
      'A- donors provide critical packed red cells for A and AB patients, and are essential contributors to oncology and hematology wards.',
  },
  'A+': {
    give: ['A+', 'AB+'],
    receive: ['A+', 'A-', 'O+', 'O-'],
    badgeText: 'High Demand Surgical Resource',
    clinicalNote:
      'A+ is one of the most frequently requested units for elective orthopedic, cardiothoracic, and general surgical procedures.',
  },
  'B-': {
    give: ['B-', 'B+', 'AB-', 'AB+'],
    receive: ['B-', 'O-'],
    badgeText: 'Rare Clinical Resource (<2%)',
    clinicalNote:
      'Vital for patients with hemoglobinopathies (thalassemia, sickle cell) who require regular phenotype-matched blood transfusions.',
  },
  'B+': {
    give: ['B+', 'AB+'],
    receive: ['B+', 'B-', 'O+', 'O-'],
    badgeText: 'Essential Acute Contributor',
    clinicalNote:
      'B+ individuals make up ~9% of the registry, providing vital support for neonatal surgery, trauma, and burn recovery units.',
  },
  'AB-': {
    give: ['AB-', 'AB+'],
    receive: ['AB-', 'A-', 'B-', 'O-'],
    badgeText: 'Rarest Blood Type (<1%)',
    clinicalNote:
      'AB- is exceptionally rare. While red cell recipients are limited, AB plasma is universal and invaluable for burn trauma.',
  },
  'AB+': {
    give: ['AB+'],
    receive: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
    badgeText: 'Universal Red Cell Recipient',
    clinicalNote:
      'AB+ patients can safely receive packed red blood cells from every other ABO and Rh group without acute hemolytic risk.',
  },
};

export function CompatibilityMatrixCard({ initialGroup = 'O+' }) {
  const validInitial = MATRIX_RULES[initialGroup] ? initialGroup : 'O+';
  const [selectedGroup, setSelectedGroup] = useState(validInitial);

  useEffect(() => {
    if (initialGroup && MATRIX_RULES[initialGroup]) {
      setSelectedGroup(initialGroup);
    }
  }, [initialGroup]);

  const data = MATRIX_RULES[selectedGroup] || MATRIX_RULES['O+'];

  return (
    <div className="card mt-8" id="compatibility-matrix-card">
      <div className="card-header flex justify-between items-center">
        <div>
          <h3 className="card-title">Interactive Blood Compatibility &amp; Transfusion Engine</h3>
          <p className="card-subtitle">
            Select any ABO/Rh blood group to visually explore compatible donors and recipients across
            the regional healthcare network.
          </p>
        </div>
        <span className="badge badge-crimson" id="matrix-active-group-badge">
          Selected: {selectedGroup} ({data.badgeText})
        </span>
      </div>

      <div className="card-body">
        <div className="flex items-center gap-2 mb-6 flex-wrap" id="matrix-btn-group">
          {ALL_BLOOD_GROUPS.map((group) => {
            const isActive = group === selectedGroup;
            return (
              <button
                key={group}
                type="button"
                className="btn btn-secondary btn-sm btn-matrix-group"
                data-group={group}
                aria-pressed={isActive}
                onClick={() => setSelectedGroup(group)}
                style={{
                  padding: '6px 14px',
                  fontWeight: 700,
                  borderRadius: '6px',
                  backgroundColor: isActive ? 'var(--crimson-primary)' : '#ffffff',
                  color: isActive ? '#ffffff' : 'var(--text-primary)',
                  borderColor: isActive ? 'transparent' : 'var(--border-color)',
                  boxShadow: isActive ? '0 4px 12px rgba(169,43,39,0.32)' : 'none',
                  transform: isActive ? 'translateY(-2px)' : 'none',
                }}
              >
                {group}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div
            className="p-4 rounded-lg border border-slate-200 bg-slate-50"
            style={{ borderLeft: '4px solid var(--success-color)' }}
          >
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span
                  className="status-dot"
                  style={{
                    background: 'var(--success-color)',
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                  }}
                />{' '}
                Can Safely Donate Red Cells To:
              </span>
              <span className="badge badge-emerald" id="matrix-give-count">
                {data.give.length} Recipient Group{data.give.length > 1 ? 's' : ''}
              </span>
            </div>

            <div
              className="flex gap-2 flex-wrap items-center mt-3"
              id="matrix-give-chips"
              style={{ minHeight: '38px' }}
            >
              {data.give.map((g) => (
                <span
                  key={g}
                  className="blood-badge"
                  style={{
                    background: 'var(--success-bg)',
                    color: 'var(--success-color)',
                    border: '1px solid var(--success-border)',
                    padding: '5px 12px',
                    fontSize: '0.85rem',
                    borderRadius: '6px',
                    boxShadow: '0 1px 3px rgba(4,120,87,0.12)',
                    transition: 'transform 0.15s ease',
                  }}
                >
                  {g}
                </span>
              ))}
            </div>
            <div className="text-xs text-muted mt-3" id="matrix-give-desc">
              {data.clinicalNote}
            </div>
          </div>

          <div
            className="p-4 rounded-lg border border-slate-200 bg-slate-50"
            style={{ borderLeft: '4px solid var(--info-color)' }}
          >
            <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <span
                  className="status-dot"
                  style={{
                    background: 'var(--info-color)',
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                  }}
                />{' '}
                Can Safely Receive Red Cells From:
              </span>
              <span className="badge badge-sky" id="matrix-receive-count">
                {data.receive.length} Donor Group{data.receive.length > 1 ? 's' : ''}
              </span>
            </div>

            <div
              className="flex gap-2 flex-wrap items-center mt-3"
              id="matrix-receive-chips"
              style={{ minHeight: '38px' }}
            >
              {data.receive.map((g) => (
                <span
                  key={g}
                  className="blood-badge"
                  style={{
                    background: 'var(--info-bg)',
                    color: 'var(--info-color)',
                    border: '1px solid var(--info-border)',
                    padding: '5px 12px',
                    fontSize: '0.85rem',
                    borderRadius: '6px',
                    boxShadow: '0 1px 3px rgba(2,132,199,0.12)',
                    transition: 'transform 0.15s ease',
                  }}
                >
                  {g}
                </span>
              ))}
            </div>
            <div className="text-xs text-muted mt-3" id="matrix-receive-desc">
              <strong>Clinical Match:</strong> A patient with <code>{selectedGroup}</code> can
              safely accept red cells from <strong>{data.receive.join(', ')}</strong>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
