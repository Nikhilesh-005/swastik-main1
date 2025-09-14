// app/api/posts/create/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/drizzle"; // your drizzle connection — must export `db`
import { mh_posts, mh_attachments, mh_users } from "@/db/schema_mh";
import { moderateText } from "@/lib/moderation"; // keep this, or stub to always allow
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  if (!db) return NextResponse.json({ error: "db_not_configured" }, { status: 500 });
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "invalid_json" }, { status: 400 });

    const { content, useEnhanced = false, attachments = [], anonymous = true, userId = null } = body;
    if (!content || typeof content !== "string") return NextResponse.json({ error: "empty_content" }, { status: 400 });

    // optional moderation (implement moderateText or replace with pass-through)
    let mod: { action: "allow" | "block" | "escalate"; reasons: string[] } = { action: "allow", reasons: [] };
    try {
      const rawMod = await moderateText(content);
      mod = {
        action: rawMod.action === "approve" ? "allow" : rawMod.action,
        reasons: rawMod.reasons,
      };
    } catch (e) {
      console.warn("moderation failed, allowing:", e);
    }

    if (mod.action === "block") return NextResponse.json({ error: "blocked", reasons: mod.reasons }, { status: 403 });

    // upsert/create user row if userId provided
    let createdUserId: string | null = null;
    if (userId) {
      const up = await db
        .insert(mh_users)
        .values({ provider: "local", provider_user_id: String(userId) })
        .onConflictDoUpdate({
          target: [mh_users.provider, mh_users.provider_user_id],
          set: { last_seen: new Date() },
        })
        .returning({ id: mh_users.id });
      createdUserId = (up[0] as any)?.id ?? null;
    }

    // insert post
    const inserted = await db
      .insert(mh_posts)
      .values({
        user_id: createdUserId,
        is_anonymous: anonymous,
        content,
        enhanced_content: useEnhanced ? content : null,
        moderation_status: mod.action === "escalate" ? "escalated" : "approved",
      })
      .returning({ id: mh_posts.id, created_at: mh_posts.created_at });

    const postId = (inserted[0] as any).id;
    const createdAt = (inserted[0] as any).created_at;

    // attachments: write rows
    if (Array.isArray(attachments) && attachments.length > 0) {
      for (const url of attachments) {
        await db.insert(mh_attachments).values({ post_id: postId, url: String(url) });
      }
    }

    return NextResponse.json({
      ok: true,
      post: {
        id: postId,
        content,
        enhanced_content: useEnhanced ? content : null,
        created_at: createdAt,
        is_anonymous: anonymous,
        attachments,
        likes: 0,
        commentsCount: 0,
      },
    }, { status: 201 });
  } catch (err: any) {
    console.error("create post error:", err);
    return NextResponse.json({ error: "server_error", detail: String(err?.message || err) }, { status: 500 });
  }
}
