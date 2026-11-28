// Pomocnicze funkcje do treści kursu (PL + EN w jednym pliku).
// Teksty: T('polski', 'English') albo krótko w jednym napisie «polski|English».
// Kod zapisujemy w c`...` (String.raw): \n zostaje jako \n, a `\`` i `\${` dają ` i ${ w kodzie.
// Po zmianach: node tools/build.js
/* eslint-disable no-unused-vars */
const Q_OUT = T('Co wypisze program?', 'What will the program print?');
const Q_UI = T('Co wyświetli komponent? (sam tekst strony)', 'What will the component display? (page text only)');
const Q_BUG = T('Program zgłasza błąd. Kliknij linię z błędem.', 'The program reports an error. Click the line with the bug.');
const Q_LOGIC = T('Program działa, ale daje zły wynik. Kliknij linię z błędem.', 'The program runs but gives a wrong result. Click the line with the bug.');
const arr2 = a => a.map(x => (Array.isArray(x) ? x : [x]));
// quiz „co wypisze” – pierwsza opcja jest poprawna (build sprawdza ją, uruchamiając kod; w aplikacji opcje są mieszane)
const OUT = (l, code, opts, why, o = {}) => Object.assign({ t: 'quiz', l, q: Q_OUT, code, opts, a: 0, out: true, why }, o);
// quiz „co wyświetli komponent” (React) – porównuje tekst wyrenderowanej strony
const UIQ = (l, code, opts, why, o = {}) => Object.assign({ t: 'quiz', l, q: Q_UI, code, opts, a: 0, outui: true, kind: 'react', why }, o);
// quiz „co odpowie serwer” – ask: skrypt (api.get…) zwracający tekst poprawnej odpowiedzi (sprawdzane przy budowaniu)
const Q_RESP = T('Co odpowie serwer? (status i treść odpowiedzi)', 'What will the server respond? (status and response body)');
const RQ = (l, code, opts, why, ask, o = {}) => Object.assign({ t: 'quiz', l, q: Q_RESP, code, opts, a: 0, kind: 'api', ask, why }, o);
// zwykły quiz z pytaniem
const QZ = (l, q, opts, why, o = {}) => Object.assign({ t: 'quiz', l, q, opts, a: 0, why }, o);
// uzupełnianie luk ___ ; ans: ['x', ['y', 'y2']] ; o.expect – wynik w konsoli, o.check – skrypt sprawdzający
const FILL = (l, q, code, ans, why, o = {}) => Object.assign({ t: 'fill', l, q, code, ans: arr2(ans), why }, o);
// znajdź błąd: line = numer linii od 0; o.noerr – błąd logiczny (+ o.expect albo o.check)
const BUG = (l, code, line, fix, why, o = {}) => Object.assign({ t: 'bug', l, q: o.noerr ? Q_LOGIC : Q_BUG, code, line, fix, why }, o);
// pisanie kodu (Node, konsola): tests = [{ o: 'oczekiwany wynik' }] (opcjonalnie args, env); o.check – dodatkowy skrypt
const CODE = (l, q, start, sol, tests, hint, o = {}) => Object.assign({ t: 'code', l, q, start, sol, tests, hint }, o);
// komponent React sprawdzany skryptem (ui.click, ui.type, ui.text…)
const RC = (l, q, start, sol, check, hint, o = {}) => Object.assign({ t: 'code', l, q, start, sol, check, hint, kind: 'react' }, o);
// serwer Express sprawdzany żądaniami (api.get / api.post …) – jak w Postmanie
const API = (l, q, start, sol, check, hint, o = {}) => Object.assign({ t: 'code', l, q, start, sol, check, hint, kind: 'api' }, o);
// „odtwórz wygląd”: wynik ma mieć taką samą strukturę jak wzór (tagi, teksty, ważne atrybuty)
const LOOK = (l, q, start, sol, hint, o = {}) => Object.assign({ t: 'code', l, q, start, sol, hint, kind: 'react', look: true }, o);
// Next.js
const NX = (l, q, start, sol, check, hint, o = {}) => Object.assign({ t: 'code', l, q, start, sol, check, hint, kind: 'next' }, o);
// przykład w teorii: kod (albo pliki) + scena z kapibarą
const EX = (code, cap, o = {}) => Object.assign(typeof code === 'string' ? { code } : { files: code }, { scene: Object.assign({ s: 'say', cap }, o.scene || {}) }, o);
const RX = (code, cap, o = {}) => EX(code, cap, Object.assign({ kind: 'react', scene: { s: 'preview' } }, o));
