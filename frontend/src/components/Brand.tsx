/** Wordmark with a small ticket glyph. `light` for the dark sidebar. */
export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-forest'}`}>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" className={light ? 'text-mint' : 'text-pine'}>
        <path
          d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5V7Z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path d="M14 7v10" stroke="currentColor" strokeWidth="1.8" strokeDasharray="2 2" />
      </svg>
      Seatwise
    </span>
  );
}
