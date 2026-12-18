import React from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  to?: string;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-burgundy text-white border border-burgundy hover:bg-burgundy-dark hover:border-burgundy-dark',
  secondary:
    'bg-ink-primary text-white border border-ink-primary hover:bg-black hover:border-black',
  outline:
    'bg-transparent text-ink-primary border border-ink-primary/80 hover:border-burgundy hover:text-burgundy',
  ghost:
    'bg-transparent text-ink-primary border border-transparent hover:text-burgundy',
  danger:
    'bg-transparent text-red-700 border border-red-200 hover:bg-red-50 hover:border-red-300',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-[11px] tracking-nav',
  md: 'px-6 py-3 text-[11px] tracking-editorial',
  lg: 'px-8 py-3.5 text-xs tracking-editorial',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  to,
  fullWidth = false,
  className = '',
  children,
  disabled,
  ...rest
}) => {
  const base = `inline-flex items-center justify-center gap-2 font-sans font-medium uppercase transition-colors duration-200 rounded-none focus:outline-none focus-visible:ring-1 focus-visible:ring-burgundy ${
    variantClasses[variant]
  } ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${
    disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''
  } ${className}`;

  if (to) {
    return (
      <Link to={to} className={base}>
        {children}
      </Link>
    );
  }

  return (
    <button className={base} disabled={disabled} {...rest}>
      {children}
    </button>
  );
};
