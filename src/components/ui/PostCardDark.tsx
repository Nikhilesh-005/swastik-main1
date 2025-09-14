// src/components/ui/PostCardDark.tsx
'use client';
import React from 'react';
import UiAvatar from './UiAvatar';
import UiIconHeart from './UiIconHeart';

export type Post = {
  id: string;
  content: string;
  enhanced_content?: string | null;
  created_at: string;
  is_anonymous?: boolean;
  likes?: number;
  commentsCount?: number;
  attachments?: string[]; // urls
  likedByMe?: boolean;
};

export default function PostCardDark({ post, onLike, onOpenComments, meLiked }: { post: Post; onLike?: (id:string)=>void; onOpenComments?: (id:string)=>void; meLiked?: boolean }) {
  return (
    <article className="bg-[#0f0f10] border border-gray-800 rounded-2xl p-4 text-gray-100">
      <header className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <UiAvatar alt={post.is_anonymous ? 'A' : 'U'} />
          <div>
            <div className="text-sm font-semibold">{post.is_anonymous ? 'Anonymous' : 'User'}</div>
            <div className="text-xs text-gray-500">{new Date(post.created_at).toLocaleString()}</div>
          </div>
        </div>
        <div className="text-xs text-gray-500">en</div>
      </header>

      <div className="mt-3 text-gray-100 whitespace-pre-wrap">{post.enhanced_content ?? post.content}</div>

      {post.attachments && post.attachments.length > 0 && (
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2">
          {post.attachments.map((url, i) => (
            <img key={i} src={url} alt={`att-${i}`} className="w-full h-40 object-cover rounded-lg" />
          ))}
        </div>
      )}

      <footer className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={()=>onLike?.(post.id)} className={`flex items-center gap-2 ${meLiked ? 'text-red-400' : 'text-gray-200'}`}>
            <UiIconHeart filled={meLiked} /> <span>{post.likes ?? 0}</span>
          </button>
          <button onClick={()=>onOpenComments?.(post.id)} className="text-sm text-gray-400">Comments ({post.commentsCount ?? 0})</button>
        </div>
        <div className="text-xs text-gray-500"> </div>
      </footer>
    </article>
  );
}
