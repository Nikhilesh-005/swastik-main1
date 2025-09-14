'use client';
import React from 'react';
import UiBadge from '@/components/ui/UiBadge';
export default function TopNavDark() {
  return (
    <header className="w-full bg-[#0b0b0c] border-b border-gray-800 px-4 py-3 flex items-center justify-between text-gray-200">
      <div className="flex items-center gap-3">
        <div className="text-lg font-semibold">SupportSpace</div>
        <div className="text-xs text-gray-400">Youth-focused • Anonymous</div>
      </div>
      <div className="flex items-center gap-3">
        <button className="px-2 py-1 rounded-md hover:bg-white/3">Messages <UiBadge>1</UiBadge></button>
        <button className="px-2 py-1 rounded-md hover:bg-white/3">Notifications <UiBadge>3</UiBadge></button>
      </div>
    </header>
  );
}
