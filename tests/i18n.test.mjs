import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseSync } from "vite";
import { load } from "./load.mjs";

const ROOT = join(import.meta.dirname, "..");
const POLISH = /[ąćęłńóśźż]/i;
const { pl, en } = load("i18n/messages");
const { count, languageOf, languageOfHeader, translate } = load("i18n/language");
const plain = (value) => JSON.parse(JSON.stringify(value));
const params = (text) => [...text.matchAll(/\{(\w+)\}|%\d\$[ds]/g)].map((m) => m[0]).sort();

describe("dictionary", () => {
  test("has the same keys in both languages", () => {
    assert.deepEqual(Object.keys(en).sort(), Object.keys(pl).sort());
  });
  test("has no empty texts and the same parameters", () => {
    for (const key of Object.keys(pl)) {
      assert.ok(pl[key]?.trim(), `pl: ${key}`);
      assert.ok(en[key]?.trim(), `en: ${key}`);
      assert.deepEqual(params(en[key]), params(pl[key]), key);
    }
  });
  test("has no Polish letters in English texts", () => {
    assert.deepEqual(plain(Object.values(en).filter((text) => POLISH.test(text))), []);
  });
  test("has both plural forms", () => {
    for (const key of Object.keys(pl).filter((k) => /\.(one|other)$/.test(k))) {
      const base = key.replace(/\.(one|other)$/, "");
      assert.ok(`${base}.one` in pl && `${base}.other` in pl, base);
    }
  });
  test("names seven days, from Sunday", () => {
    const { weekdayLabel } = load("plan-30");
    const week = (lang) =>
      Array.from({ length: 7 }, (_, i) => weekdayLabel(lang, `2026-11-0${i + 1}`)).join(" ");
    assert.equal(week("pl"), "ndz pon wt śr czw pt sob");
    assert.equal(week("en"), "Sun Mon Tue Wed Thu Fri Sat");
  });
});

describe("choice of language", () => {
  test("Polish for a Polish system, English for any other", () => {
    assert.deepEqual(["pl", "pl-PL", "PL-pl", "en-US", "de-DE", "plt", ""].map(languageOf), [
      ...["pl", "pl", "pl", "en", "en", "en", "en"],
    ]);
    assert.equal(languageOfHeader("en-US,en;q=0.9,pl;q=0.8"), "en");
    assert.equal(languageOfHeader("pl-PL,pl;q=0.9,en;q=0.8"), "pl");
    assert.equal(languageOfHeader(null), "pl");
  });
  test("counts and parameters", () => {
    assert.deepEqual(
      [1, 40].map((n) => count("en", "training.pushupCount", n)),
      ["1 push-up", "40 push-ups"],
    );
    assert.equal(count("pl", "training.pushupCount", 40), "40 pompek");
    assert.equal(
      translate("en", "guide.demo", { source: "a {b} $&" }),
      "Full demonstration: a {b} $&",
    );
  });
});

describe("data", () => {
  /** Saved by version 1.0.0, before English was added. */
  const stored = {
    startDate: "2026-11-08",
    variant: "base",
    volume: 40,
    dumbbellReps: 10,
    plan: [],
    threshold: 8,
    sensorKind: "proximity",
    history: [
      {
        id: "a",
        date: "2026-11-09",
        reps: 60,
        target: 60,
        seconds: 900,
        tempo: 0,
        sets: [
          {
            target: 10,
            reps: 10,
            seconds: 40,
            restSeconds: 60,
            mode: "manual",
            exercise: "hammer-curl",
            weight: 4,
          },
        ],
        difficulty: "right",
        completed: true,
        training: "dumbbells",
      },
    ],
    active: null,
    onboarded: true,
    activities: [{ id: "b", date: "2026-11-08", kind: "hike", minutes: 45 }],
  };
  const open = (language) => {
    const saved = new Map([["push-pal:state:v2", JSON.stringify(stored)]]);
    if (language) saved.set("push-pal:language", language);
    const store = load("session-store", {
      "./widget-bridge": { syncWidget: async () => {} },
      react: { useSyncExternalStore: (_subscribe, get) => get() },
      window: {
        localStorage: { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v) },
      },
    });
    return { store, saved };
  };
  test("saved before the change loads the same in every language", () => {
    const { plan: _none, ...before } = stored;
    for (const language of [undefined, "pl", "en"]) {
      const { store, saved } = open(language);
      const { plan, ...after } = JSON.parse(store.exportBackup());
      assert.deepEqual(after, before);
      assert.equal(plan.length, 30);
      assert.equal(store.useAppState().storageError, false);
      assert.equal(saved.get("push-pal:state:v2"), JSON.stringify(stored));
    }
  });
  test("backup has no language and no texts of the app", () => {
    const backup = open("en").store.exportBackup();
    assert.ok(!backup.includes("language") && !POLISH.test(backup));
  });
});

describe("calendar", () => {
  const { generatePlan } = load("plan-30");
  const { buildCalendar, calendarDescription, calendarTitle } = load("calendar");
  const [pushups, dumbbells] = generatePlan("2026-11-08", "base", 40);
  const now = new Date("2026-11-08T12:00:00Z");
  test("sounds in Polish as it did before", () => {
    assert.equal(calendarTitle("pl", pushups), "PUSH · Pompki — 40 powtórzeń");
    assert.equal(calendarTitle("pl", dumbbells), "PUSH · Hantle — barki, biceps i triceps");
    assert.equal(
      calendarDescription("pl", { ...pushups, sets: [8] }),
      "Rozgrzewka: 2 min.\nSeria 1: Pompki — 8 powt.\nPrzerwy: 150 s. Wyciszenie: 1 min.\nPlanowany czas: około 3 min.\nCiężar dobierz do poprawnej techniki. Plan możesz zmienić w Push Pal.",
    );
    const text = buildCalendar("pl", [pushups], "18:30", true, now);
    for (const line of [
      "PRODID:-//Push Pal//Training Calendar//PL",
      "X-WR-CALNAME:PUSH — treningi",
      "DESCRIPTION:Trening PUSH za 15 minut",
    ])
      assert.ok(text.includes(`${line}\r\n`), line);
  });
  test("has no Polish in English and the same dates and event ids", () => {
    const polish = buildCalendar("pl", [pushups, dumbbells], "18:30", true, now);
    const english = buildCalendar("en", [pushups, dumbbells], "18:30", true, now);
    assert.ok(english.includes("SUMMARY:PUSH · Push-ups — 40 reps"));
    assert.ok(!POLISH.test(english));
    const fixed = (text) => text.split("\r\n").filter((l) => /^(UID|DTSTART|DTEND):/.test(l));
    assert.deepEqual(fixed(english), fixed(polish));
  });
});

describe("Android texts", () => {
  const res = (path) => readFileSync(join(ROOT, "android/app/src/main", path), "utf8");
  const read = (dir) => {
    const xml = res(`res/${dir}/strings.xml`);
    const texts = {};
    for (const [, name, fixed, text] of xml.matchAll(
      /<string name="(\w+)"( translatable="false")?>([^<]*)</g,
    ))
      if (!fixed) texts[name] = text;
    for (const [, name, items] of xml.matchAll(/<plurals name="(\w+)">([\s\S]*?)<\/plurals>/g))
      texts[name] = Object.fromEntries(
        [...items.matchAll(/quantity="(\w+)">([^<]*)</g)].map((m) => [m[1], m[2]]),
      );
    return texts;
  };
  const base = read("values");
  const polish = read("values-pl");
  test("exist in both languages with the same parameters", () => {
    assert.deepEqual(Object.keys(polish).sort(), Object.keys(base).sort());
    assert.ok(Object.keys(base).length > 15);
    for (const [name, text] of Object.entries(base)) {
      const forms = typeof text === "string" ? [text] : Object.values(text);
      const translated = polish[name];
      const polishForms = typeof translated === "string" ? [translated] : Object.values(translated);
      if (typeof text !== "string") {
        assert.deepEqual(Object.keys(text), ["one", "other"], name);
        assert.deepEqual(Object.keys(translated), ["one", "few", "many", "other"], name);
      }
      for (const form of [...forms, ...polishForms]) {
        assert.ok(form.trim(), name);
        assert.deepEqual(params(form), params(forms[0]), name);
      }
      assert.ok(!forms.some((form) => POLISH.test(form)), name);
    }
  });
  test("are not written into the widget, its layout or the manifest", () => {
    const provider = res("java/com/pushpal/app/widget/TrainingWidgetProvider.java");
    assert.ok(!POLISH.test(provider));
    for (const file of ["res/layout/training_widget.xml", "AndroidManifest.xml"]) {
      const written = [
        ...res(file).matchAll(/android:(?:text|contentDescription|label)="([^"]*)"/g),
      ]
        .map((m) => m[1])
        .filter((text) => !/^(@string\/\w+|PUSH|\d+)$/.test(text));
      assert.deepEqual(written, [], file);
    }
  });
});

const TEXT_ATTRIBUTES = new Set(["aria-label", "title", "alt", "placeholder", "label"]);
/** Names and units that are the same in both languages. */
const NAMES = new Set(["English", "Polski", "kg", "min"]);

/** Texts the user could see that bypass the dictionary. `console.*` and comments do not count. */
function hardCodedTexts(file, code) {
  const found = [];
  const add = (value) => {
    const text = String(value).replace(/\s+/g, " ").trim();
    const letters = text.replace(/^[·\s]+|[·\s]+$/g, "");
    if (/\p{L}{2}/u.test(text) && !NAMES.has(letters)) found.push(text);
  };
  const visit = (node) => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object" || !("type" in node)) return;
    if (node.type === "CallExpression" && node.callee.object?.name === "console") return;
    if (node.type === "JSXText") add(node.value);
    if (node.type === "JSXAttribute" && TEXT_ATTRIBUTES.has(node.name.name))
      if (node.value?.type === "Literal") add(node.value.value);
    if (node.type === "Literal" && POLISH.test(String(node.value))) add(node.value);
    if (node.type === "TemplateElement" && POLISH.test(node.value.raw)) add(node.value.raw);
    Object.values(node).forEach(visit);
  };
  const { program, errors } = parseSync(file, code);
  assert.deepEqual(errors, [], file);
  visit(program);
  return found;
}

describe("texts outside the dictionary", () => {
  test("are found in JSX, attributes and plain strings", () => {
    const code = `
      console.error("Błąd zapisu");
      const a = "Usuń";
      const b = \`Został \${a}\`;
      const c = <p title="Close me" className="flex">Hello there {a}</p>;
    `;
    assert.deepEqual(new Set(hardCodedTexts("x.tsx", code)), new Set(["Usuń", "Został", "Close me", "Hello there"])); // prettier-ignore
  });
  // app-update.tsx has its own texts in both languages, shared by all our apps.
  const skipped = /messages\.ts$|routeTree|components\/ui\/|app-update\.tsx$|studio-badge/;
  const files = readdirSync(join(ROOT, "src"), { recursive: true, encoding: "utf8" })
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => /\.tsx?$/.test(file) && !skipped.test(file));
  for (const file of files)
    test(file, () => {
      assert.deepEqual(hardCodedTexts(file, readFileSync(join(ROOT, "src", file), "utf8")), []);
    });
});

test("both READMEs show pictures that exist, in their own language", () => {
  for (const [file, lang] of [
    ["README.md", "en"],
    ["README.pl.md", "pl"],
  ]) {
    const readme = readFileSync(join(ROOT, file), "utf8");
    const pictures = [...readme.matchAll(/src="(docs\/screenshots\/[^"]+)"/g)].map((m) => m[1]);
    assert.ok(pictures.length > 0, file);
    for (const picture of pictures) {
      assert.ok(picture.startsWith(`docs/screenshots/${lang}/`), picture);
      assert.ok(existsSync(join(ROOT, picture)), picture);
    }
  }
});
