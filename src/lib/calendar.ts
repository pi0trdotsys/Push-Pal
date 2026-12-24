import { dayVolume, estimateSeconds, exerciseFor, type DayPlan } from "./plan-30";
import { exerciseName } from "./exercises";
import { count, translate, type Language } from "./i18n/language";
export function calendarDescription(lang: Language, day: DayPlan): string {
  const lines = day.sets.map((n, i) => {
    const set = translate(lang, "training.set", { number: i + 1 });
    return `${set}: ${exerciseName(lang, exerciseFor(day, i))} — ${count(lang, "training.reps", n)}`;
  });
  return [
    translate(lang, "calendar.warmup"),
    ...lines,
    translate(lang, "calendar.breaks", { seconds: day.rest }),
    translate(lang, "calendar.duration", { minutes: Math.round(estimateSeconds(day) / 60) }),
    translate(lang, "calendar.advice"),
  ].join("\n");
}
export function calendarTitle(lang: Language, day: DayPlan): string {
  return day.training === "dumbbells"
    ? translate(lang, "calendar.eventDumbbells")
    : count(lang, "calendar.eventPushups", dayVolume(day));
}
export function eventTimes(day: DayPlan, time: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw Error("Invalid time");
  const start = new Date(`${day.date}T${time}:00`);
  if (!Number.isFinite(start.getTime())) throw Error("Invalid date");
  return { start: start.getTime(), end: start.getTime() + estimateSeconds(day) * 1000 };
}
function escape(value: string) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}
function fold(line: string) {
  let result = "",
    bytes = 0;
  const encoder = new TextEncoder();
  for (const char of line) {
    const length = encoder.encode(char).length;
    if (bytes + length > 75) {
      result += "\r\n ";
      bytes = 1;
    }
    result += char;
    bytes += length;
  }
  return result;
}
function localStamp(ms: number) {
  const d = new Date(ms);
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}00`;
}
export function buildCalendar(
  lang: Language,
  days: DayPlan[],
  time: string,
  reminder = false,
  now = new Date(),
): string {
  const stamp = now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//Push Pal//Training Calendar//${lang.toUpperCase()}`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escape(translate(lang, "calendar.name"))}`,
  ];
  for (const day of days.filter((d) => d.sets.length)) {
    const { start, end } = eventTimes(day, time);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${day.date}-${day.training}@push-pal.local`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${localStamp(start)}`,
      `DTEND:${localStamp(end)}`,
      `SUMMARY:${escape(calendarTitle(lang, day))}`,
      `DESCRIPTION:${escape(calendarDescription(lang, day))}`,
      "TRANSP:TRANSPARENT",
    );
    if (reminder)
      lines.push(
        "BEGIN:VALARM",
        "TRIGGER:-PT15M",
        "ACTION:DISPLAY",
        `DESCRIPTION:${escape(translate(lang, "calendar.alarm"))}`,
        "END:VALARM",
      );
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}
