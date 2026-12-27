export interface ParticipantColor {
  solid: string;
  tint: string;
}

const PALETTE: ParticipantColor[] = [
  { solid: '#3B6BF5', tint: 'rgba(59, 107, 245, 0.14)' },
  { solid: '#E85438', tint: 'rgba(232, 84, 56, 0.14)' },
  { solid: '#159A73', tint: 'rgba(21, 154, 115, 0.14)' },
  { solid: '#844FF7', tint: 'rgba(132, 79, 247, 0.14)' },
  { solid: '#D97706', tint: 'rgba(217, 119, 6, 0.14)' },
  { solid: '#0891B2', tint: 'rgba(8, 145, 178, 0.14)' },
  { solid: '#DB2777', tint: 'rgba(219, 39, 119, 0.14)' },
  { solid: '#64748B', tint: 'rgba(100, 116, 139, 0.14)' },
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
