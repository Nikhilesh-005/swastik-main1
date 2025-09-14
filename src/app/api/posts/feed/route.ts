// app/api/posts/feed/route.ts
import { NextResponse } from "next/server";
import { pool } from "@/lib/neon";

export const runtime = "nodejs";

function looksLikeUUID(v: any) {
  return typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  let userId = url.searchParams.get("userId");
  const providerUserId = url.searchParams.get("provider_user_id");

  const client = await pool.connect();
  try {
    // Resolve provider_user_id to userId if provided and userId is missing
    if (!userId && providerUserId) {
      const r = await client.query(`SELECT id FROM community_users WHERE provider_user_id = $1 LIMIT 1`, [providerUserId]);
      if (r.rows?.length) userId = r.rows[0].id;
    }
    // Build query: aggregate counts
    // Note: we left viewer flags (liked/supported/saved) only when userId present
    const rows = await client.query(
      `SELECT
         p.id,
         p.user_id,
         p.content,
         p.created_at,
         p.is_anonymous,
         COALESCE(l.likes_count, 0) AS likes,
         COALESCE(s.supports_count, 0) AS supports,
         COALESCE(c.comments_count, 0) AS comments_count,
         CASE WHEN ul.id IS NULL THEN false ELSE true END AS viewer_liked,
         CASE WHEN us.id IS NULL THEN false ELSE true END AS viewer_supported,
         CASE WHEN sv.id IS NULL THEN false ELSE true END AS viewer_saved
       FROM community_posts p
       LEFT JOIN (
         SELECT post_id, COUNT(*) AS likes_count FROM community_likes GROUP BY post_id
       ) l ON l.post_id = p.id
       LEFT JOIN (
         SELECT post_id, COUNT(*) AS supports_count FROM community_supports GROUP BY post_id
       ) s ON s.post_id = p.id
       LEFT JOIN (
         SELECT post_id, COUNT(*) AS comments_count FROM community_comments GROUP BY post_id
       ) c ON c.post_id = p.id
       LEFT JOIN community_likes ul ON ul.post_id = p.id ${userId ? "AND ul.user_id = $1" : "AND ul.user_id IS NULL AND false"}
       LEFT JOIN community_supports us ON us.post_id = p.id ${userId ? "AND us.user_id = $1" : "AND us.user_id IS NULL AND false"}
       LEFT JOIN community_saves sv ON sv.post_id = p.id ${userId ? "AND sv.user_id = $1" : "AND sv.user_id IS NULL AND false"}
       ORDER BY p.created_at DESC
       LIMIT 200`,
      userId ? [userId] : []
    );

    // Normalize output
    const posts = (rows.rows ?? []).map((r: any) => ({
      id: r.id,
      user_id: r.user_id,
      content: r.content,
      created_at: r.created_at,
      is_anonymous: r.is_anonymous,
      likes: Number(r.likes ?? 0),
      supports: Number(r.supports ?? 0),
      commentsCount: Number(r.comments_count ?? 0),
      viewerLiked: r.viewer_liked === true,
      viewerSupported: r.viewer_supported === true,
      viewerSaved: r.viewer_saved === true,
    }));

    return NextResponse.json({ posts });
  } catch (err: any) {
    console.error("[/api/posts/feed] error:", err);
    return NextResponse.json({ posts: [] });
  } finally {
    client.release();
  }
}
