import React, { useId } from 'react';

export function FormInput({
  id,
  label,
  labelRight,
  error,
  className = '',
  containerClassName = '',
  style,
  ...rest
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <div className={`form-group ${containerClassName}`.trim()}>
      {(label || labelRight) && (
        <label className="form-label" htmlFor={inputId}>
          <span>{label}</span>
          {labelRight && <span>{labelRight}</span>}
        </label>
      )}
      <input
        id={inputId}
        className={`form-input ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        style={style}
        {...rest}
      />
      {error && <div className="form-error">{error}</div>}
    </div>
  );
}
