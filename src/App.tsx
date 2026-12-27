import { useEffect, useState } from 'react';
import { ChatPickerModal } from './components/ChatPickerModal';
import { DashboardView } from './components/dashboard/DashboardView';
import { Header } from './components/Header';
import { PrivacyModal } from './components/PrivacyModal';
import { ReportHeader, type ReportMode } from './components/ReportHeader';
import { UploadStage } from './components/UploadStage';
import { WrappedDeck } from './components/wrapped/WrappedDeck';
import { createDemoExportFile } from './data/demoChat';
import { useI18n } from './i18n/I18nContext';
import { useChatAnalyzer } from './worker/useChatAnalyzer';

export function App() {
  const { t } = useI18n();
  const analyzer = useChatAnalyzer();
  const [mode, setMode] = useState<ReportMode>('wrapped');
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const handleLoadDemo = (): void => {
    setMode('wrapped');
    analyzer.ingestRawFiles([createDemoExportFile()]);
  };

  const handleFilesSelected = (files: FileList | File[]): void => {
    setMode('wrapped');
    void analyzer.ingestFileList(files);
  };

  const handleReset = (): void => {
    setMode('wrapped');
    analyzer.reset();
  };

  const isReportVisible = analyzer.status === 'ready' && analyzer.report !== null;

  useEffect(() => {
    if (isReportVisible) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [isReportVisible]);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <Header
        onOpenPrivacy={() => setPrivacyOpen(true)}
        showGuideLink={!isReportVisible}
      />

      {!isReportVisible ? (
        <UploadStage
          isProcessing={analyzer.status === 'processing'}
          error={analyzer.error}
          onFilesSelected={handleFilesSelected}
          onLoadDemo={handleLoadDemo}
        />
      ) : (
        <div className="flex-1">
          <ReportHeader
            meta={analyzer.report!.meta}
            mode={mode}
            onModeChange={setMode}
            gapHours={analyzer.options.gapHours}
            onGapHoursChange={(hours) => analyzer.updateOptions({ gapHours: hours })}
            onReset={handleReset}
          />
          {mode === 'wrapped' ? (
            <WrappedDeck
              report={analyzer.report!}
              onOpenDashboard={() => setMode('dashboard')}
            />
          ) : (
            <DashboardView
              report={analyzer.report!}
              searchResult={analyzer.searchResult}
              onSearchWord={analyzer.searchWord}
              onToggleStopwords={(value) =>
                analyzer.updateOptions({ includeStopwords: value })
              }
            />
          )}
        </div>
      )}

      <footer className="mt-auto border-t border-[var(--color-border)] bg-[var(--color-canvas)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-sm text-[var(--color-ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>{t.footer.privacyNote}</p>
          <p>{t.footer.languagesNote}</p>
        </div>
      </footer>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} />

      <ChatPickerModal
        open={analyzer.status === 'selecting-chat'}
        candidates={analyzer.candidates}
        onSelect={analyzer.selectCandidateChat}
        onCancel={analyzer.reset}
      />
    </div>
  );
}
