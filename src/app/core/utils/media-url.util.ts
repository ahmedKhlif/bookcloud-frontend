import { environment } from '../../../environments/environment';

/** Returns a usable media URL from an absolute or API-relative path. */
export function mediaUrl(path: string | null | undefined): string | null {
  const raw = String(path ?? '').trim();
  if (!raw) {
    return null;
  }
  if (
    raw.startsWith('http://') ||
    raw.startsWith('https://') ||
    raw.startsWith('data:')
  ) {
    return raw;
  }
  if (raw.startsWith('/')) {
    return `${environment.apiBaseUrl}${raw}`;
  }
  return raw;
}
