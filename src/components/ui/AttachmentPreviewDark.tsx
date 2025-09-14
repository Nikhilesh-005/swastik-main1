'use client';
import React from 'react';

export default function AttachmentPreviewDark({
  url,
  name,
  onRemove,
}: {
  url: string;
  name?: string;
  onRemove?: () => void;
}) {
  return (
    <div className="relative rounded overflow-hidden">
      <img src={url} alt={name} className="w-full h-20 object-cover" />
      <button
        onClick={onRemove}
        className="absolute top-1 right-1 bg-black/60 rounded-full p-1 text-white"
      >
        ✕
      </button>
    </div>
  );
}
