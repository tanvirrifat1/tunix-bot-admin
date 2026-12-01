// All admin times are shown in Bangladesh Standard Time (Asia/Dhaka, GMT+6),
// regardless of the viewer's browser/OS time zone.
export const BD_TIME_ZONE = 'Asia/Dhaka';
export const BD_TIME_ZONE_LABEL = 'GMT+6';

/** Date + time in Bangladesh time, e.g. "12/1/2026, 3:45:10 PM". */
export function formatBDDateTime(value: string | number | Date): string {
  return new Date(value).toLocaleString(undefined, { timeZone: BD_TIME_ZONE });
}

/** Date only in Bangladesh time. */
export function formatBDDate(value: string | number | Date): string {
  return new Date(value).toLocaleDateString(undefined, { timeZone: BD_TIME_ZONE });
}

/** Hour:minute in Bangladesh time, e.g. "03:45 PM". */
export function formatBDTime(value: string | number | Date): string {
  return new Date(value).toLocaleTimeString([], {
    timeZone: BD_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Turns a 24h slot label that is already in Bangladesh time ("00:00", "16:00", "23:59")
 * into 12h format ("12:00 AM", "4:00 PM", "11:59 PM"). Other labels ("Mon", "Jan") pass through.
 */
export function formatBDSlotLabel(label: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(label);
  if (!match) return label;
  const hours = Number(match[1]);
  const period = hours < 12 ? 'AM' : 'PM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${match[2]} ${period}`;
}
