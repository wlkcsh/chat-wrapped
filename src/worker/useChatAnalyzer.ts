import { useEffect, useRef, useState } from 'react';
import type {
  AnalysisOptions,
  ChatCandidate,
  ChatReport,
  RawUploadFile,
  WordSearchResult,
} from '../types/chat';
import type { WorkerRequest, WorkerResponse } from './analysisWorker';

export type AnalyzerStatus = 'idle' | 'processing' | 'selecting-chat' | 'ready' | 'error';

const DEFAULT_OPTIONS: AnalysisOptions = {
  gapHours: 6,
  includeStopwords: false,
};

export function useChatAnalyzer() {
  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);
  const searchRequestIdRef = useRef(0);

  const [status, setStatus] = useState<AnalyzerStatus>('idle');
  const [report, setReport] = useState<ChatReport | null>(null);
  const [candidates, setCandidates] = useState<ChatCandidate[]>([]);
  const [searchResult, setSearchResult] = useState<WordSearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<AnalysisOptions>(DEFAULT_OPTIONS);

  useEffect(() => {
    const worker = new Worker(new URL('./analysisWorker.ts', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data;
      if (msg.type === 'search-result') {
        if (msg.requestId === searchRequestIdRef.current) {
          setSearchResult(msg.result);
        }
        return;
      }

      if (msg.requestId !== requestIdRef.current) return;

      if (msg.type === 'ready') {
        setReport(msg.report);
        setCandidates([]);
        setError(null);
        setStatus('ready');
      } else if (msg.type === 'select-chat') {
        setCandidates(msg.candidates);
        setError(null);
        setStatus('selecting-chat');
      } else if (msg.type === 'error') {
        setError(msg.message);
        setStatus('error');
      }
    };

    worker.onerror = () => {
      setError('The local analyzer worker encountered an unexpected error. Please reload and try again.');
      setStatus('error');
    };

    workerRef.current = worker;

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, []);

  const postToWorker = (request: WorkerRequest): void => {
    workerRef.current?.postMessage(request);
  };

  const ingestRawFiles = (rawFiles: RawUploadFile[]): void => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setStatus('processing');
    setError(null);
    postToWorker({
      type: 'parse-and-analyze',
      requestId,
      files: rawFiles,
      options,
    });
  };

  const ingestFileList = async (fileList: FileList | File[]): Promise<void> => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setStatus('processing');
    setError(null);

    try {
      const rawFiles = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          content: await file.text(),
        })),
      );
      postToWorker({
        type: 'parse-and-analyze',
        requestId,
        files: rawFiles,
        options,
      });
    } catch {
      setError('Could not read the selected file from your device.');
      setStatus('error');
    }
  };

  const selectCandidateChat = (chatId: string): void => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setStatus('processing');
    setError(null);
    postToWorker({
      type: 'select-chat',
      requestId,
      selectedChatId: chatId,
      options,
    });
  };

  const updateOptions = (partial: Partial<AnalysisOptions>): void => {
    const next: AnalysisOptions = { ...options, ...partial };
    setOptions(next);
    if (report) {
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;
      postToWorker({
        type: 'reanalyze',
        requestId,
        options: next,
      });
    }
  };

  const searchWord = (query: string): void => {
    const reqId = searchRequestIdRef.current + 1;
    searchRequestIdRef.current = reqId;
    if (!query.trim()) {
      setSearchResult(null);
      return;
    }
    postToWorker({
      type: 'search-word',
      requestId: reqId,
      query,
    });
  };

  const reset = (): void => {
    requestIdRef.current += 1;
    searchRequestIdRef.current += 1;
    setReport(null);
    setCandidates([]);
    setSearchResult(null);
    setError(null);
    setStatus('idle');
  };

  return {
    status,
    report,
    candidates,
    searchResult,
    error,
    options,
    ingestFileList,
    ingestRawFiles,
    selectCandidateChat,
    updateOptions,
    searchWord,
    reset,
  };
}
