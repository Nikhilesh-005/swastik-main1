// src/components/ui/ComposeModalDark.tsx
'use client';
import React, { useEffect, useState } from 'react';

export default function ComposeModalDark({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (postCreated: any) => void;
}) {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [useEnhanced, setUseEnhanced] = useState(false);
  const [anonymous, setAnonymous] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) {
      setText('');
      setFiles([]);
      setUseEnhanced(false);
      setAnonymous(true);
    }
  }, [open]);

  if (!open) return null;

  async function uploadFiles(): Promise<string[]> {
    if (!files?.length) return [];
    const fd = new FormData();
    for (const f of files.slice(0, 5)) fd.append('files', f);
    const res = await fetch('/api/attachments/upload', { method: 'POST', body: fd });
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const j = await res.json();
      if (!res.ok) throw new Error(j?.detail || j?.error || 'upload failed');
      return j.urls || [];
    } else {
      const txt = await res.text();
      throw new Error('Upload returned non-json: ' + txt.slice(0, 1000));
    }
  }

  async function createPost(urls: string[]) {
    // IMPORTANT: create route MUST receive JSON
    const body = {
      content: text,
      useEnhanced,
      attachments: urls,
      anonymous,
      userId: localStorage.getItem('clientUserId') ?? null,
    };

    const res = await fetch('/api/posts/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const j = await res.json();
      if (!res.ok) throw new Error(j?.detail || j?.error || 'create failed');
      return j.post ?? j;
    } else {
      const txt = await res.text();
      throw new Error('Create returned non-json: ' + txt.slice(0, 2000));
    }
  }

  async function handlePost() {
    setBusy(true);
    try {
      const urls = await uploadFiles(); // will throw with readable error if upload fails
      const post = await createPost(urls); // will throw if server returned non-json or error
      onSubmit(post);
      onClose();
    } catch (err: any) {
      console.error('compose error', err);
      alert('Failed: ' + (err.message || String(err)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-[#0b0b0b] rounded-2xl p-4 border border-gray-800">
        <header className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-100">Share how you're feeling</h3>
          <button onClick={onClose} className="text-gray-400">Close</button>
        </header>

        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write something..." className="mt-3 w-full min-h-[120px] p-3 rounded-lg bg-[#0f0f10] text-gray-100 border border-gray-800" />

        <div className="mt-3 flex items-center gap-3">
          <label className="inline-flex items-center gap-2 px-3 py-2 bg-gray-900 rounded cursor-pointer">
            <input type="file" multiple className="hidden" onChange={(e) => setFiles(prev => [...prev, ...(e.target.files ? Array.from(e.target.files) : [])].slice(0, 5))} />
            Add attachment
          </label>
          <label className="ml-auto inline-flex items-center gap-2 text-sm text-gray-300"><input type="checkbox" checked={useEnhanced} onChange={() => setUseEnhanced(v => !v)} /> Enhance</label>
          <label className="inline-flex items-center gap-2 text-sm text-gray-300"><input type="checkbox" checked={anonymous} onChange={() => setAnonymous(v => !v)} /> Anonymous</label>
        </div>

        {files.length > 0 && (
          <div className="mt-3 grid grid-cols-4 gap-2">
            {files.map((f, i) => (
              <div key={i} className="relative rounded overflow-hidden">
                <img src={URL.createObjectURL(f)} alt={f.name} className="w-full h-20 object-cover" />
                <button onClick={() => setFiles(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-black/60 rounded-full p-1 text-white">✕</button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded bg-transparent border border-gray-700 text-gray-300">Cancel</button>
          <button onClick={handlePost} disabled={busy || !text.trim()} className="px-4 py-2 rounded bg-indigo-600 text-white">{busy ? 'Working...' : 'Post'}</button>
        </div>
      </div>
    </div>
  );
}
