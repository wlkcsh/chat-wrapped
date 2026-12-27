import { useI18n } from '../../i18n/I18nContext';
import type { ParticipantColor } from './participantPalette';

interface DashboardFilterBarProps {
  participants: string[];
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
  onSpotlightChange: (sender: string | null) => void;
}

export function DashboardFilterBar({
  participants,
  colorMap,
  spotlightSender,
  onSpotlightChange,
}: DashboardFilterBarProps) {
  const { t } = useI18n();
  const n = t.dashboard.nav;

  const links = [
    { href: '#dash-overview', label: n.sections.overview },
    { href: '#dash-social', label: n.sections.social },
    { href: '#dash-words', label: n.sections.words },
    { href: '#dash-rhythm', label: n.sections.rhythm },
    { href: '#dash-scoreboard', label: n.sections.scoreboard },
    { href: '#dash-awards', label: n.sections.awards },
  ];

  return (
    <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <nav
        aria-label={n.sections.overview}
        className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-0.5"
      >
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--color-ink-muted)] transition-colors duration-150 hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-ink)]"
          >
            {link.label}
          </a>
        ))}
      </nav>

      <div
        role="group"
        aria-label={n.spotlightAria}
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
      >
        <button
          type="button"
          aria-pressed={spotlightSender === null}
          onClick={() => onSpotlightChange(null)}
          className={`spring-press shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${
            spotlightSender === null
              ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
              : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
          }`}
        >
          {n.allPeople}
        </button>

        {participants.slice(0, 6).map((name) => {
          const active = spotlightSender === name;
          const color = colorMap.get(name)?.solid ?? '#204CE5';
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => onSpotlightChange(active ? null : name)}
              className={`spring-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                active
                  ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-canvas)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface-subtle)]'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span className="max-w-[110px] truncate">{name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
