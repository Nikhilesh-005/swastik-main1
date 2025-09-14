// src/components/ui/BottomNav.tsx
'use client';
import React from 'react';

export default function BottomNav({
  active = 'home',
  onNavigate,
  onCompose
}: {
  active?: 'home'|'search'|'messages'|'profile';
  onNavigate?: (route: string)=>void;
  onCompose?: ()=>void;
}) {
  return (
    <nav className="fixed bottom-4 left-0 right-0 z-50 pointer-events-auto">
      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-[#0b0b0b]/95 border border-gray-800 rounded-full px-4 py-2 flex items-center justify-between shadow-sm">
          <button onClick={()=>onNavigate?.('home')} className={`flex-1 text-center py-2 ${active==='home' ? 'text-white' : 'text-gray-400'}`}>Home</button>
          <button onClick={()=>onNavigate?.('search')} className={`flex-1 text-center py-2 ${active==='search' ? 'text-white' : 'text-gray-400'}`}>Search</button>
          <button onClick={onCompose} aria-label="Compose" className="flex-1 text-center py-2 text-indigo-400 font-bold">+ Post</button>
          <button onClick={()=>onNavigate?.('messages')} className={`flex-1 text-center py-2 ${active==='messages' ? 'text-white' : 'text-gray-400'}`}>Messages</button>
          <button onClick={()=>onNavigate?.('profile')} className={`flex-1 text-center py-2 ${active==='profile' ? 'text-white' : 'text-gray-400'}`}>Profile</button>
        </div>
      </div>
    </nav>
  );
}
