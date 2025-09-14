'use client';
import React from 'react';
export function Sidebar({ children, className='w-64' }: { children: React.ReactNode; className?: string }) {
  return <aside className={`${className} bg-[#0b0b0c] border-r border-gray-800 min-h-screen text-gray-200`}>{children}</aside>;
}
export function SidebarBody({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col h-full p-4">{children}</div>;
}
