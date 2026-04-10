import React from 'react';

export function Spinner({ size = 24, color = '#6C63FF' }: { size?: number; color?: string }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        border: `${size / 8}px solid #2A2A5E`,
        borderTopColor: color,
        borderRadius: '50%',
        animation: 'tap-spin 0.7s linear infinite',
      }}
    />
  );
}
