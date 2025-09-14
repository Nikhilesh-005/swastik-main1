// src/components/ui/SearchBarTop.tsx
'use client';
import React, { useState, useEffect, useRef } from 'react';

export default function SearchBarTop({ onSearch, onClose }: { onSearch: (q:string)=>void; onClose: ()=>void }) {
  const [q, setQ] = useState('');
  const ref = useRef<HTMLInputElement|null>(null);

  useEffect(()=>{ ref.current?.focus(); }, []);

  return (
    <div className="fixed top-16 left-0 right-0 z-40">
      <div className="max-w-3xl mx-auto px-4">
        <div className="flex gap-2 items-center bg-[#0b0b0b] border border-gray-800 rounded-xl p-2">
          <input
            ref={ref}
            value={q}
            onChange={(e)=>setQ(e.target.value)}
            onKeyDown={(e)=>{ if(e.key==='Enter'){ onSearch(q); } }}
            placeholder="Search #hashtag or text"
            className="flex-1 bg-transparent outline-none px-3 py-2 text-gray-100"
          />
          <button onClick={()=>onSearch(q)} className="px-3 py-2 rounded bg-indigo-600 text-white">Search</button>
          <button onClick={onClose} className="px-3 py-2 rounded bg-transparent border border-gray-700 text-gray-300">Close</button>
        </div>
      </div>
    </div>
  );
}
