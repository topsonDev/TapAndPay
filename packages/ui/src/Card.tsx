import React from 'react';

export function Card({
  children,
  style,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      style={{
        background: '#1A1A3E',
        borderRadius: 16,
        padding: 24,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
