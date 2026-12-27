import type { ChatReport } from '../../types/chat';
import { AwardsGrid } from './AwardsGrid';
import { ComedySection } from './ComedySection';
import { LeaderboardTable } from './LeaderboardTable';
import { OverviewStrip } from './OverviewStrip';
import { RhythmSection } from './RhythmSection';
import { StartersSection } from './StartersSection';
import { VocabularySection } from './VocabularySection';

interface DashboardViewProps {
  report: ChatReport;
  onToggleStopwords: (value: boolean) => void;
}

export function DashboardView({ report, onToggleStopwords }: DashboardViewProps) {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <OverviewStrip report={report} />
      <StartersSection starters={report.starters} />
      <ComedySection comedy={report.comedy} laughter={report.laughter} />
      <VocabularySection
        vocabulary={report.vocabulary}
        includeStopwords={report.meta.includeStopwords}
        onToggleStopwords={onToggleStopwords}
        participants={report.meta.participants}
      />
      <RhythmSection timing={report.timing} />
      <LeaderboardTable participants={report.participants} />
      <AwardsGrid report={report} />
    </main>
  );
}
