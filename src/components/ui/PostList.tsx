// src/components/ui/PostList.tsx
'use client';
import React from 'react';
import PostCardDark, { Post } from './PostCardDark';

export default function PostList({ posts, onLike, onOpenComments, likedMap }: { posts: Post[]; onLike: (id:string)=>void; onOpenComments: (id:string)=>void; likedMap?: Record<string,boolean> }) {
  if (!posts?.length) return <div className="text-gray-400">No posts yet — be the first to share.</div>;
  return (
    <div className="space-y-4">
      {posts.map(p => <PostCardDark key={p.id} post={p} onLike={onLike} onOpenComments={onOpenComments} meLiked={likedMap?.[p.id] ?? false} />)}
    </div>
  );
}
