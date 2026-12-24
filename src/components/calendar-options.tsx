import { useState } from "react";
import { Capacitor, registerPlugin } from "@capacitor/core";
import { useLanguage } from "@/lib/i18n/useLanguage";
import type { MessageKey } from "@/lib/i18n/messages";
import { useAppState, todayPlan } from "@/lib/session-store";
import { buildCalendar, calendarTitle, calendarDescription, eventTimes } from "@/lib/calendar";
const calendar = registerPlugin<{
  addCalendarEvent(o: {
    title: string;
    description: string;
    start: number;
    end: number;
    reminder: boolean;
  }): Promise<void>;
  shareCalendar(o: { content: string; name: string; title: string }): Promise<void>;
}>("TrainingWidget");
function download(content: string, name: string) {
  const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function CalendarOptions() {
  const { lang, t } = useLanguage();
  const app = useAppState(),
    day = todayPlan(app),
    [time, setTime] = useState("18:00"),
    [reminder, setReminder] = useState(false),
    [message, setMessage] = useState<MessageKey | null>(null),
    [busy, setBusy] = useState(false);
  const native = Capacitor.isNativePlatform();
  async function addToday() {
    setBusy(true);
    try {
      const times = eventTimes(day, time);
      if (native) {
        await calendar.addCalendarEvent({
          title: calendarTitle(lang, day),
          description: reminder
            ? `${calendarDescription(lang, day)}\n${t("calendar.setReminder")}`
            : calendarDescription(lang, day),
          ...times,
          reminder,
        });
        setMessage("calendar.opened");
      } else {
        download(buildCalendar(lang, [day], time, reminder), t("calendar.fileToday"));
        setMessage("calendar.downloaded");
      }
    } catch {
      setMessage("calendar.openFailed");
    } finally {
      setBusy(false);
    }
  }
  async function exportPlan() {
    setBusy(true);
    try {
      const content = buildCalendar(lang, app.plan, time, reminder);
      const name = t("calendar.filePlan");
      if (native) await calendar.shareCalendar({ content, name, title: t("calendar.share") });
      else download(content, name);
      setMessage("calendar.exported");
    } catch {
      setMessage("calendar.exportFailed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel space-y-4">
      <h2 className="text-xl font-semibold">{t("calendar.title")}</h2>
      <p className="text-sm text-muted-foreground">{t("calendar.text")}</p>
      <label className="flex justify-between items-center text-sm">
        {t("calendar.time")}
        <input
          className="number-input"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
      </label>
      <label className="flex items-center gap-3 text-sm">
        <input
          className="accent-[var(--accent)]"
          type="checkbox"
          checked={reminder}
          onChange={(e) => setReminder(e.target.checked)}
        />
        {t("calendar.reminder")}
      </label>
      <p className="text-xs text-muted-foreground">{t("calendar.note")}</p>
      <button
        disabled={busy || !time || !day.sets.length}
        className="primary-button"
        onClick={() => void addToday()}
      >
        {t("calendar.addToday")}
      </button>
      <button
        disabled={busy || !time}
        className="secondary-button w-full"
        onClick={() => void exportPlan()}
      >
        {t("calendar.export")}
      </button>
      {message && (
        <p className="text-sm" role="status">
          {t(message)}
        </p>
      )}
    </section>
  );
}
