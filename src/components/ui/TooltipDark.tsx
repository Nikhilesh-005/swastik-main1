'use client';
import React from 'react';
export default function TooltipDark({ children, text }: { children: React.ReactNode; text: string }) {
  return (
    <div className="relative group inline-flex">
      {children}
      <div className="pointer-events-none absolute bottom-full mb-2 hidden group-hover:block bg-gray-900 text-gray-100 text-xs px-2 py-1 rounded">{text}</div>
    </div>
  );
}
