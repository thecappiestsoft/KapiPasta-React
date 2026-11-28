// Dział 13: Express – serwer, REST API, Postman, middleware
const R_ = (path, extra = '') => `const r = await api.get('${path}'${extra}); return r.status + ' ' + r.text;`;
CH({
  id: 'express', icon: { mage: '🏰', rogue: '🚪', cleric: '🛎️' },
  name: { neutral: 'ExpressServer', mage: T('Księga Bram Zamku', 'Tome of Castle Gates'), rogue: T('Kryjówka za Tajnymi Drzwiami', 'Hideout behind Secret Doors'), cleric: T('Świątynia Dzwonów', 'Temple of Bells') },
  topic: T('serwer Express: trasy, parametry, zapytania, odpowiedzi JSON; REST API (CRUD, metody, kody odpowiedzi, express.json, Router); testowanie API w Postmanie; middleware, obsługa błędów, CORS', 'an Express server: routes, parameters, queries, JSON responses; REST APIs (CRUD, methods, response codes, express.json, Router); testing APIs in Postman; middleware, error handling, CORS'),
  outcomes: T('Tworzy serwer aplikacji w Express z API REST, testuje je narzędziem Postman i stosuje warstwy pośrednie (middleware) do logowania, walidacji i obsługi błędów (1.3, 3.1).', 'Builds an Express application server with a REST API, tests it with Postman and uses middleware for logging, validation and error handling (1.3, 3.1).'),
  lessons: [
    {
      id: 'expressintro', title: T('Pierwszy serwer Express', 'The first Express server'),
      theory: T(`<p><b>Express</b> to najpopularniejszy framework serwerowy dla Node.js. Serwer to zbiór <b>tras</b>: metoda HTTP + ścieżka + funkcja obsługi:</p>
<pre>const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Witaj w KapiAPI 🦫');           // tekst / HTML
});
app.get('/api/fruits', (req, res) => {
  res.json([{ name: '🍊' }, { name: '🍉' }]); // JSON + nagłówek Content-Type
});
app.get('/api/fruits/:id', (req, res) => {   // parametr trasy
  res.json({ id: Number(req.params.id) });
});
app.get('/api/search', (req, res) => {       // /api/search?q=kapi&limit=5
  res.json({ q: req.query.q, limit: Number(req.query.limit ?? 10) });
});

app.listen(3000, () => console.log('Serwer: http://localhost:3000'));</pre>
<ul><li><code>req</code> – żądanie: <code>params</code>, <code>query</code>, <code>body</code>, <code>headers</code>, <code>method</code>, <code>path</code>,</li>
<li><code>res</code> – odpowiedź: <code>send</code>, <code>json</code>, <code>status(kod)</code>, <code>set(nagłówek, wartość)</code>, <code>redirect</code>,</li>
<li>Express sprawdza trasy <b>po kolei</b> – pierwsza pasująca obsługuje żądanie; gdy nic nie pasuje, odpowiada 404 <code>Cannot GET /ścieżka</code>,</li>
<li>parametry i zapytania są zawsze <b>tekstem</b> – liczby zamieniaj przez <code>Number(...)</code>,</li>
<li><code>express.static('public')</code> serwuje pliki statyczne (HTML, CSS, obrazki, zbudowaną aplikację React).</li></ul>
<p>W KapiPaście serwer działa w przeglądarce, a żądania wysyłasz w panelu <b>Postman</b> obok kodu.</p>`,
      `<p><b>Express</b> is the most popular server framework for Node.js. A server is a set of <b>routes</b>: an HTTP method + a path + a handler function:</p>
<pre>const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Welcome to KapiAPI 🦫');         // text / HTML
});
app.get('/api/fruits', (req, res) => {
  res.json([{ name: '🍊' }, { name: '🍉' }]); // JSON + the Content-Type header
});
app.get('/api/fruits/:id', (req, res) => {   // a route parameter
  res.json({ id: Number(req.params.id) });
});
app.get('/api/search', (req, res) => {       // /api/search?q=kapi&limit=5
  res.json({ q: req.query.q, limit: Number(req.query.limit ?? 10) });
});

app.listen(3000, () => console.log('Server: http://localhost:3000'));</pre>
<ul><li><code>req</code> – the request: <code>params</code>, <code>query</code>, <code>body</code>, <code>headers</code>, <code>method</code>, <code>path</code>,</li>
<li><code>res</code> – the response: <code>send</code>, <code>json</code>, <code>status(code)</code>, <code>set(header, value)</code>, <code>redirect</code>,</li>
<li>Express checks routes <b>in order</b> – the first match handles the request; when nothing matches, it answers 404 <code>Cannot GET /path</code>,</li>
<li>params and queries are always <b>strings</b> – convert numbers with <code>Number(...)</code>,</li>
<li><code>express.static('public')</code> serves static files (HTML, CSS, images, a built React app).</li></ul>
<p>In KapiPasta the server runs in the browser, and you send requests in the <b>Postman</b> panel next to the code.</p>`),
      ex: [
        EX(c`const express = require('express');
const app = express();

const fruits = [
  { id: 1, name: 'Pomarańcza', emoji: '🍊', price: 2.5 },
  { id: 2, name: 'Arbuz', emoji: '🍉', price: 12 },
  { id: 3, name: 'Kiwi', emoji: '🥝', price: 1.2 },
];

app.get('/', (req, res) => res.send('<h1>KapiAPI 🦫</h1><p>Spróbuj GET /api/fruits</p>'));
app.get('/api/fruits', (req, res) => {
  const max = req.query.max ? Number(req.query.max) : Infinity;
  res.json(fruits.filter(f => f.price <= max));
});
app.get('/api/fruits/:id', (req, res) => {
  const fruit = fruits.find(f => f.id === Number(req.params.id));
  if (!fruit) return res.status(404).json({ error: 'Nie ma takiego owocu' });
  res.json(fruit);
});

app.listen(3000, () => console.log('KapiAPI działa na http://localhost:3000'));`, T('Wyślij w Postmanie GET /api/fruits, /api/fruits?max=3 i /api/fruits/9.', 'In Postman send GET /api/fruits, /api/fruits?max=3 and /api/fruits/9.'), { kind: 'api', scene: { s: 'http', steps: ['Postman', 'GET /api/fruits/2', 'app.get(:id)', 'res.json', '200 { … }'] } }),
      ],
      tasks: [
        QZ(1, T('Który fragment uruchamia serwer Express na porcie 3000?', 'Which fragment starts an Express server on port 3000?'), ['app.listen(3000)', 'app.get(3000)', 'express(3000)', 'app.port = 3000'], T('app.listen(port, callback) zaczyna przyjmować połączenia.', 'app.listen(port, callback) starts accepting connections.')),
        RQ(1, c`const express = require('express');
const app = express();
app.get('/hello/:name', (req, res) => {
  res.send('Cześć, ' + req.params.name + '!');
});
app.listen(3000);`, ['200 Cześć, Kapi!', '200 Cześć, :name!', '404 Cannot GET /hello/Kapi', '200 Cześć, undefined!'], T('Parametr :name dopasowuje fragment ścieżki – req.params.name to „Kapi”.', 'The :name parameter matches a path segment – req.params.name is “Kapi”.'), R_('/hello/Kapi'), { q: T('Co odpowie serwer na <code>GET /hello/Kapi</code>? (status i treść)', 'What will the server respond to <code>GET /hello/Kapi</code>? (status and body)') }),
        FILL(1, T('Uzupełnij trasę, która zwraca listę owoców jako JSON.', 'Fill in the route that returns the list of fruits as JSON.'), c`const express = require('express');
const app = express();
const fruits = ['🍊', '🍉', '🥝'];
app.___('/api/fruits', (req, res) => {
  res.___(fruits);
});
app.listen(3000);`, ['get', 'json'], T('app.get rejestruje trasę GET, a res.json wysyła dane jako JSON z nagłówkiem application/json.', 'app.get registers a GET route, and res.json sends data as JSON with the application/json header.'), { kind: 'api', check: "const r = await api.get('/api/fruits'); if (r.status !== 200 || r.text !== '[\"🍊\",\"🍉\",\"🥝\"]') return 'zła odpowiedź';" }),
        API(1, T('Napisz serwer z trasą <code>GET /api/status</code>, która zwraca JSON <code>{ "ok": true, "app": "KapiAPI" }</code>, oraz <code>GET /</code> zwracającą tekst <code>Witaj!</code>. Serwer ma nasłuchiwać na porcie 3000. Sprawdź oba adresy w Postmanie.', 'Write a server with a <code>GET /api/status</code> route returning JSON <code>{ "ok": true, "app": "KapiAPI" }</code>, and <code>GET /</code> returning the text <code>Witaj!</code>. The server must listen on port 3000. Test both addresses in Postman.'),
          c`const express = require('express');
const app = express();

app.listen(3000);
`, c`const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Witaj!'));
app.get('/api/status', (req, res) => res.json({ ok: true, app: 'KapiAPI' }));

app.listen(3000);`, "const a = await api.get('/'); if (a.status !== 200 || a.text !== 'Witaj!') return '«GET / ma zwrócić 200 i tekst Witaj!|GET / must return 200 and the text Witaj!»'; const b = await api.get('/api/status'); if (b.status !== 200 || !/application\\/json/.test(b.h('content-type') || '')) return '«GET /api/status ma zwrócić JSON (res.json)|GET /api/status must return JSON (res.json)»'; if (JSON.stringify(b.json) !== '{\"ok\":true,\"app\":\"KapiAPI\"}') return '«Treść: { \"ok\": true, \"app\": \"KapiAPI\" }|Body: { \"ok\": true, \"app\": \"KapiAPI\" }»'; if (!api.ports.includes(3000)) return '«Serwer ma działać na porcie 3000|The server must run on port 3000»';", T('app.get("/", …) i app.get("/api/status", (req, res) => res.json({ ok: true, app: "KapiAPI" })).', 'app.get("/", …) and app.get("/api/status", (req, res) => res.json({ ok: true, app: "KapiAPI" })).')),
        RQ(2, c`const express = require('express');
const app = express();
app.get('/api/users/:id', (req, res) => res.send('user ' + req.params.id));
app.get('/api/users/me', (req, res) => res.send('to ja!'));
app.listen(3000);`, ['200 user me', '200 to ja!', '404 Cannot GET /api/users/me', '200 user :id'], T('Trasy sprawdzane są po kolei – /api/users/:id pasuje także do „me”. Trasę /me trzeba zarejestrować wcześniej.', 'Routes are checked in order – /api/users/:id also matches “me”. The /me route must be registered earlier.'), R_('/api/users/me'), { q: T('Co odpowie serwer na <code>GET /api/users/me</code>?', 'What will the server respond to <code>GET /api/users/me</code>?') }),
        RQ(2, c`const express = require('express');
const app = express();
app.get('/api/add', (req, res) => {
  const { a, b } = req.query;
  res.json({ wynik: a + b, liczbowo: Number(a) + Number(b) });
});
app.listen(3000);`, ['200 {"wynik":"23","liczbowo":5}', '200 {"wynik":5,"liczbowo":5}', '200 {"wynik":"2+3","liczbowo":5}', '400 {"wynik":null}'], T('Wartości z req.query to tekst – "2" + "3" = "23". Trzeba je zamienić na liczby.', 'Values from req.query are strings – "2" + "3" = "23". They must be converted to numbers.'), R_('/api/add?a=2&b=3'), { q: T('Co odpowie serwer na <code>GET /api/add?a=2&amp;b=3</code>?', 'What will the server respond to <code>GET /api/add?a=2&amp;b=3</code>?') }),
        API(2, T('Kalkulator VAT: <code>GET /api/vat?netto=N&amp;stawka=S</code> zwraca JSON <code>{ netto, vat, brutto }</code> (liczby, zaokrąglone do 2 miejsc; stawka w procentach, domyślnie 23). Gdy <code>netto</code> nie jest liczbą (lub go brak) – status 400 i <code>{ "error": "Podaj netto" }</code>.', 'A VAT calculator: <code>GET /api/vat?netto=N&amp;stawka=S</code> returns JSON <code>{ netto, vat, brutto }</code> (numbers rounded to 2 places; the rate in percent, 23 by default). When <code>netto</code> is not a number (or missing) – status 400 and <code>{ "error": "Podaj netto" }</code>.'),
          c`const express = require('express');
const app = express();

app.get('/api/vat', (req, res) => {
  // ...
});

app.listen(3000);
`, c`const express = require('express');
const app = express();

const round2 = x => Math.round(x * 100) / 100;
app.get('/api/vat', (req, res) => {
  const netto = Number(req.query.netto);
  const stawka = req.query.stawka !== undefined ? Number(req.query.stawka) : 23;
  if (req.query.netto === undefined || Number.isNaN(netto)) return res.status(400).json({ error: 'Podaj netto' });
  const vat = round2(netto * stawka / 100);
  res.json({ netto, vat, brutto: round2(netto + vat) });
});

app.listen(3000);`, "const a = await api.get('/api/vat?netto=100'); if (a.status !== 200 || JSON.stringify(a.json) !== '{\"netto\":100,\"vat\":23,\"brutto\":123}') return '«netto=100: { netto: 100, vat: 23, brutto: 123 }|netto=100: { netto: 100, vat: 23, brutto: 123 }»'; const b = await api.get('/api/vat?netto=19.99&stawka=8'); if (JSON.stringify(b.json) !== '{\"netto\":19.99,\"vat\":1.6,\"brutto\":21.59}') return '«netto=19.99&stawka=8: { netto: 19.99, vat: 1.6, brutto: 21.59 }|netto=19.99&stawka=8: { netto: 19.99, vat: 1.6, brutto: 21.59 }»'; const c = await api.get('/api/vat?netto=abc'); const d = await api.get('/api/vat'); if (c.status !== 400 || d.status !== 400 || c.json?.error !== 'Podaj netto') return '«Złe lub brak netto: 400 { error: \"Podaj netto\" }|Bad or missing netto: 400 { error: \"Podaj netto\" }»';", T('Number(req.query.netto); Number.isNaN → res.status(400).json(...); Math.round(x * 100) / 100.', 'Number(req.query.netto); Number.isNaN → res.status(400).json(...); Math.round(x * 100) / 100.')),
        BUG(2, c`const express = require('express');
const app = express();
const books = [{ id: 1, title: 'React w 5 minut' }, { id: 2, title: 'Hooki bez tajemnic' }];
app.get('/api/books/:id', (req, res) => {
  const book = books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ error: 'Brak książki' });
  res.json(book);
});
app.listen(3000);`, 4, 'const book = books.find(b => b.id === Number(req.params.id));', T('req.params.id to tekst "1", a id w tablicy to liczba 1 – porównanie === zawsze jest fałszywe i serwer odpowiada 404. Zamień parametr na liczbę.', 'req.params.id is the string "1", while the id in the array is the number 1 – the === comparison is always false and the server answers 404. Convert the parameter to a number.'), { kind: 'api', noerr: true, check: "const r = await api.get('/api/books/2'); if (r.status !== 200 || r.json?.title !== 'Hooki bez tajemnic') return '404';" }),
        RQ(3, c`const express = require('express');
const app = express();
app.get('/api/page', (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const size = Math.min(50, Number(req.query.size) || 10);
  res.json({ page, size, from: (page - 1) * size + 1, to: page * size });
});
app.listen(3000);`, ['200 {"page":3,"size":50,"from":101,"to":150}', '200 {"page":3,"size":100,"from":201,"to":300}', '200 {"page":"3","size":"100","from":201,"to":300}', '200 {"page":1,"size":10,"from":1,"to":10}'], T('Paginacja z ograniczeniem: size jest przycinane do 50, więc strona 3 to elementy 101–150.', 'Pagination with a limit: size is clamped to 50, so page 3 is items 101–150.'), R_('/api/page?page=3&size=100'), { q: T('Co odpowie serwer na <code>GET /api/page?page=3&amp;size=100</code>?', 'What will the server respond to <code>GET /api/page?page=3&amp;size=100</code>?') }),
        API(3, T('Wyszukiwarka produktów: <code>GET /api/products</code> zwraca produkty z tablicy <code>PRODUCTS</code> (podana) z filtrami w zapytaniu: <code>q</code> (fragment nazwy, bez względu na wielkość liter), <code>category</code>, <code>maxPrice</code>, <code>sort=price</code> (rosnąco) lub <code>sort=-price</code> (malejąco). Dodaj nagłówek odpowiedzi <code>X-Total-Count</code> z liczbą wyników.', 'A product search: <code>GET /api/products</code> returns products from the given <code>PRODUCTS</code> array with query filters: <code>q</code> (part of the name, case-insensitive), <code>category</code>, <code>maxPrice</code>, <code>sort=price</code> (ascending) or <code>sort=-price</code> (descending). Add the response header <code>X-Total-Count</code> with the number of results.'),
          c`const express = require('express');
const app = express();

const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', price: 2.5, category: 'owoce' },
  { id: 2, name: 'Arbuz', price: 12, category: 'owoce' },
  { id: 3, name: 'Kapelusz maga', price: 49.99, category: 'stroje' },
  { id: 4, name: 'Ręcznik kąpielowy', price: 29, category: 'akcesoria' },
  { id: 5, name: 'Mapa skarbów', price: 15, category: 'akcesoria' },
];

app.get('/api/products', (req, res) => {
  res.json(PRODUCTS);
});

app.listen(3000);
`, c`const express = require('express');
const app = express();

const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', price: 2.5, category: 'owoce' },
  { id: 2, name: 'Arbuz', price: 12, category: 'owoce' },
  { id: 3, name: 'Kapelusz maga', price: 49.99, category: 'stroje' },
  { id: 4, name: 'Ręcznik kąpielowy', price: 29, category: 'akcesoria' },
  { id: 5, name: 'Mapa skarbów', price: 15, category: 'akcesoria' },
];

app.get('/api/products', (req, res) => {
  const { q, category, maxPrice, sort } = req.query;
  let list = PRODUCTS;
  if (q) list = list.filter(p => p.name.toLowerCase().includes(q.toLowerCase()));
  if (category) list = list.filter(p => p.category === category);
  if (maxPrice) list = list.filter(p => p.price <= Number(maxPrice));
  if (sort === 'price') list = list.toSorted((a, b) => a.price - b.price);
  if (sort === '-price') list = list.toSorted((a, b) => b.price - a.price);
  res.set('X-Total-Count', String(list.length));
  res.json(list);
});

app.listen(3000);`, "const ids = r => (r.json || []).map(p => p.id).join(','); const a = await api.get('/api/products?q=MA'); if (ids(a) !== '1,3,5') return '«q=MA: produkty 1, 3, 5|q=MA: products 1, 3, 5»'; if (a.h('x-total-count') !== '3') return '«Nagłówek X-Total-Count: 3|The X-Total-Count header: 3»'; const b = await api.get('/api/products?category=akcesoria&sort=-price'); if (ids(b) !== '4,5') return '«category=akcesoria&sort=-price: 4, 5|category=akcesoria&sort=-price: 4, 5»'; const c = await api.get('/api/products?maxPrice=15&sort=price'); if (ids(c) !== '1,2,5') return '«maxPrice=15&sort=price: 1, 2, 5|maxPrice=15&sort=price: 1, 2, 5»'; const d = await api.get('/api/products'); if (ids(d) !== '1,2,3,4,5' || d.h('x-total-count') !== '5') return '«Bez filtrów: wszystkie produkty (5)|Without filters: all products (5)»';", T('Filtruj kolejno warunkami if; sortuj kopię (toSorted); res.set("X-Total-Count", String(list.length)).', 'Filter step by step with if conditions; sort a copy (toSorted); res.set("X-Total-Count", String(list.length)).')),
        BUG(3, c`const express = require('express');
const app = express();
app.get('/api/divide', (req, res) => {
  const a = Number(req.query.a), b = Number(req.query.b);
  if (b === 0) res.status(400).json({ error: 'Nie dziel przez zero' });
  res.json({ wynik: a / b });
});
app.listen(3000);`, 4, "if (b === 0) return res.status(400).json({ error: 'Nie dziel przez zero' });", T('Po wysłaniu odpowiedzi 400 kod biegnie dalej i próbuje wysłać drugą – w konsoli serwera pojawia się błąd „Cannot set headers after they are sent to the client”. Zakończ funkcję: return res.status(400)…', 'After sending the 400 response the code keeps going and tries to send a second one – the server console shows “Cannot set headers after they are sent to the client”. End the function: return res.status(400)…'), { kind: 'api', noerr: true, check: "const r = await api.get('/api/divide?a=1&b=0'); if (r.status !== 400) return 'status'; if (sess.out.some(o => /headers after they are sent/i.test(o.s))) return 'podwójna odpowiedź'; const o = await api.get('/api/divide?a=6&b=3'); if (o.json?.wynik !== 2) return 'wynik';" }),
      ]
    },
    {
      id: 'rest', title: T('REST API – CRUD', 'REST APIs – CRUD'),
      theory: T(`<p><b>REST</b> to styl projektowania API: dane to <b>zasoby</b> pod czytelnymi adresami (rzeczowniki w liczbie mnogiej), a operacje wyrażają <b>metody HTTP</b>:</p>
<table><tr><th>operacja (CRUD)</th><th>metoda i adres</th><th>typowa odpowiedź</th></tr>
<tr><td>lista</td><td><code>GET /api/posts</code></td><td>200 + tablica</td></tr>
<tr><td>jeden</td><td><code>GET /api/posts/7</code></td><td>200 + obiekt albo 404</td></tr>
<tr><td>Create – dodaj</td><td><code>POST /api/posts</code> + JSON w treści</td><td>201 + nowy obiekt</td></tr>
<tr><td>Update – zmień</td><td><code>PUT</code> (całość) / <code>PATCH</code> (część) <code>/api/posts/7</code></td><td>200 + obiekt</td></tr>
<tr><td>Delete – usuń</td><td><code>DELETE /api/posts/7</code></td><td>204 (bez treści)</td></tr></table>
<ul><li>treść JSON odczytasz w <code>req.body</code> dopiero po <code>app.use(express.json())</code>,</li>
<li>błędne dane klienta → <b>400</b> z opisem błędu; brak zasobu → <b>404</b>; brak logowania → 401, brak uprawnień → 403,</li>
<li>GET nie zmienia danych; GET, PUT i DELETE powtórzone dają ten sam efekt (są <b>idempotentne</b>), POST – nie (każde wywołanie tworzy nowy zasób),</li>
<li>trasy jednego zasobu grupujemy w <code>express.Router()</code> i podpinamy prefiksem: <code>app.use('/api/posts', postsRouter)</code>.</li></ul>`,
      `<p><b>REST</b> is an API design style: data are <b>resources</b> at readable addresses (plural nouns), and operations are expressed by <b>HTTP methods</b>:</p>
<table><tr><th>operation (CRUD)</th><th>method and address</th><th>typical response</th></tr>
<tr><td>list</td><td><code>GET /api/posts</code></td><td>200 + an array</td></tr>
<tr><td>one</td><td><code>GET /api/posts/7</code></td><td>200 + an object or 404</td></tr>
<tr><td>Create</td><td><code>POST /api/posts</code> + JSON in the body</td><td>201 + the new object</td></tr>
<tr><td>Update</td><td><code>PUT</code> (whole) / <code>PATCH</code> (part) <code>/api/posts/7</code></td><td>200 + the object</td></tr>
<tr><td>Delete</td><td><code>DELETE /api/posts/7</code></td><td>204 (no body)</td></tr></table>
<ul><li>you can read a JSON body in <code>req.body</code> only after <code>app.use(express.json())</code>,</li>
<li>bad client data → <b>400</b> with an error description; a missing resource → <b>404</b>; not logged in → 401, no permission → 403,</li>
<li>GET does not change data; GET, PUT and DELETE repeated give the same effect (they are <b>idempotent</b>), POST does not (every call creates a new resource),</li>
<li>routes of one resource are grouped in an <code>express.Router()</code> and mounted with a prefix: <code>app.use('/api/posts', postsRouter)</code>.</li></ul>`),
      ex: [
        EX({ 'server.js': c`const express = require('express');
const postsRouter = require('./routes/posts');
const app = express();
app.use(express.json());
app.use('/api/posts', postsRouter);
app.listen(3000, () => console.log('API: http://localhost:3000/api/posts'));`, 'routes/posts.js': c`const { Router } = require('express');
const router = Router();
let posts = [{ id: 1, title: 'Pływanie z pomarańczą', likes: 12 }];
let nextId = 2;

router.get('/', (req, res) => res.json(posts));
router.get('/:id', (req, res) => {
  const post = posts.find(p => p.id === Number(req.params.id));
  if (!post) return res.status(404).json({ error: 'Nie znaleziono posta' });
  res.json(post);
});
router.post('/', (req, res) => {
  const { title } = req.body;
  if (!title || !title.trim()) return res.status(400).json({ error: 'Pole title jest wymagane' });
  const post = { id: nextId++, title: title.trim(), likes: 0 };
  posts.push(post);
  res.status(201).json(post);
});
router.patch('/:id', (req, res) => {
  const post = posts.find(p => p.id === Number(req.params.id));
  if (!post) return res.status(404).json({ error: 'Nie znaleziono posta' });
  Object.assign(post, req.body);
  res.json(post);
});
router.delete('/:id', (req, res) => {
  posts = posts.filter(p => p.id !== Number(req.params.id));
  res.sendStatus(204);
});
module.exports = router;` }, T('Pełny CRUD w osobnym routerze. W Postmanie wyślij POST z treścią raw JSON {"title": "Nowy"}.', 'A full CRUD in a separate router. In Postman send a POST with a raw JSON body {"title": "New"}.'), { kind: 'api' }),
      ],
      tasks: [
        QZ(1, T('Którą metodą HTTP <b>dodajemy</b> nowy zasób do kolekcji <code>/api/posts</code>?', 'Which HTTP method <b>adds</b> a new resource to the <code>/api/posts</code> collection?'), ['POST', 'GET', 'DELETE', 'PUT /api/posts/new'], T('POST na adres kolekcji tworzy nowy element; serwer nadaje mu id.', 'A POST to the collection address creates a new item; the server assigns its id.')),
        FILL(1, T('Uzupełnij, aby serwer odczytywał treść JSON i odpowiadał statusem „utworzono”.', 'Fill in so that the server reads the JSON body and responds with the “created” status.'), c`const express = require('express');
const app = express();
app.use(express.___());
const notes = [];
app.post('/api/notes', (req, res) => {
  const note = { id: notes.length + 1, text: req.body.text };
  notes.push(note);
  res.status(___).json(note);
});
app.listen(3000);`, ['json', '201'], T('express.json() wypełnia req.body; 201 Created to odpowiedź na utworzenie zasobu.', 'express.json() fills req.body; 201 Created is the response to creating a resource.'), { kind: 'api', check: "const r = await api.post('/api/notes', { text: 'kup 🍊' }); if (r.status !== 201 || r.json?.text !== 'kup 🍊') return 'zła odpowiedź';" }),
        RQ(1, c`const express = require('express');
const app = express();
app.post('/api/echo', (req, res) => {
  res.json({ dostałem: req.body });
});
app.listen(3000);`, ['200 {}', '200 {"dostałem":{"fruit":"🍊"}}', '400 Bad Request', '500 TypeError'], T('Bez app.use(express.json()) treść nie jest odczytana – req.body to undefined, a res.json pomija pole z undefined, więc wychodzi pusty obiekt.', 'Without app.use(express.json()) the body is not parsed – req.body is undefined, and res.json skips a field with undefined, so the result is an empty object.'), "const r = await api.post('/api/echo', { fruit: '🍊' }); return r.status + ' ' + r.text;", { q: T('Co odpowie serwer na <code>POST /api/echo</code> z treścią JSON <code>{"fruit":"🍊"}</code>?', 'What will the server respond to <code>POST /api/echo</code> with the JSON body <code>{"fruit":"🍊"}</code>?') }),
        API(1, T('Dodaj do API trasę <code>POST /api/fruits</code>: przyjmuje JSON <code>{ "name": "…" }</code>, dodaje owoc do tablicy z nowym <code>id</code> (kolejna liczba) i odpowiada <b>201</b> z nowym obiektem. Trasa <code>GET /api/fruits</code> (gotowa) ma zwracać także dodane owoce.', 'Add the route <code>POST /api/fruits</code> to the API: it takes JSON <code>{ "name": "…" }</code>, adds the fruit to the array with a new <code>id</code> (the next number) and responds <b>201</b> with the new object. The ready <code>GET /api/fruits</code> route must also return the added fruits.'),
          c`const express = require('express');
const app = express();

const fruits = [{ id: 1, name: 'Pomarańcza' }];
app.get('/api/fruits', (req, res) => res.json(fruits));

app.listen(3000);
`, c`const express = require('express');
const app = express();
app.use(express.json());

const fruits = [{ id: 1, name: 'Pomarańcza' }];
app.get('/api/fruits', (req, res) => res.json(fruits));
app.post('/api/fruits', (req, res) => {
  const fruit = { id: fruits.length + 1, name: req.body.name };
  fruits.push(fruit);
  res.status(201).json(fruit);
});

app.listen(3000);`, "const r = await api.post('/api/fruits', { name: 'Arbuz' }); if (r.status !== 201) return '«POST ma odpowiedzieć 201 (res.status(201))|POST must respond 201 (res.status(201))»'; if (JSON.stringify(r.json) !== '{\"id\":2,\"name\":\"Arbuz\"}') return '«Odpowiedź: { id: 2, name: \"Arbuz\" } – czy jest express.json()?|Response: { id: 2, name: \"Arbuz\" } – is there express.json()?»'; await api.post('/api/fruits', { name: 'Kiwi' }); const l = await api.get('/api/fruits'); if (l.json.map(f => f.name).join(',') !== 'Pomarańcza,Arbuz,Kiwi') return '«GET ma zwrócić też dodane owoce|GET must also return the added fruits»';", T('app.use(express.json()); app.post(…, (req, res) => { …; res.status(201).json(fruit); })', 'app.use(express.json()); app.post(…, (req, res) => { …; res.status(201).json(fruit); })')),
        QZ(2, T('Klient chce zmienić <b>tylko</b> tytuł posta 7. Które żądanie najlepiej pasuje do REST?', 'A client wants to change <b>only</b> the title of post 7. Which request fits REST best?'), ['PATCH /api/posts/7 + { "title": "…" }', 'POST /api/posts/7/update', 'GET /api/posts/7?title=…', 'DELETE /api/posts/7 + POST /api/posts'], T('PATCH zmienia część zasobu; PUT zastępuje cały. Adres to rzeczownik, a operację mówi metoda.', 'PATCH changes part of a resource; PUT replaces the whole. The address is a noun, and the method says the operation.')),
        API(2, T('Dokończ CRUD notatek: <code>GET /api/notes/:id</code> (404 i <code>{ "error": "Nie znaleziono" }</code>, gdy brak), <code>PATCH /api/notes/:id</code> (zmienia podane pola, zwraca notatkę; 404 gdy brak) i <code>DELETE /api/notes/:id</code> (204 bez treści; 404 gdy brak).', 'Finish the notes CRUD: <code>GET /api/notes/:id</code> (404 and <code>{ "error": "Nie znaleziono" }</code> when missing), <code>PATCH /api/notes/:id</code> (changes the given fields, returns the note; 404 when missing) and <code>DELETE /api/notes/:id</code> (204 without a body; 404 when missing).'),
          c`const express = require('express');
const app = express();
app.use(express.json());

let notes = [
  { id: 1, text: 'Kupić pomarańcze', done: false },
  { id: 2, text: 'Popływać', done: true },
];

app.get('/api/notes', (req, res) => res.json(notes));

app.listen(3000);
`, c`const express = require('express');
const app = express();
app.use(express.json());

let notes = [
  { id: 1, text: 'Kupić pomarańcze', done: false },
  { id: 2, text: 'Popływać', done: true },
];
const find = id => notes.find(n => n.id === Number(id));
const notFound = res => res.status(404).json({ error: 'Nie znaleziono' });

app.get('/api/notes', (req, res) => res.json(notes));
app.get('/api/notes/:id', (req, res) => {
  const note = find(req.params.id);
  if (!note) return notFound(res);
  res.json(note);
});
app.patch('/api/notes/:id', (req, res) => {
  const note = find(req.params.id);
  if (!note) return notFound(res);
  Object.assign(note, req.body);
  res.json(note);
});
app.delete('/api/notes/:id', (req, res) => {
  if (!find(req.params.id)) return notFound(res);
  notes = notes.filter(n => n.id !== Number(req.params.id));
  res.sendStatus(204);
});

app.listen(3000);`, "const a = await api.get('/api/notes/2'); if (a.status !== 200 || a.json?.text !== 'Popływać') return '«GET /api/notes/2 → notatka Popływać|GET /api/notes/2 → the Popływać note»'; const b = await api.get('/api/notes/9'); if (b.status !== 404 || b.json?.error !== 'Nie znaleziono') return '«GET /api/notes/9 → 404 { error: \"Nie znaleziono\" }|GET /api/notes/9 → 404 { error: \"Nie znaleziono\" }»'; const c = await api.patch('/api/notes/1', { done: true }); if (c.status !== 200 || JSON.stringify(c.json) !== '{\"id\":1,\"text\":\"Kupić pomarańcze\",\"done\":true}') return '«PATCH /api/notes/1 { done: true } → zmieniona notatka|PATCH /api/notes/1 { done: true } → the changed note»'; const p9 = await api.patch('/api/notes/9', { done: true }); if (p9.status !== 404) return '«PATCH nieistniejącej → 404|PATCH of a missing one → 404»'; const d = await api.del('/api/notes/2'); if (d.status !== 204 || d.text !== '') return '«DELETE → 204 bez treści|DELETE → 204 without a body»'; const d2 = await api.del('/api/notes/2'); if (d2.status !== 404) return '«Ponowny DELETE → 404|A repeated DELETE → 404»'; const l = await api.get('/api/notes'); if (l.json.length !== 1) return '«Po usunięciu zostaje 1 notatka|After deleting 1 note remains»';", T('Pomocnicze find(id) i notFound(res); PATCH: Object.assign(note, req.body); DELETE: filter + res.sendStatus(204).', 'Helpers find(id) and notFound(res); PATCH: Object.assign(note, req.body); DELETE: filter + res.sendStatus(204).')),
        BUG(2, c`const express = require('express');
const app = express();
app.use(express.json());
const users = [];
app.post('/api/users', (req, res) => {
  const { login, email } = req.body;
  if (!login) res.status(400);
  users.push({ login, email });
  res.status(201).json({ login, email });
});
app.listen(3000);`, 6, "if (!login) return res.status(400).json({ error: 'Pole login jest wymagane' });", T('Walidacja ustawia status 400, ale nie kończy obsługi – użytkownik bez loginu i tak trafia do bazy, a odpowiedź to 201. Zwróć od razu odpowiedź z błędem.', 'The validation sets status 400 but does not end the handler – a user without a login still gets saved, and the response is 201. Return an error response immediately.'), { kind: 'api', noerr: true, check: "const r = await api.post('/api/users', { email: 'x@k.pl' }); if (r.status !== 400) return 'brak 400'; const ok = await api.post('/api/users', { login: 'kapi' }); if (ok.status !== 201) return 'brak 201';" }),
        RQ(2, c`const express = require('express');
const app = express();
app.use(express.json());
let items = ['🍊', '🍉', '🥝'];
app.delete('/api/items/:i', (req, res) => {
  items.splice(Number(req.params.i), 1);
  res.json(items);
});
app.listen(3000);`, ['200 ["🍉"]', '200 ["🍉","🥝"]', '200 ["🍊","🥝"]', '204 '], T('Usuwanie po indeksie nie jest idempotentne: pierwszy DELETE /0 usuwa 🍊 (zostaje [🍉, 🥝]), a potem DELETE /1 usuwa 🥝, więc zostaje [🍉]. W REST używaj stałych id zamiast indeksów', 'Deleting by index is not idempotent: the first DELETE /0 removes 🍊 giving [🍉, 🥝], then DELETE /1 removes 🥝 giving [🍉]. Use stable ids instead of indexes in REST.'), "await api.del('/api/items/0'); const r = await api.del('/api/items/1'); return r.status + ' ' + r.text;", { q: T('Co odpowie serwer na drugie z żądań: <code>DELETE /api/items/0</code>, a potem <code>DELETE /api/items/1</code>?', 'What will the server respond to the second of the requests: <code>DELETE /api/items/0</code> and then <code>DELETE /api/items/1</code>?') }),
        RQ(3, { 'server.js': c`const express = require('express');
const app = express();
app.use('/api/v1', require('./routes/fruits'));
app.listen(3000);`, 'routes/fruits.js': c`const router = require('express').Router();
router.get('/fruits', (req, res) => res.json({ path: req.path, url: req.originalUrl, base: req.baseUrl }));
module.exports = router;` }, ['200 {"path":"/fruits","url":"/api/v1/fruits?x=1","base":"/api/v1"}', '200 {"path":"/api/v1/fruits","url":"/api/v1/fruits","base":""}', '404 Cannot GET /api/v1/fruits', '200 {"path":"/fruits","url":"/fruits","base":"/api/v1"}'], T('Router podpięty pod /api/v1 widzi ścieżkę względną (req.path), a pełny adres jest w req.originalUrl.', 'A router mounted at /api/v1 sees the relative path (req.path), while the full address is in req.originalUrl.'), "const r = await api.get('/api/v1/fruits?x=1'); return r.status + ' ' + r.text;", { q: T('Co odpowie serwer na <code>GET /api/v1/fruits?x=1</code>?', 'What will the server respond to <code>GET /api/v1/fruits?x=1</code>?') }),
        API(3, T('API z walidacją i routerem: w pliku <code>routes/tasks.js</code> napisz <code>Router</code> z <code>GET /</code> (lista) i <code>POST /</code>. POST przyjmuje <code>{ title, priority }</code>: <code>title</code> to niepusty tekst do 60 znaków, <code>priority</code> jedno z <code>low</code>, <code>normal</code>, <code>high</code> (domyślnie <code>normal</code>). Błędy: 400 i <code>{ "errors": [...] }</code> z komunikatami <code>title: wymagany</code>, <code>title: max 60 znaków</code>, <code>priority: niepoprawny</code>. Sukces: 201 z <code>{ id, title, priority }</code>. Podepnij router w <code>server.js</code> pod <code>/api/tasks</code>.', 'An API with validation and a router: in <code>routes/tasks.js</code> write a <code>Router</code> with <code>GET /</code> (a list) and <code>POST /</code>. POST takes <code>{ title, priority }</code>: <code>title</code> is a non-empty string up to 60 characters, <code>priority</code> one of <code>low</code>, <code>normal</code>, <code>high</code> (<code>normal</code> by default). Errors: 400 and <code>{ "errors": [...] }</code> with the messages <code>title: wymagany</code>, <code>title: max 60 znaków</code>, <code>priority: niepoprawny</code>. Success: 201 with <code>{ id, title, priority }</code>. Mount the router in <code>server.js</code> at <code>/api/tasks</code>.'),
          { 'server.js': c`const express = require('express');
const app = express();
app.use(express.json());

app.listen(3000);
`, 'routes/tasks.js': c`const { Router } = require('express');
const router = Router();

module.exports = router;
` }, { 'server.js': c`const express = require('express');
const app = express();
app.use(express.json());
app.use('/api/tasks', require('./routes/tasks'));
app.listen(3000);
`, 'routes/tasks.js': c`const { Router } = require('express');
const router = Router();
const tasks = [];
const PRIORITIES = ['low', 'normal', 'high'];

router.get('/', (req, res) => res.json(tasks));
router.post('/', (req, res) => {
  const { title, priority = 'normal' } = req.body;
  const errors = [];
  if (typeof title !== 'string' || !title.trim()) errors.push('title: wymagany');
  else if (title.trim().length > 60) errors.push('title: max 60 znaków');
  if (!PRIORITIES.includes(priority)) errors.push('priority: niepoprawny');
  if (errors.length) return res.status(400).json({ errors });
  const task = { id: tasks.length + 1, title: title.trim(), priority };
  tasks.push(task);
  res.status(201).json(task);
});

module.exports = router;
` }, "const e1 = await api.post('/api/tasks', { priority: 'max' }); if (e1.status !== 400 || JSON.stringify(e1.json) !== '{\"errors\":[\"title: wymagany\",\"priority: niepoprawny\"]}') return '«{ priority: \"max\" } → 400 { errors: [\"title: wymagany\", \"priority: niepoprawny\"] }|{ priority: \"max\" } → 400 { errors: [\"title: wymagany\", \"priority: niepoprawny\"] }»'; const e2 = await api.post('/api/tasks', { title: 'x'.repeat(61) }); if (e2.status !== 400 || JSON.stringify(e2.json) !== '{\"errors\":[\"title: max 60 znaków\"]}') return '«61 znaków → 400 title: max 60 znaków|61 characters → 400 title: max 60 znaków»'; const ok = await api.post('/api/tasks', { title: 'Nakarmić Kapi' }); if (ok.status !== 201 || JSON.stringify(ok.json) !== '{\"id\":1,\"title\":\"Nakarmić Kapi\",\"priority\":\"normal\"}') return '«Poprawne → 201 { id: 1, title: \"Nakarmić Kapi\", priority: \"normal\" }|Valid → 201 { id: 1, title: \"Nakarmić Kapi\", priority: \"normal\" }»'; await api.post('/api/tasks', { title: 'Pływać', priority: 'high' }); const l = await api.get('/api/tasks'); if ((l.json || []).length !== 2) return '«GET /api/tasks → 2 zadania|GET /api/tasks → 2 tasks»';", T('Zbieraj błędy do tablicy; jeśli niepusta – 400 { errors }. W server.js: app.use("/api/tasks", require("./routes/tasks")).', 'Collect errors into an array; if non-empty – 400 { errors }. In server.js: app.use("/api/tasks", require("./routes/tasks")).'), { file: 'routes/tasks.js' }),
        QZ(3, T('Które z tych żądań <b>nie</b> jest idempotentne (powtórzone daje inny efekt)?', 'Which of these requests is <b>not</b> idempotent (repeating it gives a different effect)?'), ['POST /api/orders', 'GET /api/orders/5', 'PUT /api/orders/5', 'DELETE /api/orders/5'], T('Każdy POST tworzy nowe zamówienie. Dlatego przy POST trzeba uważać na podwójne kliknięcia (np. blokować przycisk).', 'Every POST creates a new order. That is why POST needs care with double clicks (e.g. disabling the button).')),
      ]
    },
    {
      id: 'postman', title: T('Testowanie API w Postmanie', 'Testing APIs in Postman'),
      theory: T(`<p><b>Postman</b> to narzędzie do wysyłania żądań HTTP i testowania API bez pisania frontendu. W KapiPaście panel Postmana jest wbudowany obok kodu serwera.</p>
<ul><li><b>żądanie</b>: metoda (GET, POST…), adres URL, zakładka <b>Params</b> (zapytanie <code>?a=1</code>), <b>Headers</b> (np. <code>Authorization: Bearer …</code>), <b>Body</b> → <code>raw</code> → <code>JSON</code> (Postman sam doda <code>Content-Type: application/json</code>),</li>
<li><b>odpowiedź</b>: status, czas, rozmiar, nagłówki i treść (widok Pretty / Raw),</li>
<li><b>kolekcje</b> – zapisane, pogrupowane żądania (np. „KapiAPI – posty”) do ponownego użycia i udostępnienia zespołowi,</li>
<li><b>zmienne środowiskowe</b> – <code>{{baseUrl}}/api/posts</code>, gdzie <code>baseUrl</code> to w środowisku „local” <code>http://localhost:3000</code>, a w „prod” adres serwera,</li>
<li><b>testy</b> (zakładka Scripts → Post-response) w JavaScripcie: <code>pm.test('status 201', () =&gt; pm.response.to.have.status(201));</code> – uruchamiane dla całej kolekcji przez <i>Collection Runner</i>,</li>
<li>ciasteczka sesji Postman zapamiętuje jak przeglądarka – po zalogowaniu kolejne żądania wysyłają cookie.</li></ul>
<p>Ten sam test z wiersza poleceń: <code>curl -X POST http://localhost:3000/api/posts -H "Content-Type: application/json" -d "{\\"title\\":\\"Hej\\"}"</code>.</p>`,
      `<p><b>Postman</b> is a tool for sending HTTP requests and testing APIs without writing a frontend. In KapiPasta the Postman panel is built in next to the server code.</p>
<ul><li><b>a request</b>: the method (GET, POST…), the URL, the <b>Params</b> tab (the <code>?a=1</code> query), <b>Headers</b> (e.g. <code>Authorization: Bearer …</code>), <b>Body</b> → <code>raw</code> → <code>JSON</code> (Postman adds <code>Content-Type: application/json</code> itself),</li>
<li><b>the response</b>: status, time, size, headers and body (Pretty / Raw view),</li>
<li><b>collections</b> – saved, grouped requests (e.g. “KapiAPI – posts”) for reuse and sharing with the team,</li>
<li><b>environment variables</b> – <code>{{baseUrl}}/api/posts</code>, where <code>baseUrl</code> is <code>http://localhost:3000</code> in the “local” environment and the server address in “prod”,</li>
<li><b>tests</b> (the Scripts → Post-response tab) in JavaScript: <code>pm.test('status 201', () =&gt; pm.response.to.have.status(201));</code> – run for a whole collection with the <i>Collection Runner</i>,</li>
<li>Postman remembers session cookies like a browser – after logging in, later requests send the cookie.</li></ul>
<p>The same test from the command line: <code>curl -X POST http://localhost:3000/api/posts -H "Content-Type: application/json" -d "{\\"title\\":\\"Hi\\"}"</code>.</p>`),
      ex: [
        EX(c`const express = require('express');
const app = express();
app.use(express.json());

// Spróbuj w panelu Postman:
// 1) GET  /api/whoami             – zobacz nagłówki, które wysyła Postman
// 2) GET  /api/secret             – 401 bez nagłówka
// 3) GET  /api/secret + nagłówek Authorization: Bearer kapi123
// 4) POST /api/echo  + Body raw JSON { "fruit": "🍊" }
app.get('/api/whoami', (req, res) => res.json({ userAgent: req.get('user-agent'), accept: req.get('accept') || null }));
app.get('/api/secret', (req, res) => {
  if (req.get('authorization') !== 'Bearer kapi123') return res.status(401).json({ error: 'Podaj token' });
  res.json({ secret: 'Kapi lubi gorące źródła ♨️' });
});
app.post('/api/echo', (req, res) => res.status(201).set('X-Kapi', 'yes').json({ got: req.body, type: req.get('content-type') }));

app.listen(3000, () => console.log('Gotowe – otwórz panel Postman'));`, T('Serwer do ćwiczeń z Postmanem: nagłówki, autoryzacja, treść JSON i własne nagłówki odpowiedzi.', 'A server to practise Postman with: headers, authorisation, a JSON body and custom response headers.'), { kind: 'api' }),
      ],
      tasks: [
        QZ(1, T('W Postmanie chcesz wysłać do API obiekt JSON w treści żądania POST. Gdzie go wpisać?', 'In Postman you want to send a JSON object in the body of a POST request. Where do you type it?'), [T('Body → raw → JSON', 'Body → raw → JSON'), T('Params', 'Params'), T('Headers → Accept', 'Headers → Accept'), T('W adresie URL po #', 'In the URL after #')], T('Params to zapytanie w adresie (?a=1); treść żądania wpisujemy w zakładce Body.', 'Params are the query in the URL (?a=1); the request body goes into the Body tab.')),
        QZ(1, T('Do czego służą <b>zmienne środowiskowe</b> w Postmanie, np. <code>{{baseUrl}}</code>?', 'What are <b>environment variables</b> in Postman for, e.g. <code>{{baseUrl}}</code>?'), [T('Do przełączania tych samych żądań między serwerami (lokalny, testowy, produkcyjny)', 'To switch the same requests between servers (local, test, production)'), T('Do szyfrowania odpowiedzi', 'To encrypt responses'), T('Do zmiany języka Postmana', 'To change Postman\'s language'), T('Do ustawiania zmiennych w kodzie serwera', 'To set variables in the server code')], T('Zmieniasz środowisko, a adresy w kolekcji same się podmieniają.', 'You switch the environment, and the addresses in the collection change automatically.')),
        API(1, T('Przygotuj serwer do testów w Postmanie: <code>GET /api/ping</code> ma odpowiadać <code>{ "pong": true, "time": T }</code>, gdzie <code>T</code> to liczba (<code>Date.now()</code>), oraz dodawać nagłówek <code>X-Powered-By-Kapi: 1</code>. Wyślij żądanie w panelu Postman i obejrzyj nagłówki odpowiedzi.', 'Prepare a server for testing in Postman: <code>GET /api/ping</code> must answer <code>{ "pong": true, "time": T }</code>, where <code>T</code> is a number (<code>Date.now()</code>), and add the header <code>X-Powered-By-Kapi: 1</code>. Send the request in the Postman panel and look at the response headers.'),
          c`const express = require('express');
const app = express();

app.listen(3000);
`, c`const express = require('express');
const app = express();

app.get('/api/ping', (req, res) => {
  res.set('X-Powered-By-Kapi', '1');
  res.json({ pong: true, time: Date.now() });
});

app.listen(3000);`, "const r = await api.get('/api/ping'); if (r.status !== 200 || r.json?.pong !== true || typeof r.json?.time !== 'number') return '«Odpowiedź: { pong: true, time: liczba }|Response: { pong: true, time: a number }»'; if (r.h('x-powered-by-kapi') !== '1') return '«Brak nagłówka X-Powered-By-Kapi: 1 (res.set)|Missing header X-Powered-By-Kapi: 1 (res.set)»';", T('res.set("X-Powered-By-Kapi", "1"); res.json({ pong: true, time: Date.now() });', 'res.set("X-Powered-By-Kapi", "1"); res.json({ pong: true, time: Date.now() });')),
        RQ(1, c`const express = require('express');
const app = express();
app.get('/api/hello', (req, res) => {
  const lang = req.get('accept-language') || 'pl';
  res.send(lang.startsWith('en') ? 'Hello!' : 'Cześć!');
});
app.listen(3000);`, ['200 Hello!', '200 Cześć!', '406 Not Acceptable', '200 en-GB'], T('W Postmanie w zakładce Headers dodano Accept-Language: en-GB – serwer czyta go przez req.get().', 'In Postman the header Accept-Language: en-GB was added in the Headers tab – the server reads it with req.get().'), "const r = await api.get('/api/hello', { headers: { 'Accept-Language': 'en-GB' } }); return r.status + ' ' + r.text;", { q: T('W Postmanie wysyłasz <code>GET /api/hello</code> z nagłówkiem <code>Accept-Language: en-GB</code>. Co odpowie serwer?', 'In Postman you send <code>GET /api/hello</code> with the header <code>Accept-Language: en-GB</code>. What will the server respond?') }),
        QZ(2, T('Który test Postmana (Scripts → Post-response) sprawdza, że API odpowiedziało statusem 201?', 'Which Postman test (Scripts → Post-response) checks that the API responded with status 201?'), ["pm.test('utworzono', () => pm.response.to.have.status(201));", 'console.assert(status == 201)', "pm.request.status = 201;", "expect(201).toBe(pm)"], T('pm.test(nazwa, funkcja) + asercje pm.response.to.have.status / pm.expect(pm.response.json().id).to.be.a("number").', 'pm.test(name, function) + assertions pm.response.to.have.status / pm.expect(pm.response.json().id).to.be.a("number").')),
        API(2, T('Endpoint chroniony tokenem: <code>GET /api/profile</code> zwraca <code>{ "login": "kapi", "level": 7 }</code> tylko z nagłówkiem <code>Authorization: Bearer kapi-token</code>. Bez nagłówka – 401 i <code>{ "error": "Brak tokenu" }</code>; z innym tokenem – 403 i <code>{ "error": "Zły token" }</code>. Przetestuj trzy przypadki w Postmanie (zakładka Headers lub Authorization → Bearer Token).', 'A token-protected endpoint: <code>GET /api/profile</code> returns <code>{ "login": "kapi", "level": 7 }</code> only with the header <code>Authorization: Bearer kapi-token</code>. Without the header – 401 and <code>{ "error": "Brak tokenu" }</code>; with another token – 403 and <code>{ "error": "Zły token" }</code>. Test the three cases in Postman (the Headers tab or Authorization → Bearer Token).'),
          c`const express = require('express');
const app = express();

app.get('/api/profile', (req, res) => {
  res.json({ login: 'kapi', level: 7 });
});

app.listen(3000);
`, c`const express = require('express');
const app = express();

app.get('/api/profile', (req, res) => {
  const auth = req.get('authorization');
  if (!auth) return res.status(401).json({ error: 'Brak tokenu' });
  if (auth !== 'Bearer kapi-token') return res.status(403).json({ error: 'Zły token' });
  res.json({ login: 'kapi', level: 7 });
});

app.listen(3000);`, "const a = await api.get('/api/profile'); if (a.status !== 401 || a.json?.error !== 'Brak tokenu') return '«Bez nagłówka: 401 { error: \"Brak tokenu\" }|Without the header: 401 { error: \"Brak tokenu\" }»'; const b = await api.get('/api/profile', { headers: { Authorization: 'Bearer zly' } }); if (b.status !== 403 || b.json?.error !== 'Zły token') return '«Zły token: 403 { error: \"Zły token\" }|A wrong token: 403 { error: \"Zły token\" }»'; const c = await api.get('/api/profile', { headers: { Authorization: 'Bearer kapi-token' } }); if (c.status !== 200 || c.json?.login !== 'kapi') return '«Dobry token: 200 i profil|The right token: 200 and the profile»';", T('const auth = req.get("authorization"); kolejno sprawdź brak (401) i zły token (403).', 'const auth = req.get("authorization"); check the missing one (401) and the wrong token (403) in turn.')),
        RQ(2, c`const express = require('express');
const app = express();
app.use(express.json());
app.post('/api/order', (req, res) => {
  res.json({ type: typeof req.body, qty: req.body?.qty ?? null });
});
app.listen(3000);`, ['200 {"type":"undefined","qty":null}', '200 {"type":"object","qty":2}', '200 {"type":"string","qty":null}', '400 Bad Request'], T('Wybrano Body → raw → Text, więc Content-Type to text/plain – express.json() go pomija i req.body zostaje undefined. W Postmanie trzeba wybrać JSON.', 'Body → raw → Text was chosen, so the Content-Type is text/plain – express.json() skips it and req.body stays undefined. In Postman you must choose JSON.'), "const r = await api.post('/api/order', '{\"qty\": 2}', { headers: { 'Content-Type': 'text/plain' } }); return r.status + ' ' + r.text;", { q: T('W Postmanie wysyłasz <code>POST /api/order</code> z treścią <code>{"qty": 2}</code>, ale wybrałeś Body → raw → <b>Text</b> zamiast JSON. Co odpowie serwer?', 'In Postman you send <code>POST /api/order</code> with the body <code>{"qty": 2}</code>, but you chose Body → raw → <b>Text</b> instead of JSON. What will the server respond?') }),
        BUG(2, c`const express = require('express');
const app = express();
app.use(express.json());
app.post('/api/login', (req, res) => {
  const { login, password } = req.query;
  if (login === 'kapi' && password === 'pomarancza') return res.json({ ok: true });
  res.status(401).json({ ok: false });
});
app.listen(3000);`, 4, 'const { login, password } = req.body;', T('Dane logowania przychodzą w treści JSON (Body w Postmanie), a kod czyta je z zapytania (req.query) – zawsze 401. Hasło nie powinno zresztą trafiać do adresu URL (zostaje w logach i historii).', 'The login data arrives in the JSON body (Body in Postman), but the code reads it from the query (req.query) – always 401. A password should not go into the URL anyway (it stays in logs and history).'), { kind: 'api', noerr: true, check: "const r = await api.post('/api/login', { login: 'kapi', password: 'pomarancza' }); if (r.status !== 200) return '401';" }),
        API(3, T('Sesja jak w Postmanie (cookies): <code>POST /api/login</code> z <code>{ "login": "kapi" }</code> ustawia ciasteczko <code>user=kapi</code> (<code>httpOnly</code>) i odpowiada <code>{ "ok": true }</code>; <code>GET /api/me</code> czyta ciasteczko (użyj <code>cookie-parser</code>) i zwraca <code>{ "user": "kapi" }</code> albo 401 <code>{ "error": "Zaloguj się" }</code>; <code>POST /api/logout</code> usuwa ciasteczko. Postman (i panel) pamięta ciasteczka między żądaniami.', 'A session like in Postman (cookies): <code>POST /api/login</code> with <code>{ "login": "kapi" }</code> sets the cookie <code>user=kapi</code> (<code>httpOnly</code>) and answers <code>{ "ok": true }</code>; <code>GET /api/me</code> reads the cookie (use <code>cookie-parser</code>) and returns <code>{ "user": "kapi" }</code> or 401 <code>{ "error": "Zaloguj się" }</code>; <code>POST /api/logout</code> clears the cookie. Postman (and the panel) remembers cookies between requests.'),
          c`const express = require('express');
const cookieParser = require('cookie-parser');
const app = express();
app.use(express.json());

app.listen(3000);
`, c`const express = require('express');
const cookieParser = require('cookie-parser');
const app = express();
app.use(express.json());
app.use(cookieParser());

app.post('/api/login', (req, res) => {
  res.cookie('user', req.body.login, { httpOnly: true });
  res.json({ ok: true });
});
app.get('/api/me', (req, res) => {
  if (!req.cookies.user) return res.status(401).json({ error: 'Zaloguj się' });
  res.json({ user: req.cookies.user });
});
app.post('/api/logout', (req, res) => {
  res.clearCookie('user');
  res.json({ ok: true });
});

app.listen(3000);`, "const a = await api.get('/api/me'); if (a.status !== 401 || a.json?.error !== 'Zaloguj się') return '«Przed logowaniem /api/me → 401|Before logging in /api/me → 401»'; const l = await api.post('/api/login', { login: 'kapi' }); const sc = l.h('set-cookie') || ''; if (!/user=kapi/.test(sc) || !/HttpOnly/i.test(sc)) return '«Logowanie ma ustawić ciasteczko user=kapi z HttpOnly|Login must set the cookie user=kapi with HttpOnly»'; const m = await api.get('/api/me'); if (m.status !== 200 || m.json?.user !== 'kapi') return '«Po logowaniu /api/me → { user: \"kapi\" } (cookie-parser)|After login /api/me → { user: \"kapi\" } (cookie-parser)»'; await api.post('/api/logout'); const z = await api.get('/api/me'); if (z.status !== 401) return '«Po wylogowaniu /api/me → 401 (res.clearCookie)|After logout /api/me → 401 (res.clearCookie)»';", T('app.use(cookieParser()); res.cookie("user", login, { httpOnly: true }); req.cookies.user; res.clearCookie("user").', 'app.use(cookieParser()); res.cookie("user", login, { httpOnly: true }); req.cookies.user; res.clearCookie("user").')),
        QZ(3, T('Masz w Postmanie kolekcję 20 żądań z testami. Jak uruchomić je wszystkie po kolei i zobaczyć raport?', 'You have a Postman collection of 20 requests with tests. How do you run them all in turn and see a report?'), [T('Collection Runner (Run collection) albo z wiersza poleceń przez Newman / Postman CLI', 'The Collection Runner (Run collection) or from the command line with Newman / the Postman CLI'), T('Kliknąć Send 20 razy i liczyć zielone statusy', 'Click Send 20 times and count the green statuses'), T('Eksportować kolekcję do PDF', 'Export the collection to PDF'), T('Nie da się – testy działają tylko pojedynczo', 'You cannot – tests only run one at a time')], T('Uruchamianie z CLI pozwala testować API automatycznie, np. w GitHub Actions.', 'Running from the CLI lets you test an API automatically, e.g. in GitHub Actions.')),
      ]
    },
    {
      id: 'middleware', title: T('Middleware i obsługa błędów', 'Middleware and error handling'),
      theory: T(`<p><b>Middleware</b> to funkcja <code>(req, res, next)</code>, przez którą przechodzi żądanie, zanim trafi do trasy. Może coś dodać do <code>req</code>, odpowiedzieć sama (np. 401) albo przekazać żądanie dalej przez <code>next()</code>:</p>
<pre>// logger – dla każdego żądania
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();                                   // bez next() żądanie „zawiśnie”
});
// strażnik – tylko dla wybranych tras
function requireAuth(req, res, next) {
  if (req.get('authorization') !== 'Bearer kapi') return res.status(401).json({ error: 'Brak dostępu' });
  req.user = { login: 'kapi' };
  next();
}
app.get('/api/admin', requireAuth, (req, res) => res.json({ hello: req.user.login }));
// 404 – na końcu, gdy nic nie pasowało
app.use((req, res) => res.status(404).json({ error: 'Nie ma takiej trasy' }));
// obsługa błędów – CZTERY parametry, zawsze na samym końcu
app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.message }));</pre>
<ul><li>kolejność <code>app.use</code> ma znaczenie – middleware działa tylko dla tras zarejestrowanych <b>po</b> nim,</li>
<li>gotowe middleware: <code>express.json()</code>, <code>express.static()</code>, <code>cors()</code> (zezwala frontendowi z innego portu), <code>cookie-parser</code>, <code>express-session</code>,</li>
<li>błąd rzucony w trasie (także w funkcji <code>async</code> w Express 5) albo <code>next(err)</code> trafia do obsługi błędów.</li></ul>`,
      `<p><b>Middleware</b> is a function <code>(req, res, next)</code> that a request passes through before reaching a route. It can add something to <code>req</code>, respond itself (e.g. 401) or pass the request on with <code>next()</code>:</p>
<pre>// a logger – for every request
app.use((req, res, next) => {
  console.log(req.method, req.url);
  next();                                   // without next() the request “hangs”
});
// a guard – only for selected routes
function requireAuth(req, res, next) {
  if (req.get('authorization') !== 'Bearer kapi') return res.status(401).json({ error: 'No access' });
  req.user = { login: 'kapi' };
  next();
}
app.get('/api/admin', requireAuth, (req, res) => res.json({ hello: req.user.login }));
// 404 – at the end, when nothing matched
app.use((req, res) => res.status(404).json({ error: 'No such route' }));
// error handling – FOUR parameters, always at the very end
app.use((err, req, res, next) => res.status(err.status || 500).json({ error: err.message }));</pre>
<ul><li>the order of <code>app.use</code> matters – middleware works only for routes registered <b>after</b> it,</li>
<li>ready-made middleware: <code>express.json()</code>, <code>express.static()</code>, <code>cors()</code> (allows a frontend from another port), <code>cookie-parser</code>, <code>express-session</code>,</li>
<li>an error thrown in a route (also in an <code>async</code> function in Express 5) or <code>next(err)</code> goes to the error handler.</li></ul>`),
      ex: [
        EX(c`const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));   // frontend Vite
app.use(express.json());
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => console.log(\`\${req.method} \${req.originalUrl} → \${res.statusCode} (\${Date.now() - start} ms)\`));
  next();
});

const requireKey = (req, res, next) =>
  req.get('x-api-key') === 'kapi' ? next() : res.status(401).json({ error: 'Brak klucza API' });

app.get('/api/public', (req, res) => res.json({ msg: 'dla wszystkich' }));
app.get('/api/private', requireKey, (req, res) => res.json({ msg: 'tajne 🍊' }));
app.get('/api/boom', async () => { throw new Error('Coś wybuchło'); });

app.use((req, res) => res.status(404).json({ error: 'Nie ma trasy ' + req.originalUrl }));
app.use((err, req, res, next) => {
  console.error('Błąd:', err.message);
  res.status(500).json({ error: 'Błąd serwera' });
});

app.listen(3000);`, T('Łańcuch: CORS → JSON → logger → trasa (opcjonalnie strażnik) → 404 → obsługa błędów.', 'The chain: CORS → JSON → logger → the route (optionally a guard) → 404 → error handling.'), { kind: 'api', scene: { s: 'pipe', steps: ['cors', 'express.json', 'logger', 'requireKey', 'trasa', 'błędy'] } }),
      ],
      tasks: [
        QZ(1, T('Co musi zrobić middleware, który <b>nie</b> wysyła odpowiedzi?', 'What must a middleware that does <b>not</b> send a response do?'), [T('Wywołać next(), by przekazać żądanie dalej', 'Call next() to pass the request on'), T('Zwrócić true', 'Return true'), T('Wywołać app.listen()', 'Call app.listen()'), T('Nic – Express sam przejdzie dalej', 'Nothing – Express moves on by itself')], T('Bez next() i bez odpowiedzi żądanie wisi, aż klient przerwie połączenie.', 'Without next() and without a response the request hangs until the client gives up.')),
        RQ(1, c`const express = require('express');
const app = express();
app.use((req, res, next) => {
  req.kapi = '🦫';
  next();
});
app.get('/api/who', (req, res) => res.send('To ' + req.kapi));
app.use((req, res) => res.status(404).send('Brak: ' + req.path));
app.listen(3000);`, ['404 Brak: /api/kto', '200 To 🦫', '404 Cannot GET /api/kto', '200 To undefined'], T('Middleware działa dla każdego żądania, ale /api/kto nie pasuje do żadnej trasy – trafia do własnej obsługi 404.', 'The middleware runs for every request, but /api/kto matches no route – it reaches the custom 404 handler.'), R_('/api/kto'), { q: T('Co odpowie serwer na <code>GET /api/kto</code>?', 'What will the server respond to <code>GET /api/kto</code>?') }),
        API(1, T('Dodaj middleware-logger, który dla każdego żądania wypisuje w konsoli serwera <code>METODA ŚCIEŻKA</code> (np. <code>GET /api/a</code>) i przekazuje je dalej. Trasy są gotowe.', 'Add a logger middleware that prints <code>METHOD PATH</code> (e.g. <code>GET /api/a</code>) to the server console for every request and passes it on. The routes are ready.'),
          c`const express = require('express');
const app = express();

app.get('/api/a', (req, res) => res.send('A'));
app.post('/api/b', (req, res) => res.send('B'));

app.listen(3000);
`, c`const express = require('express');
const app = express();

app.use((req, res, next) => {
  console.log(req.method + ' ' + req.path);
  next();
});
app.get('/api/a', (req, res) => res.send('A'));
app.post('/api/b', (req, res) => res.send('B'));

app.listen(3000);`, "const a = await api.get('/api/a'); const b = await api.post('/api/b'); if (a.text !== 'A' || b.text !== 'B') return '«Trasy mają dalej działać – wywołaj next()|The routes must still work – call next()»'; const l = out(); if (!/GET \\/api\\/a/.test(l) || !/POST \\/api\\/b/.test(l)) return '«W konsoli: GET /api/a i POST /api/b|In the console: GET /api/a and POST /api/b»';", T('app.use((req, res, next) => { console.log(req.method + " " + req.path); next(); }); – przed trasami.', 'app.use((req, res, next) => { console.log(req.method + " " + req.path); next(); }); – before the routes.')),
        RQ(2, c`const express = require('express');
const app = express();
app.get('/api/open', (req, res) => res.send('otwarte'));
app.use((req, res, next) => {
  if (req.get('x-key') !== 'kapi') return res.status(401).send('stop');
  next();
});
app.get('/api/closed', (req, res) => res.send('zamknięte'));
app.listen(3000);`, ['200 otwarte | 401 stop', '401 stop | 401 stop', '200 otwarte | 200 zamknięte', '401 stop | 200 zamknięte'], T('Middleware dotyczy tylko tras zarejestrowanych po nim: /api/open odpowiada przed strażnikiem, /api/closed – za nim.', 'A middleware applies only to routes registered after it: /api/open answers before the guard, /api/closed – after it.'), "const a = await api.get('/api/open'); const b = await api.get('/api/closed'); return a.status + ' ' + a.text + ' | ' + b.status + ' ' + b.text;", { q: T('Co odpowie serwer na <code>GET /api/open</code> i <code>GET /api/closed</code> (oba bez nagłówka <code>x-key</code>)?', 'What will the server respond to <code>GET /api/open</code> and <code>GET /api/closed</code> (both without the <code>x-key</code> header)?') }),
        API(2, T('Napisz middleware <code>requireAdmin</code>: sprawdza nagłówek <code>X-Role</code>; dla <code>admin</code> przepuszcza (i ustawia <code>req.role</code>), w przeciwnym razie odpowiada 403 <code>{ "error": "Tylko admin" }</code>. Użyj go <b>tylko</b> dla <code>DELETE /api/posts/:id</code> – <code>GET /api/posts</code> ma być publiczny.', 'Write a <code>requireAdmin</code> middleware: it checks the <code>X-Role</code> header; for <code>admin</code> it lets the request through (and sets <code>req.role</code>), otherwise it answers 403 <code>{ "error": "Tylko admin" }</code>. Use it <b>only</b> for <code>DELETE /api/posts/:id</code> – <code>GET /api/posts</code> must stay public.'),
          c`const express = require('express');
const app = express();
let posts = [{ id: 1, title: 'A' }, { id: 2, title: 'B' }];

app.get('/api/posts', (req, res) => res.json(posts));
app.delete('/api/posts/:id', (req, res) => {
  posts = posts.filter(p => p.id !== Number(req.params.id));
  res.sendStatus(204);
});

app.listen(3000);
`, c`const express = require('express');
const app = express();
let posts = [{ id: 1, title: 'A' }, { id: 2, title: 'B' }];

function requireAdmin(req, res, next) {
  if (req.get('x-role') !== 'admin') return res.status(403).json({ error: 'Tylko admin' });
  req.role = 'admin';
  next();
}

app.get('/api/posts', (req, res) => res.json(posts));
app.delete('/api/posts/:id', requireAdmin, (req, res) => {
  posts = posts.filter(p => p.id !== Number(req.params.id));
  res.sendStatus(204);
});

app.listen(3000);`, "const g = await api.get('/api/posts'); if (g.status !== 200 || g.json.length !== 2) return '«GET /api/posts ma być publiczny|GET /api/posts must be public»'; const d1 = await api.del('/api/posts/1', { headers: { 'X-Role': 'user' } }); if (d1.status !== 403 || d1.json?.error !== 'Tylko admin') return '«DELETE jako user → 403 { error: \"Tylko admin\" }|DELETE as user → 403 { error: \"Tylko admin\" }»'; const d0 = await api.del('/api/posts/1'); if (d0.status !== 403) return '«DELETE bez nagłówka → 403|DELETE without the header → 403»'; const d2 = await api.del('/api/posts/1', { headers: { 'X-Role': 'admin' } }); if (d2.status !== 204) return '«DELETE jako admin → 204|DELETE as admin → 204»'; const g2 = await api.get('/api/posts'); if (g2.json.length !== 1) return '«Admin usunął post 1|The admin deleted post 1»'; if (!/function\\s+requireAdmin|const\\s+requireAdmin/.test(src)) return '«Nazwij middleware requireAdmin|Name the middleware requireAdmin»';", T('function requireAdmin(req, res, next) { … next(); } i app.delete("/api/posts/:id", requireAdmin, handler).', 'function requireAdmin(req, res, next) { … next(); } and app.delete("/api/posts/:id", requireAdmin, handler).')),
        BUG(2, c`const express = require('express');
const app = express();
app.get('/api/fail', (req, res) => {
  throw new Error('Baza nie odpowiada');
});
app.use((req, res, err, next) => {
  res.status(500).json({ error: err.message });
});
app.listen(3000);`, 5, 'app.use((err, req, res, next) => {', T('Middleware błędów musi mieć parametry w kolejności (err, req, res, next) – Express rozpoznaje go po 4 parametrach, a err jest pierwszy. Tu „res” to w rzeczywistości obiekt res, a „err” – obiekt response, więc odpowiedź się psuje.', 'An error middleware must have the parameters in the order (err, req, res, next) – Express recognises it by its 4 parameters, with err first. Here “res” is actually the res object, and “err” the response object, so the response breaks.'), { kind: 'api', noerr: true, check: "const r = await api.get('/api/fail'); if (r.status !== 500 || r.json?.error !== 'Baza nie odpowiada') return 'zła obsługa';" }),
        API(3, T('Kompletny łańcuch: (1) middleware <code>requestId</code> nadaje każdemu żądaniu kolejny numer i ustawia nagłówek odpowiedzi <code>X-Request-Id</code>; (2) trasa <code>GET /api/users/:id</code> rzuca błąd z <code>status = 404</code> i komunikatem <code>Użytkownik N nie istnieje</code>, gdy brak użytkownika; (3) <code>GET /api/crash</code> rzuca zwykły <code>Error</code>; (4) obsługa 404 dla nieznanych tras: <code>{ "error": "Nie ma trasy" }</code>; (5) middleware błędów zwraca <code>{ "error": …, "requestId": N }</code> ze statusem z błędu albo 500 (wtedy komunikat <code>Błąd serwera</code>, bez szczegółów).', 'A complete chain: (1) a <code>requestId</code> middleware gives every request the next number and sets the response header <code>X-Request-Id</code>; (2) the route <code>GET /api/users/:id</code> throws an error with <code>status = 404</code> and the message <code>Użytkownik N nie istnieje</code> when the user is missing; (3) <code>GET /api/crash</code> throws a plain <code>Error</code>; (4) a 404 handler for unknown routes: <code>{ "error": "Nie ma trasy" }</code>; (5) an error middleware returns <code>{ "error": …, "requestId": N }</code> with the status from the error or 500 (then the message <code>Błąd serwera</code>, without details).'),
          c`const express = require('express');
const app = express();
const users = [{ id: 1, name: 'Kapi' }];

app.get('/api/users/:id', (req, res) => {
  res.json(users.find(u => u.id === Number(req.params.id)));
});
app.get('/api/crash', (req, res) => {
  throw new Error('tajny szczegół bazy danych');
});

app.listen(3000);
`, c`const express = require('express');
const app = express();
const users = [{ id: 1, name: 'Kapi' }];

let counter = 0;
app.use((req, res, next) => {
  req.id = ++counter;
  res.set('X-Request-Id', String(req.id));
  next();
});

app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === Number(req.params.id));
  if (!user) {
    const err = new Error(\`Użytkownik \${req.params.id} nie istnieje\`);
    err.status = 404;
    throw err;
  }
  res.json(user);
});
app.get('/api/crash', (req, res) => {
  throw new Error('tajny szczegół bazy danych');
});

app.use((req, res) => res.status(404).json({ error: 'Nie ma trasy' }));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Błąd serwera' : err.message, requestId: req.id });
});

app.listen(3000);`, "const a = await api.get('/api/users/1'); if (a.status !== 200 || a.json?.name !== 'Kapi' || a.h('x-request-id') !== '1') return '«/api/users/1 → Kapi, X-Request-Id: 1|/api/users/1 → Kapi, X-Request-Id: 1»'; const b = await api.get('/api/users/7'); if (b.status !== 404 || JSON.stringify(b.json) !== '{\"error\":\"Użytkownik 7 nie istnieje\",\"requestId\":2}') return '«/api/users/7 → 404 { error: \"Użytkownik 7 nie istnieje\", requestId: 2 }|/api/users/7 → 404 { error: \"Użytkownik 7 nie istnieje\", requestId: 2 }»'; const c = await api.get('/api/crash'); if (c.status !== 500 || JSON.stringify(c.json) !== '{\"error\":\"Błąd serwera\",\"requestId\":3}') return '«/api/crash → 500 { error: \"Błąd serwera\", requestId: 3 } (bez szczegółów!)|/api/crash → 500 { error: \"Błąd serwera\", requestId: 3 } (no details!)»'; const d = await api.get('/api/nic'); if (d.status !== 404 || d.json?.error !== 'Nie ma trasy' || d.h('x-request-id') !== '4') return '«/api/nic → 404 { error: \"Nie ma trasy\" } i X-Request-Id: 4|/api/nic → 404 { error: \"Nie ma trasy\" } and X-Request-Id: 4»';", T('Kolejność: requestId → trasy → 404 → (err, req, res, next). Błąd z err.status = 404 albo 500 z ogólnym komunikatem.', 'Order: requestId → routes → 404 → (err, req, res, next). An error with err.status = 404, or 500 with a generic message.')),
        QZ(3, T('Frontend z <code>http://localhost:5173</code> wysyła <code>fetch</code> do API na porcie 3000 i dostaje błąd CORS. Które rozwiązanie jest poprawne i bezpieczne?', 'A frontend at <code>http://localhost:5173</code> sends a <code>fetch</code> to the API on port 3000 and gets a CORS error. Which solution is correct and safe?'), ["app.use(cors({ origin: 'http://localhost:5173' }))", T('Wyłączyć CORS w przeglądarce użytkowników', 'Disable CORS in users\' browsers'), T('Wysyłać dane w adresie URL zamiast w treści', 'Send the data in the URL instead of the body'), T('Zmienić metodę na GET', 'Change the method to GET')], T('Serwer jawnie zezwala na konkretne pochodzenie. cors() bez opcji zezwala wszystkim – wygodne w nauce, ryzykowne przy ciasteczkach i danych prywatnych.', 'The server explicitly allows a specific origin. cors() without options allows everyone – handy for learning, risky with cookies and private data.')),
      ]
    }
  ]
});
