'use client';
import React from 'react';
export default function ToastDark({ children }: { children: React.ReactNode }) {
  return <div className="fixed bottom-6 right-6 bg-[#0b0b0b] border border-gray-800 text-white px-4 py-2 rounded-lg shadow-lg">{children}</div>;
}
