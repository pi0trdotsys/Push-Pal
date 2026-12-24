import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppUpdateCard } from "@/components/app-update";
import { StudioBadge } from "@/components/studio-badge";
import { LanguageSwitch } from "@/components/language-switch";
import { useLanguage } from "@/lib/i18n/useLanguage";
import type { MessageKey } from "@/lib/i18n/messages";
import { DayRow } from "@/components/day-row";
import { PlanEditor } from "@/components/plan-editor";
import { CalendarOptions } from "@/components/calendar-options";
import { useRepSensor, type SensorKind } from "@/hooks/use-rep-sensor";
import { useNativeRepSensorSource } from "@/lib/native-sensor";
import { saveBackupFile } from "@/lib/backup-file";
import {
  regeneratePlan,
  setSensorKind,
  setThreshold,
  useAppState,
  exportBackup,
  restoreBackup,
  regenerateDumbbells,
} from "@/lib/session-store";
export const Route = createFileRoute("/plan")({ component: PlanPage });
function PlanPage() {
  const { lang, t } = useLanguage();
  const app = useAppState(),
    [openDay, setOpenDay] = useState<number | null>(null),
    [message, setMessage] = useState<MessageKey | null>(null),
    [importRaw, setImportRaw] = useState<string | null>(null);
  const source = useNativeRepSensorSource(app.sensorKind),
    test = useRepSensor({ kind: app.sensorKind, threshold: app.threshold, source });
  async function saveBackup() {
    setMessage(null);
    try {
      const result = await saveBackupFile(`push-pal-${app.today}.json`, exportBackup());
      if (result === "saved") setMessage("data.saved");
    } catch {
      setMessage("data.saveFailed");
    }
  }
  return (
    <main className="page space-y-8">
      <header>
        <p className="eyebrow text-accent">{t("plan.eyebrow")}</p>
        <h1 className="text-3xl font-bold mt-3">{t("plan.title")}</h1>
      </header>
      <PlanEditor variant={app.variant} volume={app.volume} onChange={regeneratePlan} />
      <CalendarOptions />
      <section className="panel space-y-4">
        <h2 className="text-xl font-semibold">{t("plan.dumbbellGoal")}</h2>
        <label className="block text-sm">
          {t("plan.dumbbellReps")} <strong>{app.dumbbellReps}</strong>
          <input
            className="w-full mt-4 accent-[var(--accent)]"
            type="range"
            min="6"
            max="15"
            value={app.dumbbellReps}
            onChange={(e) => regenerateDumbbells(Number(e.target.value))}
          />
        </label>
        <p className="text-xs text-muted-foreground">{t("plan.dumbbellNote")}</p>
      </section>
      <section className="panel space-y-5">
        <h2 className="text-xl font-semibold">{t("plan.counting")}</h2>
        <p className="text-sm text-muted-foreground">{t("plan.countingText")}</p>
        <div className="grid grid-cols-2 gap-2">
          {(["proximity", "hall"] as SensorKind[]).map((k) => (
            <button
              key={k}
              className={`secondary-button ${k === app.sensorKind ? "selected" : ""}`}
              onClick={() => {
                test.reset();
                setSensorKind(k);
              }}
            >
              {t(k === "hall" ? "plan.sensorHall" : "plan.sensorProximity")}
            </button>
          ))}
        </div>
        <label className="block text-sm">
          {t("plan.threshold", { value: app.threshold })}
          <input
            type="range"
            min="3"
            max="16"
            value={app.threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full accent-[var(--accent)] mt-4"
          />
        </label>
        <p className="text-xs text-muted-foreground">{t("plan.thresholdNote")}</p>
        {source ? (
          <>
            <button
              className="secondary-button w-full"
              onClick={() => (test.status === "running" ? test.pause() : test.start())}
            >
              {t(test.status === "running" ? "plan.testStop" : "plan.testStart")}
            </button>
            <p aria-live="polite">
              {t("plan.testDetected")} <strong>{test.reps}</strong> ·{" "}
              {t("plan.testSignal", { value: test.distance.toFixed(1) })}
            </p>
            <button className="text-sm text-muted-foreground" onClick={test.reset}>
              {t("plan.testReset")}
            </button>
          </>
        ) : (
          <p className="notice">{t("plan.testBrowser")}</p>
        )}
        {test.error && (
          <p role="alert" className="notice">
            {t(test.error)}
          </p>
        )}
      </section>
      <section>
        <h2 className="text-xl font-semibold mb-3">{t("plan.days")}</h2>
        <p className="text-sm text-muted-foreground mb-4">{t("plan.daysText")}</p>
        <ul>
          {app.plan.map((d) => (
            <DayRow
              key={d.date}
              plan={d}
              isToday={d.date === app.today}
              open={openDay === d.day}
              onToggle={() => setOpenDay(openDay === d.day ? null : d.day)}
            />
          ))}
        </ul>
      </section>
      <section className="panel space-y-4">
        <h2 id="language" className="text-xl font-semibold">
          {t("language.title")}
        </h2>
        <LanguageSwitch labelledBy="language" />
      </section>
      <section className="panel space-y-4">
        <h2 className="text-xl font-semibold">{t("data.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("data.text")}</p>
        <button className="secondary-button w-full" onClick={() => void saveBackup()}>
          {t("data.export")}
        </button>
        <label className="secondary-button cursor-pointer">
          {t("data.choose")}
          <input
            className="sr-only"
            type="file"
            accept="application/json,.json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (file.size > 5_000_000) {
                setMessage("data.tooLarge");
                return;
              }
              try {
                setImportRaw(await file.text());
                setMessage(null);
              } catch {
                setMessage("data.readFailed");
              }
              e.target.value = "";
            }}
          />
        </label>
        {importRaw !== null && (
          <div className="notice space-y-3">
            <p>{t("data.confirm")}</p>
            <button
              className="secondary-button"
              onClick={() => {
                try {
                  restoreBackup(importRaw);
                  setMessage("data.restored");
                  setImportRaw(null);
                } catch {
                  setMessage("data.invalid");
                }
              }}
            >
              {t("data.restore")}
            </button>
            <button className="secondary-button ml-2" onClick={() => setImportRaw(null)}>
              {t("data.cancel")}
            </button>
          </div>
        )}
        {message && (
          <p role="status" className="text-sm">
            {t(message)}
          </p>
        )}
      </section>
      <AppUpdateCard polish={lang === "pl"} />
      <StudioBadge />
    </main>
  );
}
