import { useState } from 'react';
import { Button } from '../../components/Button';
import { inputClass } from '../../components/Field';
import { CATEGORIES } from '../../lib/types';

export interface SearchFilters {
  q: string;
  venue: string;
  category: string;
  from: string;
  to: string;
  minPrice: string;
  maxPrice: string;
}

export const emptyFilters: SearchFilters = { q: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };

export function hasFilters(filters: SearchFilters): boolean {
  return Object.values(filters).some((v) => v !== '');
}

/** Builds the /events/search query string; date-only inputs cover the whole day. */
export function toQueryString(filters: SearchFilters): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.venue) params.set('venue', filters.venue);
  if (filters.category) params.set('category', filters.category);
  if (filters.from) params.set('from', new Date(`${filters.from}T00:00:00`).toISOString());
  if (filters.to) params.set('to', new Date(`${filters.to}T23:59:59`).toISOString());
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  return params.toString();
}

const labelClass = 'block text-xs font-semibold text-moss';

/**
 * Search and filters. On phones only the name search shows until
 * "More filters" is tapped; on wider screens every filter is always visible.
 */
export function SearchBar({ value, onChange }: { value: SearchFilters; onChange: (next: SearchFilters) => void }) {
  const [expanded, setExpanded] = useState(false);
  const set = (key: keyof SearchFilters) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange({ ...value, [key]: e.target.value });

  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="md:col-span-5">
          <label htmlFor="q" className={labelClass}>
            Search by name
          </label>
          <div className="mt-1 flex gap-2">
            <input id="q" type="search" placeholder="e.g. Midnight Strings" className={inputClass} value={value.q} onChange={set('q')} />
            <Button variant="secondary" className="whitespace-nowrap md:hidden" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
              {expanded ? 'Fewer filters' : 'More filters'}
            </Button>
          </div>
        </div>
        <div className={`${expanded ? '' : 'hidden md:block'} md:col-span-3`}>
          <label htmlFor="category" className={labelClass}>
            Category
          </label>
          <select id="category" className={`${inputClass} mt-1`} value={value.category} onChange={set('category')}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c[0].toUpperCase() + c.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div className={`${expanded ? '' : 'hidden md:block'} md:col-span-4`}>
          <label htmlFor="venue" className={labelClass}>
            Venue
          </label>
          <input id="venue" placeholder="e.g. Mumbai" className={`${inputClass} mt-1`} value={value.venue} onChange={set('venue')} />
        </div>
        <div className={`${expanded ? '' : 'hidden md:block'} md:col-span-3`}>
          <label htmlFor="from" className={labelClass}>
            From date
          </label>
          <input id="from" type="date" className={`${inputClass} mt-1`} value={value.from} onChange={set('from')} />
        </div>
        <div className={`${expanded ? '' : 'hidden md:block'} md:col-span-3`}>
          <label htmlFor="to" className={labelClass}>
            To date
          </label>
          <input id="to" type="date" className={`${inputClass} mt-1`} value={value.to} onChange={set('to')} />
        </div>
        <div className={`${expanded ? '' : 'hidden md:block'} md:col-span-2`}>
          <label htmlFor="minPrice" className={labelClass}>
            Min price (₹)
          </label>
          <input id="minPrice" type="number" min={0} className={`${inputClass} mt-1`} value={value.minPrice} onChange={set('minPrice')} />
        </div>
        <div className={`${expanded ? '' : 'hidden md:block'} md:col-span-2`}>
          <label htmlFor="maxPrice" className={labelClass}>
            Max price (₹)
          </label>
          <input id="maxPrice" type="number" min={0} className={`${inputClass} mt-1`} value={value.maxPrice} onChange={set('maxPrice')} />
        </div>
        <div className={`${expanded ? 'flex' : 'hidden md:flex'} items-end md:col-span-2`}>
          <Button variant="ghost" className="w-full whitespace-nowrap" disabled={!hasFilters(value)} onClick={() => onChange(emptyFilters)}>
            Clear
          </Button>
        </div>
      </div>
    </div>
  );
}
