import React from 'react';

type Variant = 'success' | 'warning' | 'error' | 'info';

const colors: Record<Variant, { bg: string; text: string }> = {
  success: { bg: '#14532d', text: '#4ADE80' },
  warning: { bg: '#713F12', text: '#FBBF24' },
  error: { bg: '#7F1D1D', text: '#F87171' },
  info: { bg: '#1E1B4B', text: '#818CF8' },
};

export function Badge({
  variant = 'info',
  children,
}: {
  variant?: Variant;
  children: React.ReactNode;
}) {
  const { bg, text } = colors[variant];
  return (
    <span
      style={{
        background: bg,
        color: text,
        borderRadius: 6,
        fontSize: 11,
        fontWeight: 600,
        padding: '2px 8px',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
      }}
    >
      {children}
    </span>
  );
}
