"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, TextArea, TextField } from "@/components/ui";
import {
  CARD_COLORS,
  DEFAULT_CARD_COLOR,
  type CardColor,
} from "@/lib/card-colors";
import type { Entry } from "@/lib/db";

function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function EntryForm({ entry }: { entry?: Entry }) {
  const router = useRouter();
  const [title, setTitle] = useState(entry?.title ?? "");
  const [date, setDate] = useState(entry?.entry_date ?? today());
  const [cardColor, setCardColor] = useState<CardColor>(entry?.card_color ?? DEFAULT_CARD_COLOR);
  const [content, setContent] = useState(entry?.content ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(entry ? `/api/entries/${entry.id}` : "/api/entries", {
        method: entry ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, entry_date: date, card_color: cardColor }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? `Something went wrong (${res.status})`);
        return;
      }
      const id = entry ? entry.id : data.entry?.id;
      router.push(`/entry/${id}`);
      router.refresh();
    } catch {
      setError("Network error — are you online?");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <TextField
        label="Title"
        name="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What did you learn?"
        required
        autoFocus
      />
      <TextField
        label="Date"
        name="entry_date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
        className="max-w-52"
      />
      <fieldset className="flex flex-col gap-2">
        <legend className="m3-label-medium mb-1.5 text-on-surface-variant">Card color</legend>
        <div className="flex flex-wrap items-center gap-3">
          {CARD_COLORS.map((option) => {
            const selected = cardColor === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-label={option.label}
                aria-pressed={selected}
                title={option.label}
                onClick={() => setCardColor(option.key)}
                className={`group flex flex-col items-center gap-1.5 rounded-s p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50`}
              >
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-transform ${option.swatchClassName} ${
                    selected
                      ? "scale-105 ring-2 ring-primary ring-offset-2 ring-offset-surface"
                      : "ring-1 ring-outline-variant/80 hover:scale-105"
                  }`}
                >
                  {selected ? (
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 text-on-surface"
                      fill="currentColor"
                      aria-hidden
                    >
                      <path d="m9.55 17.3-4.6-4.6 1.4-1.4 3.2 3.2 7.1-7.1 1.4 1.4-8.5 8.5Z" />
                    </svg>
                  ) : null}
                </span>
                <span
                  className={`m3-label-medium ${selected ? "text-on-surface" : "text-on-surface-variant"}`}
                >
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <TextArea
        label="Notes (Markdown is supported)"
        name="content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="# What I learned&#10;&#10;Write it in your own words..."
        rows={16}
        className="font-mono"
      />
      {error ? (
        <p role="alert" className="m3-body-medium rounded-s bg-error-container px-4 py-3 text-on-error-container">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : entry ? "Save changes" : "Create entry"}
        </Button>
        <Button
          type="button"
          variant="text"
          onClick={() => router.back()}
          disabled={saving}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
