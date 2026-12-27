import type { ParseResult, RawUploadFile } from '../types/chat';
import { isDiscordJson, parseDiscordJson } from './discord';
import { parseGenericJson } from './genericJson';
import { isInstagramJson, parseInstagramExports } from './instagram';
import { isTelegramJson, parseTelegramJson } from './telegram';
import { looksLikeWhatsAppTxt, parseWhatsAppTxt } from './whatsapp';

function cleanBaseName(fileName: string): string {
  return fileName.replace(/\.(json|txt)$/i, '').replace(/[_-]+/g, ' ').trim() || 'Chat Export';
}

export function parseUploadedFiles(
  files: RawUploadFile[],
  selectedChatId?: string,
): ParseResult {
  if (files.length === 0) {
    throw new Error('Please choose at least one .json or .txt chat export file.');
  }

  const first = files[0];
  const fallbackName = cleanBaseName(first.name);

  if (files.length === 1 && (/\.txt$/i.test(first.name) || looksLikeWhatsAppTxt(first.content))) {
    if (looksLikeWhatsAppTxt(first.content)) {
      return parseWhatsAppTxt(first.content, fallbackName);
    }
    throw new Error(
      'This .txt file does not look like a WhatsApp export. Check the export guide below for supported formats.',
    );
  }

  const parsedJsonItems: unknown[] = [];
  for (const file of files) {
    try {
      const cleaned = file.content.replace(/^\uFEFF/, '');
      parsedJsonItems.push(JSON.parse(cleaned));
    } catch {
      throw new Error(
        `Could not parse "${file.name}" as valid JSON. Make sure you selected the raw exported file without editing it.`,
      );
    }
  }

  if (parsedJsonItems.every((item) => isInstagramJson(item))) {
    return parseInstagramExports(parsedJsonItems, fallbackName);
  }

  const primary = parsedJsonItems[0];

  if (isTelegramJson(primary)) {
    return parseTelegramJson(primary, fallbackName, selectedChatId);
  }

  if (isDiscordJson(primary)) {
    return parseDiscordJson(primary, fallbackName);
  }

  return parseGenericJson(primary, fallbackName);
}
