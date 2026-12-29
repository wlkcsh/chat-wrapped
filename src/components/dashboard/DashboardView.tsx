import { useMemo, useState } from 'react';
import type { ChatReport, WordSearchResult } from '../../types/chat';
import { AwardsGrid } from './AwardsGrid';
import { ComedySection } from './ComedySection';
import { DashboardFilterBar } from './DashboardFilterBar';
import { ExtrasBentoSection } from './ExtrasBentoSection';
import { LeaderboardTable } from './LeaderboardTable';
import { OverviewStrip } from './OverviewStrip';
import { buildParticipantColorMap } from './participantPalette';
import { RhythmSection } from './RhythmSection';
import { StartersSection } from './StartersSection';
import { PhrasesAndSignatures, VocabularySection } from './VocabularySection';
import { WordSearchSection } from './WordSearchSection';

interface DashboardViewProps {
  report: ChatReport;
  searchResult: WordSearchResult | null;
  onSearchWord: (query: string) => void;
  onToggleStopwords: (value: boolean) => void;
}

export function DashboardView({
  report,
  searchResult,
  onSearchWord,
  onToggleStopwords,
}: DashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [spotlightSender, setSpotlightSender] = useState<string | null>(null);

  const colorMap = useMemo(
    () => buildParticipantColorMap(report.participants.map((p) => p.sender)),
    [report.participants],
  );

  const handleSelectWord = (word: string): void => {
    setSearchQuery(word);
    const el = document.getElementById('word-search');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-8 sm:py-8">
      <DashboardFilterBar
        participants={report.participants.map((p) => p.sender)}
        colorMap={colorMap}
        spotlightSender={spotlightSender}
        onSpotlightChange={setSpotlightSender}
      />

      <OverviewStrip
        report={report}
        colorMap={colorMap}
        spotlightSender={spotlightSender}
        onSpotlightChange={setSpotlightSender}
      />

      <StartersSection
        starters={report.starters}
        comedy={report.comedy}
        laughter={report.laughter}
        colorMap={colorMap}
        spotlightSender={spotlightSender}
      />

      <ComedySection
        comedy={report.comedy}
        colorMap={colorMap}
        spotlightSender={spotlightSender}
      />

      <ExtrasBentoSection
        extras={report.extras}
        starters={report.starters}
        colorMap={colorMap}
        spotlightSender={spotlightSender}
      />

      <section id="dash-words" className="grid scroll-mt-20 gap-4 lg:grid-cols-12">
        <VocabularySection
          vocabulary={report.vocabulary}
          includeStopwords={report.meta.includeStopwords}
          onToggleStopwords={onToggleStopwords}
          onSelectWord={handleSelectWord}
        />
        <WordSearchSection
          vocabulary={report.vocabulary}
          searchResult={searchResult}
          query={searchQuery}
          onQueryChange={setSearchQuery}
          onSearch={onSearchWord}
          colorMap={colorMap}
          spotlightSender={spotlightSender}
        />
      </section>

      <PhrasesAndSignatures
        vocabulary={report.vocabulary}
        participants={report.meta.participants}
        colorMap={colorMap}
        spotlightSender={spotlightSender}
        onSelectWord={handleSelectWord}
      />

      <RhythmSection timing={report.timing} />

      <LeaderboardTable
        participants={report.participants}
        colorMap={colorMap}
        spotlightSender={spotlightSender}
      />

      <AwardsGrid
        report={report}
        colorMap={colorMap}
        spotlightSender={spotlightSender}
      />
    </main>
  );
}
