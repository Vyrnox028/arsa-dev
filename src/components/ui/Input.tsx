import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  leftIcon,
  id,
  className = '',
  ...rest
}) => {
  const inputId = id || (label ? `arsa-input-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}` : undefined);

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold text-[var(--text-primary)]">
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none">
            {leftIcon}
          </div>
        )}
        <input
          id={inputId}
          aria-invalid={error ? 'true' : 'false'}
          className={`w-full arsa-input py-2.5 text-xs sm:text-sm ${leftIcon ? 'pl-9 pr-3.5' : 'px-3.5'} ${
            error ? '!border-[var(--status-danger)]' : ''
          } ${className}`}
          {...rest}
        />
      </div>
      {error && (
        <p role="alert" className="text-[11px] font-semibold text-[var(--status-danger)]">
          {error}
        </p>
      )}
      {!error && hint && (
        <p className="text-[11px] text-[var(--text-muted)]">{hint}</p>
      )}
    </div>
  );
};
