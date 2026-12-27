import { useState } from 'react';
import type { ChatReport, WordSearchResult } from '../../types/chat';
import { AwardsGrid } from './AwardsGrid';
import { ComedySection } from './ComedySection';
import { LeaderboardTable } from './LeaderboardTable';
import { OverviewStrip } from './OverviewStrip';
import { RhythmSection } from './RhythmSection';
import { StartersSection } from './StartersSection';
import { VocabularySection } from './VocabularySection';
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

  const handleSelectWord = (word: string): void => {
    setSearchQuery(word);
    const el = document.getElementById('word-search');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
        onSelectWord={handleSelectWord}
      />
      <WordSearchSection
        vocabulary={report.vocabulary}
        searchResult={searchResult}
        query={searchQuery}
        onQueryChange={setSearchQuery}
        onSearch={onSearchWord}
      />
      <RhythmSection timing={report.timing} />
      <LeaderboardTable participants={report.participants} />
      <AwardsGrid report={report} />
    </main>
  );
}
