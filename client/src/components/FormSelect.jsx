import React, { useId } from 'react';

export function FormSelect({
  id,
  label,
  options = [],
  children,
  error,
  className = '',
  containerClassName = '',
  style,
  ...rest
}) {
  const generatedId = useId();
  const selectId = id || generatedId;

  return (
    <div className={`form-group ${containerClassName}`.trim()}>
      {label && (
        <label className="form-label" htmlFor={selectId}>
          <span>{label}</span>
        </label>
      )}
      <select
        id={selectId}
        className={`form-select ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        style={style}
        {...rest}
      >
        {children ||
          options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
      </select>
      {error && <div className="form-error">{error}</div>}
    </div>
  );
}
