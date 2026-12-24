<div align="center">

<img src="android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png" width="96" alt="">

# PUSH

**Około 15 minut treningu dziennie: jednego dnia pompki, drugiego hantle.**

[🇬🇧 English](README.md) · 🇵🇱 Polski

[![CI](https://github.com/pi0trdotsys/Push-Pal/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/Push-Pal/actions/workflows/ci.yml)
[![Wydanie](https://img.shields.io/github/v/release/pi0trdotsys/Push-Pal)](https://github.com/pi0trdotsys/Push-Pal/releases/latest)
![Android 7+](https://img.shields.io/badge/Android-7%2B-3DDC84?logo=android&logoColor=white)
[![Licencja](https://img.shields.io/github/license/pi0trdotsys/Push-Pal)](LICENSE)

[**Pobierz**](https://github.com/pi0trdotsys/Push-Pal/releases/latest) · [Lista zmian](CHANGELOG.md) · [Zgłoś problem](https://github.com/pi0trdotsys/Push-Pal/issues)

</div>

PUSH to osobisty plan treningowy dla kogoś, kto chce się ruszać codziennie, ale bez siłowni. Mówi, co zrobić dzisiaj, prowadzi przez serie i przerwy, a gdy ostatnie treningi były łatwe, proponuje trochę większy cel. Wszystko działa bez internetu, bez konta i bez modelu AI. Aplikacja działa na Androidzie i w przeglądarce.

## Zrzuty ekranu

| Dziś | Trening | Postępy | Plan |
| --- | --- | --- | --- |
| <img src="docs/screenshots/pl/today.png" width="180" alt="Dziś: 60 pompek w pięciu seriach i rytm tygodnia"> | <img src="docs/screenshots/pl/workout.png" width="180" alt="Trening: animowany schemat pompki, 8 z 12 powtórzeń"> | <img src="docs/screenshots/pl/progress.png" width="180" alt="Postępy: ostatnie 7 dni i propozycja nowego celu"> | <img src="docs/screenshots/pl/plan.png" width="180" alt="Plan: cel pompek i eksport do kalendarza"> |

Zrzuty pokazują przykładowe dane.

## Funkcje

- **Pompki co drugi dzień**: 5 serii dopasowanych do Twoich możliwości. W dni pomiędzy: hantle na barki, biceps i triceps, po 2 serie.
- **Aktywność w weekend, jeśli chcesz**: orbitrek, bieganie, wędrówka albo rower, z zapisem czasu.
- **Instrukcja do każdego ćwiczenia**: animowany schemat, pozycja na początku i na końcu, technika krok po kroku, liczba powtórzeń i link do pełnej demonstracji.
- **Powtórzenia liczysz Ty albo telefon**: wpisujesz i poprawiasz je ręcznie, a na Androidzie pompki może liczyć czujnik zbliżeniowy albo magnetometr.
- **Nic nie ginie**: postęp zapisuje się przy każdej zmianie i co 5 sekund treningu, więc po awarii wracasz do ćwiczeń. Kopię danych w JSON wyeksportujesz i zaimportujesz, kiedy chcesz.
- **Cel rośnie razem z Tobą**: po trzech porównywalnych treningach aplikacja proponuje małą zmianę. Bez Twojej zgody nic się nie zmienia.
- **Widżet na ekranie głównym Androida**: dzisiejszy trening, cel i czas, w dowolnym rozmiarze.
- **Eksport do kalendarza**: dzisiejszy trening w kalendarzu telefonu albo najbliższe 30 dni w pliku `.ics`.
- **Po polsku i po angielsku**: aplikacja i widżet mówią językiem telefonu albo tym, który wybierzesz na końcu zakładki Plan.
- **Aktualizacje z wnętrza aplikacji na Androidzie**: aplikacja znajduje nową wersję, wypisuje wszystkie zmiany i instaluje ją po Twoim potwierdzeniu. Nigdy nie przerywa treningu.

## Jak zacząć

### Instalacja

1. Na telefonie z Androidem 7.0 lub nowszym pobierz plik `.apk` z [najnowszego wydania](https://github.com/pi0trdotsys/Push-Pal/releases/latest).
2. Otwórz go i zezwól na instalację z tego źródła, gdy Android o to zapyta.
3. Na liście aplikacji szukaj nazwy **Push Pal**.

### Aktualizacja

Aplikacja bierze nowe wersje z [wydań](https://github.com/pi0trdotsys/Push-Pal/releases) tego repozytorium. Sprawdza je po otwarciu, najwyżej co 6 godzin. Raz na dobę sprawdza też w tle, także gdy nikt jej nie otwiera, i wysyła jedno powiadomienie na wersję: z listą zmian i przyciskiem **Zaktualizuj**. Powiadomienia wyłączysz przełącznikiem w sekcji **Aktualizacje**. Przed instalacją upewnia się, że plik jest dokładnie tym, który tu opublikowano, jest nowszy i ma podpis tym samym kluczem. Twoje dane zostają. Możesz też sprawdzić ręcznie i przeczytać historię zmian w sekcji **Aktualizacje** na końcu zakładki Plan.

Wersja 1.0.0 jeszcze tego nie potrafi: następną wersję pobierz sam ze strony wydań.

### Budowanie ze źródeł

```bash
npm ci
npm run dev:mobile       # aplikacja w przeglądarce, taka jak na telefonie
npm run build:mobile     # statyczny build na telefon, w dist-mobile/
npm run dev              # wersja web, renderowana na serwerze
npm run build            # produkcyjny build wersji web
```

Do Androida potrzebne są też JDK 21 i Android SDK (compileSdk 36):

```bash
npm run android          # build mobilny i synchronizacja Capacitora
cd android
./gradlew assembleDebug  # w Windows: .\gradlew.bat assembleDebug
```

Plik APK pojawi się w `android/app/build/outputs/apk/debug/app-debug.apk`. Wszystkie te kroki naraz robi `npm run android:apk`. Jeśli ma użyć innego JDK niż systemowy, dopisz `java.home=` w `android/local.properties`.

## Codzienny rytm

- Pompki co drugi dzień, 5 serii. Pomiędzy nimi hantle: barki, biceps i triceps, po 2 serie.
- Domyślnie 10 powtórzeń w serii z hantlami, do ustawienia od 6 do 15.
- 2 minuty rozgrzewki, kontrolowane powtórzenia, przerwy dopasowane do około 15 minut i minuta wyciszenia. To szacunek czasu, a nie limit.
- Dzień wolny ustawisz ręcznie w Planie. Nie ma kar ani nadrabiania zaległości.
- W weekend opcjonalny orbitrek, bieganie, wędrówka albo rower z zapisem czasu.

## Trening i dane

**Ćwiczenia.** Animacje i opisy są w aplikacji i działają bez internetu; potrzebują go tylko zewnętrzne demonstracje. Aplikacja respektuje systemowe ograniczenie animacji.

**Liczenie.** Ręcznie wpisujesz lub poprawiasz powtórzenia i ciężar jednego hantla; w prostowaniu ramion oburącz używasz jednego hantla. Automatyczne liczenie to opcja na Androidzie i tylko dla pompek: z czujnikiem zbliżeniowym albo z magnetometrem i odpowiednim akcesorium magnetycznym. Próg ma własną skalę, to nie są milimetry. Czujnik sprawdzisz w Planie. Przeglądarka nigdy nie udaje pompek, których nie zrobiłeś.

**Zapis.** Po wyjściu z aplikacji i po ponownym otwarciu trening jest wstrzymany. Po awarii odzyskujesz czas do ostatniego zapisu. Każdą serię trzeba zatwierdzić. Wcześniejsze zakończenie zachowuje to, co zrobiłeś, a ten sam trening nigdy nie zapisuje się dwa razy.

**Kopia danych.** Eksport i import są w Planie. Na Androidzie eksport otwiera systemowe okno zapisu, więc plik zostaje tam, gdzie go zapiszesz, także po odinstalowaniu aplikacji; w przeglądarce to zwykłe pobranie. Import zastępuje dane dopiero po Twoim potwierdzeniu. Historia nie ma limitu 60 treningów, a pliki w formacie wersji 1 zachowują historię.

**Uszkodzone dane.** Zapisany stan (`push-pal:state:v2`) sprawdza Zod. Uszkodzony rekord jest kopiowany do `push-pal:recovery:<timestamp>`, jeśli da się zapisać, stary rekord wersji 1 pozostaje dostępny, a przy braku dostępu do pamięci aplikacja pokazuje ostrzeżenie.

## Postępy

Pompki, hantle i inne aktywności są liczone osobno: za ostatnie 7 dni i jako historia serii. Po trzech porównywalnych treningach aplikacja proponuje małą zmianę celu, którą trzeba zaakceptować. Kolejna propozycja wymaga wyników dla obecnego celu. Zapisane treningi i dni zmienione ręcznie nigdy nie są przepisywane. Aplikacja nie ocenia tempa ani techniki, bo ich nie mierzy.

## Widżet na Androidzie

Widżet pokazuje rodzaj treningu, cel, czas oraz przycisk startu lub wznowienia, a gdy jest duży, także sumę z tygodnia. Najmniejszy rozmiar to 100 × 80 dp. Na Androidzie 12 i nowszych przełącza się między gotowymi układami, starsze wersje używają rozmiaru podanego przez ekran główny. Dotknięcie otwiera przygotowanie do treningu i samo nie uruchamia licznika.

Działa przy zamkniętej aplikacji: aplikacja zostawia dane w SharedPreferences (`TrainingWidgetPlugin`), a czyta je `TrainingWidgetProvider`. Odświeża się po każdym zapisie, mniej więcej co 30 minut oraz po zmianie daty, godziny lub strefy czasowej. Android może to opóźnić. Gdy zapisany plan się skończy, widżet sam wylicza kolejne dni z początku rytmu i Twoich celów.

## Kalendarz telefonu

Godzinę treningu wybierasz w Planie, w części **Kalendarz w telefonie**.

- **Android**: dodanie dzisiejszego treningu otwiera systemowy edytor wydarzenia, w którym sprawdzasz godzinę i przypomnienie i zapisujesz. Aplikacja nie prosi o dostęp do kalendarza.
- **Przeglądarka**: wydarzenie pobiera się jako plik `.ics`.
- **30 dni**: plik `.ics` z datami, ćwiczeniami, seriami, powtórzeniami i przerwami, bez dni wolnych ustawionych ręcznie. Android otwiera menu udostępniania.
- **Przypomnienie**: 15 minut wcześniej, jeśli chcesz. Jest zapisane w pliku `.ics`; w edytorze systemowym sprawdź je sam.

To eksport, a nie synchronizacja: późniejsze zmiany planu nie zmieniają istniejących wydarzeń. Godziny w pliku są lokalne dla kalendarza, który go importuje.

## Źródła opisów ćwiczeń

Opisy i schematy są własne. Powstały z odniesieniem do:

- [ACE - Lateral Raise](https://www.acefitness.org/resources/everyone/exercise-library/26/lateral-raise/)
- [Catalyst Athletics - Hammer Curl](https://www.catalystathletics.com/exercise/841/Hammer-Curl/)
- [ACE - Triceps Extension](https://www.acefitness.org/resources/everyone/exercise-library/74/triceps-extension/)
- [ACE - Push-up](https://www.acefitness.org/resources/everyone/exercise-library/41/push-up/)

Schematy są uproszczone. Pełne demonstracje są podlinkowane przy ćwiczeniach.

## Prywatność

Treningi zostają na Twoim urządzeniu. Nie ma konta ani naszego serwera. Aplikacja łączy się z internetem tylko z:

- **Google Fonts**, po krój pisma,
- **GitHubem**, na Androidzie, po publiczną listę wydań i nową wersję,
- **demonstracjami ćwiczeń**, gdy dotkniesz linku.

## Technologie

- React 19, TypeScript, TanStack Start i Router, Tailwind CSS 4, Vite
- Zod do sprawdzania zapisanych danych
- Capacitor 8 z natywną częścią Androida w Javie, JDK 21, compileSdk 36

## Dla deweloperów

```bash
npm test                 # logika treningu i teksty w obu językach, tests/
npm run typecheck
npm run lint
```

Ekrany i logika w `src/` są wspólne. Wersja web renderuje się na serwerze, a telefon dostaje statyczny build, który zaczyna się w `src/mobile-main.tsx`.

Teksty aplikacji są w `src/lib/i18n/messages.ts`, a teksty widżetu w `res/values` i `res/values-pl`. Gdy tekstu brakuje w jednym języku albo jest wpisany poza tymi plikami, testy nie przechodzą.

Przed wydaniem sprawdź na telefonie: oba czujniki i telefon bez nich, wyjście z aplikacji i jej ubicie, wznowienie, mały, szeroki i wysoki widżet, zmianę daty, start z widżetu, edytor kalendarza i import pliku `.ics`. Testy JavaScript tego nie zastępują.

Projekt jest połączony z [Lovable](https://lovable.dev): nie przepisuj opublikowanej historii Gita (zobacz [AGENTS.md](AGENTS.md)).

## Status projektu

Aktywny. Zbudowany, zainstalowany i sprawdzony na telefonie Xiaomi z Androidem 16; testy znalazły błąd dat w kalendarzu, który jest naprawiony. W [raporcie](docs/testing/android-device-2026-11-08.md) jest lista tego, co sprawdzono.

## Licencja

MIT, zobacz [LICENSE](LICENSE).
