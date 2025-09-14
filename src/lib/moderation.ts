// src/lib/moderation.ts
type ModResult = { action: "approve" | "escalate" | "block"; reasons: string[] };

const BAD_WORDS = ["fuck", "shit", "bitch", "asshole", "cunt"];
const SELF_HARM_KEYWORDS = ["suicide", "kill myself", "end my life", "hurt myself", "want to die"];

export async function moderateText(text: string): Promise<ModResult> {
  const lower = (text || "").toLowerCase();
  const reasons: string[] = [];

  for (const w of BAD_WORDS) {
    if (lower.includes(w)) reasons.push(`contains_bad_word:${w}`);
  }
  for (const s of SELF_HARM_KEYWORDS) {
    if (lower.includes(s)) reasons.push(`self_harm_signal:${s}`);
  }

  if (reasons.some((r) => r.startsWith("self_harm_signal:"))) {
    return { action: "escalate", reasons };
  }
  if (reasons.length > 0) {
    return { action: "block", reasons };
  }
  return { action: "approve", reasons: [] };
}
