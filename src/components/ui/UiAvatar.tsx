'use client';
import React from 'react';
export default function UiAvatar({ src, alt, size=40 }: { src?: string; alt?: string; size?: number }) {
  return src ? (
    <img src={src} alt={alt} style={{width:size, height:size}} className="rounded-full object-cover" />
  ) : (
    <div style={{width:size, height:size}} className="rounded-full bg-gray-800 flex items-center justify-center text-gray-300 font-semibold">
      {alt ? alt[0].toUpperCase() : 'U'}
    </div>
  );
}
