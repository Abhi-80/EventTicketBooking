import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'md' | 'sm';

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50';

const sizes: Record<Size, string> = {
  md: 'px-4 py-2 text-sm',
  sm: 'px-2.5 py-1.5 text-xs',
};

const variants: Record<Variant, string> = {
  primary: 'bg-forest text-white hover:bg-pine disabled:hover:bg-forest',
  secondary: 'border border-line bg-white text-ink hover:border-pine hover:text-pine',
  danger: 'border border-ember/30 bg-white text-ember hover:bg-ember-soft',
  ghost: 'text-pine hover:bg-mint',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type={type} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props} />;
}
