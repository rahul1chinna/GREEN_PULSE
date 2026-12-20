/**
 * Defensive input validation mirroring firebase-blueprint.json constraints.
 */
export const FIELD_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  periodPattern: /^\d{4}-\d{2}$/,
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  emailPattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
  nameMax: 100,
  emailMax: 160,
  locationMax: 120,
  organizationMax: 120,
  notesMax: 500,
  growthNotesMax: 600,
  speciesMax: 100,
  treeLocationMax: 160,
  goalNameMax: 140,
  activityMax: 140,
  sourceMax: 160,
  unitMax: 32,
  photoUrlMax: 600,
};

export function clampStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function clampNum(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 3 && trimmed.length <= FIELD_LIMITS.emailMax && FIELD_LIMITS.emailPattern.test(trimmed);
}

export function isValidHttpsUrl(url: string): boolean {
  if (!url.trim()) return true;
  return url.trim().length <= FIELD_LIMITS.photoUrlMax && /^https:\/\/[^\s]+$/.test(url.trim());
}

export function generateSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}
