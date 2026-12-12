import type { ReactNode } from 'react';
import { Brand } from '../components/Brand';

/** Centred card used by the login and register screens. */
export function AuthLayout({ title, children, footer }: { title: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Brand />
      <p className="mt-2 text-sm text-moss">Book seats for concerts, conferences, sports and theatre.</p>
      <div className="mt-8 w-full max-w-md rounded-2xl border border-line bg-white p-8">
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        <div className="mt-6">{children}</div>
      </div>
      <p className="mt-6 text-sm text-moss">{footer}</p>
    </div>
  );
}
