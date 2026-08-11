/**
 * Timezone Engine for Family App
 * Handles local timezone detection, formatting, relative time calculation,
 * and zero-error parsing when user local timezones or system clocks shift.
 */

export interface TimezoneInfo {
  timeZone: string;
  offsetString: string;
  displayName: string;
  isDST: boolean;
}

/**
 * Gets the current system local timezone details safely.
 */
export function getLocalTimezoneInfo(): TimezoneInfo {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const now = new Date();
    
    // Format offset
    const offsetMinutes = -now.getTimezoneOffset();
    const hours = Math.floor(Math.abs(offsetMinutes) / 60);
    const mins = Math.abs(offsetMinutes) % 60;
    const sign = offsetMinutes >= 0 ? '+' : '-';
    const offsetString = `GMT${sign}${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

    // Abbreviated short name (e.g. EST, PST, IST, CDT)
    const shortFormatter = new Intl.DateTimeFormat('en-US', { timeZoneName: 'short', timeZone: tz });
    const parts = shortFormatter.formatToParts(now);
    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value || offsetString;

    return {
      timeZone: tz,
      offsetString,
      displayName: `${tz.replace(/_/g, ' ')} (${tzPart})`,
      isDST: isDaylightSavings(now)
    };
  } catch (err) {
    console.warn('Fallback to default timezone calculation:', err);
    return {
      timeZone: 'UTC',
      offsetString: 'GMT+00:00',
      displayName: 'UTC (GMT)',
      isDST: false
    };
  }
}

function isDaylightSavings(date: Date): boolean {
  const jan = new Date(date.getFullYear(), 0, 1).getTimezoneOffset();
  const jul = new Date(date.getFullYear(), 6, 1).getTimezoneOffset();
  return Math.min(jan, jul) !== date.getTimezoneOffset();
}

/**
 * Formats a Date object or ISO timestamp into a clean local time string (12-hour AM/PM)
 * Guaranteed zero-crash / zero-NaN fallback.
 */
export function formatLocalTime(
  dateInput?: Date | string | number | null,
  includeSeconds: boolean = false
): string {
  if (!dateInput) {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }

  try {
    let dateObj: Date;
    if (dateInput instanceof Date) {
      dateObj = dateInput;
    } else if (typeof dateInput === 'number') {
      dateObj = new Date(dateInput);
    } else {
      // String input: e.g. "04:30 PM", "2026-08-10T16:30:00", or "2026-08-10"
      if (/^\d{1,2}:\d{2}\s?(AM|PM)$/i.test(dateInput.trim())) {
        return dateInput.trim(); // Already formatted 12-hr time string
      }
      dateObj = new Date(dateInput);
    }

    if (isNaN(dateObj.getTime())) {
      return String(dateInput); // Fallback to raw string if unparseable
    }

    return dateObj.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: includeSeconds ? '2-digit' : undefined,
      hour12: true
    });
  } catch (e) {
    return String(dateInput || '');
  }
}

/**
 * Formats a date into local readable date e.g. "Mon, Aug 11, 2026"
 */
export function formatLocalDate(dateInput?: Date | string | null): string {
  if (!dateInput) return 'Today';
  try {
    const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
    if (isNaN(d.getTime())) return String(dateInput);

    return d.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return String(dateInput);
  }
}

/**
 * Calculates relative time (e.g. "2 mins ago", "Just now", "in 15 mins") safely
 */
export function formatRelativeTime(dateInput: Date | string | number): string {
  try {
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return 'recently';

    const now = new Date();
    const diffSecs = Math.floor((now.getTime() - d.getTime()) / 1000);

    if (diffSecs < 10 && diffSecs >= -10) return 'Just now';
    if (diffSecs > 0) {
      if (diffSecs < 60) return `${diffSecs}s ago`;
      if (diffSecs < 3600) return `${Math.floor(diffSecs / 60)}m ago`;
      if (diffSecs < 86400) return `${Math.floor(diffSecs / 3600)}h ago`;
      return `${Math.floor(diffSecs / 86400)}d ago`;
    } else {
      const absSecs = Math.abs(diffSecs);
      if (absSecs < 60) return `in ${absSecs}s`;
      if (absSecs < 3600) return `in ${Math.floor(absSecs / 60)}m`;
      return `in ${Math.floor(absSecs / 3600)}h`;
    }
  } catch {
    return 'recently';
  }
}
