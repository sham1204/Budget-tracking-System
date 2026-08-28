import React from 'react';
import clsx from 'clsx';

export const Select = React.forwardRef(
  (
    {
      label,
      options = [],
      error,
      helperText,
      className = '',
      id,
      name,
      required,
      children,
      ...props
    },
    ref
  ) => {
    const selectId = id || name || Math.random().toString(36).substring(7);

    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label
            htmlFor={selectId}
            className="block text-xs font-semibold text-slate-300 tracking-wide uppercase"
          >
            {label} {required && <span className="text-rose-400">*</span>}
          </label>
        )}
        <div className="relative rounded-xl shadow-sm">
          <select
            ref={ref}
            id={selectId}
            name={name}
            required={required}
            className={clsx(
              'block w-full rounded-xl bg-slate-900/90 border text-slate-100 text-sm py-2.5 px-3.5 transition-all duration-200 focus:outline-none focus:ring-2 appearance-none cursor-pointer',
              error
                ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-700/80 focus:border-brand-500 focus:ring-brand-500/20 hover:border-slate-600',
              className
            )}
            {...props}
          >
            {options.length > 0
              ? options.map((opt) => (
                  <option
                    key={opt.value !== undefined ? opt.value : opt}
                    value={opt.value !== undefined ? opt.value : opt}
                    className="bg-slate-900 text-slate-100 py-1"
                  >
                    {opt.label || opt}
                  </option>
                ))
              : children}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
            <svg
              className="h-4 w-4 fill-current"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </div>
        </div>
        {error && (
          <p className="text-xs text-rose-400 font-medium mt-1">⚠️ {error}</p>
        )}
        {!error && helperText && (
          <p className="text-xs text-slate-400 mt-1">{helperText}</p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
