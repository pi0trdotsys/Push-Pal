import { en, pl, type MessageKey } from "./messages";

/** Język aplikacji: domyślnie jak w systemie (polski dla polskiego, angielski dla
 *  każdego innego), a wybór z zakładki Plan zostaje na urządzeniu. */
export type Language = "pl" | "en";
export type LanguageChoice = "system" | Language;
export type Params = Record<string, string | number>;

export const CHOICES: LanguageChoice[] = ["system", "pl", "en"];

export const SERVER_LANGUAGE: Language = "pl";

const STORAGE_KEY = "push-pal:language";
const dictionary: Record<Language, Record<MessageKey, string>> = { pl, en };

export function translate(lang: Language, key: MessageKey, params: Params = {}): string {
  return dictionary[lang][key].replace(/\{(\w+)\}/g, (token, name: string) =>
    name in params ? String(params[name]) : token,
  );
}

type PluralKey = {
  [K in MessageKey]: K extends `${infer Base}.one` ? Base : never;
}[MessageKey];

/** Tekst w odmianie dla liczby: „1 day”, „3 days”. */
export function count(lang: Language, key: PluralKey, n: number, params: Params = {}): string {
  const form = n === 1 ? "one" : "other";
  return translate(lang, `${key}.${form}` as MessageKey, { count: n, ...params });
}

/** „pl”, „pl-PL” → polski; każdy inny język → angielski. */
export function languageOf(tag: string): Language {
  return /^pl\b/i.test(tag) ? "pl" : "en";
}

/** Język z żądania do serwera: tylko strona awaryjna podglądu w przeglądarce. */
export function languageOfHeader(header: string | null | undefined): Language {
  return header ? languageOf(header.trim()) : SERVER_LANGUAGE;
}

// --- wybór w przeglądarce i w aplikacji ---------------------------------------

const listeners = new Set<() => void>();

export function readChoice(): LanguageChoice {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return CHOICES.find((choice) => choice === saved) ?? "system";
  } catch {
    return "system";
  }
}

export function saveChoice(choice: LanguageChoice): void {
  try {
    if (choice === "system") window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, choice);
  } catch (error) {
    console.error("Nie udało się zapisać języka", error);
  }
  listeners.forEach((listener) => listener());
}

/** Serwer podglądu nie zna wyboru: wysyła polską stronę, a przeglądarka zaraz ustawia właściwy język. */
export function currentLanguage(): Language {
  if (typeof window === "undefined") return SERVER_LANGUAGE;
  const choice = readChoice();
  return choice === "system" ? languageOf(navigator.language) : choice;
}

/** Zmiana wyboru albo języka telefonu przy otwartej aplikacji. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("languagechange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("languagechange", listener);
  };
}
