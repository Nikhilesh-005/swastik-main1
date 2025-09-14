// src/components/ui/CommentsPanelDark.tsx
'use client';
import React, { useEffect, useState } from 'react';

export default function CommentsPanelDark({ postId }: { postId: string }) {
  const [comments, setComments] = useState<{id:string;user:string;content:string;created_at:string}[]>([]);
  const [text, setText] = useState('');

  async function load() {
    try {
      const res = await fetch(`/api/mh/posts/comments?postId=${encodeURIComponent(postId)}`);
      const j = await res.json();
      setComments(j.comments || []);
    } catch (err) {
      console.error('load comments', err);
    }
  }

  useEffect(()=>{ load(); }, [postId]);

  async function submit() {
    if (!text.trim()) return;
    try {
      const userId = localStorage.getItem('clientUserId') ?? null;
      const res = await fetch('/api/mh/posts/comment', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ postId, userId, content: text }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j?.detail ?? j?.error ?? 'comment failed');
      setText('');
      setComments(prev => [...prev, j.comment]);
    } catch (err:any) {
      alert('Comment failed: ' + (err.message || err));
    }
  }

  return (
    <div className="bg-[#0d0d0d] border border-gray-800 rounded p-3 text-gray-100">
      <div className="mb-2 font-semibold">Comments</div>
      <div className="space-y-2 max-h-40 overflow-auto">
        {comments.map(c => <div key={c.id} className="p-2 rounded bg-[#0b0b0b]"><div className="text-xs text-gray-400">{c.user}</div><div className="mt-1">{c.content}</div></div>)}
      </div>
      <div className="mt-3 flex gap-2">
        <input value={text} onChange={e=>setText(e.target.value)} placeholder="Write a supportive comment" className="flex-1 p-2 rounded bg-[#0f0f10] text-gray-100 border border-gray-800" />
        <button onClick={submit} className="px-3 py-2 rounded bg-indigo-600 text-white">Reply</button>
      </div>
    </div>
  );
}
