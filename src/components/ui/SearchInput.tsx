'use client';
import React from 'react';
import UiInput from './UiInput';
export default function SearchInput({ value, onChange }: { value?: string; onChange?: (v:string)=>void }) {
  return (
    <div className="flex items-center gap-2 bg-gray-900 rounded-xl px-3 py-2 border border-gray-800">
      <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 21l-4.35-4.35" /></svg>
      <UiInput value={value} onChange={e=>onChange?.(e.target.value)} placeholder="Search posts or topics" />
    </div>
  );
}
