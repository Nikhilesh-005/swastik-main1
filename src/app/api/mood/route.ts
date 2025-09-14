// src/app/api/mood/route.ts
import { NextResponse } from "next/server";
import dbDefault from "@/db";
import { detectSentiment, generateEncouragement } from "@/lib/ai";

const dbQuery = dbDefault.query;

function formatDateYMD(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: "invalid_json" }, { status: 400 });

    const userId = typeof body.userId === "string" && body.userId ? body.userId : "anonymous";
    const feeling = (body.feeling ?? "").toString().trim();
    if (!feeling) return NextResponse.json({ error: "empty_feeling" }, { status: 400 });

    const today = new Date();

    // If already recorded today, return last7 (no duplicate insert)
    try {
      const existsRes = await dbQuery(
        `SELECT 1 FROM mood_entries WHERE user_id = $1 AND DATE(created_at) = CURRENT_DATE LIMIT 1`,
        [userId]
      );
      if (existsRes.rowCount && existsRes.rowCount > 0) {
        const agg = await dbQuery(
          `
          SELECT DATE(created_at) as day,
                 COALESCE(AVG(sentiment),0) as avg_sentiment,
                 COALESCE(SUM(credits),0) as credits
          FROM mood_entries
          WHERE user_id = $1 AND created_at >= now() - interval '7 days'
          GROUP BY day
          ORDER BY day ASC
          `,
          [userId]
        );

        const last7Rows = agg.rows.map((r: any) => ({
          day: (r.day as string).slice(0, 10),
          avg_sentiment: Number(r.avg_sentiment ?? 0),
          credits: Number(r.credits ?? 0),
        }));

        const last7: Array<{ day: string; avg_sentiment: number; credits: number; display_value: number }> = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(today.getDate() - i);
          const ymd = formatDateYMD(d);
          const found = last7Rows.find((x) => x.day === ymd);
          const avg = found ? found.avg_sentiment : 0;
          const cr = found ? found.credits : 0;
          const display_value = Math.round(avg * cr * 15);
          last7.push({ day: ymd, avg_sentiment: avg, credits: cr, display_value });
        }

        let streak = 1;
        try {
          const r = await dbQuery(
            `SELECT DISTINCT DATE(created_at) as day FROM mood_entries WHERE user_id = $1 ORDER BY day DESC LIMIT 30`,
            [userId]
          );
          const days = r.rows.map((row: any) => (row.day as string).slice(0, 10));
          streak = 0;
          for (let i = 0; i < 30; i++) {
            const d = new Date(today);
            d.setDate(today.getDate() - i);
            const s = formatDateYMD(d);
            if (days.includes(s)) streak++;
            else break;
          }
        } catch {
          streak = 1;
        }

        let encouragement = "Keep going — one small step at a time.";
        try {
          const gen = await generateEncouragement(feeling, 0);
          if (gen && typeof gen === "string" && gen.trim()) encouragement = gen.trim();
        } catch { /* ignore */ }

        return NextResponse.json({ success: true, alreadyRecorded: true, encouragement, streak, last7 });
      }
    } catch (err) {
      console.error("check-exists error:", err);
    }

    // 1) Detect sentiment
    let sentimentScore = 0;
    let sentimentLabel = "NEUTRAL";
    try {
      const s = await detectSentiment(feeling);
      sentimentLabel = s.label ?? "NEUTRAL";
      sentimentScore = typeof s.score === "number" ? s.score : 0;
    } catch (err) {
      console.error("detectSentiment error:", err);
      sentimentLabel = "NEUTRAL";
      sentimentScore = 0;
    }

    // 2) Compute credits
    let credits = 5;
    try {
      if (typeof sentimentScore === "number" && !isNaN(sentimentScore)) {
        const normalized = (sentimentScore + 1) / 2;
        credits = Math.max(1, Math.round((1 - normalized) * 10));
      }
    } catch {
      credits = 5;
    }

    // 3) Insert and RETURN created_at
    let insertedCreatedAt: string | null = null;
    try {
      const insertRes: any = await dbQuery(
        `INSERT INTO mood_entries (user_id, mood_text, sentiment, credits) VALUES ($1,$2,$3,$4) RETURNING created_at`,
        [userId, feeling, sentimentScore, credits]
      );
      insertedCreatedAt = insertRes?.rows?.[0]?.created_at ?? null;
    } catch (err: any) {
      console.error("DB insert error:", err);
      return NextResponse.json({ error: "db_insert_failed", message: String(err?.message ?? err) }, { status: 500 });
    }

    // --- Robust anchored aggregation using parameterized timestamp ---
    let last7Rows: Array<{ day: string; avg_sentiment: number; credits: number }> = [];
    try {
      // anchorTs: use insertedCreatedAt (ISO) or NOW()
      const anchorTs = insertedCreatedAt ?? new Date().toISOString();

      // Query: get per-day aggregates in [anchorTs -6 days, anchorTs + 1 day)
      const aggSql = `
        SELECT DATE(created_at) AS day,
               COALESCE(AVG(sentiment),0) AS avg_sentiment,
               COALESCE(SUM(credits),0) AS credits
        FROM mood_entries
        WHERE user_id = $1
          AND created_at >= (timestamp with time zone $2) - interval '6 days'
          AND created_at < (timestamp with time zone $2) + interval '1 day'
        GROUP BY DATE(created_at)
        ORDER BY DATE(created_at) ASC
      `;
      const r = await dbQuery(aggSql, [userId, anchorTs]);
      last7Rows = r.rows.map((row: any) => ({ day: (row.day as string).slice(0, 10), avg_sentiment: Number(row.avg_sentiment ?? 0), credits: Number(row.credits ?? 0) }));
    } catch (err) {
      console.error("last7 anchored query error:", err);
    }

    // Build last7 oldest -> newest using anchor date
    const last7: Array<{ day: string; avg_sentiment: number; credits: number; display_value: number }> = [];
    const baseDate = insertedCreatedAt ? new Date(insertedCreatedAt) : new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - i);
      const ymd = formatDateYMD(d);
      const found = last7Rows.find((x) => x.day === ymd);
      const avg = found ? found.avg_sentiment : 0;
      const cr = found ? found.credits : 0;
      let display_value = Math.round(avg * cr * 15);
      display_value = Math.max(-200, Math.min(200, display_value));
      last7.push({ day: ymd, avg_sentiment: avg, credits: cr, display_value });
    }

    // compute streak
    let streak = 1;
    try {
      const r = await dbQuery(`SELECT DISTINCT DATE(created_at) as day FROM mood_entries WHERE user_id = $1 ORDER BY day DESC LIMIT 30`, [userId]);
      const days = r.rows.map((row: any) => (row.day as string).slice(0, 10));
      streak = 0;
      for (let i = 0; i < 30; i++) {
        const d = new Date(baseDate);
        d.setDate(baseDate.getDate() - i);
        const s = formatDateYMD(d);
        if (days.includes(s)) streak++;
        else break;
      }
      if (streak === 0) streak = 1;
    } catch (err) {
      console.error("streak compute error:", err);
      streak = 1;
    }

    // encouragement selection
    let encouragement = "Keep going — one small step at a time.";
    try {
      if (sentimentScore < 0) {
        const local = [
          "Be steady in the face of difficulty — steady effort brings change.",
          "Where the mind is calm, peace grows — breathe, then act.",
          "Do your duty without attachment — small acts lead to bright tomorrows.",
          "One small breath, one small step — that's progress.",
        ];
        encouragement = local[Math.floor(Math.random() * local.length)];
      } else {
        const gen = await generateEncouragement(feeling, sentimentScore);
        if (gen && typeof gen === "string" && gen.trim()) encouragement = gen.trim();
      }
    } catch (err) {
      console.error("generateEncouragement error:", err);
    }

    return NextResponse.json({
      success: true,
      alreadyRecorded: false,
      encouragement,
      sentiment: { label: sentimentLabel, score: sentimentScore },
      credits,
      streak,
      last7,
    });
  } catch (err: any) {
    console.error("/api/mood unexpected", err);
    return NextResponse.json({ error: "server_error", message: String(err?.message ?? err) }, { status: 500 });
  }
}
