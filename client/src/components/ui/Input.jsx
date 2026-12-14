import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export function Input({
  label,
  id,
  error,
  hint,
  type = 'text',
  icon: Icon,
  className = '',
  wrapperClassName = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className={wrapperClassName}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#111827]">
          {label}
          {props.required && <span className="ml-0.5 text-[#DC2626]">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
        )}
        <input
          id={id}
          type={inputType}
          className={`h-10 w-full rounded-lg border bg-white px-3 text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20 ${
            Icon ? 'pl-9' : ''
          } ${isPassword ? 'pr-10' : ''} ${
            error
              ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-red-500/20'
              : 'border-[#E2E8F0] focus:border-[#16A34A]'
          } disabled:bg-slate-50 disabled:text-[#64748B] ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#64748B] hover:bg-slate-100 hover:text-[#111827] transition-colors"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
      {!error && hint && <p className="mt-1 text-xs text-[#64748B]">{hint}</p>}
    </div>
  );
}

export function Select({
  label,
  id,
  error,
  children,
  className = '',
  wrapperClassName = '',
  ...props
}) {
  return (
    <div className={wrapperClassName}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#111827]">
          {label}
          {props.required && <span className="ml-0.5 text-[#DC2626]">*</span>}
        </label>
      )}
      <select
        id={id}
        className={`h-10 w-full rounded-lg border bg-white px-3 text-sm text-[#111827] transition-colors focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20 ${
          error
            ? 'border-[#DC2626] focus:border-[#DC2626]'
            : 'border-[#E2E8F0] focus:border-[#16A34A]'
        } disabled:bg-slate-50 disabled:text-[#64748B] ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
}

export function Textarea({
  label,
  id,
  error,
  className = '',
  wrapperClassName = '',
  rows = 3,
  ...props
}) {
  return (
    <div className={wrapperClassName}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#111827]">
          {label}
          {props.required && <span className="ml-0.5 text-[#DC2626]">*</span>}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#94A3B8] transition-colors focus:outline-none focus:ring-2 focus:ring-[#16A34A]/20 ${
          error
            ? 'border-[#DC2626] focus:border-[#DC2626]'
            : 'border-[#E2E8F0] focus:border-[#16A34A]'
        } ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-[#DC2626]">{error}</p>}
    </div>
  );
}
