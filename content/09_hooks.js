// Dział 9: Hooki – useEffect, useContext, useMemo, własne hooki
const Q_AFTER9 = (pl, en) => T(`Co wyświetli komponent ${pl}? (sam tekst strony)`, `What will the component display ${en}? (page text only)`);
const Q_LOG9 = (pl, en) => T(`Co wypisze konsola ${pl}?`, `What will the console print ${en}?`);
CH({
  id: 'hooks', icon: { mage: '🔮', rogue: '🪝', cleric: '🕯️' },
  name: { neutral: 'HooksEffectsContext', mage: T('Księga Zaklęć Trwałych', 'Tome of Lasting Spells'), rogue: T('Kryjówka Haków i Lin', 'Hideout of Hooks and Ropes'), cleric: T('Świątynia Wspólnej Modlitwy', 'Temple of Shared Prayer'), },
  topic: T('useEffect i tablica zależności, sprzątanie efektów, pobieranie danych, useContext, useMemo i React.memo, własne hooki', 'useEffect and the dependency array, effect cleanup, fetching data, useContext, useMemo and React.memo, custom hooks'),
  outcomes: T('Stosuje hooki React: synchronizuje komponent z otoczeniem (useEffect), współdzieli dane przez kontekst, optymalizuje obliczenia i wydziela logikę do własnych hooków (3.1, 3.3).', 'Uses React hooks: synchronises a component with the outside world (useEffect), shares data via context, optimises computations and extracts logic into custom hooks (3.1, 3.3).'),
  lessons: [
    {
      id: 'useeffect', title: T('useEffect – efekty uboczne', 'useEffect – side effects'),
      theory: T(`<p>Renderowanie ma być „czyste”: komponent tylko oblicza JSX. Wszystko, co dotyka świata zewnętrznego – timery, pobieranie danych, <code>document.title</code>, nasłuch zdarzeń okna – robimy w <b>efekcie</b>:</p>
<pre>useEffect(() => {
  // kod efektu – uruchamia się PO wyrenderowaniu i wstawieniu do DOM
  return () => { /* sprzątanie (opcjonalne) */ };
}, [zależności]);</pre>
<table><tr><th>tablica zależności</th><th>kiedy efekt działa</th></tr>
<tr><td>brak</td><td>po <b>każdym</b> renderze</td></tr>
<tr><td><code>[]</code></td><td>raz – po pierwszym renderze (zamontowaniu)</td></tr>
<tr><td><code>[a, b]</code></td><td>po pierwszym renderze i gdy zmieni się <code>a</code> lub <code>b</code></td></tr></table>
<ul><li><b>sprzątanie</b> (funkcja zwrócona z efektu) uruchamia się przed kolejnym wykonaniem efektu i przy odmontowaniu – tu zatrzymujemy timery (<code>clearInterval</code>), usuwamy nasłuchy, anulujemy żądania,</li>
<li>w efekcie wpisuj do zależności <b>wszystko</b>, czego używasz z komponentu (propsy, stan),</li>
<li>pobieranie danych: <code>useEffect(() =&gt; { fetch(url).then(r =&gt; r.json()).then(setData); }, [url]);</code> – sama funkcja efektu nie może być <code>async</code>, więc w środku tworzymy funkcję async albo używamy <code>then</code>,</li>
<li>w trybie <code>&lt;StrictMode&gt;</code> React w wersji deweloperskiej celowo uruchamia efekt dwa razy (montuj → sprzątnij → montuj), żeby wykryć brak sprzątania.</li></ul>`,
      `<p>Rendering should be “pure”: a component only computes JSX. Everything that touches the outside world – timers, fetching data, <code>document.title</code>, window event listeners – goes into an <b>effect</b>:</p>
<pre>useEffect(() => {
  // effect code – runs AFTER rendering and inserting into the DOM
  return () => { /* cleanup (optional) */ };
}, [dependencies]);</pre>
<table><tr><th>dependency array</th><th>when the effect runs</th></tr>
<tr><td>none</td><td>after <b>every</b> render</td></tr>
<tr><td><code>[]</code></td><td>once – after the first render (mounting)</td></tr>
<tr><td><code>[a, b]</code></td><td>after the first render and when <code>a</code> or <code>b</code> changes</td></tr></table>
<ul><li><b>cleanup</b> (the function returned from the effect) runs before the next run of the effect and on unmount – this is where we stop timers (<code>clearInterval</code>), remove listeners, cancel requests,</li>
<li>put into the dependencies <b>everything</b> from the component that the effect uses (props, state),</li>
<li>fetching data: <code>useEffect(() =&gt; { fetch(url).then(r =&gt; r.json()).then(setData); }, [url]);</code> – the effect function itself cannot be <code>async</code>, so create an async function inside or use <code>then</code>,</li>
<li>in <code>&lt;StrictMode&gt;</code> the development build of React deliberately runs effects twice (mount → clean up → mount) to catch missing cleanup.</li></ul>`),
      ex: [
        RX(c`import { useState, useEffect } from 'react';

function Stopwatch() {
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(true);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSec(s => s + 1), 1000);
    return () => clearInterval(id);          // sprzątanie!
  }, [running]);
  useEffect(() => { document.title = \`⏱ \${sec} s\`; }, [sec]);
  return (
    <p>⏱ {sec} s <button onClick={() => setRunning(r => !r)}>{running ? 'pauza' : 'start'}</button></p>
  );
}

function Users() {
  const [users, setUsers] = useState(null);
  useEffect(() => {
    fetch('https://api.kapipasta.pl/users?_limit=3')
      .then(r => r.json())
      .then(setUsers);
  }, []);
  if (!users) return <p>Ładowanie…</p>;
  return <ul>{users.map(u => <li key={u.id}>{u.name} ({u.city})</li>)}</ul>;
}

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button onClick={() => setShow(s => !s)}>{show ? 'ukryj' : 'pokaż'} stoper</button>
      {show && <Stopwatch />}
      <Users />
    </div>
  );
}`, T('Stoper ma interwał sprzątany przy pauzie i odmontowaniu. Users pobiera dane raz, po pierwszym renderze.', 'The stopwatch interval is cleaned up on pause and unmount. Users fetches data once, after the first render.'), { scene: { s: 'flow', steps: ['render', 'DOM', 'useEffect', 'setState', 'render'] } }),
      ],
      tasks: [
        OUT(1, c`import { useEffect } from 'react';
export default function App() {
  console.log('render');
  useEffect(() => { console.log('efekt'); }, []);
  console.log('po useEffect');
  return <p>Kapi</p>;
}`, ['render\npo useEffect\nefekt', 'render\nefekt\npo useEffect', 'efekt\nrender\npo useEffect', 'render\npo useEffect'], T('useEffect tylko rejestruje funkcję – wykona się po zakończeniu renderu i wstawieniu do DOM.', 'useEffect only registers the function – it runs after rendering has finished and the DOM is updated.'), { kind: 'react' }),
        UIQ(1, c`import { useState, useEffect } from 'react';
export default function App() {
  const [msg, setMsg] = useState('Ładowanie…');
  useEffect(() => {
    fetch('https://api.kapipasta.pl/users/2')
      .then(r => r.json())
      .then(u => setMsg('Witaj, ' + u.name));
  }, []);
  return <h2>{msg}</h2>;
}`, ['Witaj, Ola', 'Ładowanie…', 'Witaj, Kapi', 'Witaj, undefined'], T('Najpierw widać „Ładowanie…”, a po odpowiedzi API efekt ustawia stan. Użytkownik o id 2 to Ola.', 'First “Ładowanie…” is shown, and after the API responds the effect sets the state. The user with id 2 is Ola.'), { q: Q_AFTER9('po odebraniu odpowiedzi z API', 'after the API response arrives'), act: 'await ui.wait(10);' }),
        FILL(1, T('Uzupełnij efekt, który ustawia tytuł karty przeglądarki na <code>Kliknięcia: N</code>, gdy zmieni się <code>count</code>.', 'Fill in the effect that sets the browser tab title to <code>Kliknięcia: N</code> whenever <code>count</code> changes.'), c`import { useState, useEffect } from 'react';
export default function App() {
  const [count, setCount] = useState(0);
  ___(() => {
    document.title = 'Kliknięcia: ' + count;
  }, [___]);
  return <button onClick={() => setCount(count + 1)}>+1</button>;
}`, ['useEffect', 'count'], T('Efekt zależy od count – więc count trafia do tablicy zależności.', 'The effect depends on count – so count goes into the dependency array.'), { kind: 'react', check: "await ui.click('+1'); await ui.click('+1'); if (ui.doc.title !== 'Kliknięcia: 2') return 'Tytuł się nie zmienia';" }),
        RC(1, T('Zegar odliczający: <code>&lt;h1&gt;</code> pokazuje liczbę sekund, zaczynając od <code>10</code>, i co sekundę zmniejsza ją o 1. Po dojściu do 0 pokaż <code>&lt;h1&gt;Start! 🚀&lt;/h1&gt;</code> i zatrzymaj timer. Pamiętaj o sprzątaniu.', 'A countdown: an <code>&lt;h1&gt;</code> shows a number of seconds starting at <code>10</code> and decreases it by 1 every second. When it reaches 0 show <code>&lt;h1&gt;Start! 🚀&lt;/h1&gt;</code> and stop the timer. Remember the cleanup.'),
          c`import { useState, useEffect } from 'react';

export default function App() {
  const [left, setLeft] = useState(10);
  return <h1>{left}</h1>;
}
`, c`import { useState, useEffect } from 'react';

export default function App() {
  const [left, setLeft] = useState(10);
  useEffect(() => {
    if (left === 0) return;
    const id = setTimeout(() => setLeft(l => l - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return <h1>{left === 0 ? 'Start! 🚀' : left}</h1>;
}`, "if (ui.text('h1') !== '10') return '«Na start: 10|At the start: 10»'; await ui.wait(1000); if (ui.text('h1') !== '9') return '«Po 1 s: 9|After 1 s: 9»'; await ui.wait(3000); if (ui.text('h1') !== '6') return '«Po 4 s: 6|After 4 s: 6»'; await ui.wait(6000); if (ui.text('h1') !== 'Start! 🚀') return '«Po 10 s: Start! 🚀|After 10 s: Start! 🚀»'; await ui.wait(5000); if (ui.text('h1') !== 'Start! 🚀') return '«Timer ma się zatrzymać na 0|The timer must stop at 0»'; if (sess.loop.pending() > 0) return '«Został działający timer – posprzątaj (clearInterval / clearTimeout)|A timer is still running – clean it up (clearInterval / clearTimeout)»';", T('setTimeout w efekcie zależnym od left (albo setInterval z warunkiem i clearInterval).', 'setTimeout in an effect that depends on left (or setInterval with a condition and clearInterval).')),
        BUG(1, c`import { useState, useEffect } from 'react';
export default function App() {
  const [data, setData] = useState([]);
  useEffect(() => {
    fetch('https://api.kapipasta.pl/oranges')
      .then(r => r.json())
      .then(list => setData(list));
  });
  return <p>Odmian: {data.length}</p>;
}`, 7, '}, []);', T('Bez tablicy zależności efekt działa po KAŻDYM renderze: pobiera dane → setData (nowa tablica) → render → znowu fetch… bez końca. Dodaj [] – pobierz raz.', 'Without a dependency array the effect runs after EVERY render: fetch → setData (a new array) → render → fetch again… forever. Add [] – fetch once.'), { kind: 'react', noerr: true, check: "await ui.wait(50); if (ui.text('p') !== 'Odmian: 3') return 'zły tekst'; if ((sess.net.n || 0) > 2) return 'efekt pobiera dane w kółko (' + sess.net.n + ' żądań)';" }),
        UIQ(2, c`import { useState, useEffect } from 'react';
export default function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const [runs, setRuns] = useState(0);
  useEffect(() => { setRuns(r => r + 1); }, [a]);
  return (
    <div>
      <button onClick={() => setA(a + 1)}>A</button>
      <button onClick={() => setB(b + 1)}>B</button>
      <p>efekt: {runs}</p>
    </div>
  );
}`, ['ABefekt: 2', 'ABefekt: 4', 'ABefekt: 1', 'ABefekt: 3'], T('Efekt działa po pierwszym renderze (1) i po każdej zmianie a (kliknięcie A → 2). Zmiany b go nie uruchamiają.', 'The effect runs after the first render (1) and after every change of a (click A → 2). Changes of b do not trigger it.'), { q: Q_AFTER9('po kliknięciach: B, A, B', 'after the clicks: B, A, B'), act: "await ui.click('B'); await ui.click('A'); await ui.click('B');" }),
        OUT(2, c`import { useState, useEffect } from 'react';
function Child() {
  useEffect(() => {
    console.log('montuję');
    return () => console.log('sprzątam');
  }, []);
  return <p>dziecko</p>;
}
export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button onClick={() => setShow(s => !s)}>przełącz</button>
      {show && <Child />}
    </div>
  );
}`, ['montuję\nsprzątam\nmontuję', 'montuję\nmontuję', 'montuję\nsprzątam', 'montuję\nsprzątam\nmontuję\nsprzątam'], T('Pierwsze kliknięcie odmontowuje Child (sprzątanie), drugie montuje go od nowa (efekt).', 'The first click unmounts Child (cleanup), the second mounts it again (the effect).'), { kind: 'react', q: Q_LOG9('po dwóch kliknięciach „przełącz”', 'after two clicks of “przełącz”'), act: "await ui.click('przełącz'); await ui.click('przełącz');" }),
        RC(2, T('Wyszukiwarka użytkowników: pole <code>&lt;input placeholder="szukaj"&gt;</code> i lista <code>&lt;ul&gt;</code>. Gdy zmienia się tekst, efekt pobiera <code>https://api.kapipasta.pl/users?q=TEKST</code> i wyświetla imiona w <code>&lt;li&gt;</code>. Na start (pusty tekst) pobierz wszystkich.', 'A user search: an <code>&lt;input placeholder="szukaj"&gt;</code> field and a <code>&lt;ul&gt;</code> list. When the text changes, an effect fetches <code>https://api.kapipasta.pl/users?q=TEXT</code> and shows the names in <code>&lt;li&gt;</code>. At the start (empty text) fetch everyone.'),
          c`import { useState, useEffect } from 'react';

export default function App() {
  return (
    <div>
      <input placeholder="szukaj" />
      <ul></ul>
    </div>
  );
}
`, c`import { useState, useEffect } from 'react';

export default function App() {
  const [q, setQ] = useState('');
  const [users, setUsers] = useState([]);
  useEffect(() => {
    fetch('https://api.kapipasta.pl/users?q=' + encodeURIComponent(q))
      .then(r => r.json())
      .then(setUsers);
  }, [q]);
  return (
    <div>
      <input placeholder="szukaj" value={q} onChange={e => setQ(e.target.value)} />
      <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>
    </div>
  );
}`, "const names = () => ui.qa('li').map(l => ui.norm(l.textContent)).join(','); await ui.wait(20); if (names() !== 'Kapi,Ola,Ala,Tomek,Zosia') return '«Na start: wszyscy użytkownicy|At the start: all users»'; await ui.type('input', 'kra'); await ui.wait(20); if (names() !== 'Ola') return '«Dla „kra” (Kraków): Ola|For “kra” (Kraków): Ola»'; await ui.type('input', 'pasta'); await ui.wait(20); if (names() !== 'Kapi,Ola,Ala,Tomek,Zosia') return '«Dla „pasta” (e-maile): wszyscy|For “pasta” (e-mails): everyone»';", T('Efekt z zależnością [q]: fetch(... + q).then(r => r.json()).then(setUsers).', 'An effect with the dependency [q]: fetch(... + q).then(r => r.json()).then(setUsers).')),
        BUG(2, c`import { useState, useEffect } from 'react';
export default function App() {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSec(s => s + 1), 1000);
  }, [sec]);
  return <p>{sec} s</p>;
}`, 4, 'const id = setInterval(() => setSec(s => s + 1), 1000); return () => clearInterval(id);', T('Brak sprzątania: po każdej zmianie sec powstaje NOWY interwał, a stare nadal działają – licznik przyspiesza. Zwróć () => clearInterval(id).', 'No cleanup: after every change of sec a NEW interval is created while the old ones keep running – the counter speeds up. Return () => clearInterval(id).'), { kind: 'react', noerr: true, check: "await ui.wait(5000); if (ui.text('p') !== '5 s') return 'po 5 s nie ma 5 s: ' + ui.text('p');" }),
        UIQ(3, c`import { useState, useEffect } from 'react';
export default function App() {
  const [id, setId] = useState(1);
  const [title, setTitle] = useState('');
  useEffect(() => {
    let ignore = false;
    fetch('https://api.kapipasta.pl/delay/' + (id === 1 ? 300 : 50))
      .then(() => { if (!ignore) setTitle('post ' + id); });
    return () => { ignore = true; };
  }, [id]);
  return <div><button onClick={() => setId(2)}>dalej</button><p>{title}</p></div>;
}`, ['dalejpost 2', 'dalejpost 1', 'dalej', 'dalejpost 2post 1'], T('Odpowiedź dla id 1 przychodzi później niż dla id 2, ale flaga ignore (ustawiona w sprzątaniu) ją odrzuca. Bez niej na ekranie zostałby nieaktualny „post 1”.', 'The response for id 1 arrives after the one for id 2, but the ignore flag (set in the cleanup) discards it. Without it the stale “post 1” would stay on screen.'), { q: Q_AFTER9('gdy klikniesz „dalej” od razu po starcie i poczekasz 1 sekundę', 'when you click “dalej” right after the start and wait 1 second'), act: "await ui.click('dalej'); await ui.wait(1000);" }),
        RC(3, T('Pozycja myszy: komponent wyświetla <code>&lt;p&gt;x: X, y: Y&lt;/p&gt;</code> (na start 0, 0) i aktualizuje ją przy zdarzeniu <code>mousemove</code> na <b>oknie</b> (<code>window.addEventListener</code>, współrzędne <code>e.clientX</code>, <code>e.clientY</code>). Przycisk <code>ukryj</code> odmontowuje komponent – nasłuch ma wtedy zostać usunięty.', 'Mouse position: a component shows <code>&lt;p&gt;x: X, y: Y&lt;/p&gt;</code> (0, 0 at the start) and updates it on the <code>mousemove</code> event of the <b>window</b> (<code>window.addEventListener</code>, coordinates <code>e.clientX</code>, <code>e.clientY</code>). The <code>ukryj</code> button unmounts the component – the listener must then be removed.'),
          c`import { useState, useEffect } from 'react';

function Mouse() {
  return <p>x: 0, y: 0</p>;
}

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button onClick={() => setShow(false)}>ukryj</button>
      {show && <Mouse />}
    </div>
  );
}
`, c`import { useState, useEffect } from 'react';

function Mouse() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = e => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);
  return <p>x: {pos.x}, y: {pos.y}</p>;
}

export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button onClick={() => setShow(false)}>ukryj</button>
      {show && <Mouse />}
    </div>
  );
}`, "const move = async (x, y) => { const ev = new KR.dom.Event('mousemove'); ev.clientX = x; ev.clientY = y; sess._gWin.dispatchEvent(ev); await ui.wait(0); }; await move(120, 45); if (ui.text('p') !== 'x: 120, y: 45') return '«Po ruchu myszy do (120, 45): x: 120, y: 45|After moving the mouse to (120, 45): x: 120, y: 45»'; await ui.click('ukryj'); const n = (sess._winL.mousemove || []).length; if (n) return '«Po odmontowaniu nasłuch mousemove nadal działa – usuń go w sprzątaniu|After unmounting the mousemove listener still runs – remove it in the cleanup»';", T('W efekcie z [] dodaj nasłuch, a w sprzątaniu removeEventListener z tą samą funkcją.', 'In an effect with [] add the listener, and in the cleanup call removeEventListener with the same function.')),
        BUG(3, c`import { useState, useEffect } from 'react';
export default function App() {
  const [userId, setUserId] = useState(1);
  const [name, setName] = useState('');
  useEffect(() => {
    fetch('https://api.kapipasta.pl/users/' + userId)
      .then(r => r.json())
      .then(u => setName(u.name));
  }, []);
  return (
    <div>
      <button onClick={() => setUserId(userId + 1)}>następny</button>
      <p>#{userId}: {name}</p>
    </div>
  );
}`, 8, '}, [userId]);', T('Efekt używa userId, ale nie ma go w zależnościach – pobiera dane tylko raz i po kliknięciu „następny” imię się nie zmienia. Dodaj [userId].', 'The effect uses userId but it is not in the dependencies – it fetches only once and after clicking “następny” the name does not change. Add [userId].'), { kind: 'react', noerr: true, check: "await ui.wait(10); await ui.click('następny'); await ui.wait(10); if (ui.text('p') !== '#2: Ola') return 'imię nie odpowiada id';" }),
      ]
    },
    {
      id: 'usecontext', title: T('useContext – dane dla całego drzewa', 'useContext – data for the whole tree'),
      theory: T(`<p>Gdy te same dane (motyw, zalogowany użytkownik, język, koszyk) są potrzebne w wielu komponentach na różnych poziomach, przekazywanie ich propsami przez każdy poziom („<b>prop drilling</b>”) jest męczące. <b>Kontekst</b> udostępnia wartość wszystkim potomkom:</p>
<pre>import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext('light');      // 1. utwórz (wartość domyślna)

export default function App() {
  const [theme, setTheme] = useState('dark');
  return (
    &lt;ThemeContext value={theme}&gt;                    {/* 2. dostarcz */}
      &lt;Toolbar /&gt;
    &lt;/ThemeContext&gt;
  );
}
function Button() {
  const theme = useContext(ThemeContext);            // 3. odczytaj – gdziekolwiek niżej
  return &lt;button className={theme}&gt;OK&lt;/button&gt;;
}</pre>
<ul><li>w React 19 dostawcą jest sam kontekst: <code>&lt;ThemeContext value={…}&gt;</code>; w starszych wersjach pisano <code>&lt;ThemeContext.Provider value={…}&gt;</code> (nadal działa),</li>
<li><code>useContext</code> zwraca wartość <b>najbliższego</b> dostawcy powyżej; gdy go nie ma – wartość domyślną z <code>createContext</code>,</li>
<li>gdy wartość dostawcy się zmieni, wszystkie komponenty czytające kontekst renderują się ponownie,</li>
<li>w kontekście można przekazać także funkcje, np. <code>value={{ user, login, logout }}</code>.</li></ul>`,
      `<p>When the same data (theme, logged-in user, language, cart) is needed in many components at different levels, passing it with props through every level (“<b>prop drilling</b>”) is tiring. <b>Context</b> makes a value available to all descendants:</p>
<pre>import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext('light');      // 1. create (default value)

export default function App() {
  const [theme, setTheme] = useState('dark');
  return (
    &lt;ThemeContext value={theme}&gt;                    {/* 2. provide */}
      &lt;Toolbar /&gt;
    &lt;/ThemeContext&gt;
  );
}
function Button() {
  const theme = useContext(ThemeContext);            // 3. read – anywhere below
  return &lt;button className={theme}&gt;OK&lt;/button&gt;;
}</pre>
<ul><li>in React 19 the context itself is the provider: <code>&lt;ThemeContext value={…}&gt;</code>; older versions used <code>&lt;ThemeContext.Provider value={…}&gt;</code> (still works),</li>
<li><code>useContext</code> returns the value of the <b>nearest</b> provider above; if there is none – the default value from <code>createContext</code>,</li>
<li>when the provider value changes, all components reading the context re-render,</li>
<li>you can pass functions in context too, e.g. <code>value={{ user, login, logout }}</code>.</li></ul>`),
      ex: [
        RX(c`import { createContext, useContext, useState } from 'react';

const UserContext = createContext(null);

function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = name => setUser({ name });
  const logout = () => setUser(null);
  return <UserContext value={{ user, login, logout }}>{children}</UserContext>;
}

function Header() {
  const { user, logout } = useContext(UserContext);
  return (
    <header style={{ background: '#20232a', color: '#61dafb', padding: 6 }}>
      ⚛ KapiApp {user ? <>– {user.name} <button onClick={logout}>wyloguj</button></> : '– gość'}
    </header>
  );
}

function LoginForm() {
  const { user, login } = useContext(UserContext);
  const [name, setName] = useState('');
  if (user) return <p>Zalogowano jako {user.name} 🎉</p>;
  return (
    <p>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="login" />
      <button onClick={() => name && login(name)}>zaloguj</button>
    </p>
  );
}

export default function App() {
  return (
    <UserProvider>
      <Header />
      <main><LoginForm /></main>
    </UserProvider>
  );
}`, T('Własny dostawca UserProvider trzyma stan i udostępnia go z funkcjami login/logout – Header i LoginForm czytają go bez przekazywania propsów.', 'A custom UserProvider holds the state and shares it with login/logout functions – Header and LoginForm read it without passing props.'), { scene: { s: 'tree', nodes: ['UserProvider {user, login}', '├ Header ← useContext', '└ main', '  └ LoginForm ← useContext'] } }),
      ],
      tasks: [
        UIQ(1, c`import { createContext, useContext } from 'react';
const Lang = createContext('pl');
function Hello() {
  const lang = useContext(Lang);
  return <p>{lang === 'pl' ? 'Cześć' : 'Hello'}</p>;
}
export default function App() {
  return (
    <div>
      <Hello />
      <Lang value="en"><Hello /></Lang>
    </div>
  );
}`, ['CześćHello', 'HelloHello', 'CześćCześć', 'HelloCześć'], T('Pierwszy Hello nie ma dostawcy – dostaje wartość domyślną "pl". Drugi czyta "en" od najbliższego dostawcy.', 'The first Hello has no provider – it gets the default value "pl". The second one reads "en" from the nearest provider.')),
        FILL(1, T('Uzupełnij odczyt kontekstu w komponencie <code>Badge</code>.', 'Fill in reading the context in the <code>Badge</code> component.'), c`import { createContext, useContext } from 'react';
const UserCtx = createContext(null);
function Badge() {
  const user = ___(___);
  return <span>👤 {user.name}</span>;
}
export default function App() {
  return <UserCtx value={{ name: 'Kapi' }}><Badge /></UserCtx>;
}`, ['useContext', 'UserCtx'], T('useContext(UserCtx) zwraca wartość najbliższego dostawcy.', 'useContext(UserCtx) returns the value of the nearest provider.'), { kind: 'react', check: "if (ui.text() !== '👤 Kapi') return 'zły tekst';" }),
        BUG(1, c`import { createContext, useContext } from 'react';
const ThemeCtx = createContext();
function Panel() {
  const theme = useContext(ThemeCtx);
  return <div className={theme.name}>Motyw: {theme.name}</div>;
}
export default function App() {
  return <Panel />;
}`, 7, "return <ThemeCtx value={{ name: 'dark' }}><Panel /></ThemeCtx>;", T('Panel nie ma nad sobą dostawcy, a createContext() nie ma wartości domyślnej – theme to undefined i theme.name rzuca TypeError. Owiń Panel w dostawcę z wartością.', 'Panel has no provider above it and createContext() has no default value – theme is undefined and theme.name throws a TypeError. Wrap Panel in a provider with a value.'), { kind: 'react', cause: true }),
        RC(2, T('Przełącznik motywu z kontekstem: utwórz <code>ThemeContext</code>. <code>App</code> trzyma stan <code>"light"</code>/<code>"dark"</code> i dostarcza obiekt <code>{ theme, toggle }</code>. Komponent <code>Card</code> (bez propsów!) wyświetla <code>&lt;div className={theme}&gt;Motyw: THEME&lt;/div&gt;</code>, a komponent <code>ToggleButton</code> (bez propsów) – przycisk <code>Zmień motyw</code>, który wywołuje <code>toggle</code>.', 'A theme switch with context: create <code>ThemeContext</code>. <code>App</code> keeps the state <code>"light"</code>/<code>"dark"</code> and provides the object <code>{ theme, toggle }</code>. The <code>Card</code> component (no props!) shows <code>&lt;div className={theme}&gt;Motyw: THEME&lt;/div&gt;</code>, and the <code>ToggleButton</code> component (no props) – a <code>Zmień motyw</code> button that calls <code>toggle</code>.'),
          c`import { createContext, useContext, useState } from 'react';

function Card() {
  return <div className="light">Motyw: light</div>;
}

function ToggleButton() {
  return <button>Zmień motyw</button>;
}

export default function App() {
  return (
    <div>
      <Card />
      <ToggleButton />
    </div>
  );
}
`, c`import { createContext, useContext, useState } from 'react';

const ThemeContext = createContext(null);

function Card() {
  const { theme } = useContext(ThemeContext);
  return <div className={theme}>Motyw: {theme}</div>;
}

function ToggleButton() {
  const { toggle } = useContext(ThemeContext);
  return <button onClick={toggle}>Zmień motyw</button>;
}

export default function App() {
  const [theme, setTheme] = useState('light');
  const toggle = () => setTheme(t => (t === 'light' ? 'dark' : 'light'));
  return (
    <ThemeContext value={{ theme, toggle }}>
      <div>
        <Card />
        <ToggleButton />
      </div>
    </ThemeContext>
  );
}`, "if (!/useContext/.test(src)) return '«Użyj useContext w Card i ToggleButton|Use useContext in Card and ToggleButton»'; if (/<Card\\s+\\w/.test(src) || /<ToggleButton\\s+\\w/.test(src)) return '«Card i ToggleButton mają działać bez propsów|Card and ToggleButton must work without props»'; const d = () => ui.q('div.light, div.dark'); if (!d() || ui.text(d()) !== 'Motyw: light' || d().className !== 'light') return '«Na start: <div className=\"light\">Motyw: light</div>|At the start: <div className=\"light\">Motyw: light</div>»'; await ui.click('Zmień motyw'); if (!d() || d().className !== 'dark' || ui.text(d()) !== 'Motyw: dark') return '«Po kliknięciu motyw ma być dark|After a click the theme must be dark»'; await ui.click('Zmień motyw'); if (d().className !== 'light') return '«Drugie kliknięcie wraca do light|The second click returns to light»';", T('const ThemeContext = createContext(null); w App: <ThemeContext value={{ theme, toggle }}>…</ThemeContext>; w dzieciach: const { theme } = useContext(ThemeContext).', 'const ThemeContext = createContext(null); in App: <ThemeContext value={{ theme, toggle }}>…</ThemeContext>; in children: const { theme } = useContext(ThemeContext).')),
        UIQ(2, c`import { createContext, useContext } from 'react';
const Level = createContext(0);
function Section({ children }) {
  const level = useContext(Level);
  return <Level value={level + 1}>[{level}{children}]</Level>;
}
export default function App() {
  return <Section><Section><Section /></Section></Section>;
}`, ['[0[1[2]]]', '[0[0[0]]]', '[1[2[3]]]', '[0[1]]'], T('Każda Section czyta poziom od najbliższego dostawcy i dostarcza dzieciom poziom + 1.', 'Every Section reads the level from the nearest provider and provides level + 1 to its children.')),
        QZ(2, T('Wartość dostawcy kontekstu zmienia się. Które komponenty renderują się ponownie?', 'A context provider value changes. Which components re-render?'), [T('Wszystkie, które czytają ten kontekst przez useContext', 'All that read this context with useContext'), T('Tylko bezpośrednie dzieci dostawcy', 'Only the direct children of the provider'), T('Żadne – trzeba odświeżyć stronę', 'None – you must refresh the page'), T('Tylko pierwszy komponent w drzewie', 'Only the first component in the tree')], T('Każdy konsument kontekstu dostaje nową wartość i renderuje się ponownie.', 'Every context consumer receives the new value and re-renders.')),
        BUG(2, c`import { createContext, useContext, useState } from 'react';
const CartCtx = createContext(null);
function AddButton() {
  const { add } = useContext(CartCtx);
  return <button onClick={add}>Dodaj 🍊</button>;
}
function CartInfo() {
  const { count } = useContext(CartCtx);
  return <p>W koszyku: {count}</p>;
}
export default function App() {
  const [count, setCount] = useState(0);
  const add = () => setCount(c => c + 1);
  return (
    <div>
      <CartCtx value={{ count, add }}><AddButton /></CartCtx><CartInfo />
    </div>
  );
}`, 15, '<CartCtx value={{ count, add }}><AddButton /><CartInfo /></CartCtx>', T('CartInfo leży poza dostawcą, więc useContext zwraca wartość domyślną null i destrukturyzacja rzuca TypeError. Oba komponenty muszą być wewnątrz dostawcy.', 'CartInfo is outside the provider, so useContext returns the default value null and destructuring throws a TypeError. Both components must be inside the provider.'), { kind: 'react', cause: true, check: "await ui.click('Dodaj 🍊'); if (ui.text('p') !== 'W koszyku: 1') return 'licznik';" }),
        UIQ(3, c`import { createContext, useContext, useState } from 'react';
const Counter = createContext(null);
function Show() {
  const { n } = useContext(Counter);
  return <b>{n}</b>;
}
function Inc() {
  const { setN } = useContext(Counter);
  return <button onClick={() => setN(n => n + 1)}>+</button>;
}
export default function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(10);
  return (
    <div>
      <Counter value={{ n: a, setN: setA }}><Show /><Inc /></Counter>
      <Counter value={{ n: b, setN: setB }}><Show /><Inc /></Counter>
    </div>
  );
}`, ['1+12+', '2+10+', '1+11+', '3+10+'], T('Każdy dostawca ma własny stan: pierwsze kliknięcie w górny + daje 1, dwa kliknięcia w dolny dają 12.', 'Each provider has its own state: a click on the top + gives 1, two clicks on the bottom one give 12.'), { q: Q_AFTER9('po kliknięciu pierwszego „+” raz i drugiego „+” dwa razy', 'after clicking the first “+” once and the second “+” twice'), act: "const b = () => ui.qa('button'); await ui.click(b()[0]); await ui.click(b()[1]); await ui.click(b()[1]);" }),
        RC(3, T('Język aplikacji: utwórz <code>LangContext</code> i komponent <code>LangProvider</code> ze stanem <code>"pl"</code>, dostarczający <code>{ lang, setLang, t }</code>, gdzie <code>t(klucz)</code> zwraca tekst ze słownika <code>DICT[lang][klucz]</code>. <code>Title</code> pokazuje <code>&lt;h1&gt;{t("hello")}&lt;/h1&gt;</code>, a <code>Switcher</code> – przyciski <code>PL</code> i <code>EN</code>.', 'App language: create <code>LangContext</code> and a <code>LangProvider</code> component with the state <code>"pl"</code>, providing <code>{ lang, setLang, t }</code>, where <code>t(key)</code> returns the text from the dictionary <code>DICT[lang][key]</code>. <code>Title</code> shows <code>&lt;h1&gt;{t("hello")}&lt;/h1&gt;</code>, and <code>Switcher</code> – the buttons <code>PL</code> and <code>EN</code>.'),
          c`import { createContext, useContext, useState } from 'react';

const DICT = {
  pl: { hello: 'Cześć, Kapi!', bye: 'Do zobaczenia' },
  en: { hello: 'Hello, Kapi!', bye: 'See you' },
};

function Title() {
  return <h1>Cześć, Kapi!</h1>;
}

function Switcher() {
  return (
    <p>
      <button>PL</button> <button>EN</button>
    </p>
  );
}

export default function App() {
  return (
    <div>
      <Title />
      <Switcher />
    </div>
  );
}
`, c`import { createContext, useContext, useState } from 'react';

const DICT = {
  pl: { hello: 'Cześć, Kapi!', bye: 'Do zobaczenia' },
  en: { hello: 'Hello, Kapi!', bye: 'See you' },
};
const LangContext = createContext(null);

function LangProvider({ children }) {
  const [lang, setLang] = useState('pl');
  const t = key => DICT[lang][key];
  return <LangContext value={{ lang, setLang, t }}>{children}</LangContext>;
}

function Title() {
  const { t } = useContext(LangContext);
  return <h1>{t('hello')}</h1>;
}

function Switcher() {
  const { setLang } = useContext(LangContext);
  return (
    <p>
      <button onClick={() => setLang('pl')}>PL</button> <button onClick={() => setLang('en')}>EN</button>
    </p>
  );
}

export default function App() {
  return (
    <LangProvider>
      <div>
        <Title />
        <Switcher />
      </div>
    </LangProvider>
  );
}`, "if (!/LangProvider/.test(src) || !/useContext/.test(src)) return '«Potrzebne: LangProvider i useContext|Needed: LangProvider and useContext»'; if (ui.text('h1') !== 'Cześć, Kapi!') return '«Na start po polsku|Polish at the start»'; await ui.click('EN'); if (ui.text('h1') !== 'Hello, Kapi!') return '«Po EN: Hello, Kapi!|After EN: Hello, Kapi!»'; await ui.click('PL'); if (ui.text('h1') !== 'Cześć, Kapi!') return '«Po PL wraca polski|After PL Polish returns»';", T('LangProvider: const [lang, setLang] = useState("pl"); const t = key => DICT[lang][key]; <LangContext value={{ lang, setLang, t }}>{children}</LangContext>', 'LangProvider: const [lang, setLang] = useState("pl"); const t = key => DICT[lang][key]; <LangContext value={{ lang, setLang, t }}>{children}</LangContext>')),
        QZ(3, T('Jak w React 19 najkrócej zapisać dostawcę kontekstu <code>AuthContext</code>?', 'In React 19, what is the shortest way to write an <code>AuthContext</code> provider?'), ['<AuthContext value={auth}>…</AuthContext>', '<AuthContext.Consumer value={auth}>…</AuthContext.Consumer>', '<Provider context={AuthContext}>…</Provider>', 'useContext(AuthContext, auth)'], T('W React 19 sam kontekst jest dostawcą; dawny zapis AuthContext.Provider nadal działa. Consumer służy do odczytu, nie do dostarczania.', 'In React 19 the context itself is the provider; the old AuthContext.Provider still works. Consumer is for reading, not providing.')),
      ]
    },
    {
      id: 'usememo', title: T('useMemo i React.memo – wydajność', 'useMemo and React.memo – performance'),
      theory: T(`<p>Każdy render wykonuje cały kod komponentu od nowa. Zwykle to nic nie kosztuje, ale ciężkie obliczenia (filtrowanie tysięcy elementów, statystyki) warto <b>zapamiętać</b>:</p>
<pre>const visible = useMemo(() => filterTodos(todos, tab), [todos, tab]);</pre>
<ul><li><code>useMemo(fn, deps)</code> uruchamia <code>fn</code> przy pierwszym renderze, a potem tylko wtedy, gdy zmieni się któraś zależność – w pozostałych renderach zwraca zapamiętany wynik,</li>
<li>bez <code>useMemo</code> obliczenie wykonuje się przy każdym renderze – także gdy zmienił się zupełnie inny stan (np. tekst w polu),</li>
<li><code>React.memo(Komponent)</code> pomija ponowne renderowanie komponentu, jeśli jego propsy się nie zmieniły (porównanie płytkie, <code>Object.is</code> dla każdego propsa),</li>
<li>obiekt, tablica lub funkcja tworzone w renderze są za każdym razem <b>nowe</b> – dla <code>memo</code> to „zmieniony props”; pomaga wtedy <code>useMemo</code> (obiekty) lub <code>useCallback</code> (funkcje, dział 11).</li></ul>
<p>Najpierw pisz czytelny kod, a <code>useMemo</code>/<code>memo</code> dodawaj tam, gdzie obliczenia są naprawdę kosztowne. Nowy kompilator React (React Compiler) potrafi robić to automatycznie.</p>`,
      `<p>Every render runs the whole component code again. Usually that costs nothing, but heavy computations (filtering thousands of items, statistics) are worth <b>memoising</b>:</p>
<pre>const visible = useMemo(() => filterTodos(todos, tab), [todos, tab]);</pre>
<ul><li><code>useMemo(fn, deps)</code> runs <code>fn</code> on the first render and then only when one of the dependencies changes – in other renders it returns the remembered result,</li>
<li>without <code>useMemo</code> the computation runs on every render – even when a completely different state changed (e.g. the text in a field),</li>
<li><code>React.memo(Component)</code> skips re-rendering a component if its props have not changed (shallow comparison, <code>Object.is</code> for each prop),</li>
<li>an object, array or function created during rendering is <b>new</b> every time – for <code>memo</code> that is a “changed prop”; <code>useMemo</code> (objects) or <code>useCallback</code> (functions, chapter 11) help then.</li></ul>
<p>Write readable code first and add <code>useMemo</code>/<code>memo</code> where computations are really expensive. The new React Compiler can do this automatically.</p>`),
      ex: [
        RX(c`import { useState, useMemo, memo } from 'react';

const NUMS = Array.from({ length: 2000 }, (_, i) => i + 1);
let primeRuns = 0;
function primesUpTo(limit) {
  primeRuns++;
  return NUMS.filter(n => n <= limit && n > 1 && NUMS.slice(1, Math.floor(Math.sqrt(n))).every(d => n % (d + 1) !== 0 || d + 1 === n));
}

const Stats = memo(function Stats({ count }) {
  console.log('render Stats');
  return <p>Liczb pierwszych: <b>{count}</b></p>;
});

export default function App() {
  const [limit, setLimit] = useState(100);
  const [note, setNote] = useState('');
  const primes = useMemo(() => primesUpTo(limit), [limit]);
  return (
    <div>
      <label>Do: <input type="number" value={limit} onChange={e => setLimit(Number(e.target.value))} /></label>
      <Stats count={primes.length} />
      <input value={note} onChange={e => setNote(e.target.value)} placeholder="notatka (nie liczy od nowa)" />
      <p>Obliczeń: {primeRuns}</p>
    </div>
  );
}`, T('Pisanie notatki renderuje App, ale useMemo nie liczy liczb pierwszych od nowa, a memo pomija render Stats.', 'Typing a note re-renders App, but useMemo does not recompute the primes, and memo skips rendering Stats.')),
      ],
      tasks: [
        QZ(1, T('Co robi <code>useMemo(() =&gt; oblicz(a), [a])</code>?', 'What does <code>useMemo(() =&gt; compute(a), [a])</code> do?'), [T('Zapamiętuje wynik i liczy go ponownie tylko, gdy zmieni się a', 'Remembers the result and recomputes it only when a changes'), T('Uruchamia obliczenie po renderze, jak efekt', 'Runs the computation after rendering, like an effect'), T('Zapisuje wynik w localStorage', 'Saves the result in localStorage'), T('Liczy wynik w osobnym wątku', 'Computes the result in a separate thread')], T('useMemo działa w trakcie renderu i zwraca zapamiętaną wartość, dopóki zależności się nie zmienią.', 'useMemo works during rendering and returns the remembered value until the dependencies change.')),
        OUT(1, c`import { useState, useMemo } from 'react';
export default function App() {
  const [n, setN] = useState(2);
  const [text, setText] = useState('');
  const square = useMemo(() => { console.log('liczę'); return n * n; }, [n]);
  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <p>{square}</p>
    </div>
  );
}`, ['liczę', 'liczę\nliczę', 'liczę\nliczę\nliczę', 'liczę\nliczę\nliczę\nliczę'], T('Wpisywanie tekstu zmienia tylko text – n jest takie samo, więc useMemo zwraca zapamiętany wynik bez liczenia.', 'Typing only changes text – n stays the same, so useMemo returns the remembered result without computing.'), { kind: 'react', q: Q_LOG9('po wpisaniu w pole dwóch znaków', 'after typing two characters into the field'), act: "await ui.type('input', 'a'); await ui.type('input', 'ab');" }),
        FILL(1, T('Uzupełnij, aby suma cen liczyła się tylko przy zmianie <code>cart</code>.', 'Fill in so that the price total is computed only when <code>cart</code> changes.'), c`import { useState, useMemo } from 'react';
export default function App() {
  const [cart] = useState([{ p: 2.5 }, { p: 12 }, { p: 15 }]);
  const total = ___(() => cart.reduce((s, x) => s + x.p, 0), [___]);
  return <p>Razem: {total} zł</p>;
}`, ['useMemo', 'cart'], T('useMemo(fn, [cart]).', 'useMemo(fn, [cart]).'), { kind: 'react', check: "if (ui.text() !== 'Razem: 29.5 zł') return 'zła suma';" }),
        OUT(1, c`import { useState, memo } from 'react';
const Logo = memo(function Logo() {
  console.log('Logo');
  return <h1>⚛ Kapi</h1>;
});
export default function App() {
  const [n, setN] = useState(0);
  return (
    <div>
      <Logo />
      <button onClick={() => setN(n + 1)}>{n}</button>
    </div>
  );
}`, ['Logo', 'Logo\nLogo\nLogo\nLogo', 'Logo\nLogo', 'Logo\nLogo\nLogo'], T('Logo nie ma propsów, które by się zmieniały – memo pomija jego ponowne renderowanie przy kliknięciach.', 'Logo has no changing props – memo skips re-rendering it on clicks.'), { kind: 'react', q: Q_LOG9('po trzech kliknięciach przycisku', 'after three clicks of the button'), act: "for (let i = 0; i < 3; i++) await ui.click('button');" }),
        OUT(2, c`import { useState, memo } from 'react';
const Card = memo(function Card({ style }) {
  console.log('Card');
  return <div style={style}>🍊</div>;
});
export default function App() {
  const [n, setN] = useState(0);
  return (
    <div>
      <Card style={{ color: 'orange' }} />
      <button onClick={() => setN(n + 1)}>{n}</button>
    </div>
  );
}`, ['Card\nCard\nCard', 'Card', 'Card\nCard', 'Card\nCard\nCard\nCard'], T('Obiekt { color: "orange" } powstaje od nowa przy każdym renderze App, więc dla memo to zmieniony props – Card renderuje się za każdym razem.', 'The object { color: "orange" } is created anew on every App render, so for memo it is a changed prop – Card renders every time.'), { kind: 'react', q: Q_LOG9('po dwóch kliknięciach przycisku', 'after two clicks of the button'), act: "for (let i = 0; i < 2; i++) await ui.click('button');" }),
        RC(2, T('Lista produktów z filtrem: pobierz z <code>MOCK</code> (podany) i pokaż w <code>&lt;li&gt;</code> nazwy produktów, których nazwa zawiera tekst z pola <code>szukaj</code> (bez względu na wielkość liter). Listę przefiltrowaną licz w <code>useMemo</code> zależnym od tekstu. Osobne pole <code>notatka</code> nie może powodować ponownego filtrowania (licznik <code>filterRuns</code> nie rośnie).', 'A product list with a filter: take <code>MOCK</code> (given) and show in <code>&lt;li&gt;</code> the names of products whose name contains the text from the <code>szukaj</code> field (case-insensitive). Compute the filtered list in <code>useMemo</code> depending on the text. A separate <code>notatka</code> field must not cause filtering again (the <code>filterRuns</code> counter does not grow).'),
          c`import { useState, useMemo } from 'react';

const MOCK = ['Pomarańcza', 'Arbuz', 'Kapelusz maga', 'Ręcznik kąpielowy', 'Mapa skarbów'];
export let filterRuns = 0;
function filterNames(q) {
  filterRuns++;
  return MOCK.filter(n => n.toLowerCase().includes(q.toLowerCase()));
}

export default function App() {
  return (
    <div>
      <input placeholder="szukaj" />
      <input placeholder="notatka" />
      <ul></ul>
    </div>
  );
}
`, c`import { useState, useMemo } from 'react';

const MOCK = ['Pomarańcza', 'Arbuz', 'Kapelusz maga', 'Ręcznik kąpielowy', 'Mapa skarbów'];
export let filterRuns = 0;
function filterNames(q) {
  filterRuns++;
  return MOCK.filter(n => n.toLowerCase().includes(q.toLowerCase()));
}

export default function App() {
  const [q, setQ] = useState('');
  const [note, setNote] = useState('');
  const list = useMemo(() => filterNames(q), [q]);
  return (
    <div>
      <input placeholder="szukaj" value={q} onChange={e => setQ(e.target.value)} />
      <input placeholder="notatka" value={note} onChange={e => setNote(e.target.value)} />
      <ul>{list.map(n => <li key={n}>{n}</li>)}</ul>
    </div>
  );
}`, "const m = sess.require('./App.jsx'); const li = () => ui.qa('li').map(l => ui.norm(l.textContent)).join(','); if (li() !== 'Pomarańcza,Arbuz,Kapelusz maga,Ręcznik kąpielowy,Mapa skarbów') return '«Na start: wszystkie produkty|At the start: all products»'; await ui.type('szukaj', 'MA'); if (li() !== 'Pomarańcza,Kapelusz maga,Mapa skarbów') return '«Dla „MA”: Pomarańcza, Kapelusz maga, Mapa skarbów|For “MA”: Pomarańcza, Kapelusz maga, Mapa skarbów»'; const before = m.filterRuns; await ui.type('notatka', 'x'); await ui.type('notatka', 'xy'); if (m.filterRuns !== before) return '«Pisanie notatki nie może filtrować od nowa – użyj useMemo z [tekst]|Typing a note must not filter again – use useMemo with [text]»'; if (li() !== 'Pomarańcza,Kapelusz maga,Mapa skarbów') return '«Lista ma zostać przefiltrowana|The list must stay filtered»';", T('const list = useMemo(() => filterNames(q), [q]);', 'const list = useMemo(() => filterNames(q), [q]);')),
        BUG(2, c`import { useState, useMemo } from 'react';
const PRICES = { pl: 2.5, en: 0.6 };
export default function App() {
  const [qty, setQty] = useState(1);
  const [cur, setCur] = useState('pl');
  const total = useMemo(() => qty * PRICES[cur], [qty]);
  return (
    <div>
      <button onClick={() => setQty(qty + 1)}>+1</button>
      <button onClick={() => setCur(cur === 'pl' ? 'en' : 'pl')}>waluta</button>
      <p>{total.toFixed(2)} {cur === 'pl' ? 'zł' : '€'}</p>
    </div>
  );
}`, 5, 'const total = useMemo(() => qty * PRICES[cur], [qty, cur]);', T('Obliczenie używa też cur, ale nie ma go w zależnościach – po zmianie waluty wynik się nie przelicza. Zależności: [qty, cur].', 'The computation also uses cur but it is not in the dependencies – after changing the currency the result is not recalculated. Dependencies: [qty, cur].'), { kind: 'react', noerr: true, check: "await ui.click('waluta'); if (ui.text('p') !== '0.60 €') return 'nie przelicza';" }),
        QZ(2, T('Kiedy <code>memo(Komponent)</code> <b>pominie</b> ponowne renderowanie?', 'When will <code>memo(Component)</code> <b>skip</b> re-rendering?'), [T('Gdy wszystkie propsy są takie same (Object.is) jak poprzednio', 'When all props are the same (Object.is) as before'), T('Zawsze – memo renderuje komponent tylko raz', 'Always – memo renders the component only once'), T('Gdy komponent nie ma stanu', 'When the component has no state'), T('Gdy rodzic jest zapamiętany przez useMemo', 'When the parent is memoised with useMemo')], T('Porównanie jest płytkie – nowy obiekt/funkcja w propsach to zmiana. Własny stan lub kontekst komponentu nadal powodują render.', 'The comparison is shallow – a new object/function in props counts as a change. The component\'s own state or context still cause a render.')),
        UIQ(3, c`import { useState, useMemo } from 'react';
export default function App() {
  const [items, setItems] = useState([3, 1, 2]);
  const sorted = useMemo(() => items.sort((a, b) => a - b), [items]);
  return (
    <div>
      <button onClick={() => setItems([...items, 0])}>dodaj 0</button>
      <p>{items.join(',')} | {sorted.join(',')}</p>
    </div>
  );
}`, ['dodaj 00,1,2,3 | 0,1,2,3', 'dodaj 01,2,3,0 | 0,1,2,3', 'dodaj 03,1,2,0 | 0,1,2,3', 'dodaj 00,1,2,3 | 3,1,2,0'], T('sort zmienia tablicę w miejscu – „posortowana kopia” to w rzeczywistości ten sam stan items! Dlatego w useMemo używaj toSorted albo [...items].sort().', 'sort changes the array in place – the “sorted copy” is actually the same items state! That is why you should use toSorted or [...items].sort() in useMemo.'), { q: Q_AFTER9('po kliknięciu „dodaj 0”', 'after clicking “dodaj 0”'), act: "await ui.click('dodaj 0');" }),
        RC(3, T('Statystyki ocen: tablica <code>GRADES</code> jest podana. Pokaż <code>&lt;p&gt;Średnia: X&lt;/p&gt;</code> (2 miejsca) i <code>&lt;p&gt;Najlepsza: Y&lt;/p&gt;</code> liczone w <code>useMemo</code> z ocen przedmiotu wybranego w <code>&lt;select&gt;</code> (<code>mat</code>, <code>inf</code>, domyślnie <code>inf</code>). Komponent <code>Header</code> (podany) opakuj w <code>memo</code>, by nie renderował się przy zmianie przedmiotu.', 'Grade statistics: the <code>GRADES</code> array is given. Show <code>&lt;p&gt;Średnia: X&lt;/p&gt;</code> (2 places) and <code>&lt;p&gt;Najlepsza: Y&lt;/p&gt;</code> computed in <code>useMemo</code> from the grades of the subject chosen in a <code>&lt;select&gt;</code> (<code>mat</code>, <code>inf</code>, default <code>inf</code>). Wrap the given <code>Header</code> component in <code>memo</code> so that it does not render when the subject changes.'),
          c`import { useState, useMemo, memo } from 'react';

const GRADES = [
  { subject: 'inf', grade: 5 }, { subject: 'mat', grade: 3 }, { subject: 'inf', grade: 6 },
  { subject: 'mat', grade: 4 }, { subject: 'inf', grade: 4 }, { subject: 'mat', grade: 2 },
];
export let headerRenders = 0;

function Header() {
  headerRenders++;
  return <h1>📊 Oceny</h1>;
}

export default function App() {
  return (
    <div>
      <Header />
      <select>
        <option>inf</option>
        <option>mat</option>
      </select>
    </div>
  );
}
`, c`import { useState, useMemo, memo } from 'react';

const GRADES = [
  { subject: 'inf', grade: 5 }, { subject: 'mat', grade: 3 }, { subject: 'inf', grade: 6 },
  { subject: 'mat', grade: 4 }, { subject: 'inf', grade: 4 }, { subject: 'mat', grade: 2 },
];
export let headerRenders = 0;

const Header = memo(function Header() {
  headerRenders++;
  return <h1>📊 Oceny</h1>;
});

export default function App() {
  const [subject, setSubject] = useState('inf');
  const stats = useMemo(() => {
    const g = GRADES.filter(x => x.subject === subject).map(x => x.grade);
    return { avg: g.reduce((a, b) => a + b, 0) / g.length, best: Math.max(...g) };
  }, [subject]);
  return (
    <div>
      <Header />
      <select value={subject} onChange={e => setSubject(e.target.value)}>
        <option>inf</option>
        <option>mat</option>
      </select>
      <p>Średnia: {stats.avg.toFixed(2)}</p>
      <p>Najlepsza: {stats.best}</p>
    </div>
  );
}`, "const m = sess.require('./App.jsx'); const ps = () => ui.qa('p').map(p => ui.norm(p.textContent)).join('|'); if (ps() !== 'Średnia: 5.00|Najlepsza: 6') return '«Dla inf: Średnia: 5.00, Najlepsza: 6|For inf: Średnia: 5.00, Najlepsza: 6»'; const h = m.headerRenders; await ui.select('select', 'mat'); if (ps() !== 'Średnia: 3.00|Najlepsza: 4') return '«Dla mat: Średnia: 3.00, Najlepsza: 4|For mat: Średnia: 3.00, Najlepsza: 4»'; if (m.headerRenders !== h) return '«Header nie może się renderować przy zmianie przedmiotu – użyj memo|Header must not render when the subject changes – use memo»'; if (!/useMemo\\s*\\(/.test(src)) return '«Policz statystyki w useMemo|Compute the statistics in useMemo»';", T('const Header = memo(function Header() {…}); const stats = useMemo(() => {…}, [subject]);', 'const Header = memo(function Header() {…}); const stats = useMemo(() => {…}, [subject]);')),
      ]
    },
    {
      id: 'customhooks', title: T('Własne hooki', 'Custom hooks'),
      theory: T(`<p>Gdy kilka komponentów potrzebuje tej samej logiki ze stanem i efektami (pobieranie danych, licznik, zapis w localStorage, rozmiar okna), wydziel ją do <b>własnego hooka</b> – zwykłej funkcji, której nazwa zaczyna się od <code>use</code> i która wywołuje inne hooki:</p>
<pre>function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    setLoading(true);
    fetch(url)
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(setData, setError)
      .finally(() => setLoading(false));
  }, [url]);
  return { data, loading, error };
}
// użycie:
const { data, loading } = useFetch('https://api.kapipasta.pl/posts');</pre>
<ul><li>prefiks <code>use</code> jest obowiązkowy – po nim React (i linter) rozpoznaje hook i pilnuje zasad hooków,</li>
<li>każdy komponent wywołujący hook dostaje <b>własną kopię</b> stanu – hooki współdzielą logikę, nie dane,</li>
<li>hook może zwracać cokolwiek: wartość, tablicę <code>[value, setValue]</code> lub obiekt.</li></ul>`,
      `<p>When several components need the same logic with state and effects (fetching data, a counter, saving to localStorage, the window size), extract it into a <b>custom hook</b> – a normal function whose name starts with <code>use</code> and which calls other hooks:</p>
<pre>function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    setLoading(true);
    fetch(url)
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(setData, setError)
      .finally(() => setLoading(false));
  }, [url]);
  return { data, loading, error };
}
// usage:
const { data, loading } = useFetch('https://api.kapipasta.pl/posts');</pre>
<ul><li>the <code>use</code> prefix is mandatory – it lets React (and the linter) recognise a hook and enforce the rules of hooks,</li>
<li>every component calling the hook gets <b>its own copy</b> of the state – hooks share logic, not data,</li>
<li>a hook can return anything: a value, an array <code>[value, setValue]</code> or an object.</li></ul>`),
      ex: [
        RX(c`import { useState, useEffect } from 'react';

function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}

function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  useEffect(() => {
    let ignore = false;
    setState(s => ({ ...s, loading: true }));
    fetch(url)
      .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(data => !ignore && setState({ data, loading: false, error: null }))
      .catch(error => !ignore && setState({ data: null, loading: false, error }));
    return () => { ignore = true; };
  }, [url]);
  return state;
}

export default function App() {
  const [name, setName] = useLocalStorage('name', 'Kapi');
  const { data: posts, loading } = useFetch('https://api.kapipasta.pl/posts?_limit=3');
  return (
    <div>
      <input value={name} onChange={e => setName(e.target.value)} />
      <p>Cześć, {name}! (imię zostaje po odświeżeniu)</p>
      {loading ? <p>Ładowanie…</p> : <ul>{posts.map(p => <li key={p.id}>{p.title} ❤ {p.likes}</li>)}</ul>}
    </div>
  );
}`, T('Dwa własne hooki: useLocalStorage (stan zapisywany w przeglądarce) i useFetch (dane + ładowanie + błąd).', 'Two custom hooks: useLocalStorage (state saved in the browser) and useFetch (data + loading + error).')),
      ],
      tasks: [
        QZ(1, T('Która nazwa jest poprawną nazwą własnego hooka?', 'Which name is a correct custom hook name?'), ['useWindowSize', 'getWindowSize', 'WindowSizeHook', 'hookWindowSize'], T('Własny hook musi zaczynać się od use (i dużej litery dalej).', 'A custom hook must start with use (followed by a capital letter).')),
        UIQ(1, c`import { useState } from 'react';
function useCounter(start) {
  const [n, setN] = useState(start);
  return [n, () => setN(x => x + 1)];
}
export default function App() {
  const [a, incA] = useCounter(0);
  const [b, incB] = useCounter(10);
  return <button onClick={() => { incA(); incA(); incB(); }}>{a}/{b}</button>;
}`, ['2/11', '3/11', '2/12', '1/11'], T('Każde wywołanie hooka ma własny stan: a rośnie o 2, b o 1.', 'Every hook call has its own state: a grows by 2, b by 1.'), { q: Q_AFTER9('po jednym kliknięciu', 'after one click'), act: "await ui.click('button');" }),
        FILL(1, T('Uzupełnij hook <code>useToggle</code> i jego użycie.', 'Fill in the <code>useToggle</code> hook and its use.'), c`import { useState } from 'react';
function useToggle(initial = false) {
  const [on, setOn] = ___(initial);
  const toggle = () => setOn(v => !v);
  return [on, toggle];
}
export default function App() {
  const [open, toggleOpen] = ___();
  return <button onClick={toggleOpen}>{open ? '▲ zwiń' : '▼ rozwiń'}</button>;
}`, ['useState', 'useToggle'], T('Hook używa useState w środku, a komponent wywołuje useToggle().', 'The hook uses useState inside, and the component calls useToggle().'), { kind: 'react', check: "await ui.click('button'); if (ui.text() !== '▲ zwiń') return 'nie przełącza';" }),
        RC(2, T('Napisz hook <code>useFetch(url)</code> zwracający <code>{ data, loading }</code> (na start <code>loading: true</code>). Użyj go w <code>App</code> do pobrania <code>https://api.kapipasta.pl/quotes</code>: w trakcie ładowania pokaż <code>&lt;p&gt;Ładowanie…&lt;/p&gt;</code>, potem listę <code>&lt;li&gt;TEKST – AUTOR&lt;/li&gt;</code>.', 'Write a hook <code>useFetch(url)</code> returning <code>{ data, loading }</code> (<code>loading: true</code> at the start). Use it in <code>App</code> to fetch <code>https://api.kapipasta.pl/quotes</code>: while loading show <code>&lt;p&gt;Ładowanie…&lt;/p&gt;</code>, then a list of <code>&lt;li&gt;TEXT – AUTHOR&lt;/li&gt;</code>.'),
          c`import { useState, useEffect } from 'react';

function useFetch(url) {
  // ...
}

export default function App() {
  return <p>Ładowanie…</p>;
}
`, c`import { useState, useEffect } from 'react';

function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    fetch(url)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); });
  }, [url]);
  return { data, loading };
}

export default function App() {
  const { data, loading } = useFetch('https://api.kapipasta.pl/quotes');
  if (loading) return <p>Ładowanie…</p>;
  return <ul>{data.map(q => <li key={q.id}>{q.text} – {q.author}</li>)}</ul>;
}`, "if (!/function\\s+useFetch|const\\s+useFetch/.test(src) || !/useFetch\\(\\s*['\"`]https:\\/\\/api\\.kapipasta\\.pl\\/quotes/.test(src)) return '«Napisz hook useFetch i wywołaj go z adresem /quotes|Write the useFetch hook and call it with the /quotes address»'; if (!/Ładowanie…/.test(src)) return '«Podczas ładowania pokaż Ładowanie…|Show Ładowanie… while loading»'; await ui.wait(20); const li = ui.qa('li').map(l => ui.norm(l.textContent)); if (li.length !== 3 || li[0] !== 'Kto pływa, ten nie tonie. – Kapi') return '«Po pobraniu: 3 cytaty, np. Kto pływa, ten nie tonie. – Kapi|After fetching: 3 quotes, e.g. Kto pływa, ten nie tonie. – Kapi»'; if (ui.has('p')) return '«Po załadowaniu nie pokazuj już Ładowanie…|After loading do not show Ładowanie… anymore»';", T('W hooku: dwa stany i useEffect z [url]; zwróć { data, loading }.', 'In the hook: two states and useEffect with [url]; return { data, loading }.')),
        BUG(2, c`import { useState, useEffect } from 'react';
function getOnline() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  return online;
}
export default function App() {
  const online = getOnline();
  return <p>{online ? '🟢 online' : '🔴 offline'}</p>;
}`, 1, 'function useOnline() {', T('Funkcja wywołuje hooki, więc jest hookiem – musi się nazywać use… (np. useOnline). Inaczej linter i React nie pilnują zasad hooków, a czytelnik nie wie, że w środku jest stan. Zmień nazwę (także przy wywołaniu).', 'The function calls hooks, so it is a hook – it must be named use… (e.g. useOnline). Otherwise the linter and React do not enforce the rules of hooks and the reader does not know there is state inside. Rename it (also at the call).'), { kind: 'react', noerr: true, fixcheck: false, check: "if (/function\\s+get\\w*\\(/.test(src)) return 'nazwa';" }),
        UIQ(2, c`import { useState, useEffect } from 'react';
function useDebounce(value, ms) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return v;
}
export default function App() {
  const [text, setText] = useState('');
  const slow = useDebounce(text, 500);
  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <p>[{slow}]</p>
    </div>
  );
}`, ['[ka]', '[kapi]', '[]', '[k]'], T('Po wpisaniu „ka” minęło 500 ms – wartość opóźniona się ustaliła. Kolejne litery wpisane 200 ms później jeszcze nie „dojechały”, bo każda zmiana restartuje timer.', 'After typing “ka” 500 ms passed – the delayed value settled. The next letters typed 200 ms later have not “arrived” yet, because every change restarts the timer.'), { q: Q_AFTER9('gdy wpiszesz „ka”, odczekasz 600 ms, dopiszesz „pi” i odczekasz 200 ms', 'when you type “ka”, wait 600 ms, add “pi” and wait 200 ms'), act: "await ui.type('input', 'ka'); await ui.wait(600); await ui.type('input', 'kapi'); await ui.wait(200);" }),
        RC(3, T('Napisz hook <code>useLocalStorage(key, initial)</code> działający jak <code>useState</code> (zwraca <code>[value, setValue]</code>), ale zapisujący wartość w <code>localStorage</code> jako JSON i odczytujący ją przy starcie. Użyj go w <code>App</code> dla licznika <code>visits</code> (przycisk <code>+1</code>, akapit <code>Wizyty: N</code>).', 'Write a hook <code>useLocalStorage(key, initial)</code> that works like <code>useState</code> (returns <code>[value, setValue]</code>) but saves the value in <code>localStorage</code> as JSON and reads it at the start. Use it in <code>App</code> for a <code>visits</code> counter (a <code>+1</code> button, a paragraph <code>Wizyty: N</code>).'),
          c`import { useState, useEffect } from 'react';

function useLocalStorage(key, initial) {
  // ...
}

export default function App() {
  return (
    <div>
      <button>+1</button>
      <p>Wizyty: 0</p>
    </div>
  );
}
`, c`import { useState, useEffect } from 'react';

function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

export default function App() {
  const [visits, setVisits] = useLocalStorage('visits', 0);
  return (
    <div>
      <button onClick={() => setVisits(v => v + 1)}>+1</button>
      <p>Wizyty: {visits}</p>
    </div>
  );
}`, "if (!/useLocalStorage\\(\\s*['\"`]visits/.test(src)) return '«Użyj useLocalStorage(\"visits\", 0) w App|Use useLocalStorage(\"visits\", 0) in App»'; if (ui.text('p') !== 'Wizyty: 0') return '«Na start: Wizyty: 0|At the start: Wizyty: 0»'; await ui.click('+1'); await ui.click('+1'); if (ui.text('p') !== 'Wizyty: 2') return '«Po dwóch kliknięciach: Wizyty: 2|After two clicks: Wizyty: 2»'; if (sess.storage('local').getItem('visits') !== '2') return '«W localStorage pod kluczem visits ma być \"2\" (JSON)|localStorage key visits must contain \"2\" (JSON)»'; await sess.reload(); await ui.wait(0); if (ui.text('p') !== 'Wizyty: 2') return '«Po odświeżeniu strony licznik ma się wczytać: Wizyty: 2|After a page refresh the counter must load: Wizyty: 2»';", T('useState(() => { const s = localStorage.getItem(key); return s !== null ? JSON.parse(s) : initial; }) + useEffect zapisujący JSON.stringify(value).', 'useState(() => { const s = localStorage.getItem(key); return s !== null ? JSON.parse(s) : initial; }) + a useEffect saving JSON.stringify(value).')),
        QZ(3, T('Dwa komponenty wywołują ten sam własny hook <code>useCounter()</code>. Co jest prawdą?', 'Two components call the same custom hook <code>useCounter()</code>. What is true?'), [T('Każdy ma własny, niezależny stan – hook współdzieli logikę, nie dane', 'Each has its own independent state – the hook shares logic, not data'), T('Oba współdzielą jeden licznik', 'Both share one counter'), T('Drugi komponent dostanie błąd', 'The second component gets an error'), T('Stan jest wspólny tylko w obrębie jednego pliku', 'The state is shared only within one file')], T('Do współdzielenia danych służy wspólny stan u rodzica albo kontekst.', 'To share data, use state in a common parent or context.')),
      ]
    }
  ]
});
