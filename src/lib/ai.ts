// src/lib/ai.ts
const HF_KEY = process.env.HF_API_KEY ?? process.env.HF_API_TOKEN ?? '';
const HF_HEADERS: HeadersInit = HF_KEY ? { Authorization: `Bearer ${HF_KEY}` } : {};

type HFClassification = { label?: string; score?: number } | any;
type HFGeneration = { generated_text?: string } | any;

/**
 * Detect sentiment and return a signed score in roughly [-1, 1].
 * Uses Hugging Face if HF_KEY available; otherwise falls back to safe heuristics.
 */
export async function detectSentiment(text: string): Promise<{ label: string; score: number }> {
  if (!text || !text.trim()) return { label: 'NEUTRAL', score: 0 };

  const normalizedText = text.trim();

  // Try HF inference
  if (HF_KEY) {
    try {
      const res = await fetch(
        'https://api-inference.huggingface.co/models/distilbert-base-uncased-finetuned-sst-2-english',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...HF_HEADERS,
          },
          body: JSON.stringify({ inputs: normalizedText }),
        }
      );
      if (res.ok) {
        const data = (await res.json()) as HFClassification | HFClassification[];
        if (Array.isArray(data) && data.length > 0 && data[0].label) {
          const item = data[0];
          const scoreNum = typeof item.score === 'number' ? item.score : 0;
          const label = (item.label as string) ?? 'NEUTRAL';
          const signedScore = label.toUpperCase() === 'POSITIVE' ? scoreNum : -scoreNum;
          return { label, score: signedScore };
        }
        if ((data as any)?.label) {
          const item = data as HFClassification;
          const scoreNum = typeof item.score === 'number' ? item.score : 0;
          const label = (item.label as string) ?? 'NEUTRAL';
          const signedScore = label.toUpperCase() === 'POSITIVE' ? scoreNum : -scoreNum;
          return { label, score: signedScore };
        }
      } else {
        const txt = await res.text().catch(() => '');
        console.error('HF sentiment non-ok', res.status, txt);
      }
    } catch (e) {
      console.error('HF sentiment error', e);
    }
  }

  // --- Local heuristic fallback (keyword-based) ---
  // This ensures vulnerable users still get meaningful feedback even when HF is unreachable.
  const low = normalizedText.toLowerCase();
  const negativeKeywords = ['sad', 'depressed', 'anxious', 'lonely', 'hopeless', 'down', 'angry', 'stressed'];
  const positiveKeywords = ['happy', 'good', 'great', 'joy', 'excited', 'hopeful', 'calm', 'ok', 'well'];

  for (const k of negativeKeywords) {
    if (low.includes(k)) return { label: 'NEGATIVE', score: -0.6 };
  }
  for (const k of positiveKeywords) {
    if (low.includes(k)) return { label: 'POSITIVE', score: 0.6 };
  }

  // As a last resort return neutral
  return { label: 'NEUTRAL', score: 0 };
}

/**
 * Try HF generation for a short encouraging single-line message.
 * If HF unavailable/fails, fallback to ZenQuotes, then to local templates.
 */
export async function generateEncouragement(userText: string, sentimentScore: number): Promise<string> {
  // prefer HF when available
  if (HF_KEY) {
    try {
      const prompt = `User says: "${userText}". Sentiment score: ${sentimentScore}.
Generate one short encouraging sentence (<= 120 chars). Keep tone calm and supportive.`;
      const res = await fetch('https://api-inference.huggingface.co/models/google/flan-t5-small', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...HF_HEADERS,
        },
        body: JSON.stringify({ inputs: prompt, parameters: { max_new_tokens: 60 } }),
      });
      if (res.ok) {
        const data = (await res.json()) as HFGeneration | HFGeneration[];
        if (Array.isArray(data) && data[0] && typeof data[0].generated_text === 'string') {
          return data[0].generated_text.trim();
        }
        if ((data as any)?.generated_text) return (data as any).generated_text.trim();
      } else {
        const txt = await res.text().catch(() => '');
        console.error('HF generation non-ok', res.status, txt);
      }
    } catch (e) {
      console.error('HF generation error', e);
    }
  }

  // fallback to ZenQuotes
  try {
    const zen = await fetch('https://zenquotes.io/api/quotes');
    if (zen.ok) {
      const list = await zen.json().catch(() => null);
      if (Array.isArray(list) && list.length > 0) {
        const q = list[Math.floor(Math.random() * list.length)];
        if (q?.q && typeof q.q === 'string') {
          const author = q.a ? ` — ${q.a}` : '';
          const templ = `"${q.q}"${author}. Keep going — you matter.`;
          return templ.length > 150 ? templ.slice(0, 147) + '...' : templ;
        }
      }
    }
  } catch (e) {
    console.error('ZenQuotes error', e);
  }

  // local fallback templates (calm, short, vetted)
  const local = [
    "This too shall pass — one small step today.",
    "You're doing your best — that's enough for now.",
    "Take a breath — gently keep moving forward.",
    "You matter — one small action is progress.",
    "Be kind to yourself — small steps add up.",
  ];
  return local[Math.floor(Math.random() * local.length)];
}
