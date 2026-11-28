// Dział 12: Node.js – MERN, środowisko Node, skrypty npm
CH({
  id: 'node', icon: { mage: '🌋', rogue: '🛠️', cleric: '🌿' },
  name: { neutral: 'NodeRuntime', mage: T('Księga Ognia Serwerów', 'Tome of Server Fire'), rogue: T('Kryjówka w Maszynowni', 'Hideout in the Engine Room'), cleric: T('Świątynia Korzeni', 'Temple of Roots') },
  topic: T('stos MERN i architektura klient–serwer, JSON, środowisko Node.js (process, moduły CommonJS i ES, fs, path, events, pętla zdarzeń), package.json, skrypty npm, wersjonowanie semver, zmienne środowiskowe i .env', 'the MERN stack and client–server architecture, JSON, the Node.js runtime (process, CommonJS and ES modules, fs, path, events, the event loop), package.json, npm scripts, semver, environment variables and .env'),
  outcomes: T('Dobiera środowisko uruchomieniowe i narzędzia do aplikacji webowej: wyjaśnia architekturę MERN, korzysta z modułów wbudowanych Node.js, zarządza pakietami i skryptami npm (1.1, 1.2, 1.3).', 'Chooses a runtime and tools for a web application: explains the MERN architecture, uses Node.js built-in modules, manages npm packages and scripts (1.1, 1.2, 1.3).'),
  lessons: [
    {
      id: 'mern', title: T('Stos MERN i architektura aplikacji', 'The MERN stack and app architecture'),
      theory: T(`<p><b>MERN</b> to popularny zestaw technologii do aplikacji webowych pisanych w całości w JavaScripcie:</p>
<table><tr><th>litera</th><th>technologia</th><th>rola</th></tr>
<tr><td>M</td><td>MongoDB</td><td>baza danych dokumentów (JSON/BSON)</td></tr>
<tr><td>E</td><td>Express</td><td>framework serwera HTTP – trasy i API REST</td></tr>
<tr><td>R</td><td>React</td><td>interfejs użytkownika w przeglądarce</td></tr>
<tr><td>N</td><td>Node.js</td><td>środowisko uruchamiające JavaScript na serwerze</td></tr></table>
<p>Przepływ: przeglądarka (React) wysyła żądanie HTTP, np. <code>GET /api/posts</code> → serwer Express w Node.js przyjmuje je, pyta bazę MongoDB → odsyła odpowiedź w formacie <b>JSON</b> → React wyświetla dane. Frontend i backend działają zwykle na różnych portach (np. Vite 5173, API 3000), więc serwer musi zezwolić na <b>CORS</b>.</p>
<ul><li><b>JSON</b> to tekstowy format danych: <code>JSON.stringify(obj)</code> zamienia obiekt w tekst, <code>JSON.parse(tekst)</code> – tekst w obiekt; klucze w cudzysłowach, bez funkcji i <code>undefined</code>,</li>
<li>warianty stosu: <b>MEAN</b> (Angular zamiast React), <b>MEVN</b> (Vue), PERN (PostgreSQL zamiast MongoDB),</li>
<li>wybór środowiska zależy od projektu: dla aplikacji z dużą ilością interakcji – SPA (React + API), dla stron z treścią i SEO – framework z renderowaniem po stronie serwera (Next.js).</li></ul>`,
      `<p><b>MERN</b> is a popular set of technologies for web apps written entirely in JavaScript:</p>
<table><tr><th>letter</th><th>technology</th><th>role</th></tr>
<tr><td>M</td><td>MongoDB</td><td>a document database (JSON/BSON)</td></tr>
<tr><td>E</td><td>Express</td><td>an HTTP server framework – routes and REST APIs</td></tr>
<tr><td>R</td><td>React</td><td>the user interface in the browser</td></tr>
<tr><td>N</td><td>Node.js</td><td>the runtime executing JavaScript on the server</td></tr></table>
<p>The flow: the browser (React) sends an HTTP request, e.g. <code>GET /api/posts</code> → the Express server in Node.js receives it, queries MongoDB → sends back a <b>JSON</b> response → React displays the data. The frontend and backend usually run on different ports (e.g. Vite 5173, API 3000), so the server must allow <b>CORS</b>.</p>
<ul><li><b>JSON</b> is a text data format: <code>JSON.stringify(obj)</code> turns an object into text, <code>JSON.parse(text)</code> – text into an object; keys in double quotes, no functions or <code>undefined</code>,</li>
<li>stack variants: <b>MEAN</b> (Angular instead of React), <b>MEVN</b> (Vue), PERN (PostgreSQL instead of MongoDB),</li>
<li>the choice of runtime depends on the project: for highly interactive apps – an SPA (React + API), for content sites and SEO – a framework with server-side rendering (Next.js).</li></ul>`),
      ex: [
        EX(c`// Klient (np. React albo skrypt Node) pyta API o dane i dostaje JSON
async function main() {
  const res = await fetch('https://api.kapipasta.pl/posts?userId=1');
  console.log('status:', res.status, res.headers.get('content-type'));
  const posts = await res.json();                 // tekst JSON → tablica obiektów
  for (const p of posts) console.log(\`#\${p.id} \${p.title} (❤ \${p.likes})\`);

  const body = JSON.stringify({ title: 'Nowy post', likes: 0 });
  console.log('wysyłam:', body);
  const created = await fetch('https://api.kapipasta.pl/posts', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
  }).then(r => r.json());
  console.log('serwer odpowiedział:', created);
}
main();`, T('Żądanie GET i POST do API – dane wędrują jako tekst JSON.', 'A GET and a POST request to an API – the data travels as JSON text.'), { scene: { s: 'http', steps: ['React', 'GET /api/posts', 'Express (Node)', 'MongoDB', 'JSON'] } }),
      ],
      tasks: [
        QZ(1, T('Co oznacza litera <b>E</b> w skrócie MERN?', 'What does the letter <b>E</b> in MERN stand for?'), ['Express', 'Electron', 'ECMAScript', 'Ember'], T('MongoDB, Express, React, Node.js.', 'MongoDB, Express, React, Node.js.')),
        QZ(1, T('Która część stosu MERN działa w <b>przeglądarce</b> użytkownika?', 'Which part of the MERN stack runs in the user\'s <b>browser</b>?'), ['React', 'Express', 'MongoDB', 'Node.js'], T('React tworzy interfejs po stronie klienta; Express i Node.js działają na serwerze, MongoDB to baza danych.', 'React builds the client-side interface; Express and Node.js run on the server, MongoDB is the database.')),
        OUT(1, c`const user = { name: 'Kapi', age: 5, hobby: ['pływanie'], secret: undefined, greet() { return 'hej'; } };
const text = JSON.stringify(user);
console.log(text);
console.log(typeof text);`, ['{"name":"Kapi","age":5,"hobby":["pływanie"]}\nstring', "{ name: 'Kapi', age: 5, hobby: [ 'pływanie' ] }\nobject", '{"name":"Kapi","age":5,"hobby":["pływanie"],"secret":undefined}\nstring', '{"name":"Kapi","age":5,"hobby":["pływanie"],"greet":"hej"}\nstring'], T('JSON.stringify daje tekst; pola z undefined i funkcje są pomijane.', 'JSON.stringify gives text; fields with undefined and functions are skipped.')),
        FILL(1, T('Uzupełnij zamianę tekstu JSON otrzymanego z serwera na obiekt.', 'Fill in turning JSON text received from the server into an object.'), c`const response = '{"id":7,"title":"Hooki bez tajemnic","likes":21}';
const post = JSON.___(response);
console.log(post.title, post.likes + 1);`, ['parse'], T('JSON.parse zamienia tekst na obiekt – wtedy likes jest liczbą.', 'JSON.parse turns text into an object – then likes is a number.'), { expect: 'Hooki bez tajemnic 22' }),
        CODE(1, T('Pobierz z API <code>https://api.kapipasta.pl/users</code> listę użytkowników i wypisz w osobnych liniach <code>IMIĘ (MIASTO)</code> tylko dla osób pełnoletnich (<code>age &gt;= 18</code>), a na końcu <code>Razem: N</code>.', 'Fetch the user list from <code>https://api.kapipasta.pl/users</code> and print on separate lines <code>NAME (CITY)</code> only for adults (<code>age &gt;= 18</code>), and finally <code>Razem: N</code>.'),
          c`async function main() {
  // fetch(...)
}
main();
`, c`async function main() {
  const res = await fetch('https://api.kapipasta.pl/users');
  const users = await res.json();
  const adults = users.filter(u => u.age >= 18);
  for (const u of adults) console.log(\`\${u.name} (\${u.city})\`);
  console.log('Razem: ' + adults.length);
}
main();`, [{ o: 'Tomek (Poznań)\nRazem: 1' }], T('await fetch → await res.json() → filter → pętla.', 'await fetch → await res.json() → filter → a loop.')),
        QZ(2, T('Aplikacja React działa na <code>http://localhost:5173</code>, a API na <code>http://localhost:3000</code>. Przeglądarka blokuje odpowiedź API. Co trzeba zrobić?', 'A React app runs on <code>http://localhost:5173</code> and the API on <code>http://localhost:3000</code>. The browser blocks the API response. What has to be done?'), [T('Włączyć na serwerze CORS (nagłówek Access-Control-Allow-Origin)', 'Enable CORS on the server (the Access-Control-Allow-Origin header)'), T('Zmienić JSON na XML', 'Change JSON to XML'), T('Przenieść bazę MongoDB do przeglądarki', 'Move the MongoDB database to the browser'), T('Wyłączyć JavaScript', 'Disable JavaScript')], T('Różne porty to różne „pochodzenie” (origin) – serwer musi jawnie zezwolić na żądania z frontendu.', 'Different ports mean a different “origin” – the server must explicitly allow requests from the frontend.')),
        OUT(2, c`const text = '{"items":[{"n":"🍊","q":2},{"n":"🍉","q":1}],"paid":false}';
const order = JSON.parse(text);
order.paid = true;
order.items.push({ n: '🥝', q: 3 });
console.log(order.items.length, order.items.reduce((s, i) => s + i.q, 0));
console.log(JSON.stringify(order, null, 2).split('\n').length);`, ['3 6\n17', '2 3\n1', '3 6\n1', '3 6\n6'], T('Po parse to zwykły obiekt. stringify z wcięciem 2 rozbija wynik na wiele linii – każdy element tablicy obiektów zajmuje 4 linie.', 'After parse it is a normal object. stringify with an indent of 2 splits the result over many lines – each item of the array of objects takes 4 lines.')),
        BUG(2, c`const saved = "{'name': 'Kapi', 'level': 3}";
const hero = JSON.parse(saved);
console.log(hero.name, hero.level);`, 0, `const saved = '{"name": "Kapi", "level": 3}';`, T('JSON wymaga podwójnych cudzysłowów dla kluczy i tekstów – pojedyncze to błąd składni JSON.', 'JSON requires double quotes for keys and strings – single quotes are a JSON syntax error.'), { cause: true }),
        CODE(2, T('Wyślij do <code>https://api.kapipasta.pl/echo</code> żądanie <code>POST</code> z nagłówkiem <code>Content-Type: application/json</code> i treścią <code>{ "fruit": "🍊", "qty": 3 }</code>. Wypisz <code>metoda: METHOD</code> i <code>owoc: FRUIT × QTY</code> z odpowiedzi (serwer odsyła <code>{ method, query, body }</code>).', 'Send a <code>POST</code> request to <code>https://api.kapipasta.pl/echo</code> with the <code>Content-Type: application/json</code> header and the body <code>{ "fruit": "🍊", "qty": 3 }</code>. Print <code>metoda: METHOD</code> and <code>owoc: FRUIT × QTY</code> from the response (the server returns <code>{ method, query, body }</code>).'),
          c`async function main() {
  // ...
}
main();
`, c`async function main() {
  const res = await fetch('https://api.kapipasta.pl/echo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fruit: '🍊', qty: 3 }),
  });
  const data = await res.json();
  console.log('metoda: ' + data.method);
  console.log(\`owoc: \${data.body.fruit} × \${data.body.qty}\`);
}
main();`, [{ o: 'metoda: POST\nowoc: 🍊 × 3' }], T('fetch(url, { method: "POST", headers, body: JSON.stringify(...) }).', 'fetch(url, { method: "POST", headers, body: JSON.stringify(...) }).')),
        QZ(2, T('Którą architekturę wybrać dla sklepu internetowego, w którym ważne jest SEO (widoczność stron produktów w wyszukiwarce)?', 'Which architecture should you choose for an online shop where SEO matters (product pages visible in search engines)?'), [T('Framework z renderowaniem po stronie serwera, np. Next.js', 'A framework with server-side rendering, e.g. Next.js'), T('Czyste SPA renderowane tylko w przeglądarce', 'A pure SPA rendered only in the browser'), T('Plik HTML bez JavaScriptu i bez serwera', 'An HTML file without JavaScript and without a server'), T('Aplikację konsolową w Node.js', 'A console app in Node.js')], T('Renderowanie po stronie serwera wysyła gotowy HTML, który wyszukiwarki łatwo indeksują.', 'Server-side rendering sends ready HTML, which search engines index easily.')),
        UIQ(3, c`import { useState, useEffect } from 'react';
export default function App() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  useEffect(() => {
    Promise.all([
      fetch('https://api.kapipasta.pl/posts').then(r => r.json()),
      fetch('https://api.kapipasta.pl/users').then(r => r.json()),
    ]).then(([p, u]) => { setPosts(p); setUsers(u); });
  }, []);
  const top = posts.toSorted((a, b) => b.likes - a.likes)[0];
  const author = top && users.find(u => u.id === top.userId);
  return <p>{top ? \`\${top.title} – \${author.name}\` : '…'}</p>;
}`, ['Moja kąpiel w gorących źródłach – Kapi', 'Hooki bez tajemnic – Ala', 'Pływanie z pomarańczą – Kapi', '…'], T('Dwa żądania równolegle (Promise.all), potem łączymy dane po userId – jak „join” na froncie. Najwięcej polubień (30) ma post Kapiego.', 'Two requests in parallel (Promise.all), then we join the data by userId – like a “join” on the frontend. The most liked post (30) is Kapi\'s.'), { q: T('Co wyświetli komponent po pobraniu danych z API? (sam tekst strony)', 'What will the component display after fetching the data from the API? (page text only)'), act: 'await ui.wait(10);' }),
        CODE(3, T('„Join” danych z dwóch zasobów API: pobierz równolegle (<code>Promise.all</code>) <code>/users</code> i <code>/todos</code> z <code>https://api.kapipasta.pl</code> i dla każdego użytkownika, który ma zadania, wypisz <code>IMIĘ: zrobione/wszystkie</code> (w kolejności użytkowników).', 'A data “join” of two API resources: fetch in parallel (<code>Promise.all</code>) <code>/users</code> and <code>/todos</code> from <code>https://api.kapipasta.pl</code> and for every user who has todos print <code>NAME: done/all</code> (in user order).'),
          c`async function main() {
  // ...
}
main();
`, c`async function main() {
  const base = 'https://api.kapipasta.pl';
  const [users, todos] = await Promise.all([
    fetch(base + '/users').then(r => r.json()),
    fetch(base + '/todos').then(r => r.json()),
  ]);
  for (const u of users) {
    const mine = todos.filter(t => t.userId === u.id);
    if (!mine.length) continue;
    console.log(\`\${u.name}: \${mine.filter(t => t.done).length}/\${mine.length}\`);
  }
}
main();`, [{ o: 'Kapi: 1/2\nOla: 1/2\nAla: 0/1' }], T('const [users, todos] = await Promise.all([...]); potem filter po userId.', 'const [users, todos] = await Promise.all([...]); then filter by userId.'), { check: "if (!/Promise\\.all/.test(src)) return '«Użyj Promise.all|Use Promise.all»';" }),
        BUG(3, c`async function main() {
  const res = await fetch('https://api.kapipasta.pl/products/99');
  const product = await res.json();
  console.log(product.name.toUpperCase());
}
main();`, 2, "if (!res.ok) { console.log('Brak produktu (HTTP ' + res.status + ')'); return; } const product = await res.json();", T('Produkt 99 nie istnieje – API zwraca 404 z { error }, więc product.name to undefined i toUpperCase rzuca TypeError. Zawsze sprawdzaj res.ok przed użyciem danych.', 'Product 99 does not exist – the API returns 404 with { error }, so product.name is undefined and toUpperCase throws a TypeError. Always check res.ok before using the data.'), { cause: true, expect: 'Brak produktu (HTTP 404)' }),
        QZ(3, T('Co jest prawdą o JSON?', 'What is true about JSON?'), [T('To tekst; JSON.stringify pomija funkcje i wartości undefined w obiektach', 'It is text; JSON.stringify skips functions and undefined values in objects'), T('Może zawierać komentarze // i funkcje', 'It may contain // comments and functions'), T('Klucze mogą być w pojedynczych cudzysłowach', 'Keys may use single quotes'), T('Daty są automatycznie zamieniane z powrotem na obiekty Date przez JSON.parse', 'Dates are automatically turned back into Date objects by JSON.parse')], T('JSON.parse zwraca daty jako tekst (ISO); trzeba je zamienić samemu przez new Date(...).', 'JSON.parse returns dates as text (ISO); you must convert them yourself with new Date(...).')),
      ]
    },
    {
      id: 'nodeenv', title: T('Środowisko Node.js', 'The Node.js runtime'),
      theory: T(`<p>Node.js uruchamia JavaScript poza przeglądarką. Nie ma tu <code>window</code> ani <code>document</code>, za to są <b>moduły wbudowane</b> i obiekt <code>process</code>:</p>
<table><tr><th>moduł / obiekt</th><th>do czego</th></tr>
<tr><td><code>process</code></td><td><code>argv</code> (argumenty), <code>env</code> (zmienne środowiskowe), <code>exit(kod)</code>, <code>cwd()</code></td></tr>
<tr><td><code>fs</code>, <code>fs/promises</code></td><td>pliki: <code>readFileSync</code>, <code>writeFileSync</code>, <code>await readFile(…, 'utf8')</code></td></tr>
<tr><td><code>path</code></td><td>ścieżki: <code>join</code>, <code>basename</code>, <code>extname</code>, <code>resolve</code></td></tr>
<tr><td><code>events</code></td><td><code>EventEmitter</code>: <code>on</code>, <code>once</code>, <code>emit</code></td></tr>
<tr><td><code>http</code>, <code>os</code>, <code>crypto</code>, <code>url</code></td><td>serwer HTTP, system, skróty i UUID, adresy</td></tr></table>
<p><b>Moduły</b>: CommonJS (<code>const x = require('./x')</code>, <code>module.exports = …</code>) – domyślny w Node, oraz moduły ES (<code>import</code>/<code>export</code>) – włączane przez <code>"type": "module"</code> w package.json lub rozszerzenie <code>.mjs</code>. Moduły wbudowane można importować z prefiksem <code>node:</code> (<code>import fs from 'node:fs'</code>).</p>
<p><b>Pętla zdarzeń</b>: kod synchroniczny → <code>process.nextTick</code> → obietnice (mikrozadania) → timery (<code>setTimeout</code>) → <code>setImmediate</code>. Operacje wejścia/wyjścia nie blokują programu – Node w tym czasie obsługuje inne zdarzenia.</p>`,
      `<p>Node.js runs JavaScript outside the browser. There is no <code>window</code> or <code>document</code> here, but there are <b>built-in modules</b> and the <code>process</code> object:</p>
<table><tr><th>module / object</th><th>for</th></tr>
<tr><td><code>process</code></td><td><code>argv</code> (arguments), <code>env</code> (environment variables), <code>exit(code)</code>, <code>cwd()</code></td></tr>
<tr><td><code>fs</code>, <code>fs/promises</code></td><td>files: <code>readFileSync</code>, <code>writeFileSync</code>, <code>await readFile(…, 'utf8')</code></td></tr>
<tr><td><code>path</code></td><td>paths: <code>join</code>, <code>basename</code>, <code>extname</code>, <code>resolve</code></td></tr>
<tr><td><code>events</code></td><td><code>EventEmitter</code>: <code>on</code>, <code>once</code>, <code>emit</code></td></tr>
<tr><td><code>http</code>, <code>os</code>, <code>crypto</code>, <code>url</code></td><td>HTTP server, system, hashes and UUIDs, addresses</td></tr></table>
<p><b>Modules</b>: CommonJS (<code>const x = require('./x')</code>, <code>module.exports = …</code>) – the Node default, and ES modules (<code>import</code>/<code>export</code>) – enabled with <code>"type": "module"</code> in package.json or the <code>.mjs</code> extension. Built-in modules can be imported with the <code>node:</code> prefix (<code>import fs from 'node:fs'</code>).</p>
<p><b>The event loop</b>: synchronous code → <code>process.nextTick</code> → promises (microtasks) → timers (<code>setTimeout</code>) → <code>setImmediate</code>. I/O operations do not block the program – meanwhile Node handles other events.</p>`),
      ex: [
        EX({ 'index.js': c`const fs = require('fs');
const path = require('path');
const { EventEmitter } = require('events');
const { greet } = require('./greet');

console.log(greet(process.argv[2] ?? 'gościu'));
console.log('tryb:', process.env.NODE_ENV ?? 'brak');

const file = path.join('data', 'notes.txt');
fs.writeFileSync(file, 'Kupić pomarańcze\\nPopływać\\n');
const lines = fs.readFileSync(file, 'utf8').trim().split('\\n');
console.log(path.basename(file), '→', lines.length, 'linie');

const bell = new EventEmitter();
bell.on('ring', who => console.log('🔔 dzwoni', who));
bell.emit('ring', 'Ola');`, 'greet.js': c`function greet(name) {
  return \`Cześć, \${name}!\`;
}
module.exports = { greet };`, 'data/.keep': '' }, T('Moduły wbudowane (fs, path, events), własny moduł CommonJS i obiekt process.', 'Built-in modules (fs, path, events), a custom CommonJS module and the process object.'), { args: ['Kapi'], env: { NODE_ENV: 'development' } }),
      ],
      tasks: [
        QZ(1, T('Którego obiektu <b>nie ma</b> w Node.js (w przeciwieństwie do przeglądarki)?', 'Which object does <b>not</b> exist in Node.js (unlike the browser)?'), ['document', 'process', 'console', 'setTimeout'], T('Node nie ma DOM – nie ma document ani window. Ma za to process, moduły fs, path itd.', 'Node has no DOM – no document or window. It has process, the fs, path modules etc.')),
        OUT(1, c`console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');`, ['A\nD\nC\nB', 'A\nB\nC\nD', 'A\nD\nB\nC', 'A\nC\nD\nB'], T('Najpierw kod synchroniczny (A, D), potem mikrozadania (obietnica C), na końcu timer (B).', 'First the synchronous code (A, D), then microtasks (the promise C), finally the timer (B).')),
        FILL(1, T('Uzupełnij eksport i import własnego modułu CommonJS.', 'Fill in exporting and importing your own CommonJS module.'), { 'index.js': c`const { add } = ___('./math');
console.log(add(2, 3));`, 'math.js': c`function add(a, b) { return a + b; }
module.___ = { add };` }, ['require', 'exports'], T('W CommonJS: module.exports = … w module i require("./plik") w miejscu użycia.', 'In CommonJS: module.exports = … in the module and require("./file") where it is used.'), { expect: '5' }),
        OUT(1, c`const path = require('path');
const p = path.join('public', 'img', '..', 'kapi.png');
console.log(p);
console.log(path.extname(p), path.basename(p, '.png'));`, ['public/kapi.png\n.png kapi', 'public/img/../kapi.png\n.png kapi', 'public/img/kapi.png\npng kapi.png', 'public/kapi.png\npng kapi'], T('join łączy części i normalizuje „..”; extname zwraca rozszerzenie z kropką, basename z drugim argumentem obcina rozszerzenie.', 'join combines the parts and normalises “..”; extname returns the extension with a dot, basename with a second argument strips the extension.')),
        CODE(1, T('Program dostaje w argumentach (<code>process.argv</code>) liczby. Wypisz <code>Suma: S</code> i <code>Średnia: A</code> (średnia z 2 miejscami). Bez argumentów wypisz <code>Brak liczb</code> i zakończ z kodem 1 (<code>process.exit(1)</code>).', 'The program receives numbers as arguments (<code>process.argv</code>). Print <code>Suma: S</code> and <code>Średnia: A</code> (the average with 2 decimals). Without arguments print <code>Brak liczb</code> and exit with code 1 (<code>process.exit(1)</code>).'),
          c`const nums = process.argv.slice(2);
`, c`const nums = process.argv.slice(2).map(Number);
if (nums.length === 0) {
  console.log('Brak liczb');
  process.exit(1);
}
const sum = nums.reduce((a, b) => a + b, 0);
console.log('Suma: ' + sum);
console.log('Średnia: ' + (sum / nums.length).toFixed(2));`, [{ args: ['4', '5', '6'], o: 'Suma: 15\nŚrednia: 5.00' }, { args: ['1', '2'], o: 'Suma: 3\nŚrednia: 1.50' }, { args: [], o: 'Brak liczb' }], T('process.argv.slice(2).map(Number); pusta tablica → komunikat i process.exit(1).', 'process.argv.slice(2).map(Number); an empty array → a message and process.exit(1).')),
        OUT(2, c`setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
process.nextTick(() => console.log('nextTick'));
Promise.resolve().then(() => console.log('promise'));
console.log('sync');`, ['sync\nnextTick\npromise\ntimeout\nimmediate', 'sync\npromise\nnextTick\ntimeout\nimmediate', 'sync\nnextTick\npromise\nimmediate\ntimeout', 'nextTick\nsync\npromise\ntimeout\nimmediate'], T('nextTick ma pierwszeństwo przed obietnicami; potem faza timerów, a setImmediate w fazie „check”. (Na samym starcie programu kolejność timeout/immediate może zależeć od systemu – tu przyjmujemy typową.)', 'nextTick goes before promises; then the timers phase, and setImmediate in the “check” phase. (At program start the timeout/immediate order can depend on the system – here we assume the typical one.)')),
        BUG(2, c`const fs = require('fs');
const raw = fs.readFileSync('config.json');
const config = JSON.parse(raw);
console.log('Port:', config.port);
console.log('Plik ma', raw.length, 'znaków');
fs.readFileSync('brak.txt', 'utf8');`, 5, "if (fs.existsSync('brak.txt')) fs.readFileSync('brak.txt', 'utf8');", T('Plik brak.txt nie istnieje – readFileSync rzuca ENOENT. Sprawdź fs.existsSync albo obsłuż błąd w try/catch.', 'The file brak.txt does not exist – readFileSync throws ENOENT. Check fs.existsSync or handle the error in try/catch.'), { code: { 'index.js': c`const fs = require('fs');
const raw = fs.readFileSync('config.json');
const config = JSON.parse(raw);
console.log('Port:', config.port);
console.log('Plik ma', raw.length, 'znaków');
fs.readFileSync('brak.txt', 'utf8');`, 'config.json': '{ "port": 3000 }' }, bugfile: 'index.js' }),
        CODE(2, T('Plik <code>notes.txt</code> ma notatki, po jednej w linii (mogą być puste linie). Dopisz na końcu linię <code>Nauczyć się Node</code>, a następnie wypisz wszystkie niepuste notatki jako <code>N. TREŚĆ</code> i na końcu <code>Notatek: N</code>.', 'The file <code>notes.txt</code> has notes, one per line (there may be empty lines). Append the line <code>Nauczyć się Node</code> at the end, then print all non-empty notes as <code>N. TEXT</code> and finally <code>Notatek: N</code>.'),
          { 'index.js': c`const fs = require('fs');
`, 'notes.txt': 'Kupić pomarańcze\n\nPopływać\n' }, { 'index.js': c`const fs = require('fs');
fs.appendFileSync('notes.txt', 'Nauczyć się Node\n');
const notes = fs.readFileSync('notes.txt', 'utf8').split('\n').filter(l => l.trim());
notes.forEach((n, i) => console.log(\`\${i + 1}. \${n}\`));
console.log('Notatek: ' + notes.length);`, 'notes.txt': 'Kupić pomarańcze\n\nPopływać\n' }, [{ o: '1. Kupić pomarańcze\n2. Popływać\n3. Nauczyć się Node\nNotatek: 3' }], T('fs.appendFileSync dopisuje; readFileSync(…, "utf8").split("\\n").filter(l => l.trim()).', 'fs.appendFileSync appends; readFileSync(…, "utf8").split("\\n").filter(l => l.trim()).'), { check: "if (!/notes\\.txt/.test(src) || !/Nauczyć się Node/.test(files['notes.txt'])) return '«Dopisz notatkę do pliku notes.txt|Append the note to notes.txt»';" }),
        OUT(2, c`const { EventEmitter } = require('events');
const shop = new EventEmitter();
shop.on('order', item => console.log('pakuję', item));
shop.once('order', () => console.log('🎉 pierwsze zamówienie!'));
shop.emit('order', '🍊');
shop.emit('order', '🍉');
console.log(shop.listenerCount('order'));`, ['pakuję 🍊\n🎉 pierwsze zamówienie!\npakuję 🍉\n1', 'pakuję 🍊\n🎉 pierwsze zamówienie!\npakuję 🍉\n🎉 pierwsze zamówienie!\n2', '🎉 pierwsze zamówienie!\npakuję 🍊\npakuję 🍉\n1', 'pakuję 🍊\npakuję 🍉\n2'], T('Słuchacze wykonują się w kolejności dodania; once działa tylko raz i potem jest usuwany – zostaje 1 słuchacz.', 'Listeners run in the order they were added; once runs only once and is then removed – 1 listener remains.')),
        QZ(2, T('Jak włączyć składnię <code>import</code>/<code>export</code> w zwykłych plikach <code>.js</code> w projekcie Node?', 'How do you enable <code>import</code>/<code>export</code> syntax in plain <code>.js</code> files in a Node project?'), [T('Dodać "type": "module" w package.json', 'Add "type": "module" to package.json'), T('Zainstalować pakiet import', 'Install the import package'), T('Uruchomić node --import', 'Run node --import'), T('Nie da się – Node obsługuje tylko require', 'You cannot – Node supports only require')], T('Alternatywnie można użyć rozszerzenia .mjs dla pojedynczych plików.', 'Alternatively you can use the .mjs extension for single files.')),
        OUT(3, c`async function step(name, ms) {
  await new Promise(r => setTimeout(r, ms));
  console.log(name);
  return name.length;
}
async function main() {
  console.time;
  const a = step('kawa', 300);
  const b = step('herbata', 100);
  const total = (await a) + (await b);
  console.log('razem', total);
  const [x, y] = await Promise.all([step('sok', 50), step('woda', 10)]);
  console.log(x, y);
}
main();`, ['herbata\nkawa\nrazem 11\nwoda\nsok\n3 4', 'kawa\nherbata\nrazem 11\nsok\nwoda\n3 4', 'herbata\nkawa\nrazem 11\nwoda\nsok\n4 3', 'kawa\nherbata\nrazem 11\nwoda\nsok\n3 4'], T('Oba kroki startują od razu, więc krótszy (herbata) kończy się pierwszy. Promise.all zwraca wyniki w kolejności przekazania, choć woda skończy się szybciej.', 'Both steps start at once, so the shorter one (herbata) finishes first. Promise.all returns the results in the order given, even though woda finishes sooner.')),
        CODE(3, T('Moduł <code>stats.js</code> (do napisania) eksportuje funkcję <code>summarize(text)</code>, która dla tekstu zwraca obiekt <code>{ words, chars, top }</code>: liczbę słów (oddzielonych białymi znakami), liczbę znaków bez spacji i najczęstsze słowo (małymi literami; przy remisie pierwsze w tekście). <code>index.js</code> czyta <code>tekst.txt</code> i wypisuje wynik – nie zmieniaj go.', 'The module <code>stats.js</code> (to write) exports a function <code>summarize(text)</code> that returns an object <code>{ words, chars, top }</code>: the number of words (separated by whitespace), the number of characters without spaces and the most frequent word (lower-case; on a tie the first in the text). <code>index.js</code> reads <code>tekst.txt</code> and prints the result – do not change it.'),
          { 'index.js': c`const fs = require('fs');
const { summarize } = require('./stats');
console.log(summarize(fs.readFileSync('tekst.txt', 'utf8')));`, 'stats.js': c`function summarize(text) {
  // ...
}
module.exports = { summarize };
`, 'tekst.txt': 'Kapi lubi pomarańcze\nOla lubi Kapi\nkapi pływa' }, { 'index.js': c`const fs = require('fs');
const { summarize } = require('./stats');
console.log(summarize(fs.readFileSync('tekst.txt', 'utf8')));`, 'stats.js': c`function summarize(text) {
  const words = text.split(/\s+/).filter(Boolean);
  const chars = text.replace(/\s/g, '').length;
  const count = {};
  let top = null;
  for (const w of words.map(x => x.toLowerCase())) {
    count[w] = (count[w] || 0) + 1;
    if (top === null || count[w] > count[top]) top = w;
  }
  return { words: words.length, chars, top };
}
module.exports = { summarize };
`, 'tekst.txt': 'Kapi lubi pomarańcze\nOla lubi Kapi\nkapi pływa' }, [{ o: "{ words: 8, chars: 38, top: 'kapi' }" }], T('split(/\\s+/), replace(/\\s/g, ""), licznik w obiekcie.', 'split(/\\s+/), replace(/\\s/g, ""), a counter in an object.'), { file: 'stats.js' }),
        BUG(3, c`const fs = require('fs/promises');
async function loadAll(files) {
  const out = [];
  files.forEach(async f => {
    out.push(await fs.readFile(f, 'utf8'));
  });
  return out;
}
loadAll(['a.txt', 'b.txt']).then(list => console.log(list.length, 'plików'));`, 3, 'for (const f of files) {', T('forEach nie czeka na funkcje async – loadAll zwraca pustą tablicę, zanim pliki się wczytają (0 plików). Użyj for…of z await (albo Promise.all z map). Pamiętaj, by zamknięcie „});” zamienić na „}”.', 'forEach does not wait for async functions – loadAll returns an empty array before the files are read (0 files). Use for…of with await (or Promise.all with map). Remember to change the closing “});” into “}”.'), { noerr: true, fixcheck: false, expect: '2 plików', code: { 'index.js': c`const fs = require('fs/promises');
async function loadAll(files) {
  const out = [];
  files.forEach(async f => {
    out.push(await fs.readFile(f, 'utf8'));
  });
  return out;
}
loadAll(['a.txt', 'b.txt']).then(list => console.log(list.length, 'plików'));`, 'a.txt': '🍊', 'b.txt': '🍉' }, bugfile: 'index.js' }),
      ]
    },
    {
      id: 'npmscripts', title: T('package.json, skrypty npm i zmienne środowiskowe', 'package.json, npm scripts and environment variables'),
      theory: T(`<p><code>package.json</code> to „dowód osobisty” projektu Node:</p>
<pre>{
  "name": "kapi-api",
  "version": "1.2.0",
  "type": "module",
  "main": "server.js",
  "scripts": {
    "dev": "node --watch server.js",
    "start": "node server.js",
    "test": "node --test",
    "lint": "eslint .",
    "prebuild": "npm run lint",
    "build": "vite build"
  },
  "dependencies":    { "express": "^5.1.0", "mongoose": "~8.9.0" },
  "devDependencies": { "eslint": "^9.20.0", "nodemon": "^3.1.0" }
}</pre>
<ul><li><code>npm run dev</code> uruchamia skrypt; <code>npm start</code> i <code>npm test</code> działają bez <code>run</code>; skrypt <code>preX</code>/<code>postX</code> uruchamia się automatycznie przed/po <code>X</code>,</li>
<li><b>dependencies</b> – potrzebne do działania aplikacji, <b>devDependencies</b> – tylko przy tworzeniu (<code>npm i -D eslint</code>),</li>
<li><b>semver</b> <code>MAJOR.MINOR.PATCH</code>: <code>^5.1.0</code> pozwala na 5.x.x (≥5.1.0), <code>~8.9.0</code> tylko na 8.9.x, <code>5.1.0</code> – dokładnie tę wersję,</li>
<li><code>package-lock.json</code> zapisuje dokładne zainstalowane wersje (commitujemy go); <code>node_modules</code> dodajemy do <code>.gitignore</code>,</li>
<li><code>npx pakiet</code> uruchamia narzędzie bez globalnej instalacji (np. <code>npx create-vite</code>); <code>node --watch</code> lub <code>nodemon</code> restartują serwer po zmianie plików,</li>
<li><b>zmienne środowiskowe</b> (<code>process.env.PORT</code>, hasła do bazy, klucze API) trzymamy w pliku <code>.env</code> (poza repozytorium!) i wczytujemy przez <code>dotenv</code> lub <code>node --env-file=.env</code>.</li></ul>`,
      `<p><code>package.json</code> is the “ID card” of a Node project:</p>
<pre>{
  "name": "kapi-api",
  "version": "1.2.0",
  "type": "module",
  "main": "server.js",
  "scripts": {
    "dev": "node --watch server.js",
    "start": "node server.js",
    "test": "node --test",
    "lint": "eslint .",
    "prebuild": "npm run lint",
    "build": "vite build"
  },
  "dependencies":    { "express": "^5.1.0", "mongoose": "~8.9.0" },
  "devDependencies": { "eslint": "^9.20.0", "nodemon": "^3.1.0" }
}</pre>
<ul><li><code>npm run dev</code> runs a script; <code>npm start</code> and <code>npm test</code> work without <code>run</code>; a <code>preX</code>/<code>postX</code> script runs automatically before/after <code>X</code>,</li>
<li><b>dependencies</b> – needed for the app to run, <b>devDependencies</b> – only during development (<code>npm i -D eslint</code>),</li>
<li><b>semver</b> <code>MAJOR.MINOR.PATCH</code>: <code>^5.1.0</code> allows 5.x.x (≥5.1.0), <code>~8.9.0</code> only 8.9.x, <code>5.1.0</code> – exactly that version,</li>
<li><code>package-lock.json</code> records the exact installed versions (commit it); add <code>node_modules</code> to <code>.gitignore</code>,</li>
<li><code>npx package</code> runs a tool without a global install (e.g. <code>npx create-vite</code>); <code>node --watch</code> or <code>nodemon</code> restart the server when files change,</li>
<li><b>environment variables</b> (<code>process.env.PORT</code>, database passwords, API keys) live in a <code>.env</code> file (outside the repository!) and are loaded with <code>dotenv</code> or <code>node --env-file=.env</code>.</li></ul>`),
      ex: [
        EX({ 'server.js': c`require('dotenv').config();          // wczytuje plik .env do process.env
const pkg = require('./package.json');

const PORT = Number(process.env.PORT) || 3000;
const DEBUG = process.env.DEBUG === 'true';

console.log(\`\${pkg.name} v\${pkg.version}\`);
console.log('skrypty:', Object.keys(pkg.scripts).join(', '));
console.log('port:', PORT, '| debug:', DEBUG);
console.log('hasło do bazy ustawione?', Boolean(process.env.DB_PASS));`, 'package.json': c`{
  "name": "kapi-api",
  "version": "1.2.0",
  "main": "server.js",
  "scripts": { "dev": "node --watch server.js", "start": "node server.js" },
  "dependencies": { "dotenv": "^16.4.0", "express": "^5.1.0" }
}`, '.env': c`PORT=4000
DEBUG=true
DB_PASS=tajne-haslo-kapi` }, T('package.json można wczytać jak moduł, a dotenv przenosi zmienne z .env do process.env.', 'package.json can be required like a module, and dotenv moves variables from .env into process.env.')),
      ],
      tasks: [
        QZ(1, T('Które polecenie uruchomi skrypt <code>"dev"</code> z package.json?', 'Which command runs the <code>"dev"</code> script from package.json?'), ['npm run dev', 'npm dev', 'node dev', 'npx dev.js'], T('Skrypty uruchamiamy przez npm run nazwa (wyjątki bez run: start, test).', 'Scripts are run with npm run name (exceptions without run: start, test).')),
        QZ(1, T('Gdzie dopisać ESLint (narzędzie potrzebne tylko podczas pisania kodu)?', 'Where should ESLint (a tool needed only while writing code) be added?'), ['devDependencies (npm i -D eslint)', 'dependencies (npm i eslint)', T('scripts', 'scripts'), T('Do pliku .env', 'Into the .env file')], T('Narzędzia deweloperskie (lintery, testy, bundlery) to devDependencies.', 'Developer tools (linters, tests, bundlers) are devDependencies.')),
        FILL(1, T('Uzupełnij odczyt portu ze zmiennej środowiskowej (domyślnie 3000).', 'Fill in reading the port from an environment variable (3000 by default).'), c`const PORT = Number(process.___.PORT) ___ 3000;
console.log('Serwer na porcie', PORT);`, ['env', '||'], T('process.env zawiera zmienne środowiskowe jako tekst; || daje wartość domyślną, gdy brak zmiennej (NaN też jest fałszywe).', 'process.env holds environment variables as text; || gives a default when the variable is missing (NaN is falsy too).'), { expect: 'Serwer na porcie 8080', env: { PORT: '8080' } }),
        QZ(1, T('Którego pliku <b>nie</b> wysyłamy do repozytorium Git?', 'Which file do we <b>not</b> push to the Git repository?'), ['.env', 'package.json', 'package-lock.json', 'README.md'], T('.env zawiera sekrety (hasła, klucze API) – dodajemy go do .gitignore (podobnie jak node_modules).', '.env contains secrets (passwords, API keys) – add it to .gitignore (like node_modules).')),
        CODE(1, T('Wczytaj <code>package.json</code> (przez <code>require</code>) i wypisz <code>NAZWA@WERSJA</code>, a potem w osobnych liniach nazwy wszystkich zależności z <code>dependencies</code> w formacie <code>- PAKIET WERSJA</code> (w kolejności z pliku).', 'Load <code>package.json</code> (with <code>require</code>) and print <code>NAME@VERSION</code>, then on separate lines the names of all <code>dependencies</code> in the format <code>- PACKAGE VERSION</code> (in file order).'),
          { 'index.js': c`const pkg = require('./package.json');
`, 'package.json': c`{
  "name": "kapi-shop",
  "version": "0.3.1",
  "dependencies": { "express": "^5.1.0", "mongoose": "~8.9.0", "cors": "^2.8.5" },
  "devDependencies": { "nodemon": "^3.1.0" }
}` }, { 'index.js': c`const pkg = require('./package.json');
console.log(\`\${pkg.name}@\${pkg.version}\`);
for (const [name, ver] of Object.entries(pkg.dependencies)) console.log(\`- \${name} \${ver}\`);`, 'package.json': c`{
  "name": "kapi-shop",
  "version": "0.3.1",
  "dependencies": { "express": "^5.1.0", "mongoose": "~8.9.0", "cors": "^2.8.5" },
  "devDependencies": { "nodemon": "^3.1.0" }
}` }, [{ o: 'kapi-shop@0.3.1\n- express ^5.1.0\n- mongoose ~8.9.0\n- cors ^2.8.5' }], T('Object.entries(pkg.dependencies) daje pary [nazwa, wersja].', 'Object.entries(pkg.dependencies) gives [name, version] pairs.')),
        QZ(2, T('W package.json jest <code>"express": "^5.1.0"</code>. Którą wersję może zainstalować <code>npm install</code>?', 'package.json has <code>"express": "^5.1.0"</code>. Which version may <code>npm install</code> install?'), ['5.3.2', '6.0.0', '5.0.9', '4.21.0'], T('^ pozwala na nowsze MINOR i PATCH w tym samym MAJOR: od 5.1.0 do <6.0.0.', '^ allows newer MINOR and PATCH within the same MAJOR: from 5.1.0 up to <6.0.0.')),
        QZ(2, T('W package.json są skrypty <code>"prebuild": "npm run lint"</code> i <code>"build": "vite build"</code>. Co się stanie po <code>npm run build</code>?', 'package.json has the scripts <code>"prebuild": "npm run lint"</code> and <code>"build": "vite build"</code>. What happens after <code>npm run build</code>?'), [T('Najpierw uruchomi się lint, potem vite build', 'First lint runs, then vite build'), T('Uruchomi się tylko vite build', 'Only vite build runs'), T('Najpierw vite build, potem lint', 'First vite build, then lint'), T('Błąd – nie ma skryptu prebuild w npm', 'An error – npm has no prebuild script')], T('Skrypty z prefiksem pre/post uruchamiają się automatycznie przed/po skrypcie o tej nazwie.', 'Scripts with a pre/post prefix run automatically before/after the script with that name.')),
        CODE(2, T('Napisz konfigurację aplikacji z <code>.env</code>: wczytaj plik przez <code>dotenv</code>, a potem wypisz <code>port: PORT</code> (liczba, domyślnie 3000), <code>baza: DB_URL</code> (gdy brak – zakończ z kodem 1 i komunikatem <code>Brak DB_URL!</code>) oraz <code>tryb: produkcja</code> lub <code>tryb: dev</code> (zależnie od <code>NODE_ENV === "production"</code>).', 'Write an app config from <code>.env</code>: load the file with <code>dotenv</code>, then print <code>port: PORT</code> (a number, 3000 by default), <code>baza: DB_URL</code> (if missing – exit with code 1 and the message <code>Brak DB_URL!</code>) and <code>tryb: produkcja</code> or <code>tryb: dev</code> (depending on <code>NODE_ENV === "production"</code>).'),
          { 'index.js': c`require('dotenv').config();
`, '.env': 'PORT=5000\nDB_URL=mongodb://localhost:27017/kapi\n' }, { 'index.js': c`require('dotenv').config();
const PORT = Number(process.env.PORT) || 3000;
if (!process.env.DB_URL) {
  console.log('Brak DB_URL!');
  process.exit(1);
}
console.log('port: ' + PORT);
console.log('baza: ' + process.env.DB_URL);
console.log('tryb: ' + (process.env.NODE_ENV === 'production' ? 'produkcja' : 'dev'));`, '.env': 'PORT=5000\nDB_URL=mongodb://localhost:27017/kapi\n' }, [{ o: 'port: 5000\nbaza: mongodb://localhost:27017/kapi\ntryb: dev' }, { env: { NODE_ENV: 'production' }, o: 'port: 5000\nbaza: mongodb://localhost:27017/kapi\ntryb: produkcja' }], T('Number(process.env.PORT) || 3000; sprawdzenie DB_URL; operator warunkowy dla trybu.', 'Number(process.env.PORT) || 3000; a DB_URL check; a conditional operator for the mode.'), { file: 'index.js' }),
        FILL(2, T('Uzupełnij skrypty w package.json: <code>dev</code> ma restartować serwer po zmianach plików, a <code>start</code> – po prostu go uruchamiać.', 'Fill in the scripts in package.json: <code>dev</code> should restart the server on file changes, and <code>start</code> should just run it.'), c`{
  "name": "kapi-api",
  "scripts": {
    "dev": "node ___ server.js",
    "start": "___ server.js"
  }
}`, ['--watch', 'node'], T('node --watch (wbudowane od Node 18+/22) albo nodemon server.js.', 'node --watch (built in since Node 18+/22) or nodemon server.js.'), { run: false }),
        BUG(2, { 'index.js': c`const pkg = require('./package.json');
console.log(pkg.name, pkg.version);`, 'package.json': c`{
  "name": "kapi-blog",
  "version": "1.0.0",
  "scripts": { "start": "node index.js", },
  "dependencies": {}
}` }, 3, '  "scripts": { "start": "node index.js" },', T('JSON nie dopuszcza przecinka po ostatnim elemencie (trailing comma) – require zgłasza błąd składni pliku package.json.', 'JSON does not allow a comma after the last item (a trailing comma) – require reports a syntax error in package.json.'), { bugfile: 'package.json', cause: true, expect: 'kapi-blog 1.0.0' }),
        QZ(3, T('Do czego służy <code>package-lock.json</code>?', 'What is <code>package-lock.json</code> for?'), [T('Zapisuje dokładne wersje całego drzewa zależności, by każda instalacja (npm ci) była identyczna', 'It records the exact versions of the whole dependency tree so that every install (npm ci) is identical'), T('Blokuje możliwość instalowania pakietów', 'It blocks installing packages'), T('Przechowuje hasła do rejestru npm', 'It stores npm registry passwords'), T('Zawiera kod pakietów zamiast node_modules', 'It contains the package code instead of node_modules')], T('Commitujemy go do repozytorium; npm ci instaluje dokładnie wersje z lockfile.', 'We commit it to the repository; npm ci installs exactly the versions from the lockfile.')),
        CODE(3, T('Mini-sprawdzacz semver: napisz <code>satisfies(version, range)</code> obsługujące zakresy <code>^X.Y.Z</code>, <code>~X.Y.Z</code> i dokładną wersję <code>X.Y.Z</code> (dla <code>^</code> wystarczy założyć <code>X ≥ 1</code>). Program wypisuje wyniki dla podanych przypadków – nie zmieniaj tej części.', 'A mini semver checker: write <code>satisfies(version, range)</code> supporting the ranges <code>^X.Y.Z</code>, <code>~X.Y.Z</code> and an exact version <code>X.Y.Z</code> (for <code>^</code> you can assume <code>X ≥ 1</code>). The program prints results for the given cases – do not change that part.'),
          c`function satisfies(version, range) {
  // ...
}

const cases = [['5.3.2', '^5.1.0'], ['6.0.0', '^5.1.0'], ['5.0.9', '^5.1.0'], ['8.9.7', '~8.9.0'], ['8.10.0', '~8.9.0'], ['2.8.5', '2.8.5'], ['2.8.6', '2.8.5']];
for (const [v, r] of cases) console.log(v.padEnd(7), r.padEnd(7), satisfies(v, r));
`, c`function satisfies(version, range) {
  const parse = s => s.split('.').map(Number);
  const op = /^[\^~]/.test(range) ? range[0] : '';
  const [a, b, c] = parse(version);
  const [x, y, z] = parse(op ? range.slice(1) : range);
  const gte = a > x || (a === x && (b > y || (b === y && c >= z)));
  if (op === '^') return a === x && gte;
  if (op === '~') return a === x && b === y && c >= z;
  return a === x && b === y && c === z;
}

const cases = [['5.3.2', '^5.1.0'], ['6.0.0', '^5.1.0'], ['5.0.9', '^5.1.0'], ['8.9.7', '~8.9.0'], ['8.10.0', '~8.9.0'], ['2.8.5', '2.8.5'], ['2.8.6', '2.8.5']];
for (const [v, r] of cases) console.log(v.padEnd(7), r.padEnd(7), satisfies(v, r));
`, [{ o: '5.3.2   ^5.1.0  true\n6.0.0   ^5.1.0  false\n5.0.9   ^5.1.0  false\n8.9.7   ~8.9.0  true\n8.10.0  ~8.9.0  false\n2.8.5   2.8.5   true\n2.8.6   2.8.5   false' }], T('Rozbij wersje na liczby; ^ – ten sam MAJOR i ≥; ~ – ten sam MAJOR.MINOR i PATCH ≥.', 'Split the versions into numbers; ^ – the same MAJOR and ≥; ~ – the same MAJOR.MINOR and PATCH ≥.')),
        QZ(3, T('Kolega dopisał klucz API do pliku <code>config.js</code> i wysłał go do publicznego repozytorium. Co należy zrobić <b>w pierwszej kolejności</b>?', 'A colleague put an API key into <code>config.js</code> and pushed it to a public repository. What should be done <b>first</b>?'), [T('Unieważnić (zregenerować) klucz u dostawcy, a potem przenieść go do .env poza repozytorium', 'Revoke (regenerate) the key at the provider, then move it to .env outside the repository'), T('Usunąć plik w kolejnym commicie – to wystarczy', 'Delete the file in the next commit – that is enough'), T('Zmienić nazwę zmiennej w kodzie', 'Rename the variable in the code'), T('Zostawić – repozytorium i tak mało kto ogląda', 'Leave it – hardly anyone looks at the repository')], T('Historia Git przechowuje stare wersje, a boty skanują publiczne repozytoria w kilka minut – wyciekły sekret trzeba od razu unieważnić.', 'Git history keeps old versions, and bots scan public repositories within minutes – a leaked secret must be revoked immediately.')),
      ]
    }
  ]
});
