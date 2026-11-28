// Dział 6: JSX
CH({
  id: 'jsx', icon: { mage: '✨', rogue: '🃏', cleric: '📖' },
  name: { neutral: 'JSX', mage: T('Księga Znaków JSX', 'Tome of JSX Glyphs'), rogue: T('Kryjówka Przebrań', 'Hideout of Disguises'), cleric: T('Świątynia Pisma', 'Temple of Scripture') },
  topic: T('składnia JSX, wyrażenia w { }, className, style, fragmenty, renderowanie warunkowe, listy i key', 'JSX syntax, expressions in { }, className, style, fragments, conditional rendering, lists and key'),
  outcomes: T('Tworzy widoki w JSX: osadza wyrażenia JavaScript, stosuje atrybuty i style, renderuje elementy warunkowo i listy danych z kluczami (3.1).', 'Builds views in JSX: embeds JavaScript expressions, uses attributes and styles, renders elements conditionally and data lists with keys (3.1).'),
  lessons: [
    {
      id: 'jsxsyntax', title: T('Składnia JSX', 'JSX syntax'),
      theory: T(`<p><b>JSX</b> wygląda jak HTML, ale to JavaScript. Najważniejsze zasady:</p>
<ul><li>komponent zwraca <b>jeden</b> element nadrzędny – kilka elementów owijamy w <code>&lt;div&gt;</code> albo we <b>fragment</b> <code>&lt;&gt;…&lt;/&gt;</code>, który nie dodaje nic do strony,</li>
<li><b>każdy</b> znacznik musi być zamknięty: <code>&lt;br /&gt;</code>, <code>&lt;img src="…" alt="…" /&gt;</code>, <code>&lt;input /&gt;</code>,</li>
<li>zamiast <code>class</code> piszemy <code>className</code>, zamiast <code>for</code> – <code>htmlFor</code>; atrybuty mają nazwy camelCase (<code>onClick</code>, <code>tabIndex</code>),</li>
<li>w klamrach <code>{ }</code> wstawiamy <b>wyrażenia</b> JavaScript: zmienne, obliczenia, wywołania funkcji (ale nie <code>if</code> czy <code>for</code>),</li>
<li><code>style</code> przyjmuje <b>obiekt</b> z nazwami camelCase: <code>style={{ color: 'tomato', fontSize: 20 }}</code> (liczba = piksele),</li>
<li>komentarz: <code>{/* komentarz */}</code>.</li></ul>
<pre>const name = 'Kapi';
const avatar = 'kapi.png';
return (
  <>
    <h1 className="title">Cześć, {name.toUpperCase()}!</h1>
    <img src={avatar} alt="Kapibara" />
    <p style={{ color: 'gray' }}>2 + 2 = {2 + 2}</p>
  </>
);</pre>
<p>Wartości <code>true</code>, <code>false</code>, <code>null</code> i <code>undefined</code> w JSX nie wyświetlają nic – za to liczba <code>0</code> się wyświetla.</p>`,
      `<p><b>JSX</b> looks like HTML, but it is JavaScript. The most important rules:</p>
<ul><li>a component returns <b>one</b> parent element – wrap several elements in a <code>&lt;div&gt;</code> or a <b>fragment</b> <code>&lt;&gt;…&lt;/&gt;</code>, which adds nothing to the page,</li>
<li><b>every</b> tag must be closed: <code>&lt;br /&gt;</code>, <code>&lt;img src="…" alt="…" /&gt;</code>, <code>&lt;input /&gt;</code>,</li>
<li>instead of <code>class</code> write <code>className</code>, instead of <code>for</code> – <code>htmlFor</code>; attribute names are camelCase (<code>onClick</code>, <code>tabIndex</code>),</li>
<li>inside braces <code>{ }</code> put JavaScript <b>expressions</b>: variables, calculations, function calls (but not <code>if</code> or <code>for</code>),</li>
<li><code>style</code> takes an <b>object</b> with camelCase names: <code>style={{ color: 'tomato', fontSize: 20 }}</code> (a number = pixels),</li>
<li>a comment: <code>{/* comment */}</code>.</li></ul>
<pre>const name = 'Kapi';
const avatar = 'kapi.png';
return (
  <>
    <h1 className="title">Hi, {name.toUpperCase()}!</h1>
    <img src={avatar} alt="Capybara" />
    <p style={{ color: 'gray' }}>2 + 2 = {2 + 2}</p>
  </>
);</pre>
<p>The values <code>true</code>, <code>false</code>, <code>null</code> and <code>undefined</code> show nothing in JSX – but the number <code>0</code> does.</p>`),
      ex: [
        RX({ 'App.jsx': c`import './App.css';

export default function App() {
  const name = 'Kapi';
  const fruits = 3;
  return (
    <>
      <h1 className="title">Cześć, {name.toUpperCase()}!</h1>
      <p style={{ color: 'tomato', fontSize: 20 }}>Mam {fruits * 2} pomarańcze 🍊</p>
      {/* komentarz w JSX */}
      <label htmlFor="nick">Nick:</label> <input id="nick" placeholder="np. Kapi" />
      <br />
      <small>Dziś jest {new Date(0).getFullYear() + 56} rok</small>
    </>
  );
}`, 'App.css': c`.title {
  color: #61dafb;
  background: #20232a;
  padding: 8px 12px;
  border-radius: 8px;
}` }, T('Fragment, className, obiekt style, wyrażenia w klamrach i zamknięte znaczniki.', 'A fragment, className, a style object, expressions in braces and closed tags.')),
      ],
      tasks: [
        UIQ(1, c`export default function App() {
  const a = 4;
  const b = 5;
  return <p>{a} + {b} = {a + b}</p>;
}`, ['4 + 5 = 9', '{a} + {b} = {a + b}', 'a + b = 9', '4 + 5 = 45'], T('W klamrach JSX oblicza wyrażenia JavaScript i wstawia wynik do tekstu.', 'Inside braces JSX evaluates JavaScript expressions and inserts the result into the text.')),
        QZ(1, T('Jak w JSX nadać elementowi klasę CSS <code>card</code>?', 'How do you give an element the CSS class <code>card</code> in JSX?'), ['<div className="card">', '<div class="card">', '<div css="card">', '<div classList="card">'], T('class to słowo kluczowe JavaScriptu, więc w JSX używamy className.', 'class is a JavaScript keyword, so JSX uses className.')),
        FILL(1, T('Uzupełnij, aby komponent zwracał dwa akapity bez dodatkowego <code>div</code> (użyj fragmentu).', 'Fill in so that the component returns two paragraphs without an extra <code>div</code> (use a fragment).'), c`export default function App() {
  return (
    ___
      <p>Raz</p>
      <p>Dwa</p>
    </>
  );
}`, ['<>'], T('Fragment <>…</> grupuje elementy, ale nie dodaje nic do strony.', 'A fragment <>…</> groups elements but adds nothing to the page.'), { kind: 'react', check: "if (ui.html() !== '<p>Raz</p><p>Dwa</p>') return 'Zły wynik';" }),
        BUG(1, c`export default function App() {
  return (
    <div>
      <h1>Kapi</h1>
      <img src="kapi.png" alt="Kapi">
    </div>
  );
}`, 4, '<img src="kapi.png" alt="Kapi" />', T('W JSX każdy znacznik musi być zamknięty. <img> bez / sprawia, że </div> nie pasuje: Expected corresponding JSX closing tag for <img>.', 'In JSX every tag must be closed. <img> without / makes </div> not match: Expected corresponding JSX closing tag for <img>.'), { kind: 'react', cause: true }),
        UIQ(1, c`export default function App() {
  const user = { name: 'Ola', age: 17 };
  return (
    <div>
      <h2>{user.name}</h2>
      <p>Za rok: {user.age + 1} lat</p>
    </div>
  );
}`, ['OlaZa rok: 18 lat', 'OlaZa rok: 171 lat', 'user.nameZa rok: 18 lat', '[object Object]'], T('Pola obiektu wstawiamy przez {user.name}; obliczenie user.age + 1 daje 18.', 'Object fields are inserted with {user.name}; user.age + 1 gives 18.')),
        RC(2, T('Wyświetl kartę: <code>&lt;div className="card"&gt;</code>, w niej <code>h2</code> z imieniem z obiektu <code>pet</code> i akapit <code>Wiek: X lat</code>. Akapit ma mieć styl: kolor <code>gray</code> i rozmiar czcionki 14 (liczba).', 'Show a card: <code>&lt;div className="card"&gt;</code> with an <code>h2</code> containing the name from the <code>pet</code> object and a paragraph <code>Wiek: X lat</code>. The paragraph must have the style: colour <code>gray</code> and font size 14 (a number).'),
          c`export default function App() {
  const pet = { name: 'Kapi', age: 5 };
  return (
    <div>
    </div>
  );
}
`, c`export default function App() {
  const pet = { name: 'Kapi', age: 5 };
  return (
    <div className="card">
      <h2>{pet.name}</h2>
      <p style={{ color: 'gray', fontSize: 14 }}>Wiek: {pet.age} lat</p>
    </div>
  );
}`, "const d = ui.q('div.card'); if (!d) return '«Brak div z klasą card|No div with the class card»'; if (ui.text('h2') !== 'Kapi') return '«h2 ma pokazać imię z obiektu pet|h2 must show the name from pet»'; const p = ui.q('p'); if (!p || ui.norm(p.textContent) !== 'Wiek: 5 lat') return '«Akapit: Wiek: 5 lat|Paragraph: Wiek: 5 lat»'; if (p.style.color !== 'gray' || p.style.fontSize !== '14px') return '«Styl akapitu: color gray i fontSize 14|Paragraph style: color gray and fontSize 14»'; if (!/pet\\.name/.test(src) || !/pet\\.age/.test(src)) return '«Użyj pet.name i pet.age|Use pet.name and pet.age»';", T('style={{ color: "gray", fontSize: 14 }} – podwójne klamry: zewnętrzne to JSX, wewnętrzne to obiekt.', 'style={{ color: "gray", fontSize: 14 }} – double braces: the outer ones are JSX, the inner ones are the object.')),
        BUG(2, c`export default function App() {
  return (
    <div>
      <h1 class="title">Sklep</h1>
      <p>Witaj!</p>
    </div>
  );
}`, 3, '<h1 className="title">Sklep</h1>', T('React pokazuje w konsoli ostrzeżenie: Invalid DOM property `class`. Did you mean `className`?', 'React prints a warning in the console: Invalid DOM property `class`. Did you mean `className`?'), { kind: 'react', warn: true }),
        UIQ(2, c`export default function App() {
  const n = 0;
  const empty = null;
  return <p>[{true}][{n}][{empty}][{'0'}]</p>;
}`, ['[][0][][0]', '[true][0][null][0]', '[][][][0]', '[true][][][0]'], T('true, false, null i undefined nic nie wyświetlają, ale liczba 0 i tekst "0" – tak.', 'true, false, null and undefined show nothing, but the number 0 and the text "0" do.')),
        BUG(2, c`export default function App() {
  return (
    <p style="color: red">Uwaga!</p>
  );
}`, 2, "<p style={{ color: 'red' }}>Uwaga!</p>", T('W React style musi być obiektem: style={{ color: "red" }}. Tekst CSS powoduje błąd: The `style` prop expects a mapping from style properties to values, not a string.', 'In React style must be an object: style={{ color: "red" }}. A CSS string causes an error: The `style` prop expects a mapping from style properties to values, not a string.'), { kind: 'react', cause: true }),
        LOOK(2, T('Odtwórz wygląd: formularz logowania w <code>&lt;form&gt;</code> – etykieta i pole na e-mail (połączone przez <code>htmlFor</code>/<code>id</code>), pole hasła i przycisk.', 'Rebuild the look: a login form in a <code>&lt;form&gt;</code> – a label and an e-mail field (linked with <code>htmlFor</code>/<code>id</code>), a password field and a button.'),
          c`export default function App() {
  return (
    <form>

    </form>
  );
}
`, c`export default function App() {
  return (
    <form>
      <label htmlFor="email">E-mail</label>
      <input id="email" type="email" placeholder="kapi@kapipasta.pl" />
      <input type="password" placeholder="Hasło" />
      <button type="submit">Zaloguj</button>
    </form>
  );
}`, T('Wszystkie input-y zamykamy: <input … />. W JSX for zamieniamy na htmlFor.', 'Close every input: <input … />. In JSX for becomes htmlFor.')),
        UIQ(3, c`function Price({ value }) {
  return <b>{value.toFixed(2)} zł</b>;
}
export default function App() {
  const items = [2.5, 10];
  return (
    <p>
      Razem: <Price value={items[0] + items[1]} />
      {' '}({items.length} szt.)
    </p>
  );
}`, ['Razem: 12.50 zł (2 szt.)', 'Razem: 12.5 zł (2 szt.)', 'Razem: 12.50 zł(2 szt.)', 'Razem: <Price /> (2 szt.)'], T('Komponent Price formatuje liczbę. {\' \'} wstawia spację, którą JSX inaczej by usunął na końcu linii.', 'The Price component formats the number. {\' \'} inserts a space that JSX would otherwise drop at the end of a line.')),
        QZ(3, T('Dlaczego w JSX nie można napisać <code>{if (ok) { … }}</code>?', 'Why can\'t you write <code>{if (ok) { … }}</code> in JSX?'), [T('W klamrach JSX mogą być tylko wyrażenia, a if to instrukcja', 'JSX braces can hold only expressions, and if is a statement'), T('Bo if nie działa w funkcjach', 'Because if does not work in functions'), T('Bo React nie obsługuje warunków', 'Because React does not support conditions'), T('Bo trzeba napisać IF wielkimi literami', 'Because you must write IF in capital letters')], T('JSX zamienia się na wywołania funkcji, a argumentem może być tylko wyrażenie. Zamiast if używamy &&, ?: albo if przed return.', 'JSX becomes function calls, and an argument can only be an expression. Instead of if use &&, ?: or an if before return.')),
        RC(3, T('Napisz komponent <code>Profile</code> (eksport domyślny), który wyświetla <code>&lt;img&gt;</code> z <code>src</code> = <code>user.avatar</code> i <code>alt</code> = imię, nagłówek <code>h3</code> z imieniem i nazwiskiem (ze spacją między) oraz link <code>&lt;a&gt;</code> do <code>mailto:</code>email z tekstem samego e-maila. Dane w stałej <code>user</code>.', 'Write a component <code>Profile</code> (default export) that shows an <code>&lt;img&gt;</code> with <code>src</code> = <code>user.avatar</code> and <code>alt</code> = the first name, an <code>h3</code> with the first and last name (with a space between) and a link <code>&lt;a&gt;</code> to <code>mailto:</code>email with the e-mail as its text. The data is in the <code>user</code> constant.'),
          c`const user = { first: 'Kapi', last: 'Bara', email: 'kapi@kapipasta.pl', avatar: '/kapi.png' };

export default function Profile() {
  return <div></div>;
}
`, c`const user = { first: 'Kapi', last: 'Bara', email: 'kapi@kapipasta.pl', avatar: '/kapi.png' };

export default function Profile() {
  return (
    <div>
      <img src={user.avatar} alt={user.first} />
      <h3>{user.first} {user.last}</h3>
      <a href={'mailto:' + user.email}>{user.email}</a>
    </div>
  );
}`, "const img = ui.q('img'); if (!img || img.getAttribute('src') !== '/kapi.png' || img.getAttribute('alt') !== 'Kapi') return '«img: src z user.avatar, alt z imienia|img: src from user.avatar, alt from the first name»'; if (ui.text('h3') !== 'Kapi Bara') return '«h3: Kapi Bara|h3: Kapi Bara»'; const a = ui.q('a'); if (!a || a.getAttribute('href') !== 'mailto:kapi@kapipasta.pl' || ui.norm(a.textContent) !== 'kapi@kapipasta.pl') return '«Link: href=mailto:… i tekst e-maila|Link: href=mailto:… and the e-mail text»'; if (/kapi@kapipasta\\.pl[^']/.test(src.replace(/email: 'kapi@kapipasta\\.pl'/, ''))) return '«Nie wpisuj e-maila na sztywno – użyj user.email|Do not hard-code the e-mail – use user.email»';", T('Atrybuty też przyjmują wyrażenia: src={user.avatar}, href={"mailto:" + user.email}.', 'Attributes take expressions too: src={user.avatar}, href={"mailto:" + user.email}.')),
      ]
    },
    {
      id: 'jsxcond', title: T('Renderowanie warunkowe', 'Conditional rendering'),
      theory: T(`<p>Często coś wyświetlamy tylko w pewnych warunkach. Są trzy sposoby:</p>
<ul><li><b>operator &amp;&amp;</b> – „pokaż, jeśli prawda”: <code>{isAdmin &amp;&amp; &lt;button&gt;Usuń&lt;/button&gt;}</code>,</li>
<li><b>operator warunkowy</b> <code>? :</code> – „to albo tamto”: <code>{isLogged ? &lt;p&gt;Witaj!&lt;/p&gt; : &lt;button&gt;Zaloguj&lt;/button&gt;}</code>,</li>
<li><b>if przed return</b> – dla większych różnic, np. <code>if (!items.length) return &lt;p&gt;Pusto&lt;/p&gt;;</code></li></ul>
<p>Komponent, który ma nic nie wyświetlać, zwraca <code>null</code>.</p>
<p><b>Pułapka z zerem:</b> <code>{count &amp;&amp; &lt;p&gt;…&lt;/p&gt;}</code> przy <code>count = 0</code> wyświetli <b>0</b>, bo <code>&amp;&amp;</code> zwraca lewą stronę, gdy jest fałszywa. Pisz <code>{count &gt; 0 &amp;&amp; …}</code>.</p>
<p>Warunkowo można też dobierać klasy i style: <code>className={done ? 'done' : ''}</code>, <code>style={{ color: price &gt; 100 ? 'red' : 'green' }}</code>.</p>`,
      `<p>We often show something only under certain conditions. There are three ways:</p>
<ul><li>the <b>&amp;&amp; operator</b> – “show if true”: <code>{isAdmin &amp;&amp; &lt;button&gt;Delete&lt;/button&gt;}</code>,</li>
<li>the <b>conditional operator</b> <code>? :</code> – “this or that”: <code>{isLogged ? &lt;p&gt;Welcome!&lt;/p&gt; : &lt;button&gt;Log in&lt;/button&gt;}</code>,</li>
<li><b>if before return</b> – for bigger differences, e.g. <code>if (!items.length) return &lt;p&gt;Empty&lt;/p&gt;;</code></li></ul>
<p>A component that should show nothing returns <code>null</code>.</p>
<p><b>The zero trap:</b> <code>{count &amp;&amp; &lt;p&gt;…&lt;/p&gt;}</code> with <code>count = 0</code> shows <b>0</b>, because <code>&amp;&amp;</code> returns the left side when it is falsy. Write <code>{count &gt; 0 &amp;&amp; …}</code>.</p>
<p>Classes and styles can be chosen conditionally too: <code>className={done ? 'done' : ''}</code>, <code>style={{ color: price &gt; 100 ? 'red' : 'green' }}</code>.</p>`),
      ex: [
        RX(c`function Status({ online }) {
  return online ? <b style={{ color: 'green' }}>● online</b> : <b style={{ color: 'gray' }}>○ offline</b>;
}
function Cart({ items }) {
  if (items.length === 0) return <p>Koszyk jest pusty</p>;
  return <p>W koszyku: {items.length}</p>;
}
export default function App() {
  const isAdmin = true;
  const messages = 0;
  return (
    <div>
      <Status online={true} /> <Status online={false} />
      <Cart items={[]} />
      <Cart items={['🍊', '🍉']} />
      {isAdmin && <button>Panel admina</button>}
      {messages > 0 && <p>Masz {messages} wiadomości</p>}
    </div>
  );
}`, T('&&, operator ? : oraz if z wczesnym return – trzy sposoby na warunki.', '&&, the ? : operator and if with an early return – three ways to do conditions.')),
      ],
      tasks: [
        UIQ(1, c`export default function App() {
  const isLogged = false;
  return <div>{isLogged ? <p>Witaj, Kapi!</p> : <p>Zaloguj się</p>}</div>;
}`, ['Zaloguj się', 'Witaj, Kapi!', 'Witaj, Kapi!Zaloguj się', 'false'], T('isLogged jest false, więc operator ? : wybiera drugą gałąź.', 'isLogged is false, so the ? : operator picks the second branch.')),
        UIQ(1, c`export default function App() {
  const hasMail = true;
  const isAdmin = false;
  return (
    <div>
      {hasMail && <p>📬 Nowa poczta</p>}
      {isAdmin && <p>🔧 Panel admina</p>}
    </div>
  );
}`, ['📬 Nowa poczta', '📬 Nowa poczta🔧 Panel admina', '🔧 Panel admina', 'truefalse'], T('&& wyświetla element tylko, gdy warunek jest prawdziwy; false nic nie pokazuje.', '&& shows the element only when the condition is true; false shows nothing.')),
        FILL(1, T('Uzupełnij, aby przycisk <code>Usuń</code> pokazywał się tylko adminowi.', 'Fill in so that the <code>Usuń</code> button shows only for an admin.'), c`export default function App() {
  const isAdmin = true;
  return <div>{isAdmin ___ <button>Usuń</button>}</div>;
}`, ['&&'], T('warunek && <element/> – pokaż, jeśli prawda.', 'condition && <element/> – show if true.'), { kind: 'react', check: "if (ui.text() !== 'Usuń') return 'Brak przycisku';" }),
        QZ(1, T('Co powinien zwrócić komponent, który w danej sytuacji ma <b>nic nie wyświetlać</b>?', 'What should a component return when it must <b>show nothing</b>?'), ['null', '""', 'false()', '<empty />'], T('return null; – React nic nie wyrenderuje.', 'return null; – React renders nothing.')),
        RC(1, T('Pokaż <code>&lt;p&gt;Sklep otwarty 🟢&lt;/p&gt;</code>, gdy <code>open</code> jest true, a w przeciwnym razie <code>&lt;p&gt;Sklep zamknięty 🔴&lt;/p&gt;</code>. Użyj operatora <code>? :</code>.', 'Show <code>&lt;p&gt;Sklep otwarty 🟢&lt;/p&gt;</code> when <code>open</code> is true, otherwise <code>&lt;p&gt;Sklep zamknięty 🔴&lt;/p&gt;</code>. Use the <code>? :</code> operator.'),
          c`export default function App({ open = true }) {
  return <div></div>;
}
`, c`export default function App({ open = true }) {
  return <div>{open ? <p>Sklep otwarty 🟢</p> : <p>Sklep zamknięty 🔴</p>}</div>;
}`, "if (ui.text() !== 'Sklep otwarty 🟢') return '«Dla open = true ma być: Sklep otwarty 🟢|For open = true it must say: Sklep otwarty 🟢»'; if (!/\\?/.test(src) || !/Sklep zamknięty/.test(src)) return '«Użyj operatora ? : i obu napisów|Use the ? : operator and both texts»';", T('{open ? <p>…</p> : <p>…</p>}', '{open ? <p>…</p> : <p>…</p>}')),
        UIQ(2, c`export default function App() {
  const count = 0;
  return <div>{count && <p>Masz {count} powiadomień</p>}</div>;
}`, ['0', 'Masz 0 powiadomień', '', 'false'], T('count to 0 (fałsz), więc && zwraca lewą stronę – czyli liczbę 0, a React ją wyświetla. Pisz count > 0 && …', 'count is 0 (falsy), so && returns the left side – the number 0 – and React shows it. Write count > 0 && …'), { q: T('Co wyświetli komponent? (sam tekst strony; jeśli nic – wybierz pustą odpowiedź)', 'What will the component display? (page text only; if nothing – choose the empty answer)'), opts: ['0', 'Masz 0 powiadomień', '(nic)', 'false'] }),
        BUG(2, c`export default function App() {
  const unread = 0;
  return (
    <div>
      <h1>Poczta</h1>
      {unread && <p>Nieprzeczytane: {unread}</p>}
    </div>
  );
}`, 5, '{unread > 0 && <p>Nieprzeczytane: {unread}</p>}', T('Przy unread = 0 strona pokazuje zbędne „0”. Warunek musi zwracać true/false: unread > 0 && …', 'With unread = 0 the page shows an extra “0”. The condition must be true/false: unread > 0 && …'), { kind: 'react', noerr: true, expect: 'Poczta' }),
        RC(2, T('Komponent <code>Grade</code> dostaje <code>score</code> (0–100). Wyświetl <code>&lt;b&gt;</code> z tekstem: <code>celujący</code> dla ≥ 90, <code>dobry</code> dla ≥ 60, w przeciwnym razie <code>poprawka</code>. Kolor (style color): <code>green</code>, <code>orange</code>, <code>red</code>. Użyj <code>if</code> przed <code>return</code>.', 'The <code>Grade</code> component gets <code>score</code> (0–100). Show a <code>&lt;b&gt;</code> with the text: <code>celujący</code> for ≥ 90, <code>dobry</code> for ≥ 60, otherwise <code>poprawka</code>. Colour (style color): <code>green</code>, <code>orange</code>, <code>red</code>. Use <code>if</code> before <code>return</code>.'),
          c`function Grade({ score }) {

}

export default function App() {
  return (
    <div>
      <Grade score={95} /> <Grade score={70} /> <Grade score={30} />
    </div>
  );
}
`, c`function Grade({ score }) {
  if (score >= 90) return <b style={{ color: 'green' }}>celujący</b>;
  if (score >= 60) return <b style={{ color: 'orange' }}>dobry</b>;
  return <b style={{ color: 'red' }}>poprawka</b>;
}

export default function App() {
  return (
    <div>
      <Grade score={95} /> <Grade score={70} /> <Grade score={30} />
    </div>
  );
}`, "const b = ui.qa('b'); if (b.length !== 3) return '«Mają być 3 oceny (b)|There must be 3 grades (b)»'; const exp = [['celujący','green'],['dobry','orange'],['poprawka','red']]; for (let i = 0; i < 3; i++) { if (ui.norm(b[i].textContent) !== exp[i][0]) return '«Ocena ' + (i+1) + ': ' + exp[i][0] + '|Grade ' + (i+1) + ': ' + exp[i][0] + '»'; if (b[i].style.color !== exp[i][1]) return '«Kolor oceny ' + exp[i][0] + ': ' + exp[i][1] + '|Colour of ' + exp[i][0] + ': ' + exp[i][1] + '»'; }", T('Kilka if z wczesnym return: if (score >= 90) return …; if (score >= 60) return …; return …;', 'Several ifs with an early return: if (score >= 90) return …; if (score >= 60) return …; return …;')),
        FILL(2, T('Uzupełnij klasę CSS: zrobione zadanie ma mieć klasę <code>done</code>, a niezrobione – pustą.', 'Fill in the CSS class: a finished task gets the class <code>done</code>, an unfinished one – empty.'), c`export default function App() {
  const done = true;
  return <li className={done ___ 'done' : ''}>Nakarmić Kapiego</li>;
}`, ['?'], T('Operator warunkowy działa też w atrybutach: className={warunek ? "a" : "b"}.', 'The conditional operator works in attributes too: className={condition ? "a" : "b"}.'), { kind: 'react', check: "if (!ui.q('li.done')) return 'Brak klasy done';" }),
        UIQ(2, c`function Badge({ level }) {
  if (level < 1) return null;
  return <span>⭐{level}</span>;
}
export default function App() {
  return (
    <p>
      <Badge level={0} />
      <Badge level={2} />
      <Badge level={-1} />
      <Badge level={5} />
    </p>
  );
}`, ['⭐2⭐5', '⭐0⭐2⭐-1⭐5', 'null⭐2null⭐5', '⭐2'], T('Komponent zwracający null nie wyświetla nic.', 'A component returning null shows nothing.')),
        UIQ(3, c`export default function App() {
  const user = null;
  const items = [];
  return (
    <div>
      <p>{user?.name ?? 'Gość'}</p>
      <p>{items.length ? items.join(', ') : 'Brak'}</p>
      <p>{!!items.length && 'Jest!'}</p>
    </div>
  );
}`, ['GośćBrak', 'GośćBrakJest!', 'nullBrak', 'Gość0'], T('user?.name daje undefined, a ?? podstawia „Gość”. Pusta tablica ma length 0, więc „Brak”. !!0 to false – nic się nie wyświetla.', 'user?.name gives undefined and ?? puts “Gość”. The empty array has length 0, so “Brak”. !!0 is false – nothing shows.')),
        BUG(3, c`function Welcome({ user }) {
  return <h1>Witaj, {user.name}!</h1>;
}
export default function App() {
  const user = null;
  return (
    <div>
      {user ? <Welcome user={user} /> : null}
      <Welcome user={user} />
    </div>
  );
}`, 8, '{user && <Welcome user={user} />}', T('Drugi <Welcome> dostaje user = null, a user.name zgłasza TypeError: Cannot read properties of null. Pokazuj go tylko, gdy user istnieje.', 'The second <Welcome> gets user = null, and user.name throws TypeError: Cannot read properties of null. Show it only when user exists.'), { kind: 'react', cause: true }),
        RC(3, T('Komponent <code>Stock</code> dostaje <code>qty</code>. Gdy <code>qty === 0</code> – zwraca <code>&lt;span className="out"&gt;Brak&lt;/span&gt;</code>, gdy <code>qty &lt; 5</code> – <code>&lt;span className="low"&gt;Ostatnie sztuki: N&lt;/span&gt;</code>, w innym przypadku <code>&lt;span className="ok"&gt;Dostępny&lt;/span&gt;</code>. Gdy <code>qty</code> nie podano (undefined) – nie wyświetla nic.', 'The <code>Stock</code> component gets <code>qty</code>. When <code>qty === 0</code> it returns <code>&lt;span className="out"&gt;Brak&lt;/span&gt;</code>, when <code>qty &lt; 5</code> – <code>&lt;span className="low"&gt;Ostatnie sztuki: N&lt;/span&gt;</code>, otherwise <code>&lt;span className="ok"&gt;Dostępny&lt;/span&gt;</code>. When <code>qty</code> is missing (undefined) – it shows nothing.'),
          c`function Stock({ qty }) {

}

export default function App() {
  return (
    <div>
      <Stock qty={0} />
      <Stock qty={3} />
      <Stock qty={40} />
      <Stock />
    </div>
  );
}
`, c`function Stock({ qty }) {
  if (qty === undefined) return null;
  if (qty === 0) return <span className="out">Brak</span>;
  if (qty < 5) return <span className="low">Ostatnie sztuki: {qty}</span>;
  return <span className="ok">Dostępny</span>;
}

export default function App() {
  return (
    <div>
      <Stock qty={0} />
      <Stock qty={3} />
      <Stock qty={40} />
      <Stock />
    </div>
  );
}`, "const want = '<div><span class=\"out\">Brak</span><span class=\"low\">Ostatnie sztuki: 3</span><span class=\"ok\">Dostępny</span></div>'; if (ui.html() !== want) return '«Oczekiwano: ' + want + '|Expected: ' + want + '»';", T('Najpierw if (qty === undefined) return null; potem kolejne warunki od najbardziej szczegółowego.', 'First if (qty === undefined) return null; then the other conditions from the most specific.')),
      ]
    },
    {
      id: 'lists', title: T('Listy i klucz key', 'Lists and the key'),
      theory: T(`<p>Listę elementów tworzymy z tablicy danych metodą <code>map</code> – każdy element danych zamieniamy na element JSX:</p>
<pre>const fruits = [{ id: 1, name: 'Pomarańcza' }, { id: 2, name: 'Arbuz' }];
return (
  <ul>
    {fruits.map(f => <li key={f.id}>{f.name}</li>)}
  </ul>
);</pre>
<p>Każdy element listy potrzebuje atrybutu <b>key</b> – unikalnego wśród rodzeństwa i <b>stałego</b> (najlepiej <code>id</code> z danych). Dzięki niemu React wie, który element się zmienił, został dodany albo usunięty. Bez key React wypisze ostrzeżenie: <i>Each child in a list should have a unique "key" prop</i>.</p>
<ul><li>indeks tablicy jako key jest w porządku tylko dla list, które się nie zmieniają (nie sortujemy, nie usuwamy),</li>
<li>key nie trafia do komponentu jako prop – to informacja dla Reacta,</li>
<li>przed <code>map</code> można użyć <code>filter</code> czy <code>toSorted</code>.</li></ul>`,
      `<p>A list of elements is made from a data array with <code>map</code> – every data item becomes a JSX element:</p>
<pre>const fruits = [{ id: 1, name: 'Orange' }, { id: 2, name: 'Melon' }];
return (
  <ul>
    {fruits.map(f => <li key={f.id}>{f.name}</li>)}
  </ul>
);</pre>
<p>Every list item needs a <b>key</b> attribute – unique among siblings and <b>stable</b> (best: an <code>id</code> from the data). It lets React know which item changed, was added or removed. Without a key React prints a warning: <i>Each child in a list should have a unique "key" prop</i>.</p>
<ul><li>the array index as a key is fine only for lists that never change (no sorting, no removing),</li>
<li>key is not passed to the component as a prop – it is information for React,</li>
<li>you can use <code>filter</code> or <code>toSorted</code> before <code>map</code>.</li></ul>`),
      ex: [
        RX(c`const products = [
  { id: 1, name: 'Pomarańcza', price: 2.5, stock: 40 },
  { id: 2, name: 'Arbuz', price: 12, stock: 5 },
  { id: 3, name: 'Ręcznik', price: 29, stock: 0 },
];
export default function App() {
  const available = products.filter(p => p.stock > 0);
  return (
    <div>
      <h2>Dostępne ({available.length})</h2>
      <ul>
        {available.map(p => (
          <li key={p.id}>
            {p.name} – {p.price.toFixed(2)} zł
          </li>
        ))}
      </ul>
    </div>
  );
}`, T('filter wybiera produkty w magazynie, a map zamienia je na elementy <li> z kluczem id.', 'filter picks the products in stock, and map turns them into <li> elements keyed by id.')),
      ],
      tasks: [
        UIQ(1, c`export default function App() {
  const nums = [1, 2, 3];
  return <ul>{nums.map(n => <li key={n}>{n * n}</li>)}</ul>;
}`, ['149', '123', '1 4 9', '[1, 4, 9]'], T('map zamienia każdą liczbę na <li> z jej kwadratem: 1, 4, 9 (tekst sklejony bez odstępów).', 'map turns every number into an <li> with its square: 1, 4, 9 (the text joined without spaces).')),
        QZ(1, T('Która wartość najlepiej nadaje się na <code>key</code> elementu listy produktów pobranych z bazy?', 'Which value is best as the <code>key</code> of a list item for products from a database?'), [T('id produktu', 'the product id'), T('Math.random()', 'Math.random()'), T('nazwa komponentu', 'the component name'), T('zawsze 1', 'always 1')], T('Klucz musi być unikalny i stały między renderami – id z bazy spełnia oba warunki. Math.random() zmienia się przy każdym renderze.', 'A key must be unique and stable between renders – a database id meets both. Math.random() changes on every render.')),
        FILL(1, T('Uzupełnij, aby z tablicy <code>names</code> powstała lista <code>&lt;li&gt;</code>.', 'Fill in so that the <code>names</code> array becomes a list of <code>&lt;li&gt;</code>.'), c`export default function App() {
  const names = ['Kapi', 'Ola', 'Ala'];
  return <ul>{names.___(n => <li key={n}>{n}</li>)}</ul>;
}`, ['map'], T('map zamienia każdy element tablicy na element JSX.', 'map turns every array item into a JSX element.'), { kind: 'react', check: "if (ui.count('li') !== 3) return 'Mają być 3 elementy li';" }),
        BUG(1, c`export default function App() {
  const pets = [{ id: 1, name: 'Kapi' }, { id: 2, name: 'Mruczek' }];
  return (
    <ul>
      {pets.map(p => <li>{p.name}</li>)}
    </ul>
  );
}`, 4, '{pets.map(p => <li key={p.id}>{p.name}</li>)}', T('Elementy listy nie mają key – React ostrzega: Each child in a list should have a unique "key" prop.', 'The list items have no key – React warns: Each child in a list should have a unique "key" prop.'), { kind: 'react', warn: true }),
        RC(1, T('Wyświetl listę <code>&lt;ul&gt;</code> z owocami z tablicy <code>fruits</code> – każdy w <code>&lt;li&gt;</code> z kluczem <code>id</code>, tekst: nazwa i emoji, np. <code>Pomarańcza 🍊</code>.', 'Show a <code>&lt;ul&gt;</code> list of fruits from the <code>fruits</code> array – each in an <code>&lt;li&gt;</code> with the <code>id</code> key, text: the name and the emoji, e.g. <code>Pomarańcza 🍊</code>.'),
          c`const fruits = [
  { id: 1, name: 'Pomarańcza', emoji: '🍊' },
  { id: 2, name: 'Arbuz', emoji: '🍉' },
  { id: 3, name: 'Jabłko', emoji: '🍎' },
];

export default function App() {
  return <ul></ul>;
}
`, c`const fruits = [
  { id: 1, name: 'Pomarańcza', emoji: '🍊' },
  { id: 2, name: 'Arbuz', emoji: '🍉' },
  { id: 3, name: 'Jabłko', emoji: '🍎' },
];

export default function App() {
  return (
    <ul>
      {fruits.map(f => (
        <li key={f.id}>{f.name} {f.emoji}</li>
      ))}
    </ul>
  );
}`, "const li = ui.qa('li'); if (li.length !== 3) return '«Mają być 3 elementy li|There must be 3 li elements»'; const t = li.map(x => ui.norm(x.textContent)).join('|'); if (t !== 'Pomarańcza 🍊|Arbuz 🍉|Jabłko 🍎') return '«Teksty li: Pomarańcza 🍊, Arbuz 🍉, Jabłko 🍎|li texts: Pomarańcza 🍊, Arbuz 🍉, Jabłko 🍎»'; if (ui.errs().some(e => /key/.test(e))) return '«Dodaj key={f.id}|Add key={f.id}»'; if (!/\\.map\\(/.test(src)) return '«Użyj map|Use map»';", T('{fruits.map(f => <li key={f.id}>{f.name} {f.emoji}</li>)}', '{fruits.map(f => <li key={f.id}>{f.name} {f.emoji}</li>)}')),
        UIQ(2, c`export default function App() {
  const scores = [{ n: 'Ola', s: 7 }, { n: 'Kapi', s: 12 }, { n: 'Ala', s: 9 }];
  return (
    <ol>
      {scores.toSorted((a, b) => b.s - a.s).map(x => <li key={x.n}>{x.n}</li>)}
    </ol>
  );
}`, ['KapiAlaOla', 'OlaKapiAla', 'OlaAlaKapi', 'AlaKapiOla'], T('toSorted((a, b) => b.s - a.s) sortuje malejąco po wyniku: 12, 9, 7.', 'toSorted((a, b) => b.s - a.s) sorts by score in descending order: 12, 9, 7.')),
        RC(2, T('Wyświetl tabelę <code>&lt;table&gt;</code> z produktami: w <code>&lt;tbody&gt;</code> każdy produkt to <code>&lt;tr&gt;</code> (key = id) z dwiema komórkami <code>&lt;td&gt;</code>: nazwa i cena z dwoma miejscami po przecinku. Pokaż tylko produkty tańsze niż 20.', 'Show a <code>&lt;table&gt;</code> of products: in <code>&lt;tbody&gt;</code> every product is a <code>&lt;tr&gt;</code> (key = id) with two <code>&lt;td&gt;</code> cells: the name and the price with two decimal places. Show only products cheaper than 20.'),
          c`const products = [
  { id: 1, name: 'Pomarańcza', price: 2.5 },
  { id: 2, name: 'Kapelusz', price: 49.99 },
  { id: 3, name: 'Mapa', price: 15 },
];

export default function App() {
  return (
    <table>
      <tbody></tbody>
    </table>
  );
}
`, c`const products = [
  { id: 1, name: 'Pomarańcza', price: 2.5 },
  { id: 2, name: 'Kapelusz', price: 49.99 },
  { id: 3, name: 'Mapa', price: 15 },
];

export default function App() {
  return (
    <table>
      <tbody>
        {products.filter(p => p.price < 20).map(p => (
          <tr key={p.id}>
            <td>{p.name}</td>
            <td>{p.price.toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}`, "const rows = ui.qa('tbody tr'); if (rows.length !== 2) return '«Mają być 2 wiersze (produkty tańsze niż 20)|There must be 2 rows (products cheaper than 20)»'; const t = rows.map(r => r.querySelectorAll('td').map(td => ui.norm(td.textContent)).join(';')).join('|'); if (t !== 'Pomarańcza;2.50|Mapa;15.00') return '«Komórki: nazwa i cena z 2 miejscami, np. 2.50|Cells: the name and the price with 2 places, e.g. 2.50»'; if (ui.errs().some(e => /key/.test(e))) return '«Brakuje key|key is missing»';", T('products.filter(p => p.price < 20).map(p => <tr key={p.id}>…</tr>)', 'products.filter(p => p.price < 20).map(p => <tr key={p.id}>…</tr>)')),
        QZ(2, T('Dlaczego indeks tablicy jako <code>key</code> bywa złym pomysłem?', 'Why can the array index be a bad <code>key</code>?'), [T('Po usunięciu lub posortowaniu elementów indeksy się przesuwają i React myli elementy', 'After removing or sorting items the indexes shift and React mixes the items up'), T('Bo indeks jest liczbą, a key musi być tekstem', 'Because an index is a number and key must be a string'), T('Bo indeks spowalnia map', 'Because the index slows map down'), T('Bo React nie widzi indeksów', 'Because React cannot see indexes')], T('Klucz identyfikuje element. Gdy element o indeksie 0 zniknie, wszystkie pozostałe „zmieniają tożsamość” – np. pola formularza mogą pokazać złe wartości.', 'The key identifies an item. When the item at index 0 disappears, all the others “change identity” – e.g. form fields can show wrong values.')),
        UIQ(2, c`function Item({ name, key }) {
  return <li>{name} ({String(key)})</li>;
}
export default function App() {
  const items = ['a', 'b'];
  return <ul>{items.map(x => <Item key={x} name={x} />)}</ul>;
}`, ['a (undefined)b (undefined)', 'a (a)b (b)', 'a (0)b (1)', 'ab'], T('key jest dla Reacta i nie trafia do propsów komponentu – wewnątrz Item key to undefined.', 'key is for React and is not passed to the component props – inside Item key is undefined.')),
        BUG(2, c`const users = [{ id: 7, name: 'Ola' }, { id: 7, name: 'Ala' }, { id: 9, name: 'Kapi' }];
export default function App() {
  return (
    <ul>
      {users.map(u => <li key={u.id}>{u.name}</li>)}
    </ul>
  );
}`, 0, "const users = [{ id: 7, name: 'Ola' }, { id: 8, name: 'Ala' }, { id: 9, name: 'Kapi' }];", T('Dwa elementy mają ten sam key (7). React ostrzega: Encountered two children with the same key, `7`. Klucze muszą być unikalne.', 'Two items have the same key (7). React warns: Encountered two children with the same key, `7`. Keys must be unique.'), { kind: 'react', warn: true }),
        UIQ(3, c`const groups = { owoce: ['🍊', '🍉'], warzywa: ['🥕'] };
export default function App() {
  return (
    <div>
      {Object.entries(groups).map(([name, items]) => (
        <section key={name}>
          <h4>{name} ({items.length})</h4>
          {items.map(i => <span key={i}>{i}</span>)}
        </section>
      ))}
    </div>
  );
}`, ['owoce (2)🍊🍉warzywa (1)🥕', 'owoce🍊🍉warzywa🥕', 'owoce (2)warzywa (1)', '🍊🍉🥕'], T('Object.entries daje pary [klucz, tablica]; zagnieżdżony map tworzy elementy w każdej sekcji.', 'Object.entries gives [key, array] pairs; a nested map creates the items in each section.')),
        QZ(3, T('Gdzie umieścić <code>key</code>, gdy <code>map</code> zwraca komponent: <code>items.map(i =&gt; &lt;Row item={i} /&gt;)</code>?', 'Where do you put <code>key</code> when <code>map</code> returns a component: <code>items.map(i =&gt; &lt;Row item={i} /&gt;)</code>?'), [T('Na &lt;Row key={i.id} … /&gt; – na elemencie zwracanym z map', 'On &lt;Row key={i.id} … /&gt; – on the element returned from map'), T('Na &lt;li&gt; wewnątrz komponentu Row', 'On the &lt;li&gt; inside the Row component'), T('Na &lt;ul&gt; nad listą', 'On the &lt;ul&gt; above the list'), T('Nigdzie – komponenty nie potrzebują key', 'Nowhere – components do not need a key')], T('React porównuje elementy zwrócone bezpośrednio z map, więc key musi być właśnie na nich.', 'React compares the elements returned directly from map, so the key must be on them.')),
        RC(3, T('Komponent <code>Leaderboard</code> wyświetla <code>&lt;ol&gt;</code> z 3 najlepszymi graczami (największe <code>points</code>), posortowanymi malejąco. Każdy <code>&lt;li&gt;</code> (key = id): <code>IMIĘ – PUNKTY pkt</code>. Pierwsze miejsce dostaje dodatkowo klasę <code>gold</code>. Nie zmieniaj tablicy <code>players</code> (użyj kopii).', 'The <code>Leaderboard</code> component shows an <code>&lt;ol&gt;</code> with the top 3 players (highest <code>points</code>), sorted in descending order. Each <code>&lt;li&gt;</code> (key = id): <code>NAME – POINTS pkt</code>. First place also gets the class <code>gold</code>. Do not change the <code>players</code> array (use a copy).'),
          c`const players = [
  { id: 1, name: 'Ola', points: 120 },
  { id: 2, name: 'Kapi', points: 300 },
  { id: 3, name: 'Ala', points: 90 },
  { id: 4, name: 'Tomek', points: 210 },
];

export default function Leaderboard() {
  return <ol></ol>;
}
`, c`const players = [
  { id: 1, name: 'Ola', points: 120 },
  { id: 2, name: 'Kapi', points: 300 },
  { id: 3, name: 'Ala', points: 90 },
  { id: 4, name: 'Tomek', points: 210 },
];

export default function Leaderboard() {
  const top = players.toSorted((a, b) => b.points - a.points).slice(0, 3);
  return (
    <ol>
      {top.map((p, i) => (
        <li key={p.id} className={i === 0 ? 'gold' : undefined}>
          {p.name} – {p.points} pkt
        </li>
      ))}
    </ol>
  );
}`, "const li = ui.qa('ol li'); if (li.length !== 3) return '«Mają być 3 miejsca|There must be 3 places»'; const t = li.map(x => ui.norm(x.textContent)).join('|'); if (t !== 'Kapi – 300 pkt|Tomek – 210 pkt|Ola – 120 pkt') return '«Kolejność: Kapi, Tomek, Ola (format: IMIĘ – PUNKTY pkt)|Order: Kapi, Tomek, Ola (format: NAME – POINTS pkt)»'; if (!li[0].classList.contains('gold') || li[1].classList.contains('gold')) return '«Tylko pierwsze miejsce ma klasę gold|Only first place has the class gold»'; if (/players\\.sort\\(/.test(src)) return '«Nie sortuj oryginału – użyj toSorted albo [...players].sort|Do not sort the original – use toSorted or [...players].sort»';", T('players.toSorted((a, b) => b.points - a.points).slice(0, 3), a w map drugi argument (i) mówi, które to miejsce.', 'players.toSorted((a, b) => b.points - a.points).slice(0, 3), and in map the second argument (i) tells the place.')),
        LOOK(3, T('Odtwórz wygląd: menu nawigacji zbudowane z tablicy <code>links</code> przez <code>map</code> – <code>&lt;nav&gt;</code> z listą <code>&lt;ul&gt;</code>, w każdym <code>&lt;li&gt;</code> link <code>&lt;a&gt;</code> z adresem i nazwą. Aktywny link (<code>/kurs</code>) ma klasę <code>active</code>.', 'Rebuild the look: a navigation menu built from the <code>links</code> array with <code>map</code> – a <code>&lt;nav&gt;</code> with a <code>&lt;ul&gt;</code> list, each <code>&lt;li&gt;</code> holding an <code>&lt;a&gt;</code> link with the address and name. The active link (<code>/kurs</code>) has the class <code>active</code>.'),
          c`const links = [
  { href: '/', label: 'Start' },
  { href: '/kurs', label: 'Kurs' },
  { href: '/kontakt', label: 'Kontakt' },
];
const current = '/kurs';

export default function App() {
  return <nav></nav>;
}
`, c`const links = [
  { href: '/', label: 'Start' },
  { href: '/kurs', label: 'Kurs' },
  { href: '/kontakt', label: 'Kontakt' },
];
const current = '/kurs';

export default function App() {
  return (
    <nav>
      <ul>
        {links.map(l => (
          <li key={l.href}>
            <a href={l.href} className={l.href === current ? 'active' : undefined}>{l.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}`, T('className={l.href === current ? "active" : undefined} – undefined sprawia, że atrybut class w ogóle się nie pojawia.', 'className={l.href === current ? "active" : undefined} – undefined makes the class attribute not appear at all.'), { check: "if (!/\\.map\\(/.test(src)) return '«Zbuduj menu przez map|Build the menu with map»';" }),
      ]
    }
  ]
});
