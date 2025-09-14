'use client';
import React from 'react';

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'ghost';
  size?: 'sm'|'md';
};

export default function UiButton({ variant='primary', size='md', children, ...rest }: Props) {
  const base = "inline-flex items-center justify-center rounded-2xl font-medium focus:outline-none focus:ring-2 focus:ring-offset-2";
  const v = variant === 'primary'
    ? 'bg-gray-900 text-white hover:bg-black/90 shadow-sm'
    : 'bg-transparent text-gray-200 hover:bg-white/3';
  const s = size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2 text-sm';
  return <button className={`${base} ${v} ${s}`} {...rest}>{children}</button>;
}
