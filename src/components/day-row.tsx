import { ExerciseGuide } from "./exercise-guide";
import { exerciseFor } from "@/lib/plan-30";
import { exerciseName } from "@/lib/exercises";
import { useLanguage } from "@/lib/i18n/useLanguage";
import { dayVolume, isRestDay, weekdayLabel, type DayPlan } from "@/lib/plan-30";
import { releaseDay, updateDay } from "@/lib/session-store";

/** Wiersz planu z rozwijanym edytorem serii. */
export function DayRow({
  plan,
  isToday,
  open,
  onToggle,
}: {
  plan: DayPlan;
  isToday: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const { lang, t, n } = useLanguage();
  const draft = plan.sets;
  const rest = isRestDay(plan);

  const commit = (sets: number[]) => {
    updateDay(plan.day, sets);
  };

  return (
    <li className="border-b border-border">
      <button onClick={onToggle} className="w-full flex items-baseline gap-4 py-3.5 text-left">
        <span className="font-mono text-[11px] text-muted-foreground w-8">
          D{String(plan.day).padStart(2, "0")}
        </span>
        <span className="text-[11px] tracking-widest uppercase whitespace-nowrap text-muted-foreground w-10">
          {weekdayLabel(lang, plan.date)} · {t(`training.${plan.training}Letter`)}
        </span>
        <span
          className={`flex-1 text-right tabular-nums ${
            rest ? "text-muted-foreground text-sm" : "text-lg font-bold"
          } ${isToday ? "text-accent" : ""}`}
        >
          {rest ? t("day.off") : dayVolume(plan)}
        </span>
        {plan.manual && (
          <span className="text-[9px] tracking-widest uppercase text-muted-foreground">
            {t("day.manual")}
          </span>
        )}
      </button>

      {open && (
        <div className="pb-5 space-y-4">
          <p className="text-sm text-muted-foreground">
            {t(plan.training === "dumbbells" ? "training.dumbbellsParts" : "training.pushups")} ·{" "}
            {t("day.rest", { seconds: plan.rest })}
          </p>
          {plan.sets.map((reps, i) => (
            <p key={i} className="text-xs text-muted-foreground">
              {t("training.set", { number: i + 1 })}: {exerciseName(lang, exerciseFor(plan, i))} ·{" "}
              {n("training.reps", reps)}
            </p>
          ))}
          {[...new Set(plan.sets.map((_, i) => exerciseFor(plan, i)))].map((id) => (
            <ExerciseGuide
              key={id}
              exercise={id}
              sets={plan.sets.filter((_, i) => exerciseFor(plan, i) === id).length}
              reps={plan.sets[plan.exercises.indexOf(id)] ?? plan.sets[0] ?? 10}
            />
          ))}
          <div className="flex flex-wrap gap-2">
            {draft.map((reps, i) => (
              <div key={i} className="flex items-center border border-border">
                <button
                  onClick={() => commit(draft.map((r, j) => (j === i ? Math.max(1, r - 1) : r)))}
                  className="px-3 py-2 text-muted-foreground"
                  aria-label={t("day.lessInSet", { number: i + 1 })}
                >
                  –
                </button>
                <span className="w-8 text-center tabular-nums text-sm">{reps}</span>
                <button
                  onClick={() => commit(draft.map((r, j) => (j === i ? Math.min(120, r + 1) : r)))}
                  className="px-3 py-2 text-muted-foreground"
                  aria-label={t("day.moreInSet", { number: i + 1 })}
                >
                  +
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-4 text-[11px] tracking-widest uppercase">
            <button
              disabled={draft.length >= 12}
              onClick={() => commit([...draft, draft.at(-1) ?? 10])}
              className="text-muted-foreground hover:text-foreground"
            >
              {t("day.addSet")}
            </button>
            {draft.length > 0 && (
              <button
                onClick={() => commit(draft.slice(0, -1))}
                className="text-muted-foreground hover:text-foreground"
              >
                {t("day.removeSet")}
              </button>
            )}
            <button
              onClick={() => commit([])}
              className="text-muted-foreground hover:text-foreground"
            >
              {t("day.makeOff")}
            </button>
            {plan.manual && (
              <button
                onClick={() => {
                  releaseDay(plan.day);
                  onToggle();
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                {t("day.release")}
              </button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
