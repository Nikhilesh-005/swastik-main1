'use client';
import React from 'react';
export default function EmptyStateDark({ title='No content', subtitle='Nothing to show here yet' }: { title?: string; subtitle?: string }) {
  return (
    <div className="py-12 text-center text-gray-400">
      <div className="text-4xl mb-3">🤝</div>
      <div className="text-lg text-gray-100 font-semibold">{title}</div>
      <div className="mt-1">{subtitle}</div>
    </div>
  );
}
