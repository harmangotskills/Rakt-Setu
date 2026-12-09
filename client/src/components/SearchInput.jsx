import React, { useId } from 'react';
import { Icons } from './Icons';

export function SearchInput({
  id,
  value = '',
  onChange,
  onClear,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  className = '',
  style
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        ...style
      }}
    >
      <span
        style={{
          position: 'absolute',
          left: '11px',
          color: 'var(--text-muted)',
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <Icons.search size={15} />
      </span>
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(e) => onChange?.(e.target.value, e)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="form-input"
        style={{ paddingLeft: '34px', paddingRight: value && onClear ? '32px' : '12px' }}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="btn btn-ghost btn-sm"
          style={{
            position: 'absolute',
            right: '4px',
            padding: '4px 6px'
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
}
