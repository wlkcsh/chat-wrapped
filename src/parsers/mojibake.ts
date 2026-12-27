const utf8FatalDecoder = new TextDecoder('utf-8', { fatal: true });

/**
 * Repairs Meta (Instagram / Facebook Messenger) exports where UTF-8 bytes
 * were accidentally encoded as Latin-1 code points (\u0080..\u00FF).
 * Valid Unicode strings (Cyrillic, Karakalpak, emojis) pass through untouched.
 */
export function fixMetaMojibake(input: string): string {
  if (!input) return input;

  let hasHighLatin1 = false;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code > 0xff) {
      return input;
    }
    if (code >= 0x80) {
      hasHighLatin1 = true;
    }
  }

  if (!hasHighLatin1) {
    return input;
  }

  const bytes = new Uint8Array(input.length);
  for (let i = 0; i < input.length; i += 1) {
    bytes[i] = input.charCodeAt(i);
  }

  try {
    return utf8FatalDecoder.decode(bytes);
  } catch {
    return input;
  }
}
