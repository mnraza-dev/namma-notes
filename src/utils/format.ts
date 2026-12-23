export function relativeTime(ts: number, now = Date.now()): string {
  const diffMs = Math.max(0, now - ts);
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return 'Just now';
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return formatDate(ts);
}

export function formatDate(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameYear = d.getFullYear() === now.getFullYear();
  const opts: Intl.DateTimeFormatOptions = sameYear
    ? { month: 'short', day: 'numeric' }
    : { month: 'short', day: 'numeric', year: 'numeric' };
  return d.toLocaleDateString(undefined, opts);
}

export function formatDateTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatSize(bytes: number): string {
  if (bytes <= 0) return '0 KB';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value.toFixed(value >= 100 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export function greetingForHour(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function stripNewlines(text: string): string {
  return text.replace(/\s*\n\s*/g, ' ');
}

export function excerptBlocks(blocks: { type: string; text: string }[]): string {
  const meaningful = blocks.filter(
    (b) => b.type !== 'divider' && b.type !== 'image' && b.text.trim().length > 0
  );
  const base = meaningful.slice(0, 2).map((b) => b.text.trim()).join(' ');
  return stripNewlines(base).slice(0, 140);
}

export function titleFromBlocks(blocks: { type: string; text: string }[], fallback = ''): string {
  const first = blocks.find((b) => b.type !== 'divider' && b.text.trim().length > 0);
  return first ? stripNewlines(first.text.trim()).slice(0, 80) : fallback;
}

export function normalizeTagName(name: string): string {
  let n = name.trim().toLowerCase().replace(/\s+/g, '-');
  n = n.replace(/^#/, '');
  n = n.replace(/[^a-z0-9-_#\u0900-\u097F\u0980-\u09FF\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0D80-\u0DFF\u0A00-\u0A7F\u0A80-\u0AFF\u0B00-\u0B7F.]/g, '');
  return n.slice(0, 24);
}