import type { StorySlide } from '../components/wrapped/buildStorySlides';
import { en } from '../i18n/en';
import { ru } from '../i18n/ru';
import type { Locale } from '../i18n/types';

const CANVAS_W = 1080;
const CANVAS_H = 1350;
const PAD_X = 88;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export async function renderStoryCardPng(
  slide: StorySlide,
  fileSlug: string,
  locale: Locale = 'en',
): Promise<void> {
  const credit = (locale === 'ru' ? ru : en).pngFooter;
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Solid chromatic poster background
  ctx.fillStyle = slide.bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle decorative top arc for poster depth
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.arc(CANVAS_W - 120, 120, 340, 0, Math.PI * 2);
  ctx.fill();

  const innerW = CANVAS_W - PAD_X * 2;

  // Top title
  ctx.fillStyle = slide.muted;
  ctx.font = '600 30px Inter, system-ui, sans-serif';
  ctx.fillText(slide.title, PAD_X, 118);

  // Headline
  ctx.fillStyle = slide.fg;
  ctx.font = '800 76px Rubik, Inter, system-ui, sans-serif';
  const headlineLines = wrapText(ctx, slide.headline, innerW, 2);
  let y = 212;
  for (const line of headlineLines) {
    ctx.fillText(line, PAD_X, y);
    y += 86;
  }

  // Subtitle
  ctx.fillStyle = slide.muted;
  ctx.font = '500 30px Inter, system-ui, sans-serif';
  const subLines = wrapText(ctx, slide.subtitle, innerW, 2);
  y += 10;
  for (const line of subLines) {
    ctx.fillText(line, PAD_X, y);
    y += 40;
  }

  // Divider
  y += 28;
  ctx.fillStyle = slide.barTrack;
  ctx.fillRect(PAD_X, y, innerW, 2);
  y += 84;

  // Big display figure
  ctx.fillStyle = slide.fg;
  ctx.font = '800 132px Rubik, Inter, system-ui, sans-serif';
  ctx.fillText(slide.bigValue, PAD_X, y);
  y += 50;

  ctx.fillStyle = slide.muted;
  ctx.font = '500 30px Inter, system-ui, sans-serif';
  ctx.fillText(slide.bigLabel, PAD_X, y);
  y += 72;

  // Ranked rows
  for (const row of slide.rows.slice(0, 5)) {
    ctx.fillStyle = slide.fg;
    ctx.font = '600 28px Inter, system-ui, sans-serif';
    ctx.fillText(row.label, PAD_X, y);

    ctx.textAlign = 'right';
    ctx.font = '700 28px Rubik, Inter, system-ui, sans-serif';
    ctx.fillText(row.value, CANVAS_W - PAD_X, y);
    ctx.textAlign = 'left';

    y += 18;
    drawRoundedRect(ctx, PAD_X, y, innerW, 18, 9);
    ctx.fillStyle = slide.barTrack;
    ctx.fill();

    const fillW = Math.max(18, (innerW * Math.max(0, Math.min(100, row.pct))) / 100);
    drawRoundedRect(ctx, PAD_X, y, fillW, 18, 9);
    ctx.fillStyle = slide.barFill;
    ctx.fill();

    y += 62;
  }

  // Footer
  ctx.fillStyle = slide.muted;
  ctx.font = '500 24px Inter, system-ui, sans-serif';
  ctx.fillText(slide.footnote, PAD_X, CANVAS_H - 96);

  ctx.fillStyle = slide.fg;
  ctx.font = '700 24px Rubik, Inter, system-ui, sans-serif';
  ctx.fillText('ChatWrapped', PAD_X, CANVAS_H - 52);

  ctx.textAlign = 'right';
  ctx.fillStyle = slide.muted;
  ctx.font = '500 24px Inter, system-ui, sans-serif';
  ctx.fillText(credit, CANVAS_W - PAD_X, CANVAS_H - 52);
  ctx.textAlign = 'left';

  const filename = `${fileSlug}-${slide.id}.png`;

  await new Promise<void>((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) {
        resolve();
        return;
      }

      const isTouchDevice =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches;

      if (
        isTouchDevice &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function'
      ) {
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], title: slide.title });
            resolve();
            return;
          } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
              resolve();
              return;
            }
          }
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, 'image/png');
  });
}
