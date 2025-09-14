// app/api/posts/comment/route.ts
import { NextResponse } from "next/server";
import { pool } from "@/lib/neon";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const postId = body?.postId;
  const userId = body?.userId ?? null;
  const content = (body?.content || "").trim();
  if (!postId || !content) return NextResponse.json({ error: "postId and content required" }, { status: 400 });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const ins = await client.query(
      `INSERT INTO community_comments (post_id, user_id, content, created_at) VALUES ($1,$2,$3, now()) RETURNING id, created_at`,
      [postId, userId, content]
    );
    const commentId = ins.rows[0].id;
    const createdAt = ins.rows[0].created_at;

    // notify post owner
    const ownerRes = await client.query(`SELECT user_id FROM community_posts WHERE id = $1 LIMIT 1`, [postId]);
    const ownerId = ownerRes.rows?.[0]?.user_id ?? null;
    if (ownerId && ownerId !== userId) {
      await client.query(`INSERT INTO community_notifications (user_id, actor_user_id, type, post_id, comment_id, created_at) VALUES ($1,$2,$3,$4,$5, now())`, [ownerId, userId, 'comment', postId, commentId]);
    }

    await client.query("COMMIT");
    return NextResponse.json({ comment: { id: commentId, postId, userId, content, created_at: createdAt } });
  } catch (err: any) {
    try { await client.query("ROLLBACK"); } catch (_) {}
    console.error("[comment] error:", err);
    return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 });
  } finally {
    client.release();
  }
}
