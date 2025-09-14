'use client';
import React from 'react';

export default function UiBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-red-600 text-xs text-white">
      {children}
    </span>
  );
}
