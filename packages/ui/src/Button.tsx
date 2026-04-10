import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  children,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const base: React.CSSProperties = {
    border: 'none',
    borderRadius: 50,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    fontWeight: 700,
    opacity: disabled || loading ? 0.5 : 1,
    transition: 'opacity 0.15s',
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: { background: '#6C63FF', color: '#fff' },
    ghost: { background: 'transparent', color: '#6C63FF', border: '1px solid #6C63FF' },
  };

  const sizes: Record<string, React.CSSProperties> = {
    sm: { fontSize: 13, padding: '8px 20px' },
    md: { fontSize: 15, padding: '12px 32px' },
    lg: { fontSize: 17, padding: '16px 48px' },
  };

  return (
    <button
      disabled={disabled || loading}
      style={{ ...base, ...variants[variant], ...sizes[size], ...style }}
      {...props}
    >
      {loading ? '…' : children}
    </button>
  );
}
