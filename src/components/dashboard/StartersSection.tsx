import { formatSharePct } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { ComedySummary, LaughterSummary, StartersSummary } from '../../types/chat';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';

interface StartersSectionProps {
  starters: StartersSummary;
  comedy: ComedySummary;
  laughter: LaughterSummary;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

interface TintedRowProps {
  name: string;
  value: string;
  subValue?: string;
  pct: number;
  color: ParticipantColor;
  dimmed: boolean;
}

function TintedRankRow({ name, value, subValue, pct, color, dimmed }: TintedRowProps) {
  return (
    <li
      className={`relative overflow-hidden rounded-lg px-2.5 py-2 transition-opacity duration-200 ${
        dimmed ? 'opacity-40' : 'opacity-100'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 rounded-lg"
        style={{
          width: `${Math.max(4, Math.min(100, pct))}%`,
          backgroundColor: color.tint,
        }}
      />
      <div className="relative z-10 flex items-center justify-between gap-2 text-sm">
        <span className="truncate font-semibold text-[var(--color-ink)]">{name}</span>
        <span className="tabular-nums shrink-0 text-right">
          <span className="font-semibold text-[var(--color-ink)]">{value}</span>
          {subValue && (
            <span className="ml-1.5 text-xs text-[var(--color-ink-muted)]">{subValue}</span>
          )}
        </span>
      </div>
    </li>
  );
}

export function StartersSection({
  starters,
  comedy,
  laughter,
  colorMap,
  spotlightSender,
}: StartersSectionProps) {
  const { t } = useI18n();
  const sT = t.dashboard.starters;
  const cT = t.dashboard.comedy;
  const navT = t.dashboard.nav;

  const topStarter = starters.bySender[0];
  const maxStarter = Math.max(1, topStarter?.count ?? 1);

  const topComedian = comedy.bySender[0];
  const maxJokes = Math.max(1, topComedian?.jokesLanded ?? 1);

  const topLaugher = laughter.bySender[0];
  const maxLaughs = Math.max(1, topLaugher?.laughMessages ?? 1);

  return (
    <section
      id="dash-social"
      className="grid scroll-mt-20 gap-4 lg:grid-cols-3"
    >
      <div className="bento-card bento-card-interactive flex flex-col p-5 sm:p-6">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">{sT.heading}</p>
        {topStarter && (
          <div className="mt-3 flex items-center gap-3">
            <PersonAvatar
              name={topStarter.sender}
              color={colorMap.get(topStarter.sender) ?? FALLBACK_COLOR}
              size="md"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-bold text-[var(--color-ink)]">
                {topStarter.sender}
              </p>
              <p className="tabular-nums text-xs text-[var(--color-ink-muted)]">
                {topStarter.count} ({formatSharePct(topStarter.count, topStarter.sharePct)}) · {starters.gapHours}h+
              </p>
            </div>
          </div>
        )}
        <ul className="mt-5 space-y-1.5">
          {starters.bySender.slice(0, 5).map((row) => (
            <TintedRankRow
              key={row.sender}
              name={row.sender}
              value={String(row.count)}
              subValue={navT.burstMax(row.maxBurstLength)}
              pct={(row.count / maxStarter) * 100}
              color={colorMap.get(row.sender) ?? FALLBACK_COLOR}
              dimmed={spotlightSender !== null && spotlightSender !== row.sender}
            />
          ))}
        </ul>
      </div>

      <div className="bento-card bento-card-interactive flex flex-col p-5 sm:p-6">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">{cT.heading}</p>
        {topComedian && (
          <div className="mt-3 flex items-center gap-3">
            <PersonAvatar
              name={topComedian.sender}
              color={colorMap.get(topComedian.sender) ?? FALLBACK_COLOR}
              size="md"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-bold text-[var(--color-ink)]">
                {topComedian.sender}
              </p>
              <p className="tabular-nums text-xs text-[var(--color-ink-muted)]">
                {cT.landedStat(topComedian.jokesLanded, topComedian.comedyRatePer100)}
              </p>
            </div>
          </div>
        )}
        <ul className="mt-5 space-y-1.5">
          {comedy.bySender.slice(0, 5).map((row) => (
            <TintedRankRow
              key={row.sender}
              name={row.sender}
              value={String(row.jokesLanded)}
              subValue={`${row.comedyRatePer100}/100`}
              pct={(row.jokesLanded / maxJokes) * 100}
              color={colorMap.get(row.sender) ?? FALLBACK_COLOR}
              dimmed={spotlightSender !== null && spotlightSender !== row.sender}
            />
          ))}
        </ul>
      </div>

      <div className="bento-card bento-card-interactive flex flex-col p-5 sm:p-6">
        <p className="text-xs font-medium text-[var(--color-ink-muted)]">{cT.laughterHeading}</p>
        {topLaugher && (
          <div className="mt-3 flex items-center gap-3">
            <PersonAvatar
              name={topLaugher.sender}
              color={colorMap.get(topLaugher.sender) ?? FALLBACK_COLOR}
              size="md"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-bold text-[var(--color-ink)]">
                {topLaugher.sender}
              </p>
              <p className="tabular-nums truncate text-xs text-[var(--color-ink-muted)]">
                {topLaugher.laughMessages} ({topLaugher.laughRatePct}%) · {topLaugher.favoriteStyle}
              </p>
            </div>
          </div>
        )}
        <ul className="mt-5 space-y-1.5">
          {laughter.bySender.slice(0, 5).map((row) => (
            <TintedRankRow
              key={row.sender}
              name={row.sender}
              value={String(row.laughMessages)}
              subValue={`${row.laughRatePct}%`}
              pct={(row.laughMessages / maxLaughs) * 100}
              color={colorMap.get(row.sender) ?? FALLBACK_COLOR}
              dimmed={spotlightSender !== null && spotlightSender !== row.sender}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
