'use client';
import React from 'react';
export default function FooterNavDark({ onCompose }: { onCompose?: ()=>void }) {
  return (
    <nav className="fixed bottom-4 left-0 right-0 flex justify-center pointer-events-none">
      <div className="pointer-events-auto bg-transparent">
        <div className="relative">
          <button onClick={onCompose} aria-label="compose" className="w-16 h-16 rounded-full bg-black text-white flex items-center justify-center shadow-2xl ring-4 ring-gray-900">+</button>
        </div>
      </div>
    </nav>
  );
}
