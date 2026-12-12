import type { ReactNode } from 'react';

export const inputClass =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-moss/70 focus:border-pine focus:outline-none';

/** Label + control + optional hint, stacked. The control is passed as children. */
export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-moss">{hint}</p>}
    </div>
  );
}

/** Inline error text for forms, in the interface's voice: what happened and what to do. */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-ember/20 bg-ember-soft px-3 py-2 text-sm text-ember">
      {message}
    </p>
  );
}
