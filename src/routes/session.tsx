import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Minus, Plus } from "lucide-react";
import { useRepSensor } from "@/hooks/use-rep-sensor";
import { useNativeRepSensorSource } from "@/lib/native-sensor";
import {
  pushSession,
  saveActive,
  todayPlan,
  useAppState,
  type SessionResult,
} from "@/lib/session-store";
import {
  newSession,
  nextPhase,
  pauseSession,
  resumeSession,
  reviewSession,
  resultFor,
  remainingSeconds,
} from "@/lib/session-machine";
import { ExerciseGuide } from "@/components/exercise-guide";
import { exerciseName } from "@/lib/exercises";
import { useLanguage } from "@/lib/i18n/useLanguage";
import { exerciseFor } from "@/lib/plan-30";
import { setKeepAwake } from "@/lib/widget-bridge";
export const Route = createFileRoute("/session")({ component: SessionPage });
function SessionPage() {
  const { lang, t, n } = useLanguage();
  const app = useAppState(),
    navigate = useNavigate(),
    s = app.active;
  const source = useNativeRepSensorSource(app.sensorKind),
    sensor = useRepSensor({ kind: app.sensorKind, threshold: app.threshold, source });
  const [now, setNow] = useState(Date.now()),
    [difficulty, setDifficulty] = useState<SessionResult["difficulty"]>(null);
  const current = useRef(s),
    seen = useRef(sensor.reps),
    mounted = useRef(false);
  current.current = s;
  // Recover into a deliberate pause; never count unattended on reopening.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      const saved = current.current;
      if (saved && !saved.paused) saveActive(pauseSession(saved));
    }
    return () => {
      const saved = current.current;
      if (saved && !saved.paused) saveActive(pauseSession(saved));
    };
  }, []);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 250);
    const checkpoint = window.setInterval(() => {
      const saved = current.current;
      if (saved && !saved.paused) saveActive(saved);
    }, 5000);
    const suspend = () => {
      const saved = current.current;
      if (saved && !saved.paused) saveActive(pauseSession(saved));
    };
    const hidden = () => {
      if (document.hidden) suspend();
    };
    document.addEventListener("visibilitychange", hidden);
    window.addEventListener("push-background", suspend);
    window.addEventListener("pagehide", suspend);
    return () => {
      clearInterval(id);
      clearInterval(checkpoint);
      document.removeEventListener("visibilitychange", hidden);
      window.removeEventListener("push-background", suspend);
      window.removeEventListener("pagehide", suspend);
    };
  }, []);
  const running = Boolean(
    s && s.phase === "set" && !s.paused && s.mode === "sensor" && s.plan.training === "pushups",
  );
  const { start: startSensor, pause: pauseSensor } = sensor;
  useEffect(() => {
    if (running) startSensor();
    else pauseSensor();
  }, [running, startSensor, pauseSensor]);
  useEffect(() => {
    const delta = sensor.reps - seen.current;
    seen.current = sensor.reps;
    const saved = current.current;
    if (delta > 0 && saved && running) {
      saveActive({ ...saved, reps: Math.min(999, saved.reps + delta) });
      navigator.vibrate?.(20);
    }
  }, [sensor.reps, running]);
  useEffect(() => {
    if (sensor.error) {
      const saved = current.current;
      if (saved && !saved.paused) saveActive(pauseSession(saved));
    }
  }, [sensor.error]);
  const keepAwake = Boolean(s && !s.paused && s.phase !== "review");
  useEffect(() => {
    void setKeepAwake(keepAwake);
    return () => {
      void setKeepAwake(false);
    };
  }, [keepAwake]);
  useEffect(() => {
    const saved = current.current;
    if (saved && !saved.paused && saved.deadline !== null && now >= saved.deadline) {
      saveActive(nextPhase(saved));
      navigator.vibrate?.([60, 50, 60]);
    }
  }, [now]);
  if (!s) {
    const day = todayPlan(app);
    return (
      <main className="page flex flex-col justify-center gap-6">
        <p className="eyebrow text-accent">{t("session.ready")}</p>
        <h1 className="text-4xl font-bold">
          {t(day.training === "dumbbells" ? "session.introDumbbells" : "session.introPushups")}
        </h1>
        <p className="text-muted-foreground">{t("session.introText")}</p>
        {day.sets.length ? (
          <button className="primary-button" onClick={() => saveActive(newSession(day))}>
            {t("session.begin")}
          </button>
        ) : (
          <p>{t("session.restDay")}</p>
        )}
        <Link className="secondary-button" to="/">
          {t("session.back")}
        </Link>
      </main>
    );
  }
  if (s.phase === "review") {
    const totalReps = s.sets.reduce((a, b) => a + b.reps, 0);
    return (
      <main className="page space-y-7">
        <p className="eyebrow text-accent">{t("session.draftSaved")}</p>
        <h1 className="text-4xl font-bold">{t("session.wellDone")}</h1>
        <p className="text-6xl font-bold">
          {totalReps}{" "}
          <span className="text-lg text-muted-foreground">
            {n(
              s.plan.training === "dumbbells" ? "session.totalReps" : "session.totalPushups",
              totalReps,
            )}
          </span>
        </p>
        <div className="panel space-y-3">
          {s.sets.map((entry, i) => (
            <p key={i} className="flex justify-between">
              <span>
                {t("training.set", { number: i + 1 })} · {exerciseName(lang, entry.exercise)}
                {entry.weight !== null ? ` · ${entry.weight} kg` : ""}
              </span>
              <strong>
                {entry.reps} / {entry.target}
              </strong>
            </p>
          ))}
          {!s.sets.length && <p className="text-muted-foreground">{t("session.noSets")}</p>}
        </div>
        <h2 className="font-semibold">{t("session.howWasIt")}</h2>
        <div className="grid grid-cols-3 gap-2">
          {(["easy", "right", "hard"] as const).map((d) => (
            <button
              key={d}
              aria-pressed={difficulty === d}
              className={`secondary-button ${difficulty === d ? "selected" : ""}`}
              onClick={() => setDifficulty(d)}
            >
              {t(`difficulty.${d}`)}
            </button>
          ))}
        </div>
        <button
          className="primary-button"
          disabled={!difficulty}
          onClick={() => {
            pushSession(resultFor(s, difficulty));
            void navigate({ to: "/insights" });
          }}
        >
          {t("session.save")}
        </button>
        <p className="text-xs text-muted-foreground">{t("session.timeNote")}</p>
      </main>
    );
  }
  const dumbbells = s.plan.training === "dumbbells";
  const timed = s.phase !== "set",
    left = remainingSeconds(s, now),
    target = s.plan.sets[s.index] ?? 0;
  return (
    <main className="page session-page space-y-6">
      <header className="flex justify-between items-center">
        <p className="eyebrow text-accent">
          {s.phase === "set"
            ? t("session.setOf", { number: s.index + 1, total: s.plan.sets.length })
            : t(`session.${s.phase}`)}
        </p>
        <button
          className="icon-button"
          aria-label={t(s.paused ? "session.resumeShort" : "session.pause")}
          onClick={() => saveActive(s.paused ? resumeSession(s) : pauseSession(s))}
        >
          {s.paused ? <Play size={20} /> : <Pause size={20} />}
        </button>
      </header>
      {!timed && <ExerciseGuide exercise={exerciseFor(s.plan, s.index)} reps={target} compact />}
      <div className="flex-1 flex flex-col justify-center items-center gap-5 text-center">
        <h1 className="session-number">
          {timed ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : s.reps}
        </h1>
        <p className="text-lg text-muted-foreground">
          {s.paused
            ? t("session.paused")
            : s.phase === "warmup"
              ? t("session.warmupText")
              : s.phase === "rest"
                ? t("session.nextExercise", {
                    exercise: exerciseName(lang, exerciseFor(s.plan, s.index + 1)),
                    reps: n("training.reps", s.plan.sets[s.index + 1] ?? 0),
                  })
                : s.phase === "cooldown"
                  ? t("session.cooldownText")
                  : n("session.target", target)}
        </p>
        {!timed && (
          <div className="w-full h-1 rounded-full bg-white/10">
            <div
              className="h-full bg-accent rounded-full transition-all"
              style={{ width: `${Math.min(100, (s.reps / Math.max(1, target)) * 100)}%` }}
            />
          </div>
        )}
      </div>
      {!timed && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <button
              className={`secondary-button ${s.mode === "manual" ? "selected" : ""}`}
              onClick={() => saveActive({ ...pauseSession(s), mode: "manual" })}
            >
              {t("session.manual")}
            </button>
            <button
              className={`secondary-button ${s.mode === "sensor" && s.plan.training === "pushups" ? "selected" : ""}`}
              disabled={!source || dumbbells}
              onClick={() => saveActive({ ...pauseSession(s), mode: "sensor" })}
            >
              {t("session.sensor")}
            </button>
          </div>
          {dumbbells && (
            <label className="flex items-center justify-between text-sm">
              {t("session.weight")}
              <input
                className="number-input w-24"
                type="number"
                min="0"
                max="100"
                step="0.5"
                placeholder="kg"
                value={s.weight ?? ""}
                onChange={(e) => {
                  const weight = e.target.value === "" ? null : Number(e.target.value);
                  if (weight === null || (Number.isFinite(weight) && weight >= 0 && weight <= 100))
                    saveActive({ ...s, weight });
                }}
              />
            </label>
          )}
          {!source && <p className="text-xs text-muted-foreground">{t("session.browserNote")}</p>}
          {sensor.error && (
            <p role="alert" className="notice">
              {t(sensor.error)}
            </p>
          )}
          <div className="flex items-center justify-center gap-4">
            <button
              className="icon-button"
              aria-label={t("session.minusRep")}
              onClick={() => saveActive({ ...s, reps: Math.max(0, s.reps - 1) })}
            >
              <Minus />
            </button>
            <label className="sr-only" htmlFor="reps">
              {t("session.repsDone")}
            </label>
            <input
              id="reps"
              className="number-input w-24 text-center"
              type="number"
              min="0"
              max="999"
              value={s.reps}
              onChange={(e) => {
                const reps = Number(e.target.value);
                if (Number.isInteger(reps) && reps >= 0 && reps <= 999) saveActive({ ...s, reps });
              }}
            />
            <button
              className="icon-button"
              aria-label={t("session.plusRep")}
              onClick={() => saveActive({ ...s, reps: Math.min(999, s.reps + 1) })}
            >
              <Plus />
            </button>
          </div>
        </>
      )}
      {s.paused ? (
        <button className="primary-button" onClick={() => saveActive(resumeSession(s))}>
          {t("session.resume")}
        </button>
      ) : (
        <button className="primary-button" onClick={() => saveActive(nextPhase(s))}>
          {t(
            s.phase === "set"
              ? "session.confirmSet"
              : s.phase === "rest"
                ? "session.endRest"
                : s.phase === "warmup"
                  ? "session.warmupDone"
                  : "session.toReview",
          )}
        </button>
      )}
      <button
        className="text-sm text-muted-foreground py-3"
        onClick={() => saveActive(reviewSession(s))}
      >
        {t("session.finishEarly")}
      </button>
    </main>
  );
}
