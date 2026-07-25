export const norm = (s: string | undefined | null): string => (s ?? '').trim().replace(/\s+/g, ' ');
