import React, { useEffect, useRef, useState } from 'react';
import { Icons } from './Icons';

export function Dropdown({
  label = 'Options',
  items = [],
  onSelect,
  align = 'right',
  buttonVariant = 'secondary',
  buttonSize = 'sm',
  triggerContent = null
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        className={`btn btn-${buttonVariant} btn-${buttonSize}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {triggerContent || (
          <>
            <span>{label}</span>
            <Icons.chevronDown size={14} />
          </>
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          className="card"
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            [align === 'left' ? 'left' : 'right']: 0,
            minWidth: '180px',
            padding: '6px',
            zIndex: 80,
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          {items.map((item, idx) => (
            <button
              key={item.key || item.value || idx}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              className="btn btn-ghost btn-sm"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                color: item.danger ? 'var(--emergency-color)' : undefined
              }}
              onClick={() => {
                setIsOpen(false);
                item.onClick?.(item);
                onSelect?.(item);
              }}
            >
              {item.icon && <span>{item.icon}</span>}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
