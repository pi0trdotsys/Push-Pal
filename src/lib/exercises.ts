import type { ExerciseId } from "./plan-30";
import { translate, type Language } from "./i18n/language";
export type Exercise = {
  name: string;
  muscles: string;
  equipment: string;
  steps: string[];
  avoid: string;
  source: string;
  sourceName: string;
};
const SOURCES: Record<ExerciseId, Pick<Exercise, "source" | "sourceName">> = {
  pushup: {
    source: "https://www.acefitness.org/resources/everyone/exercise-library/41/push-up/",
    sourceName: "ACE: Push-up",
  },
  "lateral-raise": {
    source: "https://www.acefitness.org/resources/everyone/exercise-library/26/lateral-raise/",
    sourceName: "ACE: Lateral Raise",
  },
  "hammer-curl": {
    source: "https://www.catalystathletics.com/exercise/841/Hammer-Curl/",
    sourceName: "Catalyst Athletics: Hammer Curl",
  },
  "triceps-extension": {
    source: "https://www.acefitness.org/resources/everyone/exercise-library/74/triceps-extension/",
    sourceName: "ACE: Triceps Extension",
  },
};
export function exerciseName(lang: Language, id: ExerciseId): string {
  return translate(lang, `exercise.${id}.name`);
}
export function exerciseInfo(lang: Language, id: ExerciseId): Exercise {
  const text = (part: "muscles" | "equipment" | "step1" | "step2" | "step3" | "avoid") =>
    translate(lang, `exercise.${id}.${part}`);
  return {
    ...SOURCES[id],
    name: exerciseName(lang, id),
    muscles: text("muscles"),
    equipment: text("equipment"),
    steps: [text("step1"), text("step2"), text("step3")],
    avoid: text("avoid"),
  };
}
