import { RotateCcw } from 'lucide-react';
import { formatDateRange, formatNumber } from '../analytics/format';
import { useI18n } from '../i18n/I18nContext';
import type { ChatMeta } from '../types/chat';
import { CustomSelect, type SelectOption } from './CustomSelect';

export type ReportMode = 'wrapped' | 'dashboard';

interface ReportHeaderProps {
  meta: ChatMeta;
  mode: ReportMode;
  onModeChange: (mode: ReportMode) => void;
  gapHours: number;
  onGapHoursChange: (hours: number) => void;
  onReset: () => void;
}

export function ReportHeader({
  meta,
  mode,
  onModeChange,
  gapHours,
  onGapHoursChange,
  onReset,
}: ReportHeaderProps) {
  const { locale, t } = useI18n();
  const dateRange = meta.firstTimestampMs
    ? formatDateRange(meta.firstTimestampMs, meta.lastTimestampMs, locale)
    : '';
  const gapOptions: SelectOption<number>[] = [2, 4, 6, 12, 24].map((h) => ({
    value: h,
    label: t.reportHeader.hourOption(h),
  }));

  return (
    <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-3.5 sm:px-8 sm:py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            {meta.chatName}
          </h1>
          <p className="mt-1 tabular-nums text-sm text-[var(--color-ink-muted)]">
            {t.reportHeader.metaLine(
              t.formats[meta.sourceFormat],
              formatNumber(meta.totalMessages, locale),
              meta.participants.length,
              dateRange,
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label={t.reportHeader.viewModeAria}
            className="inline-flex rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-subtle)] p-1"
          >
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'wrapped'}
              onClick={() => onModeChange('wrapped')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                mode === 'wrapped'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {t.reportHeader.wrappedStory}
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={mode === 'dashboard'}
              onClick={() => onModeChange('dashboard')}
              className={`cursor-pointer rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                mode === 'dashboard'
                  ? 'bg-[var(--color-surface)] text-[var(--color-ink)] shadow-sm'
                  : 'text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]'
              }`}
            >
              {t.reportHeader.deepDive}
            </button>
          </div>

          <div className="inline-flex items-center gap-2 text-sm text-[var(--color-ink-muted)]">
            <span className="hidden sm:inline">{t.reportHeader.silenceGap}</span>
            <CustomSelect
              value={gapHours}
              options={gapOptions}
              onChange={onGapHoursChange}
              ariaLabel={t.reportHeader.silenceGap}
            />
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-sm font-medium text-[var(--color-ink)] transition-colors duration-150 hover:bg-[var(--color-surface-subtle)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.reportHeader.newFile}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
