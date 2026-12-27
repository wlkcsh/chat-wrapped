export interface ParticipantColor {
  solid: string;
  tint: string;
}

const PALETTE: ParticipantColor[] = [
  { solid: '#204CE5', tint: 'rgba(32, 76, 229, 0.10)' },
  { solid: '#D94226', tint: 'rgba(217, 66, 38, 0.10)' },
  { solid: '#0F6E52', tint: 'rgba(15, 110, 82, 0.10)' },
  { solid: '#6D28D9', tint: 'rgba(109, 40, 217, 0.10)' },
  { solid: '#B45309', tint: 'rgba(180, 83, 9, 0.10)' },
  { solid: '#0E7490', tint: 'rgba(14, 116, 144, 0.10)' },
  { solid: '#BE185D', tint: 'rgba(190, 24, 93, 0.10)' },
  { solid: '#374151', tint: 'rgba(55, 65, 81, 0.10)' },
];

export const FALLBACK_COLOR: ParticipantColor = PALETTE[0];

export function buildParticipantColorMap(
  participants: string[],
): Map<string, ParticipantColor> {
  const map = new Map<string, ParticipantColor>();
  participants.forEach((name, idx) => {
    map.set(name, PALETTE[idx % PALETTE.length]);
  });
  return map;
}

export function getInitials(name: string): string {
  const cleaned = name.replace(/[^\p{L}\p{N}\s]+/gu, ' ').trim();
  if (!cleaned) return '?';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

interface PersonAvatarProps {
  name: string;
  color: ParticipantColor;
  size?: 'sm' | 'md';
}

export function PersonAvatar({ name, color, size = 'sm' }: PersonAvatarProps) {
  const sizeClass = size === 'md' ? 'h-9 w-9 text-xs' : 'h-7 w-7 text-[11px]';
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-lg font-display font-bold tracking-tight ${sizeClass}`}
      style={{ backgroundColor: color.tint, color: color.solid }}
    >
      {getInitials(name)}
    </span>
  );
}
