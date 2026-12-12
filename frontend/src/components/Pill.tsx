import type { ReactNode } from 'react';

type Tone = 'neutral' | 'success' | 'warn' | 'info';

const tones: Record<Tone, string> = {
  neutral: 'bg-paper text-moss border-line',
  success: 'bg-mint text-pine border-mint',
  warn: 'bg-ember-soft text-ember border-ember-soft',
  info: 'bg-white text-pine border-line',
};

/** A small status label. Always carries words, never colour alone. */
export function Pill({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}
