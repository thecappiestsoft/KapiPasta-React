// Dział 10: Podnoszenie stanu, formularze dynamiczne, przepływ danych
const Q_AFTER10 = (pl, en) => T(`Co wyświetli komponent ${pl}? (sam tekst strony)`, `What will the component display ${en}? (page text only)`);
CH({
  id: 'lifting', icon: { mage: '🪄', rogue: '🧗', cleric: '⛲' },
  name: { neutral: 'LiftingStateUp', mage: T('Księga Wznoszących Zaklęć', 'Tome of Rising Spells'), rogue: T('Kryjówka na Strychu', 'Hideout in the Attic'), cleric: T('Świątynia Źródła', 'Temple of the Spring') },
  topic: T('podnoszenie stanu do wspólnego rodzica, przekazywanie funkcji w dół, jedno źródło prawdy, stan wyliczany, formularze dynamiczne (pola dodawane w locie, formularze z konfiguracji, wieloetapowe), klucz a reset stanu', 'lifting state to a common parent, passing functions down, a single source of truth, derived state, dynamic forms (fields added on the fly, forms from a config, multi-step), keys and resetting state'),
  outcomes: T('Projektuje przepływ danych w aplikacji React: podnosi stan do wspólnego rodzica, unika powielania stanu i programuje formularze dynamiczne z walidacją (3.3).', 'Designs data flow in a React app: lifts state to a common parent, avoids duplicated state and programs dynamic forms with validation (3.3).'),
  lessons: [
    {
      id: 'lift', title: T('Podnoszenie stanu', 'Lifting state up'),
      theory: T(`<p>Gdy dwa komponenty-rodzeństwo mają korzystać z <b>tych samych</b> danych, stan nie może mieszkać w żadnym z nich. Przenosimy go („podnosimy”) do <b>najbliższego wspólnego rodzica</b>:</p>
<ol><li>usuń stan z dzieci,</li><li>dodaj go w rodzicu,</li><li>przekaż dzieciom wartość w propsach, a do zmiany – <b>funkcję</b> (np. <code>onChange</code>, <code>onSelect</code>).</li></ol>
<pre>function Parent() {
  const [active, setActive] = useState(0);
  return <>
    <Panel title="O nas" isActive={active === 0} onShow={() => setActive(0)} />
    <Panel title="Kontakt" isActive={active === 1} onShow={() => setActive(1)} />
  </>;
}</pre>
<ul><li>dziecko, które dostaje wartość i funkcję zmiany zamiast własnego stanu, jest <b>kontrolowane</b> przez rodzica,</li>
<li>dla każdej danej ustal <b>jedno źródło prawdy</b> – jeden komponent, który ją trzyma,</li>
<li>dane płyną w dół (props), a zdarzenia w górę (wywołania funkcji z propsów).</li></ul>`,
      `<p>When two sibling components must use <b>the same</b> data, the state cannot live in either of them. We move (“lift”) it to their <b>closest common parent</b>:</p>
<ol><li>remove the state from the children,</li><li>add it to the parent,</li><li>pass the value to the children in props, and a <b>function</b> to change it (e.g. <code>onChange</code>, <code>onSelect</code>).</li></ol>
<pre>function Parent() {
  const [active, setActive] = useState(0);
  return <>
    <Panel title="About" isActive={active === 0} onShow={() => setActive(0)} />
    <Panel title="Contact" isActive={active === 1} onShow={() => setActive(1)} />
  </>;
}</pre>
<ul><li>a child that receives a value and a change function instead of its own state is <b>controlled</b> by the parent,</li>
<li>for every piece of data choose <b>one source of truth</b> – one component that holds it,</li>
<li>data flows down (props) and events flow up (calls of functions from props).</li></ul>`),
      ex: [
        RX(c`import { useState } from 'react';

function TempInput({ label, value, onChange }) {
  return (
    <p>
      <label>{label}: <input value={value} onChange={e => onChange(e.target.value)} /></label>
    </p>
  );
}

export default function App() {
  const [celsius, setCelsius] = useState('20');
  const c = parseFloat(celsius);
  const fahrenheit = Number.isNaN(c) ? '' : String(Math.round((c * 9 / 5 + 32) * 10) / 10);
  const fromF = f => { const x = parseFloat(f); setCelsius(Number.isNaN(x) ? '' : String(Math.round(((x - 32) * 5 / 9) * 10) / 10)); };
  return (
    <div>
      <TempInput label="°C" value={celsius} onChange={setCelsius} />
      <TempInput label="°F" value={fahrenheit} onChange={fromF} />
      <p>{c >= 38 ? '🔥 Gorące źródła!' : c <= 0 ? '🧊 Lód' : '🌊 Dobra woda'}</p>
    </div>
  );
}`, T('Jedno źródło prawdy: stan °C w App. Oba pola są kontrolowane – °F jest wyliczane, a jego zmiana przelicza °C.', 'One source of truth: the °C state in App. Both fields are controlled – °F is derived, and changing it recalculates °C.'), { scene: { s: 'tree', nodes: ['App [celsius] ↓ value, ↑ onChange', '├ TempInput °C', '└ TempInput °F'] } }),
      ],
      tasks: [
        QZ(1, T('Dwa komponenty-rodzeństwo muszą pokazywać ten sam licznik. Gdzie trzymać stan?', 'Two sibling components must show the same counter. Where should the state live?'), [T('W najbliższym wspólnym rodzicu', 'In the closest common parent'), T('W obu komponentach osobno', 'In both components separately'), T('W zmiennej globalnej poza komponentami', 'In a global variable outside the components'), T('W pierwszym z rodzeństwa', 'In the first sibling')], T('Stan podnosimy do wspólnego rodzica i przekazujemy w dół propsami.', 'We lift state to the common parent and pass it down with props.')),
        UIQ(1, c`import { useState } from 'react';
function Plus({ onAdd }) {
  return <button onClick={() => onAdd(5)}>+5</button>;
}
function Show({ value }) {
  return <b>[{value}]</b>;
}
export default function App() {
  const [n, setN] = useState(0);
  return <div><Plus onAdd={x => setN(n + x)} /><Show value={n} /><Show value={n * 2} /></div>;
}`, ['+5[10][20]', '+5[5][10]', '+5[0][0]', '+5[10][10]'], T('Plus wywołuje funkcję z rodzica, rodzic zmienia stan, a oba Show dostają nowe wartości.', 'Plus calls the parent\'s function, the parent changes state, and both Show components get new values.'), { q: Q_AFTER10('po dwóch kliknięciach +5', 'after two clicks of +5'), act: "await ui.click('+5'); await ui.click('+5');" }),
        FILL(1, T('Uzupełnij, aby przycisk w dziecku zgłaszał rodzicowi kliknięcie.', 'Fill in so that the button in the child reports the click to the parent.'), c`import { useState } from 'react';
function LikeButton({ ___ }) {
  return <button onClick={onLike}>❤</button>;
}
export default function App() {
  const [likes, setLikes] = useState(0);
  return <div><LikeButton onLike={() => setLikes(likes + 1)} /> {___}</div>;
}`, ['onLike', 'likes'], T('Dziecko dostaje funkcję onLike w propsach, a rodzic wyświetla swój stan likes.', 'The child receives the onLike function in props, and the parent shows its likes state.'), { kind: 'react', check: "await ui.click('❤'); if (ui.text() !== '❤ 1') return 'nie działa';" }),
        RC(1, T('Akordeon: dwa komponenty <code>Panel</code> (podany) z tytułami <code>O Kapi</code> i <code>Kontakt</code>. W danej chwili otwarty ma być <b>tylko jeden</b> (na start pierwszy). Podnieś stan do <code>App</code>: przekaż <code>isActive</code> i <code>onShow</code>.', 'An accordion: two <code>Panel</code> components (given) with titles <code>O Kapi</code> and <code>Kontakt</code>. At any time <b>only one</b> may be open (the first at the start). Lift the state to <code>App</code>: pass <code>isActive</code> and <code>onShow</code>.'),
          c`import { useState } from 'react';

function Panel({ title, children }) {
  const [isActive, setIsActive] = useState(false);
  return (
    <section>
      <h3>{title}</h3>
      {isActive ? <p>{children}</p> : <button onClick={() => setIsActive(true)}>Pokaż</button>}
    </section>
  );
}

export default function App() {
  return (
    <div>
      <Panel title="O Kapi">Kapibara lubi kąpiele.</Panel>
      <Panel title="Kontakt">kapi@kapipasta.pl</Panel>
    </div>
  );
}
`, c`import { useState } from 'react';

function Panel({ title, children, isActive, onShow }) {
  return (
    <section>
      <h3>{title}</h3>
      {isActive ? <p>{children}</p> : <button onClick={onShow}>Pokaż</button>}
    </section>
  );
}

export default function App() {
  const [active, setActive] = useState(0);
  return (
    <div>
      <Panel title="O Kapi" isActive={active === 0} onShow={() => setActive(0)}>Kapibara lubi kąpiele.</Panel>
      <Panel title="Kontakt" isActive={active === 1} onShow={() => setActive(1)}>kapi@kapipasta.pl</Panel>
    </div>
  );
}`, "const open = () => ui.qa('section').map(s => s.querySelector('p') ? 1 : 0).join(''); if (open() !== '10') return '«Na start otwarty tylko pierwszy panel|At the start only the first panel is open»'; await ui.click('Pokaż'); if (open() !== '01') return '«Po „Pokaż” w drugim: otwarty tylko drugi|After “Pokaż” in the second one: only the second is open»'; await ui.click('Pokaż'); if (open() !== '10') return '«I z powrotem|And back»'; if (/useState\\s*\\(/.test(src.split('export default')[0])) return '«Panel nie może mieć własnego stanu – stan ma być w App|Panel must not have its own state – the state belongs in App»';", T('W App: const [active, setActive] = useState(0); <Panel isActive={active === 0} onShow={() => setActive(0)} …>', 'In App: const [active, setActive] = useState(0); <Panel isActive={active === 0} onShow={() => setActive(0)} …>')),
        BUG(1, c`import { useState } from 'react';
function Search({ text, onText }) {
  return <input value={text} onChange={e => onText(e.target.value)} />;
}
function Result({ text }) {
  return <p>Szukasz: {text}</p>;
}
export default function App() {
  const [text, setText] = useState('');
  return <div><Search text={text} onText={text} /><Result text={text} /></div>;
}`, 9, 'return <div><Search text={text} onText={setText} /><Result text={text} /></div>;', T('onText ma być funkcją zmieniającą stan (setText), a przekazano tekst – wywołanie onText(...) rzuca TypeError: onText is not a function.', 'onText must be a function changing the state (setText), but the text was passed – calling onText(...) throws TypeError: onText is not a function.'), { kind: 'react', cause: true, act: "await ui.type('input', 'a');", check: "await ui.type('input', 'kapi'); if (ui.text('p') !== 'Szukasz: kapi') return 'nie działa';" }),
        UIQ(2, c`import { useState } from 'react';
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
export default function App() {
  return <div><Counter /><Counter /></div>;
}`, ['20', '22', '11', '02'], T('Każdy Counter ma własny stan – tylko dlatego nie są zsynchronizowane. Aby były, trzeba podnieść stan do App.', 'Each Counter has its own state – that is why they are not synchronised. To sync them, lift the state to App.'), { q: Q_AFTER10('po dwóch kliknięciach w pierwszy przycisk', 'after two clicks on the first button'), act: "await ui.click(ui.qa('button')[0]); await ui.click(ui.qa('button')[0]);" }),
        RC(2, T('Wspólny licznik: zmień kod tak, aby oba przyciski <code>Counter</code> pokazywały <b>tę samą</b> liczbę i każde kliknięcie w którykolwiek zwiększało ją o 1. Pod spodem <code>&lt;p&gt;Razem: N&lt;/p&gt;</code>.', 'A shared counter: change the code so that both <code>Counter</code> buttons show <b>the same</b> number and every click on either one increases it by 1. Below them <code>&lt;p&gt;Razem: N&lt;/p&gt;</code>.'),
          c`import { useState } from 'react';

function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}

export default function App() {
  return (
    <div>
      <Counter />
      <Counter />
    </div>
  );
}
`, c`import { useState } from 'react';

function Counter({ value, onInc }) {
  return <button onClick={onInc}>{value}</button>;
}

export default function App() {
  const [n, setN] = useState(0);
  const inc = () => setN(x => x + 1);
  return (
    <div>
      <Counter value={n} onInc={inc} />
      <Counter value={n} onInc={inc} />
      <p>Razem: {n}</p>
    </div>
  );
}`, "const b = () => ui.qa('button').map(x => ui.norm(x.textContent)).join(','); await ui.click(ui.qa('button')[0]); await ui.click(ui.qa('button')[1]); await ui.click(ui.qa('button')[0]); if (b() !== '3,3') return '«Po 3 kliknięciach oba przyciski: 3|After 3 clicks both buttons: 3»'; if (ui.text('p') !== 'Razem: 3') return '«Razem: 3|Razem: 3»'; if (ui.count('button') !== 2) return '«Mają być dwa przyciski Counter|There must be two Counter buttons»';", T('Stan n w App, Counter dostaje value i onInc.', 'State n in App, Counter receives value and onInc.')),
        BUG(2, c`import { useState } from 'react';
function Item({ name, selected, onSelect }) {
  return <li onClick={onSelect}>{selected ? '👉 ' : ''}{name}</li>;
}
export default function App() {
  const [sel, setSel] = useState('Arbuz');
  const fruits = ['Pomarańcza', 'Arbuz', 'Kiwi'];
  return (
    <ul>
      {fruits.map(f => <Item key={f} name={f} selected={sel === f} onSelect={() => setSel('Pomarańcza')} />)}
    </ul>
  );
}`, 9, '{fruits.map(f => <Item key={f} name={f} selected={sel === f} onSelect={() => setSel(f)} />)}', T('Każdy element zawsze zaznacza Pomarańczę – funkcja powinna zaznaczać kliknięty owoc f.', 'Every item always selects Pomarańcza – the function should select the clicked fruit f.'), { kind: 'react', noerr: true, check: "await ui.click(ui.qa('li')[2]); if (ui.text(ui.qa('li')[2]) !== '👉 Kiwi') return 'nie zaznacza';" }),
        QZ(2, T('Co oznacza „dane w dół, zdarzenia w górę”?', 'What does “data down, events up” mean?'), [T('Rodzic przekazuje wartości w propsach, a dzieci informują go o zmianach, wywołując funkcje z propsów', 'The parent passes values in props, and the children inform it about changes by calling functions from props'), T('Dzieci zmieniają propsy rodzica', 'Children change the parent\'s props'), T('Stan zawsze mieszka w najniższym komponencie', 'State always lives in the lowest component'), T('Zdarzenia DOM nie bąbelkują w React', 'DOM events do not bubble in React')], T('To jednokierunkowy przepływ danych w React.', 'This is one-way data flow in React.')),
        UIQ(2, c`import { useState } from 'react';
function Tabs({ tabs, active, onPick }) {
  return <nav>{tabs.map((t, i) => <button key={t} onClick={() => onPick(i)}>{i === active ? '[' + t + ']' : t}</button>)}</nav>;
}
export default function App() {
  const tabs = ['Start', 'Mapa', 'Sklep'];
  const [i, setI] = useState(0);
  return <div><Tabs tabs={tabs} active={i} onPick={setI} /><h2>{tabs[i]}</h2></div>;
}`, ['StartMapa[Sklep]Sklep', '[Start]MapaSklepStart', 'Start[Mapa]SklepMapa', 'StartMapa[Sklep]Start'], T('onPick(2) ustawia stan rodzica na 2 – zakładki i nagłówek pokazują Sklep.', 'onPick(2) sets the parent state to 2 – the tabs and the heading show Sklep.'), { q: Q_AFTER10('po kliknięciu „Mapa”, a potem „Sklep”', 'after clicking “Mapa” and then “Sklep”'), act: "await ui.click('Mapa'); await ui.click('Sklep');" }),
        UIQ(3, c`import { useState } from 'react';
function Field({ label, value, onChange }) {
  return <input aria-label={label} value={value} onChange={e => onChange(e.target.value)} />;
}
export default function App() {
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const full = (first + ' ' + last).trim();
  return (
    <div>
      <Field label="imię" value={first} onChange={setFirst} />
      <Field label="nazwisko" value={last} onChange={v => setLast(v.toUpperCase())} />
      <p>{full || '—'} ({full.length})</p>
    </div>
  );
}`, ['Ola KAPI (8)', 'Ola Kapi (8)', 'Ola KAPI (7)', '— (0)'], T('Pełne imię nie jest osobnym stanem – wyliczamy je z dwóch stanów przy każdym renderze. Nazwisko trafia do stanu wielkimi literami.', 'The full name is not a separate state – it is derived from two states on every render. The surname goes into state in capital letters.'), { q: Q_AFTER10('po wpisaniu „Ola” w pierwsze pole i „kapi” w drugie', 'after typing “Ola” into the first field and “kapi” into the second'), act: "const f = ui.qa('input'); await ui.type(f[0], 'Ola'); await ui.type(f[1], 'kapi');" }),
        RC(3, T('Koszyk z podniesionym stanem: komponent <code>ProductList</code> wyświetla produkty z przyciskami <code>Dodaj NAZWA</code>, a <code>Cart</code> pokazuje <code>&lt;li&gt;NAZWA × N&lt;/li&gt;</code> dla dodanych produktów i <code>&lt;p&gt;Suma: X zł&lt;/p&gt;</code> (2 miejsca). Oba komponenty są rodzeństwem w <code>App</code> – stan koszyka ma być w <code>App</code>.', 'A cart with lifted state: the <code>ProductList</code> component shows products with buttons <code>Dodaj NAME</code>, and <code>Cart</code> shows <code>&lt;li&gt;NAME × N&lt;/li&gt;</code> for added products and <code>&lt;p&gt;Suma: X zł&lt;/p&gt;</code> (2 places). Both components are siblings in <code>App</code> – the cart state must live in <code>App</code>.'),
          c`import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', price: 2.5 },
  { id: 2, name: 'Arbuz', price: 12 },
  { id: 3, name: 'Ręcznik', price: 29 },
];

function ProductList() {
  return <div>{PRODUCTS.map(p => <button key={p.id}>Dodaj {p.name}</button>)}</div>;
}

function Cart() {
  return <p>Suma: 0.00 zł</p>;
}

export default function App() {
  return (
    <div>
      <ProductList />
      <Cart />
    </div>
  );
}
`, c`import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', price: 2.5 },
  { id: 2, name: 'Arbuz', price: 12 },
  { id: 3, name: 'Ręcznik', price: 29 },
];

function ProductList({ onAdd }) {
  return <div>{PRODUCTS.map(p => <button key={p.id} onClick={() => onAdd(p.id)}>Dodaj {p.name}</button>)}</div>;
}

function Cart({ items }) {
  const rows = PRODUCTS.filter(p => items[p.id]);
  const sum = rows.reduce((s, p) => s + p.price * items[p.id], 0);
  return (
    <div>
      <ul>{rows.map(p => <li key={p.id}>{p.name} × {items[p.id]}</li>)}</ul>
      <p>Suma: {sum.toFixed(2)} zł</p>
    </div>
  );
}

export default function App() {
  const [items, setItems] = useState({});
  const add = id => setItems(it => ({ ...it, [id]: (it[id] || 0) + 1 }));
  return (
    <div>
      <ProductList onAdd={add} />
      <Cart items={items} />
    </div>
  );
}`, "await ui.click('Dodaj Pomarańcza'); await ui.click('Dodaj Arbuz'); await ui.click('Dodaj Pomarańcza'); const li = ui.qa('li').map(l => ui.norm(l.textContent)).join('|'); if (li !== 'Pomarańcza × 2|Arbuz × 1') return '«Koszyk: Pomarańcza × 2, Arbuz × 1|Cart: Pomarańcza × 2, Arbuz × 1»'; if (ui.text('p') !== 'Suma: 17.00 zł') return '«Suma: 17.00 zł|Suma: 17.00 zł»'; if (/useState\\s*\\(/.test(src.split('export default')[0])) return '«Stan koszyka ma być tylko w App|The cart state must be only in App»';", T('W App stan items (np. obiekt id → ilość) i funkcja add przekazana do ProductList; Cart dostaje items.', 'In App the items state (e.g. an object id → quantity) and an add function passed to ProductList; Cart receives items.')),
        BUG(3, c`import { useState } from 'react';
function Rating({ value, onRate }) {
  return <div>{[1, 2, 3, 4, 5].map(n => <span key={n} onClick={() => onRate(n)}>{n <= value ? '★' : '☆'}</span>)}</div>;
}
export default function App() {
  const [stars, setStars] = useState(0);
  const [label, setLabel] = useState('brak oceny');
  function rate(n) {
    setStars(n);
    setLabel(stars >= 4 ? 'super!' : 'ok');
  }
  return <div><Rating value={stars} onRate={rate} /><p>{label}</p></div>;
}`, 6, "const label = stars === 0 ? 'brak oceny' : stars >= 4 ? 'super!' : 'ok';", T('label powiela informację ze stars i jest liczony ze starej wartości (migawka) – po kliknięciu 5 gwiazdek pokazuje „ok”. Nie trzymaj w stanie tego, co da się wyliczyć: label oblicz ze stars w renderze (i usuń setLabel).', 'label duplicates the information from stars and is computed from the old value (a snapshot) – after clicking 5 stars it shows “ok”. Do not keep in state what can be derived: compute label from stars while rendering (and remove setLabel).'), { kind: 'react', noerr: true, fixcheck: false, check: "await ui.click(ui.qa('span')[4]); if (ui.text('p') !== 'super!') return 'zła etykieta';" }),
      ]
    },
    {
      id: 'dynforms', title: T('Formularze dynamiczne', 'Dynamic forms'),
      theory: T(`<p>Formularz <b>dynamiczny</b> zmienia się w trakcie wypełniania: pola można dodawać i usuwać, pojawiają się zależnie od odpowiedzi, a cały formularz może powstawać z konfiguracji (tablicy opisów pól).</p>
<pre>const FIELDS = [
  { name: 'login', label: 'Login', type: 'text', required: true },
  { name: 'age', label: 'Wiek', type: 'number', min: 13 },
];
const [values, setValues] = useState({});            // { login: '…', age: '…' }
const change = e => setValues({ ...values, [e.target.name]: e.target.value });
…
{FIELDS.map(f => <input key={f.name} name={f.name} type={f.type} value={values[f.name] ?? ''} onChange={change} />)}</pre>
<ul><li>wartości wielu pól trzymamy w <b>jednym obiekcie</b> i aktualizujemy przez <code>[e.target.name]</code>,</li>
<li>listę powtarzalnych pól (np. kolejne adresy e-mail, członkowie zespołu) trzymamy jako <b>tablicę</b> obiektów z <code>id</code> – <code>key</code> musi być stabilny, nie indeks,</li>
<li>pola zależne pokazujemy warunkowo (<code>{values.type === 'firma' &amp;&amp; &lt;input name="nip" /&gt;}</code>),</li>
<li>walidację piszemy jako funkcję zwracającą obiekt błędów <code>{ pole: 'komunikat' }</code>; formularz jest poprawny, gdy obiekt jest pusty,</li>
<li>formularz niekontrolowany odczytamy w <code>onSubmit</code> przez <code>new FormData(e.currentTarget)</code> i <code>Object.fromEntries(...)</code> – pola potrzebują atrybutu <code>name</code>.</li></ul>`,
      `<p>A <b>dynamic</b> form changes while it is being filled in: fields can be added and removed, they appear depending on the answers, and the whole form can be generated from a config (an array of field descriptions).</p>
<pre>const FIELDS = [
  { name: 'login', label: 'Login', type: 'text', required: true },
  { name: 'age', label: 'Age', type: 'number', min: 13 },
];
const [values, setValues] = useState({});            // { login: '…', age: '…' }
const change = e => setValues({ ...values, [e.target.name]: e.target.value });
…
{FIELDS.map(f => <input key={f.name} name={f.name} type={f.type} value={values[f.name] ?? ''} onChange={change} />)}</pre>
<ul><li>keep the values of many fields in <b>one object</b> and update it with <code>[e.target.name]</code>,</li>
<li>keep a list of repeated fields (e.g. more e-mail addresses, team members) as an <b>array</b> of objects with an <code>id</code> – the <code>key</code> must be stable, not the index,</li>
<li>show dependent fields conditionally (<code>{values.type === 'company' &amp;&amp; &lt;input name="vat" /&gt;}</code>),</li>
<li>write validation as a function returning an object of errors <code>{ field: 'message' }</code>; the form is valid when the object is empty,</li>
<li>an uncontrolled form can be read in <code>onSubmit</code> with <code>new FormData(e.currentTarget)</code> and <code>Object.fromEntries(...)</code> – the fields need a <code>name</code> attribute.</li></ul>`),
      ex: [
        RX(c`import { useState } from 'react';

let nextId = 2;
export default function App() {
  const [team, setTeam] = useState('');
  const [members, setMembers] = useState([{ id: 1, name: '' }]);
  const [sent, setSent] = useState(null);

  const setName = (id, name) => setMembers(members.map(m => (m.id === id ? { ...m, name } : m)));
  const addMember = () => setMembers([...members, { id: nextId++, name: '' }]);
  const removeMember = id => setMembers(members.filter(m => m.id !== id));

  const errors = {};
  if (team.trim().length < 3) errors.team = 'Nazwa drużyny: min. 3 znaki';
  if (members.some(m => !m.name.trim())) errors.members = 'Uzupełnij imiona wszystkich osób';

  function submit(e) {
    e.preventDefault();
    if (Object.keys(errors).length === 0) setSent({ team, members: members.map(m => m.name) });
  }

  if (sent) return <p>✅ Zgłoszono drużynę {sent.team}: {sent.members.join(', ')}</p>;
  return (
    <form onSubmit={submit}>
      <input placeholder="Nazwa drużyny" value={team} onChange={e => setTeam(e.target.value)} />
      {members.map((m, i) => (
        <p key={m.id}>
          {i + 1}. <input value={m.name} placeholder="Imię" onChange={e => setName(m.id, e.target.value)} />
          {members.length > 1 && <button type="button" onClick={() => removeMember(m.id)}>✕</button>}
        </p>
      ))}
      {members.length < 5 && <button type="button" onClick={addMember}>+ osoba</button>}
      <button disabled={Object.keys(errors).length > 0}>Zgłoś</button>
      {Object.values(errors).map(er => <small key={er} style={{ display: 'block', color: 'crimson' }}>{er}</small>)}
    </form>
  );
}`, T('Lista pól o stałych id, dodawanie i usuwanie osób, walidacja liczona z bieżących danych i blokada przycisku.', 'A list of fields with stable ids, adding and removing people, validation derived from the current data and a disabled button.')),
      ],
      tasks: [
        QZ(1, T('Jak jedną funkcją <code>change</code> obsłużyć wiele pól formularza trzymanych w obiekcie <code>values</code>?', 'How can one <code>change</code> function handle many form fields kept in a <code>values</code> object?'), ['setValues({ ...values, [e.target.name]: e.target.value })', 'setValues(e.target.value)', 'values[e.target.name] = e.target.value', 'setValues({ name: e.target.value })'], T('Klucz obliczany [e.target.name] wybiera pole po atrybucie name, a spread zachowuje resztę.', 'The computed key [e.target.name] chooses the field by its name attribute, and spread keeps the rest.')),
        UIQ(1, c`import { useState } from 'react';
const FIELDS = ['imię', 'miasto', 'hobby'];
export default function App() {
  const [values, setValues] = useState({});
  return (
    <div>
      {FIELDS.map(f => <input key={f} name={f} placeholder={f} value={values[f] || ''} onChange={e => setValues({ ...values, [e.target.name]: e.target.value })} />)}
      <p>{FIELDS.map(f => values[f] || '?').join(' / ')}</p>
    </div>
  );
}`, ['Kapi / ? / pływanie', 'Kapi / pływanie / ?', '? / ? / ?', 'Kapi / pływanie'], T('Formularz powstał z tablicy pól; wpisano dwa z trzech, trzecie (miasto) pokazuje „?”.', 'The form is generated from an array of fields; two of the three are filled, the remaining one (miasto) shows “?”.'), { q: Q_AFTER10('po wpisaniu „Kapi” w pole imię i „pływanie” w pole hobby', 'after typing “Kapi” into the imię field and “pływanie” into the hobby field'), act: "await ui.type('input[name=imię]', 'Kapi'); await ui.type('input[name=hobby]', 'pływanie');" }),
        FILL(1, T('Uzupełnij pole zależne: numer NIP pokazuje się tylko dla typu <code>firma</code>.', 'Fill in the dependent field: the NIP (VAT) number shows only for the <code>firma</code> type.'), c`import { useState } from 'react';
export default function App() {
  const [type, setType] = useState('osoba');
  return (
    <form>
      <select value={type} onChange={e => setType(e.target.value)}>
        <option value="osoba">Osoba prywatna</option>
        <option value="firma">Firma</option>
      </select>
      {type === ___ ___ <input name="nip" placeholder="NIP" />}
    </form>
  );
}`, [["'firma'", '"firma"'], '&&'], T('Renderowanie warunkowe: warunek && element.', 'Conditional rendering: condition && element.'), { kind: 'react', check: "if (ui.has('input[name=nip]')) return 'NIP widoczny dla osoby'; await ui.select('select', 'firma'); if (!ui.has('input[name=nip]')) return 'brak NIP dla firmy';" }),
        RC(1, T('Formularz z konfiguracji: na podstawie tablicy <code>FIELDS</code> (podanej) wygeneruj dla każdego elementu <code>&lt;label&gt;LABEL &lt;input name=… type=…&gt;&lt;/label&gt;</code>. Wartości trzymaj w jednym obiekcie stanu. Pod formularzem <code>&lt;pre&gt;</code> z <code>JSON.stringify(values)</code>.', 'A form from a config: based on the given <code>FIELDS</code> array generate for each item <code>&lt;label&gt;LABEL &lt;input name=… type=…&gt;&lt;/label&gt;</code>. Keep the values in one state object. Below the form a <code>&lt;pre&gt;</code> with <code>JSON.stringify(values)</code>.'),
          c`import { useState } from 'react';

const FIELDS = [
  { name: 'login', label: 'Login', type: 'text' },
  { name: 'email', label: 'E-mail', type: 'email' },
  { name: 'age', label: 'Wiek', type: 'number' },
];

export default function App() {
  return <form></form>;
}
`, c`import { useState } from 'react';

const FIELDS = [
  { name: 'login', label: 'Login', type: 'text' },
  { name: 'email', label: 'E-mail', type: 'email' },
  { name: 'age', label: 'Wiek', type: 'number' },
];

export default function App() {
  const [values, setValues] = useState({});
  const change = e => setValues({ ...values, [e.target.name]: e.target.value });
  return (
    <form>
      {FIELDS.map(f => (
        <label key={f.name}>
          {f.label} <input name={f.name} type={f.type} value={values[f.name] || ''} onChange={change} />
        </label>
      ))}
      <pre>{JSON.stringify(values)}</pre>
    </form>
  );
}`, "const inp = ui.qa('label input'); if (inp.length !== 3 || inp.map(i => i.name + ':' + i.type).join(',') !== 'login:text,email:email,age:number') return '«Trzy pola wg FIELDS (name i type)|Three fields according to FIELDS (name and type)»'; if (ui.qa('label').map(l => ui.norm(l.textContent)).join(',') !== 'Login,E-mail,Wiek') return '«Etykiety: Login, E-mail, Wiek|Labels: Login, E-mail, Wiek»'; await ui.type('input[name=login]', 'kapi'); await ui.type('input[name=age]', '5'); if (ui.text('pre') !== '{\"login\":\"kapi\",\"age\":\"5\"}') return '«W <pre>: {\"login\":\"kapi\",\"age\":\"5\"}|In <pre>: {\"login\":\"kapi\",\"age\":\"5\"}»'; if (!/FIELDS\\.map/.test(src)) return '«Wygeneruj pola przez FIELDS.map|Generate the fields with FIELDS.map»';", T('FIELDS.map(f => <label key={f.name}>{f.label} <input name={f.name} type={f.type} value={values[f.name] || ""} onChange={change} /></label>)', 'FIELDS.map(f => <label key={f.name}>{f.label} <input name={f.name} type={f.type} value={values[f.name] || ""} onChange={change} /></label>)')),
        BUG(1, c`import { useState } from 'react';
export default function App() {
  const [v, setV] = useState({ city: '', zip: '' });
  const change = e => setV({ ...v, [e.target.name]: e.target.value });
  return (
    <form>
      <input name="city" value={v.city} onChange={change} />
      <input value={v.zip} onChange={change} />
      <p>{v.zip} {v.city}</p>
    </form>
  );
}`, 7, '<input name="zip" value={v.zip} onChange={change} />', T('Drugie pole nie ma atrybutu name – [e.target.name] daje pusty klucz "", więc kod pocztowy nie trafia do v.zip.', 'The second field has no name attribute – [e.target.name] gives an empty key "", so the postcode never reaches v.zip.'), { kind: 'react', noerr: true, check: "const f = ui.qa('input'); await ui.type(f[1], '80-001'); await ui.type(f[0], 'Gdańsk'); if (ui.text('p') !== '80-001 Gdańsk') return 'nie zapisuje kodu';" }),
        RC(2, T('Lista e-maili: zaczynamy od jednego pola <code>&lt;input type="email"&gt;</code>. Przycisk <code>+ e-mail</code> dodaje kolejne puste pole, a przy każdym polu (gdy jest więcej niż jedno) jest przycisk <code>✕</code> usuwający właśnie to pole. Trzymaj tablicę obiektów <code>{ id, value }</code> i używaj <code>id</code> jako <code>key</code>. Pod spodem <code>&lt;p&gt;Adresów: N&lt;/p&gt;</code> (liczba niepustych).', 'A list of e-mails: start with one <code>&lt;input type="email"&gt;</code> field. The <code>+ e-mail</code> button adds another empty field, and next to each field (when there is more than one) there is an <code>✕</code> button removing exactly that field. Keep an array of objects <code>{ id, value }</code> and use <code>id</code> as the <code>key</code>. Below <code>&lt;p&gt;Adresów: N&lt;/p&gt;</code> (the number of non-empty ones).'),
          c`import { useState } from 'react';

export default function App() {
  return (
    <form>
      <input type="email" />
      <button type="button">+ e-mail</button>
      <p>Adresów: 0</p>
    </form>
  );
}
`, c`import { useState } from 'react';

let nextId = 2;
export default function App() {
  const [emails, setEmails] = useState([{ id: 1, value: '' }]);
  const set = (id, value) => setEmails(emails.map(e => (e.id === id ? { ...e, value } : e)));
  const add = () => setEmails([...emails, { id: nextId++, value: '' }]);
  const remove = id => setEmails(emails.filter(e => e.id !== id));
  return (
    <form>
      {emails.map(e => (
        <div key={e.id}>
          <input type="email" value={e.value} onChange={ev => set(e.id, ev.target.value)} />
          {emails.length > 1 && <button type="button" onClick={() => remove(e.id)}>✕</button>}
        </div>
      ))}
      <button type="button" onClick={add}>+ e-mail</button>
      <p>Adresów: {emails.filter(e => e.value.trim()).length}</p>
    </form>
  );
}`, "const inp = () => ui.qa('input[type=email]'); if (inp().length !== 1 || ui.qa('button').some(b => ui.norm(b.textContent) === '✕')) return '«Na start jedno pole, bez ✕|At the start one field, no ✕»'; await ui.click('+ e-mail'); await ui.click('+ e-mail'); if (inp().length !== 3) return '«Po dwóch kliknięciach: 3 pola|After two clicks: 3 fields»'; await ui.type(inp()[0], 'a@k.pl'); await ui.type(inp()[1], 'b@k.pl'); await ui.type(inp()[2], 'c@k.pl'); const x = ui.qa('button').filter(b => ui.norm(b.textContent) === '✕'); if (x.length !== 3) return '«Przy każdym polu ✕|An ✕ next to every field»'; await ui.click(x[1]); if (inp().map(i => i.value).join(',') !== 'a@k.pl,c@k.pl') return '«✕ przy drugim polu usuwa b@k.pl (zostają a@k.pl, c@k.pl) – sprawdź key|✕ next to the second field removes b@k.pl (a@k.pl and c@k.pl stay) – check the key»'; if (ui.text('p') !== 'Adresów: 2') return '«Adresów: 2|Adresów: 2»';", T('Tablica { id, value }, dodawanie z nowym id (licznik), usuwanie filter, key={e.id}.', 'An array of { id, value }, adding with a new id (a counter), removing with filter, key={e.id}.')),
        UIQ(2, c`import { useState } from 'react';
export default function App() {
  const [rows, setRows] = useState(['A', 'B', 'C']);
  return (
    <div>
      {rows.map((r, i) => <p key={i}>{r}: <input defaultValue={r.toLowerCase()} /></p>)}
      <button onClick={() => setRows(rows.slice(1))}>usuń pierwszy</button>
      <i>{rows.join('')}</i>
    </div>
  );
}`, ['B: C: usuń pierwszyBC', 'A: B: usuń pierwszyAB', 'B: C: usuń pierwszyABC', 'C: usuń pierwszyC'], T('Tekst strony się zgadza, ale uwaga: przy key={i} pola zostają na swoich pozycjach – w polu przy B nadal jest „a”! Pola nie są tekstem strony, dlatego pytanie dotyczy tylko tekstu. Stabilne id rozwiązuje problem.', 'The page text is right, but beware: with key={i} the fields stay at their positions – the field next to B still contains “a”! Fields are not page text, which is why the question is only about text. Stable ids fix this.'), { q: Q_AFTER10('po kliknięciu „usuń pierwszy”', 'after clicking “usuń pierwszy”'), act: "await ui.click('usuń pierwszy');" }),
        RC(2, T('Formularz z walidacją z konfiguracji: funkcja <code>validate(values)</code> (do napisania) zwraca obiekt błędów: <code>login</code> wymagany (<code>Wymagane</code>), <code>age</code> co najmniej 13 (<code>Min. 13 lat</code>). Błędy pokazuj pod polem w <code>&lt;small className="err"&gt;</code> dopiero po próbie wysłania. Po poprawnym wysłaniu – <code>&lt;h2&gt;Zarejestrowano LOGIN&lt;/h2&gt;</code>.', 'A form with validation from a config: a function <code>validate(values)</code> (to write) returns an object of errors: <code>login</code> required (<code>Wymagane</code>), <code>age</code> at least 13 (<code>Min. 13 lat</code>). Show the errors under a field in <code>&lt;small className="err"&gt;</code> only after an attempt to submit. After a valid submit – <code>&lt;h2&gt;Zarejestrowano LOGIN&lt;/h2&gt;</code>.'),
          c`import { useState } from 'react';

const FIELDS = [
  { name: 'login', label: 'Login', type: 'text' },
  { name: 'age', label: 'Wiek', type: 'number' },
];

function validate(values) {
  const errors = {};
  // ...
  return errors;
}

export default function App() {
  const [values, setValues] = useState({ login: '', age: '' });
  return (
    <form>
      {FIELDS.map(f => (
        <p key={f.name}>
          <label>{f.label} <input name={f.name} type={f.type} value={values[f.name]} onChange={e => setValues({ ...values, [e.target.name]: e.target.value })} /></label>
        </p>
      ))}
      <button>Zarejestruj</button>
    </form>
  );
}
`, c`import { useState } from 'react';

const FIELDS = [
  { name: 'login', label: 'Login', type: 'text' },
  { name: 'age', label: 'Wiek', type: 'number' },
];

function validate(values) {
  const errors = {};
  if (!values.login.trim()) errors.login = 'Wymagane';
  if (!(Number(values.age) >= 13)) errors.age = 'Min. 13 lat';
  return errors;
}

export default function App() {
  const [values, setValues] = useState({ login: '', age: '' });
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);
  const errors = validate(values);
  function submit(e) {
    e.preventDefault();
    setTried(true);
    if (Object.keys(errors).length === 0) setDone(true);
  }
  if (done) return <h2>Zarejestrowano {values.login}</h2>;
  return (
    <form onSubmit={submit}>
      {FIELDS.map(f => (
        <p key={f.name}>
          <label>{f.label} <input name={f.name} type={f.type} value={values[f.name]} onChange={e => setValues({ ...values, [e.target.name]: e.target.value })} /></label>
          {tried && errors[f.name] && <small className="err">{errors[f.name]}</small>}
        </p>
      ))}
      <button>Zarejestruj</button>
    </form>
  );
}`, "const errs = () => ui.qa('small.err').map(s => ui.norm(s.textContent)).join('|'); if (errs()) return '«Przed wysłaniem nie pokazuj błędów|Do not show errors before submitting»'; await ui.click('Zarejestruj'); if (sess.reloads) return '«Strona się przeładowała (e.preventDefault)|The page reloaded (e.preventDefault)»'; if (errs() !== 'Wymagane|Min. 13 lat') return '«Po pustym wysłaniu: Wymagane, Min. 13 lat|After an empty submit: Wymagane, Min. 13 lat»'; await ui.type('input[name=login]', 'kapi'); await ui.type('input[name=age]', '12'); await ui.click('Zarejestruj'); if (errs() !== 'Min. 13 lat') return '«Wiek 12: tylko Min. 13 lat|Age 12: only Min. 13 lat»'; await ui.type('input[name=age]', '15'); await ui.click('Zarejestruj'); if (ui.text('h2') !== 'Zarejestrowano kapi') return '«Po poprawnych danych: Zarejestrowano kapi|After valid data: Zarejestrowano kapi»';", T('Błędy wyliczaj z values w każdym renderze (validate(values)); stan tried mówi, czy już je pokazywać.', 'Derive the errors from values on every render (validate(values)); a tried state says whether to show them yet.')),
        BUG(2, c`import { useState } from 'react';
export default function App() {
  const [items, setItems] = useState([{ id: 1, t: 'mleko' }, { id: 2, t: 'chleb' }]);
  const remove = id => setItems(items.filter(it => it.id === id));
  return (
    <ul>
      {items.map(it => <li key={it.id}>{it.t} <button onClick={() => remove(it.id)}>✕</button></li>)}
    </ul>
  );
}`, 3, 'const remove = id => setItems(items.filter(it => it.id !== id));', T('filter zostawia elementy, dla których warunek jest prawdziwy – tu zostaje tylko kliknięty! Przy usuwaniu: it.id !== id.', 'filter keeps the items for which the condition is true – here only the clicked one stays! For removing: it.id !== id.'), { kind: 'react', noerr: true, check: "await ui.click(ui.qa('button')[0]); if (ui.text('ul') !== 'chleb ✕') return 'usuwa nie ten';" }),
        OUT(2, c`import { useState } from 'react';
export default function App() {
  function handleSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    console.log(data);
  }
  return (
    <form onSubmit={handleSubmit}>
      <input name="login" defaultValue="kapi" />
      <input name="city" defaultValue="Gdańsk" />
      <input defaultValue="bez nazwy" />
      <button>Wyślij</button>
    </form>
  );
}`, ["{ login: 'kapi', city: 'Gdańsk' }", "{ login: 'kapi', city: 'Gdańsk', '': 'bez nazwy' }", "['kapi', 'Gdańsk', 'bez nazwy']", '{}'], T('FormData zbiera tylko pola z atrybutem name. Object.fromEntries robi z par obiekt.', 'FormData collects only fields with a name attribute. Object.fromEntries turns the pairs into an object.'), { kind: 'react', q: T('Co wypisze konsola po kliknięciu „Wyślij”?', 'What will the console print after clicking “Wyślij”?'), act: "await ui.click('Wyślij');" }),
        UIQ(3, c`import { useState } from 'react';
const STEPS = ['Dane', 'Adres', 'Podsumowanie'];
export default function App() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ name: '', city: '' });
  const set = e => setData({ ...data, [e.target.name]: e.target.value });
  return (
    <div>
      <h3>{step + 1}/{STEPS.length} {STEPS[step]}</h3>
      {step === 0 && <input name="name" value={data.name} onChange={set} />}
      {step === 1 && <input name="city" value={data.city} onChange={set} />}
      {step === 2 && <p>{data.name} z {data.city}</p>}
      {step > 0 && <button onClick={() => setStep(step - 1)}>wstecz</button>}
      {step < 2 && <button onClick={() => setStep(step + 1)}>dalej</button>}
    </div>
  );
}`, ['3/3 PodsumowanieKapi z Sopotwstecz', '3/3 Podsumowanie z Sopotwstecz', '3/3 PodsumowanieKapi zwstecz', '2/3 AdresKapi z Sopotwsteczdalej'], T('Dane wszystkich kroków są w jednym stanie w App – nie znikają, gdy pole jest odmontowane przy zmianie kroku.', 'The data from all steps lives in one state in App – it does not disappear when a field is unmounted after changing the step.'), { q: Q_AFTER10('po wpisaniu „Kapi”, „dalej”, wpisaniu „Sopot”, „wstecz”, „dalej”, „dalej”', 'after typing “Kapi”, “dalej”, typing “Sopot”, “wstecz”, “dalej”, “dalej”'), act: "await ui.type('input', 'Kapi'); await ui.click('dalej'); await ui.type('input', 'Sopot'); await ui.click('wstecz'); await ui.click('dalej'); await ui.click('dalej');" }),
        RC(3, T('Formularz zależny: <code>&lt;select name="country"&gt;</code> z krajami z obiektu <code>CITIES</code> (podany, na start pierwsza opcja <code>— wybierz —</code> z pustą wartością) i drugi <code>&lt;select name="city"&gt;</code>, który pokazuje się dopiero po wybraniu kraju i zawiera tylko jego miasta. Zmiana kraju czyści wybrane miasto. Pod spodem <code>&lt;p&gt;Wybrano: MIASTO, KRAJ&lt;/p&gt;</code>, gdy oba są wybrane.', 'A dependent form: a <code>&lt;select name="country"&gt;</code> with countries from the given <code>CITIES</code> object (at the start the first option <code>— wybierz —</code> with an empty value) and a second <code>&lt;select name="city"&gt;</code> that appears only after a country is chosen and contains only its cities (plus a first <code>— wybierz —</code> option). Changing the country clears the chosen city. Below <code>&lt;p&gt;Wybrano: CITY, COUNTRY&lt;/p&gt;</code> when both are chosen.'),
          c`import { useState } from 'react';

const CITIES = {
  Polska: ['Gdańsk', 'Kraków', 'Warszawa'],
  Hiszpania: ['Walencja', 'Sewilla'],
};

export default function App() {
  return (
    <form>
      <select name="country">
        <option value="">— wybierz —</option>
      </select>
    </form>
  );
}
`, c`import { useState } from 'react';

const CITIES = {
  Polska: ['Gdańsk', 'Kraków', 'Warszawa'],
  Hiszpania: ['Walencja', 'Sewilla'],
};

export default function App() {
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  return (
    <form>
      <select name="country" value={country} onChange={e => { setCountry(e.target.value); setCity(''); }}>
        <option value="">— wybierz —</option>
        {Object.keys(CITIES).map(c => <option key={c}>{c}</option>)}
      </select>
      {country && (
        <select name="city" value={city} onChange={e => setCity(e.target.value)}>
          <option value="">— wybierz —</option>
          {CITIES[country].map(c => <option key={c}>{c}</option>)}
        </select>
      )}
      {country && city && <p>Wybrano: {city}, {country}</p>}
    </form>
  );
}`, "const opts = s => ui.qa(s + ' option').map(o => ui.norm(o.textContent)).join(','); if (opts('select[name=country]') !== '— wybierz —,Polska,Hiszpania') return '«Kraje: — wybierz —, Polska, Hiszpania|Countries: — wybierz —, Polska, Hiszpania»'; if (ui.has('select[name=city]')) return '«Przed wyborem kraju nie pokazuj miast|Do not show cities before a country is chosen»'; await ui.select('select[name=country]', 'Hiszpania'); if (opts('select[name=city]') !== '— wybierz —,Walencja,Sewilla') return '«Dla Hiszpanii: — wybierz —, Walencja, Sewilla|For Hiszpania: — wybierz —, Walencja, Sewilla»'; await ui.select('select[name=city]', 'Walencja'); if (ui.text('p') !== 'Wybrano: Walencja, Hiszpania') return '«Wybrano: Walencja, Hiszpania|Wybrano: Walencja, Hiszpania»'; await ui.select('select[name=country]', 'Polska'); if (ui.has('p') || ui.q('select[name=city]').value !== '') return '«Zmiana kraju czyści miasto|Changing the country clears the city»';", T('Dwa stany; przy zmianie kraju setCountry(v) i setCity(""). Drugi select renderuj warunkowo: {country && …}.', 'Two states; on a country change setCountry(v) and setCity(""). Render the second select conditionally: {country && …}.')),
        QZ(3, T('Dlaczego w liście dynamicznych pól nie należy używać indeksu tablicy jako <code>key</code>?', 'Why should you not use the array index as the <code>key</code> in a list of dynamic fields?'), [T('Po usunięciu lub wstawieniu elementu indeksy się przesuwają i React przypisuje stan pól (np. wpisany tekst, fokus) niewłaściwym elementom', 'After removing or inserting an item the indexes shift, and React assigns field state (typed text, focus) to the wrong items'), T('Indeksy są wolniejsze niż napisy', 'Indexes are slower than strings'), T('React nie pozwala na liczby w key', 'React does not allow numbers in key'), T('Indeks zmienia się przy każdym renderze', 'The index changes on every render')], T('Klucz identyfikuje element między renderami – musi być z nim związany na stałe (np. id).', 'A key identifies an item between renders – it must stay tied to it (e.g. an id).')),
      ]
    },
    {
      id: 'dataflow', title: T('Przepływ danych i struktura stanu', 'Data flow and state structure'),
      theory: T(`<p>Dobra struktura stanu to mniej błędów. Kilka zasad z dokumentacji React („Thinking in React”):</p>
<ul><li><b>Minimalny stan</b> – nie przechowuj tego, co da się wyliczyć (suma koszyka, przefiltrowana lista, pełne imię). Licz to w trakcie renderu.</li>
<li><b>Bez powielania</b> – zamiast trzymać cały zaznaczony obiekt (<code>selectedItem</code>), trzymaj jego <code>selectedId</code> i znajdź go w liście; inaczej po edycji listy kopia się „rozjedzie”.</li>
<li><b>Bez sprzeczności</b> – zamiast dwóch flag <code>isSending</code> i <code>isSent</code> (które mogą być naraz <code>true</code>) użyj jednego stanu <code>status: 'typing' | 'sending' | 'sent'</code>.</li>
<li><b>Gdzie trzymać stan</b> – w najniższym komponencie, który jest wspólnym rodzicem wszystkich, którzy go używają.</li></ul>
<p><b>Zachowanie i reset stanu.</b> React wiąże stan z <b>pozycją</b> komponentu w drzewie. Ten sam komponent w tym samym miejscu zachowuje stan, nawet gdy zmieniły się propsy. Inny typ komponentu w tym miejscu – stan znika. Aby celowo zresetować stan, nadaj komponentowi inny <code>key</code>: <code>&lt;Chat key={contact.id} contact={contact} /&gt;</code> – zmiana klucza tworzy komponent od nowa.</p>`,
      `<p>A good state structure means fewer bugs. A few rules from the React docs (“Thinking in React”):</p>
<ul><li><b>Minimal state</b> – do not store what can be derived (the cart total, a filtered list, a full name). Compute it while rendering.</li>
<li><b>No duplication</b> – instead of keeping the whole selected object (<code>selectedItem</code>), keep its <code>selectedId</code> and find it in the list; otherwise after editing the list the copy goes out of sync.</li>
<li><b>No contradictions</b> – instead of two flags <code>isSending</code> and <code>isSent</code> (which could both be <code>true</code>) use one state <code>status: 'typing' | 'sending' | 'sent'</code>.</li>
<li><b>Where state lives</b> – in the lowest component that is a common parent of everyone using it.</li></ul>
<p><b>Preserving and resetting state.</b> React ties state to the component's <b>position</b> in the tree. The same component in the same place keeps its state even if the props changed. A different component type in that place – the state is gone. To reset state on purpose, give the component a different <code>key</code>: <code>&lt;Chat key={contact.id} contact={contact} /&gt;</code> – changing the key creates the component from scratch.</p>`),
      ex: [
        RX(c`import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', category: 'owoce', price: 2.5, stock: 40 },
  { id: 2, name: 'Arbuz', category: 'owoce', price: 12, stock: 0 },
  { id: 3, name: 'Kapelusz maga', category: 'stroje', price: 49.99, stock: 3 },
  { id: 4, name: 'Płaszcz łotrzyka', category: 'stroje', price: 79, stock: 1 },
];

function SearchBar({ text, onText, onlyStock, onOnlyStock }) {
  return (
    <p>
      <input value={text} onChange={e => onText(e.target.value)} placeholder="Szukaj…" />
      <label><input type="checkbox" checked={onlyStock} onChange={e => onOnlyStock(e.target.checked)} /> tylko dostępne</label>
    </p>
  );
}

function ProductTable({ products }) {
  const cats = [...new Set(products.map(p => p.category))];
  return (
    <table>
      <tbody>
        {cats.map(c => [
          <tr key={c}><th colSpan="2">{c}</th></tr>,
          ...products.filter(p => p.category === c).map(p => (
            <tr key={p.id}><td style={{ color: p.stock ? 'inherit' : 'crimson' }}>{p.name}</td><td>{p.price} zł</td></tr>
          )),
        ])}
      </tbody>
    </table>
  );
}

export default function App() {
  const [text, setText] = useState('');
  const [onlyStock, setOnlyStock] = useState(false);
  const visible = PRODUCTS.filter(p => p.name.toLowerCase().includes(text.toLowerCase()) && (!onlyStock || p.stock > 0));
  return (
    <div>
      <SearchBar text={text} onText={setText} onlyStock={onlyStock} onOnlyStock={setOnlyStock} />
      <ProductTable products={visible} />
    </div>
  );
}`, T('„Thinking in React”: minimalny stan to tylko tekst i flaga – lista widocznych produktów jest wyliczana.', '“Thinking in React”: the minimal state is just the text and the flag – the list of visible products is derived.')),
      ],
      tasks: [
        LOOK(1, T('Odtwórz wygląd tabeli produktów („Thinking in React”): <code>&lt;table className="products"&gt;</code> z nagłówkiem <code>&lt;thead&gt;</code> (<code>Nazwa</code>, <code>Cena</code>), a w <code>&lt;tbody&gt;</code> wiersz kategorii <code>&lt;tr&gt;&lt;th colSpan="2"&gt;KATEGORIA&lt;/th&gt;&lt;/tr&gt;</code> przed produktami tej kategorii i wiersze <code>&lt;tr&gt;&lt;td&gt;NAZWA&lt;/td&gt;&lt;td&gt;CENA zł&lt;/td&gt;&lt;/tr&gt;</code>. Dane z <code>PRODUCTS</code> (kategorie w kolejności wystąpienia).', 'Rebuild the look of a product table (“Thinking in React”): <code>&lt;table className="products"&gt;</code> with a <code>&lt;thead&gt;</code> (<code>Nazwa</code>, <code>Cena</code>), and in <code>&lt;tbody&gt;</code> a category row <code>&lt;tr&gt;&lt;th colSpan="2"&gt;CATEGORY&lt;/th&gt;&lt;/tr&gt;</code> before the products of that category and rows <code>&lt;tr&gt;&lt;td&gt;NAME&lt;/td&gt;&lt;td&gt;PRICE zł&lt;/td&gt;&lt;/tr&gt;</code>. Data from <code>PRODUCTS</code> (categories in order of appearance).'),
          c`const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', category: 'Owoce', price: 2.5 },
  { id: 2, name: 'Arbuz', category: 'Owoce', price: 12 },
  { id: 3, name: 'Kapelusz maga', category: 'Stroje', price: 49.99 },
];

export default function App() {
  return <table className="products"></table>;
}
`, c`const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', category: 'Owoce', price: 2.5 },
  { id: 2, name: 'Arbuz', category: 'Owoce', price: 12 },
  { id: 3, name: 'Kapelusz maga', category: 'Stroje', price: 49.99 },
];

function CategoryRow({ category }) {
  return <tr><th colSpan="2">{category}</th></tr>;
}
function ProductRow({ p }) {
  return <tr><td>{p.name}</td><td>{p.price} zł</td></tr>;
}

export default function App() {
  const cats = [...new Set(PRODUCTS.map(p => p.category))];
  return (
    <table className="products">
      <thead>
        <tr><th>Nazwa</th><th>Cena</th></tr>
      </thead>
      <tbody>
        {cats.map(c => [
          <CategoryRow key={c} category={c} />,
          ...PRODUCTS.filter(p => p.category === c).map(p => <ProductRow key={p.id} p={p} />),
        ])}
      </tbody>
    </table>
  );
}`, T('Najpierw lista kategorii ([...new Set(...)]), potem dla każdej: wiersz kategorii i wiersze jej produktów. Warto podzielić na komponenty CategoryRow i ProductRow.', 'First a list of categories ([...new Set(...)]), then for each: the category row and the rows of its products. It is worth splitting into CategoryRow and ProductRow components.')),
        UIQ(1, c`import { useState } from 'react';
function Counter({ label }) {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{label} {n}</button>;
}
export default function App() {
  const [big, setBig] = useState(false);
  return (
    <div>
      {big ? <Counter label="DUŻY" /> : <Counter label="mały" />}
      <input type="checkbox" checked={big} onChange={e => setBig(e.target.checked)} />
    </div>
  );
}`, ['DUŻY 3', 'DUŻY 0', 'mały 3', 'DUŻY 1'], T('To ten sam komponent Counter w tym samym miejscu drzewa – zmieniły się tylko propsy, więc stan (3) zostaje.', 'It is the same Counter component in the same place in the tree – only the props changed, so the state (3) stays.'), { q: Q_AFTER10('po trzech kliknięciach przycisku i zaznaczeniu pola', 'after three clicks of the button and ticking the checkbox'), act: "for (let i = 0; i < 3; i++) await ui.click('button'); await ui.check('input', true);" }),
        FILL(1, T('Uzupełnij, aby przy zmianie kontaktu pole wiadomości w <code>Chat</code> się czyściło (komponent ma powstać od nowa).', 'Fill in so that the message field in <code>Chat</code> is cleared when the contact changes (the component should be created from scratch).'), c`import { useState } from 'react';
function Chat({ to }) {
  const [msg, setMsg] = useState('');
  return <p>Do {to}: <input value={msg} onChange={e => setMsg(e.target.value)} /></p>;
}
export default function App() {
  const [to, setTo] = useState('Ola');
  return (
    <div>
      <button onClick={() => setTo('Ola')}>Ola</button>
      <button onClick={() => setTo('Ala')}>Ala</button>
      <Chat ___={to} to={to} />
    </div>
  );
}`, ['key'], T('Inny key = inny komponent: React odmontowuje stary i tworzy nowy z czystym stanem.', 'A different key = a different component: React unmounts the old one and creates a new one with fresh state.'), { kind: 'react', check: "await ui.type('input', 'hej'); await ui.click('Ala'); if (ui.q('input').value !== '') return 'pole się nie czyści';" }),
        BUG(1, c`import { useState } from 'react';
export default function App() {
  const [items] = useState([2.5, 12, 15]);
  const [total, setTotal] = useState(0);
  return <p>Suma: {total} zł ({items.length} szt.)</p>;
}`, 3, 'const total = items.reduce((a, b) => a + b, 0);', T('Suma jest osobnym stanem, którego nikt nie ustawia – pokazuje 0. Suma to dana wyliczana: policz ją z items w renderze.', 'The total is a separate state nobody sets – it shows 0. The total is derived data: compute it from items while rendering.'), { kind: 'react', noerr: true, check: "if (ui.text('p') !== 'Suma: 29.5 zł (3 szt.)') return 'zła suma';" }),
        RC(1, T('Uprość stan: komponent trzyma trzy stany <code>first</code>, <code>last</code> i <code>full</code>, ale <code>full</code> czasem się rozjeżdża. Usuń stan <code>full</code> i wyliczaj pełne imię w trakcie renderu – akapit <code>&lt;p&gt;Witaj, IMIĘ NAZWISKO&lt;/p&gt;</code> ma zawsze odpowiadać polom.', 'Simplify the state: the component keeps three states <code>first</code>, <code>last</code> and <code>full</code>, but <code>full</code> sometimes gets out of sync. Remove the <code>full</code> state and derive the full name while rendering – the paragraph <code>&lt;p&gt;Witaj, FIRST LAST&lt;/p&gt;</code> must always match the fields.'),
          c`import { useState } from 'react';

export default function App() {
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [full, setFull] = useState('');
  return (
    <div>
      <input placeholder="imię" value={first} onChange={e => { setFirst(e.target.value); setFull(e.target.value + ' ' + last); }} />
      <input placeholder="nazwisko" value={last} onChange={e => { setLast(e.target.value); setFull(first + ' ' + last); }} />
      <p>Witaj, {full}</p>
    </div>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const full = first + ' ' + last;
  return (
    <div>
      <input placeholder="imię" value={first} onChange={e => setFirst(e.target.value)} />
      <input placeholder="nazwisko" value={last} onChange={e => setLast(e.target.value)} />
      <p>Witaj, {full}</p>
    </div>
  );
}`, "await ui.type('imię', 'Ola'); await ui.type('nazwisko', 'Kapi'); if (ui.text('p') !== 'Witaj, Ola Kapi') return '«Po wpisaniu Ola i Kapi: Witaj, Ola Kapi|After typing Ola and Kapi: Witaj, Ola Kapi»'; if (/setFull|useState\\(\\s*''\\s*\\)[^]*useState\\(\\s*''\\s*\\)[^]*useState/.test(src)) return '«Usuń stan full – wyliczaj go|Remove the full state – derive it»';", T('const full = first + " " + last; – bez useState.', 'const full = first + " " + last; – without useState.')),
        UIQ(2, c`import { useState } from 'react';
function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}
export default function App() {
  const [fancy, setFancy] = useState(false);
  return (
    <div>
      {fancy ? <section><Counter /></section> : <div><Counter /></div>}
      <label><input type="checkbox" checked={fancy} onChange={e => setFancy(e.target.checked)} />fancy</label>
    </div>
  );
}`, ['0fancy', '2fancy', '1fancy', '3fancy'], T('Zmienił się typ rodzica (div → section), więc całe poddrzewo powstaje od nowa – stan licznika wraca do 0.', 'The parent type changed (div → section), so the whole subtree is recreated – the counter state goes back to 0.'), { q: Q_AFTER10('po dwóch kliknięciach licznika i zaznaczeniu „fancy”', 'after two clicks of the counter and ticking “fancy”'), act: "await ui.click(ui.q('button')); await ui.click(ui.q('button')); await ui.check('input', true);" }),
        BUG(2, c`import { useState } from 'react';
export default function App() {
  const [items, setItems] = useState([{ id: 1, t: 'Pomarańcza' }, { id: 2, t: 'Arbuz' }]);
  const [selected, setSelected] = useState(items[0]);
  const rename = id => setItems(items.map(it => (it.id === id ? { ...it, t: it.t + '!' } : it)));
  return (
    <div>
      {items.map(it => <button key={it.id} onClick={() => setSelected(it)}>{it.t}</button>)}
      <button onClick={() => rename(selected.id)}>dodaj !</button>
      <p>Wybrano: {selected.t}</p>
    </div>
  );
}`, 3, 'const [selectedId, setSelected] = useState(1); const selected = items.find(it => it.id === selectedId);', T('selected to kopia obiektu z listy – po zmianie nazwy w items kopia jest nieaktualna („Wybrano: Pomarańcza” bez !). Trzymaj tylko id i szukaj obiektu w items (przyciski muszą wtedy przekazywać it.id).', 'selected is a copy of an object from the list – after renaming in items the copy is stale (“Wybrano: Pomarańcza” without !). Keep only the id and look the object up in items (the buttons must then pass it.id).'), { kind: 'react', noerr: true, fixcheck: false, check: "await ui.click('dodaj !'); if (ui.text('p') !== 'Wybrano: Pomarańcza!') return 'nieaktualne';" }),
        QZ(2, T('Formularz ma stany <code>isSending</code> i <code>isSent</code>. Jaka jest lepsza struktura?', 'A form has the states <code>isSending</code> and <code>isSent</code>. What is a better structure?'), [T("Jeden stan status: 'typing' | 'sending' | 'sent'", "One state status: 'typing' | 'sending' | 'sent'"), T('Dodać trzecią flagę isTyping', 'Add a third flag isTyping'), T('Trzymać obie flagi w kontekście', 'Keep both flags in context'), T('Zamienić flagi na jedną liczbę losową', 'Replace the flags with one random number')], T('Dwie flagi mogą być naraz true – to stan sprzeczny. Jeden status wyklucza niemożliwe kombinacje.', 'Two flags could both be true – a contradictory state. One status rules out impossible combinations.')),
        RC(2, T('Filtrowana tabela: stan to tylko <code>text</code> (pole <code>szukaj</code>) i <code>maxPrice</code> (pole liczbowe <code>max</code>, puste = bez limitu). Wyświetl w <code>&lt;li&gt;</code> nazwy produktów z <code>PRODUCTS</code>, które pasują do obu filtrów, i <code>&lt;p&gt;Znaleziono: N&lt;/p&gt;</code>. Listy wynikowej <b>nie</b> trzymaj w stanie.', 'A filtered table: the state is only <code>text</code> (the <code>szukaj</code> field) and <code>maxPrice</code> (a number field <code>max</code>, empty = no limit). Show in <code>&lt;li&gt;</code> the names of products from <code>PRODUCTS</code> that match both filters, and <code>&lt;p&gt;Znaleziono: N&lt;/p&gt;</code>. Do <b>not</b> keep the result list in state.'),
          c`import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', price: 2.5 },
  { id: 2, name: 'Arbuz', price: 12 },
  { id: 3, name: 'Kapelusz maga', price: 49.99 },
  { id: 4, name: 'Mapa skarbów', price: 15 },
];

export default function App() {
  return (
    <div>
      <input placeholder="szukaj" />
      <input type="number" placeholder="max" />
      <ul></ul>
    </div>
  );
}
`, c`import { useState } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', price: 2.5 },
  { id: 2, name: 'Arbuz', price: 12 },
  { id: 3, name: 'Kapelusz maga', price: 49.99 },
  { id: 4, name: 'Mapa skarbów', price: 15 },
];

export default function App() {
  const [text, setText] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const visible = PRODUCTS.filter(p =>
    p.name.toLowerCase().includes(text.toLowerCase()) && (maxPrice === '' || p.price <= Number(maxPrice)));
  return (
    <div>
      <input placeholder="szukaj" value={text} onChange={e => setText(e.target.value)} />
      <input type="number" placeholder="max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
      <ul>{visible.map(p => <li key={p.id}>{p.name}</li>)}</ul>
      <p>Znaleziono: {visible.length}</p>
    </div>
  );
}`, "const li = () => ui.qa('li').map(l => ui.norm(l.textContent)).join(','); if (ui.text('p') !== 'Znaleziono: 4') return '«Na start: Znaleziono: 4|At the start: Znaleziono: 4»'; await ui.type('max', '15'); if (li() !== 'Pomarańcza,Arbuz,Mapa skarbów') return '«max 15: Pomarańcza, Arbuz, Mapa skarbów|max 15: Pomarańcza, Arbuz, Mapa skarbów»'; await ui.type('szukaj', 'ma'); if (li() !== 'Pomarańcza,Mapa skarbów' || ui.text('p') !== 'Znaleziono: 2') return '«max 15 i „ma”: Pomarańcza, Mapa skarbów (2)|max 15 and “ma”: Pomarańcza, Mapa skarbów (2)»'; await ui.type('max', ''); if (li() !== 'Pomarańcza,Kapelusz maga,Mapa skarbów') return '«Puste max = bez limitu|Empty max = no limit»'; if ((src.match(/useState\\(/g) || []).length > 2) return '«Tylko dwa stany: text i maxPrice|Only two states: text and maxPrice»';", T('const visible = PRODUCTS.filter(p => … && (maxPrice === "" || p.price <= Number(maxPrice)));', 'const visible = PRODUCTS.filter(p => … && (maxPrice === "" || p.price <= Number(maxPrice)));')),
        UIQ(2, c`import { useState } from 'react';
function Profile({ user }) {
  const [likes, setLikes] = useState(0);
  return <p>{user}: <button onClick={() => setLikes(likes + 1)}>❤ {likes}</button></p>;
}
export default function App() {
  const [user, setUser] = useState('Kapi');
  return (
    <div>
      <button onClick={() => setUser(user === 'Kapi' ? 'Ola' : 'Kapi')}>zmień</button>
      <Profile key={user} user={user} />
    </div>
  );
}`, ['zmieńKapi: ❤ 0', 'zmieńKapi: ❤ 2', 'zmieńOla: ❤ 2', 'zmieńOla: ❤ 0'], T('key={user} – każda zmiana użytkownika tworzy Profile od nowa, więc polubienia wracają do 0 (nawet po powrocie do Kapi).', 'key={user} – every user change creates Profile from scratch, so the likes go back to 0 (even after returning to Kapi).'), { q: Q_AFTER10('po dwóch kliknięciach ❤, a potem dwóch kliknięciach „zmień”', 'after two clicks of ❤ and then two clicks of “zmień”'), act: "await ui.click(ui.qa('button')[1]); await ui.click(ui.qa('button')[1]); await ui.click('zmień'); await ui.click('zmień');" }),
        RC(3, T('Statusy wysyłki: formularz z polem <code>&lt;textarea&gt;</code> i przyciskiem <code>Wyślij</code>. Zamiast kilku flag użyj jednego stanu <code>status</code>: <code>"typing"</code> → po kliknięciu <code>"sending"</code> (przycisk i pole wyłączone, napis przycisku <code>Wysyłanie…</code>) → po 1 s <code>"sent"</code>: zamiast formularza <code>&lt;h2&gt;Dziękujemy!&lt;/h2&gt;</code>. Pustej wiadomości nie da się wysłać (przycisk wyłączony).', 'Sending states: a form with a <code>&lt;textarea&gt;</code> and a <code>Wyślij</code> button. Instead of several flags use one <code>status</code> state: <code>"typing"</code> → after a click <code>"sending"</code> (the button and the field disabled, the button text <code>Wysyłanie…</code>) → after 1 s <code>"sent"</code>: instead of the form <code>&lt;h2&gt;Dziękujemy!&lt;/h2&gt;</code>. An empty message cannot be sent (button disabled).'),
          c`import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);
  return (
    <form>
      <textarea value={text} onChange={e => setText(e.target.value)} />
      <button>Wyślij</button>
    </form>
  );
}
`, c`import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');
  const [status, setStatus] = useState('typing');
  function submit(e) {
    e.preventDefault();
    setStatus('sending');
    setTimeout(() => setStatus('sent'), 1000);
  }
  if (status === 'sent') return <h2>Dziękujemy!</h2>;
  const sending = status === 'sending';
  return (
    <form onSubmit={submit}>
      <textarea value={text} onChange={e => setText(e.target.value)} disabled={sending} />
      <button disabled={sending || !text.trim()}>{sending ? 'Wysyłanie…' : 'Wyślij'}</button>
    </form>
  );
}`, "if (/isSending|isSent/.test(src)) return '«Zastąp flagi isSending/isSent jednym stanem status|Replace the isSending/isSent flags with one status state»'; if (!ui.q('button').disabled) return '«Pusta wiadomość: przycisk wyłączony|Empty message: the button is disabled»'; await ui.type('textarea', 'Kocham pomarańcze'); await ui.click('Wyślij'); if (sess.reloads) return '«Strona się przeładowała (e.preventDefault)|The page reloaded (e.preventDefault)»'; if (ui.text('button') !== 'Wysyłanie…' || !ui.q('button').disabled || !ui.q('textarea').disabled) return '«W trakcie wysyłania: przycisk Wysyłanie… i wyłączone pola|While sending: the button Wysyłanie… and disabled fields»'; await ui.wait(1000); if (ui.text('h2') !== 'Dziękujemy!' || ui.has('form')) return '«Po 1 s: tylko Dziękujemy!|After 1 s: only Dziękujemy!»';", T("const [status, setStatus] = useState('typing'); w submit: setStatus('sending'); setTimeout(() => setStatus('sent'), 1000);", "const [status, setStatus] = useState('typing'); in submit: setStatus('sending'); setTimeout(() => setStatus('sent'), 1000);")),
        BUG(3, c`import { useState } from 'react';
function EditForm({ user, onSave }) {
  const [name, setName] = useState(user.name);
  return <p><input value={name} onChange={e => setName(e.target.value)} /><button onClick={() => onSave(name)}>zapisz</button></p>;
}
export default function App() {
  const [users, setUsers] = useState([{ id: 1, name: 'Kapi' }, { id: 2, name: 'Ola' }]);
  const [id, setId] = useState(1);
  const user = users.find(u => u.id === id);
  const save = name => setUsers(users.map(u => (u.id === id ? { ...u, name } : u)));
  return (
    <div>
      {users.map(u => <button key={u.id} onClick={() => setId(u.id)}>{u.name}</button>)}
      <EditForm user={user} onSave={save} />
    </div>
  );
}`, 13, '<EditForm key={id} user={user} onSave={save} />', T('Stan name inicjuje się tylko raz – po przełączeniu na Olę pole nadal pokazuje „Kapi”, bo to ten sam komponent na tej samej pozycji. key={id} tworzy formularz od nowa dla każdego użytkownika.', 'The name state is initialised only once – after switching to Ola the field still shows “Kapi”, because it is the same component in the same position. key={id} creates the form anew for every user.'), { kind: 'react', noerr: true, check: "await ui.click('Ola'); if (ui.q('input').value !== 'Ola') return 'pole nie zmienia się';" }),
        UIQ(3, c`import { useState } from 'react';
function Field({ label }) {
  const [v, setV] = useState('');
  return <label>{label}<input value={v} onChange={e => setV(e.target.value)} />[{v}]</label>;
}
export default function App() {
  const [swap, setSwap] = useState(false);
  return (
    <div>
      {swap ? <><Field key="b" label="B" /><Field key="a" label="A" /></> : <><Field key="a" label="A" /><Field key="b" label="B" /></>}
      <button onClick={() => setSwap(!swap)}>zamień</button>
    </div>
  );
}`, ['B[]A[x]zamień', 'B[x]A[]zamień', 'A[x]B[]zamień', 'B[]A[]zamień'], T('Klucze a i b przenoszą stan razem z komponentem – po zamianie A (z tekstem x) jest drugie.', 'The keys a and b move the state together with the component – after the swap A (with the text x) is second.'), { q: Q_AFTER10('po wpisaniu „x” w pole A i kliknięciu „zamień”', 'after typing “x” into field A and clicking “zamień”'), act: "await ui.type(ui.qa('input')[0], 'x'); await ui.click('zamień');" }),
        QZ(3, T('Komponent <code>Chat</code> ma stan z wpisaną wiadomością. Przy zmianie rozmówcy wiadomość ma się wyczyścić. Które rozwiązanie jest najprostsze i zalecane?', 'A <code>Chat</code> component has state with the typed message. When the contact changes the message should be cleared. Which solution is the simplest and recommended?'), [T('Renderować <Chat key={contact.id} … /> – nowy klucz tworzy komponent od nowa', 'Render <Chat key={contact.id} … /> – a new key creates the component from scratch'), T('useEffect, który po zmianie contact wywołuje setMsg("")', 'A useEffect that calls setMsg("") when contact changes'), T('Przeładować stronę', 'Reload the page'), T('Trzymać wiadomość w zmiennej globalnej', 'Keep the message in a global variable')], T('Efekt też zadziała, ale najpierw wyrenderuje starą wiadomość i dopiero potem ją wyczyści (dodatkowy render). key resetuje cały stan od razu.', 'An effect would work too, but it first renders the old message and only then clears it (an extra render). key resets all state at once.')),
      ]
    }
  ]
});
