// Dział 15: TypeScript, Next.js, Sanity CMS, projekty (blog, sklep, serwis społecznościowy, ogłoszenia)
const POSTS_CMS = [
  { _id: 'a1', _type: 'author', name: 'Kapi', bio: 'Kapibara i bloger' },
  { _id: 'a2', _type: 'author', name: 'Ola', bio: 'Frontendowiec' },
  { _id: 'p1', _type: 'post', title: 'Pływanie z pomarańczą', slug: { current: 'plywanie' }, publishedAt: '2026-03-01', author: { _ref: 'a1' }, tags: ['kapi', 'woda'], likes: 12, body: [{ _type: 'block', children: [{ _type: 'span', text: 'Pomarańcza pływa, a ja razem z nią.' }] }] },
  { _id: 'p2', _type: 'post', title: 'React w 5 minut', slug: { current: 'react-5' }, publishedAt: '2026-05-10', author: { _ref: 'a2' }, tags: ['react'], likes: 7, body: [{ _type: 'block', children: [{ _type: 'span', text: 'Komponenty, propsy i stan.' }] }] },
  { _id: 'p3', _type: 'post', title: 'Gorące źródła', slug: { current: 'zrodla' }, publishedAt: '2026-06-20', author: { _ref: 'a1' }, tags: ['kapi'], likes: 30, body: [{ _type: 'block', children: [{ _type: 'span', text: 'Najlepsza kąpiel w roku.' }] }] },
  { _id: 'd1', _type: 'post', title: 'Szkic bez daty', slug: { current: 'szkic' }, author: { _ref: 'a2' }, tags: [], likes: 0 },
];
const LAYOUT = c`export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>
        <header>⚛ KapiBlog</header>
        {children}
      </body>
    </html>
  );
}`;
CH({
  id: 'frameworks', icon: { mage: '🌌', rogue: '🗺️', cleric: '🏛️' },
  name: { neutral: 'FrameworksAndProjects', mage: T('Księga Arcymagów', 'Tome of the Archmages'), rogue: T('Kryjówka Mistrzów Gildii', 'Hideout of the Guild Masters'), cleric: T('Katedra Wielkich Dzieł', 'Cathedral of Great Works') },
  topic: T('TypeScript (typy, interfejsy, unie, typy generyczne, typowanie komponentów i hooków), Next.js App Router (strony, układy, trasy dynamiczne, komponenty serwerowe i klienckie, Route Handlers), Sanity CMS (schematy, GROQ, Portable Text), funkcje typowych aplikacji: blog, sklep, serwis społecznościowy, ogłoszenia', 'TypeScript (types, interfaces, unions, generics, typing components and hooks), the Next.js App Router (pages, layouts, dynamic routes, server and client components, Route Handlers), Sanity CMS (schemas, GROQ, Portable Text), features of typical apps: a blog, a shop, a social network, classified ads'),
  outcomes: T('Programuje w TypeScript, tworzy aplikacje we frameworku Next.js, korzysta z systemu CMS (Sanity) i realizuje funkcje bloga, sklepu, serwisu społecznościowego i serwisu ogłoszeń (2.1, 2.2, 3.1, 3.4, 3.5).', 'Programs in TypeScript, builds apps with the Next.js framework, uses a CMS (Sanity) and implements the features of a blog, a shop, a social network and an ads service (2.1, 2.2, 3.1, 3.4, 3.5).'),
  lessons: [
    {
      id: 'typescript', title: T('TypeScript w praktyce', 'TypeScript in practice'),
      theory: T(`<p><b>TypeScript</b> to JavaScript z <b>typami</b>. Kompilator (<code>tsc</code>, w Vite/Next.js – automatycznie) sprawdza kod <b>przed</b> uruchomieniem i wyłapuje literówki, złe argumenty i brakujące pola. Do przeglądarki trafia zwykły JS – typy znikają.</p>
<pre>let count: number = 0;
type Role = 'user' | 'admin';                 // unia literałów
interface User { id: number; name: string; email?: string; role: Role }   // ? = pole opcjonalne
function greet(u: User): string { return \`Cześć, \${u.name}\`; }
const first = &lt;T,&gt;(list: T[]): T | undefined => list[0];   // typ generyczny
type Product = { name: string; price: number };
const cart: Product[] = [];</pre>
<p>W React (<code>.tsx</code>) typujemy propsy i stan:</p>
<pre>type CardProps = { title: string; price: number; onBuy?: () => void; children?: React.ReactNode };
function Card({ title, price, onBuy }: CardProps) { … }
const [user, setUser] = useState&lt;User | null&gt;(null);
const onChange = (e: React.ChangeEvent&lt;HTMLInputElement&gt;) => setText(e.target.value);</pre>
<ul><li>typy często są <b>wywnioskowane</b> (<code>const n = 5</code> → number) – nie trzeba pisać ich wszędzie,</li>
<li><code>unknown</code> zamiast <code>any</code> dla danych z zewnątrz (JSON z API) – trzeba je sprawdzić przed użyciem,</li>
<li>zawężanie typów: <code>if (typeof x === 'string')</code>, <code>if (user)</code>, <code>'role' in obj</code>,</li>
<li>typowe błędy: <code>TS2322</code> (zły typ przypisania), <code>TS2345</code> (zły argument), <code>TS2339</code> (brak właściwości), <code>TS2741</code> (brak wymaganego pola).</li></ul>`,
      `<p><b>TypeScript</b> is JavaScript with <b>types</b>. The compiler (<code>tsc</code>, automatically in Vite/Next.js) checks the code <b>before</b> it runs and catches typos, wrong arguments and missing fields. Plain JS reaches the browser – the types disappear.</p>
<pre>let count: number = 0;
type Role = 'user' | 'admin';                 // a union of literals
interface User { id: number; name: string; email?: string; role: Role }   // ? = optional field
function greet(u: User): string { return \`Hi, \${u.name}\`; }
const first = &lt;T,&gt;(list: T[]): T | undefined => list[0];   // a generic type
type Product = { name: string; price: number };
const cart: Product[] = [];</pre>
<p>In React (<code>.tsx</code>) we type props and state:</p>
<pre>type CardProps = { title: string; price: number; onBuy?: () => void; children?: React.ReactNode };
function Card({ title, price, onBuy }: CardProps) { … }
const [user, setUser] = useState&lt;User | null&gt;(null);
const onChange = (e: React.ChangeEvent&lt;HTMLInputElement&gt;) => setText(e.target.value);</pre>
<ul><li>types are often <b>inferred</b> (<code>const n = 5</code> → number) – you need not write them everywhere,</li>
<li>use <code>unknown</code> instead of <code>any</code> for outside data (JSON from an API) – it must be checked before use,</li>
<li>type narrowing: <code>if (typeof x === 'string')</code>, <code>if (user)</code>, <code>'role' in obj</code>,</li>
<li>typical errors: <code>TS2322</code> (a wrong assignment type), <code>TS2345</code> (a wrong argument), <code>TS2339</code> (a missing property), <code>TS2741</code> (a missing required field).</li></ul>`),
      ex: [
        EX(c`import { useState } from 'react';

type Role = 'user' | 'admin';
interface User { id: number; name: string; role: Role; email?: string }
type BadgeProps = { user: User; onPromote?: (id: number) => void };

function Badge({ user, onPromote }: BadgeProps) {
  return (
    <li>
      {user.role === 'admin' ? '👑' : '🦫'} {user.name} {user.email ?? '(brak e-maila)'}{' '}
      {user.role === 'user' && onPromote && <button onClick={() => onPromote(user.id)}>awansuj</button>}
    </li>
  );
}

export default function App() {
  const [users, setUsers] = useState<User[]>([
    { id: 1, name: 'Kapi', role: 'admin', email: 'kapi@kapipasta.pl' },
    { id: 2, name: 'Ola', role: 'user' },
  ]);
  const promote = (id: number) => setUsers(list => list.map(u => (u.id === id ? { ...u, role: 'admin' } : u)));
  return <ul>{users.map(u => <Badge key={u.id} user={u} onPromote={promote} />)}</ul>;
}`, T('Typy propsów, unia ról, pole opcjonalne i stan z typem generycznym. Spróbuj wpisać role: "boss" – zobaczysz błąd TS.', 'Prop types, a role union, an optional field and state with a generic type. Try typing role: "boss" – you will see a TS error.'), { kind: 'ts', file: 'App.tsx' }),
      ],
      tasks: [
        QZ(1, T('Co dzieje się z typami TypeScript po kompilacji kodu do JavaScriptu?', 'What happens to TypeScript types after the code is compiled to JavaScript?'), [T('Znikają – sprawdzanie typów odbywa się przed uruchomieniem', 'They disappear – type checking happens before running'), T('Są sprawdzane w przeglądarce podczas działania', 'They are checked in the browser at runtime'), T('Zamieniają się w komentarze JSDoc wymagane przez przeglądarkę', 'They turn into JSDoc comments required by the browser'), T('Spowalniają działanie aplikacji', 'They slow down the app')], T('TypeScript to narzędzie dla programisty; przeglądarka i Node wykonują zwykły JavaScript.', 'TypeScript is a tool for the developer; browsers and Node run plain JavaScript.')),
        BUG(1, c`interface Product { name: string; price: number }
const p: Product = { name: 'Arbuz', price: '12' };
console.log(p.name, p.price * 2);`, 1, "const p: Product = { name: 'Arbuz', price: 12 };", T('price ma typ number, a podano tekst "12" – TS2322: Type \'string\' is not assignable to type \'number\'. W zwykłym JS wynik byłby poprawny tylko przypadkiem.', 'price has the type number, but a string "12" was given – TS2322: Type \'string\' is not assignable to type \'number\'. In plain JS the result would be right only by luck.'), { kind: 'tsnode', file: 'index.ts' }),
        FILL(1, T('Uzupełnij typy: funkcja przyjmuje listę cen i zwraca ich sumę.', 'Fill in the types: the function takes a list of prices and returns their sum.'), c`function total(prices: ___[]): ___ {
  return prices.reduce((a, b) => a + b, 0);
}
console.log(total([2.5, 12, 15]));`, ['number', 'number'], T('number[] to tablica liczb; typ zwracany po dwukropku za nawiasem.', 'number[] is an array of numbers; the return type goes after a colon behind the parentheses.'), { kind: 'tsnode', file: 'index.ts', expect: '29.5' }),
        RC(1, T('Dodaj typy do komponentu <code>Card</code>: zdefiniuj <code>type CardProps</code> z polami <code>title: string</code>, <code>price: number</code> i opcjonalnym <code>sale?: boolean</code> i użyj go w parametrach. Kod ma się kompilować bez błędów TS i wyświetlać karty jak dotąd.', 'Add types to the <code>Card</code> component: define <code>type CardProps</code> with the fields <code>title: string</code>, <code>price: number</code> and an optional <code>sale?: boolean</code>, and use it in the parameters. The code must compile without TS errors and show the cards as before.'),
          c`function Card({ title, price, sale }) {
  return <div className="card">{title}: {price.toFixed(2)} zł{sale ? ' 🔥' : ''}</div>;
}

export default function App() {
  return (
    <div>
      <Card title="Pomarańcza" price={2.5} sale />
      <Card title="Arbuz" price={12} />
    </div>
  );
}
`, c`type CardProps = { title: string; price: number; sale?: boolean };

function Card({ title, price, sale }: CardProps) {
  return <div className="card">{title}: {price.toFixed(2)} zł{sale ? ' 🔥' : ''}</div>;
}

export default function App() {
  return (
    <div>
      <Card title="Pomarańcza" price={2.5} sale />
      <Card title="Arbuz" price={12} />
    </div>
  );
}`, "if (!/type\\s+CardProps|interface\\s+CardProps/.test(src) || !/\\}\\s*:\\s*CardProps/.test(src)) return '«Zdefiniuj CardProps i użyj go: function Card({ … }: CardProps)|Define CardProps and use it: function Card({ … }: CardProps)»'; if (!/sale\\?\\s*:\\s*boolean/.test(src)) return '«sale ma być opcjonalne: sale?: boolean|sale must be optional: sale?: boolean»'; if (ui.qa('.card').map(c => ui.norm(c.textContent)).join('|') !== 'Pomarańcza: 2.50 zł 🔥|Arbuz: 12.00 zł') return '«Karty: Pomarańcza: 2.50 zł 🔥, Arbuz: 12.00 zł|Cards: Pomarańcza: 2.50 zł 🔥, Arbuz: 12.00 zł»';", T('type CardProps = { title: string; price: number; sale?: boolean }; function Card({ … }: CardProps)', 'type CardProps = { title: string; price: number; sale?: boolean }; function Card({ … }: CardProps)'), { kind: 'ts', file: 'App.tsx' }),
        BUG(2, c`type Status = 'new' | 'paid' | 'sent';
interface Order { id: number; status: Status; total: number }
function label(o: Order): string {
  return o.status === 'paid' ? 'Opłacone' : o.status === 'sent' ? 'Wysłane' : 'Nowe';
}
const orders: Order[] = [{ id: 1, status: 'new', total: 30 }, { id: 2, status: 'payed', total: 12 }];
orders.forEach(o => console.log(o.id, label(o)));`, 5, "const orders: Order[] = [{ id: 1, status: 'new', total: 30 }, { id: 2, status: 'paid', total: 12 }];", T('Literówka „payed” nie należy do unii Status – TypeScript zgłasza TS2322 przed uruchomieniem. W JS taki błąd po cichu dawałby etykietę „Nowe”.', 'The typo “payed” is not part of the Status union – TypeScript reports TS2322 before running. In JS such a bug would silently give the label “Nowe”.'), { kind: 'tsnode', file: 'index.ts' }),
        OUT(2, c`function format(value: string | number | null): string {
  if (value === null) return '—';
  if (typeof value === 'number') return value.toFixed(2) + ' zł';
  return value.toUpperCase();
}
function first<T>(list: T[]): T | undefined { return list[0]; }
console.log(format(2.5), format('kapi'), format(null));
console.log(first(['🍊', '🍉']), first<number>([]));`, ['2.50 zł KAPI —\n🍊 undefined', '2.5 kapi null\n🍊 undefined', '2.50 zł KAPI —\n🍊 null', '2.50 zł kapi —\n🍊 undefined'], T('Zawężanie typów przez if/typeof; generyczna first zwraca pierwszy element albo undefined dla pustej tablicy.', 'Type narrowing with if/typeof; the generic first returns the first item or undefined for an empty array.'), { kind: 'tsnode', file: 'index.ts' }),
        RC(2, T('Typowany formularz: stan <code>todos</code> typu <code>Todo[]</code> (<code>interface Todo { id: number; text: string; done: boolean }</code>) i <code>text</code> typu string. Funkcja <code>onChange</code> ma typ parametru <code>React.ChangeEvent&lt;HTMLInputElement&gt;</code>. Formularz (przycisk <code>Dodaj</code>) dodaje zadanie do listy <code>&lt;li&gt;</code>, kliknięcie <code>&lt;li&gt;</code> przełącza <code>done</code> (prefiks <code>✔ </code>).', 'A typed form: a <code>todos</code> state of type <code>Todo[]</code> (<code>interface Todo { id: number; text: string; done: boolean }</code>) and <code>text</code> of type string. The <code>onChange</code> function has the parameter type <code>React.ChangeEvent&lt;HTMLInputElement&gt;</code>. The form (an <code>Dodaj</code> button) adds a todo to the <code>&lt;li&gt;</code> list, clicking an <code>&lt;li&gt;</code> toggles <code>done</code> (prefix <code>✔ </code>).'),
          c`import { useState } from 'react';

export default function App() {
  return (
    <form>
      <input placeholder="zadanie" />
      <button>Dodaj</button>
      <ul></ul>
    </form>
  );
}
`, c`import { useState } from 'react';

interface Todo { id: number; text: string; done: boolean }

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [text, setText] = useState<string>('');
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => setText(e.target.value);
  function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos([...todos, { id: Date.now() + todos.length, text, done: false }]);
    setText('');
  }
  const toggle = (id: number) => setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  return (
    <form onSubmit={add}>
      <input placeholder="zadanie" value={text} onChange={onChange} />
      <button>Dodaj</button>
      <ul>{todos.map(t => <li key={t.id} onClick={() => toggle(t.id)}>{t.done ? '✔ ' : ''}{t.text}</li>)}</ul>
    </form>
  );
}`, "if (!/interface\\s+Todo|type\\s+Todo/.test(src) || !/useState<Todo\\[\\]>/.test(src)) return '«Zdefiniuj Todo i useState<Todo[]>|Define Todo and useState<Todo[]>»'; if (!/ChangeEvent<HTMLInputElement>/.test(src)) return '«Otypuj onChange: React.ChangeEvent<HTMLInputElement>|Type onChange: React.ChangeEvent<HTMLInputElement>»'; await ui.type('zadanie', 'Nauczyć się TS'); await ui.click('Dodaj'); await ui.type('zadanie', 'Next.js'); await ui.click('Dodaj'); if (sess.reloads) return '«e.preventDefault()|e.preventDefault()»'; await ui.click(ui.qa('li')[0]); if (ui.qa('li').map(l => ui.norm(l.textContent)).join('|') !== '✔ Nauczyć się TS|Next.js') return '«Lista: ✔ Nauczyć się TS, Next.js|The list: ✔ Nauczyć się TS, Next.js»';", T('useState<Todo[]>([]); (e: React.ChangeEvent<HTMLInputElement>) => setText(e.target.value)', 'useState<Todo[]>([]); (e: React.ChangeEvent<HTMLInputElement>) => setText(e.target.value)'), { kind: 'ts', file: 'App.tsx' }),
        QZ(2, T('Dane z API (<code>await res.json()</code>) mają nieznany kształt. Który typ jest najbezpieczniejszy na start?', 'Data from an API (<code>await res.json()</code>) has an unknown shape. Which type is the safest to start with?'), ['unknown', 'any', 'never', 'object'], T('unknown wymusza sprawdzenie (zawężenie) przed użyciem; any wyłącza sprawdzanie typów całkowicie.', 'unknown forces a check (narrowing) before use; any switches type checking off entirely.')),
        BUG(3, c`import { useState } from 'react';
interface User { name: string; city: string }
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  return (
    <div>
      <button onClick={() => setUser({ name: 'Kapi', city: 'Gdańsk' })}>wczytaj</button>
      <p>{user.name} z {user.city}</p>
    </div>
  );
}`, 7, "<p>{user ? \`\${user.name} z \${user.city}\` : 'Brak danych'}</p>", T('user może być null (tak mówi typ User | null) – TypeScript zgłasza błąd „user is possibly null” jeszcze przed uruchomieniem. Zawęź typ warunkiem albo użyj user?.name.', 'user can be null (the type User | null says so) – TypeScript reports “user is possibly null” before running. Narrow the type with a condition or use user?.name.'), { kind: 'ts', file: 'App.tsx', cause: true }),
        CODE(3, T('Napisz generyczną funkcję <code>groupBy&lt;T&gt;(list: T[], key: (item: T) =&gt; string): Record&lt;string, T[]&gt;</code> i użyj jej do pogrupowania produktów po kategorii. Wypisz <code>KATEGORIA: nazwa, nazwa</code> dla każdej grupy (kolejność pierwszego wystąpienia).', 'Write a generic function <code>groupBy&lt;T&gt;(list: T[], key: (item: T) =&gt; string): Record&lt;string, T[]&gt;</code> and use it to group products by category. Print <code>CATEGORY: name, name</code> for every group (in order of first appearance).'),
          c`interface Product { name: string; category: string; price: number }
const products: Product[] = [
  { name: 'Pomarańcza', category: 'owoce', price: 2.5 },
  { name: 'Kapelusz', category: 'stroje', price: 49.99 },
  { name: 'Arbuz', category: 'owoce', price: 12 },
  { name: 'Ręcznik', category: 'akcesoria', price: 29 },
];

// function groupBy...
`, c`interface Product { name: string; category: string; price: number }
const products: Product[] = [
  { name: 'Pomarańcza', category: 'owoce', price: 2.5 },
  { name: 'Kapelusz', category: 'stroje', price: 49.99 },
  { name: 'Arbuz', category: 'owoce', price: 12 },
  { name: 'Ręcznik', category: 'akcesoria', price: 29 },
];

function groupBy<T>(list: T[], key: (item: T) => string): Record<string, T[]> {
  const out: Record<string, T[]> = {};
  for (const item of list) {
    const k = key(item);
    (out[k] ??= []).push(item);
  }
  return out;
}

const groups = groupBy(products, p => p.category);
for (const [cat, items] of Object.entries(groups)) console.log(\`\${cat}: \${items.map(p => p.name).join(', ')}\`);`, [{ o: 'owoce: Pomarańcza, Arbuz\nstroje: Kapelusz\nakcesoria: Ręcznik' }], T('function groupBy<T>(list: T[], key: (item: T) => string): Record<string, T[]> { … }', 'function groupBy<T>(list: T[], key: (item: T) => string): Record<string, T[]> { … }'), { kind: 'tsnode', file: 'index.ts', check: "if (!/function\\s+groupBy\\s*<\\s*T\\s*>|groupBy\\s*=\\s*<\\s*T/.test(src)) return '«groupBy ma być generyczna: groupBy<T>(…)|groupBy must be generic: groupBy<T>(…)»';" }),
      ]
    },
    {
      id: 'nextjs', title: T('Next.js – framework Reacta', 'Next.js – a React framework'),
      theory: T(`<p><b>Next.js</b> to framework na bazie Reacta polecany przez dokumentację React do pełnych aplikacji. Daje routing oparty na plikach, renderowanie na serwerze (lepsze SEO i szybszy start), API w tym samym projekcie i optymalizacje (obrazki, czcionki). Projekt: <code>npx create-next-app@latest</code>, uruchomienie <code>npm run dev</code> (port 3000).</p>
<table><tr><th>plik (App Router)</th><th>adres / rola</th></tr>
<tr><td><code>app/layout.jsx</code></td><td>wspólny układ (html, body, menu) dla wszystkich stron</td></tr>
<tr><td><code>app/page.jsx</code></td><td><code>/</code></td></tr>
<tr><td><code>app/blog/page.jsx</code></td><td><code>/blog</code></td></tr>
<tr><td><code>app/blog/[slug]/page.jsx</code></td><td><code>/blog/dowolny-tekst</code> – <code>params.slug</code></td></tr>
<tr><td><code>app/api/posts/route.js</code></td><td>API: <code>export async function GET(request) { return Response.json(…) }</code></td></tr>
<tr><td><code>app/not-found.jsx</code>, <code>loading.jsx</code>, <code>error.jsx</code></td><td>strona 404, stan ładowania, obsługa błędu</td></tr></table>
<ul><li>komponenty są domyślnie <b>serwerowe</b>: mogą być <code>async</code> i pobierać dane bezpośrednio (<code>await fetch</code>, baza, CMS), nie mają stanu ani zdarzeń,</li>
<li>interaktywne części oznaczamy na początku pliku <code>\'use client\'</code> – tam działają <code>useState</code>, <code>onClick</code>, efekty,</li>
<li>w Next.js 15+ <code>params</code> i <code>searchParams</code> są obietnicami: <code>const { slug } = await params;</code>,</li>
<li>nawigacja: <code>&lt;Link href="/blog"&gt;</code> z <code>next/link</code>; w komponentach klienckich <code>useRouter()</code>, <code>usePathname()</code> z <code>next/navigation</code>; <code>notFound()</code> i <code>redirect()</code>.</li></ul>`,
      `<p><b>Next.js</b> is a React-based framework recommended by the React docs for full apps. It gives file-based routing, server rendering (better SEO and a faster start), an API in the same project and optimisations (images, fonts). A project: <code>npx create-next-app@latest</code>, running it: <code>npm run dev</code> (port 3000).</p>
<table><tr><th>file (App Router)</th><th>address / role</th></tr>
<tr><td><code>app/layout.jsx</code></td><td>a shared layout (html, body, menu) for all pages</td></tr>
<tr><td><code>app/page.jsx</code></td><td><code>/</code></td></tr>
<tr><td><code>app/blog/page.jsx</code></td><td><code>/blog</code></td></tr>
<tr><td><code>app/blog/[slug]/page.jsx</code></td><td><code>/blog/any-text</code> – <code>params.slug</code></td></tr>
<tr><td><code>app/api/posts/route.js</code></td><td>an API: <code>export async function GET(request) { return Response.json(…) }</code></td></tr>
<tr><td><code>app/not-found.jsx</code>, <code>loading.jsx</code>, <code>error.jsx</code></td><td>the 404 page, a loading state, error handling</td></tr></table>
<ul><li>components are <b>server components</b> by default: they can be <code>async</code> and fetch data directly (<code>await fetch</code>, a database, a CMS), but have no state or events,</li>
<li>interactive parts are marked with <code>\'use client\'</code> at the top of the file – there <code>useState</code>, <code>onClick</code> and effects work,</li>
<li>in Next.js 15+ <code>params</code> and <code>searchParams</code> are promises: <code>const { slug } = await params;</code>,</li>
<li>navigation: <code>&lt;Link href="/blog"&gt;</code> from <code>next/link</code>; in client components <code>useRouter()</code>, <code>usePathname()</code> from <code>next/navigation</code>; <code>notFound()</code> and <code>redirect()</code>.</li></ul>`),
      ex: [
        EX({ 'app/layout.jsx': c`import Link from 'next/link';
export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>
        <nav><Link href="/">Start</Link> · <Link href="/posts">Posty</Link></nav>
        <main>{children}</main>
      </body>
    </html>
  );
}`, 'app/page.jsx': c`export default function Home() {
  return <h1>KapiBlog na Next.js ⚛</h1>;
}`, 'app/posts/page.jsx': c`import Link from 'next/link';
export default async function Posts() {
  const posts = await fetch('https://api.kapipasta.pl/posts').then(r => r.json());   // na serwerze!
  return (
    <ul>
      {posts.map(p => <li key={p.id}><Link href={\`/posts/\${p.id}\`}>{p.title}</Link></li>)}
    </ul>
  );
}`, 'app/posts/[id]/page.jsx': c`import { notFound } from 'next/navigation';
import LikeButton from './LikeButton';
export default async function Post({ params }) {
  const { id } = await params;
  const res = await fetch(\`https://api.kapipasta.pl/posts/\${id}\`);
  if (!res.ok) notFound();
  const post = await res.json();
  return <article><h1>{post.title}</h1><LikeButton start={post.likes} /></article>;
}`, 'app/posts/[id]/LikeButton.jsx': c`'use client';
import { useState } from 'react';
export default function LikeButton({ start }) {
  const [likes, setLikes] = useState(start);
  return <button onClick={() => setLikes(l => l + 1)}>❤ {likes}</button>;
}`, 'app/api/stats/route.js': c`export async function GET() {
  const posts = await fetch('https://api.kapipasta.pl/posts').then(r => r.json());
  return Response.json({ posts: posts.length, likes: posts.reduce((s, p) => s + p.likes, 0) });
}` }, T('Układ z menu, strona serwerowa z danymi, trasa dynamiczna, komponent kliencki i Route Handler (/api/stats).', 'A layout with a menu, a server page with data, a dynamic route, a client component and a Route Handler (/api/stats).'), { kind: 'next' }),
      ],
      tasks: [
        QZ(1, T('Który plik w Next.js (App Router) obsłuży adres <code>/kontakt</code>?', 'Which file in Next.js (App Router) handles the address <code>/kontakt</code>?'), ['app/kontakt/page.jsx', 'pages/kontakt.html', 'app/page.jsx?kontakt', 'src/Kontakt.jsx'], T('Folder w app/ to segment adresu, a plik page.jsx – strona pod tym adresem.', 'A folder in app/ is a URL segment, and page.jsx is the page at that address.')),
        QZ(1, T('Komponent używa <code>useState</code> i <code>onClick</code>. Co trzeba dodać na początku jego pliku w Next.js?', 'A component uses <code>useState</code> and <code>onClick</code>. What must be added at the top of its file in Next.js?'), ["'use client'", "'use server'", "import 'next/client'", "export const dynamic = 'force-static'"], T('Bez \'use client\' komponent jest serwerowy – nie może mieć stanu ani obsługi zdarzeń.', 'Without \'use client\' the component is a server component – it cannot have state or event handlers.')),
        NX(1, T('Utwórz stronę <code>/o-nas</code> z nagłówkiem <code>&lt;h1&gt;O nas&lt;/h1&gt;</code> i akapitem <code>Kapibary programują w Next.js.</code>, a na stronie głównej dodaj link <code>&lt;Link href="/o-nas"&gt;O nas&lt;/Link&gt;</code>.', 'Create a page <code>/o-nas</code> with the heading <code>&lt;h1&gt;O nas&lt;/h1&gt;</code> and the paragraph <code>Kapibary programują w Next.js.</code>, and add the link <code>&lt;Link href="/o-nas"&gt;O nas&lt;/Link&gt;</code> on the home page.'),
          { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`import Link from 'next/link';

export default function Home() {
  return <h1>Start</h1>;
}
` }, { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`import Link from 'next/link';

export default function Home() {
  return (
    <div>
      <h1>Start</h1>
      <Link href="/o-nas">O nas</Link>
    </div>
  );
}`, 'app/o-nas/page.jsx': c`export default function About() {
  return (
    <div>
      <h1>O nas</h1>
      <p>Kapibary programują w Next.js.</p>
    </div>
  );
}` }, "if (!('app/o-nas/page.jsx' in files) && !('app/o-nas/page.tsx' in files)) return '«Utwórz plik app/o-nas/page.jsx|Create the file app/o-nas/page.jsx»'; const a = ui.qa('a').find(x => ui.norm(x.textContent) === 'O nas'); if (!a || a.getAttribute('href') !== '/o-nas') return '«Na stronie głównej: link O nas do /o-nas|On the home page: an O nas link to /o-nas»'; await ui.click(a); if (ui.url !== '/o-nas') return '«Kliknięcie prowadzi do /o-nas|Clicking leads to /o-nas»'; if (ui.text('h1') !== 'O nas' || ui.text('p') !== 'Kapibary programują w Next.js.') return '«Strona /o-nas: h1 O nas i akapit|The /o-nas page: h1 O nas and the paragraph»'; if (ui.text('header') !== '⚛ KapiBlog') return '«Układ (layout) ma zostać|The layout must stay»';", T('Nowy plik app/o-nas/page.jsx z export default function; na stronie głównej import Link from "next/link".', 'A new file app/o-nas/page.jsx with export default function; on the home page import Link from "next/link".')),
        BUG(1, { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`import { useState } from 'react';
export default function Home() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>Polubień: {n}</button>;
}` }, 0, "'use client'; import { useState } from 'react';", T('Komponent ze stanem i zdarzeniem jest domyślnie serwerowy – Next.js zgłasza błąd, że useState działa tylko w komponencie klienckim. Dodaj \'use client\' na początku pliku.', 'A component with state and an event is a server component by default – Next.js reports that useState works only in a client component. Add \'use client\' at the top of the file.'), { kind: 'next', bugfile: 'app/page.jsx', cause: true, check: "await ui.click('button'); if (ui.text('button') !== 'Polubień: 1') return 'nie działa';" }),
        NX(2, T('Trasa dynamiczna: strona <code>/produkty/[id]</code> pobiera na serwerze <code>https://api.kapipasta.pl/products/ID</code> i wyświetla <code>&lt;h1&gt;NAZWA&lt;/h1&gt;</code> oraz <code>&lt;p&gt;Cena: CENA zł&lt;/p&gt;</code>. Dla nieistniejącego produktu wywołaj <code>notFound()</code>. Pamiętaj: <code>const { id } = await params</code>.', 'A dynamic route: the page <code>/produkty/[id]</code> fetches <code>https://api.kapipasta.pl/products/ID</code> on the server and shows <code>&lt;h1&gt;NAME&lt;/h1&gt;</code> and <code>&lt;p&gt;Cena: PRICE zł&lt;/p&gt;</code>. For a missing product call <code>notFound()</code>. Remember: <code>const { id } = await params</code>.'),
          { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`import Link from 'next/link';
export default function Home() {
  return <Link href="/produkty/2">Arbuz</Link>;
}`, 'app/not-found.jsx': c`export default function NotFound() {
  return <h1>404 – nie ma takiej strony</h1>;
}` }, { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`import Link from 'next/link';
export default function Home() {
  return <Link href="/produkty/2">Arbuz</Link>;
}`, 'app/not-found.jsx': c`export default function NotFound() {
  return <h1>404 – nie ma takiej strony</h1>;
}`, 'app/produkty/[id]/page.jsx': c`import { notFound } from 'next/navigation';

export default async function Product({ params }) {
  const { id } = await params;
  const res = await fetch(\`https://api.kapipasta.pl/products/\${id}\`);
  if (!res.ok) notFound();
  const p = await res.json();
  return (
    <div>
      <h1>{p.name}</h1>
      <p>Cena: {p.price} zł</p>
    </div>
  );
}` }, "if (!Object.keys(files).some(f => /^app\\/produkty\\/\\[id\\]\\/page\\.(jsx|tsx)$/.test(f))) return '«Utwórz app/produkty/[id]/page.jsx|Create app/produkty/[id]/page.jsx»'; await ui.click('Arbuz'); await ui.wait(10); if (ui.text('h1') !== 'Arbuz' || ui.text('p') !== 'Cena: 12 zł') return '«/produkty/2: h1 Arbuz i Cena: 12 zł|/produkty/2: h1 Arbuz and Cena: 12 zł»'; await ui.go('/produkty/3'); await ui.wait(10); if (ui.text('h1') !== 'Kapelusz maga') return '«/produkty/3: Kapelusz maga|/produkty/3: Kapelusz maga»'; await ui.go('/produkty/99'); await ui.wait(10); if (ui.text('h1') !== '404 – nie ma takiej strony') return '«/produkty/99: strona not-found (notFound())|/produkty/99: the not-found page (notFound())»';", T('Plik app/produkty/[id]/page.jsx: export default async function Product({ params }) { const { id } = await params; … if (!res.ok) notFound(); … }', 'The file app/produkty/[id]/page.jsx: export default async function Product({ params }) { const { id } = await params; … if (!res.ok) notFound(); … }')),
        RQ(2, { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`export default function Home() { return <h1>API</h1>; }`, 'app/api/hello/route.js': c`export async function GET(request) {
  const name = request.nextUrl.searchParams.get('name') ?? 'gościu';
  return Response.json({ msg: \`Cześć, \${name}!\` });
}
export async function POST(request) {
  const body = await request.json();
  return Response.json({ got: body }, { status: 201 });
}` }, ['201 {"got":{"fruit":"🍊"}}', '200 {"msg":"Cześć, gościu!"}', '405 Method Not Allowed', '201 {"msg":"Cześć, 🍊!"}'], T('Route Handler eksportuje funkcje nazwane jak metody HTTP. POST odczytuje JSON przez await request.json().', 'A Route Handler exports functions named after HTTP methods. POST reads JSON with await request.json().'), "const r = await api.post('/api/hello', { fruit: '🍊' }); return r.status + ' ' + r.text;", { kind: 'next', q: T('Co odpowie aplikacja Next.js na <code>POST /api/hello</code> z JSON <code>{"fruit":"🍊"}</code>?', 'What will the Next.js app respond to <code>POST /api/hello</code> with the JSON <code>{"fruit":"🍊"}</code>?') }),
        NX(2, T('Połącz serwer i klienta: strona <code>/</code> (komponent <b>serwerowy</b>) pobiera z <code>https://api.kapipasta.pl/quotes</code> listę cytatów i przekazuje ją do komponentu <b>klienckiego</b> <code>QuoteSlider</code> (plik <code>app/QuoteSlider.jsx</code>, <code>\'use client\'</code>), który pokazuje jeden cytat <code>&lt;blockquote&gt;TEKST – AUTOR&lt;/blockquote&gt;</code> i przycisk <code>następny</code> (po ostatnim wraca do pierwszego).', 'Connect server and client: the <code>/</code> page (a <b>server</b> component) fetches the list of quotes from <code>https://api.kapipasta.pl/quotes</code> and passes it to the <b>client</b> component <code>QuoteSlider</code> (the file <code>app/QuoteSlider.jsx</code>, <code>\'use client\'</code>), which shows one quote <code>&lt;blockquote&gt;TEXT – AUTHOR&lt;/blockquote&gt;</code> and a <code>następny</code> button (after the last one it returns to the first).'),
          { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`export default async function Home() {
  return <h1>Cytaty</h1>;
}
` }, { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`import QuoteSlider from './QuoteSlider';

export default async function Home() {
  const quotes = await fetch('https://api.kapipasta.pl/quotes').then(r => r.json());
  return (
    <div>
      <h1>Cytaty</h1>
      <QuoteSlider quotes={quotes} />
    </div>
  );
}`, 'app/QuoteSlider.jsx': c`'use client';
import { useState } from 'react';

export default function QuoteSlider({ quotes }) {
  const [i, setI] = useState(0);
  const q = quotes[i];
  return (
    <div>
      <blockquote>{q.text} – {q.author}</blockquote>
      <button onClick={() => setI((i + 1) % quotes.length)}>następny</button>
    </div>
  );
}` }, "const f = files['app/QuoteSlider.jsx'] || files['app/QuoteSlider.tsx'] || ''; if (!/^\\s*['\"]use client['\"]/.test(f)) return '«app/QuoteSlider.jsx ma zaczynać się od \\'use client\\'|app/QuoteSlider.jsx must start with \\'use client\\'»'; if (/use client/.test(files['app/page.jsx'] || '')) return '«Strona główna ma zostać komponentem serwerowym|The home page must stay a server component»'; await ui.wait(10); const b = () => ui.text('blockquote'); if (b() !== 'Kto pływa, ten nie tonie. – Kapi') return '«Najpierw pierwszy cytat|First the first quote»'; await ui.click('następny'); await ui.click('następny'); if (b() !== 'Każdy błąd to wskazówka. – Kapi') return '«Po dwóch kliknięciach – trzeci cytat|After two clicks – the third quote»'; await ui.click('następny'); if (b() !== 'Kto pływa, ten nie tonie. – Kapi') return '«Po ostatnim wraca do pierwszego|After the last one it returns to the first»';", T('Strona: const quotes = await fetch(…).then(r => r.json()); <QuoteSlider quotes={quotes} />. Slider: \'use client\', useState(0), (i + 1) % quotes.length.', 'The page: const quotes = await fetch(…).then(r => r.json()); <QuoteSlider quotes={quotes} />. The slider: \'use client\', useState(0), (i + 1) % quotes.length.')),
        QZ(2, T('Dlaczego pobieranie danych w komponencie serwerowym Next.js jest korzystne dla SEO?', 'Why is fetching data in a Next.js server component good for SEO?'), [T('Przeglądarka i robot wyszukiwarki dostają od razu gotowy HTML z treścią', 'The browser and the search robot get ready HTML with the content right away'), T('Bo serwer usuwa wszystkie skrypty ze strony', 'Because the server removes all scripts from the page'), T('Bo dane są szyfrowane', 'Because the data is encrypted'), T('Bo React nie działa wtedy w przeglądarce w ogóle', 'Because React does not run in the browser at all then')], T('W czystym SPA robot najpierw widzi pusty <div id="root"> i musi wykonać JS, by zobaczyć treść.', 'In a pure SPA the robot first sees an empty <div id="root"> and must run JS to see the content.')),
        NX(3, T('Wyszukiwarka postów z parametrem w adresie: strona <code>/szukaj</code> czyta <code>searchParams.q</code> (<code>await searchParams</code>), pobiera <code>https://api.kapipasta.pl/posts?q=Q</code> i wyświetla tytuły w <code>&lt;li&gt;</code> albo <code>&lt;p&gt;Brak wyników&lt;/p&gt;</code>. Formularz kliencki <code>SearchBox</code> (<code>\'use client\'</code>) z polem i przyciskiem <code>Szukaj</code> przechodzi przez <code>useRouter().push(\'/szukaj?q=…\')</code>.', 'A post search with a URL parameter: the <code>/szukaj</code> page reads <code>searchParams.q</code> (<code>await searchParams</code>), fetches <code>https://api.kapipasta.pl/posts?q=Q</code> and shows the titles in <code>&lt;li&gt;</code> or <code>&lt;p&gt;Brak wyników&lt;/p&gt;</code>. A client form <code>SearchBox</code> (<code>\'use client\'</code>) with a field and a <code>Szukaj</code> button navigates with <code>useRouter().push(\'/szukaj?q=…\')</code>.'),
          { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`import Link from 'next/link';
export default function Home() {
  return <Link href="/szukaj">Szukaj</Link>;
}` }, { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`import Link from 'next/link';
export default function Home() {
  return <Link href="/szukaj">Szukaj</Link>;
}`, 'app/szukaj/page.jsx': c`import SearchBox from './SearchBox';

export default async function Search({ searchParams }) {
  const { q = '' } = await searchParams;
  const posts = q ? await fetch('https://api.kapipasta.pl/posts?q=' + encodeURIComponent(q)).then(r => r.json()) : [];
  return (
    <div>
      <SearchBox initial={q} />
      {q && (posts.length ? <ul>{posts.map(p => <li key={p.id}>{p.title}</li>)}</ul> : <p>Brak wyników</p>)}
    </div>
  );
}`, 'app/szukaj/SearchBox.jsx': c`'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SearchBox({ initial }) {
  const [q, setQ] = useState(initial);
  const router = useRouter();
  return (
    <form onSubmit={e => { e.preventDefault(); router.push('/szukaj?q=' + encodeURIComponent(q)); }}>
      <input value={q} onChange={e => setQ(e.target.value)} />
      <button>Szukaj</button>
    </form>
  );
}` }, "await ui.go('/szukaj'); await ui.wait(10); if (!ui.has('input')) return '«Na /szukaj pokaż formularz SearchBox|Show the SearchBox form on /szukaj»'; await ui.type('input', 'kąpiel'); await ui.click('Szukaj'); await ui.wait(10); if (sess.reloads) return '«e.preventDefault() w formularzu|e.preventDefault() in the form»'; if (!/q=k/.test(ui.url)) return '«Adres ma zawierać ?q=… (router.push)|The address must contain ?q=… (router.push)»'; if (ui.qa('li').map(l => ui.norm(l.textContent)).join('|') !== 'Moja kąpiel w gorących źródłach') return '«Wynik dla „kąpiel”: Moja kąpiel w gorących źródłach|The result for “kąpiel”: Moja kąpiel w gorących źródłach»'; await ui.go('/szukaj?q=xyz'); await ui.wait(10); if (ui.text('p') !== 'Brak wyników') return '«Dla q=xyz: Brak wyników|For q=xyz: Brak wyników»'; const sb = Object.keys(files).find(f => /SearchBox\\.(jsx|tsx)$/.test(f)); if (!sb || !/^\\s*['\"]use client/.test(files[sb]) || !/useRouter/.test(files[sb])) return '«SearchBox: \\'use client\\' i useRouter|SearchBox: \\'use client\\' and useRouter»';", T('Strona serwerowa: const { q = "" } = await searchParams; SearchBox: useRouter() i router.push("/szukaj?q=" + encodeURIComponent(q)).', 'The server page: const { q = "" } = await searchParams; SearchBox: useRouter() and router.push("/szukaj?q=" + encodeURIComponent(q)).')),
        UIQ(3, { 'app/layout.jsx': LAYOUT, 'app/page.jsx': c`import Counter from './Counter';
let renders = 0;
export default async function Home() {
  renders++;
  return <div><p>serwer: {renders}</p><Counter /><Counter /></div>;
}`, 'app/Counter.jsx': c`'use client';
import { useState } from 'react';
export default function Counter() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}` }, ['⚛ KapiBlogserwer: 120', '⚛ KapiBlogserwer: 422', '⚛ KapiBlogserwer: 320', '⚛ KapiBlogserwer: 111'], T('Kliknięcia zmieniają tylko stan komponentów klienckich w przeglądarce – strona serwerowa nie renderuje się ponownie (serwer: 1). Każdy Counter ma własny stan.', 'Clicks change only the state of client components in the browser – the server page does not re-render (serwer: 1). Each Counter has its own state.'), { kind: 'next', q: T('Co wyświetli aplikacja po dwóch kliknięciach pierwszego licznika? (sam tekst strony)', 'What will the app display after two clicks on the first counter? (page text only)'), act: "await ui.click(ui.qa('button')[0]); await ui.click(ui.qa('button')[0]);" }),
        QZ(3, T('Gdzie w Next.js bezpiecznie użyć sekretnego klucza API (np. do bazy lub CMS z prawem zapisu)?', 'Where in Next.js can you safely use a secret API key (e.g. for a database or a CMS with write access)?'), [T('W komponencie serwerowym lub Route Handlerze, czytając process.env (bez prefiksu NEXT_PUBLIC_)', 'In a server component or a Route Handler, reading process.env (without the NEXT_PUBLIC_ prefix)'), T('W komponencie z \'use client\'', 'In a component with \'use client\''), T('W zmiennej NEXT_PUBLIC_SECRET', 'In a NEXT_PUBLIC_SECRET variable'), T('W pliku public/klucz.txt', 'In the file public/klucz.txt')], T('Kod serwerowy nie trafia do przeglądarki. Zmienne NEXT_PUBLIC_ i pliki z public/ są jawne.', 'Server code never reaches the browser. NEXT_PUBLIC_ variables and files in public/ are public.')),
      ]
    },
    {
      id: 'sanity', title: T('Sanity – system zarządzania treścią (CMS)', 'Sanity – a content management system (CMS)'),
      theory: T(`<p><b>CMS</b> (Content Management System) pozwala redaktorom dodawać i edytować treści (wpisy, produkty, strony) bez programowania. <b>Sanity</b> to tzw. <i>headless CMS</i>: treści edytuje się w panelu <b>Sanity Studio</b>, a aplikacja (np. Next.js) pobiera je przez API.</p>
<pre>// schemaTypes/post.js – schemat w Studio
import { defineType, defineField } from 'sanity';
export default defineType({
  name: 'post', title: 'Wpis', type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: r => r.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' } }),
    defineField({ name: 'author', type: 'reference', to: [{ type: 'author' }] }),
    defineField({ name: 'publishedAt', type: 'datetime' }),
    defineField({ name: 'body', type: 'array', of: [{ type: 'block' }] }),   // Portable Text
  ],
});

// w Next.js
import { createClient } from 'next-sanity';
const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });
const posts = await client.fetch(\`*[_type == "post" &amp;&amp; defined(publishedAt)] | order(publishedAt desc)[0...3]{
  title, "slug": slug.current, "author": author-&gt;name }\`);</pre>
<ul><li><b>GROQ</b> – język zapytań Sanity: <code>*</code> (wszystkie dokumenty), <code>[filtr]</code>, <code>{projekcja}</code>, <code>| order(pole desc)</code>, <code>[0...3]</code> (zakres), <code>-&gt;</code> (rozwinięcie referencji), parametry <code>$slug</code>,</li>
<li>parametry podajemy osobno, nigdy przez sklejanie tekstu: <code>client.fetch(q, { slug })</code>,</li>
<li>treść <code>body</code> to <b>Portable Text</b> (tablica bloków) – wyświetla ją <code>&lt;PortableText value={post.body} /&gt;</code>,</li>
<li>do odczytu publicznych danych nie trzeba tokenu; zapis (<code>client.create</code>, <code>patch</code>) wymaga tokenu – tylko na serwerze.</li></ul>`,
      `<p>A <b>CMS</b> (Content Management System) lets editors add and edit content (posts, products, pages) without programming. <b>Sanity</b> is a so-called <i>headless CMS</i>: content is edited in the <b>Sanity Studio</b> panel, and the app (e.g. Next.js) fetches it through an API.</p>
<pre>// schemaTypes/post.js – a schema in Studio
import { defineType, defineField } from 'sanity';
export default defineType({
  name: 'post', title: 'Post', type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: r => r.required() }),
    defineField({ name: 'slug', type: 'slug', options: { source: 'title' } }),
    defineField({ name: 'author', type: 'reference', to: [{ type: 'author' }] }),
    defineField({ name: 'publishedAt', type: 'datetime' }),
    defineField({ name: 'body', type: 'array', of: [{ type: 'block' }] }),   // Portable Text
  ],
});

// in Next.js
import { createClient } from 'next-sanity';
const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });
const posts = await client.fetch(\`*[_type == "post" &amp;&amp; defined(publishedAt)] | order(publishedAt desc)[0...3]{
  title, "slug": slug.current, "author": author-&gt;name }\`);</pre>
<ul><li><b>GROQ</b> – Sanity's query language: <code>*</code> (all documents), <code>[filter]</code>, <code>{projection}</code>, <code>| order(field desc)</code>, <code>[0...3]</code> (a range), <code>-&gt;</code> (dereferencing a reference), parameters <code>$slug</code>,</li>
<li>pass parameters separately, never by joining strings: <code>client.fetch(q, { slug })</code>,</li>
<li>the <code>body</code> content is <b>Portable Text</b> (an array of blocks) – <code>&lt;PortableText value={post.body} /&gt;</code> renders it,</li>
<li>reading public data needs no token; writing (<code>client.create</code>, <code>patch</code>) requires a token – only on the server.</li></ul>`),
      ex: [
        EX({ 'app/layout.jsx': LAYOUT, 'lib/sanity.js': c`import { createClient } from 'next-sanity';
export const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });`, 'app/page.jsx': c`import Link from 'next/link';
import { client } from '../lib/sanity';

const QUERY = \`*[_type == "post" && defined(publishedAt)] | order(publishedAt desc){
  _id, title, "slug": slug.current, publishedAt, "author": author->name, likes
}\`;

export default async function Home() {
  const posts = await client.fetch(QUERY);
  return (
    <ul>
      {posts.map(p => (
        <li key={p._id}>
          <Link href={\`/blog/\${p.slug}\`}>{p.title}</Link> – {p.author}, {p.publishedAt} ❤ {p.likes}
        </li>
      ))}
    </ul>
  );
}`, 'app/blog/[slug]/page.jsx': c`import { notFound } from 'next/navigation';
import { PortableText } from 'next-sanity';
import { client } from '../../../lib/sanity';

export default async function Post({ params }) {
  const { slug } = await params;
  const post = await client.fetch(\`*[_type == "post" && slug.current == $slug][0]{ title, body, "author": author->{ name, bio } }\`, { slug });
  if (!post) notFound();
  return (
    <article>
      <h1>{post.title}</h1>
      <PortableText value={post.body} />
      <footer>✍ {post.author.name} – {post.author.bio}</footer>
    </article>
  );
}` }, T('Blog na Next.js z treścią z Sanity: lista z GROQ (filtr, sortowanie, referencja autora) i strona wpisu z parametrem $slug i Portable Text.', 'A Next.js blog with content from Sanity: a list with GROQ (filter, sort, the author reference) and a post page with a $slug parameter and Portable Text.'), { kind: 'next', cms: POSTS_CMS }),
      ],
      tasks: [
        QZ(1, T('Co oznacza, że Sanity jest „headless CMS”?', 'What does it mean that Sanity is a “headless CMS”?'), [T('Treści są edytowane w panelu, a wyświetla je osobna aplikacja pobierająca je przez API', 'Content is edited in a panel and displayed by a separate app fetching it through an API'), T('Nie ma panelu do edycji treści', 'There is no content editing panel'), T('Działa tylko bez internetu', 'It works only offline'), T('Generuje gotowy wygląd strony bez programowania frontendu', 'It generates a ready site look without frontend programming')], T('„Głowa” (wygląd) jest oddzielona od treści – te same dane mogą zasilać stronę, aplikację mobilną i newsletter.', 'The “head” (presentation) is separated from content – the same data can feed a website, a mobile app and a newsletter.')),
        QZ(1, T('Co zwróci zapytanie GROQ <code>*[_type == "post"]{title}</code>?', 'What does the GROQ query <code>*[_type == "post"]{title}</code> return?'), [T('Tablicę obiektów z polem title dla wszystkich dokumentów typu post', 'An array of objects with the title field for all post documents'), T('Jeden wpis', 'One post'), T('Liczbę wpisów', 'The number of posts'), T('Wszystkie dokumenty wszystkich typów', 'All documents of all types')], T('* – wszystkie dokumenty, [ ] – filtr, { } – projekcja (wybór pól).', '* – all documents, [ ] – a filter, { } – a projection (field selection).')),
        NX(1, T('Wyświetl tytuły <b>opublikowanych</b> wpisów (mają <code>publishedAt</code>) z Sanity w <code>&lt;li&gt;</code>, od najnowszego. Klient <code>client</code> jest gotowy w <code>lib/sanity.js</code> – uzupełnij zapytanie GROQ w <code>app/page.jsx</code>.', 'Show the titles of <b>published</b> posts (they have <code>publishedAt</code>) from Sanity in <code>&lt;li&gt;</code>, newest first. The <code>client</code> is ready in <code>lib/sanity.js</code> – complete the GROQ query in <code>app/page.jsx</code>.'),
          { 'app/layout.jsx': LAYOUT, 'lib/sanity.js': c`import { createClient } from 'next-sanity';
export const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });`, 'app/page.jsx': c`import { client } from '../lib/sanity';

export default async function Home() {
  const posts = await client.fetch(\`*[_type == "post"]\`);
  return <ul>{posts.map(p => <li key={p._id}>{p.title}</li>)}</ul>;
}
` }, { 'app/layout.jsx': LAYOUT, 'lib/sanity.js': c`import { createClient } from 'next-sanity';
export const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });`, 'app/page.jsx': c`import { client } from '../lib/sanity';

export default async function Home() {
  const posts = await client.fetch(\`*[_type == "post" && defined(publishedAt)] | order(publishedAt desc){ _id, title }\`);
  return <ul>{posts.map(p => <li key={p._id}>{p.title}</li>)}</ul>;
}` }, "await ui.wait(10); const li = ui.qa('li').map(l => ui.norm(l.textContent)).join('|'); if (li !== 'Gorące źródła|React w 5 minut|Pływanie z pomarańczą') return '«Opublikowane, od najnowszego: Gorące źródła, React w 5 minut, Pływanie z pomarańczą|Published, newest first: Gorące źródła, React w 5 minut, Pływanie z pomarańczą»'; if (!/defined\\(publishedAt\\)/.test(src) || !/order\\(publishedAt desc\\)/.test(src)) return '«Filtruj i sortuj w GROQ: defined(publishedAt), order(publishedAt desc)|Filter and sort in GROQ: defined(publishedAt), order(publishedAt desc)»';", T('*[_type == "post" && defined(publishedAt)] | order(publishedAt desc){ _id, title }', '*[_type == "post" && defined(publishedAt)] | order(publishedAt desc){ _id, title }'), { cms: POSTS_CMS }),
        FILL(1, T('Uzupełnij pole schematu Sanity tak, by tytuł był wymagany, a slug generował się z tytułu.', 'Fill in the Sanity schema fields so that the title is required and the slug is generated from the title.'), c`import { defineType, defineField } from 'sanity';
export default defineType({
  name: 'product', title: 'Produkt', type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: r => r.___() }),
    defineField({ name: 'slug', type: 'slug', options: { source: '___' } }),
    defineField({ name: 'price', type: 'number' }),
  ],
});`, ['required', 'title'], T('validation: r => r.required(); options.source wskazuje pole, z którego Studio tworzy slug.', 'validation: r => r.required(); options.source points to the field Studio builds the slug from.'), { run: false }),
        OUT(2, c`import { createClient } from '@sanity/client';
const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });
async function main() {
  const top = await client.fetch(\`*[_type == "post" && defined(publishedAt)] | order(likes desc)[0...2]{ title, "author": author->name, likes }\`);
  console.log(top);
  console.log(await client.fetch(\`count(*[_type == "post" && "kapi" in tags])\`));
}
main();`, ["[\n  { title: 'Gorące źródła', author: 'Kapi', likes: 30 },\n  { title: 'Pływanie z pomarańczą', author: 'Kapi', likes: 12 }\n]\n2", "[\n  { title: 'Gorące źródła', author: 'Kapi', likes: 30 },\n  { title: 'Pływanie z pomarańczą', author: 'Kapi', likes: 12 },\n  { title: 'React w 5 minut', author: 'Ola', likes: 7 }\n]\n2", "[\n  { title: 'Gorące źródła', author: { _ref: 'a1' }, likes: 30 },\n  { title: 'Pływanie z pomarańczą', author: { _ref: 'a1' }, likes: 12 }\n]\n2", "[\n  { title: 'Gorące źródła', author: 'Kapi', likes: 30 },\n  { title: 'Pływanie z pomarańczą', author: 'Kapi', likes: 12 }\n]\n3"], T('[0...2] to zakres bez końca (2 elementy); author->name rozwija referencję. Tag „kapi” mają 2 wpisy.', '[0...2] is a range excluding the end (2 items); author->name dereferences. 2 posts have the “kapi” tag.'), { kind: 'node', cms: POSTS_CMS, q: T('Co wypisze program? (dane CMS: 3 opublikowane wpisy z polubieniami 12, 7, 30 i szkic)', 'What will the program print? (CMS data: 3 published posts with 12, 7, 30 likes and a draft)') }),
        NX(2, T('Strona wpisu: utwórz <code>app/blog/[slug]/page.jsx</code>, która pobiera z Sanity wpis o danym <code>slug.current</code> (użyj parametru <code>$slug</code>, nie sklejania tekstu!) z polami <code>title</code>, <code>body</code> i nazwą autora (<code>author-&gt;name</code>). Wyświetl <code>&lt;h1&gt;</code> z tytułem, treść przez <code>&lt;PortableText value={…} /&gt;</code> i <code>&lt;p className="author"&gt;Autor: NAZWA&lt;/p&gt;</code>. Gdy wpisu nie ma – <code>notFound()</code>.', 'A post page: create <code>app/blog/[slug]/page.jsx</code> that fetches from Sanity the post with the given <code>slug.current</code> (use a <code>$slug</code> parameter, not string joining!) with the fields <code>title</code>, <code>body</code> and the author name (<code>author-&gt;name</code>). Show an <code>&lt;h1&gt;</code> with the title, the content via <code>&lt;PortableText value={…} /&gt;</code> and <code>&lt;p className="author"&gt;Autor: NAME&lt;/p&gt;</code>. When the post does not exist – <code>notFound()</code>.'),
          { 'app/layout.jsx': LAYOUT, 'lib/sanity.js': c`import { createClient } from 'next-sanity';
export const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });`, 'app/page.jsx': c`import Link from 'next/link';
export default function Home() {
  return <Link href="/blog/react-5">React w 5 minut</Link>;
}`, 'app/not-found.jsx': c`export default function NotFound() { return <h1>Nie ma takiego wpisu</h1>; }` }, { 'app/layout.jsx': LAYOUT, 'lib/sanity.js': c`import { createClient } from 'next-sanity';
export const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });`, 'app/page.jsx': c`import Link from 'next/link';
export default function Home() {
  return <Link href="/blog/react-5">React w 5 minut</Link>;
}`, 'app/not-found.jsx': c`export default function NotFound() { return <h1>Nie ma takiego wpisu</h1>; }`, 'app/blog/[slug]/page.jsx': c`import { notFound } from 'next/navigation';
import { PortableText } from 'next-sanity';
import { client } from '../../../lib/sanity';

export default async function Post({ params }) {
  const { slug } = await params;
  const post = await client.fetch(\`*[_type == "post" && slug.current == $slug][0]{ title, body, "author": author->name }\`, { slug });
  if (!post) notFound();
  return (
    <article>
      <h1>{post.title}</h1>
      <PortableText value={post.body} />
      <p className="author">Autor: {post.author}</p>
    </article>
  );
}` }, "const f = Object.keys(files).find(x => /^app\\/blog\\/\\[slug\\]\\/page\\.(jsx|tsx)$/.test(x)); if (!f) return '«Utwórz app/blog/[slug]/page.jsx|Create app/blog/[slug]/page.jsx»'; if (!/\\$slug/.test(files[f]) || /slug\\.current\\s*==\\s*[\"']\\s*\\$\\{|\\+\\s*slug\\s*\\+/.test(files[f])) return '«Użyj parametru $slug: client.fetch(q, { slug })|Use the $slug parameter: client.fetch(q, { slug })»'; await ui.click('React w 5 minut'); await ui.wait(10); if (ui.text('h1') !== 'React w 5 minut') return '«h1: React w 5 minut|h1: React w 5 minut»'; if (!/Komponenty, propsy i stan\\./.test(ui.text('article') || ui.text())) return '«Pokaż treść przez PortableText|Show the content via PortableText»'; if (ui.text('p.author') !== 'Autor: Ola') return '«p.author: Autor: Ola|p.author: Autor: Ola»'; await ui.go('/blog/nie-ma'); await ui.wait(10); if (ui.text('h1') !== 'Nie ma takiego wpisu') return '«Brak wpisu → notFound()|A missing post → notFound()»';", T('*[_type == "post" && slug.current == $slug][0]{ title, body, "author": author->name } i client.fetch(q, { slug }).', '*[_type == "post" && slug.current == $slug][0]{ title, body, "author": author->name } and client.fetch(q, { slug }).'), { cms: POSTS_CMS }),
        BUG(2, c`import { createClient } from '@sanity/client';
const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });
async function addComment(postId, text) {
  return client.create({ _type: 'comment', post: { _ref: postId }, text });
}
addComment('p1', 'Super wpis!').then(c => console.log('dodano', c._id)).catch(e => console.log('Błąd:', e.message));`, 1, "const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: false, token: process.env.SANITY_WRITE_TOKEN });", T('Zapis do Sanity wymaga tokenu z uprawnieniami zapisu – bez niego API odpowiada „Unauthorized”. Token czytaj z process.env i używaj tylko na serwerze (np. w Route Handlerze), nigdy w przeglądarce.', 'Writing to Sanity requires a token with write permission – without it the API answers “Unauthorized”. Read the token from process.env and use it only on the server (e.g. in a Route Handler), never in the browser.'), { kind: 'node', noerr: true, cms: POSTS_CMS, env: { SANITY_WRITE_TOKEN: 'sk-kapi-write' }, check: "if (!/dodano/.test(out())) return 'brak zapisu';" }),
        QZ(2, T('Dlaczego w GROQ używa się parametrów (<code>$slug</code>) zamiast wklejania tekstu do zapytania?', 'Why does GROQ use parameters (<code>$slug</code>) instead of pasting text into the query?'), [T('Chroni to przed wstrzyknięciem (injection) złośliwego fragmentu zapytania i błędami ze znakami specjalnymi', 'It protects against injecting a malicious query fragment and errors with special characters'), T('Bo zapytania bez parametrów są płatne', 'Because queries without parameters cost money'), T('Bo GROQ nie obsługuje tekstów', 'Because GROQ does not support strings'), T('Parametry przyspieszają tylko pracę Studio', 'Parameters only speed up Studio')], T('Ta sama zasada dotyczy SQL i zapytań MongoDB – dane od użytkownika nie mogą stać się częścią kodu zapytania.', 'The same rule applies to SQL and MongoDB queries – user data must not become part of the query code.')),
        NX(3, T('Lista wpisów z paginacją i tagami: strona <code>/</code> czyta <code>searchParams</code> <code>page</code> (domyślnie 1) i <code>tag</code>. Pobierz z Sanity opublikowane wpisy (od najnowszego), po 2 na stronę (zakres GROQ <code>[start...end]</code>), opcjonalnie tylko z tagiem (<code>$tag in tags</code>), oraz ich łączną liczbę (<code>count(...)</code>). Pokaż tytuły w <code>&lt;li&gt;</code>, <code>&lt;p&gt;Strona X z Y&lt;/p&gt;</code> i link <code>Następna</code> (<code>?page=X+1</code>, z zachowaniem tagu), gdy jest kolejna strona.', 'A paginated post list with tags: the <code>/</code> page reads the <code>searchParams</code> <code>page</code> (1 by default) and <code>tag</code>. Fetch published posts from Sanity (newest first), 2 per page (a GROQ range <code>[start...end]</code>), optionally only with the tag (<code>$tag in tags</code>), plus their total (<code>count(...)</code>). Show the titles in <code>&lt;li&gt;</code>, <code>&lt;p&gt;Strona X z Y&lt;/p&gt;</code> and a <code>Następna</code> link (<code>?page=X+1</code>, keeping the tag) when there is a next page.'),
          { 'app/layout.jsx': LAYOUT, 'lib/sanity.js': c`import { createClient } from 'next-sanity';
export const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });`, 'app/page.jsx': c`import Link from 'next/link';
import { client } from '../lib/sanity';

const PER_PAGE = 2;

export default async function Home({ searchParams }) {
  return <ul></ul>;
}
` }, { 'app/layout.jsx': LAYOUT, 'lib/sanity.js': c`import { createClient } from 'next-sanity';
export const client = createClient({ projectId: 'kapi123', dataset: 'production', apiVersion: '2025-01-01', useCdn: true });`, 'app/page.jsx': c`import Link from 'next/link';
import { client } from '../lib/sanity';

const PER_PAGE = 2;

export default async function Home({ searchParams }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const tag = sp.tag || null;
  const start = (page - 1) * PER_PAGE;
  const filter = \`_type == "post" && defined(publishedAt) && ($tag == null || $tag in tags)\`;
  const posts = await client.fetch(\`*[\${filter}] | order(publishedAt desc)[$start...$end]{ _id, title }\`, { tag, start, end: start + PER_PAGE });
  const total = await client.fetch(\`count(*[\${filter}])\`, { tag });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const next = '/?page=' + (page + 1) + (tag ? '&tag=' + tag : '');
  return (
    <div>
      <ul>{posts.map(p => <li key={p._id}>{p.title}</li>)}</ul>
      <p>Strona {page} z {pages}</p>
      {page < pages && <Link href={next}>Następna</Link>}
    </div>
  );
}` }, "await ui.wait(10); const li = () => ui.qa('li').map(l => ui.norm(l.textContent)).join('|'); if (li() !== 'Gorące źródła|React w 5 minut' || ui.text('p') !== 'Strona 1 z 2') return '«Strona 1: Gorące źródła, React w 5 minut; Strona 1 z 2|Page 1: Gorące źródła, React w 5 minut; Strona 1 z 2»'; await ui.click('Następna'); await ui.wait(10); if (li() !== 'Pływanie z pomarańczą' || ui.text('p') !== 'Strona 2 z 2' || ui.has('a[href*=\"page=3\"]')) return '«Strona 2: Pływanie z pomarańczą, bez linku Następna|Page 2: Pływanie z pomarańczą, no Następna link»'; await ui.go('/?tag=kapi'); await ui.wait(10); if (li() !== 'Gorące źródła|Pływanie z pomarańczą' || ui.text('p') !== 'Strona 1 z 1') return '«tag=kapi: Gorące źródła, Pływanie z pomarańczą; Strona 1 z 1|tag=kapi: Gorące źródła, Pływanie z pomarańczą; Strona 1 z 1»'; await ui.go('/?tag=react'); await ui.wait(10); if (li() !== 'React w 5 minut') return '«tag=react: React w 5 minut|tag=react: React w 5 minut»';", T('Zakres [$start...$end] z parametrami; filtr ($tag == null || $tag in tags); count(*[filtr]) do liczby stron.', 'A range [$start...$end] with parameters; a filter ($tag == null || $tag in tags); count(*[filter]) for the page count.'), { cms: POSTS_CMS }),
        QZ(3, T('Redaktor poprawił literówkę w Sanity Studio, ale na stronie Next.js nadal widać starą wersję przez kilka minut. Co jest najbardziej prawdopodobną przyczyną?', 'An editor fixed a typo in Sanity Studio, but the Next.js page still shows the old version for a few minutes. What is the most likely cause?'), [T('Pamięć podręczna (CDN Sanity, cache Next.js) – pomaga revalidate albo webhook odświeżający stronę', 'Caching (the Sanity CDN, the Next.js cache) – revalidate or a webhook refreshing the page helps'), T('Sanity nie zapisało zmiany', 'Sanity did not save the change'), T('Przeglądarka redaktora jest zepsuta', 'The editor\'s browser is broken'), T('GROQ nie obsługuje edycji', 'GROQ does not support edits')], T('Np. fetch z { next: { revalidate: 60 } } albo revalidatePath w Route Handlerze wywoływanym przez webhook Sanity.', 'E.g. fetch with { next: { revalidate: 60 } } or revalidatePath in a Route Handler called by a Sanity webhook.')),
      ]
    },
    {
      id: 'projects', title: T('Projekty: blog, sklep, serwis społecznościowy, ogłoszenia', 'Projects: a blog, a shop, a social network, classified ads'),
      theory: T(`<p>Ostatnia lekcja łączy wszystko w funkcjach, które pojawiają się w prawdziwych aplikacjach:</p>
<table><tr><th>aplikacja</th><th>typowe funkcje</th><th>z czego zbudować</th></tr>
<tr><td><b>blog</b></td><td>lista wpisów, paginacja, tagi, strona wpisu, komentarze, wyszukiwarka</td><td>Next.js + Sanity (treść redagowana w CMS), komentarze przez Route Handler</td></tr>
<tr><td><b>sklep</b></td><td>katalog z filtrami, koszyk, kody rabatowe, zamówienie, stany magazynowe</td><td>React (koszyk w stanie/kontekście/localStorage) + API Express/Next + MongoDB</td></tr>
<tr><td><b>serwis społecznościowy</b></td><td>profil, obserwowanie, polubienia, tablica wpisów obserwowanych osób, powiadomienia</td><td>MongoDB (relacje przez id), sesje/JWT, aktualizacje optymistyczne</td></tr>
<tr><td><b>ogłoszenia</b></td><td>dodawanie ogłoszeń (formularz dynamiczny wg kategorii), filtry (cena, miasto), moje ogłoszenia, wygasanie, moderacja</td><td>formularze dynamiczne, walidacja na serwerze, kontrola dostępu (tylko autor edytuje)</td></tr></table>
<ul><li><b>logika domenowa</b> (cena po rabacie, czy ogłoszenie wygasło, kto może edytować) trzymaj w czystych funkcjach – łatwo je testować i używać na serwerze i kliencie,</li>
<li>ceny licz w groszach (liczby całkowite), by uniknąć błędów zaokrągleń (<code>0.1 + 0.2</code>),</li>
<li>serwer jest jedynym źródłem prawdy o cenach, stanach i uprawnieniach – klient może tylko prosić.</li></ul>`,
      `<p>The last lesson combines everything in features that appear in real apps:</p>
<table><tr><th>app</th><th>typical features</th><th>built with</th></tr>
<tr><td><b>a blog</b></td><td>a post list, pagination, tags, a post page, comments, search</td><td>Next.js + Sanity (content edited in the CMS), comments via a Route Handler</td></tr>
<tr><td><b>a shop</b></td><td>a catalogue with filters, a cart, discount codes, an order, stock levels</td><td>React (the cart in state/context/localStorage) + an Express/Next API + MongoDB</td></tr>
<tr><td><b>a social network</b></td><td>a profile, following, likes, a feed of followed people\'s posts, notifications</td><td>MongoDB (relations via ids), sessions/JWT, optimistic updates</td></tr>
<tr><td><b>classified ads</b></td><td>adding ads (a dynamic form by category), filters (price, city), my ads, expiry, moderation</td><td>dynamic forms, server-side validation, access control (only the author edits)</td></tr></table>
<ul><li>keep <b>domain logic</b> (the discounted price, whether an ad has expired, who may edit) in pure functions – they are easy to test and to use on both server and client,</li>
<li>compute prices in grosze/cents (integers) to avoid rounding errors (<code>0.1 + 0.2</code>),</li>
<li>the server is the only source of truth about prices, stock and permissions – the client can only ask.</li></ul>`),
      ex: [
        RX(c`import { useState, useMemo } from 'react';

const PRODUCTS = [
  { id: 1, name: 'Pomarańcza', price: 250 },     // ceny w groszach
  { id: 2, name: 'Arbuz', price: 1200 },
  { id: 3, name: 'Kapelusz maga', price: 4999 },
];
const CODES = { KAPI10: { type: 'percent', value: 10 }, MINUS5: { type: 'fixed', value: 500 } };
const zl = gr => (gr / 100).toFixed(2) + ' zł';

function totals(cart, code) {
  const sum = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const c = CODES[code];
  const discount = !c ? 0 : c.type === 'percent' ? Math.round(sum * c.value / 100) : Math.min(sum, c.value);
  const shipping = sum - discount >= 5000 || sum === 0 ? 0 : 1299;
  return { sum, discount, shipping, total: sum - discount + shipping };
}

export default function App() {
  const [cart, setCart] = useState([]);
  const [code, setCode] = useState('');
  const add = p => setCart(c => c.some(i => i.id === p.id) ? c.map(i => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i)) : [...c, { ...p, qty: 1 }]);
  const t = useMemo(() => totals(cart, code.trim().toUpperCase()), [cart, code]);
  return (
    <div>
      {PRODUCTS.map(p => <button key={p.id} onClick={() => add(p)}>+ {p.name} ({zl(p.price)})</button>)}
      <ul>{cart.map(i => <li key={i.id}>{i.name} × {i.qty} = {zl(i.price * i.qty)}</li>)}</ul>
      <input value={code} onChange={e => setCode(e.target.value)} placeholder="kod rabatowy (KAPI10, MINUS5)" />
      <p>Suma: {zl(t.sum)} | rabat: −{zl(t.discount)} | dostawa: {t.shipping ? zl(t.shipping) : 'gratis od 50 zł'}</p>
      <h3>Do zapłaty: {zl(t.total)}</h3>
    </div>
  );
}`, T('Sklep: koszyk, kody rabatowe i darmowa dostawa liczone w czystej funkcji totals (grosze zamiast złotych).', 'A shop: a cart, discount codes and free shipping computed in a pure totals function (grosze instead of złote).')),
      ],
      tasks: [
        OUT(1, c`console.log(0.1 + 0.2 === 0.3, (0.1 + 0.2).toFixed(2));
const prices = [19.99, 0.01, 4.5];   // zł
const cents = prices.map(p => Math.round(p * 100));
const total = cents.reduce((a, b) => a + b, 0);
console.log(cents.join(','), total, (total / 100).toFixed(2) + ' zł');`, ['false 0.30\n1999,1,450 2450 24.50 zł', 'true 0.30\n1999,1,450 2450 24.50 zł', 'false 0.30\n1999,0,450 2449 24.49 zł', 'false 0.3\n19.99,0.01,4.5 24.5 24.50 zł'], T('Liczby zmiennoprzecinkowe nie zapisują dokładnie 0.1 i 0.2. Liczenie w groszach (liczby całkowite) daje dokładne sumy.', 'Floating-point numbers do not store 0.1 and 0.2 exactly. Counting in grosze/cents (integers) gives exact totals.')),
        RC(1, T('<b>Serwis społecznościowy</b> – przycisk obserwowania: lista użytkowników (podana) z przyciskami <code>Obserwuj</code> / <code>Obserwujesz ✔</code>. Kliknięcie przełącza stan danej osoby. Nad listą <code>&lt;p&gt;Obserwujesz: N&lt;/p&gt;</code>. Trzymaj w stanie zbiór/tablicę <b>id</b> obserwowanych.', '<b>A social network</b> – a follow button: a list of users (given) with buttons <code>Obserwuj</code> / <code>Obserwujesz ✔</code>. A click toggles that person\'s state. Above the list <code>&lt;p&gt;Obserwujesz: N&lt;/p&gt;</code>. Keep a set/array of the followed <b>ids</b> in state.'),
          c`import { useState } from 'react';

const USERS = [{ id: 1, name: 'Ola' }, { id: 2, name: 'Ala' }, { id: 3, name: 'Tomek' }];

export default function App() {
  return (
    <div>
      <p>Obserwujesz: 0</p>
      <ul>{USERS.map(u => <li key={u.id}>{u.name} <button>Obserwuj</button></li>)}</ul>
    </div>
  );
}
`, c`import { useState } from 'react';

const USERS = [{ id: 1, name: 'Ola' }, { id: 2, name: 'Ala' }, { id: 3, name: 'Tomek' }];

export default function App() {
  const [following, setFollowing] = useState([]);
  const toggle = id => setFollowing(f => (f.includes(id) ? f.filter(x => x !== id) : [...f, id]));
  return (
    <div>
      <p>Obserwujesz: {following.length}</p>
      <ul>
        {USERS.map(u => (
          <li key={u.id}>
            {u.name} <button onClick={() => toggle(u.id)}>{following.includes(u.id) ? 'Obserwujesz ✔' : 'Obserwuj'}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}`, "const b = i => ui.qa('li')[i].querySelector('button'); await ui.click(b(0)); await ui.click(b(2)); if (ui.text('p') !== 'Obserwujesz: 2' || ui.text(b(0)) !== 'Obserwujesz ✔' || ui.text(b(1)) !== 'Obserwuj') return '«Po obserwowaniu Oli i Tomka: Obserwujesz: 2|After following Ola and Tomek: Obserwujesz: 2»'; await ui.click(b(0)); if (ui.text('p') !== 'Obserwujesz: 1' || ui.text(b(0)) !== 'Obserwuj') return '«Drugie kliknięcie przestaje obserwować|A second click unfollows»';", T('const [following, setFollowing] = useState([]); toggle: includes ? filter : [...f, id]', 'const [following, setFollowing] = useState([]); toggle: includes ? filter : [...f, id]')),
        LOOK(1, T('<b>Sklep</b> – odtwórz wygląd karty produktu: <code>&lt;article className="product"&gt;</code> z obrazkiem <code>&lt;img src="/img/arbuz.png" alt="Arbuz"&gt;</code>, nagłówkiem <code>&lt;h3&gt;Arbuz&lt;/h3&gt;</code>, ceną <code>&lt;p className="price"&gt;12.00 zł&lt;/p&gt;</code>, etykietą <code>&lt;span className="badge"&gt;Ostatnie sztuki!&lt;/span&gt;</code> (gdy <code>stock &lt; 10</code>) i przyciskiem <code>Do koszyka</code> (<code>disabled</code>, gdy <code>stock === 0</code>). Komponent <code>ProductCard</code> ma dostać produkt w propsie <code>product</code>.', '<b>A shop</b> – rebuild the look of a product card: <code>&lt;article className="product"&gt;</code> with an image <code>&lt;img src="/img/arbuz.png" alt="Arbuz"&gt;</code>, a heading <code>&lt;h3&gt;Arbuz&lt;/h3&gt;</code>, a price <code>&lt;p className="price"&gt;12.00 zł&lt;/p&gt;</code>, a label <code>&lt;span className="badge"&gt;Ostatnie sztuki!&lt;/span&gt;</code> (when <code>stock &lt; 10</code>) and a <code>Do koszyka</code> button (<code>disabled</code> when <code>stock === 0</code>). The <code>ProductCard</code> component gets the product in a <code>product</code> prop.'),
          c`const PRODUCTS = [
  { id: 2, name: 'Arbuz', price: 12, img: '/img/arbuz.png', stock: 5 },
  { id: 4, name: 'Ręcznik', price: 29, img: '/img/recznik.png', stock: 0 },
];

function ProductCard({ product }) {
  return <article className="product"></article>;
}

export default function App() {
  return <div>{PRODUCTS.map(p => <ProductCard key={p.id} product={p} />)}</div>;
}
`, c`const PRODUCTS = [
  { id: 2, name: 'Arbuz', price: 12, img: '/img/arbuz.png', stock: 5 },
  { id: 4, name: 'Ręcznik', price: 29, img: '/img/recznik.png', stock: 0 },
];

function ProductCard({ product }) {
  const { name, price, img, stock } = product;
  return (
    <article className="product">
      <img src={img} alt={name} />
      <h3>{name}</h3>
      <p className="price">{price.toFixed(2)} zł</p>
      {stock < 10 && <span className="badge">Ostatnie sztuki!</span>}
      <button disabled={stock === 0}>Do koszyka</button>
    </article>
  );
}

export default function App() {
  return <div>{PRODUCTS.map(p => <ProductCard key={p.id} product={p} />)}</div>;
}`, T('Destrukturyzuj product; cena przez toFixed(2); etykieta warunkowo ({stock < 10 && …}); disabled={stock === 0}.', 'Destructure product; the price with toFixed(2); the label conditionally ({stock < 10 && …}); disabled={stock === 0}.')),
        API(2, T('<b>Ogłoszenia</b> – API z filtrami i własnością: <code>GET /api/ads</code> zwraca aktywne ogłoszenia (<code>expiresAt</code> późniejsze niż „teraz” – stała <code>NOW</code>) z filtrami <code>city</code>, <code>minPrice</code>, <code>maxPrice</code>, posortowane od najnowszego (<code>createdAt</code>). <code>DELETE /api/ads/:id</code> z nagłówkiem <code>X-User</code>: tylko autor (<code>owner</code>) może usunąć (204); inny użytkownik – 403 <code>{ "error": "To nie Twoje ogłoszenie" }</code>, brak – 404.', '<b>Classified ads</b> – an API with filters and ownership: <code>GET /api/ads</code> returns active ads (<code>expiresAt</code> later than “now” – the <code>NOW</code> constant) with the filters <code>city</code>, <code>minPrice</code>, <code>maxPrice</code>, sorted newest first (<code>createdAt</code>). <code>DELETE /api/ads/:id</code> with the <code>X-User</code> header: only the author (<code>owner</code>) may delete (204); another user – 403 <code>{ "error": "To nie Twoje ogłoszenie" }</code>, a missing one – 404.'),
          c`const express = require('express');
const app = express();
const NOW = '2026-11-01';

let ads = [
  { id: 1, title: 'Rower górski', price: 900, city: 'Kraków', owner: 'ola', createdAt: '2026-10-20', expiresAt: '2026-11-20' },
  { id: 2, title: 'Kapelusz maga', price: 50, city: 'Gdańsk', owner: 'kapi', createdAt: '2026-10-25', expiresAt: '2026-12-01' },
  { id: 3, title: 'Stara gitara', price: 300, city: 'Kraków', owner: 'tomek', createdAt: '2026-09-01', expiresAt: '2026-10-01' },
  { id: 4, title: 'Ręcznik kąpielowy', price: 20, city: 'Kraków', owner: 'kapi', createdAt: '2026-10-30', expiresAt: '2026-11-30' },
];

app.listen(3000);
`, c`const express = require('express');
const app = express();
const NOW = '2026-11-01';

let ads = [
  { id: 1, title: 'Rower górski', price: 900, city: 'Kraków', owner: 'ola', createdAt: '2026-10-20', expiresAt: '2026-11-20' },
  { id: 2, title: 'Kapelusz maga', price: 50, city: 'Gdańsk', owner: 'kapi', createdAt: '2026-10-25', expiresAt: '2026-12-01' },
  { id: 3, title: 'Stara gitara', price: 300, city: 'Kraków', owner: 'tomek', createdAt: '2026-09-01', expiresAt: '2026-10-01' },
  { id: 4, title: 'Ręcznik kąpielowy', price: 20, city: 'Kraków', owner: 'kapi', createdAt: '2026-10-30', expiresAt: '2026-11-30' },
];

app.get('/api/ads', (req, res) => {
  const { city, minPrice, maxPrice } = req.query;
  let list = ads.filter(a => a.expiresAt > NOW);
  if (city) list = list.filter(a => a.city === city);
  if (minPrice) list = list.filter(a => a.price >= Number(minPrice));
  if (maxPrice) list = list.filter(a => a.price <= Number(maxPrice));
  res.json(list.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt)));
});
app.delete('/api/ads/:id', (req, res) => {
  const ad = ads.find(a => a.id === Number(req.params.id));
  if (!ad) return res.status(404).json({ error: 'Nie znaleziono' });
  if (ad.owner !== req.get('x-user')) return res.status(403).json({ error: 'To nie Twoje ogłoszenie' });
  ads = ads.filter(a => a !== ad);
  res.sendStatus(204);
});

app.listen(3000);`, "const ids = r => (r.json || []).map(a => a.id).join(','); const a = await api.get('/api/ads'); if (ids(a) !== '4,2,1') return '«Aktywne od najnowszego: 4, 2, 1 (3 wygasło)|Active newest first: 4, 2, 1 (3 has expired)»'; const b = await api.get('/api/ads?city=Kraków&maxPrice=500'); if (ids(b) !== '4') return '«Kraków, max 500: tylko 4|Kraków, max 500: only 4»'; const c = await api.get('/api/ads?minPrice=50'); if (ids(c) !== '2,1') return '«min 50: 2, 1|min 50: 2, 1»'; const d1 = await api.del('/api/ads/1', { headers: { 'X-User': 'kapi' } }); if (d1.status !== 403 || d1.json?.error !== 'To nie Twoje ogłoszenie') return '«Kapi usuwa ogłoszenie Oli → 403|Kapi deletes Ola\\'s ad → 403»'; const d2 = await api.del('/api/ads/1', { headers: { 'X-User': 'ola' } }); if (d2.status !== 204) return '«Ola usuwa swoje → 204|Ola deletes her own → 204»'; const d3 = await api.del('/api/ads/1', { headers: { 'X-User': 'ola' } }); if (d3.status !== 404) return '«Ponownie → 404|Again → 404»'; const e = await api.get('/api/ads'); if (ids(e) !== '4,2') return '«Po usunięciu: 4, 2|After deleting: 4, 2»';", T('filter(a => a.expiresAt > NOW) i kolejne filtry; sortowanie localeCompare po createdAt malejąco; w DELETE porównaj ad.owner z req.get("x-user").', 'filter(a => a.expiresAt > NOW) and further filters; sorting with localeCompare by createdAt descending; in DELETE compare ad.owner with req.get("x-user").')),
        RC(2, T('<b>Blog</b> – komentarze z walidacją: pod wpisem formularz z polami <code>nick</code> i <code>treść</code> (<code>&lt;textarea&gt;</code>) i przyciskiem <code>Dodaj komentarz</code>. Komentarz trafia do listy <code>&lt;li&gt;NICK: TREŚĆ&lt;/li&gt;</code> (najnowszy na górze), a licznik w <code>&lt;h3&gt;Komentarze (N)&lt;/h3&gt;</code> rośnie. Walidacja: nick min. 2 znaki, treść 3–200 znaków, a treść z zakazanymi słowami z <code>BANNED</code> jest odrzucana (komunikaty w <code>&lt;p className="error"&gt;</code>: <code>Nick za krótki</code>, <code>Treść: 3–200 znaków</code>, <code>Bez brzydkich słów!</code> – tylko pierwszy błąd).', '<b>A blog</b> – comments with validation: under the post a form with the fields <code>nick</code> and <code>treść</code> (a <code>&lt;textarea&gt;</code>) and an <code>Dodaj komentarz</code> button. A comment goes into the list <code>&lt;li&gt;NICK: TEXT&lt;/li&gt;</code> (newest on top), and the counter in <code>&lt;h3&gt;Komentarze (N)&lt;/h3&gt;</code> grows. Validation: nick at least 2 characters, text 3–200 characters, and text containing banned words from <code>BANNED</code> is rejected (messages in <code>&lt;p className="error"&gt;</code>: <code>Nick za krótki</code>, <code>Treść: 3–200 znaków</code>, <code>Bez brzydkich słów!</code> – only the first error).'),
          c`import { useState } from 'react';

const BANNED = ['głupi', 'spam'];

export default function App() {
  return (
    <article>
      <h2>Gorące źródła</h2>
      <h3>Komentarze (0)</h3>
      <form>
        <input name="nick" placeholder="nick" />
        <textarea name="treść" placeholder="treść" />
        <button>Dodaj komentarz</button>
      </form>
      <ul></ul>
    </article>
  );
}
`, c`import { useState } from 'react';

const BANNED = ['głupi', 'spam'];

function validate(nick, text) {
  if (nick.trim().length < 2) return 'Nick za krótki';
  const t = text.trim();
  if (t.length < 3 || t.length > 200) return 'Treść: 3–200 znaków';
  if (BANNED.some(w => t.toLowerCase().includes(w))) return 'Bez brzydkich słów!';
  return '';
}

export default function App() {
  const [comments, setComments] = useState([]);
  const [nick, setNick] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  function submit(e) {
    e.preventDefault();
    const err = validate(nick, text);
    setError(err);
    if (err) return;
    setComments([{ id: Date.now() + comments.length, nick: nick.trim(), text: text.trim() }, ...comments]);
    setText('');
  }
  return (
    <article>
      <h2>Gorące źródła</h2>
      <h3>Komentarze ({comments.length})</h3>
      <form onSubmit={submit}>
        <input name="nick" placeholder="nick" value={nick} onChange={e => setNick(e.target.value)} />
        <textarea name="treść" placeholder="treść" value={text} onChange={e => setText(e.target.value)} />
        <button>Dodaj komentarz</button>
        {error && <p className="error">{error}</p>}
      </form>
      <ul>{comments.map(c => <li key={c.id}>{c.nick}: {c.text}</li>)}</ul>
    </article>
  );
}`, "const send = async (n, t) => { await ui.type('input[name=nick]', n); await ui.type('textarea', t); await ui.click('Dodaj komentarz'); }; const err = () => ui.text('p.error'); await send('K', 'Super!'); if (sess.reloads) return '«e.preventDefault()|e.preventDefault()»'; if (err() !== 'Nick za krótki') return '«Nick K → Nick za krótki|Nick K → Nick za krótki»'; await send('Kapi', 'ok'); if (err() !== 'Treść: 3–200 znaków') return '«Treść ok → Treść: 3–200 znaków|Text ok → Treść: 3–200 znaków»'; await send('Kapi', 'To jest SPAM'); if (err() !== 'Bez brzydkich słów!') return '«SPAM → Bez brzydkich słów!|SPAM → Bez brzydkich słów!»'; await send('Kapi', 'Super wpis!'); await send('Ola', 'Też tam byłam 🙂'); if (ui.has('p.error')) return '«Po poprawnym komentarzu błąd znika|After a valid comment the error disappears»'; if (ui.qa('li').map(l => ui.norm(l.textContent)).join('|') !== 'Ola: Też tam byłam 🙂|Kapi: Super wpis!') return '«Najnowszy na górze: Ola, potem Kapi|Newest on top: Ola, then Kapi»'; if (ui.text('h3') !== 'Komentarze (2)') return '«Komentarze (2)|Komentarze (2)»';", T('Funkcja validate(nick, text) zwraca pierwszy błąd albo ""; nowy komentarz dodaj na początek: [nowy, ...comments].', 'A validate(nick, text) function returns the first error or ""; add the new comment at the start: [new, ...comments].')),
        BUG(2, c`function canEdit(user, ad) {
  return user.role === 'admin' || user.login === ad.owner || ad.status === 'active';
}
const ad = { id: 7, owner: 'ola', status: 'active' };
console.log(canEdit({ login: 'ola', role: 'user' }, ad));
console.log(canEdit({ login: 'tomek', role: 'user' }, ad));
console.log(canEdit({ login: 'kapi', role: 'admin' }, ad));`, 1, "return user.role === 'admin' || user.login === ad.owner;", T('Dodatkowy warunek „ogłoszenie aktywne” sprawia, że KAŻDY może edytować każde aktywne ogłoszenie (tomek → true). Uprawnienia: tylko admin albo autor.', 'The extra “the ad is active” condition means ANYONE can edit every active ad (tomek → true). Permissions: only an admin or the author.'), { noerr: true, expect: 'true\nfalse\ntrue' }),
        QZ(3, T('Tablica (feed) w serwisie społecznościowym ma pokazywać wpisy osób, które obserwuje użytkownik. Jakie zapytanie MongoDB jest właściwe, jeśli dokument użytkownika ma tablicę <code>following</code> z id?', 'A social network feed must show posts from people the user follows. Which MongoDB query is right if the user document has a <code>following</code> array of ids?'), ["Post.find({ author: { $in: user.following } }).sort({ createdAt: -1 }).limit(20)", "Post.find({ author: user.following })", "Post.find().filter(user.following)", "User.find({ $in: Post })"], T('$in dopasowuje autora z listy obserwowanych; sortowanie od najnowszego i limit (paginacja) chronią przed pobieraniem tysięcy wpisów.', '$in matches an author from the followed list; sorting newest first and a limit (pagination) protect against fetching thousands of posts.')),
        CODE(3, T('<b>Sklep</b> – czysta funkcja <code>checkout(cart, stock, code)</code> (ceny w groszach). Zwraca <code>{ ok: false, error }</code>, gdy któregoś produktu brakuje w magazynie (<code>Brak: NAZWA</code>, pierwszy brakujący), albo <code>{ ok: true, sum, discount, shipping, total }</code>: rabat <code>KAPI10</code> = 10% (zaokrąglony), <code>MINUS5</code> = 500 gr (nie więcej niż suma), inny kod – 0; dostawa 1299 gr, gratis gdy suma po rabacie ≥ 5000 gr. Program wypisuje wyniki – nie zmieniaj tej części.', '<b>A shop</b> – a pure function <code>checkout(cart, stock, code)</code> (prices in grosze). It returns <code>{ ok: false, error }</code> when some product is out of stock (<code>Brak: NAME</code>, the first missing one), or <code>{ ok: true, sum, discount, shipping, total }</code>: the <code>KAPI10</code> discount = 10% (rounded), <code>MINUS5</code> = 500 gr (no more than the sum), another code – 0; shipping 1299 gr, free when the sum after the discount ≥ 5000 gr. The program prints the results – do not change that part.'),
          c`function checkout(cart, stock, code) {
  // cart: [{ name, price, qty }], stock: { NAZWA: ilość }
}

const stock = { Pomarańcza: 40, Arbuz: 2, 'Kapelusz maga': 0 };
console.log(checkout([{ name: 'Pomarańcza', price: 250, qty: 4 }, { name: 'Arbuz', price: 1200, qty: 1 }], stock, 'KAPI10'));
console.log(checkout([{ name: 'Arbuz', price: 1200, qty: 3 }, { name: 'Pomarańcza', price: 250, qty: 30 }], stock, ''));
console.log(checkout([{ name: 'Pomarańcza', price: 250, qty: 20 }, { name: 'Arbuz', price: 1200, qty: 1 }], stock, 'MINUS5'));
console.log(checkout([{ name: 'Pomarańcza', price: 250, qty: 1 }], stock, 'MINUS5'));
`, c`function checkout(cart, stock, code) {
  const missing = cart.find(i => (stock[i.name] ?? 0) < i.qty);
  if (missing) return { ok: false, error: 'Brak: ' + missing.name };
  const sum = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = code === 'KAPI10' ? Math.round(sum * 0.1) : code === 'MINUS5' ? Math.min(500, sum) : 0;
  const shipping = sum - discount >= 5000 ? 0 : 1299;
  return { ok: true, sum, discount, shipping, total: sum - discount + shipping };
}

const stock = { Pomarańcza: 40, Arbuz: 2, 'Kapelusz maga': 0 };
console.log(checkout([{ name: 'Pomarańcza', price: 250, qty: 4 }, { name: 'Arbuz', price: 1200, qty: 1 }], stock, 'KAPI10'));
console.log(checkout([{ name: 'Arbuz', price: 1200, qty: 3 }, { name: 'Pomarańcza', price: 250, qty: 30 }], stock, ''));
console.log(checkout([{ name: 'Pomarańcza', price: 250, qty: 20 }, { name: 'Arbuz', price: 1200, qty: 1 }], stock, 'MINUS5'));
console.log(checkout([{ name: 'Pomarańcza', price: 250, qty: 1 }], stock, 'MINUS5'));
`, [{ o: "{ ok: true, sum: 2200, discount: 220, shipping: 1299, total: 3279 }\n{ ok: false, error: 'Brak: Arbuz' }\n{ ok: true, sum: 6200, discount: 500, shipping: 0, total: 5700 }\n{ ok: true, sum: 250, discount: 250, shipping: 1299, total: 1299 }" }], T('Najpierw sprawdź magazyn (find), potem suma, rabat (Math.round / Math.min), dostawa i total.', 'First check the stock (find), then the sum, the discount (Math.round / Math.min), shipping and the total.')),
        QZ(3, T('Projektujesz serwis ogłoszeń z kategoriami (auto: przebieg, rok; mieszkanie: metraż, pokoje). Które podejście do formularza jest najlepsze?', 'You are designing an ads site with categories (car: mileage, year; flat: area, rooms). Which form approach is best?'), [T('Konfiguracja pól dla każdej kategorii (tablica opisów) + formularz dynamiczny generowany z niej i ta sama konfiguracja do walidacji na serwerze', 'A field config per category (an array of descriptions) + a dynamic form generated from it, and the same config for validation on the server'), T('Osobny, ręcznie pisany formularz dla każdej kategorii bez walidacji', 'A separate hand-written form for every category without validation'), T('Jedno pole tekstowe „opis” na wszystko', 'One “description” text field for everything'), T('Walidacja tylko w przeglądarce', 'Validation only in the browser')], T('Wspólna konfiguracja unika powielania i rozjazdu reguł między klientem a serwerem.', 'A shared config avoids duplication and rules drifting apart between client and server.')),
      ]
    }
  ]
});
