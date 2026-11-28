// Dział 8: Stan komponentów – useState
const Q_UI_AFTER = (what, whatEn) => T(`Co wyświetli komponent ${what}? (sam tekst strony)`, `What will the component display ${whatEn}? (page text only)`);
CH({
  id: 'state', icon: { mage: '🌀', rogue: '🎲', cleric: '🔥' },
  name: { neutral: 'StateUseState', mage: T('Księga Zmiennych Zaklęć', 'Tome of Shifting Spells'), rogue: T('Kryjówka Łupów', 'Hideout of Loot'), cleric: T('Świątynia Wiecznego Ognia', 'Temple of the Eternal Flame') },
  topic: T('useState, ponowne renderowanie, aktualizacja funkcyjna, formularze kontrolowane, stan tablic i obiektów bez mutacji', 'useState, re-rendering, functional updates, controlled forms, array and object state without mutation'),
  outcomes: T('Zarządza stanem komponentu hookiem useState; programuje formularze kontrolowane i aktualizuje stan tablic oraz obiektów w sposób niezmienny (3.3).', 'Manages component state with the useState hook; programs controlled forms and updates array and object state immutably (3.3).'),
  lessons: [
    {
      id: 'usestate', title: T('useState – pamięć komponentu', 'useState – a component\'s memory'),
      theory: T(`<p>Zwykła zmienna w komponencie „zapomina” wartość przy każdym renderze, a jej zmiana nie odświeża ekranu. Do danych, które się zmieniają, służy <b>stan</b> – hook <code>useState</code>:</p>
<pre>import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);   // [wartość, funkcja ustawiająca]
  return <button onClick={() => setCount(count + 1)}>Kliknięto {count} razy</button>;
}</pre>
<ul><li><code>useState(0)</code> zwraca parę: aktualną wartość i funkcję, która ją zmienia; <code>0</code> to wartość początkowa,</li>
<li>wywołanie <code>setCount(…)</code> zapisuje nową wartość i każe Reactowi <b>ponownie wyrenderować</b> komponent,</li>
<li>w danym renderze <code>count</code> jest stałą („migawką”) – po <code>setCount(count + 1)</code> nadal ma starą wartość aż do następnego renderu,</li>
<li>gdy nowa wartość zależy od poprzedniej, użyj <b>aktualizacji funkcyjnej</b>: <code>setCount(c =&gt; c + 1)</code>,</li>
<li>każde użycie komponentu ma <b>własny</b> stan.</li></ul>
<p><b>Zasady hooków</b>: wywołuj je tylko na najwyższym poziomie komponentu (nie w <code>if</code>, pętlach ani zwykłych funkcjach) i tylko w komponentach albo własnych hookach.</p>`,
      `<p>A normal variable in a component “forgets” its value on every render, and changing it does not refresh the screen. Data that changes lives in <b>state</b> – the <code>useState</code> hook:</p>
<pre>import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);   // [value, setter function]
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}</pre>
<ul><li><code>useState(0)</code> returns a pair: the current value and a function that changes it; <code>0</code> is the initial value,</li>
<li>calling <code>setCount(…)</code> stores the new value and tells React to <b>re-render</b> the component,</li>
<li>within one render <code>count</code> is a constant (a “snapshot”) – after <code>setCount(count + 1)</code> it still has the old value until the next render,</li>
<li>when the new value depends on the previous one, use a <b>functional update</b>: <code>setCount(c =&gt; c + 1)</code>,</li>
<li>every use of a component has <b>its own</b> state.</li></ul>
<p><b>Rules of hooks</b>: call them only at the top level of a component (not inside <code>if</code>, loops or normal functions) and only in components or custom hooks.</p>`),
      ex: [
        RX(c`import { useState } from 'react';

function Counter({ label }) {
  const [count, setCount] = useState(0);
  return (
    <p>
      {label}: <b>{count}</b>{' '}
      <button onClick={() => setCount(count + 1)}>+1</button>{' '}
      <button onClick={() => { setCount(c => c + 1); setCount(c => c + 1); }}>+2</button>{' '}
      <button onClick={() => setCount(0)}>reset</button>
    </p>
  );
}
export default function App() {
  const [dark, setDark] = useState(false);
  return (
    <div style={{ background: dark ? '#20232a' : '#fff', color: dark ? '#fff' : '#000', padding: 8 }}>
      <Counter label="🍊" />
      <Counter label="🍉" />
      <button onClick={() => setDark(d => !d)}>{dark ? '☀️ jasny' : '🌙 ciemny'}</button>
    </div>
  );
}`, T('Każdy Counter ma własny stan. +2 używa aktualizacji funkcyjnej, a przełącznik motywu – stanu logicznego.', 'Each Counter has its own state. +2 uses functional updates, and the theme switch uses boolean state.'), { scene: { s: 'boxes', vars: [['count (🍊)', '0 → 1 → 3', 'state'], ['count (🍉)', '0', 'state'], ['dark', 'false ⇄ true', 'state']] } }),
      ],
      tasks: [
        UIQ(1, c`import { useState } from 'react';
export default function App() {
  const [n, setN] = useState(5);
  return <button onClick={() => setN(n + 1)}>Licznik: {n}</button>;
}`, ['Licznik: 7', 'Licznik: 5', 'Licznik: 6', 'Licznik: 52'], T('Każde kliknięcie ustawia n + 1 i renderuje komponent ponownie: 5 → 6 → 7.', 'Each click sets n + 1 and re-renders the component: 5 → 6 → 7.'), { q: Q_UI_AFTER('po dwóch kliknięciach przycisku', 'after two clicks of the button'), act: "await ui.click('button'); await ui.click('button');" }),
        QZ(1, T('Co zwraca <code>useState(0)</code>?', 'What does <code>useState(0)</code> return?'), [T('Tablicę [aktualna wartość, funkcja do jej zmiany]', 'An array [current value, function to change it]'), T('Liczbę 0', 'The number 0'), T('Obiekt { value, set }', 'An object { value, set }'), T('Funkcję zwracającą 0', 'A function returning 0')], T('Dlatego piszemy const [count, setCount] = useState(0); – destrukturyzacja tablicy.', 'That is why we write const [count, setCount] = useState(0); – array destructuring.')),
        FILL(1, T('Uzupełnij, aby kliknięcie zwiększało licznik o 1.', 'Fill in so that a click increases the counter by 1.'), c`import { useState } from 'react';
export default function App() {
  const [count, setCount] = useState(0);
  return <button onClick={() => ___(count + 1)}>{count}</button>;
}`, ['setCount'], T('Stan zmieniamy wyłącznie funkcją zwróconą przez useState.', 'State is changed only with the function returned by useState.'), { kind: 'react', check: "await ui.click('button'); if (ui.text() !== '1') return 'Licznik nie wzrósł';" }),
        RC(1, T('Zrób przełącznik: przycisk z napisem <code>Włącz</code>, który po kliknięciu zmienia się na <code>Wyłącz</code> (i z powrotem). Nad przyciskiem akapit <code>Lampa: ON</code> albo <code>Lampa: OFF</code> (na start OFF).', 'Make a toggle: a button saying <code>Włącz</code> that changes to <code>Wyłącz</code> when clicked (and back). Above the button a paragraph <code>Lampa: ON</code> or <code>Lampa: OFF</code> (OFF at the start).'),
          c`import { useState } from 'react';

export default function App() {
  return (
    <div>
      <p>Lampa: OFF</p>
      <button>Włącz</button>
    </div>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [on, setOn] = useState(false);
  return (
    <div>
      <p>Lampa: {on ? 'ON' : 'OFF'}</p>
      <button onClick={() => setOn(!on)}>{on ? 'Wyłącz' : 'Włącz'}</button>
    </div>
  );
}`, "if (ui.text('p') !== 'Lampa: OFF' || ui.text('button') !== 'Włącz') return '«Na start: Lampa: OFF i przycisk Włącz|At the start: Lampa: OFF and the button Włącz»'; await ui.click('button'); if (ui.text('p') !== 'Lampa: ON' || ui.text('button') !== 'Wyłącz') return '«Po kliknięciu: Lampa: ON i przycisk Wyłącz|After a click: Lampa: ON and the button Wyłącz»'; await ui.click('button'); if (ui.text('p') !== 'Lampa: OFF') return '«Drugie kliknięcie wyłącza lampę|The second click turns the lamp off»';", T('const [on, setOn] = useState(false); onClick={() => setOn(!on)}', 'const [on, setOn] = useState(false); onClick={() => setOn(!on)}')),
        BUG(1, c`export default function App() {
  let count = 0;
  return (
    <button onClick={() => { count++; console.log(count); }}>
      Kliknięto {count}
    </button>
  );
}`, 1, "const [count, setCount] = React.useState(0);", T('Zwykła zmienna zmienia się, ale React o tym nie wie – ekran stoi na 0. Zmienne dane trzymamy w stanie (useState) i zmieniamy przez setCount.', 'A normal variable changes, but React does not know – the screen stays at 0. Changing data lives in state (useState) and is changed with setCount.'), { kind: 'react', noerr: true, fixcheck: false, check: "await ui.click('button'); if (ui.text() !== 'Kliknięto 1') return 'ekran nie pokazuje 1 po kliknięciu';" }),
        UIQ(2, c`import { useState } from 'react';
export default function App() {
  const [n, setN] = useState(0);
  function addThree() {
    setN(n + 1);
    setN(n + 1);
    setN(n + 1);
  }
  return <button onClick={addThree}>{n}</button>;
}`, ['1', '3', '0', '111'], T('W tym renderze n to 0, więc trzy razy ustawiamy 0 + 1. Pomogłoby setN(x => x + 1).', 'In this render n is 0, so we set 0 + 1 three times. setN(x => x + 1) would help.'), { q: Q_UI_AFTER('po jednym kliknięciu', 'after one click'), act: "await ui.click('button');" }),
        UIQ(2, c`import { useState } from 'react';
export default function App() {
  const [n, setN] = useState(0);
  function addThree() {
    setN(x => x + 1);
    setN(x => x + 1);
    setN(x => x + 1);
  }
  return <button onClick={addThree}>{n}</button>;
}`, ['3', '1', '0', '6'], T('Aktualizacja funkcyjna dostaje najnowszą wartość – trzy wywołania dają 3.', 'A functional update receives the latest value – three calls give 3.'), { q: Q_UI_AFTER('po jednym kliknięciu', 'after one click'), act: "await ui.click('button');" }),
        RC(2, T('Licznik pomarańczy: wyświetl <code>&lt;h2&gt;🍊 × N&lt;/h2&gt;</code> i przyciski <code>-</code>, <code>+</code>, <code>+5</code>. Licznik nie może spaść poniżej 0. Do zmian używaj aktualizacji funkcyjnej.', 'An orange counter: show <code>&lt;h2&gt;🍊 × N&lt;/h2&gt;</code> and the buttons <code>-</code>, <code>+</code>, <code>+5</code>. The counter must not go below 0. Use functional updates.'),
          c`import { useState } from 'react';

export default function App() {
  return (
    <div>
      <h2>🍊 × 0</h2>
    </div>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [n, setN] = useState(0);
  return (
    <div>
      <h2>🍊 × {n}</h2>
      <button onClick={() => setN(x => Math.max(0, x - 1))}>-</button>
      <button onClick={() => setN(x => x + 1)}>+</button>
      <button onClick={() => setN(x => x + 5)}>+5</button>
    </div>
  );
}`, "const h = () => ui.text('h2'); await ui.click('+5'); await ui.click('+'); if (h() !== '🍊 × 6') return '«+5 i + mają dać 6|+5 and + must give 6»'; for (let i = 0; i < 8; i++) await ui.click('-'); if (h() !== '🍊 × 0') return '«Licznik nie może zejść poniżej 0|The counter must not go below 0»'; if (!/set\\w+\\(\\s*\\w+\\s*=>/.test(src)) return '«Użyj aktualizacji funkcyjnej, np. setN(x => x + 1)|Use functional updates, e.g. setN(x => x + 1)»';", T('setN(x => Math.max(0, x - 1)) pilnuje zera.', 'setN(x => Math.max(0, x - 1)) keeps it at zero or more.')),
        BUG(2, c`import { useState } from 'react';
export default function App() {
  const [likes, setLikes] = useState(0);
  if (likes > 3) {
    const [msg] = useState('Popularne!');
  }
  return <button onClick={() => setLikes(likes + 1)}>❤ {likes}</button>;
}`, 4, "const msg = 'Popularne!';", T('Hooka nie wolno wywoływać warunkowo – kolejność hooków musi być taka sama w każdym renderze. Po 4. kliknięciu React zgłasza błąd (inna liczba hooków).', 'A hook must not be called conditionally – the order of hooks must be the same in every render. After the 4th click React reports an error (a different number of hooks).'), { kind: 'react', cause: true, act: "for (let i = 0; i < 5; i++) await ui.click('button');", check: "for (let i = 0; i < 5; i++) await ui.click('button'); if (ui.text() !== '❤ 5') return 'licznik';" }),
        QZ(2, T('Dwa komponenty <code>&lt;Counter /&gt;</code> obok siebie. Co się stanie po kliknięciu „+1” w pierwszym?', 'Two <code>&lt;Counter /&gt;</code> components side by side. What happens after clicking “+1” in the first one?'), [T('Zmieni się tylko pierwszy licznik', 'Only the first counter changes'), T('Zmienią się oba', 'Both change'), T('Żaden – stan jest wspólny dla pliku', 'None – the state is shared by the file'), T('Strona się przeładuje', 'The page reloads')], T('Każde użycie komponentu ma własny, niezależny stan.', 'Every use of a component has its own independent state.')),
        UIQ(3, c`import { useState } from 'react';
export default function App() {
  const [n, setN] = useState(0);
  function click() {
    setN(n + 5);
    setN(x => x * 2);
    console.log('w handlerze n =', n);
  }
  return <button onClick={click}>{n}</button>;
}`, ['10', '5', '0', '20'], T('Aktualizacje wykonują się po kolei: najpierw ustaw 0 + 5 = 5, potem 5 * 2 = 10. W handlerze n nadal jest 0 (migawka).', 'The updates run in order: first set 0 + 5 = 5, then 5 * 2 = 10. Inside the handler n is still 0 (a snapshot).'), { q: Q_UI_AFTER('po jednym kliknięciu', 'after one click'), act: "await ui.click('button');" }),
        RC(3, T('Zrób <b>quiz z punktacją</b>: wyświetl pytanie <code>2 + 2 = ?</code> i trzy przyciski <code>3</code>, <code>4</code>, <code>5</code>. Kliknięcie poprawnej odpowiedzi dodaje punkt, złej – odejmuje (nie mniej niż 0). Pod spodem <code>&lt;p&gt;Punkty: N&lt;/p&gt;</code> oraz <code>&lt;p&gt;Ostatnio: dobrze&lt;/p&gt;</code> / <code>źle</code> (przed pierwszą odpowiedzią tego akapitu ma nie być).', 'Make a <b>scoring quiz</b>: show the question <code>2 + 2 = ?</code> and three buttons <code>3</code>, <code>4</code>, <code>5</code>. Clicking the right answer adds a point, a wrong one subtracts (not below 0). Below <code>&lt;p&gt;Punkty: N&lt;/p&gt;</code> and <code>&lt;p&gt;Ostatnio: dobrze&lt;/p&gt;</code> / <code>źle</code> (before the first answer that paragraph must not exist).'),
          c`import { useState } from 'react';

export default function App() {
  return <div>2 + 2 = ?</div>;
}
`, c`import { useState } from 'react';

export default function App() {
  const [points, setPoints] = useState(0);
  const [last, setLast] = useState(null);
  function answer(n) {
    const ok = n === 4;
    setPoints(p => (ok ? p + 1 : Math.max(0, p - 1)));
    setLast(ok ? 'dobrze' : 'źle');
  }
  return (
    <div>
      <h3>2 + 2 = ?</h3>
      {[3, 4, 5].map(n => <button key={n} onClick={() => answer(n)}>{n}</button>)}
      <p>Punkty: {points}</p>
      {last && <p>Ostatnio: {last}</p>}
    </div>
  );
}`, "const ps = () => ui.qa('p').map(p => ui.norm(p.textContent)).join('|'); if (ps() !== 'Punkty: 0') return '«Na start tylko: Punkty: 0|At the start only: Punkty: 0»'; await ui.click('4'); await ui.click('4'); if (ps() !== 'Punkty: 2|Ostatnio: dobrze') return '«Po dwóch dobrych odpowiedziach: Punkty: 2, Ostatnio: dobrze|After two right answers: Punkty: 2, Ostatnio: dobrze»'; await ui.click('3'); await ui.click('5'); await ui.click('5'); if (ps() !== 'Punkty: 0|Ostatnio: źle') return '«Po trzech złych: Punkty: 0 (nie mniej), Ostatnio: źle|After three wrong ones: Punkty: 0 (not less), Ostatnio: źle»';", T('Dwa stany: points i last (null na start). {last && <p>Ostatnio: {last}</p>}', 'Two states: points and last (null at the start). {last && <p>Ostatnio: {last}</p>}')),
        BUG(3, c`import { useState } from 'react';
export default function App() {
  const [n, setN] = useState(0);
  setN(n + 1);
  return <p>{n}</p>;
}`, 3, 'const clicks = n;', T('setN wywołane podczas renderowania zmienia stan → nowy render → znowu setN… React przerywa: Too many re-renders. React limits the number of renders to prevent an infinite loop. Stan zmieniaj w obsłudze zdarzeń (lub efektach).', 'setN called while rendering changes the state → a new render → setN again… React stops: Too many re-renders. React limits the number of renders to prevent an infinite loop. Change state in event handlers (or effects).'), { kind: 'react', cause: true }),
        RC(3, T('Zrób <b>stoper kliknięć</b>: przycisk <code>Klik!</code> liczy kliknięcia, a przycisk <code>Rekord</code> zapisuje bieżący wynik jako rekord, jeśli jest większy od poprzedniego, i zeruje licznik. Wyświetl <code>&lt;p&gt;Teraz: N&lt;/p&gt;</code> i <code>&lt;p&gt;Rekord: M&lt;/p&gt;</code>.', 'Make a <b>click race</b>: the <code>Klik!</code> button counts clicks, and the <code>Rekord</code> button saves the current score as the record if it is higher than the previous one, and resets the counter. Show <code>&lt;p&gt;Teraz: N&lt;/p&gt;</code> and <code>&lt;p&gt;Rekord: M&lt;/p&gt;</code>.'),
          c`import { useState } from 'react';

export default function App() {
  return <div></div>;
}
`, c`import { useState } from 'react';

export default function App() {
  const [now, setNow] = useState(0);
  const [best, setBest] = useState(0);
  function saveRecord() {
    setBest(b => Math.max(b, now));
    setNow(0);
  }
  return (
    <div>
      <button onClick={() => setNow(n => n + 1)}>Klik!</button>
      <button onClick={saveRecord}>Rekord</button>
      <p>Teraz: {now}</p>
      <p>Rekord: {best}</p>
    </div>
  );
}`, "const st = () => ui.qa('p').map(p => ui.norm(p.textContent)).join('|'); for (let i = 0; i < 3; i++) await ui.click('Klik!'); await ui.click('Rekord'); if (st() !== 'Teraz: 0|Rekord: 3') return '«Po 3 kliknięciach i Rekord: Teraz: 0, Rekord: 3|After 3 clicks and Rekord: Teraz: 0, Rekord: 3»'; await ui.click('Klik!'); await ui.click('Rekord'); if (st() !== 'Teraz: 0|Rekord: 3') return '«Gorszy wynik (1) nie może nadpisać rekordu 3|A worse score (1) must not overwrite the record 3»'; for (let i = 0; i < 5; i++) await ui.click('Klik!'); await ui.click('Rekord'); if (st() !== 'Teraz: 0|Rekord: 5') return '«Lepszy wynik (5) zostaje nowym rekordem|A better score (5) becomes the new record»';", T('setBest(b => Math.max(b, now)); setNow(0);', 'setBest(b => Math.max(b, now)); setNow(0);')),
      ]
    },
    {
      id: 'forms', title: T('Formularze kontrolowane', 'Controlled forms'),
      theory: T(`<p>W React pola formularza zwykle są <b>kontrolowane</b>: wartość pola pochodzi ze stanu (<code>value</code>), a każda zmiana aktualizuje stan (<code>onChange</code>):</p>
<pre>const [name, setName] = useState('');
<input value={name} onChange={e => setName(e.target.value)} /></pre>
<p>Dzięki temu stan zawsze zgadza się z tym, co widać na ekranie – można go walidować, pokazywać podgląd na żywo, czyścić pole.</p>
<ul><li><code>&lt;textarea value={…}&gt;</code> i <code>&lt;select value={…}&gt;</code> działają tak samo,</li>
<li>pole wyboru: <code>&lt;input type="checkbox" checked={agree} onChange={e =&gt; setAgree(e.target.checked)} /&gt;</code>,</li>
<li>liczby z pól to tekst – zamieniaj je <code>Number(e.target.value)</code>,</li>
<li>formularz obsługujemy w <code>onSubmit</code> na <code>&lt;form&gt;</code> z <code>e.preventDefault()</code>; po wysłaniu możemy wyczyścić pola, ustawiając stan na <code>''</code>.</li></ul>
<p><code>value</code> bez <code>onChange</code> daje pole „tylko do odczytu” – React wypisze ostrzeżenie.</p>`,
      `<p>In React form fields are usually <b>controlled</b>: the field value comes from state (<code>value</code>), and every change updates the state (<code>onChange</code>):</p>
<pre>const [name, setName] = useState('');
<input value={name} onChange={e => setName(e.target.value)} /></pre>
<p>This way the state always matches what is on screen – you can validate it, show a live preview, clear the field.</p>
<ul><li><code>&lt;textarea value={…}&gt;</code> and <code>&lt;select value={…}&gt;</code> work the same way,</li>
<li>a checkbox: <code>&lt;input type="checkbox" checked={agree} onChange={e =&gt; setAgree(e.target.checked)} /&gt;</code>,</li>
<li>numbers from fields are strings – convert them with <code>Number(e.target.value)</code>,</li>
<li>handle the form in <code>onSubmit</code> on the <code>&lt;form&gt;</code> with <code>e.preventDefault()</code>; after submitting you can clear the fields by setting the state to <code>''</code>.</li></ul>
<p><code>value</code> without <code>onChange</code> makes a “read-only” field – React prints a warning.</p>`),
      ex: [
        RX(c`import { useState } from 'react';

export default function App() {
  const [name, setName] = useState('');
  const [fruit, setFruit] = useState('🍊');
  const [qty, setQty] = useState(1);
  const [gift, setGift] = useState(false);
  const [orders, setOrders] = useState([]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setOrders([...orders, \`\${name}: \${qty} × \${fruit}\${gift ? ' 🎁' : ''}\`]);
    setName('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Imię" />
      <select value={fruit} onChange={e => setFruit(e.target.value)}>
        <option>🍊</option>
        <option>🍉</option>
        <option>🍎</option>
      </select>
      <input type="number" min="1" value={qty} onChange={e => setQty(Number(e.target.value))} />
      <label><input type="checkbox" checked={gift} onChange={e => setGift(e.target.checked)} /> prezent</label>
      <button>Zamów</button>
      <p>Podgląd: {name || '…'} – {qty} × {fruit}</p>
      <ul>{orders.map((o, i) => <li key={i}>{o}</li>)}</ul>
    </form>
  );
}`, T('Każde pole jest kontrolowane przez stan. Podgląd zmienia się na żywo, a po wysłaniu pole imienia się czyści.', 'Every field is controlled by state. The preview updates live, and after submitting the name field is cleared.')),
      ],
      tasks: [
        LOOK(1, T('Odtwórz wygląd: formularz logowania <code>&lt;form className="login"&gt;</code> z nagłówkiem <code>&lt;h2&gt;Zaloguj się&lt;/h2&gt;</code>, dwoma etykietami z polami (<code>Login</code> – <code>type="text"</code>, <code>name="login"</code>; <code>Hasło</code> – <code>type="password"</code>, <code>name="haslo"</code>), polem wyboru <code>Zapamiętaj mnie</code> i przyciskiem <code>Wejdź</code>. Pola mają być kontrolowane (stan + onChange).', 'Rebuild the look: a login form <code>&lt;form className="login"&gt;</code> with the heading <code>&lt;h2&gt;Zaloguj się&lt;/h2&gt;</code>, two labels with fields (<code>Login</code> – <code>type="text"</code>, <code>name="login"</code>; <code>Hasło</code> – <code>type="password"</code>, <code>name="haslo"</code>), a <code>Zapamiętaj mnie</code> checkbox and a <code>Wejdź</code> button. The fields must be controlled (state + onChange).'),
          c`import { useState } from 'react';

export default function App() {
  return <form className="login"></form>;
}
`, c`import { useState } from 'react';

export default function App() {
  const [login, setLogin] = useState('');
  const [pass, setPass] = useState('');
  const [remember, setRemember] = useState(false);
  return (
    <form className="login">
      <h2>Zaloguj się</h2>
      <label>Login <input type="text" name="login" value={login} onChange={e => setLogin(e.target.value)} /></label>
      <label>Hasło <input type="password" name="haslo" value={pass} onChange={e => setPass(e.target.value)} /></label>
      <label><input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} /> Zapamiętaj mnie</label>
      <button>Wejdź</button>
    </form>
  );
}`, T('form.login → h2, trzy label (dwa z polami tekstowymi, jeden z checkboxem), button. Każde pole: value/checked + onChange.', 'form.login → h2, three labels (two with text fields, one with a checkbox), a button. Every field: value/checked + onChange.'), { check: "if ((src.match(/onChange=/g) || []).length < 3) return '«Wszystkie trzy pola mają być kontrolowane (onChange)|All three fields must be controlled (onChange)»'; await ui.type('input[name=login]', 'kapi'); if (ui.q('input[name=login]').value !== 'kapi') return '«Pole login ma działać|The login field must work»';" }),
        FILL(1, T('Uzupełnij, aby pole aktualizowało stan <code>text</code>.', 'Fill in so that the field updates the <code>text</code> state.'), c`import { useState } from 'react';
export default function App() {
  const [text, setText] = useState('');
  return (
    <div>
      <input value={text} onChange={e => setText(e.target.___)} />
      <p>{text}</p>
    </div>
  );
}`, ['value'], T('e.target to pole, a e.target.value – jego aktualny tekst.', 'e.target is the field, and e.target.value is its current text.'), { kind: 'react', check: "await ui.type('input', 'Kapi'); if (ui.text('p') !== 'Kapi') return 'Podgląd nie działa';" }),
        RC(1, T('Pole tekstowe i podgląd na żywo: pod polem akapit <code>Cześć, IMIĘ!</code> z tym, co wpisano. Gdy pole jest puste – <code>Cześć, nieznajomy!</code>.', 'A text field with a live preview: below it a paragraph <code>Cześć, NAME!</code> with what was typed. When the field is empty – <code>Cześć, nieznajomy!</code>.'),
          c`import { useState } from 'react';

export default function App() {
  return (
    <div>
      <input placeholder="Twoje imię" />
      <p>Cześć, nieznajomy!</p>
    </div>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [name, setName] = useState('');
  return (
    <div>
      <input placeholder="Twoje imię" value={name} onChange={e => setName(e.target.value)} />
      <p>Cześć, {name || 'nieznajomy'}!</p>
    </div>
  );
}`, "if (ui.text('p') !== 'Cześć, nieznajomy!') return '«Na start: Cześć, nieznajomy!|At the start: Cześć, nieznajomy!»'; await ui.type('input', 'Ola'); if (ui.text('p') !== 'Cześć, Ola!') return '«Po wpisaniu Ola: Cześć, Ola!|After typing Ola: Cześć, Ola!»'; await ui.type('input', ''); if (ui.text('p') !== 'Cześć, nieznajomy!') return '«Pusty tekst: Cześć, nieznajomy!|Empty text: Cześć, nieznajomy!»';", T('value={name} onChange={e => setName(e.target.value)}, a w akapicie {name || "nieznajomy"}.', 'value={name} onChange={e => setName(e.target.value)}, and in the paragraph {name || "nieznajomy"}.')),
        BUG(1, c`import { useState } from 'react';
export default function App() {
  const [city, setCity] = useState('Gdańsk');
  return <input value={city} />;
}`, 3, 'return <input value={city} onChange={e => setCity(e.target.value)} />;', T('Pole ma value, ale nie ma onChange – nie da się w nim pisać. React ostrzega: You provided a `value` prop to a form field without an `onChange` handler.', 'The field has value but no onChange – you cannot type in it. React warns: You provided a `value` prop to a form field without an `onChange` handler.'), { kind: 'react', warn: true }),
        UIQ(1, c`import { useState } from 'react';
export default function App() {
  const [a, setA] = useState('');
  return (
    <div>
      <input value={a} onChange={e => setA(e.target.value.toUpperCase())} />
      <p>{a.length} znaki: {a}</p>
    </div>
  );
}`, ['4 znaki: KAPI', '4 znaki: kapi', '0 znaki:', '4 znaki: Kapi'], T('Kontrolowane pole pokazuje to, co jest w stanie – a do stanu trafia tekst wielkimi literami.', 'A controlled field shows what is in the state – and the state gets the text in capital letters.'), { q: Q_UI_AFTER('po wpisaniu w pole „kapi”', 'after typing “kapi” into the field'), act: "await ui.type('input', 'kapi');" }),
        RC(2, T('Formularz z polem <code>&lt;input&gt;</code> i przyciskiem <code>Dodaj</code>. Wysłanie formularza (bez przeładowania strony!) dodaje tekst z pola do listy <code>&lt;ul&gt;</code> i czyści pole. Pustego tekstu (same spacje) nie dodawaj.', 'A form with an <code>&lt;input&gt;</code> field and an <code>Dodaj</code> button. Submitting the form (without reloading the page!) adds the text from the field to a <code>&lt;ul&gt;</code> list and clears the field. Do not add empty text (only spaces).'),
          c`import { useState } from 'react';

export default function App() {
  return (
    <form>
      <input placeholder="Nowe zadanie" />
      <button>Dodaj</button>
      <ul></ul>
    </form>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');
  const [items, setItems] = useState([]);
  function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setItems([...items, text.trim()]);
    setText('');
  }
  return (
    <form onSubmit={handleSubmit}>
      <input placeholder="Nowe zadanie" value={text} onChange={e => setText(e.target.value)} />
      <button>Dodaj</button>
      <ul>{items.map((it, i) => <li key={i}>{it}</li>)}</ul>
    </form>
  );
}`, "await ui.type('input', 'Zjeść pomarańczę'); await ui.click('Dodaj'); await ui.type('input', 'Popływać'); await ui.click('Dodaj'); await ui.type('input', '   '); await ui.click('Dodaj'); if (sess.reloads) return '«Strona się przeładowała – brakuje e.preventDefault()|The page reloaded – e.preventDefault() is missing»'; const li = ui.qa('li').map(x => ui.norm(x.textContent)).join('|'); if (li !== 'Zjeść pomarańczę|Popływać') return '«Lista ma mieć: Zjeść pomarańczę, Popływać (bez pustych)|The list must have: Zjeść pomarańczę, Popływać (no empty items)»'; if (ui.q('input').value !== '   ' && ui.q('input').value !== '') return '«Pole ma się czyścić po dodaniu|The field must clear after adding»'; if (ui.q('input').value === '' ) { } ", T('onSubmit={handleSubmit} na <form>; w handleSubmit: e.preventDefault(), sprawdź text.trim(), setItems([...items, text]), setText("").', 'onSubmit={handleSubmit} on <form>; in handleSubmit: e.preventDefault(), check text.trim(), setItems([...items, text]), setText("").')),
        UIQ(2, c`import { useState } from 'react';
export default function App() {
  const [qty, setQty] = useState(1);
  return (
    <div>
      <input type="number" value={qty} onChange={e => setQty(e.target.value)} />
      <p>Razem: {qty + 1}</p>
    </div>
  );
}`, ['Razem: 31', 'Razem: 4', 'Razem: 2', 'Razem: NaN'], T('e.target.value to zawsze tekst – "3" + 1 skleja się w "31". Trzeba Number(e.target.value).', 'e.target.value is always a string – "3" + 1 joins into "31". You need Number(e.target.value).'), { q: Q_UI_AFTER('po wpisaniu w pole liczby 3', 'after typing the number 3 into the field'), act: "await ui.type('input', '3');" }),
        RC(2, T('Kalkulator napiwku: pole liczby <code>kwota</code> (placeholder <code>kwota</code>), lista wyboru <code>&lt;select&gt;</code> z opcjami 10, 15, 20 (procent napiwku, domyślnie 10) i akapit <code>Napiwek: X zł</code> z wynikiem zaokrąglonym do 2 miejsc. Pusta kwota liczy się jako 0.', 'A tip calculator: a number field <code>kwota</code> (placeholder <code>kwota</code>), a <code>&lt;select&gt;</code> with options 10, 15, 20 (tip percent, default 10) and a paragraph <code>Napiwek: X zł</code> with the result rounded to 2 places. An empty amount counts as 0.'),
          c`import { useState } from 'react';

export default function App() {
  return (
    <div>
      <input type="number" placeholder="kwota" />
      <select>
        <option>10</option>
        <option>15</option>
        <option>20</option>
      </select>
      <p>Napiwek: 0.00 zł</p>
    </div>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [amount, setAmount] = useState('');
  const [pct, setPct] = useState('10');
  const tip = (Number(amount) || 0) * Number(pct) / 100;
  return (
    <div>
      <input type="number" placeholder="kwota" value={amount} onChange={e => setAmount(e.target.value)} />
      <select value={pct} onChange={e => setPct(e.target.value)}>
        <option>10</option>
        <option>15</option>
        <option>20</option>
      </select>
      <p>Napiwek: {tip.toFixed(2)} zł</p>
    </div>
  );
}`, "if (ui.text('p') !== 'Napiwek: 0.00 zł') return '«Na start: Napiwek: 0.00 zł|At the start: Napiwek: 0.00 zł»'; await ui.type('input', '80'); if (ui.text('p') !== 'Napiwek: 8.00 zł') return '«80 zł i 10%: Napiwek: 8.00 zł|80 zł and 10%: Napiwek: 8.00 zł»'; await ui.select('select', '15'); if (ui.text('p') !== 'Napiwek: 12.00 zł') return '«80 zł i 15%: Napiwek: 12.00 zł|80 zł and 15%: Napiwek: 12.00 zł»'; await ui.type('input', '33.3'); await ui.select('select', '20'); if (ui.text('p') !== 'Napiwek: 6.66 zł') return '«33.3 zł i 20%: Napiwek: 6.66 zł|33.3 zł and 20%: Napiwek: 6.66 zł»';", T('Dwa stany: kwota i procent. Wynik licz w trakcie renderowania: (Number(amount) || 0) * Number(pct) / 100.', 'Two states: the amount and the percent. Compute the result while rendering: (Number(amount) || 0) * Number(pct) / 100.')),
        FILL(2, T('Uzupełnij, aby pole wyboru było kontrolowane (zaznaczenie w stanie <code>agree</code>).', 'Fill in so that the checkbox is controlled (the checked state in <code>agree</code>).'), c`import { useState } from 'react';
export default function App() {
  const [agree, setAgree] = useState(false);
  return (
    <label>
      <input type="checkbox" ___={agree} onChange={e => setAgree(e.target.___)} />
      {agree ? 'Zgoda ✔' : 'Brak zgody'}
    </label>
  );
}`, ['checked', 'checked'], T('Pole wyboru ma checked zamiast value, a stan bierzemy z e.target.checked.', 'A checkbox uses checked instead of value, and the state comes from e.target.checked.'), { kind: 'react', check: "await ui.check('input', true); if (ui.text() !== 'Zgoda ✔') return 'Zaznaczenie nie działa';" }),
        BUG(2, c`import { useState } from 'react';
export default function App() {
  const [email, setEmail] = useState('');
  const valid = email.includes('@');
  return (
    <form onSubmit={e => e.preventDefault()}>
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <button disabled={valid}>Zapisz się</button>
    </form>
  );
}`, 7, '<button disabled={!valid}>Zapisz się</button>', T('Przycisk ma być wyłączony, gdy e-mail jest NIEpoprawny – czyli disabled={!valid}.', 'The button must be disabled when the e-mail is NOT valid – so disabled={!valid}.'), { kind: 'react', noerr: true, check: "if (!ui.q('button').disabled) return 'Przycisk aktywny przy pustym e-mailu'; await ui.type('input', 'kapi@kapi.pl'); if (ui.q('button').disabled) return 'Przycisk wyłączony przy poprawnym e-mailu';" }),
        UIQ(3, c`import { useState } from 'react';
export default function App() {
  const [form, setForm] = useState({ login: '', pass: '' });
  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  return (
    <form>
      <input name="login" value={form.login} onChange={update} />
      <input name="pass" value={form.pass} onChange={update} />
      <p>{form.login}/{form.pass.length}</p>
    </form>
  );
}`, ['kapi/4', 'kapi/0', '/4', 'kapi/1234'], T('Jedna funkcja update obsługuje oba pola: klucz obiektu to name pola ([e.target.name]).', 'One update function handles both fields: the object key is the field name ([e.target.name]).'), { q: Q_UI_AFTER('po wpisaniu „kapi” w pierwsze pole i „1234” w drugie', 'after typing “kapi” into the first field and “1234” into the second'), act: "const f = ui.qa('input'); await ui.type(f[0], 'kapi'); await ui.type(f[1], '1234');" }),
        RC(3, T('Formularz rejestracji z walidacją: pola <code>login</code> i <code>haslo</code> (atrybuty <code>name</code>), przycisk <code>Załóż konto</code>. Po wysłaniu: jeśli login ma mniej niż 3 znaki – akapit <code>&lt;p className="error"&gt;Login za krótki&lt;/p&gt;</code>; jeśli hasło ma mniej niż 6 znaków – <code>Hasło za krótkie</code> (oba błędy mogą być naraz, w tej kolejności). Gdy wszystko OK – zamiast formularza <code>&lt;h2&gt;Witaj, LOGIN!&lt;/h2&gt;</code>.', 'A sign-up form with validation: the fields <code>login</code> and <code>haslo</code> (<code>name</code> attributes), a <code>Załóż konto</code> button. On submit: if the login has fewer than 3 characters – a paragraph <code>&lt;p className="error"&gt;Login za krótki&lt;/p&gt;</code>; if the password has fewer than 6 characters – <code>Hasło za krótkie</code> (both errors may show at once, in this order). When all is fine – instead of the form show <code>&lt;h2&gt;Witaj, LOGIN!&lt;/h2&gt;</code>.'),
          c`import { useState } from 'react';

export default function App() {
  return (
    <form>
      <input name="login" />
      <input name="haslo" type="password" />
      <button>Załóż konto</button>
    </form>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [login, setLogin] = useState('');
  const [pass, setPass] = useState('');
  const [errors, setErrors] = useState([]);
  const [done, setDone] = useState(false);
  function handleSubmit(e) {
    e.preventDefault();
    const errs = [];
    if (login.length < 3) errs.push('Login za krótki');
    if (pass.length < 6) errs.push('Hasło za krótkie');
    setErrors(errs);
    if (errs.length === 0) setDone(true);
  }
  if (done) return <h2>Witaj, {login}!</h2>;
  return (
    <form onSubmit={handleSubmit}>
      <input name="login" value={login} onChange={e => setLogin(e.target.value)} />
      <input name="haslo" type="password" value={pass} onChange={e => setPass(e.target.value)} />
      <button>Załóż konto</button>
      {errors.map(er => <p key={er} className="error">{er}</p>)}
    </form>
  );
}`, "const errs = () => ui.qa('p.error').map(p => ui.norm(p.textContent)).join('|'); await ui.type('input[name=login]', 'ka'); await ui.type('input[name=haslo]', '123'); await ui.click('Załóż konto'); if (sess.reloads) return '«Strona się przeładowała (e.preventDefault)|The page reloaded (e.preventDefault)»'; if (errs() !== 'Login za krótki|Hasło za krótkie') return '«Dla ka/123 oba błędy: Login za krótki, Hasło za krótkie|For ka/123 both errors: Login za krótki, Hasło za krótkie»'; await ui.type('input[name=login]', 'kapi'); await ui.click('Załóż konto'); if (errs() !== 'Hasło za krótkie') return '«Dla kapi/123 tylko: Hasło za krótkie|For kapi/123 only: Hasło za krótkie»'; await ui.type('input[name=haslo]', 'pomarancza'); await ui.click('Załóż konto'); if (ui.text('h2') !== 'Witaj, kapi!' || ui.q('form')) return '«Po poprawnych danych: tylko h2 Witaj, kapi!|After valid data: only h2 Witaj, kapi!»';", T('Trzymaj błędy w stanie jako tablicę i rysuj je przez map; osobny stan done przełącza widok na powitanie.', 'Keep the errors in state as an array and draw them with map; a separate done state switches the view to the greeting.')),
        BUG(3, c`import { useState } from 'react';
export default function App() {
  const [size, setSize] = useState('M');
  return (
    <div>
      <select value={size} onChange={e => setSize(e.target.value)}>
        <option>S</option>
        <option>M</option>
        <option>L</option>
      </select>
      <button onClick={() => setSize('L')}>Największy</button>
      <p>Wybrano: {size === 'L' ? 'duży' : size === 'S' ? 'mały' : 'średni'}</p>
      <button onClick={() => setSize('S')}>Reset</button>
    </div>
  );
}`, 12, "<button onClick={() => setSize('M')}>Reset</button>", T('Reset ma wracać do wartości początkowej M (średni), a ustawia S.', 'Reset should return to the initial value M (średni), but it sets S.'), { kind: 'react', noerr: true, check: "await ui.click('Największy'); await ui.click('Reset'); if (ui.text('p') !== 'Wybrano: średni' || ui.q('select').value !== 'M') return 'Reset nie wraca do M';" }),
      ]
    },
    {
      id: 'stateobj', title: T('Stan tablic i obiektów', 'Array and object state'),
      theory: T(`<p>Stan w React traktujemy jako <b>niezmienny</b>: zamiast zmieniać tablicę czy obiekt, tworzymy <b>nową</b> wersję i przekazujemy ją do settera. React porównuje stare i nowe odniesienie (<code>Object.is</code>) – jeśli to ten sam obiekt, uznaje, że nic się nie zmieniło, i <b>nie odświeża</b> ekranu.</p>
<table><tr><th>zamiast (mutacja)</th><th>pisz (nowa kopia)</th></tr>
<tr><td><code>items.push(x)</code></td><td><code>setItems([...items, x])</code></td></tr>
<tr><td><code>items.splice(i, 1)</code></td><td><code>setItems(items.filter(it =&gt; it.id !== id))</code></td></tr>
<tr><td><code>items[i].done = true</code></td><td><code>setItems(items.map(it =&gt; it.id === id ? { ...it, done: true } : it))</code></td></tr>
<tr><td><code>user.name = 'Ola'</code></td><td><code>setUser({ ...user, name: 'Ola' })</code></td></tr>
<tr><td><code>items.sort()</code></td><td><code>setItems(items.toSorted(...))</code></td></tr></table>
<p>Dla zagnieżdżonych obiektów kopiujemy każdy poziom: <code>setUser({ ...user, address: { ...user.address, city: 'Gdańsk' } })</code>.</p>`,
      `<p>In React state is treated as <b>immutable</b>: instead of changing an array or an object, we create a <b>new</b> version and pass it to the setter. React compares the old and new reference (<code>Object.is</code>) – if it is the same object, it assumes nothing changed and does <b>not</b> refresh the screen.</p>
<table><tr><th>instead of (mutation)</th><th>write (a new copy)</th></tr>
<tr><td><code>items.push(x)</code></td><td><code>setItems([...items, x])</code></td></tr>
<tr><td><code>items.splice(i, 1)</code></td><td><code>setItems(items.filter(it =&gt; it.id !== id))</code></td></tr>
<tr><td><code>items[i].done = true</code></td><td><code>setItems(items.map(it =&gt; it.id === id ? { ...it, done: true } : it))</code></td></tr>
<tr><td><code>user.name = 'Ola'</code></td><td><code>setUser({ ...user, name: 'Ola' })</code></td></tr>
<tr><td><code>items.sort()</code></td><td><code>setItems(items.toSorted(...))</code></td></tr></table>
<p>For nested objects copy every level: <code>setUser({ ...user, address: { ...user.address, city: 'Gdańsk' } })</code>.</p>`),
      ex: [
        RX(c`import { useState } from 'react';

let nextId = 3;
export default function App() {
  const [todos, setTodos] = useState([
    { id: 1, title: 'Zjeść pomarańczę', done: true },
    { id: 2, title: 'Popływać', done: false },
  ]);
  const [title, setTitle] = useState('');

  const add = () => {
    if (!title.trim()) return;
    setTodos([...todos, { id: nextId++, title, done: false }]);
    setTitle('');
  };
  const toggle = id => setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = id => setTodos(todos.filter(t => t.id !== id));

  return (
    <div>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Nowe zadanie" />
      <button onClick={add}>Dodaj</button>
      <ul>
        {todos.map(t => (
          <li key={t.id}>
            <label style={{ textDecoration: t.done ? 'line-through' : 'none' }}>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} /> {t.title}
            </label>{' '}
            <button onClick={() => remove(t.id)}>✕</button>
          </li>
        ))}
      </ul>
      <p>Do zrobienia: {todos.filter(t => !t.done).length}</p>
    </div>
  );
}`, T('Lista zadań: dodawanie (spread), przełączanie (map + spread obiektu) i usuwanie (filter).', 'A todo list: adding (spread), toggling (map + object spread) and removing (filter).')),
      ],
      tasks: [
        QZ(1, T('Jak poprawnie dodać element <code>x</code> do tablicy w stanie <code>items</code>?', 'How do you correctly add an item <code>x</code> to the <code>items</code> array in state?'), ['setItems([...items, x])', 'items.push(x)', 'setItems(items.push(x))', 'items = [...items, x]'], T('Nowa tablica ze spreadem. push zmienia starą tablicę (i zwraca długość), więc React nie widzi zmiany.', 'A new array with spread. push changes the old array (and returns the length), so React sees no change.')),
        FILL(1, T('Uzupełnij usuwanie produktu o danym <code>id</code> z listy.', 'Fill in removing the product with a given <code>id</code> from the list.'), c`import { useState } from 'react';
export default function App() {
  const [items, setItems] = useState([{ id: 1, n: '🍊' }, { id: 2, n: '🍉' }]);
  const remove = id => setItems(items.___(it => it.id !== id));
  return <ul>{items.map(it => <li key={it.id} onClick={() => remove(it.id)}>{it.n}</li>)}</ul>;
}`, ['filter'], T('filter tworzy nową tablicę bez usuwanego elementu.', 'filter creates a new array without the removed item.'), { kind: 'react', check: "await ui.click('li'); if (ui.text() !== '🍉') return 'Nie usunięto';" }),
        UIQ(1, c`import { useState } from 'react';
export default function App() {
  const [list, setList] = useState(['🍊']);
  return (
    <div>
      <button onClick={() => setList([...list, '🍉'])}>Dodaj</button>
      <p>{list.join('')}</p>
    </div>
  );
}`, ['Dodaj🍊🍉🍉', 'Dodaj🍊🍉', 'Dodaj🍊', 'Dodaj🍉🍉'], T('Każde kliknięcie tworzy nową tablicę o jeden arbuz dłuższą.', 'Each click creates a new array one melon longer.'), { q: Q_UI_AFTER('po dwóch kliknięciach Dodaj', 'after two clicks of Dodaj'), act: "await ui.click('Dodaj'); await ui.click('Dodaj');" }),
        BUG(1, c`import { useState } from 'react';
export default function App() {
  const [fruits, setFruits] = useState(['🍊']);
  function add() {
    fruits.push('🍎');
    setFruits(fruits);
  }
  return <button onClick={add}>{fruits.length} owoców</button>;
}`, 4, "setFruits([...fruits, '🍎']); return;", T('push zmienia tę samą tablicę, a setFruits dostaje ten sam obiekt – React uznaje, że nic się nie zmieniło, i nie odświeża ekranu. Utwórz nową tablicę.', 'push changes the same array and setFruits gets the same object – React decides nothing changed and does not refresh the screen. Create a new array.'), { kind: 'react', noerr: true, check: "await ui.click('button'); if (ui.text() !== '2 owoców') return 'Ekran się nie odświeżył';" }),
        RC(1, T('Obiekt w stanie: <code>user</code> = <code>{ name: "Kapi", level: 1 }</code>. Wyświetl <code>&lt;p&gt;Kapi – poziom N&lt;/p&gt;</code> i przycisk <code>Awans</code>, który zwiększa <code>level</code> o 1 – tworząc nowy obiekt przez spread.', 'An object in state: <code>user</code> = <code>{ name: "Kapi", level: 1 }</code>. Show <code>&lt;p&gt;Kapi – poziom N&lt;/p&gt;</code> and an <code>Awans</code> button that increases <code>level</code> by 1 – creating a new object with spread.'),
          c`import { useState } from 'react';

export default function App() {
  const [user, setUser] = useState({ name: 'Kapi', level: 1 });
  return <p>{user.name} – poziom {user.level}</p>;
}
`, c`import { useState } from 'react';

export default function App() {
  const [user, setUser] = useState({ name: 'Kapi', level: 1 });
  return (
    <div>
      <p>{user.name} – poziom {user.level}</p>
      <button onClick={() => setUser({ ...user, level: user.level + 1 })}>Awans</button>
    </div>
  );
}`, "await ui.click('Awans'); await ui.click('Awans'); if (ui.text('p') !== 'Kapi – poziom 3') return '«Po dwóch awansach: Kapi – poziom 3|After two promotions: Kapi – poziom 3»'; if (!/\\.\\.\\.\\s*user/.test(src)) return '«Utwórz nowy obiekt: { ...user, level: … }|Create a new object: { ...user, level: … }»';", T('setUser({ ...user, level: user.level + 1 })', 'setUser({ ...user, level: user.level + 1 })')),
        UIQ(2, c`import { useState } from 'react';
export default function App() {
  const [todos, setTodos] = useState([{ id: 1, t: 'A', done: false }, { id: 2, t: 'B', done: false }]);
  const toggle = id => setTodos(todos.map(x => (x.id === id ? { ...x, done: !x.done } : x)));
  return (
    <ul>
      {todos.map(x => <li key={x.id} onClick={() => toggle(x.id)}>{x.t}{x.done ? '✔' : '·'}</li>)}
    </ul>
  );
}`, ['A·B✔', 'A✔B·', 'A✔B✔', 'A·B·'], T('Dwa kliknięcia w A zaznaczają i odznaczają je, kliknięcie w B je zaznacza.', 'Two clicks on A check and uncheck it, a click on B checks it.'), { q: Q_UI_AFTER('po kliknięciach: A, B, A', 'after the clicks: A, B, A'), act: "const li = () => ui.qa('li'); await ui.click(li()[0]); await ui.click(li()[1]); await ui.click(li()[0]);" }),
        RC(2, T('Lista zakupów z ilością: każdy produkt w <code>&lt;li&gt;</code> ma tekst <code>NAZWA × N</code> i przyciski <code>+</code> oraz <code>-</code>. <code>+</code> zwiększa ilość tego produktu, <code>-</code> zmniejsza, a przy 0 produkt znika z listy. Aktualizuj stan przez <code>map</code> / <code>filter</code>.', 'A shopping list with quantities: each product in an <code>&lt;li&gt;</code> has the text <code>NAME × N</code> and the buttons <code>+</code> and <code>-</code>. <code>+</code> increases the quantity of that product, <code>-</code> decreases it, and at 0 the product disappears. Update the state with <code>map</code> / <code>filter</code>.'),
          c`import { useState } from 'react';

export default function App() {
  const [cart, setCart] = useState([
    { id: 1, name: 'Pomarańcza', qty: 2 },
    { id: 2, name: 'Arbuz', qty: 1 },
  ]);
  return (
    <ul>
      {cart.map(p => <li key={p.id}>{p.name} × {p.qty}</li>)}
    </ul>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [cart, setCart] = useState([
    { id: 1, name: 'Pomarańcza', qty: 2 },
    { id: 2, name: 'Arbuz', qty: 1 },
  ]);
  const change = (id, d) =>
    setCart(cart.map(p => (p.id === id ? { ...p, qty: p.qty + d } : p)).filter(p => p.qty > 0));
  return (
    <ul>
      {cart.map(p => (
        <li key={p.id}>
          {p.name} × {p.qty} <button onClick={() => change(p.id, 1)}>+</button>
          <button onClick={() => change(p.id, -1)}>-</button>
        </li>
      ))}
    </ul>
  );
}`, "const rows = () => ui.qa('li').map(l => ui.norm(l.childNodes.filter(n => n.nodeType === 3).map(n => n.data).join(''))); const btn = (i, s) => ui.qa('li')[i].querySelectorAll('button').find(b => ui.norm(b.textContent) === s); await ui.click(btn(0, '+')); if (rows().join('|') !== 'Pomarańcza × 3|Arbuz × 1') return '«+ przy Pomarańczy: Pomarańcza × 3|+ on Pomarańcza: Pomarańcza × 3»'; await ui.click(btn(1, '-')); if (rows().join('|') !== 'Pomarańcza × 3') return '«Arbuz z ilością 0 ma zniknąć|Arbuz with quantity 0 must disappear»';", T('map zmienia qty pasującego produktu, a filter(p => p.qty > 0) usuwa zera.', 'map changes qty of the matching product, and filter(p => p.qty > 0) removes the zeros.')),
        BUG(2, c`import { useState } from 'react';
export default function App() {
  const [user, setUser] = useState({ name: 'Kapi', city: 'Gdańsk' });
  return (
    <div>
      <p>{user.name} z miasta {user.city}</p>
      <button onClick={() => setUser({ city: 'Kraków' })}>Przeprowadzka</button>
    </div>
  );
}`, 6, "<button onClick={() => setUser({ ...user, city: 'Kraków' })}>Przeprowadzka</button>", T('setUser zastępuje CAŁY obiekt – pole name znika. Skopiuj resztę pól: { ...user, city: "Kraków" }.', 'setUser replaces the WHOLE object – the name field disappears. Copy the other fields: { ...user, city: "Kraków" }.'), { kind: 'react', noerr: true, check: "await ui.click('button'); if (ui.text('p') !== 'Kapi z miasta Kraków') return 'Zgubiono imię';" }),
        UIQ(2, c`import { useState } from 'react';
export default function App() {
  const [nums, setNums] = useState([3, 1, 2]);
  return (
    <div>
      <button onClick={() => setNums(nums.toSorted((a, b) => a - b))}>Sortuj</button>
      <button onClick={() => setNums(nums.map(n => n * 10))}>×10</button>
      <p>{nums.join(',')}</p>
    </div>
  );
}`, ['Sortuj×1010,20,30', 'Sortuj×1030,10,20', 'Sortuj×101,2,3', 'Sortuj×1030,20,10'], T('Najpierw sortowanie (1,2,3), potem każda liczba razy 10.', 'First sorting (1,2,3), then every number times 10.'), { q: Q_UI_AFTER('po kliknięciu Sortuj, a potem ×10', 'after clicking Sortuj and then ×10'), act: "await ui.click('Sortuj'); await ui.click('×10');" }),
        QZ(2, T('Dlaczego <code>items.sort()</code> w stanie to zły pomysł, a <code>items.toSorted()</code> – dobry?', 'Why is <code>items.sort()</code> on state a bad idea, while <code>items.toSorted()</code> is good?'), [T('sort zmienia oryginalną tablicę (mutacja), toSorted zwraca nową', 'sort changes the original array (a mutation), toSorted returns a new one'), T('toSorted jest szybsze', 'toSorted is faster'), T('sort nie działa na liczbach', 'sort does not work on numbers'), T('Nie ma różnicy', 'There is no difference')], T('Stanu nie mutujemy – toSorted (albo [...items].sort()) daje nową tablicę.', 'We do not mutate state – toSorted (or [...items].sort()) gives a new array.')),
        UIQ(3, c`import { useState } from 'react';
export default function App() {
  const [p, setP] = useState({ name: 'Kapi', address: { city: 'Gdańsk', zip: '80-001' } });
  const move = () => setP({ ...p, address: { ...p.address, city: 'Sopot' } });
  return (
    <div>
      <button onClick={move}>Przeprowadź</button>
      <p>{p.name}, {p.address.city} {p.address.zip}</p>
    </div>
  );
}`, ['PrzeprowadźKapi, Sopot 80-001', 'PrzeprowadźKapi, Sopot', 'Przeprowadź, Sopot 80-001', 'PrzeprowadźKapi, Gdańsk 80-001'], T('Kopiujemy oba poziomy: zewnętrzny obiekt i address – nic nie ginie.', 'We copy both levels: the outer object and address – nothing is lost.'), { q: Q_UI_AFTER('po kliknięciu Przeprowadź', 'after clicking Przeprowadź'), act: "await ui.click('Przeprowadź');" }),
        RC(3, T('Lista zadań z edycją: w stanie tablica <code>{ id, title }</code>. Każde <code>&lt;li&gt;</code> ma tytuł i przycisk <code>✏️</code>. Kliknięcie ✏️ zamienia tytuł w <code>&lt;input&gt;</code> z bieżącym tytułem i przyciskiem <code>💾</code>; zapis zmienia tytuł tego zadania (przez <code>map</code>) i kończy edycję. W danej chwili edytowane jest najwyżej jedno zadanie.', 'A todo list with editing: in state an array of <code>{ id, title }</code>. Each <code>&lt;li&gt;</code> has the title and a <code>✏️</code> button. Clicking ✏️ turns the title into an <code>&lt;input&gt;</code> with the current title and a <code>💾</code> button; saving changes that todo\'s title (with <code>map</code>) and ends editing. At most one todo is edited at a time.'),
          c`import { useState } from 'react';

export default function App() {
  const [todos, setTodos] = useState([{ id: 1, title: 'Zjeść pomarańczę' }, { id: 2, title: 'Popływać' }]);
  return (
    <ul>
      {todos.map(t => <li key={t.id}>{t.title}</li>)}
    </ul>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [todos, setTodos] = useState([{ id: 1, title: 'Zjeść pomarańczę' }, { id: 2, title: 'Popływać' }]);
  const [editId, setEditId] = useState(null);
  const [draft, setDraft] = useState('');
  const start = t => { setEditId(t.id); setDraft(t.title); };
  const save = () => {
    setTodos(todos.map(t => (t.id === editId ? { ...t, title: draft } : t)));
    setEditId(null);
  };
  return (
    <ul>
      {todos.map(t => (
        <li key={t.id}>
          {editId === t.id ? (
            <>
              <input value={draft} onChange={e => setDraft(e.target.value)} />
              <button onClick={save}>💾</button>
            </>
          ) : (
            <>
              {t.title} <button onClick={() => start(t)}>✏️</button>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}`, "const li = () => ui.qa('li'); await ui.click(li()[1].querySelector('button')); const inp = ui.q('li input'); if (!inp || inp.value !== 'Popływać') return '«Po ✏️ pole ma zawierać bieżący tytuł|After ✏️ the field must contain the current title»'; if (ui.count('input') !== 1) return '«Edytowane ma być tylko jedno zadanie|Only one todo may be edited»'; await ui.type(inp, 'Popływać z kaczką'); await ui.click('💾'); if (ui.count('input')) return '«Po 💾 edycja ma się skończyć|After 💾 editing must end»'; const t = li().map(l => ui.norm(l.textContent).replace(/\\s*✏️$/, '')).join('|'); if (t !== 'Zjeść pomarańczę|Popływać z kaczką') return '«Tytuł drugiego zadania ma się zmienić|The second todo title must change»';", T('Stan editId (które zadanie edytujemy) i draft (tekst w polu). Zapis: setTodos(todos.map(...)) i setEditId(null).', 'State editId (which todo is edited) and draft (the text in the field). Save: setTodos(todos.map(...)) and setEditId(null).')),
        BUG(3, c`import { useState } from 'react';
export default function App() {
  const [scores, setScores] = useState({ ola: 0, kapi: 0 });
  function point(who) {
    scores[who] = scores[who] + 1;
    setScores({ ...scores });
  }
  return (
    <div>
      <button onClick={() => point('ola')}>Ola</button>
      <button onClick={() => point('kapi')}>Kapi</button>
      <p>{scores.ola}:{scores.kapi}</p>
    </div>
  );
}`, 4, 'setScores({ ...scores, [who]: scores[who] + 1 }); return;', T('Ekran się odświeża (spread tworzy nowy obiekt), ale najpierw zmieniono stary obiekt stanu – to mutacja, która w większych aplikacjach daje trudne błędy (np. w trybie Strict albo przy memo). Zmień pole w nowej kopii: { ...scores, [who]: scores[who] + 1 }.', 'The screen refreshes (spread creates a new object), but the old state object was changed first – a mutation that causes hard bugs in bigger apps (e.g. in Strict mode or with memo). Change the field in the new copy: { ...scores, [who]: scores[who] + 1 }.'), { kind: 'react', noerr: true, check: "if (/scores\\[who\\]\\s*=\\s*scores/.test(src)) return 'mutacja stanu'; await ui.click('Ola'); await ui.click('Kapi'); await ui.click('Ola'); if (ui.text('p') !== '2:1') return 'zły wynik';" }),
      ]
    }
  ]
});
