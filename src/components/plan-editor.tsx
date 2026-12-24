import { type PlanVariant } from "@/lib/plan-30";
import { useLanguage } from "@/lib/i18n/useLanguage";
export function PlanEditor({
  volume,
  onChange,
}: {
  variant: PlanVariant;
  volume: number;
  onChange: (variant: PlanVariant, volume: number) => void;
}) {
  const { t, n } = useLanguage();
  return (
    <div className="panel space-y-5">
      <p className="eyebrow text-accent">{t("plan.rhythm")}</p>
      <p className="text-sm text-muted-foreground">{t("plan.rhythmText")}</p>
      <label className="block">
        {t("plan.pushupGoal")}{" "}
        <strong className="float-right">{n("training.pushupCount", volume)}</strong>
        <input
          className="w-full mt-5 accent-[var(--accent)]"
          type="range"
          min="5"
          max="120"
          step="1"
          value={volume}
          onChange={(e) => onChange("base", Number(e.target.value))}
        />
      </label>
    </div>
  );
}
