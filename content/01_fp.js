// Dział 1: Programowanie funkcyjne
CH({
  id: 'fp', icon: { mage: '🔮', rogue: '🧤', cleric: '🕊️' },
  name: { neutral: 'Functional', mage: T('Księga Czystych Formuł', 'Tome of Pure Formulas'), rogue: T('Kryjówka Bez Śladów', 'Traceless Hideout'), cleric: T('Świątynia Czystości', 'Temple of Purity') },
  topic: T('czyste funkcje, niezmienność, funkcje wyższego rzędu, domknięcia, map / filter / reduce', 'pure functions, immutability, higher-order functions, closures, map / filter / reduce'),
  outcomes: T('Stosuje JavaScript w stylu funkcyjnym: pisze czyste funkcje, nie modyfikuje danych wejściowych, używa funkcji wyższego rzędu, domknięć oraz metod map, filter i reduce (3.1).', 'Uses JavaScript in a functional style: writes pure functions, does not modify input data, uses higher-order functions, closures and the map, filter and reduce methods (3.1).'),
  lessons: [
    {
      id: 'pure', title: T('Czyste funkcje i niezmienność', 'Pure functions and immutability'),
      theory: T(`<p><b>Programowanie funkcyjne</b> to styl, w którym program składamy z małych funkcji – takich jak wzory w matematyce. React jest zbudowany na tym pomyśle: komponent to funkcja, która z danych robi widok.</p>
<p><b>Czysta funkcja</b> (<i>pure function</i>):</p>
<ul><li>dla tych samych argumentów <b>zawsze</b> zwraca ten sam wynik,</li><li><b>nie ma efektów ubocznych</b> – nie zmienia zmiennych spoza siebie, nie zmienia swoich argumentów, nie wypisuje nic w konsoli, nie wysyła żądań.</li></ul>
<pre>function add(a, b) {   // czysta
  return a + b;
}
let total = 0;
function addToTotal(x) { // NIEczysta – zmienia zmienną z zewnątrz
  total += x;
  return total;
}</pre>
<p><b>Niezmienność</b> (<i>immutability</i>) oznacza, że zamiast zmieniać istniejącą tablicę lub obiekt, tworzymy <b>nową kopię</b> ze zmianą. Służy do tego <b>operator rozproszenia</b> <code>...</code> (spread):</p>
<pre>const fruits = ['🍊', '🍎'];
const more = [...fruits, '🍉'];        // nowa tablica
const kapi = { name: 'Kapi', age: 5 };
const older = { ...kapi, age: 6 };     // nowy obiekt, age nadpisane</pre>
<p><code>const</code> blokuje tylko <b>ponowne przypisanie</b> zmiennej (<code>fruits = …</code> zgłosi błąd). Zawartość tablicy czy obiektu nadal da się zmienić (<code>fruits.push(…)</code>) – dlatego niezmienności pilnujemy sami.</p>`,
      `<p><b>Functional programming</b> is a style where a program is built from small functions – like formulas in maths. React is built on this idea: a component is a function that turns data into a view.</p>
<p>A <b>pure function</b>:</p>
<ul><li>for the same arguments <b>always</b> returns the same result,</li><li>has <b>no side effects</b> – it does not change variables outside itself, does not change its arguments, does not print to the console, does not send requests.</li></ul>
<pre>function add(a, b) {   // pure
  return a + b;
}
let total = 0;
function addToTotal(x) { // NOT pure – changes an outside variable
  total += x;
  return total;
}</pre>
<p><b>Immutability</b> means that instead of changing an existing array or object, we create a <b>new copy</b> with the change. The <b>spread operator</b> <code>...</code> does this:</p>
<pre>const fruits = ['🍊', '🍎'];
const more = [...fruits, '🍉'];        // a new array
const kapi = { name: 'Kapi', age: 5 };
const older = { ...kapi, age: 6 };     // a new object, age overwritten</pre>
<p><code>const</code> only blocks <b>re-assigning</b> the variable (<code>fruits = …</code> throws an error). The contents of an array or object can still be changed (<code>fruits.push(…)</code>) – so we keep things immutable ourselves.</p>`),
      more: T(`<p>Spread robi <b>płytką kopię</b>: kopiuje tylko pierwszy poziom. Tablica schowana w obiekcie jest nadal wspólna dla oryginału i kopii. Głęboką kopię zrobi <code>structuredClone(obj)</code>.</p><p><code>Object.freeze(obj)</code> „zamraża” obiekt – zmiany jego pól są ignorowane (w trybie ścisłym zgłaszają błąd).</p>`,
        `<p>Spread makes a <b>shallow copy</b>: it copies only the first level. An array hidden inside an object is still shared by the original and the copy. <code>structuredClone(obj)</code> makes a deep copy.</p><p><code>Object.freeze(obj)</code> “freezes” an object – changes to its fields are ignored (in strict mode they throw an error).</p>`),
      ex: [
        EX(c`let total = 0;
function addToTotal(x) {
  total += x;
  return total;
}
function add(a, b) {
  return a + b;
}
console.log(add(2, 3), add(2, 3));
console.log(addToTotal(2), addToTotal(2));`, T('Czysta funkcja add zawsze daje 5. addToTotal za drugim razem zwraca coś innego, bo pamięta stan poza sobą.', 'The pure add always gives 5. addToTotal returns something different the second time, because it keeps state outside itself.')),
        EX(c`const fruits = ['🍊', '🍎'];
const more = [...fruits, '🍉'];
const kapi = { name: 'Kapi', age: 5 };
const older = { ...kapi, age: 6 };
console.log(fruits.length, more.length);
console.log(kapi.age, older.age);`, T('Spread tworzy nowe tablice i obiekty – oryginały zostają nietknięte.', 'Spread creates new arrays and objects – the originals stay untouched.'), { scene: { s: 'cards', items: [['[...fruits, "🍉"]', '3 elementy', 'nowa tablica'], ['{ ...kapi, age: 6 }', 'age: 6', 'nowy obiekt'], ['kapi.age', '5', 'bez zmian']] } }),
      ],
      tasks: [
        OUT(1, c`function add(a, b) {
  return a + b;
}
console.log(add(4, 6));
console.log(add(4, 6));`, ['10\n10', '10\n20', '46\n46', '10'], T('Czysta funkcja dla tych samych argumentów zawsze zwraca ten sam wynik.', 'A pure function always returns the same result for the same arguments.')),
        QZ(1, T('Która funkcja jest <b>czysta</b>?', 'Which function is <b>pure</b>?'), ['const square = n => n * n;', 'const log = n => console.log(n);', 'const push = n => list.push(n);', 'const rnd = () => Math.random();'],
          T('square zależy tylko od argumentu i niczego nie zmienia. console.log, list.push i Math.random to efekty uboczne albo wynik zależny od czegoś z zewnątrz.', 'square depends only on its argument and changes nothing. console.log, list.push and Math.random are side effects or depend on something outside.')),
        OUT(1, c`const nums = [1, 2];
const copy = [...nums, 3];
console.log(nums.length, copy.length);`, ['2 3', '3 3', '2 2', '3 2'], T('Spread kopiuje elementy do NOWEJ tablicy, więc nums ma nadal 2 elementy.', 'Spread copies the items into a NEW array, so nums still has 2 items.')),
        FILL(1, T('Uzupełnij, aby <code>copy</code> było <b>kopią</b> tablicy <code>nums</code> z dodaną liczbą 4.', 'Fill in so that <code>copy</code> is a <b>copy</b> of <code>nums</code> with the number 4 added.'), c`const nums = [1, 2, 3];
const copy = [___, 4];
console.log(nums, copy);`, ['...nums'], T('Operator ... rozprasza elementy tablicy wewnątrz nowej tablicy.', 'The ... operator spreads the array items inside a new array.'), { expect: '[ 1, 2, 3 ] [ 1, 2, 3, 4 ]' }),
        BUG(1, c`const name = 'Kapi';
console.log(name);
name = 'Ola';
console.log(name);`, 2, "const newName = 'Ola';", T('Do zmiennej const nie można przypisać nowej wartości – JavaScript zgłasza TypeError: Assignment to constant variable.', 'You cannot assign a new value to a const variable – JavaScript throws TypeError: Assignment to constant variable.'), { fixcheck: false }),
        OUT(2, c`function addItem(list, item) {
  list.push(item);
  return list;
}
const a = [1];
const b = addItem(a, 2);
console.log(a.length, a === b);`, ['2 true', '1 false', '2 false', '1 true'], T('push zmienia oryginalną tablicę, a funkcja zwraca tę samą tablicę – a i b to jeden obiekt. To NIE jest czysta funkcja.', 'push changes the original array and the function returns the same array – a and b are one object. This is NOT a pure function.')),
        QZ(2, T('Co jest <b>efektem ubocznym</b> funkcji?', 'What is a <b>side effect</b> of a function?'), [T('Zmiana czegoś poza funkcją, np. zmiennej globalnej albo argumentu', 'Changing something outside the function, e.g. a global variable or an argument'), T('Zwrócenie wyniku przez return', 'Returning a result with return'), T('Użycie parametru w obliczeniach', 'Using a parameter in a calculation'), T('Utworzenie zmiennej lokalnej', 'Creating a local variable')],
          T('Efekt uboczny to każdy ślad, który funkcja zostawia poza sobą: zmiana zmiennych z zewnątrz, argumentów, zapis do pliku, console.log, żądanie HTTP.', 'A side effect is any trace a function leaves outside itself: changing outside variables or arguments, writing a file, console.log, an HTTP request.')),
        OUT(2, c`const base = { a: 1, b: 2 };
const o = { ...base, b: 3, c: 4 };
console.log(o);`, ['{ a: 1, b: 3, c: 4 }', '{ a: 1, b: 2, c: 4 }', '{ a: 1, b: 2, b: 3, c: 4 }', '{ b: 3, c: 4 }'], T('Pola wpisane po ...base nadpisują te skopiowane wcześniej.', 'Fields written after ...base overwrite the ones copied before.')),
        CODE(2, T('Napisz <b>czystą</b> funkcję <code>addItem(list, item)</code>, która zwraca <b>nową</b> tablicę z dodanym elementem i nie zmienia <code>list</code>.', 'Write a <b>pure</b> function <code>addItem(list, item)</code> that returns a <b>new</b> array with the item added and does not change <code>list</code>.'),
          c`function addItem(list, item) {
  // zwróć NOWĄ tablicę
}
`, c`function addItem(list, item) {
  return [...list, item];
}`, [{ append: c`const a = [1, 2];
const b = addItem(a, 3);
console.log(a, b, a === b);`, o: '[ 1, 2 ] [ 1, 2, 3 ] false' }, { append: c`console.log(addItem([], 'x'));`, o: "[ 'x' ]" }], T('return [...list, item];', 'return [...list, item];')),
        BUG(2, c`function rename(user, name) {
  user.name = name;
  return user;
}
const kapi = { name: 'Kapi' };
const boss = rename(kapi, 'Boss');
console.log(kapi.name, boss.name);`, 1, 'return { ...user, name };', T('Funkcja zmienia przekazany obiekt, więc zmienia się też kapi. Czysta wersja zwraca nowy obiekt: { ...user, name }.', 'The function changes the object it gets, so kapi changes too. The pure version returns a new object: { ...user, name }.'), { noerr: true, expect: 'Kapi Boss' }),
        OUT(3, c`const a = { name: 'Kapi', tags: ['swim'] };
const b = { ...a };
b.name = 'Ola';
b.tags.push('eat');
console.log(a.name, a.tags.length);`, ['Kapi 2', 'Ola 2', 'Kapi 1', 'Ola 1'], T('Spread robi płytką kopię: name jest skopiowane, ale tablica tags jest wspólna dla a i b.', 'Spread makes a shallow copy: name is copied, but the tags array is shared by a and b.')),
        OUT(3, c`const point = Object.freeze({ x: 1 });
point.x = 2;
const moved = { ...point, x: 2 };
console.log(point.x, moved.x);`, ['1 2', '2 2', '1 1', '2 1'], T('Zamrożonego obiektu nie da się zmienić (w zwykłym skrypcie zmiana jest po cichu ignorowana). Nowy obiekt ze spreadem można utworzyć bez problemu.', 'A frozen object cannot be changed (in a normal script the change is silently ignored). A new object made with spread is fine.')),
        CODE(3, T('Napisz czystą funkcję <code>withAge(user, age)</code>, która zwraca <b>nowy</b> obiekt użytkownika z nowym wiekiem. Pozostałe pola mają się skopiować, a <code>user</code> ma zostać bez zmian.', 'Write a pure function <code>withAge(user, age)</code> that returns a <b>new</b> user object with the new age. Other fields must be copied and <code>user</code> must stay unchanged.'),
          c`function withAge(user, age) {

}
`, c`function withAge(user, age) {
  return { ...user, age };
}`, [{ append: c`const u = { name: 'Kapi', age: 5 };
const v = withAge(u, 6);
console.log(u.age, v.age, u === v, v.name);`, o: '5 6 false Kapi' }], T('Użyj spreadu: { ...user, age }', 'Use spread: { ...user, age }')),
      ]
    },
    {
      id: 'hof', title: T('Funkcje wyższego rzędu i domknięcia', 'Higher-order functions and closures'),
      theory: T(`<p>W JavaScripcie funkcja jest <b>wartością</b> – tak jak liczba czy tekst. Można ją zapisać w zmiennej, przekazać jako argument i zwrócić z innej funkcji.</p>
<p><b>Funkcja wyższego rzędu</b> (<i>higher-order function</i>) przyjmuje funkcję jako argument albo zwraca funkcję. Funkcję przekazaną jako argument nazywamy <b>callbackiem</b>.</p>
<pre>function twice(fn, x) {      // funkcja wyższego rzędu
  return fn(fn(x));
}
const addOne = n => n + 1;   // callback
twice(addOne, 5);            // 7</pre>
<p>Uwaga na nawiasy: <code>twice(addOne, 5)</code> przekazuje <b>funkcję</b>, a <code>twice(addOne(), 5)</code> przekazałoby jej <b>wynik</b>.</p>
<p><b>Domknięcie</b> (<i>closure</i>) to funkcja, która „pamięta” zmienne z miejsca, w którym powstała – nawet gdy tamta funkcja już się skończyła:</p>
<pre>function makeCounter() {
  let n = 0;
  return () => ++n;   // pamięta n
}
const next = makeCounter();
next(); next();       // 1, 2</pre>
<p>Hooki Reacta (np. <code>useState</code>) działają właśnie dzięki domknięciom.</p>`,
      `<p>In JavaScript a function is a <b>value</b> – just like a number or a string. You can store it in a variable, pass it as an argument and return it from another function.</p>
<p>A <b>higher-order function</b> takes a function as an argument or returns a function. A function passed as an argument is called a <b>callback</b>.</p>
<pre>function twice(fn, x) {      // a higher-order function
  return fn(fn(x));
}
const addOne = n => n + 1;   // a callback
twice(addOne, 5);            // 7</pre>
<p>Watch the brackets: <code>twice(addOne, 5)</code> passes the <b>function</b>, while <code>twice(addOne(), 5)</code> would pass its <b>result</b>.</p>
<p>A <b>closure</b> is a function that “remembers” the variables from the place where it was created – even after that function has finished:</p>
<pre>function makeCounter() {
  let n = 0;
  return () => ++n;   // remembers n
}
const next = makeCounter();
next(); next();       // 1, 2</pre>
<p>React hooks (e.g. <code>useState</code>) work thanks to closures.</p>`),
      more: T(`<p>Funkcja zwracająca funkcję pozwala „przygotować” wywołanie z częścią argumentów (<i>currying</i>): <code>const multiply = a => b => a * b; const triple = multiply(3);</code></p>`, `<p>A function that returns a function lets you “prepare” a call with some of the arguments (<i>currying</i>): <code>const multiply = a => b => a * b; const triple = multiply(3);</code></p>`),
      ex: [
        EX(c`function twice(fn, x) {
  return fn(fn(x));
}
const addOne = n => n + 1;
const double = n => n * 2;
console.log(twice(addOne, 5));
console.log(twice(double, 5));`, T('twice dostaje funkcję i wywołuje ją dwa razy – raz dodaje 1, raz mnoży przez 2.', 'twice gets a function and calls it twice – once it adds 1, once it multiplies by 2.')),
        EX(c`function makeCounter() {
  let n = 0;
  return () => ++n;
}
const a = makeCounter();
const b = makeCounter();
a();
a();
console.log(a(), b());`, T('Każde wywołanie makeCounter tworzy własne n – a i b liczą osobno.', 'Every makeCounter call creates its own n – a and b count separately.'), { scene: { s: 'boxes', vars: [['a → n', '3', 'closure'], ['b → n', '1', 'closure']] } }),
      ],
      tasks: [
        OUT(1, c`function twice(fn, x) {
  return fn(fn(x));
}
console.log(twice(x => x * 2, 3));`, ['12', '6', '9', '36'], T('3 * 2 = 6, potem 6 * 2 = 12.', '3 * 2 = 6, then 6 * 2 = 12.')),
        QZ(1, T('Czym jest <b>callback</b>?', 'What is a <b>callback</b>?'), [T('Funkcją przekazaną jako argument do innej funkcji', 'A function passed as an argument to another function'), T('Funkcją, która nie ma nazwy', 'A function without a name'), T('Zmienną, która przechowuje liczbę', 'A variable that stores a number'), T('Błędem w kodzie', 'A bug in the code')],
          T('Callback to funkcja, którą przekazujemy innej funkcji, żeby ta ją wywołała, np. arr.forEach(callback).', 'A callback is a function we pass to another function so that it calls it, e.g. arr.forEach(callback).')),
        FILL(1, T('Uzupełnij tak, aby <code>forEach</code> wywołał funkcję <code>show</code> dla każdego elementu.', 'Fill in so that <code>forEach</code> calls the function <code>show</code> for every item.'), c`function show(x) {
  console.log(x);
}
[1, 2, 3].forEach(___);`, ['show'], T('Przekazujemy samą funkcję – bez nawiasów. forEach sam ją wywoła.', 'We pass the function itself – without brackets. forEach will call it.'), { expect: '1\n2\n3' }),
        OUT(1, c`const greet = name => 'Hi ' + name;
const hello = greet;
console.log(hello('Kapi'));`, ['Hi Kapi', 'greet', 'undefined', 'Hi name'], T('Funkcja jest wartością – hello wskazuje na tę samą funkcję co greet.', 'A function is a value – hello points to the same function as greet.')),
        BUG(1, c`function sayHi() {
  console.log('Hi!');
}
setTimeout(sayHi(), 1000);`, 3, 'setTimeout(sayHi, 1000);', T('sayHi() wywołuje funkcję od razu i przekazuje jej wynik (undefined). setTimeout potrzebuje samej funkcji: setTimeout(sayHi, 1000).', 'sayHi() calls the function right away and passes its result (undefined). setTimeout needs the function itself: setTimeout(sayHi, 1000).')),
        OUT(2, c`function makeCounter() {
  let n = 0;
  return () => ++n;
}
const a = makeCounter();
const b = makeCounter();
a();
a();
console.log(a(), b());`, ['3 1', '3 3', '1 1', '2 1'], T('Każdy licznik ma własne n zapamiętane w domknięciu.', 'Each counter has its own n remembered in a closure.')),
        OUT(2, c`const multiply = a => b => a * b;
const triple = multiply(3);
console.log(triple(5), multiply(2)(4));`, ['15 8', '8 15', '35 24', 'NaN NaN'], T('multiply(3) zwraca funkcję b => 3 * b. multiply(2)(4) to 2 * 4.', 'multiply(3) returns the function b => 3 * b. multiply(2)(4) is 2 * 4.')),
        QZ(2, T('Czym jest <b>domknięcie</b> (closure)?', 'What is a <b>closure</b>?'), [T('Funkcją, która pamięta zmienne z miejsca, w którym powstała', 'A function that remembers the variables from where it was created'), T('Zamknięciem programu', 'Closing the program'), T('Funkcją bez parametrów', 'A function without parameters'), T('Blokiem try/catch', 'A try/catch block')],
          T('Funkcja wewnętrzna ma dostęp do zmiennych funkcji zewnętrznej, także po jej zakończeniu.', 'An inner function has access to the variables of the outer function, even after it has finished.')),
        CODE(2, T('Napisz funkcję <code>applyTimes(fn, n, x)</code>, która wywoła <code>fn</code> na <code>x</code> dokładnie <code>n</code> razy i zwróci wynik (np. <code>applyTimes(x => x + 2, 3, 1)</code> → 7).', 'Write a function <code>applyTimes(fn, n, x)</code> that applies <code>fn</code> to <code>x</code> exactly <code>n</code> times and returns the result (e.g. <code>applyTimes(x => x + 2, 3, 1)</code> → 7).'),
          c`function applyTimes(fn, n, x) {

}
`, c`function applyTimes(fn, n, x) {
  let result = x;
  for (let i = 0; i < n; i++) {
    result = fn(result);
  }
  return result;
}`, [{ append: 'console.log(applyTimes(x => x + 2, 3, 1));\nconsole.log(applyTimes(x => x * 2, 4, 1));\nconsole.log(applyTimes(x => x - 1, 0, 9));', o: '7\n16\n9' }], T('Pętla for od 0 do n i w każdym kroku result = fn(result).', 'A for loop from 0 to n and in each step result = fn(result).')),
        FILL(2, T('Uzupełnij funkcję zwracającą funkcję, aby program wypisał <code>Hello, Kapi!</code>.', 'Fill in the function that returns a function so that the program prints <code>Hello, Kapi!</code>.'), c`function makeGreeter(greeting) {
  return function (name) {
    return ___ + ', ' + name + '!';
  };
}
const hi = makeGreeter('Hello');
console.log(hi('Kapi'));`, ['greeting'], T('Wewnętrzna funkcja pamięta greeting z makeGreeter – to domknięcie.', 'The inner function remembers greeting from makeGreeter – that is a closure.'), { expect: 'Hello, Kapi!' }),
        OUT(3, c`const fns = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns.map(f => f()));`, ['[ 3, 3, 3 ]', '[ 0, 1, 2 ]', '[ 2, 2, 2 ]', '[ 1, 2, 3 ]'], T('var tworzy jedną zmienną i dla całej pętli. Funkcje odczytują ją później, gdy i = 3. Z let każda iteracja miałaby własne i.', 'var creates one variable i for the whole loop. The functions read it later, when i = 3. With let every iteration would have its own i.')),
        CODE(3, T('Napisz funkcję <code>once(fn)</code>, która zwraca nową funkcję. Za pierwszym wywołaniem ma wywołać <code>fn</code> i zapamiętać wynik, a przy kolejnych zwracać zapamiętany wynik <b>bez</b> ponownego wywołania <code>fn</code>.', 'Write a function <code>once(fn)</code> that returns a new function. On the first call it calls <code>fn</code> and remembers the result; on later calls it returns the remembered result <b>without</b> calling <code>fn</code> again.'),
          c`function once(fn) {

}
`, c`function once(fn) {
  let done = false;
  let result;
  return () => {
    if (!done) {
      result = fn();
      done = true;
    }
    return result;
  };
}`, [{ append: c`let calls = 0;
const init = once(() => { calls++; return 42; });
console.log(init(), init(), calls);`, o: '42 42 1' }], T('Domknięcie z dwiema zmiennymi: czy już wywołano (done) i zapamiętany wynik.', 'A closure with two variables: whether it was called (done) and the remembered result.')),
        BUG(3, c`const compose = (f, g) => x => g(f(x));
const add1 = x => x + 1;
const double = x => x * 2;
// compose(f, g)(x) ma liczyć f(g(x))
console.log(compose(add1, double)(5));`, 0, 'const compose = (f, g) => x => f(g(x));', T('compose(f, g) ma najpierw wywołać g, a potem f: f(g(x)). Tu kolejność jest odwrotna, więc wychodzi 12 zamiast 11.', 'compose(f, g) should call g first and then f: f(g(x)). Here the order is reversed, so we get 12 instead of 11.'), { noerr: true, expect: '11' }),
        QZ(3, T('Która z poniższych to <b>funkcja wyższego rzędu</b>?', 'Which of these is a <b>higher-order function</b>?'), ['arr.map(fn)', 'Math.max(1, 2)', 'parseInt("42")', 'String(5)'],
          T('map przyjmuje funkcję jako argument. Pozostałe przyjmują tylko zwykłe wartości.', 'map takes a function as an argument. The others take only plain values.')),
      ]
    },
    {
      id: 'mfr', title: T('map, filter i reduce', 'map, filter and reduce'),
      theory: T(`<p>Trzy najważniejsze metody tablic w programowaniu funkcyjnym. Żadna z nich <b>nie zmienia</b> oryginalnej tablicy:</p>
<ul><li><code>map(fn)</code> – zamienia <b>każdy</b> element i zwraca nową tablicę <b>tej samej długości</b>,</li>
<li><code>filter(fn)</code> – zostawia tylko elementy, dla których <code>fn</code> zwraca <code>true</code>,</li>
<li><code>reduce(fn, start)</code> – „zwija” tablicę do jednej wartości (sumy, obiektu, rekordu…). Funkcja dostaje <b>akumulator</b> i kolejny element.</li></ul>
<pre>const prices = [10, 25, 4, 60];
prices.map(p => p * 2);                  // [20, 50, 8, 120]
prices.filter(p => p < 20);              // [10, 4]
prices.reduce((acc, p) => acc + p, 0);   // 99</pre>
<p>Przydają się też: <code>find</code> (pierwszy pasujący element albo <code>undefined</code>), <code>some</code> / <code>every</code> (czy któryś / czy każdy spełnia warunek), <code>toSorted</code> (posortowana kopia).</p>
<p>W Reakcie <code>map</code> zamienia tablicę danych na listę elementów, a <code>filter</code> usuwa element ze stanu bez zmiany oryginału.</p>`,
      `<p>The three most important array methods in functional programming. None of them <b>changes</b> the original array:</p>
<ul><li><code>map(fn)</code> – transforms <b>every</b> item and returns a new array of <b>the same length</b>,</li>
<li><code>filter(fn)</code> – keeps only the items for which <code>fn</code> returns <code>true</code>,</li>
<li><code>reduce(fn, start)</code> – “folds” the array into one value (a sum, an object, a record…). The function gets an <b>accumulator</b> and the next item.</li></ul>
<pre>const prices = [10, 25, 4, 60];
prices.map(p => p * 2);                  // [20, 50, 8, 120]
prices.filter(p => p < 20);              // [10, 4]
prices.reduce((acc, p) => acc + p, 0);   // 99</pre>
<p>Also useful: <code>find</code> (the first matching item or <code>undefined</code>), <code>some</code> / <code>every</code> (whether any / every item meets a condition), <code>toSorted</code> (a sorted copy).</p>
<p>In React <code>map</code> turns an array of data into a list of elements, and <code>filter</code> removes an item from state without changing the original.</p>`),
      more: T(`<p>Arrow function z klamrami <code>{ }</code> potrzebuje <code>return</code>: <code>n => { return n * 2; }</code>. Bez klamer wynik zwraca się sam: <code>n => n * 2</code>.</p><p><code>sort</code> zmienia tablicę i domyślnie sortuje jak teksty (<code>[10, 1, 5].sort()</code> → <code>[1, 10, 5]</code>). Do liczb podaj porównanie: <code>(a, b) => a - b</code>.</p>`,
        `<p>An arrow function with braces <code>{ }</code> needs <code>return</code>: <code>n => { return n * 2; }</code>. Without braces the result is returned automatically: <code>n => n * 2</code>.</p><p><code>sort</code> changes the array and by default sorts like text (<code>[10, 1, 5].sort()</code> → <code>[1, 10, 5]</code>). For numbers pass a comparison: <code>(a, b) => a - b</code>.</p>`),
      ex: [
        EX(c`const prices = [10, 25, 4, 60];
const cheap = prices.filter(p => p < 20);
const sum = prices.reduce((acc, p) => acc + p, 0);
const withVat = prices.map(p => (p * 1.23).toFixed(2));
console.log(cheap, sum);
console.log(withVat);`, T('filter wybiera, reduce sumuje, map przelicza każdy element – a prices zostaje bez zmian.', 'filter picks, reduce sums, map converts every item – and prices stays unchanged.'), { scene: { s: 'pipe', stages: [['prices', ['10', '25', '4', '60']], ['filter(p < 20)', ['10', '4']], ['reduce(+)', ['99']]] } }),
        EX(c`const users = [
  { name: 'Kapi', age: 5 },
  { name: 'Ola', age: 17 },
  { name: 'Ala', age: 16 },
];
const names = users.filter(u => u.age > 10).map(u => u.name);
const oldest = users.reduce((a, b) => (b.age > a.age ? b : a));
console.log(names, oldest.name);`, T('Metody można łączyć w łańcuch: najpierw filter, potem map.', 'The methods can be chained: filter first, then map.')),
      ],
      tasks: [
        OUT(1, c`console.log([1, 2, 3].map(x => x * 10));`, ['[ 10, 20, 30 ]', '[ 1, 2, 3 ]', '60', '[ 10 ]'], T('map wywołuje funkcję dla każdego elementu i zbiera wyniki w nowej tablicy.', 'map calls the function for every item and collects the results in a new array.')),
        OUT(1, c`const nums = [1, 2, 3, 4, 5, 6];
console.log(nums.filter(n => n % 2 === 0));`, ['[ 2, 4, 6 ]', '[ 1, 3, 5 ]', '[ false, true, false, true, false, true ]', '3'], T('filter zostawia elementy, dla których warunek jest prawdziwy – tu liczby parzyste.', 'filter keeps the items for which the condition is true – here the even numbers.')),
        FILL(1, T('Uzupełnij, aby <code>sum</code> było sumą liczb (30).', 'Fill in so that <code>sum</code> is the sum of the numbers (30).'), c`const sum = [5, 10, 15].reduce((acc, x) => acc ___ x, 0);
console.log(sum);`, ['+'], T('Akumulator zaczyna od 0 i w każdym kroku dodajemy kolejny element.', 'The accumulator starts at 0 and in each step we add the next item.'), { expect: '30' }),
        QZ(1, T('Co zwraca <code>arr.map(fn)</code>?', 'What does <code>arr.map(fn)</code> return?'), [T('Nową tablicę o tej samej długości co arr', 'A new array of the same length as arr'), T('Zmienioną tablicę arr', 'The changed arr array'), T('Jedną wartość, np. sumę', 'A single value, e.g. a sum'), T('Pierwszy element, dla którego fn zwraca true', 'The first item for which fn returns true')],
          T('map nie zmienia oryginału – tworzy nową tablicę z wynikami fn dla każdego elementu.', 'map does not change the original – it creates a new array with the results of fn for every item.')),
        BUG(1, c`const nums = [1, 2, 3];
const doubled = nums.map(n => { n * 2 });
console.log(doubled);`, 1, 'const doubled = nums.map(n => n * 2);', T('Arrow function z klamrami potrzebuje return. Bez niego każdy wynik to undefined.', 'An arrow function with braces needs return. Without it every result is undefined.'), { noerr: true, expect: '[ 2, 4, 6 ]' }),
        OUT(2, c`const r = [1, 2, 3, 4].filter(n => n % 2).map(n => n * n);
console.log(r);`, ['[ 1, 9 ]', '[ 4, 16 ]', '[ 1, 4, 9, 16 ]', '[ 2, 4 ]'], T('n % 2 to 1 (prawda) dla nieparzystych: zostają 1 i 3, a potem map podnosi je do kwadratu.', 'n % 2 is 1 (truthy) for odd numbers: 1 and 3 stay, then map squares them.')),
        OUT(2, c`const users = [{ id: 1, name: 'Kapi' }, { id: 2, name: 'Ola' }];
console.log(users.find(u => u.id === 2).name, users.filter(u => u.id > 5).length);`, ['Ola 0', 'Ola undefined', 'Kapi 0', '2 0'], T('find zwraca pierwszy pasujący obiekt, a filter – tablicę (tu pustą).', 'find returns the first matching object, and filter returns an array (empty here).')),
        CODE(2, T('Napisz funkcję <code>totalPrice(cart)</code>, która za pomocą <code>reduce</code> zwraca łączną cenę koszyka: suma <code>price * qty</code> wszystkich pozycji. Dla pustego koszyka – 0.', 'Write a function <code>totalPrice(cart)</code> that uses <code>reduce</code> to return the total price of the cart: the sum of <code>price * qty</code> of all items. For an empty cart – 0.'),
          c`function totalPrice(cart) {

}
`, c`function totalPrice(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}`, [{ append: c`console.log(totalPrice([{ name: 'orange', price: 2.5, qty: 4 }, { name: 'melon', price: 12, qty: 1 }]));
console.log(totalPrice([]));`, o: '22\n0' }], T('reduce((sum, item) => sum + item.price * item.qty, 0)', 'reduce((sum, item) => sum + item.price * item.qty, 0)'), { check: "if (!/\\.reduce\\s*\\(/.test(src)) return '«Użyj metody reduce|Use the reduce method»';" }),
        OUT(2, c`const nums = [3, 8, 1];
console.log(nums.some(n => n > 5), nums.every(n => n > 5));`, ['true false', 'false true', 'true true', 'false false'], T('some: czy KTÓRYŚ element spełnia warunek (8 > 5 – tak). every: czy KAŻDY (3 > 5 – nie).', 'some: does ANY item meet the condition (8 > 5 – yes). every: does EVERY item (3 > 5 – no).')),
        FILL(2, T('Uzupełnij funkcję porównującą, aby liczby posortowały się rosnąco.', 'Fill in the comparison function so that the numbers are sorted in ascending order.'), c`const sorted = [10, 1, 5].toSorted((a, b) => ___);
console.log(sorted);`, [['a - b', 'a-b']], T('Ujemny wynik oznacza, że a ma być przed b. a - b daje kolejność rosnącą.', 'A negative result means a goes before b. a - b gives ascending order.'), { expect: '[ 1, 5, 10 ]' }),
        OUT(3, c`const fruits = ['🍊', '🍎', '🍊', '🍉', '🍊'];
const count = fruits.reduce((acc, f) => {
  acc[f] = (acc[f] || 0) + 1;
  return acc;
}, {});
console.log(count['🍊'], Object.keys(count).length);`, ['3 3', '3 5', '5 3', '1 3'], T('reduce buduje obiekt-licznik: 🍊 występuje 3 razy, a różnych owoców są 3.', 'reduce builds a counter object: 🍊 appears 3 times and there are 3 different fruits.')),
        CODE(3, T('Napisz funkcję <code>namesByCity(users)</code>, która używając <code>reduce</code> zwraca obiekt: kluczem jest miasto, a wartością tablica imion osób z tego miasta (w kolejności z wejścia).', 'Write a function <code>namesByCity(users)</code> that uses <code>reduce</code> to return an object: the key is a city and the value is an array of the names of people from that city (in input order).'),
          c`function namesByCity(users) {

}
`, c`function namesByCity(users) {
  return users.reduce((acc, u) => {
    acc[u.city] = [...(acc[u.city] || []), u.name];
    return acc;
  }, {});
}`, [{ append: c`console.log(namesByCity([{ name: 'Kapi', city: 'Warsaw' }, { name: 'Ola', city: 'Krakow' }, { name: 'Ala', city: 'Warsaw' }]));
console.log(namesByCity([]));`, o: "{ Warsaw: [ 'Kapi', 'Ala' ], Krakow: [ 'Ola' ] }\n{}" }], T('Zacznij od pustego obiektu {} i dla każdej osoby dopisz imię do tablicy acc[u.city].', 'Start with an empty object {} and for each person add the name to the array acc[u.city].'), { check: "if (!/\\.reduce\\s*\\(/.test(src)) return '«Użyj metody reduce|Use the reduce method»';" }),
        BUG(3, c`function sum(list) {
  return list.reduce((acc, x) => acc + x);
}
console.log(sum([1, 2, 3]));
console.log(sum([]));`, 1, 'return list.reduce((acc, x) => acc + x, 0);', T('reduce bez wartości początkowej na pustej tablicy zgłasza TypeError: Reduce of empty array with no initial value. Dodaj 0 jako drugi argument.', 'reduce without an initial value on an empty array throws TypeError: Reduce of empty array with no initial value. Add 0 as the second argument.')),
      ]
    }
  ]
});
