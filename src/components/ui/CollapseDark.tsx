'use client';
import React, { useState } from 'react';
export default function CollapseDark({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-800 rounded p-2 bg-[#0b0b0b]">
      <button onClick={()=>setOpen(v=>!v)} className="w-full text-left flex justify-between items-center text-gray-200">{title} <span>{open?'-':'+'}</span></button>
      {open && <div className="mt-2 text-gray-300">{children}</div>}
    </div>
  );
}
