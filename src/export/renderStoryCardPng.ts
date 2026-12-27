import type { StorySlide } from '../components/wrapped/buildStorySlides';
import { getDictionary } from '../i18n/dictionaries';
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
  const credit = getDictionary(locale).pngFooter;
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

  // Duo head-to-head OR ranked rows
  if (slide.duo) {
    const duo = slide.duo;
    const clampedLeft = Math.max(0, Math.min(100, duo.leftPct));

    if (duo.left.shareLabel || duo.right.shareLabel) {
      ctx.fillStyle = slide.fg;
      ctx.font = '700 26px Rubik, Inter, system-ui, sans-serif';
      ctx.fillText(duo.left.shareLabel ?? '', PAD_X, y);

      ctx.textAlign = 'right';
      ctx.fillStyle = slide.muted;
      ctx.fillText(duo.right.shareLabel ?? '', CANVAS_W - PAD_X, y);
      ctx.textAlign = 'left';
      y += 20;
    }

    const barH = 22;
    const barGap = 8;
    const leftW =
      clampedLeft >= 100
        ? innerW
        : clampedLeft <= 0
          ? 0
          : Math.max(24, Math.min(innerW - 24 - barGap, ((innerW - barGap) * clampedLeft) / 100));
    if (leftW > 0) {
      drawRoundedRect(ctx, PAD_X, y, leftW, barH, 11);
      ctx.fillStyle = slide.barFill;
      ctx.fill();
    }
    const rightX = leftW > 0 ? PAD_X + leftW + barGap : PAD_X;
    const rightW = CANVAS_W - PAD_X - rightX;
    if (rightW >= 20) {
      drawRoundedRect(ctx, rightX, y, rightW, barH, 11);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();
    }
    y += barH + 34;

    const cardGap = 24;
    const cardW = (innerW - cardGap) / 2;
    const cardH = 188;
    const sides = [duo.left, duo.right];
    sides.forEach((side, idx) => {
      const cx = PAD_X + idx * (cardW + cardGap);
      drawRoundedRect(ctx, cx, y, cardW, cardH, 24);
      ctx.fillStyle = side.isLeader ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)';
      ctx.fill();

      ctx.fillStyle = side.isLeader ? slide.fg : slide.muted;
      ctx.font = '600 26px Inter, system-ui, sans-serif';
      ctx.fillText(side.name.slice(0, 18), cx + 28, y + 52);

      ctx.fillStyle = slide.fg;
      ctx.font = '800 52px Rubik, Inter, system-ui, sans-serif';
      ctx.fillText(side.value, cx + 28, y + 118);

      if (side.sublabel) {
        ctx.fillStyle = slide.muted;
        ctx.font = '500 22px Inter, system-ui, sans-serif';
        ctx.fillText(side.sublabel.slice(0, 26), cx + 28, y + 158);
      }
    });
    y += cardH + 26;

    if (duo.highlights && duo.highlights.length > 0) {
      const hlH = 104;
      duo.highlights.slice(0, 2).forEach((item, idx) => {
        const hx = PAD_X + idx * (cardW + cardGap);
        drawRoundedRect(ctx, hx, y, cardW, hlH, 18);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fill();

        ctx.fillStyle = slide.muted;
        ctx.font = '500 20px Inter, system-ui, sans-serif';
        ctx.fillText(item.label.slice(0, 28), hx + 24, y + 38);

        ctx.fillStyle = slide.fg;
        ctx.font = '700 28px Rubik, Inter, system-ui, sans-serif';
        ctx.fillText(item.value.slice(0, 22), hx + 24, y + 78);
      });
      y += hlH + 24;
    } else if (slide.quote) {
      const qLines = wrapText(ctx, `“${slide.quote.text}”`, innerW - 56, 2);
      const qH = 78 + qLines.length * 36;
      drawRoundedRect(ctx, PAD_X, y, innerW, qH, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fill();

      ctx.fillStyle = slide.fg;
      ctx.font = '500 26px Inter, system-ui, sans-serif';
      qLines.forEach((line, i) => {
        ctx.fillText(line, PAD_X + 28, y + 46 + i * 36);
      });

      ctx.fillStyle = slide.muted;
      ctx.font = '500 22px Inter, system-ui, sans-serif';
      ctx.fillText(`${slide.quote.author} · ${slide.quote.note}`, PAD_X + 28, y + qH - 26);
    }
  } else {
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
