// Dział 7: Komponenty i właściwości (props)
CH({
  id: 'props', icon: { mage: '🧪', rogue: '🎁', cleric: '🤲' },
  name: { neutral: 'ComponentsAndProps', mage: T('Księga Składników Mikstur', 'Tome of Potion Ingredients'), rogue: T('Kryjówka Przekazanych Paczek', 'Hideout of Passed Parcels'), cleric: T('Świątynia Darów', 'Temple of Gifts') },
  topic: T('props, destrukturyzacja i wartości domyślne, children i kompozycja, obsługa zdarzeń, przekazywanie funkcji w propsach', 'props, destructuring and default values, children and composition, event handling, passing functions in props'),
  outcomes: T('Buduje interfejs z wielokrotnie używanych komponentów: przekazuje dane przez props i children, obsługuje zdarzenia użytkownika i przekazuje funkcje do komponentów potomnych (3.1, 3.3).', 'Builds an interface from reusable components: passes data through props and children, handles user events and passes functions to child components (3.1, 3.3).'),
  lessons: [
    {
      id: 'props', title: T('Właściwości (props)', 'Properties (props)'),
      theory: T(`<p><b>Props</b> to dane przekazywane do komponentu – jak argumenty funkcji. Zapisujemy je jak atrybuty HTML, a komponent dostaje je w <b>jednym obiekcie</b>:</p>
<pre>function Card(props) {
  return <h2>{props.title} – {props.price} zł</h2>;
}
<Card title="Pomarańcza" price={2.5} /></pre>
<p>Zwykle od razu je <b>destrukturyzujemy</b>, także z wartościami domyślnymi:</p>
<pre>function Card({ title, price, currency = 'zł', onSale = false }) { … }</pre>
<ul><li>teksty podajemy w cudzysłowie (<code>title="Kapi"</code>), a wszystko inne w klamrach: liczby, <code>true/false</code>, tablice, obiekty, funkcje (<code>price={2.5}</code>),</li>
<li>samo <code>onSale</code> bez wartości oznacza <code>onSale={true}</code>,</li>
<li>props są <b>tylko do odczytu</b> – komponent nie zmienia otrzymanych propsów,</li>
<li>wszystkie pola obiektu przekażesz naraz spreadem: <code>&lt;Card {...product} /&gt;</code>.</li></ul>
<p>Dane płyną <b>z góry na dół</b>: rodzic decyduje, co dostaje dziecko.</p>`,
      `<p><b>Props</b> are data passed to a component – like function arguments. They are written like HTML attributes, and the component receives them in <b>one object</b>:</p>
<pre>function Card(props) {
  return <h2>{props.title} – {props.price} zł</h2>;
}
<Card title="Orange" price={2.5} /></pre>
<p>We usually <b>destructure</b> them right away, also with default values:</p>
<pre>function Card({ title, price, currency = 'zł', onSale = false }) { … }</pre>
<ul><li>strings go in quotes (<code>title="Kapi"</code>), everything else in braces: numbers, <code>true/false</code>, arrays, objects, functions (<code>price={2.5}</code>),</li>
<li>a bare <code>onSale</code> without a value means <code>onSale={true}</code>,</li>
<li>props are <b>read-only</b> – a component does not change the props it gets,</li>
<li>you can pass all fields of an object at once with spread: <code>&lt;Card {...product} /&gt;</code>.</li></ul>
<p>Data flows <b>top-down</b>: the parent decides what the child gets.</p>`),
      ex: [
        RX(c`function Card({ title, price, currency = 'zł', onSale }) {
  return (
    <div style={{ border: '1px solid #ccc', padding: 8, margin: 4, borderRadius: 8 }}>
      <h3>{title} {onSale && '🔥'}</h3>
      <p>{price.toFixed(2)} {currency}</p>
    </div>
  );
}
const map = { title: 'Mapa skarbów', price: 15, currency: 'EUR' };
export default function App() {
  return (
    <div>
      <Card title="Pomarańcza" price={2.5} onSale />
      <Card title="Kapelusz maga" price={49.99} />
      <Card {...map} />
    </div>
  );
}`, T('Ten sam komponent Card z różnymi propsami: wartość domyślna waluty, flaga onSale i spread obiektu.', 'The same Card component with different props: a default currency, an onSale flag and object spread.'), { scene: { s: 'tree', root: ['App', null, [['Card', 'title="Pomarańcza" price={2.5} onSale', []], ['Card', 'title="Kapelusz maga" price={49.99}', []], ['Card', '{...map}', []]]] } }),
      ],
      tasks: [
        UIQ(1, c`function Hello({ name }) {
  return <p>Cześć, {name}!</p>;
}
export default function App() {
  return (
    <div>
      <Hello name="Kapi" />
      <Hello name="Ola" />
    </div>
  );
}`, ['Cześć, Kapi!Cześć, Ola!', 'Cześć, name!Cześć, name!', 'Cześć, Kapi!', 'Cześć, !Cześć, !'], T('Każde użycie komponentu dostaje własne propsy.', 'Every use of the component gets its own props.')),
        FILL(1, T('Uzupełnij, aby przekazać do <code>Price</code> <b>liczbę</b> 9.99 (nie tekst).', 'Fill in to pass the <b>number</b> 9.99 (not text) to <code>Price</code>.'), c`function Price({ value }) {
  return <b>{(value * 2).toFixed(2)}</b>;
}
export default function App() {
  return <Price value=___ />;
}`, [['{9.99}']], T('Liczby, wartości logiczne, tablice i obiekty przekazujemy w klamrach.', 'Numbers, booleans, arrays and objects are passed in braces.'), { kind: 'react', check: "if (ui.text() !== '19.98') return 'Zły wynik';" }),
        QZ(1, T('Jak komponent <code>function Avatar(props)</code> odczyta prop <code>size</code>?', 'How does the component <code>function Avatar(props)</code> read the <code>size</code> prop?'), ['props.size', 'this.size', 'Avatar.size', 'size()'], T('Wszystkie propsy są polami jednego obiektu – pierwszego parametru funkcji.', 'All props are fields of one object – the first parameter of the function.')),
        UIQ(1, c`function Tag({ label, color = 'gray' }) {
  return <span>[{label}:{color}]</span>;
}
export default function App() {
  return (
    <p>
      <Tag label="nowe" color="green" />
      <Tag label="stare" />
    </p>
  );
}`, ['[nowe:green][stare:gray]', '[nowe:green][stare:]', '[nowe:green][stare:undefined]', '[nowe:gray][stare:gray]'], T('Wartość domyślna w destrukturyzacji działa, gdy prop nie został przekazany.', 'The default value in destructuring is used when the prop was not passed.')),
        RC(1, T('Napisz komponent <code>Product</code> z propsami <code>name</code> i <code>price</code>, który zwraca <code>&lt;li&gt;NAZWA: CENA zł&lt;/li&gt;</code>. W <code>App</code> wyświetl w <code>&lt;ul&gt;</code> dwa produkty: <code>Kiwi</code> za 3 i <code>Mango</code> za 7.', 'Write a <code>Product</code> component with the props <code>name</code> and <code>price</code> that returns <code>&lt;li&gt;NAME: PRICE zł&lt;/li&gt;</code>. In <code>App</code> show two products in a <code>&lt;ul&gt;</code>: <code>Kiwi</code> for 3 and <code>Mango</code> for 7.'),
          c`function Product() {

}

export default function App() {
  return <ul></ul>;
}
`, c`function Product({ name, price }) {
  return <li>{name}: {price} zł</li>;
}

export default function App() {
  return (
    <ul>
      <Product name="Kiwi" price={3} />
      <Product name="Mango" price={7} />
    </ul>
  );
}`, "const li = ui.qa('li').map(x => ui.norm(x.textContent)); if (li.join('|') !== 'Kiwi: 3 zł|Mango: 7 zł') return '«Lista ma zawierać: Kiwi: 3 zł, Mango: 7 zł|The list must contain: Kiwi: 3 zł, Mango: 7 zł»'; if ((src.match(/<Product\\b/g) || []).length < 2) return '«Użyj komponentu <Product … /> dwa razy|Use the <Product … /> component twice»';", T('function Product({ name, price }) { return <li>{name}: {price} zł</li>; }', 'function Product({ name, price }) { return <li>{name}: {price} zł</li>; }')),
        UIQ(2, c`function Info({ visible, count }) {
  return <p>{String(visible)} {typeof count}</p>;
}
export default function App() {
  return <Info visible count="5" />;
}`, ['true string', 'undefined string', 'true number', 'visible string'], T('Sam prop bez wartości to true. "5" w cudzysłowie to tekst – liczba wymaga {5}.', 'A prop without a value is true. "5" in quotes is a string – a number needs {5}.')),
        BUG(2, c`function Score({ points }) {
  points = points + 10;
  return <b>{points}</b>;
}
export default function App() {
  return <Score points="5" />;
}`, 5, 'return <Score points={5} />;', T('Prop przekazany w cudzysłowie to tekst "5", więc + skleja: "510". Liczbę przekazujemy w klamrach: points={5}. (Lepiej też nie nadpisywać propsów: const total = points + 10.)', 'A prop in quotes is the string "5", so + joins: "510". Pass a number in braces: points={5}. (Better also not to overwrite props: const total = points + 10.)'), { kind: 'react', noerr: true, expect: '15' }),
        RC(2, T('Komponent <code>UserCard</code> ma propsy <code>user</code> (obiekt <code>{ name, age }</code>) i <code>highlight</code> (domyślnie <code>false</code>). Zwraca <code>&lt;div&gt;</code> z tekstem <code>IMIĘ (WIEK)</code>; gdy <code>highlight</code> – div ma klasę <code>hl</code>. W <code>App</code> pokaż dwie karty z tablicy <code>users</code> (pierwsza wyróżniona), używając <code>map</code>.', 'The <code>UserCard</code> component has the props <code>user</code> (an object <code>{ name, age }</code>) and <code>highlight</code> (default <code>false</code>). It returns a <code>&lt;div&gt;</code> with the text <code>NAME (AGE)</code>; when <code>highlight</code> – the div has the class <code>hl</code>. In <code>App</code> show two cards from the <code>users</code> array (the first highlighted) using <code>map</code>.'),
          c`const users = [{ id: 1, name: 'Kapi', age: 5 }, { id: 2, name: 'Ola', age: 17 }];

function UserCard() {

}

export default function App() {
  return <section></section>;
}
`, c`const users = [{ id: 1, name: 'Kapi', age: 5 }, { id: 2, name: 'Ola', age: 17 }];

function UserCard({ user, highlight = false }) {
  return <div className={highlight ? 'hl' : undefined}>{user.name} ({user.age})</div>;
}

export default function App() {
  return (
    <section>
      {users.map((u, i) => <UserCard key={u.id} user={u} highlight={i === 0} />)}
    </section>
  );
}`, "const d = ui.qa('section > div'); if (d.length !== 2) return '«Mają być 2 karty (div)|There must be 2 cards (div)»'; if (ui.norm(d[0].textContent) !== 'Kapi (5)' || ui.norm(d[1].textContent) !== 'Ola (17)') return '«Teksty kart: Kapi (5), Ola (17)|Card texts: Kapi (5), Ola (17)»'; if (!d[0].classList.contains('hl') || d[1].classList.contains('hl')) return '«Tylko pierwsza karta ma klasę hl|Only the first card has the class hl»'; if (!/\\.map\\(/.test(src)) return '«Użyj map|Use map»';", T('users.map((u, i) => <UserCard key={u.id} user={u} highlight={i === 0} />)', 'users.map((u, i) => <UserCard key={u.id} user={u} highlight={i === 0} />)')),
        FILL(2, T('Uzupełnij, aby przekazać do <code>Card</code> wszystkie pola obiektu <code>product</code> jako osobne propsy.', 'Fill in to pass all fields of the <code>product</code> object to <code>Card</code> as separate props.'), c`function Card({ name, price }) {
  return <p>{name} {price}</p>;
}
const product = { name: 'Kiwi', price: 3 };
export default function App() {
  return <Card {___} />;
}`, ['...product'], T('{...product} rozkłada obiekt na propsy name i price.', '{...product} spreads the object into the props name and price.'), { kind: 'react', check: "if (ui.text() !== 'Kiwi 3') return 'Zły wynik';" }),
        QZ(2, T('Dlaczego komponent nie powinien zmieniać swoich propsów?', 'Why shouldn\'t a component change its props?'), [T('Props należą do rodzica – zmiany i tak by zniknęły i łamią przepływ danych z góry na dół', 'Props belong to the parent – changes would be lost anyway and they break the top-down data flow'), T('Bo props są zawsze tekstem', 'Because props are always strings'), T('Bo React wtedy przeładowuje stronę', 'Because React then reloads the page'), T('Bo props można zmieniać tylko w CSS', 'Because props can be changed only in CSS')], T('Komponent ma być jak czysta funkcja względem propsów. Dane, które się zmieniają, trzymamy w stanie (useState) – o tym w następnym dziale.', 'A component should be like a pure function of its props. Data that changes lives in state (useState) – see the next chapter.')),
        UIQ(3, c`function Row({ label, ...rest }) {
  return <p>{label}: {Object.keys(rest).join(',')}</p>;
}
export default function App() {
  return <Row label="Kapi" age={5} city="Gdańsk" key="x" />;
}`, ['Kapi: age,city', 'Kapi: age,city,key', 'Kapi: label,age,city', 'Kapi: '], T('...rest zbiera pozostałe propsy. key nie jest propem – React go zabiera.', '...rest collects the remaining props. key is not a prop – React takes it.')),
        RC(3, T('Napisz komponent <code>Stars</code> z propsami <code>value</code> (0–5) i <code>max</code> (domyślnie 5). Wyświetla <code>&lt;span title="value/max"&gt;</code> z <code>value</code> pełnymi gwiazdkami ★ i resztą pustych ☆, np. dla 3: <code>★★★☆☆</code>. Wartości spoza zakresu przytnij (np. 7 → 5, -1 → 0).', 'Write a <code>Stars</code> component with the props <code>value</code> (0–5) and <code>max</code> (default 5). It shows a <code>&lt;span title="value/max"&gt;</code> with <code>value</code> full stars ★ and the rest empty ☆, e.g. for 3: <code>★★★☆☆</code>. Clamp values out of range (e.g. 7 → 5, -1 → 0).'),
          c`function Stars() {

}

export default function App() {
  return (
    <div>
      <Stars value={3} />
      <Stars value={7} />
      <Stars value={-1} max={3} />
    </div>
  );
}
`, c`function Stars({ value, max = 5 }) {
  const v = Math.min(max, Math.max(0, value));
  return <span title={v + '/' + max}>{'★'.repeat(v) + '☆'.repeat(max - v)}</span>;
}

export default function App() {
  return (
    <div>
      <Stars value={3} />
      <Stars value={7} />
      <Stars value={-1} max={3} />
    </div>
  );
}`, "const s = ui.qa('span'); if (s.length !== 3) return '«Mają być 3 elementy span|There must be 3 span elements»'; const t = s.map(x => ui.norm(x.textContent) + '@' + x.getAttribute('title')).join('|'); if (t !== '★★★☆☆@3/5|★★★★★@5/5|☆☆☆@0/3') return '«Oczekiwano: ★★★☆☆ (3/5), ★★★★★ (5/5), ☆☆☆ (0/3)|Expected: ★★★☆☆ (3/5), ★★★★★ (5/5), ☆☆☆ (0/3)»';", T('Przytnij: const v = Math.min(max, Math.max(0, value)); potem "★".repeat(v) + "☆".repeat(max - v).', 'Clamp: const v = Math.min(max, Math.max(0, value)); then "★".repeat(v) + "☆".repeat(max - v).')),
        BUG(3, c`function Greeting({ name }) {
  return <h1>Cześć, {name}!</h1>;
}
export default function App() {
  const user = { name: 'Kapi' };
  return <Greeting name={user} />;
}`, 5, 'return <Greeting name={user.name} />;', T('Do name trafił cały obiekt user, a obiektu nie da się wyświetlić w JSX: Objects are not valid as a React child (found: object with keys {name}). Przekaż user.name.', 'The whole user object went into name, and an object cannot be shown in JSX: Objects are not valid as a React child (found: object with keys {name}). Pass user.name.'), { kind: 'react', cause: true }),
      ]
    },
    {
      id: 'children', title: T('children i kompozycja', 'children and composition'),
      theory: T(`<p>To, co wpiszemy <b>między</b> znacznikiem otwierającym i zamykającym komponentu, trafia do specjalnego propsa <code>children</code>:</p>
<pre>function Card({ title, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}
<Card title="Kapi">
  <p>Lubi pomarańcze.</p>
  <button>Głaszcz</button>
</Card></pre>
<p>To podstawa <b>kompozycji</b>: zamiast wielkich komponentów z mnóstwem propsów składamy małe „pudełka” – <code>Layout</code>, <code>Card</code>, <code>Modal</code>, <code>Sidebar</code> – które opakowują dowolną treść.</p>
<p>Komponent albo element można też przekazać w zwykłym propsie, np. <code>&lt;Panel header={&lt;h2&gt;Menu&lt;/h2&gt;} /&gt;</code> albo <code>icon={&lt;Star /&gt;}</code>.</p>`,
      `<p>Whatever we write <b>between</b> the opening and closing tag of a component goes into a special prop called <code>children</code>:</p>
<pre>function Card({ title, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {children}
    </div>
  );
}
<Card title="Kapi">
  <p>Likes oranges.</p>
  <button>Pet</button>
</Card></pre>
<p>This is the basis of <b>composition</b>: instead of huge components with lots of props we put together small “boxes” – <code>Layout</code>, <code>Card</code>, <code>Modal</code>, <code>Sidebar</code> – that wrap any content.</p>
<p>A component or an element can also be passed in an ordinary prop, e.g. <code>&lt;Panel header={&lt;h2&gt;Menu&lt;/h2&gt;} /&gt;</code> or <code>icon={&lt;Star /&gt;}</code>.</p>`),
      ex: [
        RX({ 'App.jsx': c`import Layout from './Layout.jsx';
import Card from './Card.jsx';

export default function App() {
  return (
    <Layout title="Sklep Kapi">
      <Card title="Pomarańcza" icon="🍊">
        <p>Słodka i soczysta.</p>
      </Card>
      <Card title="Kapelusz maga" icon="🎩">
        <p>Zwiększa moc zaklęć o 10%.</p>
        <button>Kup</button>
      </Card>
    </Layout>
  );
}`, 'Layout.jsx': c`export default function Layout({ title, children }) {
  return (
    <div>
      <header style={{ background: '#20232a', color: '#61dafb', padding: 8 }}>{title}</header>
      <main style={{ display: 'flex', gap: 8, padding: 8 }}>{children}</main>
      <footer>© 2026 CappySoft.pl</footer>
    </div>
  );
}`, 'Card.jsx': c`export default function Card({ title, icon, children }) {
  return (
    <div style={{ border: '1px solid #ccc', borderRadius: 8, padding: 8 }}>
      <h3>{icon} {title}</h3>
      {children}
    </div>
  );
}` }, T('Layout i Card opakowują treść przekazaną przez children.', 'Layout and Card wrap the content passed through children.')),
      ],
      tasks: [
        UIQ(1, c`function Box({ children }) {
  return <div>[{children}]</div>;
}
export default function App() {
  return <Box>Kapi</Box>;
}`, ['[Kapi]', 'Kapi', '[]', '[children]'], T('Treść między <Box> a </Box> trafia do children.', 'The content between <Box> and </Box> goes into children.')),
        FILL(1, T('Uzupełnij, aby karta wyświetlała przekazaną treść.', 'Fill in so that the card shows the passed content.'), c`function Card({ ___ }) {
  return <div className="card">{children}</div>;
}
export default function App() {
  return <Card><p>Treść</p></Card>;
}`, ['children'], T('Treść spomiędzy znaczników dostajemy w propsie children.', 'The content between the tags arrives in the children prop.'), { kind: 'react', check: "if (ui.html() !== '<div class=\"card\"><p>Treść</p></div>') return 'Zły wynik';" }),
        QZ(1, T('Co trafia do <code>children</code> komponentu?', 'What goes into a component\'s <code>children</code>?'), [T('To, co jest między znacznikiem otwierającym i zamykającym komponentu', 'What is between the opening and closing tag of the component'), T('Lista komponentów potomnych w całej aplikacji', 'A list of child components in the whole app'), T('Wszystkie propsy', 'All props'), T('Komponenty zaimportowane w pliku', 'Components imported in the file')], T('children to specjalny prop z zawartością elementu.', 'children is a special prop with the element\'s content.')),
        RC(1, T('Napisz komponent <code>Alert</code>, który owija <code>children</code> w <code>&lt;div className="alert"&gt;</code> i dodaje przed nimi <code>⚠️ </code>. W <code>App</code> użyj go z tekstem <code>Brak pomarańczy!</code>.', 'Write an <code>Alert</code> component that wraps <code>children</code> in <code>&lt;div className="alert"&gt;</code> and puts <code>⚠️ </code> before them. In <code>App</code> use it with the text <code>Brak pomarańczy!</code>.'),
          c`function Alert() {

}

export default function App() {
  return <Alert></Alert>;
}
`, c`function Alert({ children }) {
  return <div className="alert">⚠️ {children}</div>;
}

export default function App() {
  return <Alert>Brak pomarańczy!</Alert>;
}`, "const d = ui.q('div.alert'); if (!d) return '«Brak div.alert|No div.alert»'; if (ui.norm(d.textContent) !== '⚠️ Brak pomarańczy!') return '«Tekst: ⚠️ Brak pomarańczy!|Text: ⚠️ Brak pomarańczy!»'; if (!/children/.test(src)) return '«Użyj children|Use children»';", T('function Alert({ children }) { return <div className="alert">⚠️ {children}</div>; }', 'function Alert({ children }) { return <div className="alert">⚠️ {children}</div>; }')),
        UIQ(1, c`function Section({ title, children }) {
  return (
    <section>
      <h4>{title}</h4>
      {children}
    </section>
  );
}
export default function App() {
  return (
    <Section title="Menu">
      <span>Pizza</span>
      <span>Pasta</span>
    </Section>
  );
}`, ['MenuPizzaPasta', 'PizzaPastaMenu', 'Menu', 'Section'], T('Najpierw h4 z tytułem, potem children – dwa elementy span.', 'First the h4 with the title, then children – two span elements.')),
        UIQ(2, c`function Panel({ header, footer, children }) {
  return (
    <div>
      {header}
      <main>{children}</main>
      {footer ?? <small>–</small>}
    </div>
  );
}
export default function App() {
  return <Panel header={<h3>Ustawienia</h3>}>Dźwięk: wł.</Panel>;
}`, ['UstawieniaDźwięk: wł.–', 'UstawieniaDźwięk: wł.', 'Dźwięk: wł.', 'headerDźwięk: wł.footer'], T('Element JSX można przekazać w zwykłym propsie (header). Brak footer → ?? podstawia <small>–</small>.', 'A JSX element can be passed in an ordinary prop (header). No footer → ?? puts <small>–</small>.')),
        RC(2, T('Zbuduj komponent <code>Layout</code> z propsami <code>title</code> i <code>children</code>: zwraca <code>&lt;div&gt;</code> z <code>&lt;header&gt;</code> (tytuł), <code>&lt;main&gt;</code> (children) i <code>&lt;footer&gt;© Kapi&lt;/footer&gt;</code>. W <code>App</code> użyj go z tytułem <code>Blog</code> i dwoma akapitami.', 'Build a <code>Layout</code> component with the props <code>title</code> and <code>children</code>: it returns a <code>&lt;div&gt;</code> with a <code>&lt;header&gt;</code> (the title), a <code>&lt;main&gt;</code> (children) and <code>&lt;footer&gt;© Kapi&lt;/footer&gt;</code>. In <code>App</code> use it with the title <code>Blog</code> and two paragraphs.'),
          c`function Layout() {

}

export default function App() {
  return <Layout />;
}
`, c`function Layout({ title, children }) {
  return (
    <div>
      <header>{title}</header>
      <main>{children}</main>
      <footer>© Kapi</footer>
    </div>
  );
}

export default function App() {
  return (
    <Layout title="Blog">
      <p>Wpis 1</p>
      <p>Wpis 2</p>
    </Layout>
  );
}`, "if (ui.text('header') !== 'Blog') return '«header ma zawierać Blog|header must contain Blog»'; if (ui.count('main p') !== 2) return '«W main mają być 2 akapity (children)|main must contain 2 paragraphs (children)»'; if (ui.text('footer') !== '© Kapi') return '«footer: © Kapi»'; const div = ui.q('#root > div'); if (!div || div.children.map(x => x.localName).join() !== 'header,main,footer') return '«Kolejność: header, main, footer w jednym div|Order: header, main, footer in one div»';", T('W Layout: <main>{children}</main>; w App: <Layout title="Blog"><p>…</p><p>…</p></Layout>.', 'In Layout: <main>{children}</main>; in App: <Layout title="Blog"><p>…</p><p>…</p></Layout>.')),
        BUG(2, c`function Card({ title, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
    </div>
  );
}
export default function App() {
  return <Card title="Kapi"><p>Kocha pomarańcze</p></Card>;
}`, 3, '<h3>{title}</h3>{children}', T('Card odbiera children, ale nigdzie ich nie wyświetla, więc akapit „Kocha pomarańcze” znika. Wstaw {children} do JSX.', 'Card receives children but never renders them, so the paragraph “Kocha pomarańcze” disappears. Put {children} into the JSX.'), { kind: 'react', noerr: true, expect: 'KapiKocha pomarańcze' }),
        LOOK(2, T('Odtwórz wygląd: komponent <code>Modal</code> z tytułem i treścią w <code>children</code> – <code>&lt;div className="modal"&gt;</code>, w nim <code>&lt;h2&gt;</code>, potem treść, a na końcu przycisk <code>Zamknij</code>. Użyj go z treścią: akapit i lista dwóch punktów.', 'Rebuild the look: a <code>Modal</code> component with a title and content in <code>children</code> – <code>&lt;div className="modal"&gt;</code> with an <code>&lt;h2&gt;</code>, then the content, and finally a <code>Zamknij</code> button. Use it with the content: a paragraph and a list of two points.'),
          c`function Modal({ title, children }) {
  return <div className="modal"></div>;
}

export default function App() {
  return <Modal title="Zasady gry"></Modal>;
}
`, c`function Modal({ title, children }) {
  return (
    <div className="modal">
      <h2>{title}</h2>
      {children}
      <button>Zamknij</button>
    </div>
  );
}

export default function App() {
  return (
    <Modal title="Zasady gry">
      <p>Zbieraj pomarańcze i unikaj krokodyli.</p>
      <ul>
        <li>Pomarańcza: +1 pkt</li>
        <li>Krokodyl: koniec gry</li>
      </ul>
    </Modal>
  );
}`, T('Modal zwraca h2, potem {children}, potem button. Treść (p i ul) wpisz między <Modal> a </Modal>.', 'Modal returns the h2, then {children}, then the button. Put the content (p and ul) between <Modal> and </Modal>.')),
        QZ(2, T('Co jest główną zaletą kompozycji przez <code>children</code>?', 'What is the main advantage of composition with <code>children</code>?'), [T('Ten sam komponent-opakowanie (Card, Layout) pasuje do dowolnej treści', 'The same wrapper component (Card, Layout) fits any content'), T('Aplikacja działa bez JavaScriptu', 'The app works without JavaScript'), T('Nie trzeba importować komponentów', 'You do not have to import components'), T('Komponenty stają się szybsze', 'Components become faster')], T('Opakowanie dba o wygląd i układ, a o treści decyduje miejsce użycia.', 'The wrapper takes care of the look and layout, while the place of use decides the content.')),
        UIQ(3, c`function List({ items, renderItem }) {
  return <ul>{items.map((it, i) => <li key={i}>{renderItem(it)}</li>)}</ul>;
}
export default function App() {
  return <List items={[2, 3]} renderItem={n => <b>{n * n}</b>} />;
}`, ['49', '23', '2,3', 'renderItem'], T('Komponent może dostać funkcję, która mówi, jak narysować element (wzorzec „render prop”).', 'A component can receive a function that says how to draw an item (the “render prop” pattern).')),
        RC(3, T('Napisz komponent <code>Tabs</code>, który dostaje <code>labels</code> (tablica tekstów), <code>active</code> (indeks) i <code>children</code>. Rysuje <code>&lt;nav&gt;</code> z przyciskami (aktywny ma klasę <code>on</code>), a pod spodem <code>&lt;div className="panel"&gt;</code> z <b>tylko jednym</b> dzieckiem – tym o indeksie <code>active</code>. Wskazówka: <code>React.Children.toArray(children)</code>.', 'Write a <code>Tabs</code> component that gets <code>labels</code> (an array of strings), <code>active</code> (an index) and <code>children</code>. It draws a <code>&lt;nav&gt;</code> with buttons (the active one has the class <code>on</code>), and below a <code>&lt;div className="panel"&gt;</code> with <b>only one</b> child – the one at index <code>active</code>. Hint: <code>React.Children.toArray(children)</code>.'),
          c`import React from 'react';

function Tabs({ labels, active = 0, children }) {

}

export default function App() {
  return (
    <Tabs labels={['Opis', 'Opinie', 'Dostawa']} active={1}>
      <p>Kapelusz maga z gwiazdkami.</p>
      <p>⭐⭐⭐⭐⭐ Super!</p>
      <p>Wysyłka w 24 h.</p>
    </Tabs>
  );
}
`, c`import React from 'react';

function Tabs({ labels, active = 0, children }) {
  const panels = React.Children.toArray(children);
  return (
    <div>
      <nav>
        {labels.map((l, i) => (
          <button key={l} className={i === active ? 'on' : undefined}>{l}</button>
        ))}
      </nav>
      <div className="panel">{panels[active]}</div>
    </div>
  );
}

export default function App() {
  return (
    <Tabs labels={['Opis', 'Opinie', 'Dostawa']} active={1}>
      <p>Kapelusz maga z gwiazdkami.</p>
      <p>⭐⭐⭐⭐⭐ Super!</p>
      <p>Wysyłka w 24 h.</p>
    </Tabs>
  );
}`, "const b = ui.qa('nav button'); if (b.length !== 3) return '«W nav mają być 3 przyciski|nav must have 3 buttons»'; if (!b[1].classList.contains('on') || b[0].classList.contains('on')) return '«Tylko aktywny przycisk (Opinie) ma klasę on|Only the active button (Opinie) has the class on»'; const p = ui.q('.panel'); if (!p || p.children.length !== 1 || ui.norm(p.textContent) !== '⭐⭐⭐⭐⭐ Super!') return '«W .panel ma być tylko drugie dziecko|.panel must contain only the second child»';", T('const panels = React.Children.toArray(children); … <div className="panel">{panels[active]}</div>', 'const panels = React.Children.toArray(children); … <div className="panel">{panels[active]}</div>')),
        BUG(3, c`function Wrapper({ children }) {
  return <section>{children()}</section>;
}
export default function App() {
  return (
    <Wrapper>
      <p>Treść</p>
    </Wrapper>
  );
}`, 1, 'return <section>{children}</section>;', T('children to element JSX, a nie funkcja – wywołanie children() zgłasza TypeError: children is not a function.', 'children is a JSX element, not a function – calling children() throws TypeError: children is not a function.'), { kind: 'react' }),
      ]
    },
    {
      id: 'events', title: T('Obsługa zdarzeń', 'Handling events'),
      theory: T(`<p>Zdarzenia (kliknięcia, wpisywanie, wysłanie formularza) obsługujemy propsami <code>onClick</code>, <code>onChange</code>, <code>onSubmit</code>, <code>onMouseEnter</code>, <code>onKeyDown</code>… Przekazujemy im <b>funkcję</b>:</p>
<pre>function Buy() {
  function handleClick() {
    alert('Dodano do koszyka!');
  }
  return <button onClick={handleClick}>Kup</button>;
}</pre>
<ul><li>przekazujemy funkcję, a nie jej wynik: <code>onClick={handleClick}</code>, nie <code>onClick={handleClick()}</code> (to wywołałoby ją od razu, przy renderowaniu),</li>
<li>gdy trzeba podać argument, owijamy w funkcję strzałkową: <code>onClick={() =&gt; buy(product.id)}</code>,</li>
<li>funkcja dostaje obiekt <b>zdarzenia</b> <code>e</code>: <code>e.target.value</code> (tekst z pola), <code>e.key</code> (klawisz), <code>e.preventDefault()</code> (blokuje domyślną akcję, np. przeładowanie strony przez formularz), <code>e.stopPropagation()</code>.</li></ul>
<p>Komponent może przyjąć funkcję w propsie i wywołać ją przy zdarzeniu – tak dziecko „informuje” rodzica: <code>&lt;Product onBuy={handleBuy} /&gt;</code>. Nazwy: propsy <code>onCoś</code>, funkcje <code>handleCoś</code>.</p>`,
      `<p>Events (clicks, typing, submitting a form) are handled with the props <code>onClick</code>, <code>onChange</code>, <code>onSubmit</code>, <code>onMouseEnter</code>, <code>onKeyDown</code>… We pass them a <b>function</b>:</p>
<pre>function Buy() {
  function handleClick() {
    alert('Added to the cart!');
  }
  return <button onClick={handleClick}>Buy</button>;
}</pre>
<ul><li>pass the function, not its result: <code>onClick={handleClick}</code>, not <code>onClick={handleClick()}</code> (that would call it right away, while rendering),</li>
<li>when you need an argument, wrap it in an arrow function: <code>onClick={() =&gt; buy(product.id)}</code>,</li>
<li>the function gets an <b>event</b> object <code>e</code>: <code>e.target.value</code> (text from a field), <code>e.key</code> (the key), <code>e.preventDefault()</code> (blocks the default action, e.g. a form reloading the page), <code>e.stopPropagation()</code>.</li></ul>
<p>A component can take a function in a prop and call it on an event – this is how a child “tells” its parent: <code>&lt;Product onBuy={handleBuy} /&gt;</code>. Naming: props <code>onSomething</code>, functions <code>handleSomething</code>.</p>`),
      ex: [
        RX(c`function Product({ name, onBuy }) {
  return (
    <li>
      {name} <button onClick={() => onBuy(name)}>Kup</button>
    </li>
  );
}
export default function App() {
  function handleBuy(name) {
    console.log('Kupiono:', name);
  }
  function handleSubmit(e) {
    e.preventDefault();
    console.log('Szukam:', e.target.elements.q.value);
  }
  return (
    <div>
      <ul>
        <Product name="Pomarańcza" onBuy={handleBuy} />
        <Product name="Arbuz" onBuy={handleBuy} />
      </ul>
      <form onSubmit={handleSubmit}>
        <input name="q" placeholder="szukaj…" onKeyDown={e => e.key === 'Escape' && console.log('Esc!')} />
        <button>Szukaj</button>
      </form>
    </div>
  );
}`, T('Product wywołuje funkcję z propsa onBuy, a formularz blokuje przeładowanie przez e.preventDefault(). Wyniki zobaczysz w konsoli pod podglądem.', 'Product calls the function from the onBuy prop, and the form blocks the reload with e.preventDefault(). See the results in the console below the preview.')),
      ],
      tasks: [
        QZ(1, T('Który zapis poprawnie podpina funkcję <code>handleClick</code> do przycisku?', 'Which code correctly attaches <code>handleClick</code> to a button?'), ['<button onClick={handleClick}>', '<button onClick={handleClick()}>', '<button onclick="handleClick()">', '<button click={handleClick}>'], T('Przekazujemy samą funkcję (bez nawiasów) w propsie onClick (camelCase).', 'Pass the function itself (without brackets) in the onClick prop (camelCase).')),
        RC(1, T('Dodaj do przycisku obsługę kliknięcia: każde kliknięcie ma wypisać w konsoli <code>miau</code>.', 'Add a click handler to the button: every click must print <code>miau</code> to the console.'), c`export default function App() {
  return <button>Pogłaszcz kota</button>;
}
`, c`export default function App() {
  return <button onClick={() => console.log('miau')}>Pogłaszcz kota</button>;
}`, "if (ui.logs().length) return '«Nic nie może się wypisać przed kliknięciem|Nothing may be printed before a click»'; await ui.click('Pogłaszcz kota'); await ui.click('Pogłaszcz kota'); if (ui.logs().join() !== 'miau,miau') return '«Po 2 kliknięciach konsola ma pokazać: miau, miau|After 2 clicks the console must show: miau, miau»';", T('<button onClick={() => console.log("miau")}>', '<button onClick={() => console.log("miau")}>')),
        FILL(1, T('Uzupełnij, aby formularz <b>nie</b> przeładowywał strony.', 'Fill in so that the form does <b>not</b> reload the page.'), c`export default function App() {
  function handleSubmit(e) {
    e.___();
    console.log('wysłano');
  }
  return (
    <form onSubmit={handleSubmit}>
      <button>Wyślij</button>
    </form>
  );
}`, ['preventDefault'], T('e.preventDefault() blokuje domyślne działanie formularza (wysłanie i przeładowanie strony).', 'e.preventDefault() blocks the form\'s default action (submitting and reloading the page).'), { kind: 'react', check: "await ui.click('Wyślij'); if (ui.logs().join() !== 'wysłano' || sess.reloads) return 'Strona się przeładowała albo brak wypisu';" }),
        BUG(1, c`export default function App() {
  function hello() {
    alert('Cześć!');
  }
  return <button onClick={hello()}>Przywitaj się</button>;
}`, 4, 'return <button onClick={hello}>Przywitaj się</button>;', T('hello() wywołuje funkcję od razu przy renderowaniu (alert pojawia się bez klikania), a do onClick trafia undefined. Przekaż samą funkcję: onClick={hello}.', 'hello() calls the function right away while rendering (the alert shows without a click), and onClick gets undefined. Pass the function itself: onClick={hello}.'), { kind: 'react', noerr: true, check: "if (ui.dialogs.length) return 'alert pojawił się bez kliknięcia'; await ui.click('Przywitaj się'); if (ui.dialogs.length !== 1) return 'brak alertu po kliknięciu';" }),
        UIQ(1, c`function Btn({ label, onPress }) {
  return <button onClick={onPress}>{label}</button>;
}
export default function App() {
  return (
    <div>
      <Btn label="Tak" onPress={() => {}} />
      <Btn label="Nie" />
    </div>
  );
}`, ['TakNie', 'Tak', 'TakNieonPress', 'Nie'], T('Brak funkcji w onPress (undefined) nie jest błędem – przycisk po prostu nic nie zrobi po kliknięciu.', 'A missing onPress function (undefined) is not an error – the button just does nothing when clicked.')),
        RC(2, T('Komponent <code>Product</code> dostaje <code>name</code> i funkcję <code>onBuy</code>. Ma wyświetlić <code>&lt;li&gt;</code> z nazwą i przyciskiem <code>Kup</code>, który wywołuje <code>onBuy(name)</code>. W <code>App</code> funkcja <code>handleBuy</code> wypisuje w konsoli <code>Koszyk: NAZWA</code>.', 'The <code>Product</code> component gets <code>name</code> and a function <code>onBuy</code>. It shows an <code>&lt;li&gt;</code> with the name and a <code>Kup</code> button that calls <code>onBuy(name)</code>. In <code>App</code> the <code>handleBuy</code> function prints <code>Koszyk: NAME</code>.'),
          c`function Product({ name, onBuy }) {
  return <li>{name}</li>;
}

export default function App() {
  function handleBuy(name) {

  }
  return (
    <ul>
      <Product name="Kiwi" onBuy={handleBuy} />
      <Product name="Mango" onBuy={handleBuy} />
    </ul>
  );
}
`, c`function Product({ name, onBuy }) {
  return (
    <li>
      {name} <button onClick={() => onBuy(name)}>Kup</button>
    </li>
  );
}

export default function App() {
  function handleBuy(name) {
    console.log('Koszyk: ' + name);
  }
  return (
    <ul>
      <Product name="Kiwi" onBuy={handleBuy} />
      <Product name="Mango" onBuy={handleBuy} />
    </ul>
  );
}`, "const btns = ui.qa('li button'); if (btns.length !== 2) return '«Każdy produkt ma mieć przycisk Kup|Every product needs a Kup button»'; await ui.click(btns[1]); await ui.click(btns[0]); if (ui.logs().join('|') !== 'Koszyk: Mango|Koszyk: Kiwi') return '«Po kliknięciu Mango, potem Kiwi konsola ma pokazać: Koszyk: Mango, Koszyk: Kiwi|After clicking Mango, then Kiwi the console must show: Koszyk: Mango, Koszyk: Kiwi»';", T('W Product: <button onClick={() => onBuy(name)}>Kup</button>', 'In Product: <button onClick={() => onBuy(name)}>Kup</button>')),
        UIQ(2, c`export default function App() {
  const items = ['A', 'B'];
  return (
    <div>
      {items.map(x => (
        <button key={x} onClick={() => console.log(x)}>Klik {x}</button>
      ))}
    </div>
  );
}`, ['Klik AKlik B', 'AB', 'Klik xKlik x', 'Klik A'], T('Funkcja strzałkowa w onClick nie wywołuje się przy renderowaniu – strona pokazuje tylko napisy przycisków.', 'The arrow function in onClick does not run while rendering – the page shows only the button labels.')),
        RC(2, T('Pole tekstowe ma przy każdej zmianie wypisywać w konsoli długość wpisanego tekstu (<code>e.target.value.length</code>), a naciśnięcie klawisza <code>Enter</code> ma wypisać <code>Enter!</code>.', 'A text field must print the length of the typed text (<code>e.target.value.length</code>) on every change, and pressing <code>Enter</code> must print <code>Enter!</code>.'),
          c`export default function App() {
  return <input placeholder="Wpisz coś" />;
}
`, c`export default function App() {
  return (
    <input
      placeholder="Wpisz coś"
      onChange={e => console.log(e.target.value.length)}
      onKeyDown={e => { if (e.key === 'Enter') console.log('Enter!'); }}
    />
  );
}`, "await ui.type('input', 'Kapi'); await ui.key('input', 'a'); await ui.key('input', 'Enter'); if (ui.logs().join('|') !== '4|Enter!') return '«Po wpisaniu Kapi i Enter konsola ma pokazać: 4, Enter!|After typing Kapi and Enter the console must show: 4, Enter!»';", T('onChange={e => console.log(e.target.value.length)} oraz onKeyDown z warunkiem e.key === "Enter".', 'onChange={e => console.log(e.target.value.length)} and onKeyDown with the condition e.key === "Enter".')),
        BUG(2, c`export default function App() {
  function handleSubmit(e) {
    console.log('Zapisano!');
  }
  return (
    <form onSubmit={handleSubmit}>
      <input name="nick" />
      <button>Zapisz</button>
    </form>
  );
}`, 2, "e.preventDefault(); console.log('Zapisano!');", T('Bez e.preventDefault() formularz wysyła się po staremu i przeładowuje stronę – stan aplikacji znika.', 'Without e.preventDefault() the form submits the old way and reloads the page – the app state is lost.'), { kind: 'react', noerr: true, check: "await ui.click('Zapisz'); if (sess.reloads) return 'Strona się przeładowała'; if (ui.logs().join() !== 'Zapisano!') return 'Brak wypisu';" }),
        QZ(2, T('Co robi <code>e.stopPropagation()</code>?', 'What does <code>e.stopPropagation()</code> do?'), [T('Zatrzymuje „bąbelkowanie” zdarzenia do elementów nadrzędnych', 'It stops the event from “bubbling” up to parent elements'), T('Blokuje przeładowanie strony', 'It blocks the page reload'), T('Usuwa obsługę zdarzenia', 'It removes the event handler'), T('Zatrzymuje cały program', 'It stops the whole program')], T('Kliknięcie w przycisk „bąbelkuje” do rodziców (np. karty z onClick). stopPropagation przerywa to; preventDefault blokuje akcję domyślną.', 'A click on a button “bubbles” to its parents (e.g. a card with onClick). stopPropagation stops that; preventDefault blocks the default action.')),
        UIQ(3, c`export default function App() {
  return (
    <div onClick={() => console.log('div')}>
      <button onClick={() => console.log('btn')}>OK</button>
    </div>
  );
}`, ['OK', 'OKbtndiv', 'btndiv', 'divbtnOK'], T('Strona pokazuje tylko napis przycisku. (Dopiero po kliknięciu konsola pokazałaby btn, a potem div – zdarzenie bąbelkuje w górę.)', 'The page shows only the button label. (Only after a click would the console show btn and then div – the event bubbles up.)')),
        RC(3, T('Karta <code>Card</code> ma <code>onClick</code> na całym <code>&lt;div&gt;</code> (wypisuje <code>otwórz</code>), a w środku przycisk <code>❤</code>, który wypisuje <code>polubiono</code>. Kliknięcie serca <b>nie może</b> otwierać karty.', 'The <code>Card</code> has an <code>onClick</code> on the whole <code>&lt;div&gt;</code> (it prints <code>otwórz</code>) and inside a <code>❤</code> button that prints <code>polubiono</code>. Clicking the heart <b>must not</b> open the card.'),
          c`export default function Card() {
  return (
    <div onClick={() => console.log('otwórz')}>
      <h3>Kapelusz maga</h3>
      <button onClick={() => console.log('polubiono')}>❤</button>
    </div>
  );
}
`, c`export default function Card() {
  return (
    <div onClick={() => console.log('otwórz')}>
      <h3>Kapelusz maga</h3>
      <button onClick={e => { e.stopPropagation(); console.log('polubiono'); }}>❤</button>
    </div>
  );
}`, "await ui.click('❤'); if (ui.logs().join('|') !== 'polubiono') return '«Kliknięcie ❤ ma wypisać tylko: polubiono|Clicking ❤ must print only: polubiono»'; await ui.click('h3'); if (ui.logs().join('|') !== 'polubiono|otwórz') return '«Kliknięcie karty ma wypisać: otwórz|Clicking the card must print: otwórz»';", T('W obsłudze przycisku wywołaj e.stopPropagation().', 'Call e.stopPropagation() in the button handler.')),
        BUG(3, c`const items = ['🍊', '🍉', '🍎'];
export default function App() {
  function remove(i) {
    console.log('usuwam', i);
  }
  return (
    <ul>
      {items.map((x, i) => (
        <li key={x}>{x} <button onClick={remove}>✕</button></li>
      ))}
    </ul>
  );
}`, 8, '<li key={x}>{x} <button onClick={() => remove(i)}>✕</button></li>', T('onClick={remove} przekaże do remove obiekt zdarzenia, a nie indeks. Owiń wywołanie: onClick={() => remove(i)}.', 'onClick={remove} passes the event object to remove, not the index. Wrap the call: onClick={() => remove(i)}.'), { kind: 'react', noerr: true, check: "const b = ui.qa('button'); await ui.click(b[1]); if (ui.logs().join() !== 'usuwam 1') return 'Po kliknięciu drugiego ✕ powinno być: usuwam 1';" }),
        RC(3, T('Napisz komponent <code>Rating</code> z propsem <code>onRate</code>: rysuje 5 przycisków <code>1</code>–<code>5</code> (w kolejności). Kliknięcie przycisku wywołuje <code>onRate(liczba)</code> z jego numerem (jako liczba). W <code>App</code> przekaż funkcję wypisującą <code>Ocena: N/5</code>.', 'Write a <code>Rating</code> component with the prop <code>onRate</code>: it draws 5 buttons <code>1</code>–<code>5</code> (in order). Clicking a button calls <code>onRate(number)</code> with its number (as a number). In <code>App</code> pass a function that prints <code>Ocena: N/5</code>.'),
          c`function Rating({ onRate }) {

}

export default function App() {
  return <Rating />;
}
`, c`function Rating({ onRate }) {
  return (
    <div>
      {[1, 2, 3, 4, 5].map(n => (
        <button key={n} onClick={() => onRate(n)}>{n}</button>
      ))}
    </div>
  );
}

export default function App() {
  return <Rating onRate={n => console.log(\`Ocena: \${n}/5\`)} />;
}`, "const b = ui.qa('button'); if (b.map(x => ui.norm(x.textContent)).join('') !== '12345') return '«Przyciski 1–5 w kolejności|Buttons 1–5 in order»'; await ui.click(b[3]); await ui.click(b[0]); if (ui.logs().join('|') !== 'Ocena: 4/5|Ocena: 1/5') return '«Kliknięcie 4, potem 1 ma wypisać: Ocena: 4/5, Ocena: 1/5|Clicking 4, then 1 must print: Ocena: 4/5, Ocena: 1/5»';", T('[1, 2, 3, 4, 5].map(n => <button key={n} onClick={() => onRate(n)}>{n}</button>)', '[1, 2, 3, 4, 5].map(n => <button key={n} onClick={() => onRate(n)}>{n}</button>)')),
      ]
    }
  ]
});
