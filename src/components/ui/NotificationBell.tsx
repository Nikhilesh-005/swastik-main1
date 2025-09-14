'use client';
import React from 'react';

export default function NotificationBell({ count=0, onClick }: { count?: number; onClick?: ()=>void }) {
  return (
    <button onClick={onClick} className="relative px-2 py-1 rounded-md hover:bg-white/3 text-gray-200">
      <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118.6 14.6V11a6 6 0 10-12 0v3.6c0 .538-.214 1.055-.595 1.395L4 17h5" /></svg>
      {count>0 && <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-xs bg-red-600 text-white rounded-full">{count}</span>}
    </button>
  );
}
