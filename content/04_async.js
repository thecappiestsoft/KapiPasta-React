// Dział 4: JavaScript asynchroniczny
CH({
  id: 'async', icon: { mage: '⏳', rogue: '🕰️', cleric: '🔔' },
  name: { neutral: 'AsyncJavaScript', mage: T('Księga Zaklęć Opóźnionych', 'Tome of Delayed Spells'), rogue: T('Kryjówka Cierpliwych', 'Hideout of the Patient'), cleric: T('Świątynia Dzwonów', 'Temple of Bells') },
  topic: T('callbacki, setTimeout i pętla zdarzeń, Promise, then/catch, Promise.all, async/await, try/catch, fetch i JSON', 'callbacks, setTimeout and the event loop, Promise, then/catch, Promise.all, async/await, try/catch, fetch and JSON'),
  outcomes: T('Programuje operacje asynchroniczne w JavaScript: stosuje callbacki, obietnice (Promise), async/await i obsługę błędów; pobiera dane z API przez fetch (3.1).', 'Programs asynchronous operations in JavaScript: uses callbacks, promises, async/await and error handling; downloads data from an API with fetch (3.1).'),
  lessons: [
    {
      id: 'callbacks', title: T('Callbacki i pętla zdarzeń', 'Callbacks and the event loop'),
      theory: T(`<p>JavaScript wykonuje kod w <b>jednym wątku</b> – w danej chwili robi tylko jedną rzecz. Długie operacje (czekanie na czas, sieć, plik) nie blokują programu: zlecamy je i podajemy <b>callback</b>, który zostanie wywołany później.</p>
<pre>console.log('1. zamawiam pizzę');
setTimeout(() => console.log('3. pizza przyjechała'), 2000);
console.log('2. w międzyczasie oglądam film');</pre>
<p>Kolejność: najpierw cały <b>kod synchroniczny</b>, potem <b>mikrozadania</b> (obietnice – <code>then</code>, <code>await</code>), a na końcu <b>makrozadania</b> (timery <code>setTimeout</code>, zdarzenia). Tym zarządza <b>pętla zdarzeń</b> (<i>event loop</i>). Nawet <code>setTimeout(fn, 0)</code> czeka, aż skończy się bieżący kod.</p>
<p><code>setInterval(fn, ms)</code> wywołuje funkcję co <code>ms</code> milisekund, aż do <code>clearInterval(id)</code>.</p>
<p>Callbacki zagnieżdżone w callbackach szybko tworzą „piekło callbacków” (<i>callback hell</i>) – dlatego powstały <b>obietnice</b> i <code>async/await</code>.</p>`,
      `<p>JavaScript runs code in <b>one thread</b> – it does one thing at a time. Long operations (waiting for time, the network, a file) do not block the program: we start them and pass a <b>callback</b> to be called later.</p>
<pre>console.log('1. ordering pizza');
setTimeout(() => console.log('3. the pizza has arrived'), 2000);
console.log('2. watching a film meanwhile');</pre>
<p>Order: first all <b>synchronous code</b>, then <b>microtasks</b> (promises – <code>then</code>, <code>await</code>), and finally <b>macrotasks</b> (timers like <code>setTimeout</code>, events). The <b>event loop</b> manages this. Even <code>setTimeout(fn, 0)</code> waits until the current code finishes.</p>
<p><code>setInterval(fn, ms)</code> calls a function every <code>ms</code> milliseconds until <code>clearInterval(id)</code>.</p>
<p>Callbacks nested in callbacks quickly create “callback hell” – that is why <b>promises</b> and <code>async/await</code> were invented.</p>`),
      ex: [
        EX(c`console.log('1. zamawiam pizzę');
setTimeout(() => console.log('4. pizza przyjechała'), 2000);
setTimeout(() => console.log('3. dzwonek do drzwi'), 0);
Promise.resolve().then(() => console.log('2b. obietnica'));
console.log('2. oglądam film');`, T('Najpierw kod synchroniczny, potem obietnica (mikrozadanie), potem timery – od najkrótszego.', 'First the synchronous code, then the promise (a microtask), then the timers – shortest first.'), { scene: { s: 'loop', groups: [['sync', ['1. zamawiam pizzę', '2. oglądam film']], ['microtask', ['2b. obietnica']], ['timer', ['3. dzwonek do drzwi', '4. pizza przyjechała']]] } }),
        EX(c`let n = 0;
const id = setInterval(() => {
  n++;
  console.log('tik', n);
  if (n === 3) {
    clearInterval(id);
    console.log('koniec');
  }
}, 500);`, T('setInterval powtarza callback, a clearInterval go zatrzymuje.', 'setInterval repeats the callback, and clearInterval stops it.')),
      ],
      tasks: [
        OUT(1, c`console.log('A');
setTimeout(() => console.log('B'), 0);
console.log('C');`, ['A\nC\nB', 'A\nB\nC', 'B\nA\nC', 'C\nA\nB'], T('Callback setTimeout czeka, aż skończy się cały kod synchroniczny – nawet przy 0 ms.', 'The setTimeout callback waits until all synchronous code finishes – even with 0 ms.')),
        OUT(1, c`setTimeout(() => console.log('wolny'), 300);
setTimeout(() => console.log('szybki'), 100);
console.log('start');`, ['start\nszybki\nwolny', 'wolny\nszybki\nstart', 'start\nwolny\nszybki', 'szybki\nwolny\nstart'], T('Timery uruchamiają się po kolei według czasu: 100 ms przed 300 ms.', 'Timers fire in order of their time: 100 ms before 300 ms.')),
        QZ(1, T('Co to znaczy, że JavaScript jest <b>jednowątkowy</b>?', 'What does it mean that JavaScript is <b>single-threaded</b>?'), [T('W danej chwili wykonuje tylko jeden fragment kodu', 'It runs only one piece of code at a time'), T('Może mieć tylko jedną funkcję', 'It can have only one function'), T('Nie potrafi czekać na sieć', 'It cannot wait for the network'), T('Działa tylko w jednej karcie przeglądarki', 'It works only in one browser tab')], T('Jeden wątek wykonuje kod po kolei; czekanie odbywa się „w tle”, a callbacki trafiają do kolejki pętli zdarzeń.', 'One thread runs code one step at a time; waiting happens “in the background” and callbacks go into the event loop queue.')),
        FILL(1, T('Uzupełnij, aby zatrzymać odliczanie po pierwszym tyknięciu.', 'Fill in to stop the countdown after the first tick.'), c`const id = setInterval(() => {
  console.log('tik');
  ___(id);
}, 1000);`, ['clearInterval'], T('clearInterval(id) zatrzymuje powtarzanie setInterval.', 'clearInterval(id) stops a setInterval.'), { expect: 'tik' }),
        OUT(2, c`console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);`, ['1\n4\n3\n2', '1\n2\n3\n4', '1\n4\n2\n3', '1\n3\n4\n2'], T('Kod synchroniczny (1, 4), potem mikrozadanie obietnicy (3), na końcu timer (2).', 'Synchronous code (1, 4), then the promise microtask (3), and finally the timer (2).')),
        OUT(2, c`function later(msg, ms, done) {
  setTimeout(() => {
    console.log(msg);
    done();
  }, ms);
}
later('pierwszy', 200, () => {
  later('drugi', 100, () => console.log('gotowe'));
});`, ['pierwszy\ndrugi\ngotowe', 'drugi\npierwszy\ngotowe', 'pierwszy\ngotowe\ndrugi', 'gotowe\npierwszy\ndrugi'], T('Drugi timer startuje dopiero w callbacku pierwszego – zagnieżdżone callbacki wykonują się po kolei.', 'The second timer starts only in the callback of the first – nested callbacks run in order.')),
        BUG(2, c`let seconds = 3;
const id = setInterval(() => {
  console.log(seconds);
  seconds--;
  if (seconds === 0) clearTimeout(ids);
}, 1000);`, 4, 'if (seconds === 0) clearInterval(id);', T('Zmienna ids nie istnieje (ReferenceError). Interwał zatrzymujemy przez clearInterval(id).', 'The variable ids does not exist (ReferenceError). A setInterval is stopped with clearInterval(id).')),
        CODE(2, T('Napisz funkcję <code>countdown(n)</code>, która co sekundę wypisuje kolejne liczby od <code>n</code> do 1, a potem <code>Start!</code>. Użyj <code>setInterval</code> i <code>clearInterval</code>.', 'Write a function <code>countdown(n)</code> that prints numbers from <code>n</code> down to 1 every second, and then <code>Start!</code>. Use <code>setInterval</code> and <code>clearInterval</code>.'),
          c`function countdown(n) {

}
countdown(3);
`, c`function countdown(n) {
  const id = setInterval(() => {
    console.log(n);
    n--;
    if (n === 0) {
      clearInterval(id);
      console.log('Start!');
    }
  }, 1000);
}
countdown(3);`, [{ o: '3\n2\n1\nStart!' }], T('W callbacku: wypisz n, zmniejsz n; gdy n === 0, clearInterval(id) i wypisz Start!', 'In the callback: print n, decrease n; when n === 0, clearInterval(id) and print Start!'), { check: "if (!/setInterval/.test(src) || !/clearInterval/.test(src)) return '«Użyj setInterval i clearInterval|Use setInterval and clearInterval»';" }),
        OUT(3, c`for (let i = 1; i <= 3; i++) {
  setTimeout(() => console.log(i), i * 100);
}
console.log('pętla gotowa');`, ['pętla gotowa\n1\n2\n3', '1\n2\n3\npętla gotowa', 'pętla gotowa\n4\n4\n4', 'pętla gotowa\n3\n3\n3'], T('Pętla tylko zleca timery i od razu się kończy. let daje każdej iteracji własne i.', 'The loop only schedules the timers and finishes right away. let gives each iteration its own i.')),
        OUT(3, c`setTimeout(() => console.log('timeout'), 0);
Promise.resolve()
  .then(() => console.log('then 1'))
  .then(() => console.log('then 2'));
queueMicrotask(() => console.log('micro'));
console.log('sync');`, ['sync\nthen 1\nmicro\nthen 2\ntimeout', 'sync\nthen 1\nthen 2\nmicro\ntimeout', 'sync\nmicro\nthen 1\nthen 2\ntimeout', 'sync\ntimeout\nthen 1\nmicro\nthen 2'], T('Mikrozadania wykonują się w kolejności zgłoszenia: then 1 i micro są w kolejce od razu, then 2 trafia tam dopiero po then 1. Timer czeka na koniec wszystkich mikrozadań.', 'Microtasks run in the order they were queued: then 1 and micro are queued right away, then 2 only after then 1 runs. The timer waits for all microtasks.')),
        CODE(3, T('Napisz funkcję <code>delayEach(items, ms)</code>, która wypisuje elementy tablicy po kolei – każdy <code>ms</code> milisekund po poprzednim (pierwszy też po <code>ms</code>) – a na końcu wypisuje <code>koniec</code>. Bez <code>setInterval</code>: użyj zagnieżdżonych <code>setTimeout</code> albo rekurencji.', 'Write a function <code>delayEach(items, ms)</code> that prints the array items one by one – each <code>ms</code> milliseconds after the previous one (the first also after <code>ms</code>) – and finally prints <code>koniec</code>. No <code>setInterval</code>: use nested <code>setTimeout</code> or recursion.'),
          c`function delayEach(items, ms) {

}
delayEach(['🍊', '🍉', '🍎'], 500);
`, c`function delayEach(items, ms, i = 0) {
  if (i >= items.length) {
    console.log('koniec');
    return;
  }
  setTimeout(() => {
    console.log(items[i]);
    delayEach(items, ms, i + 1);
  }, ms);
}
delayEach(['🍊', '🍉', '🍎'], 500);`, [{ o: '🍊\n🍉\n🍎\nkoniec' }, { append: "delayEach([], 100);", o: 'koniec\n🍊\n🍉\n🍎\nkoniec' }], T('Funkcja wypisuje jeden element w setTimeout i wywołuje samą siebie dla następnego indeksu.', 'The function prints one item in a setTimeout and calls itself for the next index.'), { check: "if (/setInterval/.test(src)) return '«Bez setInterval – użyj setTimeout|No setInterval – use setTimeout»';" }),
      ]
    },
    {
      id: 'promises', title: T('Obietnice (Promise)', 'Promises'),
      theory: T(`<p><b>Promise</b> (obietnica) to obiekt reprezentujący wynik, który <b>pojawi się później</b>. Ma trzy stany: <i>pending</i> (czeka), <i>fulfilled</i> (spełniona – jest wynik) i <i>rejected</i> (odrzucona – jest błąd).</p>
<pre>const order = new Promise((resolve, reject) => {
  setTimeout(() => resolve('🍕'), 1000);   // albo reject(new Error('Brak sera'))
});
order
  .then(food => console.log('Jem', food))  // gdy spełniona
  .catch(err => console.log(err.message))  // gdy odrzucona
  .finally(() => console.log('Koniec'));   // zawsze</pre>
<p><code>then</code> zwraca <b>nową obietnicę</b> – można je łączyć w łańcuch. Wartość zwrócona z jednego <code>then</code> trafia do następnego, a błąd „przeskakuje” do najbliższego <code>catch</code>.</p>
<p>Kilka obietnic naraz:</p>
<ul><li><code>Promise.all([p1, p2])</code> – czeka na wszystkie; odrzuca się przy pierwszym błędzie,</li>
<li><code>Promise.allSettled([…])</code> – czeka na wszystkie i opisuje wynik każdej,</li>
<li><code>Promise.race([…])</code> – wynik pierwszej, która się rozstrzygnie,</li>
<li><code>Promise.any([…])</code> – pierwsza spełniona.</li></ul>`,
      `<p>A <b>Promise</b> is an object representing a result that <b>will appear later</b>. It has three states: <i>pending</i>, <i>fulfilled</i> (there is a result) and <i>rejected</i> (there is an error).</p>
<pre>const order = new Promise((resolve, reject) => {
  setTimeout(() => resolve('🍕'), 1000);   // or reject(new Error('No cheese'))
});
order
  .then(food => console.log('Eating', food)) // when fulfilled
  .catch(err => console.log(err.message))    // when rejected
  .finally(() => console.log('Done'));       // always</pre>
<p><code>then</code> returns a <b>new promise</b> – they can be chained. The value returned from one <code>then</code> goes to the next, and an error “jumps” to the nearest <code>catch</code>.</p>
<p>Several promises at once:</p>
<ul><li><code>Promise.all([p1, p2])</code> – waits for all of them; rejects on the first error,</li>
<li><code>Promise.allSettled([…])</code> – waits for all and describes the result of each,</li>
<li><code>Promise.race([…])</code> – the result of the first one to settle,</li>
<li><code>Promise.any([…])</code> – the first fulfilled one.</li></ul>`),
      ex: [
        EX(c`const wait = (ms, value) => new Promise(resolve => setTimeout(() => resolve(value), ms));
wait(500, 2)
  .then(n => {
    console.log('dostałem', n);
    return n * 10;
  })
  .then(n => console.log('a potem', n))
  .finally(() => console.log('koniec łańcucha'));
Promise.all([wait(300, '🍊'), wait(100, '🍉')]).then(all => console.log('all:', all));`, T('then przekazuje wynik dalej w łańcuchu. Promise.all zachowuje kolejność z tablicy, choć 🍉 była gotowa wcześniej.', 'then passes the result down the chain. Promise.all keeps the array order, although 🍉 was ready first.')),
      ],
      tasks: [
        OUT(1, c`const p = Promise.resolve(5);
p.then(x => console.log(x * 2));
console.log('najpierw');`, ['najpierw\n10', '10\nnajpierw', '5\nnajpierw', 'najpierw\n5'], T('Callback then zawsze czeka na koniec bieżącego kodu – nawet dla już spełnionej obietnicy.', 'A then callback always waits for the current code to finish – even for an already fulfilled promise.')),
        QZ(1, T('Która metoda obsługuje <b>błąd</b> obietnicy?', 'Which method handles a promise <b>error</b>?'), ['catch', 'then', 'finally', 'resolve'], T('catch dostaje błąd (rejected). finally wykonuje się zawsze, ale nie dostaje błędu.', 'catch receives the error (rejected). finally always runs but does not get the error.')),
        FILL(1, T('Uzupełnij, aby obietnica została <b>spełniona</b> wartością <code>"🍕"</code>.', 'Fill in so that the promise is <b>fulfilled</b> with <code>"🍕"</code>.'), c`const order = new Promise((resolve, reject) => {
  ___('🍕');
});
order.then(food => console.log(food));`, ['resolve'], T('resolve(wartość) spełnia obietnicę, reject(błąd) ją odrzuca.', 'resolve(value) fulfils the promise, reject(error) rejects it.'), { expect: '🍕' }),
        OUT(1, c`Promise.reject(new Error('Brak sera'))
  .then(() => console.log('jem'))
  .catch(e => console.log('Błąd:', e.message))
  .finally(() => console.log('koniec'));`, ['Błąd: Brak sera\nkoniec', 'jem\nkoniec', 'Błąd: Brak sera', 'jem\nBłąd: Brak sera\nkoniec'], T('Odrzucona obietnica pomija then i trafia do catch; finally wykonuje się na końcu.', 'A rejected promise skips then and goes to catch; finally runs at the end.')),
        OUT(2, c`Promise.resolve(1)
  .then(x => x + 1)
  .then(x => { throw new Error('ups ' + x); })
  .then(x => console.log('nie dojdzie', x))
  .catch(e => { console.log(e.message); return 10; })
  .then(x => console.log('dalej', x));`, ['ups 2\ndalej 10', 'ups 2', 'nie dojdzie 2\ndalej 10', 'ups 1\ndalej 10'], T('Błąd przeskakuje do najbliższego catch. catch zwraca 10, więc łańcuch toczy się dalej.', 'The error jumps to the nearest catch. catch returns 10, so the chain continues.')),
        BUG(2, c`function getUser() {
  return new Promise(resolve => {
    setTimeout(() => resolve({ name: 'Kapi' }), 100);
  });
}
const user = getUser();
console.log(user.name);`, 6, "getUser().then(user => console.log(user.name));", T('getUser zwraca obietnicę, a nie użytkownika – user.name to undefined. Wynik odbierz w then (albo przez await).', 'getUser returns a promise, not the user – user.name is undefined. Take the result in then (or with await).'), { noerr: true, expect: 'Kapi' }),
        CODE(2, T('Napisz funkcję <code>wait(ms)</code>, która zwraca obietnicę spełnioną po <code>ms</code> milisekundach. Potem użyj jej w łańcuchu: wypisz <code>start</code>, po 1000 ms <code>minęła sekunda</code>, po kolejnych 500 ms <code>i pół</code>.', 'Write a function <code>wait(ms)</code> that returns a promise fulfilled after <code>ms</code> milliseconds. Then use it in a chain: print <code>start</code>, after 1000 ms <code>minęła sekunda</code>, after another 500 ms <code>i pół</code>.'),
          c`function wait(ms) {

}
`, c`function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
console.log('start');
wait(1000)
  .then(() => {
    console.log('minęła sekunda');
    return wait(500);
  })
  .then(() => console.log('i pół'));`, [{ o: 'start\nminęła sekunda\ni pół' }], T('return new Promise(resolve => setTimeout(resolve, ms)); – a w łańcuchu zwracaj wait(500) z then.', 'return new Promise(resolve => setTimeout(resolve, ms)); – and in the chain return wait(500) from then.'), { check: "if (!/new Promise/.test(src)) return '«wait ma zwracać new Promise|wait must return a new Promise»';" }),
        OUT(3, c`const wait = (ms, v, fail) => new Promise((ok, no) => setTimeout(() => (fail ? no(new Error(v)) : ok(v)), ms));
Promise.allSettled([wait(100, 'A'), wait(50, 'B', true)])
  .then(r => console.log(r.map(x => x.status)));
Promise.race([wait(100, 'A'), wait(50, 'B')]).then(v => console.log('race', v));`, ["race B\n[ 'fulfilled', 'rejected' ]", "[ 'fulfilled', 'rejected' ]\nrace B", "race A\n[ 'fulfilled', 'rejected' ]", "race B\n[ 'rejected', 'fulfilled' ]"], T('race kończy się po 50 ms (B), allSettled czeka na oba (100 ms) i opisuje każdy wynik.', 'race finishes after 50 ms (B), allSettled waits for both (100 ms) and describes every result.')),
        BUG(3, c`function load(name) {
  return new Promise((resolve, reject) => {
    if (!name) reject(new Error('Brak nazwy'));
    resolve('plik ' + name);
  });
}
load('')
  .then(r => console.log(r))
  .then(() => console.log('gotowe'));`, 8, "  .then(() => console.log('gotowe')).catch(e => console.log('Błąd:', e.message));", T('Odrzucona obietnica bez catch to „unhandled rejection” – w Node.js zatrzymuje program. Dodaj .catch na końcu łańcucha.', 'A rejected promise without catch is an “unhandled rejection” – in Node.js it stops the program. Add .catch at the end of the chain.'), { cause: true, fixcheck: true }),
      ]
    },
    {
      id: 'await', title: T('async i await', 'async and await'),
      theory: T(`<p><code>async</code> i <code>await</code> pozwalają pisać kod asynchroniczny tak, jakby był zwykły:</p>
<pre>async function main() {
  const user = await getUser();          // czeka na obietnicę
  const posts = await getPosts(user.id); // a potem na kolejną
  console.log(posts.length);
}</pre>
<ul><li>funkcja <code>async</code> <b>zawsze zwraca obietnicę</b> – <code>return 5</code> daje obietnicę spełnioną wartością 5,</li>
<li><code>await</code> czeka na wynik obietnicy; reszta funkcji „pauzuje”, ale program nie jest blokowany,</li>
<li><code>await</code> działa tylko w funkcji <code>async</code> (oraz na najwyższym poziomie modułu ES).</li></ul>
<p>Błędy łapiemy zwykłym <code>try / catch</code>:</p>
<pre>try {
  const data = await load();
} catch (err) {
  console.log('Nie udało się:', err.message);
}</pre>
<p>Uwaga: kolejne <code>await</code> czekają <b>jedno po drugim</b>. Niezależne zadania uruchom razem: <code>await Promise.all([a(), b()])</code>.</p>`,
      `<p><code>async</code> and <code>await</code> let you write asynchronous code as if it were ordinary code:</p>
<pre>async function main() {
  const user = await getUser();          // waits for a promise
  const posts = await getPosts(user.id); // then for another one
  console.log(posts.length);
}</pre>
<ul><li>an <code>async</code> function <b>always returns a promise</b> – <code>return 5</code> gives a promise fulfilled with 5,</li>
<li><code>await</code> waits for a promise result; the rest of the function “pauses”, but the program is not blocked,</li>
<li><code>await</code> works only inside an <code>async</code> function (and at the top level of an ES module).</li></ul>
<p>Errors are caught with a normal <code>try / catch</code>:</p>
<pre>try {
  const data = await load();
} catch (err) {
  console.log('It failed:', err.message);
}</pre>
<p>Note: consecutive <code>await</code>s wait <b>one after another</b>. Start independent tasks together: <code>await Promise.all([a(), b()])</code>.</p>`),
      ex: [
        EX(c`const wait = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
async function cook() {
  console.log('gotuję...');
  const pasta = await wait(500, '🍝');
  const sauce = await wait(300, '🍅');
  return pasta + sauce;
}
async function main() {
  try {
    const dish = await cook();
    console.log('gotowe:', dish);
  } catch (e) {
    console.log('przypalone!', e.message);
  }
}
main();
console.log('w międzyczasie nakrywam do stołu');`, T('await pauzuje tylko funkcję cook – reszta programu działa dalej.', 'await pauses only the cook function – the rest of the program keeps going.')),
      ],
      tasks: [
        OUT(1, c`async function getNumber() {
  return 7;
}
getNumber().then(n => console.log(n));
console.log(typeof getNumber());`, ['object\n7', '7\nnumber', 'number\n7', '7\nobject'], T('Funkcja async zawsze zwraca obietnicę (typeof → "object"); wartość dostajemy później w then.', 'An async function always returns a promise (typeof → "object"); we get the value later in then.')),
        QZ(1, T('Gdzie można użyć <code>await</code>?', 'Where can you use <code>await</code>?'), [T('W funkcji async (i na górze modułu ES)', 'In an async function (and at the top of an ES module)'), T('W każdej funkcji', 'In any function'), T('Tylko w pętli for', 'Only in a for loop'), T('Tylko w then', 'Only in then')], T('Poza funkcją async await zgłosi błąd składni (z wyjątkiem najwyższego poziomu modułu ES).', 'Outside an async function await is a syntax error (except at the top level of an ES module).')),
        FILL(1, T('Uzupełnij, aby poczekać na wynik obietnicy <code>load()</code>.', 'Fill in to wait for the result of the promise <code>load()</code>.'), c`const load = () => Promise.resolve('dane');
async function main() {
  const d = ___ load();
  console.log(d);
}
main();`, ['await'], T('await rozpakowuje wynik obietnicy.', 'await unwraps the result of a promise.'), { expect: 'dane' }),
        OUT(1, c`async function main() {
  console.log('A');
  await null;
  console.log('C');
}
main();
console.log('B');`, ['A\nB\nC', 'A\nC\nB', 'B\nA\nC', 'A\nB'], T('Do pierwszego await funkcja działa synchronicznie (A). await oddaje sterowanie – wypisuje się B – a reszta funkcji (C) wraca jako mikrozadanie.', 'Up to the first await the function runs synchronously (A). await gives control back – B prints – and the rest of the function (C) returns as a microtask.')),
        OUT(2, c`async function check(n) {
  if (n < 0) throw new Error('ujemna');
  return Math.sqrt(n);
}
async function main() {
  try {
    console.log(await check(9));
    console.log(await check(-1));
    console.log('tu nie dojdzie');
  } catch (e) {
    console.log('Błąd:', e.message);
  }
}
main();`, ['3\nBłąd: ujemna', '3\nNaN\ntu nie dojdzie', 'Błąd: ujemna', '3\nundefined\ntu nie dojdzie'], T('throw w funkcji async odrzuca obietnicę, a await zamienia to w wyjątek złapany przez catch.', 'throw in an async function rejects the promise, and await turns it into an exception caught by catch.')),
        BUG(2, c`const wait = ms => new Promise(r => setTimeout(r, ms));
function main() {
  await wait(100);
  console.log('gotowe');
}
main();`, 1, 'async function main() {', T('await w zwykłej funkcji to błąd składni. Funkcję trzeba oznaczyć jako async.', 'await in a normal function is a syntax error. The function must be marked async.'), { cause: true }),
        CODE(2, T('Napisz funkcję <code>async</code> <code>sumAll(promises)</code>, która dostaje tablicę obietnic liczb, czeka na wszystkie <b>naraz</b> (<code>Promise.all</code>) i zwraca ich sumę.', 'Write an <code>async</code> function <code>sumAll(promises)</code> that gets an array of promises of numbers, waits for all of them <b>at once</b> (<code>Promise.all</code>) and returns their sum.'),
          c`async function sumAll(promises) {

}
`, c`async function sumAll(promises) {
  const nums = await Promise.all(promises);
  return nums.reduce((a, b) => a + b, 0);
}`, [{ append: "const later = (v, ms) => new Promise(r => setTimeout(() => r(v), ms));\nsumAll([later(1, 300), later(2, 100), Promise.resolve(3)]).then(s => console.log(s));\nsumAll([]).then(s => console.log(s));", o: '0\n6' }], T('const nums = await Promise.all(promises); return nums.reduce(...)', 'const nums = await Promise.all(promises); return nums.reduce(...)'), { check: "if (!/Promise\\.all/.test(src)) return '«Użyj Promise.all|Use Promise.all»';" }),
        OUT(3, c`const wait = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));
async function main() {
  const results = [];
  for (const ms of [300, 100, 200]) {
    results.push(await wait(ms, ms));
  }
  console.log(results);
}
main();`, ['[ 300, 100, 200 ]', '[ 100, 200, 300 ]', '[]', '[ 300 ]'], T('await w pętli czeka po kolei, więc wyniki są w kolejności pętli (całość trwa 600 ms).', 'await in a loop waits one by one, so the results follow the loop order (it takes 600 ms in total).')),
        OUT(3, c`async function a() { console.log('a start'); await null; console.log('a end'); }
async function b() { console.log('b start'); await null; console.log('b end'); }
a();
b();
console.log('main');`, ['a start\nb start\nmain\na end\nb end', 'a start\na end\nb start\nb end\nmain', 'main\na start\nb start\na end\nb end', 'a start\nb start\na end\nb end\nmain'], T('Każda funkcja async działa synchronicznie do pierwszego await. Dokończenia wracają jako mikrozadania – po kodzie głównym, w kolejności zgłoszenia.', 'Each async function runs synchronously up to the first await. The rest comes back as microtasks – after the main code, in order.')),
        CODE(3, T('Napisz funkcję <code>async</code> <code>retry(fn, times)</code>, która wywołuje asynchroniczną funkcję <code>fn</code> i zwraca jej wynik. Jeśli <code>fn</code> zgłosi błąd, próbuje ponownie – łącznie najwyżej <code>times</code> razy. Gdy wszystkie próby zawiodą, zgłasza ostatni błąd.', 'Write an <code>async</code> function <code>retry(fn, times)</code> that calls the async function <code>fn</code> and returns its result. If <code>fn</code> throws, it tries again – at most <code>times</code> attempts in total. When all attempts fail, it throws the last error.'),
          c`async function retry(fn, times) {

}
`, c`async function retry(fn, times) {
  let lastError;
  for (let i = 0; i < times; i++) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}`, [{ append: "let n = 0;\nconst flaky = async () => { n++; if (n < 3) throw new Error('fail ' + n); return 'ok po ' + n; };\nretry(flaky, 5).then(r => console.log(r));", o: 'ok po 3' }, { append: "retry(async () => { throw new Error('zawsze'); }, 2).catch(e => console.log('poddaję się:', e.message));", o: 'poddaję się: zawsze' }], T('Pętla for z try { return await fn(); } catch (e) { lastError = e; } – po pętli throw lastError.', 'A for loop with try { return await fn(); } catch (e) { lastError = e; } – after the loop throw lastError.')),
      ]
    },
    {
      id: 'fetch', title: T('fetch i JSON – dane z API', 'fetch and JSON – data from an API'),
      theory: T(`<p><code>fetch(url)</code> wysyła żądanie HTTP i zwraca obietnicę odpowiedzi (<code>Response</code>). Tekst JSON zamieniamy na obiekt metodą <code>res.json()</code> – która też zwraca obietnicę:</p>
<pre>const res = await fetch('https://api.kapipasta.pl/users');
if (!res.ok) throw new Error('HTTP ' + res.status);
const users = await res.json();
console.log(users[0].name);</pre>
<ul><li><code>res.status</code> – kod odpowiedzi (200 OK, 201 Created, 404 Not Found, 500 Internal Server Error…),</li>
<li><code>res.ok</code> – <code>true</code> dla kodów 200–299. <b>Uwaga:</b> fetch nie zgłasza błędu przy 404 czy 500 – trzeba sprawdzić <code>res.ok</code> samemu; odrzuca obietnicę tylko przy braku połączenia,</li>
<li>wysyłanie danych: <code>fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) })</code>.</li></ul>
<p>W tym kursie ćwiczymy na publicznym API <code>https://api.kapipasta.pl</code> (dane: <code>/users</code>, <code>/posts</code>, <code>/todos</code>, <code>/products</code>, <code>/oranges</code>, filtrowanie np. <code>/posts?userId=1</code>). Działa offline, w przeglądarce.</p>`,
      `<p><code>fetch(url)</code> sends an HTTP request and returns a promise of a response (<code>Response</code>). JSON text is turned into an object with <code>res.json()</code> – which also returns a promise:</p>
<pre>const res = await fetch('https://api.kapipasta.pl/users');
if (!res.ok) throw new Error('HTTP ' + res.status);
const users = await res.json();
console.log(users[0].name);</pre>
<ul><li><code>res.status</code> – the response code (200 OK, 201 Created, 404 Not Found, 500 Internal Server Error…),</li>
<li><code>res.ok</code> – <code>true</code> for codes 200–299. <b>Note:</b> fetch does not throw for 404 or 500 – you must check <code>res.ok</code> yourself; it rejects only when there is no connection,</li>
<li>sending data: <code>fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(obj) })</code>.</li></ul>
<p>In this course we practise on the public API <code>https://api.kapipasta.pl</code> (data: <code>/users</code>, <code>/posts</code>, <code>/todos</code>, <code>/products</code>, <code>/oranges</code>, filtering e.g. <code>/posts?userId=1</code>). It works offline, in the browser.</p>`),
      ex: [
        EX(c`async function main() {
  const res = await fetch('https://api.kapipasta.pl/users');
  console.log(res.status, res.ok);
  const users = await res.json();
  console.log(users.map(u => u.name).join(', '));
  const one = await fetch('https://api.kapipasta.pl/users/2').then(r => r.json());
  console.log(one);
}
main();`, T('fetch zwraca odpowiedź, a res.json() – dane jako obiekty JavaScript.', 'fetch returns a response, and res.json() returns the data as JavaScript objects.'), { scene: { s: 'http', req: ['GET', '/users'], res: ['200 OK', '[ { "id": 1, "name": "Kapi", … }, … ]'] } }),
        EX(c`async function addTodo(title) {
  const res = await fetch('https://api.kapipasta.pl/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, done: false }),
  });
  return res.json();
}
addTodo('Nauczyć się fetch').then(t => console.log(t));
fetch('https://api.kapipasta.pl/users/99').then(r => console.log('status:', r.status, r.ok));`, T('POST wysyła JSON w body. Przy 404 fetch NIE zgłasza błędu – res.ok jest false.', 'POST sends JSON in the body. On 404 fetch does NOT throw – res.ok is false.'), { scene: { s: 'http', req: ['POST', '/todos', '{ "title": "Nauczyć się fetch" }'], res: ['201 Created', '{ "id": 6, … }'] } }),
      ],
      tasks: [
        QZ(1, T('Co zwraca <code>fetch(url)</code>?', 'What does <code>fetch(url)</code> return?'), [T('Obietnicę obiektu Response', 'A promise of a Response object'), T('Od razu dane JSON', 'The JSON data right away'), T('Tekst odpowiedzi', 'The response text'), T('Kod statusu', 'The status code')], T('fetch jest asynchroniczny – zwraca Promise<Response>; dane wyciągamy przez res.json() lub res.text().', 'fetch is asynchronous – it returns Promise<Response>; we get the data with res.json() or res.text().')),
        FILL(1, T('Uzupełnij, aby zamienić odpowiedź na dane JSON.', 'Fill in to turn the response into JSON data.'), c`async function main() {
  const res = await fetch('https://api.kapipasta.pl/oranges');
  const data = await res.___();
  console.log(data.length);
}
main();`, ['json'], T('res.json() czyta treść odpowiedzi i parsuje JSON (zwraca obietnicę).', 'res.json() reads the response body and parses the JSON (it returns a promise).'), { expect: '3' }),
        OUT(1, c`async function main() {
  const res = await fetch('https://api.kapipasta.pl/users/1');
  const user = await res.json();
  console.log(res.status, user.name);
}
main();`, ['200 Kapi', '200 undefined', '404 Kapi', 'Kapi 200'], T('Użytkownik o id 1 istnieje – odpowiedź 200, a w danych jest jego imię.', 'The user with id 1 exists – the response is 200 and the data contains the name.')),
        QZ(2, T('Co zrobi <code>fetch</code>, gdy serwer odpowie kodem <b>404</b>?', 'What does <code>fetch</code> do when the server responds with <b>404</b>?'), [T('Spełni obietnicę, a res.ok będzie false', 'It fulfils the promise and res.ok is false'), T('Odrzuci obietnicę z błędem', 'It rejects the promise with an error'), T('Zwróci null', 'It returns null'), T('Zawiesi program', 'It hangs the program')], T('fetch odrzuca obietnicę tylko przy błędzie sieci. Kody 4xx/5xx sprawdzamy przez res.ok albo res.status.', 'fetch rejects only on a network error. 4xx/5xx codes are checked with res.ok or res.status.')),
        OUT(2, c`async function main() {
  const res = await fetch('https://api.kapipasta.pl/posts?userId=1');
  const posts = await res.json();
  console.log(posts.length, posts.map(p => p.likes).reduce((a, b) => a + b, 0));
}
main();`, ['2 42', '6 89', '2 12', '1 30'], T('Filtr ?userId=1 zostawia 2 posty Kapiego (12 i 30 polubień).', 'The ?userId=1 filter leaves Kapi\'s 2 posts (12 and 30 likes).')),
        BUG(2, c`async function main() {
  const res = await fetch('https://api.kapipasta.pl/todos');
  const todos = res.json();
  console.log(todos.length);
}
main();`, 2, 'const todos = await res.json();', T('res.json() zwraca obietnicę – bez await todos to Promise, a todos.length jest undefined.', 'res.json() returns a promise – without await todos is a Promise and todos.length is undefined.'), { noerr: true, expect: '5' }),
        CODE(2, T('Napisz funkcję <code>async</code> <code>doneTitles()</code>, która pobiera <code>https://api.kapipasta.pl/todos</code> i zwraca tablicę tytułów zadań, które mają <code>done: true</code>. Wypisz jej wynik.', 'Write an <code>async</code> function <code>doneTitles()</code> that fetches <code>https://api.kapipasta.pl/todos</code> and returns an array of titles of the todos with <code>done: true</code>. Print its result.'),
          c`async function doneTitles() {

}
doneTitles().then(t => console.log(t));
`, c`async function doneTitles() {
  const res = await fetch('https://api.kapipasta.pl/todos');
  const todos = await res.json();
  return todos.filter(t => t.done).map(t => t.title);
}
doneTitles().then(t => console.log(t));`, [{ o: "[ 'Zjeść pomarańczę', 'Zrobić projekt' ]" }], T('fetch → await res.json() → filter(t => t.done) → map(t => t.title)', 'fetch → await res.json() → filter(t => t.done) → map(t => t.title)'), { check: "if (!/fetch\\s*\\(/.test(src)) return '«Pobierz dane przez fetch|Download the data with fetch»';" }),
        FILL(2, T('Uzupełnij opcje żądania, aby wysłać nowy produkt jako JSON.', 'Fill in the request options to send a new product as JSON.'), c`async function main() {
  const res = await fetch('https://api.kapipasta.pl/products', {
    method: '___',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.___({ name: 'Kiwi', price: 3 }),
  });
  console.log(res.status);
}
main();`, ['POST', 'stringify'], T('Dane wysyłamy metodą POST, a obiekt zamieniamy na tekst JSON przez JSON.stringify.', 'We send data with POST and turn the object into JSON text with JSON.stringify.'), { expect: '201' }),
        CODE(3, T('Napisz funkcję <code>async</code> <code>getUserSafe(id)</code>, która pobiera <code>https://api.kapipasta.pl/users/ID</code>. Jeśli odpowiedź nie jest OK, zgłasza błąd <code>"HTTP 404"</code> (z właściwym kodem). Kod poniżej ma wypisać imię użytkownika 3, a dla id 99 – <code>Błąd: HTTP 404</code>.', 'Write an <code>async</code> function <code>getUserSafe(id)</code> that fetches <code>https://api.kapipasta.pl/users/ID</code>. If the response is not OK it throws an error <code>"HTTP 404"</code> (with the right code). The code below should print the name of user 3, and for id 99 – <code>Błąd: HTTP 404</code>.'),
          c`async function getUserSafe(id) {

}
async function main() {
  for (const id of [3, 99]) {
    try {
      const u = await getUserSafe(id);
      console.log(u.name);
    } catch (e) {
      console.log('Błąd:', e.message);
    }
  }
}
main();
`, c`async function getUserSafe(id) {
  const res = await fetch(\`https://api.kapipasta.pl/users/\${id}\`);
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}
async function main() {
  for (const id of [3, 99]) {
    try {
      const u = await getUserSafe(id);
      console.log(u.name);
    } catch (e) {
      console.log('Błąd:', e.message);
    }
  }
}
main();`, [{ o: 'Ala\nBłąd: HTTP 404' }], T('if (!res.ok) throw new Error(`HTTP ${res.status}`);', 'if (!res.ok) throw new Error(`HTTP ${res.status}`);')),
        OUT(3, c`async function main() {
  const [users, posts] = await Promise.all([
    fetch('https://api.kapipasta.pl/users').then(r => r.json()),
    fetch('https://api.kapipasta.pl/posts').then(r => r.json()),
  ]);
  const best = posts.reduce((a, b) => (b.likes > a.likes ? b : a));
  const author = users.find(u => u.id === best.userId);
  console.log(best.title, '–', author.name);
}
main();`, ['Moja kąpiel w gorących źródłach – Kapi', 'Hooki bez tajemnic – Ala', 'MongoDB dla każdego – Ola', 'Pływanie z pomarańczą – Kapi'], T('Oba żądania idą naraz (Promise.all). Najwięcej polubień (30) ma post użytkownika 1, czyli Kapiego.', 'Both requests go out at once (Promise.all). The post with the most likes (30) belongs to user 1, Kapi.')),
      ]
    }
  ]
});
