import { useEffect, useState } from "react";

interface Props {
  label: string;
  value: number;
  onChange: (n: number) => void;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
}

/**
 * A small numeric input that lets the user type freely (including blanks) but
 * commits a clean number on blur/Enter. Reduces friction during data entry.
 */
export function NumberInput({
  label,
  value,
  onChange,
  suffix,
  step = 1,
  min,
  max,
}: Props) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  const commit = () => {
    const n = Number.parseFloat(text);
    if (Number.isFinite(n)) {
      let clamped = n;
      if (min !== undefined) clamped = Math.max(min, clamped);
      if (max !== undefined) clamped = Math.min(max, clamped);
      onChange(clamped);
      setText(String(clamped));
    } else {
      setText(String(value));
    }
  };

  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <div className="mt-1 flex items-stretch">
        <input
          type="number"
          inputMode="decimal"
          step={step}
          value={text}
          min={min}
          max={max}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.currentTarget as HTMLInputElement).blur();
          }}
          className={`field-input ${suffix ? "rounded-r-none" : ""}`}
        />
        {suffix ? (
          <span className="inline-flex items-center rounded-r border border-l-0 border-rule bg-canvas px-2 text-xs text-ink/60">
            {suffix}
          </span>
        ) : null}
      </div>
    </label>
  );
}
