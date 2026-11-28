// Dział 2: JavaScript – zmienne, funkcje strzałkowe, obiekty
CH({
  id: 'js', icon: { mage: '📜', rogue: '🗝️', cleric: '📿' },
  name: { neutral: 'ModernJavaScript', mage: T('Księga Run JavaScriptu', 'Tome of JavaScript Runes'), rogue: T('Kryjówka Wytrychów', 'Lockpick Hideout'), cleric: T('Świątynia Pierwszych Słów', 'Temple of First Words') },
  topic: T('let i const, typy, szablony tekstowe, ===, funkcje strzałkowe, parametry domyślne i rest, obiekty, destrukturyzacja, ?. i ??', 'let and const, types, template literals, ===, arrow functions, default and rest parameters, objects, destructuring, ?. and ??'),
  outcomes: T('Stosuje nowoczesny JavaScript (ES6+): deklaruje zmienne let/const, rozróżnia typy danych, używa funkcji strzałkowych, obiektów i destrukturyzacji (3.1).', 'Uses modern JavaScript (ES6+): declares let/const variables, tells data types apart, uses arrow functions, objects and destructuring (3.1).'),
  lessons: [
    {
      id: 'vars', title: T('Zmienne, typy i porównania', 'Variables, types and comparisons'),
      theory: T(`<p>Zmienne deklarujemy przez <code>let</code> (wartość może się zmienić) albo <code>const</code> (stała – nie da się przypisać nowej wartości). Starego <code>var</code> już nie używamy.</p>
<pre>let score = 0;
score = 10;           // OK
const name = 'Kapi';  // const: bez ponownego przypisania</pre>
<p>Typy podstawowe: <code>number</code>, <code>string</code>, <code>boolean</code>, <code>undefined</code>, <code>null</code>, <code>bigint</code>, <code>symbol</code>; do tego <code>object</code> (obiekty, tablice, funkcje). Typ sprawdzisz operatorem <code>typeof</code>.</p>
<p><b>Szablony tekstowe</b> (<i>template literals</i>) piszemy w odwrotnych apostrofach i wstawiamy wartości przez <code>\${…}</code>:</p>
<pre>const age = 5;
console.log(\`\${name} ma \${age} lat\`);  // Kapi ma 5 lat</pre>
<p>Porównuj zawsze przez <code>===</code> i <code>!==</code> – sprawdzają wartość <b>i typ</b>. Stare <code>==</code> zamienia typy (<code>'5' == 5</code> to <code>true</code>), co prowadzi do błędów.</p>
<p>W warunkach wartości <b>fałszywe</b> (<i>falsy</i>) to: <code>false</code>, <code>0</code>, <code>''</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code>. Wszystko inne – także <code>'0'</code>, <code>[]</code> i <code>{}</code> – jest prawdziwe (<i>truthy</i>).</p>`,
      `<p>We declare variables with <code>let</code> (the value can change) or <code>const</code> (a constant – no new value can be assigned). We no longer use the old <code>var</code>.</p>
<pre>let score = 0;
score = 10;           // OK
const name = 'Kapi';  // const: no re-assignment</pre>
<p>Primitive types: <code>number</code>, <code>string</code>, <code>boolean</code>, <code>undefined</code>, <code>null</code>, <code>bigint</code>, <code>symbol</code>; plus <code>object</code> (objects, arrays, functions). Check a type with the <code>typeof</code> operator.</p>
<p><b>Template literals</b> are written in backticks and insert values with <code>\${…}</code>:</p>
<pre>const age = 5;
console.log(\`\${name} is \${age}\`);  // Kapi is 5</pre>
<p>Always compare with <code>===</code> and <code>!==</code> – they check the value <b>and the type</b>. The old <code>==</code> converts types (<code>'5' == 5</code> is <code>true</code>), which leads to bugs.</p>
<p>In conditions the <b>falsy</b> values are: <code>false</code>, <code>0</code>, <code>''</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code>. Everything else – including <code>'0'</code>, <code>[]</code> and <code>{}</code> – is <b>truthy</b>.</p>`),
      more: T(`<p><code>typeof null</code> zwraca <code>'object'</code> – to stary błąd języka, który zostawiono dla zgodności. <code>let</code> i <code>const</code> mają zasięg <b>blokowy</b> (widoczne tylko w <code>{ }</code>, w których powstały).</p>`, `<p><code>typeof null</code> returns <code>'object'</code> – an old bug of the language kept for compatibility. <code>let</code> and <code>const</code> are <b>block-scoped</b> (visible only inside the <code>{ }</code> where they were created).</p>`),
      ex: [
        EX(c`const name = 'Kapi';
let age = 5;
age = age + 1;
console.log(\`\${name} ma \${age} lat\`);
console.log(typeof name, typeof age, typeof true, typeof undefined);`, T('Szablon tekstowy wstawia wartości zmiennych, a typeof mówi, jakiego typu jest wartość.', 'A template literal inserts variable values, and typeof tells the type of a value.'), { scene: { s: 'boxes', vars: [['name', "'Kapi'", 'string'], ['age', '6', 'number']] } }),
        EX(c`console.log('5' == 5, '5' === 5);
console.log(0 == false, 0 === false);
const values = [0, '0', '', [], null, 'Kapi'];
console.log(values.map(v => (v ? 'truthy' : 'falsy')));`, T('== zamienia typy, === nie. Pusty tekst i 0 są fałszywe, a tekst "0" i pusta tablica – prawdziwe.', '== converts types, === does not. An empty string and 0 are falsy, while the string "0" and an empty array are truthy.')),
      ],
      tasks: [
        OUT(1, c`const a = 3;
let b = 4;
b = b * a;
console.log(\`a=\${a}, b=\${b}\`);`, ['a=3, b=12', 'a=3, b=4', 'a=${a}, b=${b}', 'a=12, b=3'], T('b = 4 * 3 = 12, a szablon tekstowy wstawia obie wartości.', 'b = 4 * 3 = 12, and the template literal inserts both values.')),
        OUT(1, c`console.log(typeof 42, typeof 'hi', typeof [1, 2]);`, ['number string object', 'number string array', 'int string array', 'number text object'], T('Tablica w JavaScripcie to obiekt, więc typeof zwraca "object". Do sprawdzania tablic służy Array.isArray().', 'An array in JavaScript is an object, so typeof returns "object". Use Array.isArray() to check for arrays.')),
        QZ(1, T('Którą deklarację wybierzesz dla wartości, która <b>nie będzie</b> ponownie przypisywana?', 'Which declaration do you choose for a value that will <b>not</b> be re-assigned?'), ['const', 'let', 'var', 'static'], T('const chroni przed przypadkowym przypisaniem nowej wartości – to domyślny wybór.', 'const protects against accidentally assigning a new value – it is the default choice.')),
        FILL(1, T('Uzupełnij szablon tekstowy, aby program wypisał <code>Kapi zjadł 3 pomarańcze</code>.', 'Fill in the template literal so that the program prints <code>Kapi zjadł 3 pomarańcze</code>.'), c`const who = 'Kapi';
const n = 3;
console.log(\`\${who} zjadł ___ pomarańcze\`);`, ['${n}'], T('W szablonie tekstowym wartość wstawiamy przez ${…}.', 'In a template literal a value is inserted with ${…}.'), { expect: 'Kapi zjadł 3 pomarańcze' }),
        BUG(1, c`const price = 10;
const qty = 3;
console.log(\`Razem: \${price * qty} zł\`);
console.log(\`Rabat: \${discount} zł\`);`, 3, 'console.log(`Rabat: ${0} zł`);', T('Zmienna discount nie została zadeklarowana – JavaScript zgłasza ReferenceError: discount is not defined.', 'The variable discount was never declared – JavaScript throws ReferenceError: discount is not defined.'), { fixcheck: false }),
        OUT(2, c`console.log('5' == 5, '5' === 5, null == undefined, null === undefined);`, ['true false true false', 'false false true false', 'true true true true', 'true false false false'], T('== zamienia typy (i traktuje null i undefined jak równe), === wymaga identycznego typu.', '== converts types (and treats null and undefined as equal), === requires the same type.')),
        OUT(2, c`const items = [0, '0', '', 'Kapi', null, []];
console.log(items.filter(Boolean).length);`, ['3', '2', '4', '6'], T('filter(Boolean) zostawia wartości prawdziwe: "0", "Kapi" i [] – czyli 3.', 'filter(Boolean) keeps the truthy values: "0", "Kapi" and [] – that is 3.')),
        QZ(2, T('Co wypisze <code>console.log(0.1 + 0.2 === 0.3)</code>?', 'What does <code>console.log(0.1 + 0.2 === 0.3)</code> print?'), ['false', 'true', 'NaN', 'SyntaxError'], T('Liczby zmiennoprzecinkowe nie są dokładne: 0.1 + 0.2 = 0.30000000000000004. Do porównań kwot używaj zaokrągleń albo groszy (liczb całkowitych).', 'Floating point numbers are not exact: 0.1 + 0.2 = 0.30000000000000004. For money use rounding or cents (integers).')),
        CODE(2, T('Napisz funkcję <code>describe(x)</code>, która zwraca tekst <code>"wartość: X, typ: T"</code>, np. <code>describe(5)</code> → <code>wartość: 5, typ: number</code>. Użyj szablonu tekstowego i <code>typeof</code>.', 'Write a function <code>describe(x)</code> that returns the text <code>"wartość: X, typ: T"</code>, e.g. <code>describe(5)</code> → <code>wartość: 5, typ: number</code>. Use a template literal and <code>typeof</code>.'),
          c`function describe(x) {

}
`, c`function describe(x) {
  return \`wartość: \${x}, typ: \${typeof x}\`;
}`, [{ append: "console.log(describe(5));\nconsole.log(describe('Kapi'));\nconsole.log(describe(true));", o: 'wartość: 5, typ: number\nwartość: Kapi, typ: string\nwartość: true, typ: boolean' }], T('return `wartość: ${x}, typ: ${typeof x}`;', 'return `wartość: ${x}, typ: ${typeof x}`;')),
        BUG(2, c`const input = '7';
const lucky = 7;
if (input == lucky) {
  console.log('Wygrana!');
} else {
  console.log('Spróbuj jeszcze');
}
console.log(input + lucky);`, 7, 'console.log(Number(input) + lucky);', T('input to tekst "7", więc + skleja teksty: "77". Najpierw zamień tekst na liczbę: Number(input) + lucky daje 14.', 'input is the string "7", so + joins strings: "77". Convert the text to a number first: Number(input) + lucky gives 14.'), { noerr: true, expect: 'Wygrana!\n14' }),
        OUT(3, c`let x = 1;
{
  let x = 2;
  console.log(x);
}
console.log(x);`, ['2\n1', '2\n2', '1\n1', '1\n2'], T('let ma zasięg blokowy: wewnętrzne x istnieje tylko w { }, zewnętrzne zostaje równe 1.', 'let is block-scoped: the inner x exists only inside { }, the outer one stays 1.')),
        OUT(3, c`console.log(typeof null, typeof NaN, typeof (() => 1));`, ['object number function', 'null NaN function', 'object NaN object', 'null number object'], T('typeof null to "object" (stary błąd języka), NaN to liczba ("Not a Number" jest typu number), a funkcja ma własny typ "function".', 'typeof null is "object" (an old bug of the language), NaN is a number ("Not a Number" is of type number), and a function has its own type "function".')),
        CODE(3, T('Napisz funkcję <code>isEmpty(value)</code>, która zwraca <code>true</code> dla: <code>null</code>, <code>undefined</code>, pustego tekstu (także samych spacji) i pustej tablicy. Dla innych wartości – <code>false</code> (także dla <code>0</code> i <code>false</code>!).', 'Write a function <code>isEmpty(value)</code> that returns <code>true</code> for: <code>null</code>, <code>undefined</code>, an empty string (also only spaces) and an empty array. Otherwise <code>false</code> (also for <code>0</code> and <code>false</code>!).'),
          c`function isEmpty(value) {

}
`, c`function isEmpty(value) {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
}`, [{ append: "console.log(isEmpty(null), isEmpty(undefined), isEmpty('  '), isEmpty([]));\nconsole.log(isEmpty(0), isEmpty(false), isEmpty('Kapi'), isEmpty([1]));", o: 'true true true true\nfalse false false false' }], T('Sprawdzaj typy po kolei: === null / undefined, typeof value === "string" (z trim()), Array.isArray(value).', 'Check the types one by one: === null / undefined, typeof value === "string" (with trim()), Array.isArray(value).')),
      ]
    },
    {
      id: 'arrows', title: T('Funkcje strzałkowe i parametry', 'Arrow functions and parameters'),
      theory: T(`<p><b>Funkcja strzałkowa</b> (<i>arrow function</i>) to krótszy zapis funkcji:</p>
<pre>function add(a, b) { return a + b; }   // klasyczna
const add = (a, b) => a + b;           // strzałkowa</pre>
<ul><li>jeden parametr – nawiasy można pominąć: <code>n => n * 2</code>,</li>
<li>bez parametrów – puste nawiasy: <code>() => 'Hi'</code>,</li>
<li>bez klamer wynik zwraca się sam (<i>implicit return</i>); z klamrami potrzebny jest <code>return</code>,</li>
<li>żeby zwrócić obiekt bez <code>return</code>, otocz go nawiasami: <code>() => ({ ok: true })</code>.</li></ul>
<p><b>Parametr domyślny</b> działa, gdy argument nie został podany (jest <code>undefined</code>): <code>(name = 'gość') => …</code></p>
<p><b>Parametr rest</b> <code>...nums</code> zbiera wszystkie pozostałe argumenty w tablicę: <code>const sum = (...nums) => nums.reduce((a, b) => a + b, 0);</code></p>
<p>W Reakcie funkcje strzałkowe są wszędzie – komponenty, obsługa zdarzeń, callbacki do <code>map</code>.</p>`,
      `<p>An <b>arrow function</b> is a shorter way to write a function:</p>
<pre>function add(a, b) { return a + b; }   // classic
const add = (a, b) => a + b;           // arrow</pre>
<ul><li>one parameter – the brackets can be skipped: <code>n => n * 2</code>,</li>
<li>no parameters – empty brackets: <code>() => 'Hi'</code>,</li>
<li>without braces the result is returned automatically (<i>implicit return</i>); with braces you need <code>return</code>,</li>
<li>to return an object without <code>return</code>, wrap it in brackets: <code>() => ({ ok: true })</code>.</li></ul>
<p>A <b>default parameter</b> is used when the argument is missing (it is <code>undefined</code>): <code>(name = 'guest') => …</code></p>
<p>A <b>rest parameter</b> <code>...nums</code> collects all remaining arguments into an array: <code>const sum = (...nums) => nums.reduce((a, b) => a + b, 0);</code></p>
<p>In React arrow functions are everywhere – components, event handlers, callbacks for <code>map</code>.</p>`),
      more: T(`<p>Funkcja strzałkowa nie ma własnego <code>this</code> – bierze je z otoczenia. Dlatego nie używamy jej jako metody obiektu, która korzysta z <code>this</code>. Deklaracja <code>function</code> jest <b>wynoszona</b> (<i>hoisting</i>) – można ją wywołać przed miejscem, w którym jest zapisana; funkcji w <code>const</code> – nie.</p>`, `<p>An arrow function has no <code>this</code> of its own – it takes it from the surroundings. That is why we do not use it as an object method that relies on <code>this</code>. A <code>function</code> declaration is <b>hoisted</b> – you can call it before the place where it is written; a function stored in <code>const</code> – you cannot.</p>`),
      ex: [
        EX(c`const square = n => n * n;
const greet = (name = 'gość') => \`Cześć, \${name}!\`;
const sum = (...nums) => nums.reduce((a, b) => a + b, 0);
const makeUser = (name, age) => ({ name, age });
console.log(square(4), greet(), greet('Kapi'));
console.log(sum(1, 2, 3, 4), makeUser('Ola', 17));`, T('Jeden parametr bez nawiasów, parametr domyślny, rest i zwracanie obiektu w nawiasach.', 'One parameter without brackets, a default parameter, rest, and returning an object in brackets.')),
      ],
      tasks: [
        OUT(1, c`const triple = n => n * 3;
console.log(triple(7));`, ['21', '10', '7', 'n * 3'], T('Bez klamer wynik wyrażenia zwraca się automatycznie: 7 * 3 = 21.', 'Without braces the result is returned automatically: 7 * 3 = 21.')),
        OUT(1, c`const hello = (name = 'gość') => 'Cześć, ' + name;
console.log(hello());
console.log(hello('Ola'));`, ['Cześć, gość\nCześć, Ola', 'Cześć, undefined\nCześć, Ola', 'Cześć, gość\nCześć, gość', 'Cześć, \nCześć, Ola'], T('Parametr domyślny działa, gdy argumentu nie podano.', 'The default parameter is used when no argument is passed.')),
        FILL(1, T('Uzupełnij funkcję strzałkową, która zwraca sumę dwóch liczb.', 'Fill in the arrow function that returns the sum of two numbers.'), c`const add = (a, b) ___ a + b;
console.log(add(2, 5));`, ['=>'], T('Strzałka => oddziela parametry od ciała funkcji.', 'The arrow => separates the parameters from the function body.'), { expect: '7' }),
        QZ(1, T('Który zapis jest poprawną funkcją strzałkową <b>bez parametrów</b>?', 'Which is a correct arrow function <b>without parameters</b>?'), ["() => 'Hi'", "=> 'Hi'", "function => 'Hi'", "(=> 'Hi')"], T('Bez parametrów piszemy puste nawiasy przed strzałką.', 'With no parameters we write empty brackets before the arrow.')),
        BUG(1, c`const nums = [1, 2, 3];
const half = nums.map(n => { n / 2 });
console.log(half);`, 1, 'const half = nums.map(n => n / 2);', T('Z klamrami arrow function potrzebuje return. Najprościej usunąć klamry: n => n / 2.', 'With braces an arrow function needs return. The simplest fix is removing the braces: n => n / 2.'), { noerr: true, expect: '[ 0.5, 1, 1.5 ]' }),
        OUT(2, c`const sum = (...nums) => nums.reduce((a, b) => a + b, 0);
console.log(sum(), sum(5), sum(1, 2, 3));`, ['0 5 6', 'undefined 5 6', '0 5 123', 'NaN 5 6'], T('...nums zbiera argumenty w tablicę (bez argumentów – pustą), a reduce z wartością 0 sumuje ją.', '...nums collects the arguments into an array (empty when there are none), and reduce with 0 sums it.')),
        OUT(2, c`const makePoint = (x, y) => ({ x, y });
const p = makePoint(2, 3);
console.log(p.x + p.y, p);`, ['5 { x: 2, y: 3 }', '5 undefined', 'NaN { x: 2, y: 3 }', '23 { x: 2, y: 3 }'], T('Nawiasy wokół { } mówią, że to obiekt do zwrócenia, a nie ciało funkcji. { x, y } to skrót od { x: x, y: y }.', 'The brackets around { } say it is an object to return, not the function body. { x, y } is short for { x: x, y: y }.')),
        BUG(2, c`const makeUser = name => { name: name, active: true };
const u = makeUser('Kapi');
console.log(u.name);`, 0, "const makeUser = name => ({ name: name, active: true });", T('Klamry po strzałce są traktowane jak ciało funkcji, więc "name:" to etykieta i pojawia się błąd składni. Obiekt trzeba otoczyć nawiasami ({ … }).', 'Braces after the arrow are treated as the function body, so "name:" becomes a label and causes a syntax error. Wrap the object in brackets ({ … }).')),
        CODE(2, T('Napisz funkcję strzałkową <code>maxOf</code> z parametrem rest, która zwraca największą z podanych liczb, a bez argumentów – <code>null</code>.', 'Write an arrow function <code>maxOf</code> with a rest parameter that returns the largest of the given numbers, or <code>null</code> with no arguments.'),
          c`const maxOf = // Twój kod
`, c`const maxOf = (...nums) => (nums.length ? Math.max(...nums) : null);`, [{ append: 'console.log(maxOf(3, 9, 2));\nconsole.log(maxOf(-5));\nconsole.log(maxOf());', o: '9\n-5\nnull' }], T('(...nums) => nums.length ? Math.max(...nums) : null', '(...nums) => nums.length ? Math.max(...nums) : null')),
        FILL(2, T('Uzupełnij wywołanie, aby przekazać elementy tablicy jako osobne argumenty.', 'Fill in the call to pass the array items as separate arguments.'), c`const scores = [4, 11, 7];
console.log(Math.max(___));`, ['...scores'], T('Spread w wywołaniu rozkłada tablicę na argumenty: Math.max(4, 11, 7).', 'Spread in a call unpacks the array into arguments: Math.max(4, 11, 7).'), { expect: '11' }),
        OUT(3, c`console.log(hi('Kapi'));
function hi(name) {
  return 'Hi ' + name;
}`, ['Hi Kapi', 'ReferenceError', 'undefined', 'Hi undefined'], T('Deklaracja function jest wynoszona (hoisting) – można ją wywołać, zanim pojawi się w kodzie.', 'A function declaration is hoisted – you can call it before it appears in the code.')),
        BUG(3, c`console.log(bye('Kapi'));
const bye = name => 'Bye ' + name;`, 0, "console.log('Bye Kapi');", T('Funkcja zapisana w const nie jest wynoszona – przed linią z deklaracją jest w „martwej strefie” (TDZ): ReferenceError: Cannot access \'bye\' before initialization.', 'A function stored in const is not hoisted – before its declaration line it is in the “temporal dead zone”: ReferenceError: Cannot access \'bye\' before initialization.'), { fixcheck: false }),
        OUT(3, c`const counter = {
  count: 0,
  inc() { this.count++; return this.count; },
  incArrow: () => typeof this,
};
console.log(counter.inc(), counter.inc(), counter.incArrow());`, ['1 2 undefined', '1 2 object', '1 1 undefined', '0 1 object'], T('Metoda inc ma this = counter. Funkcja strzałkowa nie ma własnego this – w module bierze this z zewnątrz (tu undefined).', 'The inc method has this = counter. An arrow function has no own this – in a module it takes this from outside (undefined here).'), { file: 'index.mjs', code: c`const counter = {
  count: 0,
  inc() { this.count++; return this.count; },
  incArrow: () => typeof this,
};
console.log(counter.inc(), counter.inc(), counter.incArrow());
export {};` }),
        CODE(3, T('Napisz funkcję strzałkową <code>pipe(...fns)</code>, która zwraca funkcję <code>x => …</code> wywołującą podane funkcje <b>po kolei</b> (pierwsza na x, druga na wyniku pierwszej itd.). Np. <code>pipe(add1, double)(5)</code> → 12.', 'Write an arrow function <code>pipe(...fns)</code> that returns a function <code>x => …</code> calling the given functions <b>in order</b> (the first on x, the second on the first result, etc.). E.g. <code>pipe(add1, double)(5)</code> → 12.'),
          c`const pipe = // Twój kod
`, c`const pipe = (...fns) => x => fns.reduce((acc, fn) => fn(acc), x);`, [{ append: 'const add1 = x => x + 1;\nconst double = x => x * 2;\nconsole.log(pipe(add1, double)(5), pipe(double, add1)(5), pipe()(7));', o: '12 11 7' }], T('Parametr rest ...fns i reduce: fns.reduce((acc, fn) => fn(acc), x).', 'A rest parameter ...fns and reduce: fns.reduce((acc, fn) => fn(acc), x).')),
      ]
    },
    {
      id: 'objects', title: T('Obiekty i destrukturyzacja', 'Objects and destructuring'),
      theory: T(`<p><b>Obiekt</b> przechowuje dane jako pary <b>klucz: wartość</b>. Do pól sięgamy kropką albo nawiasami:</p>
<pre>const kapi = { name: 'Kapi', age: 5, food: ['🍊'] };
kapi.name;        // 'Kapi'
kapi['age'];      // 5 (przydatne, gdy klucz jest w zmiennej)</pre>
<p><b>Destrukturyzacja</b> wyciąga pola do zmiennych – w React używamy jej non stop (propsy, <code>useState</code>):</p>
<pre>const { name, age } = kapi;            // z obiektu
const { city = 'Warszawa' } = kapi;    // z wartością domyślną
const [first, second] = ['🍊', '🍉'];  // z tablicy</pre>
<p><b>Skróty</b>: <code>{ name, age }</code> zamiast <code>{ name: name, age: age }</code>.</p>
<p><b>Opcjonalne łańcuchowanie</b> <code>?.</code> zwraca <code>undefined</code> zamiast błędu, gdy po drodze jest <code>null</code>/<code>undefined</code>: <code>user?.address?.city</code>. Operator <code>??</code> podaje wartość zastępczą tylko dla <code>null</code> i <code>undefined</code> (a <code>||</code> – dla każdej wartości fałszywej, także 0 i pustego tekstu).</p>
<p><code>Object.keys</code>, <code>Object.values</code> i <code>Object.entries</code> zamieniają obiekt w tablicę, a <code>JSON.stringify</code> / <code>JSON.parse</code> – w tekst JSON i z powrotem.</p>`,
      `<p>An <b>object</b> stores data as <b>key: value</b> pairs. We reach the fields with a dot or brackets:</p>
<pre>const kapi = { name: 'Kapi', age: 5, food: ['🍊'] };
kapi.name;        // 'Kapi'
kapi['age'];      // 5 (handy when the key is in a variable)</pre>
<p><b>Destructuring</b> pulls fields out into variables – in React we use it all the time (props, <code>useState</code>):</p>
<pre>const { name, age } = kapi;            // from an object
const { city = 'Warsaw' } = kapi;      // with a default value
const [first, second] = ['🍊', '🍉'];  // from an array</pre>
<p><b>Shorthand</b>: <code>{ name, age }</code> instead of <code>{ name: name, age: age }</code>.</p>
<p><b>Optional chaining</b> <code>?.</code> returns <code>undefined</code> instead of an error when something on the way is <code>null</code>/<code>undefined</code>: <code>user?.address?.city</code>. The <code>??</code> operator gives a fallback only for <code>null</code> and <code>undefined</code> (while <code>||</code> does it for every falsy value, including 0 and an empty string).</p>
<p><code>Object.keys</code>, <code>Object.values</code> and <code>Object.entries</code> turn an object into an array, and <code>JSON.stringify</code> / <code>JSON.parse</code> turn it into JSON text and back.</p>`),
      more: T(`<p>Destrukturyzacja działa też w parametrach funkcji: <code>function Card({ title, price }) { … }</code> – dokładnie tak wyglądają komponenty Reacta. Zmienną można przy okazji przemianować: <code>const { name: userName } = user;</code></p>`, `<p>Destructuring also works in function parameters: <code>function Card({ title, price }) { … }</code> – this is exactly what React components look like. You can rename a variable on the way: <code>const { name: userName } = user;</code></p>`),
      ex: [
        EX(c`const kapi = { name: 'Kapi', age: 5, address: { city: 'Warszawa' } };
const { name, age, hobby = 'pływanie' } = kapi;
const [first, ...rest] = ['🍊', '🍉', '🍎'];
console.log(name, age, hobby);
console.log(first, rest);
console.log(kapi.address?.city, kapi.job?.title);`, T('Destrukturyzacja obiektu z wartością domyślną, tablicy z resztą i bezpieczny dostęp przez ?.', 'Destructuring an object with a default value, an array with the rest, and safe access with ?.'), { scene: { s: 'boxes', vars: [['name', "'Kapi'", 'string'], ['age', '5', 'number'], ['hobby', "'pływanie'", 'string'], ['first', "'🍊'", 'string']] } }),
        EX(c`const stock = { oranges: 4, melons: 0 };
console.log(stock.melons || 'brak', stock.melons ?? 'brak');
for (const [fruit, n] of Object.entries(stock)) {
  console.log(\`\${fruit}: \${n}\`);
}
const json = JSON.stringify(stock);
console.log(json, JSON.parse(json).oranges);`, T('|| zamienia też 0, a ?? tylko null/undefined. Object.entries daje pary [klucz, wartość], a JSON zamienia obiekt w tekst.', '|| also replaces 0, while ?? only replaces null/undefined. Object.entries gives [key, value] pairs, and JSON turns an object into text.')),
      ],
      tasks: [
        OUT(1, c`const user = { name: 'Ola', age: 17 };
const { name, age } = user;
console.log(name, age);`, ['Ola 17', 'name age', 'undefined undefined', '{ name: \'Ola\', age: 17 }'], T('Destrukturyzacja tworzy zmienne name i age z pól obiektu.', 'Destructuring creates the variables name and age from the object fields.')),
        OUT(1, c`const [a, b] = ['🍊', '🍉', '🍎'];
console.log(a, b);`, ['🍊 🍉', '🍊 🍎', '🍉 🍎', "[ '🍊', '🍉' ]"], T('Destrukturyzacja tablicy bierze elementy po kolei; nadmiarowe są pomijane.', 'Array destructuring takes the items in order; extra ones are skipped.')),
        FILL(1, T('Uzupełnij destrukturyzację, aby wyciągnąć pole <code>city</code>.', 'Fill in the destructuring to pull out the <code>city</code> field.'), c`const place = { city: 'Gdańsk', zip: '80-001' };
const { ___ } = place;
console.log(city);`, ['city'], T('Nazwa zmiennej w { } musi być taka jak klucz w obiekcie.', 'The variable name inside { } must match the key in the object.'), { expect: 'Gdańsk' }),
        QZ(1, T('Co zwraca <code>user?.address?.city</code>, gdy <code>user</code> nie ma pola <code>address</code>?', 'What does <code>user?.address?.city</code> return when <code>user</code> has no <code>address</code> field?'), ['undefined', 'null', "TypeError: Cannot read properties of undefined", "''"], T('?. przerywa łańcuch i zwraca undefined zamiast zgłaszać błąd.', '?. stops the chain and returns undefined instead of throwing an error.')),
        BUG(1, c`const user = { name: 'Kapi' };
console.log(user.name);
console.log(user.address.city);`, 2, 'console.log(user.address?.city);', T('user.address to undefined, a odczyt pola z undefined zgłasza TypeError: Cannot read properties of undefined (reading \'city\'). Pomoże ?.', 'user.address is undefined, and reading a field of undefined throws TypeError: Cannot read properties of undefined (reading \'city\'). ?. helps.')),
        OUT(2, c`const stock = { oranges: 4, melons: 0 };
console.log(stock.melons || 10, stock.melons ?? 10, stock.kiwi ?? 10);`, ['10 0 10', '0 0 10', '10 10 10', '0 0 undefined'], T('|| zamienia każdą wartość fałszywą (także 0), a ?? tylko null i undefined.', '|| replaces any falsy value (including 0), and ?? only null and undefined.')),
        OUT(2, c`const prices = { apple: 2, pear: 3 };
console.log(Object.keys(prices), Object.values(prices).reduce((a, b) => a + b, 0));`, ["[ 'apple', 'pear' ] 5", "[ 'apple', 'pear' ] 23", '[ 2, 3 ] 5', "[ 'apple', 'pear' ] undefined"], T('Object.keys zwraca tablicę kluczy, a Object.values – tablicę wartości.', 'Object.keys returns an array of keys, and Object.values an array of values.')),
        CODE(2, T('Napisz funkcję <code>label({ name, price, currency = "zł" })</code> z destrukturyzacją w parametrze, która zwraca tekst <code>"NAZWA – CENA WALUTA"</code>, np. <code>Pomarańcza – 2.5 zł</code>.', 'Write a function <code>label({ name, price, currency = "zł" })</code> with destructuring in the parameter that returns the text <code>"NAME – PRICE CURRENCY"</code>, e.g. <code>Pomarańcza – 2.5 zł</code>.'),
          c`function label(product) {

}
`, c`function label({ name, price, currency = 'zł' }) {
  return \`\${name} – \${price} \${currency}\`;
}`, [{ append: "console.log(label({ name: 'Pomarańcza', price: 2.5 }));\nconsole.log(label({ name: 'Mapa', price: 15, currency: 'EUR' }));", o: 'Pomarańcza – 2.5 zł\nMapa – 15 EUR' }], T('function label({ name, price, currency = "zł" }) { return `${name} – ${price} ${currency}`; }', 'function label({ name, price, currency = "zł" }) { return `${name} – ${price} ${currency}`; }')),
        BUG(2, c`const config = { volume: 0, theme: 'dark' };
const volume = config.volume || 50;
const theme = config.theme || 'light';
console.log(volume, theme);`, 1, 'const volume = config.volume ?? 50;', T('Głośność 0 to poprawna wartość, ale || traktuje 0 jak „brak” i podstawia 50. Użyj ??.', 'Volume 0 is a valid value, but || treats 0 as “missing” and puts 50. Use ??.'), { noerr: true, expect: '0 dark' }),
        FILL(2, T('Uzupełnij tak, aby program wypisał wszystkie pary <code>klucz=wartość</code>.', 'Fill in so that the program prints all <code>key=value</code> pairs.'), c`const kapi = { name: 'Kapi', age: 5 };
for (const [key, value] of Object.___(kapi)) {
  console.log(\`\${key}=\${value}\`);
}`, ['entries'], T('Object.entries zwraca tablicę par [klucz, wartość], które od razu destrukturyzujemy w pętli.', 'Object.entries returns an array of [key, value] pairs, which we destructure right in the loop.'), { expect: 'name=Kapi\nage=5' }),
        OUT(3, c`const user = { name: 'Kapi', stats: { level: 3 } };
const { name: nick, stats: { level }, role = 'gracz' } = user;
console.log(nick, level, role);`, ['Kapi 3 gracz', 'undefined 3 gracz', 'Kapi undefined gracz', 'Kapi 3 undefined'], T('name: nick przemianowuje zmienną, stats: { level } sięga w głąb obiektu, a role dostaje wartość domyślną.', 'name: nick renames the variable, stats: { level } reaches inside the object, and role gets the default value.')),
        OUT(3, c`const text = '{"name":"Kapi","tags":["swim","eat"]}';
const obj = JSON.parse(text);
obj.tags.push('nap');
console.log(obj.tags.length, JSON.stringify({ a: 1, b: undefined, c: null }));`, ['3 {"a":1,"c":null}', '3 {"a":1,"b":undefined,"c":null}', '2 {"a":1,"c":null}', '3 {"a":1,"b":null,"c":null}'], T('JSON.parse tworzy zwykły obiekt. JSON.stringify pomija pola z undefined (w JSON nie ma undefined), a null zostawia.', 'JSON.parse creates a plain object. JSON.stringify skips fields with undefined (JSON has no undefined) but keeps null.')),
        CODE(3, T('Napisz funkcję <code>pick(obj, keys)</code>, która zwraca <b>nowy</b> obiekt tylko z podanymi kluczami (pomija klucze, których nie ma w <code>obj</code>). Np. <code>pick({ a: 1, b: 2, c: 3 }, ["a", "c", "x"])</code> → <code>{ a: 1, c: 3 }</code>.', 'Write a function <code>pick(obj, keys)</code> that returns a <b>new</b> object with only the given keys (skipping keys missing in <code>obj</code>). E.g. <code>pick({ a: 1, b: 2, c: 3 }, ["a", "c", "x"])</code> → <code>{ a: 1, c: 3 }</code>.'),
          c`function pick(obj, keys) {

}
`, c`function pick(obj, keys) {
  return Object.fromEntries(keys.filter(k => k in obj).map(k => [k, obj[k]]));
}`, [{ append: "const user = { name: 'Kapi', age: 5, password: 'secret' };\nconsole.log(pick(user, ['name', 'age']));\nconsole.log(pick({ a: 1, b: 2, c: 3 }, ['a', 'c', 'x']), user.password);", o: "{ name: 'Kapi', age: 5 }\n{ a: 1, c: 3 } secret" }], T('Przefiltruj klucze (k in obj), zbuduj pary [k, obj[k]] i zamień je w obiekt przez Object.fromEntries – albo użyj reduce.', 'Filter the keys (k in obj), build [k, obj[k]] pairs and turn them into an object with Object.fromEntries – or use reduce.')),
      ]
    }
  ]
});
