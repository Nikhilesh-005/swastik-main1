'use client';
import React from 'react';
export default function UiInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className="w-full rounded-lg bg-gray-900 text-gray-100 placeholder:text-gray-400 px-3 py-2 border border-transparent focus:outline-none focus:ring-2 focus:ring-indigo-600" />;
}
