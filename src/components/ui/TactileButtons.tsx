import type { ReactNode } from 'react';

interface WipeCtaButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export function WipeCtaButton({
  children,
  onClick,
  disabled = false,
  className = '',
}: WipeCtaButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`spring-press group relative inline-flex cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-[var(--color-cta-wipe)] transition-transform duration-300 ease-out group-hover:translate-x-0"
        style={{ transitionTimingFunction: 'var(--spring-gentle)' }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

interface GlassActionButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
  round?: boolean;
  className?: string;
}

export function GlassActionButton({
  children,
  onClick,
  disabled = false,
  ariaLabel,
  round = false,
  className = '',
}: GlassActionButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`apple-glass-pill spring-press inline-flex cursor-pointer items-center justify-center rounded-full text-sm font-semibold text-[var(--color-ink)] hover:-translate-y-0.5 hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-0 ${
        round ? 'h-12 w-12' : 'gap-2 px-4 py-2.5'
      } ${className}`}
    >
      {children}
    </button>
  );
}

interface FluidSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export function FluidSwitch({ checked, onChange, label }: FluidSwitchProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-[var(--color-ink)]">
      <span className="kinetics-switch">
        <input
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="kinetics-slider" aria-hidden="true" />
      </span>
      <span>{label}</span>
    </label>
  );
}
