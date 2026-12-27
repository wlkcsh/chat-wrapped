import { MessageSquare, X } from 'lucide-react';
import { formatNumber } from '../analytics/format';
import { useI18n } from '../i18n/I18nContext';
import type { ChatCandidate } from '../types/chat';

interface ChatPickerModalProps {
  open: boolean;
  candidates: ChatCandidate[];
  onSelect: (chatId: string) => void;
  onCancel: () => void;
}

export function ChatPickerModal({
  open,
  candidates,
  onSelect,
  onCancel,
}: ChatPickerModalProps) {
  const { locale, t } = useI18n();
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-picker-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
    >
      <div className="modal-materialize flex max-h-[82vh] w-full max-w-lg flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="chat-picker-title"
              className="font-display text-2xl font-bold tracking-tight text-[var(--color-ink)]"
            >
              {t.chatPicker.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
              {t.chatPicker.subtitle(candidates.length)}
            </p>
          </div>
          <button
            type="button"
            aria-label={t.chatPicker.cancelAria}
            onClick={onCancel}
            className="cursor-pointer rounded-md p-1.5 text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-subtle)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ul className="mt-5 divide-y divide-[var(--color-border)] overflow-y-auto border-t border-[var(--color-border)]">
          {candidates.map((chat) => (
            <li key={chat.id}>
              <button
                type="button"
                onClick={() => onSelect(chat.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-2 py-3.5 text-left transition-colors duration-150 hover:bg-[var(--color-surface-subtle)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <MessageSquare className="h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                  <span className="truncate text-sm font-semibold text-[var(--color-ink)]">
                    {chat.name}
                  </span>
                </div>
                <span className="tabular-nums shrink-0 text-sm text-[var(--color-ink-muted)]">
                  {formatNumber(chat.messageCount, locale)} {t.chatPicker.msgsShort}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
