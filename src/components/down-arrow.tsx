/** For a link to a place further down the same page. */
export function DownArrow({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 24" aria-hidden="true" className={className}>
      <path d="M10 2v18M2 13l8 8 8-8" fill="none" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}
