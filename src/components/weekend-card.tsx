import { useState } from "react";
import { logWeekendActivity, useAppState, type WeekendActivity } from "@/lib/session-store";
import { useLanguage } from "@/lib/i18n/useLanguage";
const ACTIVITIES: WeekendActivity["kind"][] = ["elliptical", "run", "hike", "bike"];
export function WeekendCard() {
  const { t } = useLanguage();
  const app = useAppState(),
    [kind, setKind] = useState<WeekendActivity["kind"]>("hike"),
    [minutes, setMinutes] = useState(30),
    [saved, setSaved] = useState(false);
  const day = new Date(`${app.today}T12:00:00`).getDay();
  if (day !== 0 && day !== 6) return null;
  return (
    <section className="panel space-y-4">
      <p className="eyebrow text-accent">{t("weekend.eyebrow")}</p>
      <h2 className="text-xl font-bold">{t("weekend.title")}</h2>
      <p className="text-sm text-muted-foreground">{t("weekend.text")}</p>
      <div className="grid grid-cols-2 gap-2">
        {ACTIVITIES.map((k) => (
          <button
            className={`secondary-button ${k === kind ? "selected" : ""}`}
            key={k}
            onClick={() => {
              setKind(k);
              setSaved(false);
            }}
          >
            {t(`activity.${k}`)}
          </button>
        ))}
      </div>
      <label className="flex gap-4 items-center text-sm">
        {t("weekend.minutes")}
        <input
          className="number-input w-24"
          type="number"
          min="1"
          max="720"
          value={minutes}
          onChange={(e) => {
            setMinutes(Number(e.target.value));
            setSaved(false);
          }}
        />
      </label>
      <button
        className="secondary-button w-full"
        disabled={saved || !Number.isInteger(minutes) || minutes < 1 || minutes > 720}
        onClick={() => {
          logWeekendActivity(kind, minutes);
          setSaved(true);
        }}
      >
        {t(saved ? "weekend.saved" : "weekend.save")}
      </button>
    </section>
  );
}
