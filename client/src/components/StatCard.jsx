import React, { useEffect, useState } from 'react';
import { renderIcon } from './Icons';

const ICON_TONE_CLASS = {
  crimson: 'stat-icon-crimson',
  emerald: 'stat-icon-emerald',
  amber: 'stat-icon-amber',
  sky: 'stat-icon-sky',
  purple: 'stat-icon-purple'
};

export function StatCard({
  label,
  value,
  meta,
  metaClassName = 'text-muted',
  icon,
  iconTone = 'crimson',
  valueClassName = '',
  valueStyle,
  animateCount = false
}) {
  const numericValue =
    animateCount && typeof value === 'number' && value > 0
      ? value
      : animateCount && typeof value === 'string' && /^\d+$/.test(value.trim()) && parseInt(value, 10) > 0
      ? parseInt(value.trim(), 10)
      : null;

  const [displayCount, setDisplayCount] = useState(numericValue !== null ? 0 : value);

  useEffect(() => {
    if (numericValue === null) {
      setDisplayCount(value);
      return undefined;
    }

    let count = 0;
    const step = Math.max(1, Math.floor(numericValue / 18));
    const timer = setInterval(() => {
      count += step;
      if (count >= numericValue) {
        setDisplayCount(numericValue);
        clearInterval(timer);
      } else {
        setDisplayCount(count);
      }
    }, 30);

    return () => clearInterval(timer);
  }, [numericValue, value]);

  const iconNode = typeof icon === 'string' ? renderIcon(icon, { size: 18 }) : icon;
  const iconClass = ICON_TONE_CLASS[iconTone] || 'stat-icon-crimson';

  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        {iconNode && <div className={`stat-card-icon ${iconClass}`}>{iconNode}</div>}
      </div>
      <div className={`stat-card-value ${valueClassName}`.trim()} style={valueStyle}>
        {numericValue !== null ? displayCount : value}
      </div>
      {meta && <div className={`stat-card-meta ${metaClassName}`.trim()}>{meta}</div>}
    </div>
  );
}
