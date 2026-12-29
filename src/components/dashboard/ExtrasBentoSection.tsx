import { formatDurationShort, formatShortDate } from '../../analytics/format';
import { useI18n } from '../../i18n/I18nContext';
import type { SocialExtrasSummary, StartersSummary } from '../../types/chat';
import { BurstsBentoCard } from './BurstsBentoCard';
import { ClosersBentoCard } from './ClosersBentoCard';
import { EditsForwardsBentoCard } from './EditsForwardsBentoCard';
import { MediaBentoCard } from './MediaBentoCard';
import { FALLBACK_COLOR, PersonAvatar, type ParticipantColor } from './participantPalette';
import { ProfanityBentoCard } from './ProfanityBentoCard';
import { StickersBentoCard } from './StickersBentoCard';

interface ExtrasBentoSectionProps {
  extras: SocialExtrasSummary;
  starters: StartersSummary;
  colorMap: Map<string, ParticipantColor>;
  spotlightSender: string | null;
}

export function ExtrasBentoSection({
  extras,
  starters,
  colorMap,
  spotlightSender,
}: ExtrasBentoSectionProps) {
  const { locale, t } = useI18n();
  const d = t.dashboard.extras;

  const hasReplies = extras.replyPairs.length > 0;
  const hasReactions = extras.reactions.totalReactions > 0;
  const hasLinks = extras.links.totalLinks > 0;
  const hasVoice = extras.voiceDurationBySender.length > 0;
  const hasStickers = extras.stickers.totalStickers > 0;
  const hasProfanity = extras.profanity.totalSwears > 0;
  const hasMedia = extras.media.totalMedia > 0;
  const hasBursts = starters.bySender.some((r) => r.doubleTextCount > 0);
  const hasClosers = starters.totalClosedSessions > 0;
  const hasEditsOrForwards =
    extras.editedBySender.length > 0 || extras.forwardedBySender.length > 0;
  const hasLore =
    extras.groupLore.titleHistory.length > 0 ||
    extras.groupLore.photoChanges > 0 ||
    extras.groupLore.pinEvents > 0;

  if (
    !hasReplies &&
    !hasReactions &&
    !hasLinks &&
    !hasVoice &&
    !hasStickers &&
    !hasProfanity &&
    !hasMedia &&
    !hasBursts &&
    !hasClosers &&
    !hasEditsOrForwards &&
    !hasLore
  ) {
    return null;
  }

  return (
    <section className="grid gap-4 lg:grid-cols-2">
      {hasMedia && (
        <MediaBentoCard
          media={extras.media}
          colorMap={colorMap}
          spotlightSender={spotlightSender}
        />
      )}
      {hasStickers && (
        <StickersBentoCard
          stickers={extras.stickers}
          colorMap={colorMap}
          spotlightSender={spotlightSender}
        />
      )}
      {hasBursts && (
        <BurstsBentoCard
          starters={starters}
          colorMap={colorMap}
          spotlightSender={spotlightSender}
        />
      )}
      {hasClosers && (
        <ClosersBentoCard
          starters={starters}
          colorMap={colorMap}
          spotlightSender={spotlightSender}
        />
      )}
      {hasProfanity && (
        <ProfanityBentoCard
          profanity={extras.profanity}
          colorMap={colorMap}
          spotlightSender={spotlightSender}
        />
      )}
      {hasEditsOrForwards && (
        <EditsForwardsBentoCard
          editedBySender={extras.editedBySender}
          forwardedBySender={extras.forwardedBySender}
          colorMap={colorMap}
          spotlightSender={spotlightSender}
        />
      )}
      {hasReplies && (
        <div className="bento-card p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
            {d.replyPairsTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{d.replyPairsSub}</p>
          <ul className="mt-4 divide-y divide-[var(--color-border)]">
            {extras.replyPairs.slice(0, 5).map((item) => {
              const [a, b] = item.pair;
              const dimmed =
                spotlightSender !== null && spotlightSender !== a && spotlightSender !== b;
              return (
                <li
                  key={`${a}-${b}`}
                  className={`flex items-center justify-between gap-3 py-2.5 text-sm transition-opacity duration-200 ${
                    dimmed ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  <span className="inline-flex min-w-0 items-center gap-2">
                    <PersonAvatar name={a} color={colorMap.get(a) ?? FALLBACK_COLOR} />
                    <PersonAvatar name={b} color={colorMap.get(b) ?? FALLBACK_COLOR} />
                    <span className="truncate font-semibold text-[var(--color-ink)]">
                      {a} ↔ {b}
                    </span>
                  </span>
                  <span className="tabular-nums shrink-0 text-xs font-semibold text-[var(--color-ink-muted)]">
                    {d.repliesCount(item.total)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {hasReactions && (
        <div className="bento-card flex flex-col justify-between p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
              {d.reactionsTitle}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-4">
              {extras.reactions.receivedBySender[0] && (
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5">
                  <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">
                    {d.mostReceived}
                  </p>
                  <p className="mt-1 truncate font-display text-base font-bold text-[var(--color-ink)]">
                    {extras.reactions.receivedBySender[0].sender}
                  </p>
                  <p className="tabular-nums text-xs font-semibold text-[var(--color-accent)]">
                    {extras.reactions.receivedBySender[0].count}
                  </p>
                </div>
              )}
              {extras.reactions.givenBySender[0] && (
                <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5">
                  <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">
                    {d.mostGiven}
                  </p>
                  <p className="mt-1 truncate font-display text-base font-bold text-[var(--color-ink)]">
                    {extras.reactions.givenBySender[0].sender}
                  </p>
                  <p className="tabular-nums text-xs font-semibold text-[var(--color-ink-muted)]">
                    {extras.reactions.givenBySender[0].count}{' '}
                    {extras.reactions.givenBySender[0].favoriteEmoji}
                  </p>
                </div>
              )}
            </div>
          </div>

          {extras.reactions.topReactedMessage && (
            <blockquote className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-canvas)] p-3.5">
              <p className="text-[11px] font-medium text-[var(--color-ink-muted)]">
                {d.topReactedQuote}
              </p>
              <p className="mt-1 text-sm text-[var(--color-ink)]">
                &ldquo;{extras.reactions.topReactedMessage.text.slice(0, 140)}&rdquo;
              </p>
              <footer className="mt-2 flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
                <span className="font-semibold text-[var(--color-ink)]">
                  {extras.reactions.topReactedMessage.sender}
                </span>
                <span className="tabular-nums">
                  {extras.reactions.topReactedMessage.emojis.join(' ')} ·{' '}
                  {extras.reactions.topReactedMessage.totalReactions}
                </span>
              </footer>
            </blockquote>
          )}
        </div>
      )}

      {(hasLinks || hasVoice) && (
        <div className="bento-card p-5 sm:p-6">
          {hasLinks && (
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
                  {d.linksTitle}
                </h2>
                <span className="tabular-nums text-xs font-semibold text-[var(--color-ink-muted)]">
                  {d.linksSub(extras.links.totalLinks)}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {extras.links.topPlatforms.map((p) => (
                  <span
                    key={p.platform}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--color-ink)]"
                  >
                    <span>{p.platform}</span>
                    <span className="tabular-nums text-[var(--color-ink-muted)]">{p.count}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {hasVoice && (
            <div className={hasLinks ? 'mt-5 border-t border-[var(--color-border)] pt-4' : ''}>
              <h3 className="font-display text-base font-bold text-[var(--color-ink)]">
                {d.voiceTitle}
              </h3>
              <ul className="mt-3 divide-y divide-[var(--color-border)]">
                {extras.voiceDurationBySender.slice(0, 4).map((v) => (
                  <li key={v.sender} className="flex items-center justify-between py-2 text-sm">
                    <span className="font-semibold text-[var(--color-ink)]">{v.sender}</span>
                    <span className="tabular-nums text-xs text-[var(--color-ink-muted)]">
                      <strong className="text-[var(--color-ink)]">
                        {formatDurationShort(v.totalSeconds * 1000, locale)}
                      </strong>{' '}
                      · {d.voiceNotesCount(v.count)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {hasLore && (
        <div className="bento-card p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-bold tracking-tight text-[var(--color-ink)]">
              {d.groupLoreTitle}
            </h2>
            <span className="tabular-nums text-xs text-[var(--color-ink-muted)]">
              {[
                extras.groupLore.photoChanges > 0
                  ? d.photoChanges(extras.groupLore.photoChanges)
                  : '',
                extras.groupLore.pinEvents > 0 ? d.pinEvents(extras.groupLore.pinEvents) : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </div>
          {extras.groupLore.titleHistory.length > 0 && (
            <ul className="mt-4 divide-y divide-[var(--color-border)]">
              {extras.groupLore.titleHistory.slice(-6).map((evt, idx) => (
                <li
                  key={`${evt.timestampMs}-${idx}`}
                  className="flex items-baseline justify-between gap-3 py-2 text-sm"
                >
                  <span className="truncate font-medium text-[var(--color-ink)]">
                    &ldquo;{evt.title}&rdquo;
                  </span>
                  <span className="tabular-nums shrink-0 text-xs text-[var(--color-ink-muted)]">
                    {evt.actor} · {formatShortDate(evt.timestampMs, locale)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
