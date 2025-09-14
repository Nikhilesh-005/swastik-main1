// src/components/MoodWidget.tsx
'use client';
import React, { useEffect, useState } from 'react';
import ResponseCard from './ResponseCard';

type Props = { userId?: string };

export default function MoodWidget({ userId }: Props) {
  const [value, setValue] = useState('');
  const [submittedData, setSubmittedData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch existing last7 on mount
  useEffect(() => {
    const fetchLatest = async () => {
      try {
        const uid = userId ?? 'anonymous';
        const res = await fetch(`/api/mood?userId=${encodeURIComponent(uid)}`);
        if (!res.ok) return;
        const json = await res.json();
        if (json?.success && Array.isArray(json.last7)) {
          // coerce numeric types (server should already return numbers but be safe)
          const coerced = json.last7.map((d: any) => ({
            day: d.day,
            avg_sentiment: Number(d.avg_sentiment ?? 0),
            credits: Number(d.credits ?? 0),
            display_value: Number(d.display_value ?? 0),
          }));
          const hasData = coerced.some((d: any) => d.avg_sentiment !== 0 || d.credits !== 0);
          if (hasData) {
            setSubmittedData({ ...json, last7: coerced, encouragement: json.encouragement ?? 'Keep going — you matter.' });
          }
        }
      } catch (err) {
        // ignore quietly
      }
    };
    fetchLatest();
  }, [userId]);

  const fetchAndSet = async (payload: { userId: string; feeling: string }) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.message ?? data?.error ?? 'Server error');
        return;
      }
      // If server returned last7 (on POST) use it; otherwise GET again
      if (Array.isArray(data.last7)) {
        const coerced = data.last7.map((d: any) => ({
          day: d.day,
          avg_sentiment: Number(d.avg_sentiment ?? 0),
          credits: Number(d.credits ?? 0),
          display_value: Number(d.display_value ?? 0),
        }));
        setSubmittedData({ ...data, last7: coerced, encouragement: data.encouragement ?? 'Keep going — you matter.' });
      } else {
        // server may say alreadyRecorded: true, so fetch aggregates
        const fres = await fetch(`/api/mood?userId=${encodeURIComponent(payload.userId)}`);
        if (fres.ok) {
          const j = await fres.json();
          if (j?.success && Array.isArray(j.last7)) {
            const coerced = j.last7.map((d: any) => ({
              day: d.day,
              avg_sentiment: Number(d.avg_sentiment ?? 0),
              credits: Number(d.credits ?? 0),
              display_value: Number(d.display_value ?? 0),
            }));
            setSubmittedData({ ...j, last7: coerced, encouragement: j.encouragement ?? 'Keep going — you matter.' });
          }
        }
      }
    } catch (err: any) {
      setErrorMsg(String(err?.message ?? err) || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!value.trim()) return setErrorMsg('Please share how you feel (a few words).');
    await fetchAndSet({ userId: userId ?? 'anonymous', feeling: value.trim() });
    setValue('');
  };

  if (submittedData) {
    return (
      <div className="w-full flex justify-center">
        <div className="w-full max-w-md">
          <ResponseCard data={submittedData} />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center">
      <form onSubmit={onSubmit} className="w-full max-w-xs">
        <div className="flex flex-col">
          <input
            className="w-full px-6 py-3 placeholder-white/80 bg-black/40 backdrop-blur-sm text-white rounded-full outline-none
                         transition-all duration-300 focus:scale-100 shadow-md border border-white/10"
            placeholder="How do you feel today?"
            value={value}
            onChange={(e) => { setValue(e.target.value); setErrorMsg(null); }}
            disabled={loading}
          />
          {errorMsg && <div className="mt-2 text-xs text-red-400">{errorMsg}</div>}
          <div className="mt-3 flex justify-end">
            <button
              type="submit"
              className="text-sm px-3 py-1 rounded-full bg-white/90 text-black font-medium shadow"
              disabled={loading}
            >
              {loading ? 'Saving…' : 'Share'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
