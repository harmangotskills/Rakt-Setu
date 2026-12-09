import React from 'react';
import { LoadingSpinner } from './LoadingSpinner';

const VARIANT_CLASSES = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
  success: 'btn-success',
  purple: 'btn-purple'
};

const SIZE_CLASSES = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
  icon: 'btn-icon'
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
  style,
  ...rest
}) {
  const variantClass = VARIANT_CLASSES[variant] || 'btn-primary';
  const sizeClass = SIZE_CLASSES[size] || '';
  const widthClass = fullWidth ? 'w-full' : '';

  return (
    <button
      type={type}
      className={`btn ${variantClass} ${sizeClass} ${widthClass} ${className}`.trim()}
      disabled={disabled || loading}
      style={fullWidth ? { width: '100%', ...style } : style}
      {...rest}
    >
      {loading && <LoadingSpinner size="sm" inline label="Processing" />}
      {children}
    </button>
  );
}
