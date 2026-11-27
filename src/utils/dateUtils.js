/**
 * Global Date Formatting Utilities (Standard: DD-MM-YYYY)
 * Machine-readable API/DB values remain YYYY-MM-DD or ISO-8601.
 */

export function formatDateDDMMYYYY(value, fallback = '—') {
  if (!value) return fallback;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return fallback;

    // Pure YYYY-MM-DD string: parse directly to avoid UTC-to-local day shift
    const pureDateMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (pureDateMatch) {
      return `${pureDateMatch[3]}-${pureDateMatch[2]}-${pureDateMatch[1]}`;
    }

    // Already DD-MM-YYYY
    if (/^\d{2}-\d{2}-\d{4}$/.test(trimmed)) {
      return trimmed;
    }
  }

  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return fallback;

  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export function formatDateTimeDDMMYYYY(value, fallback = '—') {
  if (!value) return fallback;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return fallback;

  const datePart = formatDateDDMMYYYY(d, fallback);
  const timePart = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${datePart}, ${timePart}`;
}

export function formatTimeOnly(value, fallback = '') {
  if (!value) return fallback;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return fallback;
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

