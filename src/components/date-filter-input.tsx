"use client";

import { useRef, useState } from "react";
import { toDisplayDate, toIsoDate } from "@/lib/format";

export function DateFilterInput({ defaultValue }: { defaultValue: string }) {
  const [value, setValue] = useState(() => (defaultValue ? toDisplayDate(defaultValue) : ""));
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);

  const isoValue = toIsoDate(value) ?? "";

  function submitWith(nextValue: string) {
    const input = inputRef.current;
    if (!input?.form) return;
    input.value = nextValue;
    input.form.requestSubmit();
  }

  function handleTextChange(next: string) {
    setValue(next);
    if (toIsoDate(next) || (next === "" && defaultValue)) {
      submitWith(next);
    }
  }

  function handlePickerChange(iso: string) {
    const display = iso ? toDisplayDate(iso) : "";
    setValue(display);
    submitWith(display);
  }

  function openPicker() {
    const picker = pickerRef.current;
    if (!picker) return;
    if (typeof picker.showPicker === "function") {
      picker.showPicker();
    } else {
      picker.focus();
      picker.click();
    }
  }

  return (
    <div className="relative flex items-center">
      <input
        ref={inputRef}
        type="text"
        name="date"
        value={value}
        onChange={(e) => handleTextChange(e.target.value)}
        placeholder="dd/mm/yyyy"
        inputMode="numeric"
        pattern="\d{1,2}/\d{1,2}/\d{4}"
        title="Format: dd/mm/yyyy"
        className="m3-body-large w-40 rounded-s border border-outline bg-surface py-2.5 pr-10 pl-4 text-on-surface outline-none transition-shadow placeholder:text-on-surface-variant/70 focus:ring-2 focus:ring-primary/50"
      />
      <button
        type="button"
        onClick={openPicker}
        aria-label="Pick date"
        className="absolute right-1.5 inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-on-surface/8"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
          <path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 16H5V10h14v10Zm0-12H5V6h14v2Z" />
        </svg>
      </button>
      <input
        ref={pickerRef}
        type="date"
        tabIndex={-1}
        aria-hidden
        value={isoValue}
        onChange={(e) => handlePickerChange(e.target.value)}
        className="pointer-events-none absolute right-2 h-0 w-0 opacity-0"
      />
    </div>
  );
}
