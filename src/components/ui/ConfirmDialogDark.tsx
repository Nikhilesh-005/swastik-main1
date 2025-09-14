'use client';
import React from 'react';
export default function ConfirmDialogDark({ open, title, onConfirm, onCancel }: { open: boolean; title?: string; onConfirm: ()=>void; onCancel: ()=>void }) {
  if(!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onCancel} />
      <div className="relative bg-[#0b0b0b] border border-gray-800 p-4 rounded-lg text-white max-w-md w-full">
        <div className="font-semibold">{title ?? 'Are you sure?'}</div>
        <div className="mt-3 flex justify-end gap-2">
          <button onClick={onCancel} className="px-3 py-2 rounded bg-transparent border border-gray-700">Cancel</button>
          <button onClick={onConfirm} className="px-3 py-2 rounded bg-red-600 text-white">Confirm</button>
        </div>
      </div>
    </div>
  );
}
