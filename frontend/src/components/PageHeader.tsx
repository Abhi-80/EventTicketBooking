import type { ReactNode } from 'react';

/** Title, one-line subtitle and an optional primary action on the right. */
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-moss">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
