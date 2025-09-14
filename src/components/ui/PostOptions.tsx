'use client';
import React, { useState } from 'react';
export default function PostOptions({ onReport }: { onReport?: ()=>void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={()=>setOpen(v=>!v)} className="p-2 rounded hover:bg-white/3">•••</button>
      {open && (
        <div className="absolute right-0 mt-2 w-40 bg-[#0d0d0e] border border-gray-800 rounded shadow p-2">
          <button className="w-full text-left px-2 py-1 hover:bg-white/3">Save</button>
          <button onClick={onReport} className="w-full text-left px-2 py-1 hover:bg-white/3">Report</button>
        </div>
      )}
    </div>
  );
}
