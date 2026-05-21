/** Backend Time (HH:mm:ss) → HTML time input (HH:mm) */
export function formatTimeForInput(time: string): string {
  if (!time) return '';
  return time.length >= 5 ? time.substring(0, 5) : time;
}

/** HTML time input (HH:mm) → Backend java.sql.Time (HH:mm:ss) */
export function formatTimeForApi(time: string): string {
  if (!time) return '00:00:00';
  const trimmed = time.trim();
  if (/^\d{2}:\d{2}:\d{2}$/.test(trimmed)) {
    return trimmed;
  }
  if (/^\d{2}:\d{2}$/.test(trimmed)) {
    return `${trimmed}:00`;
  }
  return trimmed;
}

/** Form / API date → yyyy-MM-dd */
export function formatDateForApi(date: string): string {
  if (!date) return date;
  if (date.includes('T')) {
    return date.split('T')[0];
  }
  return date.substring(0, 10);
}

/** Backend date (timestamp veya yyyy-MM-dd) → HTML date input */
export function formatDateForInput(date: string): string {
  if (!date) return '';
  if (date.includes('T')) {
    return date.split('T')[0];
  }
  return date.substring(0, 10);
}
