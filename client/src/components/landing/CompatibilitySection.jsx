import React from 'react';
import {
  BLOOD_GROUP_CARDS,
  LANDING_COMPATIBILITY_RULES,
} from '../../utils/compatibility';

export function CompatibilitySection({ selectedGroup = 'O-', onSelectGroup }) {
  const activeGroup = LANDING_COMPATIBILITY_RULES[selectedGroup] ? selectedGroup : 'O-';
  const rules = LANDING_COMPATIBILITY_RULES[activeGroup];

  return (
    <section className="rs-section" id="compatibility">
      <div className="rs-section-header">
        <span className="rs-section-eyebrow">TRANSFUSION SCIENCE</span>
        <h2 className="rs-section-title">Interactive Blood Compatibility Matrix</h2>
        <p className="rs-section-subtitle">
          Select your blood type to inspect clinical red blood cell compatibility rules verified by
          healthcare standards.
        </p>
      </div>

      <div className="blood-groups-grid">
        {BLOOD_GROUP_CARDS.map((item) => {
          const isActive = activeGroup === item.group;
          return (
            <button
              key={item.group}
              type="button"
              className={`blood-type-card-btn${isActive ? ' active' : ''}`}
              data-group={item.group}
              aria-pressed={isActive}
              onClick={() => onSelectGroup && onSelectGroup(item.group)}
            >
              <div
                className="blood-type-symbol"
                style={item.accentCrimson ? { color: 'var(--crimson-accent)' } : undefined}
              >
                {item.group}
              </div>
              <div className="blood-type-rarity">{item.rarity}</div>
            </button>
          );
        })}
      </div>

      <div className="compat-display-panel">
        <div className="compat-panel-col">
          <div className="compat-col-header">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 19V5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
            <h4 className="compat-col-title">Can Donate Red Blood Cells To:</h4>
          </div>
          <div className="compat-badges-flex" id="compat-give-pills">
            {rules.canGiveTo.map((group) => (
              <span className="compat-badge-pill compat-badge-give" key={`give-${group}`}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                </svg>
                {group}
              </span>
            ))}
          </div>
        </div>

        <div className="compat-panel-col">
          <div className="compat-col-header">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 5v14" />
              <polyline points="19 12 12 19 5 12" />
            </svg>
            <h4 className="compat-col-title">Can Safely Receive Red Blood Cells From:</h4>
          </div>
          <div className="compat-badges-flex" id="compat-receive-pills">
            {rules.canReceiveFrom.map((group) => (
              <span className="compat-badge-pill compat-badge-receive" key={`recv-${group}`}>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {group}
              </span>
            ))}
          </div>
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <div className="compat-clinical-note" id="compat-clinical-note">
            {rules.note}
          </div>
        </div>
      </div>
    </section>
  );
}
