import { exerciseName } from "@/lib/exercises";
import { useLanguage } from "@/lib/i18n/useLanguage";

import { useAppState, regeneratePlan, regenerateDumbbells } from "@/lib/session-store";
import { analyze, analyzeDumbbells } from "@/lib/training-analysis";
export function AiPanel() {
  const { lang, t, n } = useLanguage();
  const app = useAppState(),
    data = analyze(app.history, app.today, app.volume),
    arms = analyzeDumbbells(app.history, app.today, app.dumbbellReps);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3">
        <div className="panel">
          <p className="eyebrow">{t("progress.week")}</p>
          <p className="text-4xl font-bold mt-3">
            {data.week.length}
            <span className="text-sm text-muted-foreground">
              {" "}
              {n("progress.sessions", data.week.length)}
            </span>
          </p>
        </div>
        <div className="panel">
          <p className="eyebrow">{t("progress.pushupTotal")}</p>
          <p className="text-4xl font-bold mt-3">{data.total}</p>
        </div>
      </div>
      <section className="panel space-y-4">
        <p className="eyebrow text-accent">{t("progress.nextStep")}</p>
        <p>{t(data.reason)}</p>
        {data.suggested !== null && (
          <button
            className="primary-button"
            onClick={() => regeneratePlan("base", data.suggested!)}
          >
            {t("progress.applyPushups", { count: data.suggested })}
          </button>
        )}
        <p className="text-xs text-muted-foreground">{t("progress.note")}</p>
      </section>
      <section className="panel space-y-4">
        <p className="eyebrow text-accent">{t("progress.dumbbellWeek")}</p>
        <p className="text-2xl font-bold">
          {arms.sessions} {n("progress.sessions", arms.sessions)} · {n("progress.reps", arms.total)}
        </p>
        <p className="text-sm">{t(arms.reason)}</p>
        {arms.suggested !== null && (
          <button className="primary-button" onClick={() => regenerateDumbbells(arms.suggested!)}>
            {t("progress.applyDumbbells", { count: arms.suggested })}
          </button>
        )}
      </section>
      <section>
        <h3 className="text-xl font-bold mb-4">{t("progress.history")}</h3>
        {!app.history.length ? (
          <p className="text-muted-foreground">{t("progress.historyEmpty")}</p>
        ) : (
          app.history.map((h) => (
            <article className="panel mb-3" key={h.id}>
              <div className="flex justify-between gap-3">
                <span>
                  {h.date} · {t(`training.${h.training}`)}
                </span>
                <strong>
                  {h.reps} / {h.target}
                </strong>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                {Math.floor(h.seconds / 60)} min ·{" "}
                {t(h.completed ? "progress.completed" : "progress.endedEarly")}
                {h.difficulty ? ` · ${t(`difficulty.${h.difficulty}`)}` : ""}
              </p>
              {h.sets.length > 0 && (
                <p className="text-sm mt-2">
                  {t("progress.sets", {
                    sets: h.sets
                      .map(
                        (s) =>
                          `${exerciseName(lang, s.exercise)}: ${s.reps}${s.weight !== null ? ` × ${s.weight} kg` : ""}`,
                      )
                      .join(" · "),
                  })}
                </p>
              )}
            </article>
          ))
        )}
      </section>
      <section>
        <h3 className="text-xl font-bold mb-4">{t("progress.activities")}</h3>
        {!app.activities.length ? (
          <p className="text-sm text-muted-foreground">{t("progress.activitiesEmpty")}</p>
        ) : (
          app.activities.map((a) => (
            <p key={a.id} className="panel mb-3 text-sm">
              {a.date} · {t(`activity.${a.kind}`)} · {a.minutes} min
            </p>
          ))
        )}
      </section>
    </div>
  );
}
