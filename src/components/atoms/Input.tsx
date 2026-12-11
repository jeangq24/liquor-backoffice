import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', error, label, id, ...props }, ref) => {
    const baseClasses =
      'w-full px-4 py-2.5 text-base h-10 border border-gray-300 rounded-lg bg-white text-gray-900 placeholder-gray-500 transition-all focus:outline-none focus:ring-2 focus:ring-info focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-500';

    const errorClasses = error ? 'border-danger focus:ring-danger' : '';

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-sm font-semibold text-gray-700">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={`${baseClasses} ${errorClasses} ${className}`}
          {...props}
        />
        {error && <span className="text-xs text-danger font-medium">{error}</span>}
      </div>
    );
  },
);

Input.displayName = 'Input';
