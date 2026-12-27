import {
  finalizeChatReport,
  prepareChat,
  type PreparedChatData,
} from '../analytics/analyzeChat';
import { parseUploadedFiles } from '../parsers/detectAndParse';
import type {
  AnalysisOptions,
  ChatCandidate,
  ChatReport,
  RawUploadFile,
} from '../types/chat';

export type WorkerRequest =
  | {
      type: 'parse-and-analyze';
      requestId: number;
      files: RawUploadFile[];
      selectedChatId?: string;
      options: AnalysisOptions;
    }
  | {
      type: 'select-chat';
      requestId: number;
      selectedChatId: string;
      options: AnalysisOptions;
    }
  | {
      type: 'reanalyze';
      requestId: number;
      options: AnalysisOptions;
    };

export type WorkerResponse =
  | {
      type: 'ready';
      requestId: number;
      report: ChatReport;
    }
  | {
      type: 'select-chat';
      requestId: number;
      candidates: ChatCandidate[];
    }
  | {
      type: 'error';
      requestId: number;
      message: string;
    };

let cachedFiles: RawUploadFile[] | null = null;
let cachedPrepared: PreparedChatData | null = null;

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  try {
    if (req.type === 'parse-and-analyze') {
      cachedFiles = req.files;
      const result = parseUploadedFiles(req.files, req.selectedChatId);
      if (result.kind === 'select-chat') {
        const response: WorkerResponse = {
          type: 'select-chat',
          requestId: req.requestId,
          candidates: result.candidates,
        };
        self.postMessage(response);
        return;
      }
      cachedPrepared = prepareChat(result.chat);
      const report = finalizeChatReport(cachedPrepared, req.options);
      const response: WorkerResponse = {
        type: 'ready',
        requestId: req.requestId,
        report,
      };
      self.postMessage(response);
      return;
    }

    if (req.type === 'select-chat') {
      if (!cachedFiles) {
        throw new Error('No uploaded file is loaded. Please drop the export file again.');
      }
      const result = parseUploadedFiles(cachedFiles, req.selectedChatId);
      if (result.kind !== 'parsed') {
        throw new Error('Could not open the selected chat from this export.');
      }
      cachedPrepared = prepareChat(result.chat);
      const report = finalizeChatReport(cachedPrepared, req.options);
      const response: WorkerResponse = {
        type: 'ready',
        requestId: req.requestId,
        report,
      };
      self.postMessage(response);
      return;
    }

    if (req.type === 'reanalyze') {
      if (!cachedPrepared) return;
      const report = finalizeChatReport(cachedPrepared, req.options);
      const response: WorkerResponse = {
        type: 'ready',
        requestId: req.requestId,
        report,
      };
      self.postMessage(response);
    }
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Something went wrong while analyzing this file.';
    const response: WorkerResponse = {
      type: 'error',
      requestId: req.requestId,
      message,
    };
    self.postMessage(response);
  }
};
