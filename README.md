# KapiPasta - React ⚛🦫

Aplikacja do nauki **Reacta i całego stosu MERN** z grywalizacją i kapibarą Kapi – pod egzamin zawodowy **INF.04** (i dalej). Wygląda jak IDE – do wyboru **Visual Studio** albo **Visual Studio Code** – ma **15 działów, 50 lekcji i 600 zadań** (PL + EN). Kod uczniów uruchamia się naprawdę, w przeglądarce, przez własny silnik **KapiReact**: Node.js, React 19, Express, MongoDB/Mongoose, Next.js (App Router), TypeScript i Sanity CMS.

Siostrzane aplikacje: **KapiPasta - C#** i **KapiPasta - Python** (ta sama kapibara, ten sam system XP, odznak, ocen i panelu nauczyciela).

To statyczna strona: bez serwera, bez bazy i bez kroku budowania w przeglądarce. Wystarczy GitHub Pages.

© 2026 CappySoft.pl

---

## Co jest w środku

- **Etapy nauki:** 🌱 Odkrywca, 🚀 Praktyk, 🏆 Mistrz – uczeń widzi zadania do wybranego poziomu.
- **40 zadań w każdym dziale:** 15 podstawowych + 15 średnich + 10 zaawansowanych (pilnuje tego `tools/build.js`). Odkrywca rozwiązuje 15, Praktyk 30, Mistrz 40 – i z tego dostaje **ocenę działu 1–6**.
- **Klimaty grywalizacji:** 🧙 Mag (księgi zaklęć), 🗡️ Łotrzyk (kryjówki, gildia), ✨ Kleryk (świątynie, rytuały) – nazwy działów, poziomów, kapelusz Kapi, dekoracje.
- **Wygląd IDE:** Visual Studio albo VS Code, jasny/ciemny motyw (przełącznik z samymi ikonami), PL | EN.
- **Typy zadań:**
  - quiz „co wypisze program / co wyświetli komponent / co odpowie serwer” – poprawna odpowiedź jest sprawdzana przy budowaniu przez uruchomienie kodu (także po kliknięciach w komponencie albo żądaniach do API),
  - uzupełnianie luk,
  - znajdź błąd (kliknięcie linii) – błędy wykonania, błędy Reacta, błędy TypeScriptu i błędy logiczne,
  - pisanie kodu z testami: Node (konsola), **komponenty React** (testy klikają i wpisują jak użytkownik), **API Express (jak w Postmanie)**, **full stack** (React + Express + MongoDB), **Next.js**, **TypeScript**,
  - **„Odtwórz wygląd”** – zbuduj komponent tak, by wyglądał jak wzór (struktura, teksty i ważne atrybuty porównywane z podglądem wzoru).
- **Panele jak w prawdziwym środowisku:** podgląd przeglądarki z paskiem adresu, terminal, konsola DevTools, wbudowany **Postman** (metoda, URL, nagłówki, body JSON, ciasteczka), **MongoDB Compass** (podgląd bazy na żywo).
- **Przykłady:** każdy z animowaną sceną z Kapi i przyciskiem ▶ Uruchom. **Piaskownica** z wieloma plikami.
- **Postęp i nauczyciel:** zakodowany plik postępu, panel nauczyciela z PIN-em, tabelą klasy, eksportem CSV, weryfikacją rozwiązań i odblokowywaniem działów.

### Działy (efekty kształcenia w nawiasach)

| # | dział | lekcje |
|---|---|---|
| 1 | Programowanie funkcyjne | funkcje czyste, funkcje wyższego rzędu, map/filter/reduce |
| 2 | Nowoczesny JavaScript | zmienne i typy, funkcje strzałkowe, obiekty/destrukturyzacja/spread |
| 3 | Klasy i moduły | klasy, dziedziczenie, moduły ES |
| 4 | Asynchroniczność | callbacki, Promise, async/await, fetch |
| 5 | Środowisko (1.1–1.3) | VS Code/Node/Vite, npm i package.json, pierwszy komponent |
| 6 | JSX | składnia, renderowanie warunkowe, listy i klucze |
| 7 | Komponenty i props | props, children i kompozycja, zdarzenia |
| 8 | Stan | useState, formularze kontrolowane, stan tablic i obiektów |
| 9 | Hooki | useEffect, useContext, useMemo/memo, własne hooki |
| 10 | Przepływ danych (3.3) | podnoszenie stanu, formularze dynamiczne, struktura stanu i klucze |
| 11 | Hooki zaawansowane | useReducer (+ kontekst), useRef/useLayoutEffect, useCallback |
| 12 | Node.js (1.1–1.3) | stos MERN i JSON, środowisko Node, package.json/skrypty npm/.env |
| 13 | Express | pierwszy serwer, REST API (CRUD), Postman, middleware i błędy |
| 14 | MongoDB i logowanie (3.1–3.3) | Mongoose, Atlas, full stack, bcrypt/sesje/ciasteczka/JWT/kontrola dostępu |
| 15 | Frameworki i projekty (2.1, 2.2, 3.4, 3.5) | TypeScript, Next.js, Sanity CMS, blog/sklep/serwis społecznościowy/ogłoszenia |

## Struktura projektu

```
index.html                  ← strona startowa (GitHub Pages serwuje ją z katalogu głównego)
.nojekyll                   ← wyłącza Jekylla na GitHub Pages
icon.svg                    ← ikona (atom Reacta + kapibara); favicon jest też wbudowany w index.html
css/styles.css              ← wygląd IDE (VS / VS Code × jasny / ciemny), klimaty, panele
js/
  app.js                    ← aplikacja: widoki, zadania, uruchamianie kodu, Postman, Compass, postęp, oceny, odblokowania
  teacher.js                ← panel nauczyciela
  i18n.js                   ← teksty interfejsu PL/EN, klimaty (WORDS), odznaki (BADGES)
  scenes.js                 ← kapibara Kapi i animowane sceny przykładów
  seal.js                   ← plombowanie odpowiedzi (skróty + zaciemnienie)
  data/course.js            ← WYGENEROWANY kurs (nie edytuj ręcznie)
  kr/                       ← silnik KapiReact
    transpile.js            ← JSX → JS, usuwanie typów TS, import/export → require, ochrona przed pętlami
    inspect.js              ← console.log jak w Node (util.inspect, console.table…)
    dom.js                  ← mini-DOM (zdarzenia, selektory, formularze)
    react.js                ← React 19 (hooki, klucze, efekty, kontekst, memo, ref jako props, ostrzeżenia)
    run.js                  ← sesje: moduły, pętla zdarzeń (czas wirtualny), fetch/CORS/ciasteczka, moduły wbudowane Node, testy ui/api
    libs.js                 ← express, cors, cookie-parser, express-session, bcrypt(js), jsonwebtoken, dotenv, uuid, axios + publiczne API https://api.kapipasta.pl
    mongo.js                ← MongoDB (sterownik) i Mongoose (schematy, walidacja, zapytania, populate, Atlas)
    next.js                 ← Next.js App Router + Sanity (@sanity/client, next-sanity, GROQ, Portable Text)
    tscheck.js              ← sprawdzanie typów TypeScript (najczęstsze błędy TS2xxx)
content/
  00_helpers.js             ← pomocnicze funkcje treści (T, QZ, OUT, UIQ, RQ, FILL, BUG, CODE, RC, API, LOOK, NX, EX, RX)
  01_fp.js … 15_frameworks.js
tools/
  build.js                  ← sprawdza CAŁY kurs (PL i EN) i zapisuje js/data/course.js
  kr.js                     ← ładuje silnik KapiReact w Node
  bundle.js                 ← wersja jednoplikowa: dist/kapipasta-react.html
.github/workflows/verify.yml← CI: sprawdzenie kursu przy każdym pushu
```

## Uruchomienie lokalne

```bash
python3 -m http.server 8000      # albo: npx serve .
# → http://localhost:8000
```

Strona działa też po otwarciu `dist/kapipasta-react.html` bezpośrednio z dysku (wersja jednoplikowa).

## Publikacja na GitHub Pages

1. Wrzuć zawartość katalogu do repozytorium (np. `KapiPasta-React`).
2. *Settings → Pages → Deploy from a branch → `main` / `(root)`*.
3. Po minucie strona jest pod `https://<użytkownik>.github.io/KapiPasta-React/`.

## Edycja treści (lekcje i zadania)

Treść jest w `content/NN_*.js`. Po każdej zmianie:

```bash
node tools/build.js              # sprawdza wszystko i zapisuje js/data/course.js
node tools/build.js --only=state # szybciej: tylko wybrane działy (bez zapisu)
node tools/build.js --check      # tylko sprawdzenie
```

Build **uruchamia każdy przykład, każdy quiz i każde rozwiązanie** w obu językach. Sprawdza m.in.: że poprawna opcja quizu naprawdę wychodzi (i żadna inna), że kod „znajdź błąd” zgłasza błąd we wskazanej linii, a poprawka go usuwa, że rozwiązanie przechodzi testy, a kod startowy – nie, że każdy dział ma 15/15/10 zadań. Czysty JavaScript porównuje dodatkowo z prawdziwym Node.js.

- Teksty: `T('polski', 'English')` albo krótko `'«polski|English»'` (np. w komunikatach testów).
- Kod piszemy w `` c`...` `` (String.raw): `\n` zostaje jako `\n`, a `` \` `` i `\${` dają `` ` `` i `${` w kodzie. **Uwaga:** w `` c`` `` piszemy wyrażenia regularne normalnie (`/\s+/`), bez podwajania `\`.
- **Nie zmieniaj kolejności opublikowanych zadań** – identyfikator zadania to `lekcja-indeks`, a postęp uczniów jest do niego przypięty. Nowe zadania dopisuj na końcu lekcji (pilnując 15/15/10 w dziale).

### Pomocnicze funkcje (content/00_helpers.js)

| funkcja | zadanie |
|---|---|
| `QZ(l, pytanie, opcje, why)` | quiz z pytaniem (pierwsza opcja = poprawna; w aplikacji opcje są mieszane) |
| `OUT(l, kod, opcje, why, { kind, act })` | „co wypisze program” – sprawdzane uruchomieniem; `act` – akcje przed odczytem (np. kliknięcia) |
| `UIQ(l, kod, opcje, why, { act })` | „co wyświetli komponent” (tekst strony), `act: "await ui.click('+');"` |
| `RQ(l, kod, opcje, why, ask)` | „co odpowie serwer” – `ask` to skrypt zwracający tekst odpowiedzi, np. `` `const r = await api.get('/x'); return r.status + ' ' + r.text;` `` |
| `FILL(l, polecenie, kod, ans, why, { expect, check, kind })` | luki `___`; `ans: ['x', ['y', 'y2']]` |
| `BUG(l, kod, linia, poprawka, why, { noerr, warn, cause, act, check, bugfile })` | znajdź błąd (linia od 0); `noerr` – błąd logiczny, `warn` – ostrzeżenie Reacta, `cause` – błąd zgłaszany w innym miejscu niż przyczyna, `act` – akcje wywołujące błąd |
| `CODE(l, polecenie, start, sol, tests, hint, o)` | Node/konsola; `tests: [{ o, args, env, append }]` |
| `RC(l, polecenie, start, sol, check, hint, o)` | komponent React sprawdzany skryptem (`ui.click`, `ui.type`, `ui.select`, `ui.check`, `ui.text`, `ui.wait(ms)`, `ui.go(path)`…) |
| `API(l, polecenie, start, sol, check, hint, o)` | serwer Express sprawdzany żądaniami (`api.get/post/put/patch/del`, nagłówki, ciasteczka) |
| `LOOK(l, polecenie, start, sol, hint)` | „Odtwórz wygląd” – struktura i ważne atrybuty jak we wzorze |
| `NX(l, polecenie, start, sol, check, hint, o)` | Next.js (pliki `app/...`) |
| `EX(kod, podpis, o)`, `RX(kod, podpis, o)` | przykłady w teorii (konsola / React) |

Wspólne opcje: `kind` (`node`, `react`, `api`, `full`, `next`, `ts`, `tsnode`), `file`, `db` (dane startowe MongoDB), `cms` (dokumenty Sanity), `mongo` (np. `{ atlas: { user, pass } }`), `env`, `args`, `storage`, `url`.

W skryptach `check` dostępne są: `ui`, `api`, `out()` (wyjście konsoli), `src` (cały kod ucznia), `files`, `db` (`db.find('users', {…})`, `db.count(…)`), `sess`, `wait(ms)`. Skrypt zwraca komunikat błędu (`'«PL|EN»'`) albo nic.

## Silnik KapiReact – zakres

- **JavaScript/TypeScript:** pełny JS przeglądarki; TypeScript – usuwanie typów + sprawdzanie najczęstszych błędów (TS2322, TS2345, TS2554, TS2741, TS2739, TS2353, TS2339, TS2551, „possibly null”, propsy JSX). Pliki `.ts` nie obsługują składni `<T,>` (użyj `function f<T>()`).
- **Node.js:** `process`, `fs`/`fs/promises` (wirtualny dysk projektu), `path`, `events`, `util`, `os`, `crypto`, `url`, `http`; pętla zdarzeń z `nextTick`, mikrozadaniami, timerami i `setImmediate` (czas wirtualny – testy nie czekają naprawdę).
- **React 19:** hooki (`useState`, `useEffect`, `useLayoutEffect`, `useReducer`, `useContext`, `useRef`, `useMemo`, `useCallback`, `useId`, `useTransition`, `use`…), klucze, `memo`, kontekst jako dostawca, `ref` jako props, typowe ostrzeżenia i błędy (klucze, `value` bez `onChange`, zła liczba hooków, „Too many re-renders”).
- **Sieć:** `fetch` z CORS i ciasteczkami (frontend na `localhost:5173`, API na `localhost:3000`), publiczne API ćwiczeniowe `https://api.kapipasta.pl` (`/users`, `/posts`, `/todos`, `/products`, `/oranges`, `/quotes`, `/weather/:miasto`, `/echo`, `/delay/:ms`). Ponad 150 żądań w jednym uruchomieniu = ostrzeżenie o pętli efektu.
- **Express 5**, `cors`, `cookie-parser`, `express-session`, `bcrypt`/`bcryptjs`, `jsonwebtoken`, `dotenv`, `uuid`, `axios`.
- **MongoDB / Mongoose** (w pamięci): CRUD, operatory zapytań i aktualizacji, walidacja, `CastError`, `E11000`, `populate`, `timestamps`, łańcuchy połączeń lokalne i Atlas (z typowymi błędami).
- **Next.js (App Router):** strony, układy, trasy dynamiczne, `not-found`, komponenty serwerowe (`async`) i klienckie (`'use client'`), Route Handlers, middleware, `next/link`, `next/navigation`, `next/headers`, `next/image`.
- **Sanity:** `createClient`, podzbiór GROQ (filtry, projekcje, `order`, zakresy także z parametrami, `->`, `count`, `defined`, `in`, `match`…), Portable Text, zapis z tokenem.

To symulacja do nauki – nie wszystko z prawdziwych bibliotek jest dostępne; build pilnuje, że każde zadanie działa.

## Interfejs, klimaty, grywalizacja

- **Teksty UI** → `js/i18n.js` (`UI.pl`, `UI.en`). W kodzie `tr('klucz')`.
- **Wygląd IDE** → `css/styles.css` (`.ide-vs/.ide-vscode` × `.light/.dark`).
- **Klimaty** (`mage`, `rogue`, `cleric`) → `WORDS` w `js/i18n.js`, kapelusze Kapi w `js/scenes.js`, dekoracje w `css/styles.css`, nazwy działów w `content/*` (`name: { mage, rogue, cleric }`).
- **Odznaki** → `BADGES` w `js/i18n.js`. **XP** → `award()` w `js/app.js`.

## Postęp ucznia i panel nauczyciela

- Postęp zapisuje się w `localStorage` (klucz `rekapi-v1`, panel nauczyciela `rekapi-teacher-v1`).
- **Mój postęp** eksportuje zakodowany plik `.txt` w formacie `REKAPI1.<z|p>.<suma>.<dane>` (JSON → deflate → XOR → base64url + suma kontrolna). Zawiera też kod rozwiązań zadań programistycznych (dowód dla nauczyciela).
- **Czas i wyjścia z aplikacji** są liczone dla każdego zadania (jak w siostrzanych aplikacjach) – widoczne w profilu, w panelu nauczyciela i w CSV.
- **Oceny:** półgwiazdki = oceny 1–6 z odsetka zrobionych zadań. **Domyślne progi**: ½★ = 1 (poniżej 30%), ★ = 2 (od 30%), ★½ = 3 (od 50%), ★★ = 4 (od 75%), ★★½ = 5 (od 90%), ★★★ = 6 (100%) – `GRADE_MIN` w `js/app.js`. ★★★ = 100%, **kapibara w birecie** 🎓 = wszystkie zadania za pierwszym razem.
- **Progi ustala nauczyciel:** w panelu „📝 Progi ocen” zmienia progi; trafiają one do **kodu/linku odblokowania**, więc po wpisaniu kodu uczniowie widzą oceny według progów nauczyciela.
- **Odblokowanie działów – tylko w panelu nauczyciela** („🔓 Odblokuj działy i przekaż progi ocen”): nauczyciel zaznacza działy i dostaje kod `KAPI-<działy>[-G<progi>]-<suma>` (np. `KAPI-CQR-G0P191Y2D2S-ZR`) oraz link `…#unlock-kapi-…`. Uczeń wpisuje kod w Ustawieniach albo otwiera link. Nowy kod zastępuje poprzedni. Uczeń nie ma przełącznika „odblokuj wszystko”.
- **Panel nauczyciela:** import wielu plików/kodów, tabela klasy z ocenami działów, szczegóły ucznia, efekty kształcenia, najtrudniejsze zadania, eksport CSV, **„Sprawdź rozwiązania”** (ponowne uruchomienie kodu ucznia na testach – także React, API, full stack, Next.js) i kolumna 🛡️ **wiarygodność postępu**.
- PIN nauczyciela: min. 6 cyfr, PBKDF2-SHA256 (250 000 iteracji, losowa sól), rosnące opóźnienie po błędnych próbach.
- ⚠️ Nie zmieniaj `SALT` ani formatu `payload()` w `js/app.js` – stare pliki uczniów przestaną się wczytywać.

## Bezpieczeństwo – co chroni, a czego nie

Aplikacja to statyczna strona – wszystko, co sprawdza odpowiedzi, działa na urządzeniu ucznia, więc **zdeterminowany uczeń zawsze może to obejść**. Zabezpieczenia podnoszą koszt oszukiwania i pozwalają nauczycielowi wyłapać fałszerstwa:

| zagrożenie | co jest zrobione | co zostaje |
|---|---|---|
| podgląd odpowiedzi w kodzie strony | pola `a`, `ans`, `line`, `sol`, `fix`, `why`, `expect`, `check` są usuwane przy budowaniu; odpowiedzi sprawdzane przez skróty (`ah`, `ansh`, `lh`), teksty po odpowiedzi i testy są zaplombowane (`x`, `js/seal.js`); opcje quizów wymieszane | klucz plomby jest w stronie – to zaciemnienie, nie szyfrowanie |
| sfałszowany plik postępu | górna granica XP, wykrywanie nieznanych zadań i braku rozwiązań, „Sprawdź rozwiązania” uruchamia kod ucznia na testach | quizy, luki i „znajdź błąd” nie mają dowodu |
| odgadnięcie PIN-u | PBKDF2 + rosnące opóźnienie | PIN chroni tylko widok na tym komputerze |
| kod odblokowania | suma kontrolna | kod nie jest tajny – działa jak hasło przekazywane klasie |

Pełna ochrona wymaga serwera (sprawdzanie przez API, podpisany postęp, konta) – to osobny etap.

## Jeden plik

```bash
node tools/build.js && node tools/bundle.js   # → dist/kapipasta-react.html
```

## Licencja

© 2026 CappySoft.pl – wszelkie prawa zastrzeżone (zmień według potrzeb).
