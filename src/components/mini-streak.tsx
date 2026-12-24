import { dayVolume, isRestDay, weekdayLabel, type DayPlan } from "@/lib/plan-30";
import { useLanguage } from "@/lib/i18n/useLanguage";
import type { SessionResult } from "@/lib/session-store";
export function MiniStreak({
  plan,
  today,
  history,
}: {
  plan: DayPlan[];
  today: string;
  history: SessionResult[];
}) {
  const { lang, t, n } = useLanguage();
  const week = plan.filter((d) => d.date >= today).slice(0, 7);
  return (
    <div className="grid grid-cols-7 gap-2">
      {week.map((d) => {
        const done = history.some(
            (h) => h.date === d.date && h.training === d.training && h.completed,
          ),
          rest = isRestDay(d);
        return (
          <div className="text-center" key={d.date}>
            <span className="text-[10px] text-muted-foreground">{weekdayLabel(lang, d.date)}</span>
            <div
              title={`${d.date} · ${rest ? t("week.rest") : n(d.training === "dumbbells" ? "week.dumbbells" : "training.pushupCount", dayVolume(d))}`}
              className={`rhythm-dot ${done ? "rhythm-done" : rest ? "rhythm-rest" : ""} ${d.date === today ? "rhythm-today" : ""}`}
            >
              {done ? "✓" : rest ? "—" : t(`training.${d.training}Letter`)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
