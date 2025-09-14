// src/components/ui/ComposeModalDark.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import { Paperclip, Send, RefreshCw } from "lucide-react";

/**
 * ComposeModalDark
 * - open: show/hide
 * - onClose: close handler
 * - onCreated: called with created post object returned by /api/posts/create
 *
 * This version ensures provider_user_id and clientUserId are sent so posts
 * are created with a user_id (owner) in DB and notifications can be delivered.
 */

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated?: (post: any) => void;
  initialText?: string;
};

export default function ComposeModalDark({ open, onClose, onCreated, initialText = "" }: Props) {
  const [text, setText] = useState(initialText);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [remixing, setRemixing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (open) {
      setText(initialText);
      setFiles([]);
      setError(null);
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, initialText]);

  if (!open) return null;

  function onPickFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files ? Array.from(e.target.files) : [];
    if (!f.length) return;
    setFiles((prev) => [...prev, ...f].slice(0, 4));
    e.currentTarget.value = "";
  }

  function removeFile(i: number) {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function doRemix() {
    if (!text.trim()) return;
    setRemixing(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/remix", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        setText((prev) => prev + "\n\nYou're not alone — we hear you. (Remix applied)");
      } else {
        const j = await res.json().catch(() => null);
        const enhanced = j?.enhancedText ?? j?.text ?? j?.result ?? null;
        if (enhanced && typeof enhanced === "string") {
          setText(enhanced);
        } else {
          setText((prev) => prev + "\n\nYou're not alone — we hear you. (Remix applied)");
        }
      }
    } catch (err: any) {
      console.error("remix error", err);
      setText((prev) => prev + "\n\nYou're not alone — we hear you. (Remix applied)");
      setError("AI Remix unavailable — applied simple enhancement.");
    } finally {
      setRemixing(false);
    }
  }

  async function uploadFiles(): Promise<string[]> {
    if (!files.length) return [];
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    const res = await fetch("/api/attachments/upload", { method: "POST", body: fd });
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) {
      const txt = await res.text().catch(() => "");
      throw new Error("Upload failed: " + txt.slice(0, 300));
    }
    const j = await res.json();
    if (!res.ok) throw new Error(j?.detail || j?.error || "upload failed");
    return j.urls || [];
  }

  async function handleSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!text.trim()) {
      setError("Please write something to post.");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      // 1) upload attachments -> get URLs
      const urls = await uploadFiles();

      // 2) ensure identity from localStorage
      const provider = typeof window !== "undefined" ? localStorage.getItem("clientProviderId") : null;
      const userId = typeof window !== "undefined" ? localStorage.getItem("clientUserId") : null;

      // 3) create post payload - include provider_user_id and userId
      const payload = {
        content: text,
        attachments: urls,
        is_anonymous: true, // keep anonymous default; change if you want non-anon default
        provider_user_id: provider ?? null,
        userId: userId ?? null,
        display_name: "You",
      };

      const res = await fetch("/api/posts/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) {
        const txt = await res.text().catch(() => "");
        throw new Error("Create returned non-json: " + txt.slice(0, 2000));
      }
      const j = await res.json();
      if (!res.ok) throw new Error(j?.detail || j?.error || "create failed");

      const created = j?.post ?? j;
      onCreated?.(created);
      onClose();
    } catch (err: any) {
      console.error("compose submit error", err);
      setError(err?.message ?? "Failed to create post");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-60 flex items-end md:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !busy && onClose()} />
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-2xl mx-4 md:mx-0 bg-[#0b0b0b] border border-gray-800 rounded-2xl p-4 md:p-6 shadow-2xl text-gray-100 z-50"
        role="dialog"
        aria-modal="true"
      >
        <header className="flex items-center justify-between mb-3">
          <h3 className="text-lg md:text-xl font-semibold">Create Post</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setText("");
                setFiles([]);
              }}
              className="text-sm text-gray-400 hover:text-gray-200"
              disabled={busy}
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => !busy && onClose()}
              className="text-sm text-gray-400 hover:text-gray-200"
              disabled={busy}
            >
              Close
            </button>
          </div>
        </header>

        <div className="mb-3">
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share your thoughts — you're anonymous here."
            className="w-full min-h-[160px] md:min-h-[220px] p-4 rounded-lg bg-[#0e0e10] border border-gray-800 text-gray-100 resize-y placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>

        {files.length > 0 && (
          <div className="mb-3 grid grid-cols-4 gap-2">
            {files.map((f, i) => (
              <div key={i} className="relative rounded overflow-hidden border border-gray-700">
                <img src={URL.createObjectURL(f)} alt={f.name} className="w-full h-20 object-cover" />
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1"
                  aria-label="Remove"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-[#0f0f10] border border-gray-800 cursor-pointer text-sm text-gray-200">
              <Paperclip size={16} />
              <input type="file" accept="image/*" multiple className="hidden" onChange={onPickFiles} />
              <span className="hidden md:inline">Add photos</span>
            </label>

            <button
              type="button"
              onClick={doRemix}
              disabled={remixing || busy}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm shadow-sm"
              title="AI Remix — enhance your text"
            >
              <RefreshCw size={14} />
              <span className="text-sm">{remixing ? "Remixing..." : "AI REMIX"}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {error && <div className="text-sm text-red-400 mr-2">{error}</div>}
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
              disabled={busy}
            >
              <Send size={14} />
              <span>{busy ? "Posting..." : "Post"}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
