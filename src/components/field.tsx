import type { CSSProperties, RefObject } from "react";

/** A list that looks like big text. The real list is on top, invisible, and does all the work. */
export function Field({
  id,
  list,
  label,
  shown,
  options,
  value,
  onPick,
  className = "",
}: {
  id?: string;
  list?: RefObject<HTMLSelectElement | null>;
  label: string;
  shown: string;
  options: (string | number)[];
  value: number;
  onPick: (index: number) => void;
  className?: string;
}) {
  return (
    <span className={`field ${className}`}>
      <span
        aria-hidden="true"
        className="field-text"
        style={{ "--letters": shown.length } as CSSProperties}
      >
        {shown}
      </span>
      <svg viewBox="0 0 20 12" aria-hidden="true" className="field-arrow">
        <path d="M2 2l8 8 8-8" fill="none" stroke="currentColor" strokeWidth="4" />
      </svg>
      <select
        id={id}
        ref={list}
        aria-label={label}
        // After "Back", a browser fills in lists by itself. The address knows which car it was.
        autoComplete="off"
        value={value}
        onChange={(event) => onPick(event.target.selectedIndex)}
      >
        {options.map((option, index) => (
          <option key={option} value={index}>
            {option}
          </option>
        ))}
      </select>
    </span>
  );
}
