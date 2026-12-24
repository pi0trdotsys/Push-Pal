import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Settings2, ArrowUpRight, Check, Play, RotateCcw } from "lucide-react";
import { useLanguage } from "@/lib/i18n/useLanguage";
import { WeekendCard } from "@/components/weekend-card";
import { MiniStreak } from "@/components/mini-streak";
import { dayVolume, estimateSeconds, isRestDay, weekdayLabel } from "@/lib/plan-30";
import {
  completeOnboarding,
  moveTrainingToToday,
  todayPlan,
  useAppState,
} from "@/lib/session-store";
export const Route = createFileRoute("/")({ component: TodayPage });
function TodayPage() {
  const { lang, t, n } = useLanguage();
  const app = useAppState(),
    day = todayPlan(app),
    rest = isRestDay(day),
    total = dayVolume(day),
    dumbbells = day.training === "dumbbells",
    done = app.history.some(
      (h) => h.date === app.today && h.training === day.training && h.completed,
    );
  const next = app.plan.find((d) => d.date > app.today && d.sets.length);
  const [capacity, setCapacity] = useState(10);
  if (!app.onboarded)
    return (
      <main className="page flex flex-col justify-center gap-8">
        <p className="eyebrow text-accent">{t("start.eyebrow")}</p>
        <h1 className="text-5xl font-extrabold leading-tight">
          {t("start.title1")}
          <br />
          {t("start.title2")}
        </h1>
        <p className="text-muted-foreground">{t("start.lead")}</p>
        <section className="panel space-y-5">
          <label className="block" htmlFor="capacity">
            {t("start.question")}
          </label>
          <input
            id="capacity"
            className="number-input"
            type="number"
            min="1"
            max="50"
            value={capacity}
            onChange={(e) => setCapacity(Number(e.target.value))}
          />
          <p className="text-sm text-muted-foreground">{t("start.hint")}</p>
        </section>
        <button
          className="primary-button"
          disabled={!Number.isInteger(capacity) || capacity < 1 || capacity > 50}
          onClick={() =>
            completeOnboarding(Math.max(5, Math.min(120, Math.round(capacity * 0.6) * 5)))
          }
        >
          {t("start.submit")} <ArrowUpRight size={20} />
        </button>
      </main>
    );
  return (
    <main className="page space-y-7">
      <header className="flex justify-between items-center">
        <div>
          <p className="eyebrow text-accent">{t("today.eyebrow")}</p>
          <p className="text-sm text-muted-foreground mt-2">
            {weekdayLabel(lang, app.today)} · {app.today}
          </p>
        </div>
        <Link to="/plan" aria-label={t("today.settings")} className="icon-button">
          <Settings2 size={20} />
        </Link>
      </header>
      <section className="hero-card">
        <p className="eyebrow">
          {t(
            done
              ? "today.eyebrowDone"
              : rest
                ? "today.eyebrowRest"
                : dumbbells
                  ? "today.eyebrowDumbbells"
                  : "today.eyebrowPushups",
          )}
        </p>
        <h1 className="hero-number">
          {done ? <Check size={100} /> : rest ? "OFF" : dumbbells ? "6" : total}
        </h1>
        <p className="text-xl font-semibold">
          {t(
            done
              ? "today.done"
              : rest
                ? "today.rest"
                : dumbbells
                  ? "today.dumbbellSets"
                  : "today.pushups",
          )}
        </p>
        <p className="text-sm text-muted-foreground mt-3">
          {!rest
            ? n("today.summary", day.sets.length, {
                minutes: Math.round(estimateSeconds(day) / 60),
              })
            : next
              ? t("today.next", { date: next.date })
              : t("today.nextUnknown")}
        </p>
        {!rest && (
          <div className="flex justify-center gap-2 mt-7 flex-wrap">
            {day.sets.map((n, i) => (
              <span className="set-pill" key={i}>
                {n}
              </span>
            ))}
          </div>
        )}
      </section>
      {app.active ? (
        <Link className="primary-button" to="/session">
          <RotateCcw size={20} /> {t("today.resume")}
        </Link>
      ) : !rest && !done ? (
        <Link className="primary-button" to="/session">
          <Play size={20} /> {t("today.start")}
        </Link>
      ) : null}
      <WeekendCard />
      <section className="panel space-y-4">
        <div className="flex justify-between">
          <p className="eyebrow">{t("today.rhythm")}</p>
          <span className="text-xs text-muted-foreground">{t("today.rhythmKinds")}</span>
        </div>
        <MiniStreak plan={app.plan} today={app.today} history={app.history} />
        <p className="text-sm text-muted-foreground">{t("today.rhythmText")}</p>
      </section>
      {!app.active && (
        <details className="text-sm text-muted-foreground">
          <summary className="cursor-pointer">{t("today.move")}</summary>
          <p className="my-3">{t("today.moveText")}</p>
          <button className="secondary-button" onClick={moveTrainingToToday}>
            {t("today.moveButton")}
          </button>
        </details>
      )}
    </main>
  );
}
