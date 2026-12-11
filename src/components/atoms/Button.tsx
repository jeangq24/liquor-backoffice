import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = '',
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      disabled = false,
      children,
      ...props
    },
    ref,
  ) => {
    const baseClasses =
      'flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer rounded-lg';

    const variantClasses = {
      primary: 'bg-secondary text-white hover:bg-secondary-dark focus-visible:outline-info shadow-sm hover:shadow-md',
      secondary: 'bg-primary text-white hover:bg-primary-light focus-visible:outline-info shadow-sm hover:shadow-md',
      danger: 'bg-danger text-white hover:bg-danger-light focus-visible:outline-danger shadow-sm hover:shadow-md',
      ghost: 'text-primary hover:bg-gray-100 focus-visible:outline-info',
    };

    const sizeClasses = {
      sm: 'px-3 py-2 text-sm h-9',
      md: 'px-4 py-2.5 text-base h-10',
      lg: 'px-6 py-3 text-lg h-12',
    };

    const widthClass = fullWidth ? 'w-full' : '';

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${widthClass} ${className}`}
        {...props}
      >
        {isLoading && (
          <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
