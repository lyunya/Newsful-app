const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const dayOnly = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const dayAndTime = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

// Some feeds give a date and no time, which arrives as midnight UTC.
export const isDateOnly = (published) =>
  /T00:00:00(\.000)?Z$/.test(published ?? "");

function parse(published) {
  if (!published) return null;
  const date = new Date(published);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function timeAgo(published) {
  const date = parse(published);
  if (!date) return null;
  if (isDateOnly(published)) return dayOnly.format(date);
  const minutes = Math.min(0, Math.round((date - Date.now()) / 60000));
  if (minutes > -60) return relativeTime.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relativeTime.format(hours, "hour");
  return relativeTime.format(Math.round(hours / 24), "day");
}

export function exactTime(published) {
  const date = parse(published);
  if (!date) return null;
  return (isDateOnly(published) ? dayOnly : dayAndTime).format(date);
}
