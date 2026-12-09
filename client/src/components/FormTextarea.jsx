import React, { useId } from 'react';

export function FormTextarea({
  id,
  label,
  error,
  rows = 3,
  className = '',
  containerClassName = '',
  style,
  ...rest
}) {
  const generatedId = useId();
  const textareaId = id || generatedId;

  return (
    <div className={`form-group ${containerClassName}`.trim()}>
      {label && (
        <label className="form-label" htmlFor={textareaId}>
          <span>{label}</span>
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`form-textarea ${className}`.trim()}
        aria-invalid={error ? 'true' : undefined}
        style={style}
        {...rest}
      />
      {error && <div className="form-error">{error}</div>}
    </div>
  );
}
