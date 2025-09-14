'use client';
import React from 'react';

export default function UiIconHeart({
  filled = false,
  className = 'w-5 h-5',
}: {
  filled?: boolean;
  className?: string;
}) {
  return filled ? (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M12 21s-6-4.35-9-7.5A6 6 0 1118 4.5 6 6 0 0121 13.5C18 16.65 12 21 12 21z" />
    </svg>
  ) : (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
  );
}
