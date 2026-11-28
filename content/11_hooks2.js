// Dział 11: Hooki zaawansowane – useReducer, useRef, useLayoutEffect, useCallback
const Q_AFTER11 = (pl, en) => T(`Co wyświetli komponent ${pl}? (sam tekst strony)`, `What will the component display ${en}? (page text only)`);
const Q_LOG11 = (pl, en) => T(`Co wypisze konsola ${pl}?`, `What will the console print ${en}?`);
CH({
  id: 'hooks2', icon: { mage: '📜', rogue: '🗝️', cleric: '⚖️' },
  name: { neutral: 'AdvancedHooks', mage: T('Księga Wielkich Rytuałów', 'Tome of Great Rituals'), rogue: T('Kryjówka Wytrychów', 'Hideout of Lockpicks'), cleric: T('Świątynia Ładu', 'Temple of Order') },
  topic: T('useReducer i akcje, reducer + kontekst, useRef (wartości i elementy DOM), useLayoutEffect, ref jako props, useCallback i stabilne funkcje', 'useReducer and actions, reducer + context, useRef (values and DOM elements), useLayoutEffect, ref as a prop, useCallback and stable functions'),
  outcomes: T('Stosuje zaawansowane hooki: porządkuje złożony stan reducerem, odwołuje się do elementów DOM przez referencje i optymalizuje przekazywanie funkcji (3.1, 3.3).', 'Uses advanced hooks: organises complex state with a reducer, accesses DOM elements via refs and optimises passing functions (3.1, 3.3).'),
  lessons: [
    {
      id: 'usereducer', title: T('useReducer – stan sterowany akcjami', 'useReducer – action-driven state'),
      theory: T(`<p>Gdy stan ma wiele pól i wiele sposobów zmiany (dodaj, usuń, edytuj, wyczyść…), logikę zmian warto zebrać w jednej funkcji – <b>reducerze</b>:</p>
<pre>function reducer(state, action) {        // (stary stan, akcja) → nowy stan
  switch (action.type) {
    case 'added':   return [...state, { id: action.id, text: action.text, done: false }];
    case 'toggled': return state.map(t => t.id === action.id ? { ...t, done: !t.done } : t);
    case 'deleted': return state.filter(t => t.id !== action.id);
    default: throw new Error('Nieznana akcja: ' + action.type);
  }
}
const [todos, dispatch] = useReducer(reducer, []);      // stan początkowy
dispatch({ type: 'added', id: 3, text: 'Popływać' });  // „co się stało”, nie „jak zmienić”</pre>
<ul><li>reducer musi być <b>czysty</b>: nie mutuje stanu, nie pobiera danych, nie używa losowości ani timerów – tylko zwraca nowy stan,</li>
<li>akcja to zwykły obiekt, zwyczajowo z polem <code>type</code> opisującym zdarzenie (<code>'added'</code>, <code>'reset'</code>),</li>
<li>reducer łatwo przetestować bez Reacta: <code>reducer([], { type: 'added', … })</code>,</li>
<li>reducer + kontekst: <code>dispatch</code> wkładamy do kontekstu, dzięki czemu każdy komponent w drzewie może wysyłać akcje.</li></ul>`,
      `<p>When state has many fields and many ways to change (add, remove, edit, clear…), it is worth gathering the update logic in one function – a <b>reducer</b>:</p>
<pre>function reducer(state, action) {        // (old state, action) → new state
  switch (action.type) {
    case 'added':   return [...state, { id: action.id, text: action.text, done: false }];
    case 'toggled': return state.map(t => t.id === action.id ? { ...t, done: !t.done } : t);
    case 'deleted': return state.filter(t => t.id !== action.id);
    default: throw new Error('Unknown action: ' + action.type);
  }
}
const [todos, dispatch] = useReducer(reducer, []);      // initial state
dispatch({ type: 'added', id: 3, text: 'Swim' });       // “what happened”, not “how to change”</pre>
<ul><li>a reducer must be <b>pure</b>: it does not mutate state, fetch data, use randomness or timers – it only returns the new state,</li>
<li>an action is a plain object, by convention with a <code>type</code> field describing the event (<code>'added'</code>, <code>'reset'</code>),</li>
<li>a reducer is easy to test without React: <code>reducer([], { type: 'added', … })</code>,</li>
<li>reducer + context: put <code>dispatch</code> into context so that any component in the tree can send actions.</li></ul>`),
      ex: [
        RX(c`import { useReducer, useState } from 'react';

const initial = { hp: 10, gold: 0, log: [] };
function reducer(state, action) {
  switch (action.type) {
    case 'hit':   return { ...state, hp: Math.max(0, state.hp - action.dmg), log: [...state.log, \`-\${action.dmg} HP\`] };
    case 'heal':  return { ...state, hp: Math.min(10, state.hp + 3), log: [...state.log, '+3 HP'] };
    case 'loot':  return { ...state, gold: state.gold + action.gold, log: [...state.log, \`+\${action.gold} 🪙\`] };
    case 'reset': return initial;
    default: throw new Error('Nieznana akcja: ' + action.type);
  }
}

export default function App() {
  const [hero, dispatch] = useReducer(reducer, initial);
  const dead = hero.hp === 0;
  return (
    <div>
      <h3>🦫 Kapi {dead ? '💀' : '❤'.repeat(Math.ceil(hero.hp / 2))} ({hero.hp} HP, {hero.gold} 🪙)</h3>
      <button disabled={dead} onClick={() => dispatch({ type: 'hit', dmg: 4 })}>⚔ walka</button>
      <button disabled={dead} onClick={() => dispatch({ type: 'heal' })}>🧪 mikstura</button>
      <button disabled={dead} onClick={() => dispatch({ type: 'loot', gold: 5 })}>💰 skrzynia</button>
      <button onClick={() => dispatch({ type: 'reset' })}>↺</button>
      <p>{hero.log.slice(-4).join(' · ')}</p>
    </div>
  );
}`, T('Cała logika gry w jednym czystym reducerze; komponent tylko wysyła akcje.', 'All game logic in one pure reducer; the component only dispatches actions.'), { scene: { s: 'flow', steps: ['onClick', 'dispatch(action)', 'reducer(state, action)', 'nowy stan', 'render'] } }),
      ],
      tasks: [
        QZ(1, T('Co zwraca <code>useReducer(reducer, initial)</code>?', 'What does <code>useReducer(reducer, initial)</code> return?'), [T('[stan, dispatch]', '[state, dispatch]'), T('[reducer, stan]', '[reducer, state]'), T('Nowy reducer', 'A new reducer'), T('Obiekt { state, setState }', 'An object { state, setState }')], T('dispatch wysyła akcję, a React wywołuje reducer i zapisuje wynik jako nowy stan.', 'dispatch sends an action, and React calls the reducer and stores the result as the new state.')),
        UIQ(1, c`import { useReducer } from 'react';
function reducer(n, action) {
  if (action.type === 'inc') return n + action.by;
  if (action.type === 'reset') return 0;
  return n;
}
export default function App() {
  const [n, dispatch] = useReducer(reducer, 1);
  return (
    <div>
      <button onClick={() => dispatch({ type: 'inc', by: 10 })}>+10</button>
      <button onClick={() => dispatch({ type: 'reset' })}>0</button>
      <p>{n}</p>
    </div>
  );
}`, ['+10020', '+10021', '+100', '+10030'], T('1 → 11 → 0 → 10 → 20. Tekst strony to napisy przycisków i wynik.', '1 → 11 → 0 → 10 → 20. The page text is the button labels and the result.'), { q: Q_AFTER11('po kliknięciach: +10, 0, +10, +10', 'after the clicks: +10, 0, +10, +10'), act: "await ui.click('+10'); await ui.click('0'); await ui.click('+10'); await ui.click('+10');" }),
        FILL(1, T('Uzupełnij reducer i wysłanie akcji.', 'Fill in the reducer and dispatching the action.'), c`import { useReducer } from 'react';
function reducer(state, action) {
  switch (action.___) {
    case 'toggle': return { ...state, on: !state.on };
    default: return state;
  }
}
export default function App() {
  const [state, dispatch] = useReducer(reducer, { on: false });
  return <button onClick={() => ___({ type: 'toggle' })}>{state.on ? 'ON' : 'OFF'}</button>;
}`, ['type', 'dispatch'], T('Reducer rozpoznaje akcję po polu type, a akcje wysyłamy przez dispatch.', 'The reducer recognises the action by its type field, and actions are sent with dispatch.'), { kind: 'react', check: "await ui.click('button'); if (ui.text() !== 'ON') return 'nie przełącza';" }),
        BUG(1, c`import { useReducer } from 'react';
function reducer(state, action) {
  switch (action.type) {
    case 'add':
      state.items.push(action.item);
      return state;
    default:
      return state;
  }
}
export default function App() {
  const [state, dispatch] = useReducer(reducer, { items: [] });
  return <button onClick={() => dispatch({ type: 'add', item: '🍊' })}>Owoce: {state.items.length}</button>;
}`, 4, 'return { ...state, items: [...state.items, action.item] };', T('Reducer mutuje stary stan i zwraca ten sam obiekt – React nie widzi zmiany i nie odświeża ekranu. Zwróć nowy obiekt.', 'The reducer mutates the old state and returns the same object – React sees no change and does not refresh the screen. Return a new object.'), { kind: 'react', noerr: true, check: "await ui.click('button'); if (ui.text() !== 'Owoce: 1') return 'nie odświeża';" }),
        CODE(1, T('Napisz czysty reducer <code>cartReducer(state, action)</code> dla koszyka (tablica nazw): <code>add</code> dodaje <code>action.name</code> na koniec, <code>remove</code> usuwa <b>pierwsze</b> wystąpienie <code>action.name</code>, <code>clear</code> zwraca pustą tablicę, a nieznana akcja rzuca <code>Error</code> z komunikatem <code>Nieznana akcja: TYP</code>. Nie mutuj stanu.', 'Write a pure reducer <code>cartReducer(state, action)</code> for a cart (an array of names): <code>add</code> appends <code>action.name</code>, <code>remove</code> removes the <b>first</b> occurrence of <code>action.name</code>, <code>clear</code> returns an empty array, and an unknown action throws an <code>Error</code> with the message <code>Nieznana akcja: TYPE</code>. Do not mutate the state.'),
          c`function cartReducer(state, action) {
  // ...
}

module.exports = { cartReducer };
`, c`function cartReducer(state, action) {
  switch (action.type) {
    case 'add':
      return [...state, action.name];
    case 'remove': {
      const i = state.indexOf(action.name);
      return i < 0 ? state : [...state.slice(0, i), ...state.slice(i + 1)];
    }
    case 'clear':
      return [];
    default:
      throw new Error('Nieznana akcja: ' + action.type);
  }
}

module.exports = { cartReducer };
`, [{ o: "[ '🍊', '🍉', '🍊' ]\n[ '🍉', '🍊' ]\n[]\nNieznana akcja: buy\nstan nietknięty: true", append: c`
const s0 = Object.freeze(['🍊', '🍉']);
const s1 = cartReducer(s0, { type: 'add', name: '🍊' });
console.log(s1);
console.log(cartReducer(s1, { type: 'remove', name: '🍊' }));
console.log(cartReducer(s1, { type: 'clear' }));
try { cartReducer(s1, { type: 'buy' }); } catch (e) { console.log(e.message); }
console.log('stan nietknięty:', s0.length === 2);` }], T('Każda gałąź zwraca nową tablicę: spread, slice, [].', 'Every branch returns a new array: spread, slice, [].'), {}),
        UIQ(2, c`import { useReducer } from 'react';
function reducer(s, a) {
  switch (a.type) {
    case 'next': return { ...s, step: Math.min(s.step + 1, s.max) };
    case 'prev': return { ...s, step: Math.max(s.step - 1, 1) };
    default: return s;
  }
}
export default function App() {
  const [s, dispatch] = useReducer(reducer, { step: 1, max: 3 });
  return (
    <div>
      <button onClick={() => dispatch({ type: 'prev' })}>‹</button>
      <b>krok {s.step}/{s.max}</b>
      <button onClick={() => dispatch({ type: 'next' })}>›</button>
    </div>
  );
}`, ['‹krok 2/3›', '‹krok 3/3›', '‹krok 4/3›', '‹krok 1/3›'], T('next ×4 zatrzymuje się na 3 (max), potem prev → 2.', 'next ×4 stops at 3 (max), then prev → 2.'), { q: Q_AFTER11('po czterech kliknięciach › i jednym ‹', 'after four clicks of › and one of ‹'), act: "for (let i = 0; i < 4; i++) await ui.click('›'); await ui.click('‹');" }),
        RC(2, T('Lista zadań z reducerem: w <code>todosReducer</code> obsłuż akcje <code>added</code> (pole <code>text</code>, nowe <code>id</code>), <code>toggled</code> i <code>deleted</code> (pole <code>id</code>). Komponent: pole <code>nowe zadanie</code> + przycisk <code>Dodaj</code>, lista <code>&lt;li&gt;</code> z tekstem (zrobione z prefiksem <code>✔ </code>), kliknięcie w tekst (<code>&lt;span&gt;</code>) przełącza, przycisk <code>✕</code> usuwa. Używaj <code>useReducer</code>.', 'A todo list with a reducer: in <code>todosReducer</code> handle the actions <code>added</code> (a <code>text</code> field, a new <code>id</code>), <code>toggled</code> and <code>deleted</code> (an <code>id</code> field). The component: a <code>nowe zadanie</code> field + an <code>Dodaj</code> button, a list of <code>&lt;li&gt;</code> with the text (done ones prefixed with <code>✔ </code>), clicking the text (<code>&lt;span&gt;</code>) toggles, the <code>✕</code> button deletes. Use <code>useReducer</code>.'),
          c`import { useReducer, useState } from 'react';

let nextId = 1;
function todosReducer(todos, action) {
  // ...
  return todos;
}

export default function App() {
  const [text, setText] = useState('');
  return (
    <div>
      <input placeholder="nowe zadanie" value={text} onChange={e => setText(e.target.value)} />
      <button>Dodaj</button>
      <ul></ul>
    </div>
  );
}
`, c`import { useReducer, useState } from 'react';

let nextId = 1;
function todosReducer(todos, action) {
  switch (action.type) {
    case 'added': return [...todos, { id: action.id, text: action.text, done: false }];
    case 'toggled': return todos.map(t => (t.id === action.id ? { ...t, done: !t.done } : t));
    case 'deleted': return todos.filter(t => t.id !== action.id);
    default: throw new Error('Nieznana akcja: ' + action.type);
  }
}

export default function App() {
  const [text, setText] = useState('');
  const [todos, dispatch] = useReducer(todosReducer, []);
  const add = () => {
    if (!text.trim()) return;
    dispatch({ type: 'added', id: nextId++, text });
    setText('');
  };
  return (
    <div>
      <input placeholder="nowe zadanie" value={text} onChange={e => setText(e.target.value)} />
      <button onClick={add}>Dodaj</button>
      <ul>
        {todos.map(t => (
          <li key={t.id}>
            <span onClick={() => dispatch({ type: 'toggled', id: t.id })}>{t.done ? '✔ ' : ''}{t.text}</span>
            <button onClick={() => dispatch({ type: 'deleted', id: t.id })}>✕</button>
          </li>
        ))}
      </ul>
    </div>
  );
}`, "if (!/useReducer\\(/.test(src)) return '«Użyj useReducer|Use useReducer»'; for (const t of ['Zjeść', 'Pływać', 'Spać']) { await ui.type('nowe zadanie', t); await ui.click('Dodaj'); } const sp = () => ui.qa('li span').map(s => ui.norm(s.textContent)).join('|'); if (sp() !== 'Zjeść|Pływać|Spać') return '«Po dodaniu: Zjeść, Pływać, Spać|After adding: Zjeść, Pływać, Spać»'; await ui.click(ui.qa('li span')[1]); if (sp() !== 'Zjeść|✔ Pływać|Spać') return '«Kliknięcie w Pływać: ✔ Pływać|Clicking Pływać: ✔ Pływać»'; await ui.click(ui.qa('li')[0].querySelector('button')); if (sp() !== '✔ Pływać|Spać') return '«✕ przy Zjeść usuwa je|✕ next to Zjeść removes it»'; if (ui.q('input').value !== '') return '«Po dodaniu wyczyść pole|Clear the field after adding»';", T('switch (action.type) z trzema przypadkami; w komponencie const [todos, dispatch] = useReducer(todosReducer, []).', 'switch (action.type) with three cases; in the component const [todos, dispatch] = useReducer(todosReducer, []).')),
        BUG(2, c`import { useReducer } from 'react';
function reducer(state, action) {
  switch (action.type) {
    case 'roll':
      return { ...state, dice: 1 + Math.floor(Math.random() * 6) };
    default:
      return state;
  }
}
export default function App() {
  const [s, dispatch] = useReducer(reducer, { dice: 1 });
  return <button onClick={() => dispatch({ type: 'roll' })}>🎲 {s.dice}</button>;
}`, 4, 'return { ...state, dice: action.value };', T('Reducer ma być czysty – ta sama akcja i stan dają zawsze ten sam wynik. Losowanie (Math.random) zrób w obsłudze zdarzenia i przekaż wynik w akcji: dispatch({ type: "roll", value: … }).', 'A reducer must be pure – the same action and state always give the same result. Do the randomness (Math.random) in the event handler and pass the result in the action: dispatch({ type: "roll", value: … }).'), { kind: 'react', noerr: true, fixcheck: false, check: "if (/case 'roll':\\s*\\n\\s*return[^\\n]*Math\\.random/.test(src)) return 'losowanie w reducerze';" }),
        QZ(2, T('Czego <b>nie</b> wolno robić w reducerze?', 'What must you <b>not</b> do in a reducer?'), [T('Wywoływać fetch lub setTimeout', 'Call fetch or setTimeout'), T('Używać switch', 'Use switch'), T('Zwracać nowy obiekt ze spreadem', 'Return a new object with spread'), T('Rzucać błąd dla nieznanej akcji', 'Throw an error for an unknown action')], T('Reducer tylko oblicza nowy stan – efekty uboczne robimy w zdarzeniach lub useEffect.', 'A reducer only computes the new state – side effects go into events or useEffect.')),
        OUT(2, c`import { useReducer } from 'react';
function reducer(n, action) {
  console.log('reducer', n, action.type);
  return action.type === 'add' ? n + 1 : n;
}
export default function App() {
  const [n, dispatch] = useReducer(reducer, 0);
  console.log('render', n);
  return <button onClick={() => { dispatch({ type: 'add' }); dispatch({ type: 'add' }); }}>{n}</button>;
}`, ['render 0\nreducer 0 add\nreducer 1 add\nrender 2', 'render 0\nreducer 0 add\nrender 1\nreducer 1 add\nrender 2', 'render 0\nreducer 0 add\nreducer 0 add\nrender 1', 'render 0\nrender 2'], T('Obie akcje trafiają do kolejki; przy następnym renderze React przepuszcza je kolejno przez reducer (0 → 1 → 2) i renderuje raz.', 'Both actions go into a queue; on the next render React runs them through the reducer in order (0 → 1 → 2) and renders once.'), { kind: 'react', q: Q_LOG11('po jednym kliknięciu', 'after one click'), act: "await ui.click('button');" }),
        UIQ(3, c`import { createContext, useContext, useReducer } from 'react';
const Dispatch = createContext(null);
function reducer(votes, a) {
  return { ...votes, [a.option]: (votes[a.option] || 0) + 1 };
}
function VoteButton({ option }) {
  const dispatch = useContext(Dispatch);
  return <button onClick={() => dispatch({ option })}>{option}</button>;
}
export default function App() {
  const [votes, dispatch] = useReducer(reducer, {});
  return (
    <Dispatch value={dispatch}>
      <VoteButton option="🍊" /><VoteButton option="🍉" />
      <p>{Object.entries(votes).map(([k, v]) => k + v).join(' ')}</p>
    </Dispatch>
  );
}`, ['🍊🍉🍉2 🍊1', '🍊🍉🍊1 🍉2', '🍊🍉🍉1 🍊2', '🍊🍉3'], T('dispatch przekazany kontekstem; kolejność kluczy obiektu = kolejność dodania (pierwszy głos był na 🍉).', 'dispatch is passed via context; the object key order = the insertion order (the first vote was for 🍉).'), { q: Q_AFTER11('po głosach: 🍉, 🍊, 🍉', 'after the votes: 🍉, 🍊, 🍉'), act: "await ui.click('🍉'); await ui.click('🍊'); await ui.click('🍉');" }),
        RC(3, T('Reducer + kontekst: koszyk sklepu. Utwórz <code>CartContext</code> z <code>{ cart, dispatch }</code> i reducer z akcjami <code>add</code> (<code>product</code>; zwiększa ilość, jeśli już jest) i <code>remove</code> (<code>id</code>; zmniejsza ilość, przy 0 usuwa). <code>ProductButton</code> (bez propsów z koszykiem!) ma przycisk <code>+ NAZWA</code>, a <code>CartSummary</code> pokazuje <code>&lt;li&gt;NAZWA × N &lt;button&gt;−&lt;/button&gt;&lt;/li&gt;</code> i <code>&lt;p&gt;Do zapłaty: X zł&lt;/p&gt;</code>.', 'Reducer + context: a shop cart. Create <code>CartContext</code> with <code>{ cart, dispatch }</code> and a reducer with the actions <code>add</code> (<code>product</code>; increases the quantity if already present) and <code>remove</code> (<code>id</code>; decreases the quantity, removes it at 0). <code>ProductButton</code> (no cart props!) has a <code>+ NAME</code> button, and <code>CartSummary</code> shows <code>&lt;li&gt;NAME × N &lt;button&gt;−&lt;/button&gt;&lt;/li&gt;</code> and <code>&lt;p&gt;Do zapłaty: X zł&lt;/p&gt;</code>.'),
          c`import { createContext, useContext, useReducer } from 'react';

const PRODUCTS = [{ id: 1, name: 'Pomarańcza', price: 2.5 }, { id: 2, name: 'Arbuz', price: 12 }];

function ProductButton({ product }) {
  return <button>+ {product.name}</button>;
}

function CartSummary() {
  return <p>Do zapłaty: 0.00 zł</p>;
}

export default function App() {
  return (
    <div>
      {PRODUCTS.map(p => <ProductButton key={p.id} product={p} />)}
      <CartSummary />
    </div>
  );
}
`, c`import { createContext, useContext, useReducer } from 'react';

const PRODUCTS = [{ id: 1, name: 'Pomarańcza', price: 2.5 }, { id: 2, name: 'Arbuz', price: 12 }];
const CartContext = createContext(null);

function cartReducer(cart, action) {
  switch (action.type) {
    case 'add': {
      const found = cart.find(i => i.id === action.product.id);
      if (found) return cart.map(i => (i.id === action.product.id ? { ...i, qty: i.qty + 1 } : i));
      return [...cart, { ...action.product, qty: 1 }];
    }
    case 'remove':
      return cart.map(i => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i)).filter(i => i.qty > 0);
    default:
      throw new Error('Nieznana akcja: ' + action.type);
  }
}

function ProductButton({ product }) {
  const { dispatch } = useContext(CartContext);
  return <button onClick={() => dispatch({ type: 'add', product })}>+ {product.name}</button>;
}

function CartSummary() {
  const { cart, dispatch } = useContext(CartContext);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  return (
    <div>
      <ul>{cart.map(i => <li key={i.id}>{i.name} × {i.qty} <button onClick={() => dispatch({ type: 'remove', id: i.id })}>−</button></li>)}</ul>
      <p>Do zapłaty: {total.toFixed(2)} zł</p>
    </div>
  );
}

export default function App() {
  const [cart, dispatch] = useReducer(cartReducer, []);
  return (
    <CartContext value={{ cart, dispatch }}>
      <div>
        {PRODUCTS.map(p => <ProductButton key={p.id} product={p} />)}
        <CartSummary />
      </div>
    </CartContext>
  );
}`, "if (!/useReducer\\(/.test(src) || !/useContext\\(/.test(src)) return '«Użyj useReducer i useContext|Use useReducer and useContext»'; await ui.click('+ Pomarańcza'); await ui.click('+ Arbuz'); await ui.click('+ Pomarańcza'); const li = () => ui.qa('li').map(l => ui.norm(l.textContent)).join('|'); if (li() !== 'Pomarańcza × 2 −|Arbuz × 1 −') return '«Koszyk: Pomarańcza × 2, Arbuz × 1|Cart: Pomarańcza × 2, Arbuz × 1»'; if (ui.text('p') !== 'Do zapłaty: 17.00 zł') return '«Do zapłaty: 17.00 zł|Do zapłaty: 17.00 zł»'; await ui.click(ui.qa('li')[1].querySelector('button')); if (li() !== 'Pomarańcza × 2 −') return '«− przy Arbuzie (1 szt.) usuwa go|− next to Arbuz (1 pc) removes it»'; await ui.click(ui.qa('li')[0].querySelector('button')); if (li() !== 'Pomarańcza × 1 −' || ui.text('p') !== 'Do zapłaty: 2.50 zł') return '«− przy Pomarańczy zmniejsza do 1 (2.50 zł)|− next to Pomarańcza decreases to 1 (2.50 zł)»';", T('W App: const [cart, dispatch] = useReducer(cartReducer, []); <CartContext value={{ cart, dispatch }}>. Komponenty czytają kontekst.', 'In App: const [cart, dispatch] = useReducer(cartReducer, []); <CartContext value={{ cart, dispatch }}>. Components read the context.')),
        BUG(3, c`import { useReducer } from 'react';
function reducer(state, action) {
  switch (action.type) {
    case 'login':
      return { ...state, user: action.user, error: null };
    case 'fail':
      return { ...state, error: action.message };
    case 'logout':
      return { ...state, user: null };
  }
}
export default function App() {
  const [s, dispatch] = useReducer(reducer, { user: null, error: null });
  return (
    <div>
      <button onClick={() => dispatch({ type: 'login', user: 'Kapi' })}>zaloguj</button>
      <button onClick={() => dispatch({ type: 'logut' })}>wyloguj</button>
      <p>{s.user ?? 'gość'}</p>
    </div>
  );
}`, 16, "<button onClick={() => dispatch({ type: 'logout' })}>wyloguj</button>", T('Literówka w typie akcji (logut): reducer nie ma przypadku ani default, więc zwraca undefined – stan znika i s.user rzuca TypeError. Popraw typ; dobrą praktyką jest też default, który rzuca błąd „Nieznana akcja”.', 'A typo in the action type (logut): the reducer has no matching case and no default, so it returns undefined – the state vanishes and s.user throws a TypeError. Fix the type; a good practice is also a default that throws “Unknown action”.'), { kind: 'react', cause: true, act: "await ui.click('zaloguj'); await ui.click('wyloguj');", check: "await ui.click('zaloguj'); await ui.click('wyloguj'); if (ui.text('p') !== 'gość') return 'nie wylogowuje';" }),
        QZ(3, T('Kiedy <code>useReducer</code> jest lepszym wyborem niż kilka <code>useState</code>?', 'When is <code>useReducer</code> a better choice than several <code>useState</code> calls?'), [T('Gdy wiele zdarzeń zmienia ten sam złożony stan i chcemy zebrać logikę w jednym, testowalnym miejscu', 'When many events change the same complex state and we want the logic in one testable place'), T('Zawsze – useState jest przestarzały', 'Always – useState is deprecated'), T('Gdy stan to pojedyncza liczba lub flaga', 'When the state is a single number or flag'), T('Tylko w komponentach klasowych', 'Only in class components')], T('Dla prostego stanu useState jest czytelniejszy; reducer błyszczy przy złożonych przejściach stanu.', 'For simple state useState is more readable; a reducer shines with complex state transitions.')),
      ]
    },
    {
      id: 'useref', title: T('useRef i useLayoutEffect', 'useRef and useLayoutEffect'),
      theory: T(`<p><code>useRef(initial)</code> zwraca obiekt <code>{ current: initial }</code>, który <b>przetrwa</b> między renderami. W odróżnieniu od stanu jego zmiana <b>nie</b> powoduje ponownego renderowania. Dwa główne zastosowania:</p>
<ol><li><b>pamięć bez renderu</b> – identyfikator timera, poprzednia wartość, licznik kliknięć do statystyk,</li>
<li><b>dostęp do elementu DOM</b> – <code>&lt;input ref={inputRef} /&gt;</code>, a potem <code>inputRef.current.focus()</code>, <code>scrollIntoView()</code>, pomiar rozmiaru.</li></ol>
<pre>const inputRef = useRef(null);
<input ref={inputRef} />
<button onClick={() => inputRef.current.focus()}>Pisz</button></pre>
<ul><li><code>ref.current</code> odczytuj i zmieniaj w zdarzeniach i efektach, <b>nie</b> w trakcie renderowania (wynik renderu ma zależeć od propsów i stanu),</li>
<li>w React 19 <code>ref</code> można przekazać do własnego komponentu jak zwykły props: <code>function MyInput({ ref, ...p }) { return &lt;input ref={ref} {...p} /&gt;; }</code> – dawny <code>forwardRef</code> nie jest już potrzebny,</li>
<li><code>useLayoutEffect</code> działa jak <code>useEffect</code>, ale <b>przed</b> narysowaniem ekranu przez przeglądarkę – używamy go rzadko, np. gdy trzeba zmierzyć element i od razu poprawić układ (tooltip), żeby nie było „mignięcia”.</li></ul>`,
      `<p><code>useRef(initial)</code> returns an object <code>{ current: initial }</code> that <b>survives</b> between renders. Unlike state, changing it does <b>not</b> cause a re-render. Two main uses:</p>
<ol><li><b>memory without rendering</b> – a timer id, the previous value, a click counter for statistics,</li>
<li><b>access to a DOM element</b> – <code>&lt;input ref={inputRef} /&gt;</code>, and then <code>inputRef.current.focus()</code>, <code>scrollIntoView()</code>, measuring size.</li></ol>
<pre>const inputRef = useRef(null);
<input ref={inputRef} />
<button onClick={() => inputRef.current.focus()}>Type</button></pre>
<ul><li>read and change <code>ref.current</code> in events and effects, <b>not</b> while rendering (the render result should depend on props and state),</li>
<li>in React 19 you can pass <code>ref</code> to your own component like a normal prop: <code>function MyInput({ ref, ...p }) { return &lt;input ref={ref} {...p} /&gt;; }</code> – the old <code>forwardRef</code> is no longer needed,</li>
<li><code>useLayoutEffect</code> works like <code>useEffect</code> but <b>before</b> the browser paints the screen – it is rarely used, e.g. when you must measure an element and fix the layout right away (a tooltip) to avoid a “flicker”.</li></ul>`),
      ex: [
        RX(c`import { useState, useRef, useEffect } from 'react';

function SearchInput({ ref, ...props }) {        // React 19: ref jako zwykły props
  return <input ref={ref} {...props} style={{ padding: 4 }} />;
}

export default function App() {
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const renders = useRef(0);
  const [sec, setSec] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => { renders.current++; });

  function start() {
    if (timerRef.current) return;
    setRunning(true);
    timerRef.current = setInterval(() => setSec(s => s + 1), 1000);
  }
  function stop() {
    clearInterval(timerRef.current);
    timerRef.current = null;
    setRunning(false);
  }
  useEffect(() => () => clearInterval(timerRef.current), []);

  return (
    <div>
      <SearchInput ref={inputRef} placeholder="szukaj…" />
      <button onClick={() => inputRef.current.focus()}>🔍 fokus</button>
      <p>⏱ {sec} s {running ? '▶' : '⏸'}</p>
      <button onClick={start}>start</button> <button onClick={stop}>stop</button>
      <small> (renderów: liczone w ref, bez pętli)</small>
    </div>
  );
}`, T('inputRef wskazuje element DOM, timerRef przechowuje id interwału, a renders liczy rendery bez wywoływania kolejnych.', 'inputRef points to a DOM element, timerRef stores the interval id, and renders counts renders without causing more.')),
      ],
      tasks: [
        QZ(1, T('Czym różni się zmiana <code>ref.current</code> od wywołania settera stanu?', 'How does changing <code>ref.current</code> differ from calling a state setter?'), [T('Zmiana ref.current nie powoduje ponownego renderowania', 'Changing ref.current does not cause a re-render'), T('ref.current znika po każdym renderze', 'ref.current is lost after every render'), T('ref.current zawsze zapisuje się w localStorage', 'ref.current is always saved in localStorage'), T('Niczym – oba renderują komponent', 'Nothing – both re-render the component')], T('Ref to „schowek” na wartość, która przetrwa rendery, ale nie wpływa na wygląd.', 'A ref is a “pocket” for a value that survives renders but does not affect what is shown.')),
        UIQ(1, c`import { useState, useRef } from 'react';
export default function App() {
  const clicks = useRef(0);
  const [shown, setShown] = useState(0);
  return (
    <div>
      <button onClick={() => { clicks.current++; }}>klik</button>
      <button onClick={() => setShown(clicks.current)}>pokaż</button>
      <p>{shown}</p>
    </div>
  );
}`, ['klikpokaż3', 'klikpokaż0', 'klikpokaż1', 'klikpokaż4'], T('Kliknięcia „klik” zmieniają ref bez renderu; „pokaż” kopiuje wartość do stanu i dopiero wtedy ekran się odświeża.', 'Clicking “klik” changes the ref without rendering; “pokaż” copies the value into state, and only then does the screen refresh.'), { q: Q_AFTER11('po trzech kliknięciach „klik” i jednym „pokaż”', 'after three clicks of “klik” and one of “pokaż”'), act: "for (let i = 0; i < 3; i++) await ui.click('klik'); await ui.click('pokaż');" }),
        FILL(1, T('Uzupełnij, aby przycisk ustawiał kursor (fokus) w polu.', 'Fill in so that the button puts the cursor (focus) in the field.'), c`import { useRef } from 'react';
export default function App() {
  const inputRef = ___(null);
  return (
    <div>
      <input ___={inputRef} placeholder="imię" />
      <button onClick={() => inputRef.current.focus()}>Pisz</button>
    </div>
  );
}`, ['useRef', 'ref'], T('useRef(null) + atrybut ref={inputRef}; po zamontowaniu inputRef.current to element <input>.', 'useRef(null) + the ref={inputRef} attribute; after mounting inputRef.current is the <input> element.'), { kind: 'react', check: "await ui.click('Pisz'); if (ui.doc.activeElement !== ui.q('input')) return 'brak fokusu';" }),
        BUG(1, c`import { useRef } from 'react';
export default function App() {
  const boxRef = useRef(null);
  boxRef.current.style.color = 'orange';
  return <div ref={boxRef}>🍊 Pomarańczowy tekst</div>;
}`, 3, "useEffect(() => { boxRef.current.style.color = 'orange'; }, []);", T('W trakcie pierwszego renderu element jeszcze nie istnieje – boxRef.current to null i odczyt .style rzuca TypeError. Operacje na DOM rób w efekcie lub zdarzeniu (a kolor najprościej ustawić przez style={{ color: "orange" }}).', 'During the first render the element does not exist yet – boxRef.current is null and reading .style throws a TypeError. Do DOM operations in an effect or event (and the simplest way to set the colour is style={{ color: "orange" }}).'), { kind: 'react', fixcheck: false }),
        RC(1, T('Pole wyszukiwania z automatycznym fokusem: po zamontowaniu komponentu kursor ma być w polu <code>&lt;input placeholder="szukaj"&gt;</code> (użyj <code>useRef</code> i <code>useEffect</code>), a przycisk <code>wyczyść</code> czyści pole i ponownie ustawia w nim fokus.', 'A search field with automatic focus: after the component mounts the cursor must be in the <code>&lt;input placeholder="szukaj"&gt;</code> field (use <code>useRef</code> and <code>useEffect</code>), and the <code>wyczyść</code> button clears the field and focuses it again.'),
          c`import { useState, useRef, useEffect } from 'react';

export default function App() {
  const [q, setQ] = useState('');
  return (
    <div>
      <input placeholder="szukaj" value={q} onChange={e => setQ(e.target.value)} />
      <button>wyczyść</button>
    </div>
  );
}
`, c`import { useState, useRef, useEffect } from 'react';

export default function App() {
  const [q, setQ] = useState('');
  const inputRef = useRef(null);
  useEffect(() => { inputRef.current.focus(); }, []);
  return (
    <div>
      <input ref={inputRef} placeholder="szukaj" value={q} onChange={e => setQ(e.target.value)} />
      <button onClick={() => { setQ(''); inputRef.current.focus(); }}>wyczyść</button>
    </div>
  );
}`, "const inp = ui.q('input'); if (ui.doc.activeElement !== inp) return '«Po starcie fokus ma być w polu|After start the focus must be in the field»'; await ui.type(inp, 'kapi'); ui.q('button').focus(); await ui.click('wyczyść'); if (inp.value !== '') return '«wyczyść czyści pole|wyczyść clears the field»'; if (ui.doc.activeElement !== inp) return '«Po wyczyszczeniu fokus wraca do pola|After clearing the focus returns to the field»'; if (/autoFocus/.test(src)) return '«Użyj useRef i useEffect (nie autoFocus)|Use useRef and useEffect (not autoFocus)»';", T('const inputRef = useRef(null); useEffect(() => inputRef.current.focus(), []); <input ref={inputRef} …>', 'const inputRef = useRef(null); useEffect(() => inputRef.current.focus(), []); <input ref={inputRef} …>')),
        UIQ(2, c`import { useState, useRef, useEffect } from 'react';
export default function App() {
  const [n, setN] = useState(0);
  const prev = useRef(null);
  useEffect(() => { prev.current = n; });
  return <button onClick={() => setN(n + 5)}>teraz {n}, wcześniej {String(prev.current)}</button>;
}`, ['teraz 10, wcześniej 5', 'teraz 10, wcześniej 10', 'teraz 10, wcześniej null', 'teraz 10, wcześniej 0'], T('Efekt zapisuje n po renderze, więc w trakcie renderu ref pamięta wartość z poprzedniego renderu.', 'The effect saves n after rendering, so during a render the ref remembers the value from the previous render.'), { q: Q_AFTER11('po dwóch kliknięciach', 'after two clicks'), act: "await ui.click('button'); await ui.click('button');" }),
        RC(2, T('Stoper z <code>useRef</code>: <code>&lt;p&gt;N s&lt;/p&gt;</code> (od 0) i przyciski <code>start</code>, <code>stop</code>, <code>reset</code>. Identyfikator interwału trzymaj w <code>useRef</code>. Wielokrotne kliknięcie <code>start</code> nie może przyspieszać stopera. <code>reset</code> zatrzymuje i zeruje.', 'A stopwatch with <code>useRef</code>: <code>&lt;p&gt;N s&lt;/p&gt;</code> (from 0) and the buttons <code>start</code>, <code>stop</code>, <code>reset</code>. Keep the interval id in <code>useRef</code>. Clicking <code>start</code> many times must not speed up the stopwatch. <code>reset</code> stops and zeroes it.'),
          c`import { useState, useRef } from 'react';

export default function App() {
  const [sec, setSec] = useState(0);
  return (
    <div>
      <p>{sec} s</p>
      <button>start</button>
      <button>stop</button>
      <button>reset</button>
    </div>
  );
}
`, c`import { useState, useRef } from 'react';

export default function App() {
  const [sec, setSec] = useState(0);
  const timer = useRef(null);
  function start() {
    if (timer.current) return;
    timer.current = setInterval(() => setSec(s => s + 1), 1000);
  }
  function stop() {
    clearInterval(timer.current);
    timer.current = null;
  }
  function reset() {
    stop();
    setSec(0);
  }
  return (
    <div>
      <p>{sec} s</p>
      <button onClick={start}>start</button>
      <button onClick={stop}>stop</button>
      <button onClick={reset}>reset</button>
    </div>
  );
}`, "if (!/useRef\\(/.test(src)) return '«Trzymaj id interwału w useRef|Keep the interval id in useRef»'; await ui.click('start'); await ui.click('start'); await ui.click('start'); await ui.wait(3000); if (ui.text('p') !== '3 s') return '«start ×3 i 3 s czekania: 3 s (bez przyspieszania)|start ×3 and waiting 3 s: 3 s (no speeding up)»'; await ui.click('stop'); await ui.wait(2000); if (ui.text('p') !== '3 s') return '«Po stop czas stoi|After stop the time stands still»'; await ui.click('start'); await ui.wait(1000); await ui.click('reset'); await ui.wait(2000); if (ui.text('p') !== '0 s') return '«reset zatrzymuje i zeruje|reset stops and zeroes»'; if (sess.loop.pending() > 0) return '«Po reset nie może działać żaden timer|After reset no timer may be running»';", T('const timer = useRef(null); w start: if (timer.current) return; timer.current = setInterval(…); w stop: clearInterval(timer.current); timer.current = null;', 'const timer = useRef(null); in start: if (timer.current) return; timer.current = setInterval(…); in stop: clearInterval(timer.current); timer.current = null;')),
        BUG(2, c`import { useState, useRef } from 'react';
export default function App() {
  const [text, setText] = useState('');
  const count = useRef(0);
  function add() {
    count.current = count.current + 1;
  }
  return (
    <div>
      <input value={text} onChange={e => setText(e.target.value)} />
      <button onClick={add}>polub</button>
      <p>Polubienia: {count.current}</p>
    </div>
  );
}`, 3, 'const [count, setCount] = useState(0); const addLike = () => setCount(c => c + 1);', T('Liczba polubień jest WYŚWIETLANA, więc musi być stanem – zmiana ref nie odświeża ekranu (pojawia się dopiero przy innym renderze, np. po wpisaniu litery). Ref nadaje się tylko do wartości, których nie pokazujemy.', 'The like count is DISPLAYED, so it must be state – changing a ref does not refresh the screen (it shows up only on some other render, e.g. after typing a letter). A ref is only for values we do not show.'), { kind: 'react', noerr: true, fixcheck: false, check: "await ui.click('polub'); if (ui.text('p') !== 'Polubienia: 1') return 'ekran się nie odświeża';" }),
        QZ(2, T('Jak w React 19 przekazać <code>ref</code> do własnego komponentu <code>MyInput</code>, aby trafił do wewnętrznego <code>&lt;input&gt;</code>?', 'In React 19, how do you pass a <code>ref</code> to your own <code>MyInput</code> component so that it reaches the inner <code>&lt;input&gt;</code>?'), [T('Odebrać ref jak zwykły props: function MyInput({ ref }) { return <input ref={ref} />; }', 'Receive ref like a normal prop: function MyInput({ ref }) { return <input ref={ref} />; }'), T('Nie da się – ref działa tylko na elementach HTML', 'You cannot – ref only works on HTML elements'), T('Przez useContext(ref)', 'Through useContext(ref)'), T('Zapisać ref w zmiennej globalnej', 'Store the ref in a global variable')], T('W React 19 ref jest zwykłym propsem dla komponentów funkcyjnych; forwardRef jest już zbędny.', 'In React 19 ref is a normal prop for function components; forwardRef is no longer needed.')),
        OUT(2, c`import { useEffect, useLayoutEffect } from 'react';
export default function App() {
  useEffect(() => { console.log('useEffect'); });
  useLayoutEffect(() => { console.log('useLayoutEffect'); });
  console.log('render');
  return <p>Kapi</p>;
}`, ['render\nuseLayoutEffect\nuseEffect', 'render\nuseEffect\nuseLayoutEffect', 'useLayoutEffect\nrender\nuseEffect', 'useEffect\nuseLayoutEffect\nrender'], T('useLayoutEffect uruchamia się zaraz po zmianie DOM, przed narysowaniem; useEffect – po narysowaniu ekranu.', 'useLayoutEffect runs right after the DOM change, before painting; useEffect – after the screen is painted.'), { kind: 'react' }),
        RC(3, T('Czat z autoprzewijaniem i ref jako props: komponent <code>MessageInput</code> przyjmuje <code>ref</code> jako props (React 19) i przekazuje go do <code>&lt;input&gt;</code>. W <code>App</code> formularz dodaje wiadomość do listy <code>&lt;li&gt;</code>, czyści pole i <b>zawsze</b> zostawia w nim fokus (przez ref). Po dodaniu przewiń do ostatniej wiadomości: <code>lastRef.current.scrollIntoView()</code> w efekcie.', 'A chat with auto-scroll and ref as a prop: the <code>MessageInput</code> component takes <code>ref</code> as a prop (React 19) and passes it to an <code>&lt;input&gt;</code>. In <code>App</code> a form adds a message to an <code>&lt;li&gt;</code> list, clears the field and <b>always</b> keeps the focus in it (via the ref). After adding, scroll to the last message: <code>lastRef.current.scrollIntoView()</code> in an effect.'),
          c`import { useState, useRef, useEffect } from 'react';

function MessageInput(props) {
  return <input placeholder="wiadomość" {...props} />;
}

export default function App() {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  return (
    <form>
      <ul>{msgs.map((m, i) => <li key={i}>{m}</li>)}</ul>
      <MessageInput value={text} onChange={e => setText(e.target.value)} />
      <button>Wyślij</button>
    </form>
  );
}
`, c`import { useState, useRef, useEffect } from 'react';

function MessageInput({ ref, ...props }) {
  return <input ref={ref} placeholder="wiadomość" {...props} />;
}

export default function App() {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const inputRef = useRef(null);
  const lastRef = useRef(null);
  useEffect(() => {
    if (lastRef.current) lastRef.current.scrollIntoView();
  }, [msgs.length]);
  function send(e) {
    e.preventDefault();
    if (text.trim()) setMsgs([...msgs, text]);
    setText('');
    inputRef.current.focus();
  }
  return (
    <form onSubmit={send}>
      <ul>{msgs.map((m, i) => <li key={i} ref={i === msgs.length - 1 ? lastRef : null}>{m}</li>)}</ul>
      <MessageInput ref={inputRef} value={text} onChange={e => setText(e.target.value)} />
      <button>Wyślij</button>
    </form>
  );
}`, "let scrolled = null; const orig = KR.dom.Element ? null : null; const inp = ui.q('input'); await ui.type(inp, 'Cześć'); ui.q('button').focus(); await ui.click('Wyślij'); if (sess.reloads) return '«Strona się przeładowała (e.preventDefault)|The page reloaded (e.preventDefault)»'; if (ui.qa('li').map(l => ui.norm(l.textContent)).join('|') !== 'Cześć') return '«Wiadomość ma trafić na listę|The message must go to the list»'; if (inp.value !== '') return '«Wyczyść pole|Clear the field»'; if (ui.doc.activeElement !== inp) return '«Po wysłaniu fokus ma zostać w polu (przez ref)|After sending the focus must stay in the field (via the ref)»'; const li2 = []; await ui.type(inp, 'Pływamy?'); const last = () => ui.qa('li').at(-1); let hit = false; const proto = Object.getPrototypeOf(ui.q('ul')); const old = proto.scrollIntoView; proto.scrollIntoView = function () { hit = this; }; await ui.click('Wyślij'); proto.scrollIntoView = old; if (hit !== last()) return '«Po dodaniu przewiń do ostatniej wiadomości (scrollIntoView)|After adding scroll to the last message (scrollIntoView)»'; if (!/\\{\\s*ref\\s*[,}]/.test(src)) return '«MessageInput ma odebrać ref jako props: ({ ref, ...props })|MessageInput must receive ref as a prop: ({ ref, ...props })»';", T('function MessageInput({ ref, ...props }) { return <input ref={ref} … /> }; w App inputRef do pola i lastRef do ostatniego <li>.', 'function MessageInput({ ref, ...props }) { return <input ref={ref} … /> }; in App inputRef for the field and lastRef for the last <li>.')),
        UIQ(3, c`import { useState, useRef } from 'react';
export default function App() {
  const [text, setText] = useState('');
  const latest = useRef('');
  function send() {
    setTimeout(() => alertBox.push(text + '|' + latest.current), 1000);
  }
  const alertBox = useRef([]).current;
  const [, force] = useState(0);
  return (
    <div>
      <input value={text} onChange={e => { setText(e.target.value); latest.current = e.target.value; }} />
      <button onClick={send}>wyślij za 1 s</button>
      <button onClick={() => force(x => x + 1)}>odśwież</button>
      <p>{alertBox.join(',')}</p>
    </div>
  );
}`, ['wyślij za 1 sodświeżka|kapi', 'wyślij za 1 sodświeżkapi|kapi', 'wyślij za 1 sodświeżka|ka', 'wyślij za 1 sodświeżkapi|ka'], T('Funkcja timera „zamknęła” text z renderu, w którym kliknięto (ka), a ref zawsze zwraca najnowszą wartość (kapi).', 'The timer function “captured” text from the render in which the click happened (ka), while the ref always returns the latest value (kapi).'), { q: Q_AFTER11('gdy wpiszesz „ka”, klikniesz „wyślij za 1 s”, od razu dopiszesz „pi”, odczekasz 1 s i klikniesz „odśwież”', 'when you type “ka”, click “wyślij za 1 s”, immediately add “pi”, wait 1 s and click “odśwież”'), act: "await ui.type('input', 'ka'); await ui.click('wyślij za 1 s'); await ui.type('input', 'kapi'); await ui.wait(1000); await ui.click('odśwież');" }),
        QZ(3, T('Kiedy użyć <code>useLayoutEffect</code> zamiast <code>useEffect</code>?', 'When should you use <code>useLayoutEffect</code> instead of <code>useEffect</code>?'), [T('Gdy trzeba zmierzyć element i poprawić układ, zanim przeglądarka narysuje ekran (by uniknąć mignięcia)', 'When you must measure an element and fix the layout before the browser paints (to avoid a flicker)'), T('Zawsze przy pobieraniu danych z API', 'Always when fetching data from an API'), T('Gdy efekt ma działać na serwerze', 'When the effect should run on the server'), T('Gdy komponent ma dużo stanu', 'When the component has a lot of state')], T('useLayoutEffect blokuje rysowanie – używaj go tylko do pomiarów i poprawek układu.', 'useLayoutEffect blocks painting – use it only for measuring and layout fixes.')),
      ]
    },
    {
      id: 'usecallback', title: T('useCallback – stabilne funkcje', 'useCallback – stable functions'),
      theory: T(`<p>Funkcja zdefiniowana w komponencie powstaje <b>od nowa</b> przy każdym renderze. Zwykle to nie problem, ale gdy przekazujemy ją do dziecka opakowanego w <code>memo</code> albo używamy jej w zależnościach efektu, nowa funkcja = „zmiana”. <code>useCallback</code> zapamiętuje funkcję między renderami:</p>
<pre>const handleAdd = useCallback(text => {
  setTodos(todos => [...todos, text]);    // aktualizacja funkcyjna – nie potrzeba todos w zależnościach
}, []);
<AddForm onAdd={handleAdd} />             // AddForm = memo(...) – nie renderuje się bez potrzeby</pre>
<ul><li><code>useCallback(fn, deps)</code> to to samo co <code>useMemo(() =&gt; fn, deps)</code> – zapamiętuje samą funkcję, nie jej wynik,</li>
<li>w zależnościach podaj wszystko, czego funkcja używa z komponentu; inaczej funkcja widzi <b>stare</b> wartości (nieaktualne domknięcie),</li>
<li>aktualizacje funkcyjne (<code>setX(x =&gt; …)</code>) pozwalają często zostawić puste <code>[]</code>,</li>
<li>bez <code>memo</code> u dziecka lub użycia w zależnościach <code>useCallback</code> niczego nie przyspiesza – nie dodawaj go „na zapas”.</li></ul>`,
      `<p>A function defined in a component is created <b>anew</b> on every render. Usually that is no problem, but when we pass it to a child wrapped in <code>memo</code> or use it in an effect's dependencies, a new function = a “change”. <code>useCallback</code> remembers a function between renders:</p>
<pre>const handleAdd = useCallback(text => {
  setTodos(todos => [...todos, text]);    // functional update – todos not needed in dependencies
}, []);
<AddForm onAdd={handleAdd} />             // AddForm = memo(...) – does not render needlessly</pre>
<ul><li><code>useCallback(fn, deps)</code> is the same as <code>useMemo(() =&gt; fn, deps)</code> – it remembers the function itself, not its result,</li>
<li>list in the dependencies everything the function uses from the component; otherwise the function sees <b>old</b> values (a stale closure),</li>
<li>functional updates (<code>setX(x =&gt; …)</code>) often let you keep an empty <code>[]</code>,</li>
<li>without <code>memo</code> on the child or use in dependencies <code>useCallback</code> speeds nothing up – do not add it “just in case”.</li></ul>`),
      ex: [
        RX(c`import { useState, useCallback, memo } from 'react';

let renders = 0;
const AddForm = memo(function AddForm({ onAdd }) {
  renders++;
  const [text, setText] = useState('');
  return (
    <form onSubmit={e => { e.preventDefault(); if (text) { onAdd(text); setText(''); } }}>
      <input value={text} onChange={e => setText(e.target.value)} placeholder="zadanie" />
      <button>dodaj</button> <small>(AddForm renderów: {renders})</small>
    </form>
  );
});

export default function App() {
  const [todos, setTodos] = useState([]);
  const [dark, setDark] = useState(false);
  const handleAdd = useCallback(text => setTodos(t => [...t, text]), []);
  return (
    <div style={{ background: dark ? '#20232a' : '#fff', color: dark ? '#61dafb' : '#000', padding: 6 }}>
      <AddForm onAdd={handleAdd} />
      <ul>{todos.map((t, i) => <li key={i}>{t}</li>)}</ul>
      <button onClick={() => setDark(d => !d)}>motyw</button>
    </div>
  );
}`, T('Zmiana motywu renderuje App, ale handleAdd jest tą samą funkcją, więc memo pomija render AddForm.', 'Changing the theme re-renders App, but handleAdd is the same function, so memo skips rendering AddForm.')),
      ],
      tasks: [
        QZ(1, T('Co zapamiętuje <code>useCallback(fn, deps)</code>?', 'What does <code>useCallback(fn, deps)</code> remember?'), [T('Samą funkcję fn (tę samą referencję między renderami)', 'The function fn itself (the same reference between renders)'), T('Wynik wywołania fn', 'The result of calling fn'), T('Argumenty ostatniego wywołania', 'The arguments of the last call'), T('Stan komponentu', 'The component state')], T('useMemo zapamiętuje wynik, useCallback – funkcję.', 'useMemo remembers a result, useCallback – a function.')),
        OUT(1, c`import { useState, useCallback } from 'react';
const seen = new Set();
export default function App() {
  const [n, setN] = useState(0);
  const a = () => {};
  const b = useCallback(() => {}, []);
  seen.add(a); seen.add(b);
  console.log('funkcji:', seen.size);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}`, ['funkcji: 2\nfunkcji: 3\nfunkcji: 4', 'funkcji: 2\nfunkcji: 4\nfunkcji: 6', 'funkcji: 2\nfunkcji: 2\nfunkcji: 2', 'funkcji: 1\nfunkcji: 2\nfunkcji: 3'], T('Funkcja a powstaje przy każdym renderze od nowa (+1 do zbioru), b to wciąż ta sama funkcja.', 'Function a is created anew on every render (+1 to the set), b is always the same function.'), { kind: 'react', q: Q_LOG11('po dwóch kliknięciach', 'after two clicks'), act: "await ui.click('button'); await ui.click('button');" }),
        FILL(1, T('Uzupełnij, aby <code>handleClick</code> była tą samą funkcją między renderami.', 'Fill in so that <code>handleClick</code> is the same function between renders.'), c`import { useState, ___ } from 'react';
export default function App() {
  const [n, setN] = useState(0);
  const handleClick = useCallback(() => setN(x => x + 1), ___);
  return <button onClick={handleClick}>{n}</button>;
}`, ['useCallback', '[]'], T('Dzięki aktualizacji funkcyjnej funkcja nie zależy od n – wystarczy [].', 'Thanks to the functional update the function does not depend on n – [] is enough.'), { kind: 'react', check: "await ui.click('button'); await ui.click('button'); if (ui.text() !== '2') return 'licznik';" }),
        OUT(1, c`import { useState, memo } from 'react';
const Child = memo(function Child({ onPing }) {
  console.log('Child');
  return <button onClick={onPing}>ping</button>;
});
export default function App() {
  const [n, setN] = useState(0);
  return (
    <div>
      <Child onPing={() => console.log('pong')} />
      <button onClick={() => setN(n + 1)}>{n}</button>
    </div>
  );
}`, ['Child\nChild\nChild', 'Child', 'Child\npong', 'Child\nChild'], T('Strzałka w JSX to nowa funkcja przy każdym renderze App – memo widzi zmieniony props i renderuje Child za każdym razem. Pomógłby useCallback.', 'The arrow in JSX is a new function on every App render – memo sees a changed prop and renders Child every time. useCallback would help.'), { kind: 'react', q: Q_LOG11('po dwóch kliknięciach przycisku z liczbą', 'after two clicks of the number button'), act: "await ui.click('0'); await ui.click('1');" }),
        BUG(1, c`import { useState, useCallback } from 'react';
export default function App() {
  const [step, setStep] = useState(1);
  const [n, setN] = useState(0);
  const add = useCallback(() => setN(x => x + step), []);
  return (
    <div>
      <button onClick={() => setStep(10)}>krok 10</button>
      <button onClick={add}>dodaj</button>
      <p>{n}</p>
    </div>
  );
}`, 4, 'const add = useCallback(() => setN(x => x + step), [step]);', T('Funkcja używa step, ale zależności są puste – zapamiętana funkcja widzi zawsze step z pierwszego renderu (1). Dodaj [step].', 'The function uses step, but the dependencies are empty – the remembered function always sees step from the first render (1). Add [step].'), { kind: 'react', noerr: true, check: "await ui.click('krok 10'); await ui.click('dodaj'); if (ui.text('p') !== '10') return 'stary krok';" }),
        OUT(2, c`import { useState, useCallback, memo } from 'react';
const Item = memo(function Item({ name, onRemove }) {
  console.log('render', name);
  return <li>{name} <button onClick={() => onRemove(name)}>✕</button></li>;
});
export default function App() {
  const [items, setItems] = useState(['A', 'B', 'C']);
  const remove = useCallback(name => setItems(list => list.filter(x => x !== name)), []);
  return <ul>{items.map(x => <Item key={x} name={x} onRemove={remove} />)}</ul>;
}`, ['render A\nrender B\nrender C', 'render A\nrender B\nrender C\nrender A\nrender C', 'render A\nrender B\nrender C\nrender C', 'render A\nrender B\nrender C\nrender A\nrender B'], T('Po usunięciu B pozostałe Item mają te same propsy (ta sama nazwa i ta sama funkcja remove) – memo pomija ich render.', 'After removing B the remaining Items have the same props (the same name and the same remove function) – memo skips their render.'), { kind: 'react', q: Q_LOG11('po kliknięciu ✕ przy B', 'after clicking ✕ next to B'), act: "await ui.click(ui.qa('li')[1].querySelector('button'));" }),
        RC(2, T('Optymalizacja listy: komponent <code>Row</code> jest już opakowany w <code>memo</code> i liczy swoje rendery w <code>RENDERS</code>. Zmień <code>App</code> tak, aby przełączanie zaznaczenia jednego wiersza (kliknięcie) renderowało ponownie <b>tylko ten wiersz</b>: funkcja <code>onToggle</code> musi być stabilna (<code>useCallback</code> + aktualizacja funkcyjna).', 'Optimising a list: the <code>Row</code> component is already wrapped in <code>memo</code> and counts its renders in <code>RENDERS</code>. Change <code>App</code> so that toggling one row (a click) re-renders <b>only that row</b>: the <code>onToggle</code> function must be stable (<code>useCallback</code> + a functional update).'),
          c`import { useState, useCallback, memo } from 'react';

export const RENDERS = {};
const Row = memo(function Row({ id, label, checked, onToggle }) {
  RENDERS[id] = (RENDERS[id] || 0) + 1;
  return <li onClick={() => onToggle(id)}>{checked ? '☑' : '☐'} {label}</li>;
});

const ITEMS = [{ id: 1, label: 'Pomarańcza' }, { id: 2, label: 'Arbuz' }, { id: 3, label: 'Kiwi' }];

export default function App() {
  const [sel, setSel] = useState({});
  const toggle = id => setSel({ ...sel, [id]: !sel[id] });
  return <ul>{ITEMS.map(it => <Row key={it.id} {...it} checked={!!sel[it.id]} onToggle={toggle} />)}</ul>;
}
`, c`import { useState, useCallback, memo } from 'react';

export const RENDERS = {};
const Row = memo(function Row({ id, label, checked, onToggle }) {
  RENDERS[id] = (RENDERS[id] || 0) + 1;
  return <li onClick={() => onToggle(id)}>{checked ? '☑' : '☐'} {label}</li>;
});

const ITEMS = [{ id: 1, label: 'Pomarańcza' }, { id: 2, label: 'Arbuz' }, { id: 3, label: 'Kiwi' }];

export default function App() {
  const [sel, setSel] = useState({});
  const toggle = useCallback(id => setSel(s => ({ ...s, [id]: !s[id] })), []);
  return <ul>{ITEMS.map(it => <Row key={it.id} {...it} checked={!!sel[it.id]} onToggle={toggle} />)}</ul>;
}`, "const R = sess.require('./App.jsx').RENDERS; const before = { ...R }; await ui.click(ui.qa('li')[1]); if (ui.qa('li').map(l => ui.norm(l.textContent)).join('|') !== '☐ Pomarańcza|☑ Arbuz|☐ Kiwi') return '«Kliknięcie Arbuz zaznacza go|Clicking Arbuz checks it»'; if (R[1] !== before[1] || R[3] !== before[3]) return '«Pozostałe wiersze nie mogą się renderować – onToggle ma być stabilne (useCallback)|The other rows must not render – onToggle must be stable (useCallback)»'; if (R[2] !== before[2] + 1) return '«Kliknięty wiersz ma się wyrenderować raz|The clicked row must render once»'; await ui.click(ui.qa('li')[1]); if (ui.text(ui.qa('li')[1]) !== '☐ Arbuz') return '«Drugie kliknięcie odznacza|A second click unchecks»';", T('const toggle = useCallback(id => setSel(s => ({ ...s, [id]: !s[id] })), []);', 'const toggle = useCallback(id => setSel(s => ({ ...s, [id]: !s[id] })), []);')),
        UIQ(2, c`import { useState, useCallback } from 'react';
export default function App() {
  const [n, setN] = useState(0);
  const show = useCallback(() => 'n=' + n, []);
  return (
    <div>
      <button onClick={() => setN(n + 1)}>+</button>
      <p>{n} / {show()}</p>
    </div>
  );
}`, ['+3 / n=0', '+3 / n=3', '+0 / n=0', '+3 / n=2'], T('Zapamiętana funkcja „zamknęła” n z pierwszego renderu – to nieaktualne domknięcie. Brakuje n w zależnościach.', 'The remembered function “captured” n from the first render – a stale closure. n is missing from the dependencies.'), { q: Q_AFTER11('po trzech kliknięciach +', 'after three clicks of +'), act: "for (let i = 0; i < 3; i++) await ui.click('+');" }),
        BUG(2, c`import { useState, useEffect, useCallback } from 'react';
export default function App() {
  const [city, setCity] = useState('gdansk');
  const [log, setLog] = useState([]);
  const load = () => fetch('https://api.kapipasta.pl/weather/' + city).then(r => r.json()).then(w => setLog(l => [...l, w.city]));
  useEffect(() => { load(); }, [load]);
  return (
    <div>
      <button onClick={() => setCity('sopot')}>Sopot</button>
      <p>{log.length} pobrań</p>
    </div>
  );
}`, 4, "const load = useCallback(() => fetch('https://api.kapipasta.pl/weather/' + city).then(r => r.json()).then(w => setLog(l => [...l, w.city])), [city]);", T('load jest nową funkcją przy każdym renderze, a efekt od niej zależy – efekt → setLog → render → nowa funkcja → efekt… w kółko. useCallback z [city] sprawia, że funkcja zmienia się tylko razem z miastem.', 'load is a new function on every render and the effect depends on it – effect → setLog → render → new function → effect… forever. useCallback with [city] makes the function change only together with the city.'), { kind: 'react', noerr: true, check: "await ui.wait(50); if (ui.text('p') !== '1 pobrań') return 'pętla: ' + ui.text('p'); await ui.click('Sopot'); await ui.wait(50); if (ui.text('p') !== '2 pobrań') return 'zmiana miasta';" }),
        QZ(2, T('Kiedy <code>useCallback</code> <b>nic nie daje</b>?', 'When does <code>useCallback</code> give <b>no benefit</b>?'), [T('Gdy funkcja trafia tylko do zwykłego elementu (np. <button onClick>) i nie jest zależnością efektu ani propsem komponentu memo', 'When the function only goes to a plain element (e.g. <button onClick>) and is neither an effect dependency nor a prop of a memo component'), T('Gdy dziecko jest opakowane w memo', 'When the child is wrapped in memo'), T('Gdy funkcja jest w zależnościach useEffect', 'When the function is in useEffect\'s dependencies'), T('Gdy funkcja trafia do własnego hooka jako zależność', 'When the function is passed to a custom hook as a dependency')], T('Stabilna referencja ma znaczenie tylko tam, gdzie ktoś porównuje funkcje (memo, zależności).', 'A stable reference matters only where something compares functions (memo, dependencies).')),
        UIQ(3, c`import { useState, useCallback, useRef } from 'react';
export default function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);
  const versions = useRef(new Set());
  const fn = useCallback(() => a, [a]);
  versions.current.add(fn);
  return (
    <div>
      <button onClick={() => setA(a + 1)}>A</button>
      <button onClick={() => setB(b + 1)}>B</button>
      <p>wersji: {versions.current.size}</p>
    </div>
  );
}`, ['ABwersji: 3', 'ABwersji: 5', 'ABwersji: 1', 'ABwersji: 2'], T('Nowa wersja funkcji powstaje tylko przy pierwszym renderze i przy zmianie a (dwa kliknięcia A) – 3 wersje. Kliknięcia B nie zmieniają funkcji.', 'A new function version is created only on the first render and when a changes (two clicks of A) – 3 versions. Clicks of B do not change the function.'), { q: Q_AFTER11('po kliknięciach: A, B, B, A', 'after the clicks: A, B, B, A'), act: "await ui.click('A'); await ui.click('B'); await ui.click('B'); await ui.click('A');" }),
        RC(3, T('Hook <code>useInterval(callback, ms)</code>: wywołuje <b>najnowszą</b> wersję <code>callback</code> co <code>ms</code> milisekund (gdy <code>ms</code> to <code>null</code> – zatrzymany). Najnowszą funkcję trzymaj w <code>useRef</code> (aktualizowanym w efekcie), a interwał twórz tylko przy zmianie <code>ms</code>. Użyj go w <code>App</code>: licznik <code>&lt;p&gt;N&lt;/p&gt;</code> zwiększany co sekundę o wartość z pola <code>krok</code> (domyślnie 1) i przycisk <code>pauza</code>/<code>wznów</code>.', 'A <code>useInterval(callback, ms)</code> hook: calls the <b>latest</b> version of <code>callback</code> every <code>ms</code> milliseconds (when <code>ms</code> is <code>null</code> – paused). Keep the latest function in a <code>useRef</code> (updated in an effect), and create the interval only when <code>ms</code> changes. Use it in <code>App</code>: a counter <code>&lt;p&gt;N&lt;/p&gt;</code> increased every second by the value from the <code>krok</code> field (default 1) and a <code>pauza</code>/<code>wznów</code> button.'),
          c`import { useState, useEffect, useRef } from 'react';

function useInterval(callback, ms) {
  // ...
}

export default function App() {
  const [n, setN] = useState(0);
  const [step, setStep] = useState(1);
  const [running, setRunning] = useState(true);
  return (
    <div>
      <input type="number" placeholder="krok" value={step} onChange={e => setStep(Number(e.target.value))} />
      <button onClick={() => setRunning(r => !r)}>{running ? 'pauza' : 'wznów'}</button>
      <p>{n}</p>
    </div>
  );
}
`, c`import { useState, useEffect, useRef } from 'react';

function useInterval(callback, ms) {
  const saved = useRef(callback);
  useEffect(() => { saved.current = callback; });
  useEffect(() => {
    if (ms === null) return;
    const id = setInterval(() => saved.current(), ms);
    return () => clearInterval(id);
  }, [ms]);
}

export default function App() {
  const [n, setN] = useState(0);
  const [step, setStep] = useState(1);
  const [running, setRunning] = useState(true);
  useInterval(() => setN(n + step), running ? 1000 : null);
  return (
    <div>
      <input type="number" placeholder="krok" value={step} onChange={e => setStep(Number(e.target.value))} />
      <button onClick={() => setRunning(r => !r)}>{running ? 'pauza' : 'wznów'}</button>
      <p>{n}</p>
    </div>
  );
}`, "if (!/useInterval\\(/.test(src.split('export default')[1] || '')) return '«Użyj useInterval w App|Use useInterval in App»'; let created = 0; const si = sess.loop.add.bind(sess.loop); await ui.wait(2000); if (ui.text('p') !== '2') return '«Po 2 s: 2|After 2 s: 2»'; await ui.type('krok', '10'); await ui.wait(1000); if (ui.text('p') !== '12') return '«Krok 10 po kolejnej sekundzie: 12 (najnowszy callback)|Step 10 after another second: 12 (latest callback)»'; await ui.click('pauza'); await ui.wait(3000); if (ui.text('p') !== '12') return '«Pauza zatrzymuje|Pause stops it»'; await ui.click('wznów'); await ui.wait(1000); if (ui.text('p') !== '22') return '«Wznów: po 1 s 22|Resume: after 1 s 22»'; if (!/useRef\\(/.test(src)) return '«Trzymaj najnowszy callback w useRef|Keep the latest callback in useRef»';", T('const saved = useRef(callback); useEffect(() => { saved.current = callback; }); useEffect(() => { if (ms === null) return; const id = setInterval(() => saved.current(), ms); return () => clearInterval(id); }, [ms]);', 'const saved = useRef(callback); useEffect(() => { saved.current = callback; }); useEffect(() => { if (ms === null) return; const id = setInterval(() => saved.current(), ms); return () => clearInterval(id); }, [ms]);')),
        QZ(3, T('Jaki jest związek między <code>useCallback</code> a <code>useMemo</code>?', 'What is the relationship between <code>useCallback</code> and <code>useMemo</code>?'), ['useCallback(fn, deps) === useMemo(() => fn, deps)', 'useMemo(fn, deps) === useCallback(() => fn, deps)', T('To dwie nazwy tego samego hooka', 'They are two names for the same hook'), T('useCallback działa tylko z memo, a useMemo tylko z useEffect', 'useCallback works only with memo, and useMemo only with useEffect')], T('useCallback to skrót na zapamiętanie samej funkcji.', 'useCallback is a shortcut for remembering the function itself.')),
      ]
    }
  ]
});
