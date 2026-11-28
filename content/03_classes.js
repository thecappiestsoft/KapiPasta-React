// Dział 3: JavaScript – klasy, dziedziczenie, moduły ES
CH({
  id: 'classes', icon: { mage: '🏰', rogue: '🎭', cleric: '⛪' },
  name: { neutral: 'ClassesAndModules', mage: T('Księga Golemów i Pieczęci', 'Tome of Golems and Seals'), rogue: T('Kryjówka Masek', 'Hideout of Masks'), cleric: T('Świątynia Zakonów', 'Temple of Orders') },
  topic: T('klasy, konstruktor, metody, gettery, static, dziedziczenie (extends, super), moduły ES (import / export)', 'classes, constructor, methods, getters, static, inheritance (extends, super), ES modules (import / export)'),
  outcomes: T('Stosuje programowanie obiektowe w JavaScript: tworzy klasy, obiekty i hierarchie dziedziczenia; dzieli kod na moduły ES z import/export (3.1).', 'Uses object-oriented programming in JavaScript: creates classes, objects and inheritance hierarchies; splits code into ES modules with import/export (3.1).'),
  lessons: [
    {
      id: 'class', title: T('Klasy i obiekty', 'Classes and objects'),
      theory: T(`<p><b>Klasa</b> to przepis na obiekty. <code>constructor</code> uruchamia się przy tworzeniu obiektu przez <code>new</code> i ustawia jego pola przez <code>this</code>:</p>
<pre>class Capybara {
  constructor(name, age = 1) {
    this.name = name;
    this.age = age;
  }
  greet() {                          // metoda
    return \`Jestem \${this.name}\`;
  }
  get isAdult() {                    // getter – czytamy jak pole
    return this.age >= 2;
  }
  static species() {                 // metoda statyczna – na klasie
    return 'Hydrochoerus';
  }
}
const kapi = new Capybara('Kapi', 5);
kapi.greet();          // 'Jestem Kapi'
kapi.isAdult;          // true (bez nawiasów!)
Capybara.species();    // 'Hydrochoerus'</pre>
<p>Pola można też zadeklarować w ciele klasy: <code>count = 0;</code>, a pola prywatne – z krzyżykiem: <code>#secret = 42;</code> (dostępne tylko wewnątrz klasy).</p>
<p>W nowoczesnym Reakcie komponenty piszemy jako funkcje, ale klasy spotkasz w bibliotekach, starszym kodzie (komponenty klasowe) i na backendzie (np. błędy <code>class NotFoundError extends Error</code>).</p>`,
      `<p>A <b>class</b> is a recipe for objects. The <code>constructor</code> runs when an object is created with <code>new</code> and sets its fields through <code>this</code>:</p>
<pre>class Capybara {
  constructor(name, age = 1) {
    this.name = name;
    this.age = age;
  }
  greet() {                          // a method
    return \`I am \${this.name}\`;
  }
  get isAdult() {                    // a getter – read like a field
    return this.age >= 2;
  }
  static species() {                 // a static method – on the class
    return 'Hydrochoerus';
  }
}
const kapi = new Capybara('Kapi', 5);
kapi.greet();          // 'I am Kapi'
kapi.isAdult;          // true (no brackets!)
Capybara.species();    // 'Hydrochoerus'</pre>
<p>Fields can also be declared in the class body: <code>count = 0;</code>, and private fields with a hash: <code>#secret = 42;</code> (available only inside the class).</p>
<p>In modern React components are written as functions, but you will meet classes in libraries, older code (class components) and on the backend (e.g. errors like <code>class NotFoundError extends Error</code>).</p>`),
      ex: [
        EX(c`class Capybara {
  constructor(name, age = 1) {
    this.name = name;
    this.age = age;
  }
  greet() {
    return \`Jestem \${this.name}\`;
  }
  get isAdult() {
    return this.age >= 2;
  }
}
const kapi = new Capybara('Kapi', 5);
const baby = new Capybara('Mini');
console.log(kapi.greet(), kapi.isAdult);
console.log(baby, baby.isAdult);`, T('Każde new tworzy osobny obiekt z własnymi polami; getter czytamy bez nawiasów.', 'Every new creates a separate object with its own fields; a getter is read without brackets.')),
      ],
      tasks: [
        OUT(1, c`class Dog {
  constructor(name) {
    this.name = name;
  }
  bark() {
    return this.name + ': hau!';
  }
}
const d = new Dog('Reks');
console.log(d.bark());`, ['Reks: hau!', 'name: hau!', 'undefined: hau!', 'hau!'], T('Konstruktor zapisuje name w obiekcie, a metoda czyta je przez this.name.', 'The constructor stores name in the object, and the method reads it through this.name.')),
        QZ(1, T('Jakie słowo kluczowe tworzy nowy obiekt z klasy?', 'Which keyword creates a new object from a class?'), ['new', 'create', 'this', 'class'], T('new Klasa(…) tworzy obiekt i wywołuje constructor.', 'new Class(…) creates an object and calls the constructor.')),
        FILL(1, T('Uzupełnij konstruktor, aby zapisywał przekazaną cenę w obiekcie.', 'Fill in the constructor so that it stores the given price in the object.'), c`class Product {
  constructor(price) {
    ___.price = price;
  }
}
console.log(new Product(9).price);`, ['this'], T('this wskazuje na tworzony obiekt.', 'this points to the object being created.'), { expect: '9' }),
        OUT(1, c`class Box {
  constructor() {
    this.items = [];
  }
  add(x) {
    this.items.push(x);
  }
}
const a = new Box();
const b = new Box();
a.add('🍊');
console.log(a.items.length, b.items.length);`, ['1 0', '1 1', '0 0', '2 0'], T('Każdy obiekt ma własną tablicę items – konstruktor tworzy ją od nowa.', 'Each object has its own items array – the constructor creates a new one.')),
        BUG(1, c`class Counter {
  constructor() {
    this.value = 0;
  }
  inc() {
    value++;
  }
}
const c = new Counter();
c.inc();`, 5, 'this.value++;', T('W metodzie pola obiektu trzeba czytać przez this. Samo value to nieznana zmienna: ReferenceError: value is not defined.', 'Inside a method, object fields must be read through this. Plain value is an unknown variable: ReferenceError: value is not defined.')),
        OUT(2, c`class Temp {
  constructor(c) {
    this.c = c;
  }
  get f() {
    return this.c * 9 / 5 + 32;
  }
}
const t = new Temp(100);
console.log(t.f, typeof t.f);`, ['212 number', '212 function', 'undefined number', '100 number'], T('Getter wywołuje się przy odczycie pola – bez nawiasów – i zwraca liczbę.', 'A getter runs when the field is read – without brackets – and returns a number.')),
        OUT(2, c`class MathUtil {
  static double(n) {
    return n * 2;
  }
}
console.log(MathUtil.double(21), typeof new MathUtil().double);`, ['42 undefined', '42 function', 'undefined undefined', '42 number'], T('Metoda static należy do klasy, a nie do obiektów – obiekt jej nie ma.', 'A static method belongs to the class, not to the objects – an object does not have it.')),
        CODE(2, T('Napisz klasę <code>Wallet</code> z polem <code>balance</code> (start 0), metodami <code>deposit(x)</code> i <code>withdraw(x)</code> oraz getterem <code>isEmpty</code>. <code>withdraw</code> nie może zejść poniżej zera – wtedy zwraca <code>false</code> i nic nie zmienia, w przeciwnym razie zwraca <code>true</code>.', 'Write a class <code>Wallet</code> with a <code>balance</code> field (starting at 0), methods <code>deposit(x)</code> and <code>withdraw(x)</code> and a getter <code>isEmpty</code>. <code>withdraw</code> must not go below zero – then it returns <code>false</code> and changes nothing; otherwise it returns <code>true</code>.'),
          c`class Wallet {

}
`, c`class Wallet {
  constructor() {
    this.balance = 0;
  }
  deposit(x) {
    this.balance += x;
  }
  withdraw(x) {
    if (x > this.balance) return false;
    this.balance -= x;
    return true;
  }
  get isEmpty() {
    return this.balance === 0;
  }
}`, [{ append: 'const w = new Wallet();\nconsole.log(w.isEmpty);\nw.deposit(50);\nconsole.log(w.withdraw(80), w.balance);\nconsole.log(w.withdraw(50), w.balance, w.isEmpty);', o: 'true\nfalse 50\ntrue 0 true' }], T('W withdraw najpierw sprawdź if (x > this.balance) return false;', 'In withdraw first check if (x > this.balance) return false;')),
        BUG(2, c`class Player {
  constructor(name) {
    this.name = name;
  }
  get title() {
    return 'Gracz ' + this.name;
  }
}
const p = new Player('Kapi');
console.log(p.title());`, 9, 'console.log(p.title);', T('title to getter – czyta się go jak pole. p.title() próbuje wywołać tekst: TypeError: p.title is not a function.', 'title is a getter – it is read like a field. p.title() tries to call a string: TypeError: p.title is not a function.')),
        FILL(2, T('Uzupełnij, aby metoda <code>species</code> była dostępna na klasie, a nie na obiektach.', 'Fill in so that <code>species</code> is available on the class, not on objects.'), c`class Capybara {
  ___ species() {
    return 'Hydrochoerus';
  }
}
console.log(Capybara.species());`, ['static'], T('static tworzy metodę klasy: Capybara.species().', 'static creates a class method: Capybara.species().'), { expect: 'Hydrochoerus' }),
        OUT(3, c`class Secret {
  #pin = 1234;
  check(p) {
    return p === this.#pin;
  }
}
const s = new Secret();
console.log(s.check(1234), s.pin, Object.keys(s).length);`, ['true undefined 0', 'true 1234 1', 'false undefined 0', 'true undefined 1'], T('Pole #pin jest prywatne: nie widać go z zewnątrz (s.pin to undefined) ani w Object.keys.', 'The #pin field is private: it is not visible from outside (s.pin is undefined) nor in Object.keys.')),
        CODE(3, T('Napisz klasę <code>TodoList</code>: pole <code>items</code> (tablica), metoda <code>add(title)</code> dodająca obiekt <code>{ id, title, done: false }</code> (id od 1 w górę) i zwracająca go, metoda <code>toggle(id)</code> zmieniająca <code>done</code>, getter <code>left</code> z liczbą niezrobionych zadań.', 'Write a class <code>TodoList</code>: an <code>items</code> field (array), a method <code>add(title)</code> that adds an object <code>{ id, title, done: false }</code> (ids from 1 up) and returns it, a method <code>toggle(id)</code> that flips <code>done</code>, a getter <code>left</code> with the number of unfinished tasks.'),
          c`class TodoList {

}
`, c`class TodoList {
  items = [];
  nextId = 1;
  add(title) {
    const todo = { id: this.nextId++, title, done: false };
    this.items.push(todo);
    return todo;
  }
  toggle(id) {
    const t = this.items.find(x => x.id === id);
    if (t) t.done = !t.done;
  }
  get left() {
    return this.items.filter(x => !x.done).length;
  }
}`, [{ append: "const list = new TodoList();\nlist.add('Zjeść pomarańczę');\nconsole.log(list.add('Popływać'));\nlist.toggle(1);\nconsole.log(list.left, list.items.length);", o: "{ id: 2, title: 'Popływać', done: false }\n1 2" }], T('Trzymaj licznik nextId w polu klasy, a left licz przez filter.', 'Keep a nextId counter in a class field and compute left with filter.')),
        QZ(3, T('Co zwróci <code>typeof Capybara</code>, jeśli <code>Capybara</code> to klasa?', 'What does <code>typeof Capybara</code> return if <code>Capybara</code> is a class?'), ["'function'", "'class'", "'object'", "'undefined'"], T('Klasa w JavaScripcie to specjalna funkcja (konstruktor), więc typeof daje "function".', 'A class in JavaScript is a special function (a constructor), so typeof gives "function".')),
      ]
    },
    {
      id: 'inherit', title: T('Dziedziczenie', 'Inheritance'),
      theory: T(`<p><b>Dziedziczenie</b> pozwala zbudować klasę na bazie innej. Klasa pochodna (<code>extends</code>) dostaje wszystkie pola i metody klasy bazowej i może dodać własne albo je <b>nadpisać</b>:</p>
<pre>class Animal {
  constructor(name) { this.name = name; }
  speak() { return \`\${this.name} wydaje dźwięk\`; }
}
class Capybara extends Animal {
  constructor(name, food) {
    super(name);              // konstruktor klasy bazowej – PRZED this
    this.food = food;
  }
  speak() {                   // nadpisanie
    return super.speak() + ' i chrupie ' + this.food;
  }
}</pre>
<ul><li><code>super(…)</code> w konstruktorze wywołuje konstruktor rodzica – musi być przed pierwszym użyciem <code>this</code>,</li>
<li><code>super.metoda()</code> wywołuje wersję z klasy bazowej,</li>
<li><code>obj instanceof Klasa</code> sprawdza, czy obiekt pochodzi od klasy (także pośrednio).</li></ul>
<p>Typowe użycie na backendzie: własne błędy, np. <code>class NotFoundError extends Error</code> z polem <code>status = 404</code>.</p>`,
      `<p><b>Inheritance</b> lets you build a class on top of another one. A derived class (<code>extends</code>) gets all fields and methods of the base class and can add its own or <b>override</b> them:</p>
<pre>class Animal {
  constructor(name) { this.name = name; }
  speak() { return \`\${this.name} makes a sound\`; }
}
class Capybara extends Animal {
  constructor(name, food) {
    super(name);              // the base constructor – BEFORE this
    this.food = food;
  }
  speak() {                   // overriding
    return super.speak() + ' and munches ' + this.food;
  }
}</pre>
<ul><li><code>super(…)</code> in the constructor calls the parent constructor – it must come before the first use of <code>this</code>,</li>
<li><code>super.method()</code> calls the version from the base class,</li>
<li><code>obj instanceof Class</code> checks whether the object comes from a class (also indirectly).</li></ul>
<p>A typical backend use: custom errors, e.g. <code>class NotFoundError extends Error</code> with a field <code>status = 404</code>.</p>`),
      ex: [
        EX(c`class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    return \`\${this.name} wydaje dźwięk\`;
  }
}
class Capybara extends Animal {
  constructor(name, food) {
    super(name);
    this.food = food;
  }
  speak() {
    return super.speak() + ' i chrupie ' + this.food;
  }
}
const kapi = new Capybara('Kapi', '🍊');
console.log(kapi.speak());
console.log(kapi instanceof Capybara, kapi instanceof Animal);`, T('Capybara dziedziczy po Animal, a w speak dokłada coś do wersji rodzica przez super.speak().', 'Capybara inherits from Animal, and in speak adds something to the parent version via super.speak().')),
      ],
      tasks: [
        OUT(1, c`class A {
  hi() { return 'A'; }
}
class B extends A {}
console.log(new B().hi());`, ['A', 'B', 'undefined', 'TypeError'], T('B nie ma własnej metody hi, więc dziedziczy ją z A.', 'B has no hi method of its own, so it inherits it from A.')),
        QZ(1, T('Jakim słowem kluczowym klasa dziedziczy po innej klasie?', 'Which keyword makes a class inherit from another class?'), ['extends', 'inherits', 'super', 'implements'], T('class Pochodna extends Bazowa { … }', 'class Derived extends Base { … }')),
        FILL(1, T('Uzupełnij konstruktor klasy pochodnej, aby wywołać konstruktor klasy bazowej z imieniem.', 'Fill in the derived constructor so that it calls the base constructor with the name.'), c`class Animal {
  constructor(name) {
    this.name = name;
  }
}
class Cat extends Animal {
  constructor(name) {
    ___(name);
  }
}
console.log(new Cat('Mruczek').name);`, ['super'], T('super(…) wywołuje konstruktor rodzica.', 'super(…) calls the parent constructor.'), { expect: 'Mruczek' }),
        OUT(1, c`class Animal {
  speak() { return '...'; }
}
class Dog extends Animal {
  speak() { return 'Hau'; }
}
const pets = [new Animal(), new Dog()];
console.log(pets.map(p => p.speak()));`, ["[ '...', 'Hau' ]", "[ '...', '...' ]", "[ 'Hau', 'Hau' ]", "[ 'Hau', '...' ]"], T('Dog nadpisuje speak – każdy obiekt używa wersji ze swojej klasy.', 'Dog overrides speak – every object uses the version from its own class.')),
        BUG(1, c`class Animal {
  constructor(name) {
    this.name = name;
  }
}
class Bird extends Animal {
  constructor(name) {
    this.wings = 2;
    super(name);
  }
}
new Bird('Tweety');`, 7, 'super(name); this.wings = 2;', T('W klasie pochodnej this można użyć dopiero po super(…). Błąd: ReferenceError: Must call super constructor in derived class before accessing \'this\'.', 'In a derived class this can be used only after super(…). Error: ReferenceError: Must call super constructor in derived class before accessing \'this\'.'), { fixcheck: false }),
        OUT(2, c`class Shape {
  area() { return 0; }
  describe() { return \`Pole: \${this.area()}\`; }
}
class Square extends Shape {
  constructor(a) { super(); this.a = a; }
  area() { return this.a * this.a; }
}
console.log(new Square(3).describe());`, ['Pole: 9', 'Pole: 0', 'Pole: undefined', 'Pole: 3'], T('describe z klasy bazowej wywołuje this.area(), a this to Square – więc działa wersja nadpisana.', 'describe from the base class calls this.area(), and this is a Square – so the overridden version runs.')),
        OUT(2, c`class Base {
  hello() { return 'Hello'; }
}
class Child extends Base {
  hello() { return super.hello() + ' from child'; }
}
console.log(new Child().hello());`, ['Hello from child', ' from child', 'Hello', 'TypeError'], T('super.hello() wywołuje metodę z klasy bazowej.', 'super.hello() calls the method from the base class.')),
        QZ(2, T('Co wypisze <code>console.log(new Dog() instanceof Animal)</code>, jeśli <code>class Dog extends Animal</code>?', 'What does <code>console.log(new Dog() instanceof Animal)</code> print if <code>class Dog extends Animal</code>?'), ['true', 'false', 'Dog', 'undefined'], T('instanceof sprawdza cały łańcuch dziedziczenia – pies jest też zwierzęciem.', 'instanceof checks the whole inheritance chain – a dog is also an animal.')),
        CODE(2, T('Napisz klasę <code>NotFoundError</code> dziedziczącą po <code>Error</code>. Konstruktor przyjmuje nazwę zasobu (np. <code>"User"</code>), ustawia komunikat <code>"User not found"</code>, pole <code>name</code> na <code>"NotFoundError"</code> i pole <code>status</code> na 404.', 'Write a class <code>NotFoundError</code> that extends <code>Error</code>. The constructor takes a resource name (e.g. <code>"User"</code>), sets the message to <code>"User not found"</code>, the <code>name</code> field to <code>"NotFoundError"</code> and the <code>status</code> field to 404.'),
          c`class NotFoundError extends Error {

}
`, c`class NotFoundError extends Error {
  constructor(resource) {
    super(\`\${resource} not found\`);
    this.name = 'NotFoundError';
    this.status = 404;
  }
}`, [{ append: "try {\n  throw new NotFoundError('User');\n} catch (e) {\n  console.log(e.name, e.message, e.status, e instanceof Error);\n}", o: 'NotFoundError User not found 404 true' }], T('super(`${resource} not found`) ustawia message; potem this.name i this.status.', 'super(`${resource} not found`) sets the message; then this.name and this.status.')),
        BUG(2, c`class Vehicle {
  constructor(wheels) {
    this.wheels = wheels;
  }
}
class Bike extends Vehicle {
  constructor() {
    super();
  }
}
console.log(new Bike().wheels);`, 7, 'super(2);', T('Konstruktor Bike nie przekazuje liczby kół do rodzica, więc wheels to undefined. Powinno być super(2).', 'The Bike constructor does not pass the number of wheels to the parent, so wheels is undefined. It should be super(2).'), { noerr: true, expect: '2' }),
        OUT(3, c`class A {
  constructor() { this.who = 'A'; }
  static create() { return new this(); }
}
class B extends A {
  constructor() { super(); this.who += 'B'; }
}
console.log(B.create().who, A.create().who);`, ['AB A', 'A A', 'AB AB', 'B A'], T('Metody statyczne też się dziedziczą; this w static to klasa, na której wywołano metodę – B.create() tworzy obiekt B.', 'Static methods are inherited too; this in a static method is the class it was called on – B.create() creates a B.')),
        CODE(3, T('Napisz klasę bazową <code>Shape</code> z metodą <code>area()</code> zwracającą 0 i metodą <code>toString()</code> zwracającą <code>"NAZWA_KLASY: POLE"</code> (nazwę klasy weź z <code>this.constructor.name</code>, pole zaokrąglij do 2 miejsc). Dodaj klasy <code>Rect(w, h)</code> i <code>Circle(r)</code> (pole koła: <code>Math.PI * r * r</code>).', 'Write a base class <code>Shape</code> with a method <code>area()</code> returning 0 and a method <code>toString()</code> returning <code>"CLASS_NAME: AREA"</code> (take the class name from <code>this.constructor.name</code>, round the area to 2 places). Add classes <code>Rect(w, h)</code> and <code>Circle(r)</code> (circle area: <code>Math.PI * r * r</code>).'),
          c`class Shape {

}
`, c`class Shape {
  area() {
    return 0;
  }
  toString() {
    return \`\${this.constructor.name}: \${this.area().toFixed(2)}\`;
  }
}
class Rect extends Shape {
  constructor(w, h) {
    super();
    this.w = w;
    this.h = h;
  }
  area() {
    return this.w * this.h;
  }
}
class Circle extends Shape {
  constructor(r) {
    super();
    this.r = r;
  }
  area() {
    return Math.PI * this.r * this.r;
  }
}`, [{ append: 'const shapes = [new Rect(2, 3), new Circle(1), new Shape()];\nshapes.forEach(s => console.log(String(s)));', o: 'Rect: 6.00\nCircle: 3.14\nShape: 0.00' }], T('toString w klasie bazowej używa this.area() – każda klasa pochodna nadpisuje tylko area().', 'toString in the base class uses this.area() – each derived class overrides only area().')),
        BUG(3, c`class Animal {
  constructor(name) {
    this.name = name;
  }
  describe() {
    return 'To jest ' + this.name;
  }
}
class Capy extends Animal {
  describe() {
    return super.describe + ' (kapibara)';
  }
}
console.log(new Capy('Kapi').describe());`, 10, "return super.describe() + ' (kapibara)';", T('super.describe bez nawiasów to sama funkcja, a nie jej wynik – w tekście pojawia się kod funkcji. Trzeba ją wywołać: super.describe().', 'super.describe without brackets is the function itself, not its result – the function code ends up in the text. Call it: super.describe().'), { noerr: true, expect: 'To jest Kapi (kapibara)' }),
      ]
    },
    {
      id: 'modules', title: T('Moduły ES: import i export', 'ES modules: import and export'),
      theory: T(`<p>Duży program dzielimy na <b>moduły</b> – osobne pliki. Moduł <b>eksportuje</b> to, co ma być widoczne na zewnątrz, a inne pliki to <b>importują</b>:</p>
<pre>// math.js
export const PI = 3.14;                  // eksport nazwany
export function add(a, b) { return a + b; }
export default function square(n) {      // eksport domyślny (max 1 na plik)
  return n * n;
}

// index.js
import square, { add, PI } from './math.js';
import * as math from './math.js';       // wszystko jako obiekt
console.log(square(3), add(1, 2), math.PI);</pre>
<ul><li><b>eksport nazwany</b> importujemy w klamrach i pod tą samą nazwą (można zmienić: <code>import { add as plus }</code>),</li>
<li><b>eksport domyślny</b> importujemy bez klamer i pod dowolną nazwą,</li>
<li>ścieżka do własnego pliku zaczyna się od <code>./</code> lub <code>../</code>; sama nazwa (np. <code>'react'</code>) oznacza pakiet z <code>node_modules</code>.</li></ul>
<p>Kod modułu wykonuje się <b>raz</b> – przy pierwszym imporcie. W Node.js moduły ES włącza <code>"type": "module"</code> w <code>package.json</code> (albo rozszerzenie <code>.mjs</code>); starszy system to CommonJS: <code>require()</code> i <code>module.exports</code>.</p>`,
      `<p>We split a big program into <b>modules</b> – separate files. A module <b>exports</b> what should be visible outside, and other files <b>import</b> it:</p>
<pre>// math.js
export const PI = 3.14;                  // a named export
export function add(a, b) { return a + b; }
export default function square(n) {      // a default export (max 1 per file)
  return n * n;
}

// index.js
import square, { add, PI } from './math.js';
import * as math from './math.js';       // everything as one object
console.log(square(3), add(1, 2), math.PI);</pre>
<ul><li>a <b>named export</b> is imported in braces under the same name (you can rename it: <code>import { add as plus }</code>),</li>
<li>a <b>default export</b> is imported without braces under any name,</li>
<li>a path to your own file starts with <code>./</code> or <code>../</code>; a bare name (e.g. <code>'react'</code>) means a package from <code>node_modules</code>.</li></ul>
<p>A module's code runs <b>once</b> – on the first import. In Node.js ES modules are switched on by <code>"type": "module"</code> in <code>package.json</code> (or the <code>.mjs</code> extension); the older system is CommonJS: <code>require()</code> and <code>module.exports</code>.</p>`),
      ex: [
        EX({ 'index.js': c`import square, { add, PI } from './math.js';
import * as math from './math.js';
import { greet } from './utils/greet.js';
console.log(square(3), add(1, 2), PI);
console.log(Object.keys(math));
console.log(greet('Kapi'));`, 'math.js': c`export const PI = 3.14;
export function add(a, b) {
  return a + b;
}
export default function square(n) {
  return n * n;
}`, 'utils/greet.js': c`export const greet = name => \`Cześć, \${name}!\`;` }, T('index.js importuje eksport domyślny i nazwane z math.js oraz funkcję z podfolderu utils.', 'index.js imports the default and named exports from math.js and a function from the utils subfolder.')),
      ],
      tasks: [
        QZ(1, T('Jak zaimportować <b>eksport domyślny</b> z pliku <code>./Card.js</code>?', 'How do you import the <b>default export</b> from the file <code>./Card.js</code>?'), ["import Card from './Card.js';", "import { Card } from './Card.js';", "import default from './Card.js';", "require Card from './Card.js';"], T('Eksport domyślny importujemy bez klamer, pod dowolną nazwą.', 'A default export is imported without braces, under any name.')),
        OUT(1, { 'index.js': c`import { add } from './math.js';
console.log(add(2, 3));`, 'math.js': c`export function add(a, b) {
  return a + b;
}` }, ['5', '23', 'undefined', 'add'], T('Eksport nazwany importujemy w klamrach pod tą samą nazwą.', 'A named export is imported in braces under the same name.')),
        FILL(1, T('Uzupełnij plik <code>utils.js</code>, aby funkcja <code>shout</code> była dostępna dla innych plików.', 'Fill in <code>utils.js</code> so that the function <code>shout</code> is available to other files.'), { 'utils.js': c`___ function shout(t) {
  return t.toUpperCase() + '!';
}`, 'index.js': c`import { shout } from './utils.js';
console.log(shout('kapi'));` }, ['export'], T('export przed deklaracją tworzy eksport nazwany.', 'export before a declaration creates a named export.'), { expect: 'KAPI!', file: 'index.js' }),
        OUT(1, { 'index.js': c`import hello from './hello.js';
console.log(hello());`, 'hello.js': c`export default function sayHello() {
  return 'Hello!';
}` }, ['Hello!', 'undefined', 'SyntaxError', 'sayHello'], T('Eksport domyślny można zaimportować pod dowolną nazwą – tu hello.', 'A default export can be imported under any name – here hello.')),
        BUG(1, { 'index.js': c`import { add } from './math.js';
import { multiply } from './math.js';
console.log(add(2, 3), multiply(2, 3));`, 'math.js': c`export const add = (a, b) => a + b;
const multiply = (a, b) => a * b;` }, 1, "const multiply = (a, b) => a * b;", T('math.js nie eksportuje multiply, więc import daje undefined, a wywołanie zgłasza TypeError: multiply is not a function. Poprawka w index.js: zdefiniuj funkcję lokalnie (albo dodaj export w math.js).', 'math.js does not export multiply, so the import gives undefined and calling it throws TypeError: multiply is not a function. Fix in index.js: define the function locally (or add export in math.js).'), { cause: true, bugfile: 'index.js' }),
        OUT(2, { 'index.js': c`import * as shop from './shop.js';
console.log(shop.price(3), shop.CURRENCY, typeof shop.default);`, 'shop.js': c`export const CURRENCY = 'zł';
export const price = n => n * 2.5;` }, ['7.5 zł undefined', '7.5 zł object', '7.5 undefined undefined', 'NaN zł undefined'], T('import * as shop zbiera wszystkie eksporty w obiekt; shop.default nie istnieje, bo nie ma eksportu domyślnego.', 'import * as shop collects all exports into an object; shop.default does not exist, because there is no default export.')),
        OUT(2, { 'index.js': c`import './a.js';
import './a.js';
import { count } from './a.js';
console.log('count:', count);`, 'a.js': c`console.log('a.js runs');
export const count = 1;` }, ['a.js runs\ncount: 1', 'a.js runs\na.js runs\na.js runs\ncount: 1', 'count: 1', 'a.js runs\na.js runs\ncount: 1'], T('Kod modułu wykonuje się tylko raz – przy pierwszym imporcie. Kolejne importy używają zapamiętanego wyniku.', 'A module runs only once – on the first import. Later imports reuse the stored result.')),
        FILL(2, T('Uzupełnij import, aby funkcja <code>add</code> była dostępna pod nazwą <code>plus</code>.', 'Fill in the import so that the function <code>add</code> is available as <code>plus</code>.'), { 'index.js': c`import { add ___ plus } from './math.js';
console.log(plus(1, 1));`, 'math.js': c`export const add = (a, b) => a + b;` }, ['as'], T('import { nazwa as nowaNazwa } zmienia nazwę importu.', 'import { name as newName } renames the import.'), { expect: '2', file: 'index.js' }),
        CODE(2, T('Projekt ma dwa pliki. W <code>prices.js</code> wyeksportuj funkcję <code>withVat(net)</code> (eksport nazwany), która zwraca cenę brutto z 23% VAT zaokrągloną do 2 miejsc (jako liczbę), oraz stałą domyślną <code>VAT</code> = 0.23. W <code>index.js</code> zaimportuj obie i wypisz <code>withVat(100)</code> i <code>VAT</code>.', 'The project has two files. In <code>prices.js</code> export a function <code>withVat(net)</code> (named export) that returns the gross price with 23% VAT rounded to 2 places (as a number), and a default constant <code>VAT</code> = 0.23. In <code>index.js</code> import both and print <code>withVat(100)</code> and <code>VAT</code>.'),
          { 'index.js': c`// zaimportuj z ./prices.js
`, 'prices.js': c`const VAT = 0.23;
` }, { 'index.js': c`import VAT, { withVat } from './prices.js';
console.log(withVat(100), VAT);`, 'prices.js': c`const VAT = 0.23;
export function withVat(net) {
  return Math.round(net * (1 + VAT) * 100) / 100;
}
export default VAT;` }, [{ o: '123 0.23' }, { append: "import { withVat as w } from './prices.js';\nconsole.log(w(10), w(9.99));", to: 'index.js', o: '12.3 12.29' }], T('export default VAT; oraz export function withVat… – a w index.js: import VAT, { withVat } from "./prices.js";', 'export default VAT; and export function withVat… – and in index.js: import VAT, { withVat } from "./prices.js";'), { file: 'index.js' }),
        BUG(2, { 'index.js': c`import { formatPrice } from 'format.js';
console.log(formatPrice(5));`, 'format.js': c`export const formatPrice = n => n.toFixed(2) + ' zł';` }, 0, "import { formatPrice } from './format.js';", T('Bez ./ Node szuka pakietu o nazwie format.js w node_modules i zgłasza błąd „Cannot find module”. Własne pliki importujemy ze ścieżką względną.', 'Without ./ Node looks for a package called format.js in node_modules and reports “Cannot find module”. Own files are imported with a relative path.'), { bugfile: 'index.js', cause: true }),
        OUT(3, { 'index.js': c`console.log('start');
import('./lazy.js').then(m => console.log(m.default()));
console.log('end');`, 'lazy.js': c`console.log('lazy loaded');
export default () => 'ready';` }, ['start\nend\nlazy loaded\nready', 'start\nlazy loaded\nready\nend', 'start\nlazy loaded\nend\nready', 'lazy loaded\nstart\nend\nready'], T('import() to import dynamiczny: zwraca Promise i ładuje moduł asynchronicznie, więc najpierw kończy się bieżący kod.', 'import() is a dynamic import: it returns a Promise and loads the module asynchronously, so the current code finishes first.')),
        QZ(3, T('Plik <code>a.js</code> ma tylko <code>export default function hi() {}</code>. Co się stanie po <code>import { hi } from \'./a.js\'</code> w module ES?', 'The file <code>a.js</code> has only <code>export default function hi() {}</code>. What happens after <code>import { hi } from \'./a.js\'</code> in an ES module?'), [T('Błąd: moduł nie ma eksportu nazwanego hi', 'An error: the module has no named export hi'), T('hi będzie funkcją z eksportu domyślnego', 'hi will be the default-export function'), T('hi będzie pustym obiektem', 'hi will be an empty object'), T('Nic – import zostanie pominięty', 'Nothing – the import is skipped')], T('Klamry oznaczają eksport nazwany. Eksport domyślny importujemy bez klamer: import hi from "./a.js". Node zgłosi SyntaxError: The requested module does not provide an export named \'hi\'.', 'Braces mean a named export. A default export is imported without braces: import hi from "./a.js". Node reports SyntaxError: The requested module does not provide an export named \'hi\'.')),
        QZ(3, T('Który zapis to <b>CommonJS</b> (starszy system modułów Node.js)?', 'Which is <b>CommonJS</b> (the older Node.js module system)?'), ["const fs = require('fs'); module.exports = { run };", "import fs from 'fs'; export { run };", "import('fs'); export default run;", "include 'fs'; exports run;"], T('CommonJS używa require() i module.exports. Moduły ES – import i export.', 'CommonJS uses require() and module.exports. ES modules use import and export.')),
        CODE(3, T('Zbuduj mały „sklep” z modułów. W <code>cart.js</code> wyeksportuj domyślnie klasę <code>Cart</code> z metodami <code>add(name, price)</code> i getterem <code>total</code>. W <code>format.js</code> wyeksportuj nazwanie <code>money(n)</code> zwracające tekst z 2 miejscami po przecinku i „ zł” (np. <code>12.50 zł</code>). W <code>index.js</code> dodaj do koszyka pomarańczę (2.5) i arbuz (10) i wypisz <code>money(cart.total)</code>.', 'Build a small “shop” from modules. In <code>cart.js</code> default-export a class <code>Cart</code> with a method <code>add(name, price)</code> and a getter <code>total</code>. In <code>format.js</code> named-export <code>money(n)</code> returning text with 2 decimal places and “ zł” (e.g. <code>12.50 zł</code>). In <code>index.js</code> add an orange (2.5) and a melon (10) to the cart and print <code>money(cart.total)</code>.'),
          { 'index.js': c`// import Cart z ./cart.js, money z ./format.js
`, 'cart.js': '', 'format.js': '' }, { 'index.js': c`import Cart from './cart.js';
import { money } from './format.js';
const cart = new Cart();
cart.add('pomarańcza', 2.5);
cart.add('arbuz', 10);
console.log(money(cart.total));`, 'cart.js': c`export default class Cart {
  items = [];
  add(name, price) {
    this.items.push({ name, price });
  }
  get total() {
    return this.items.reduce((s, i) => s + i.price, 0);
  }
}`, 'format.js': c`export const money = n => n.toFixed(2) + ' zł';` }, [{ o: '12.50 zł' }, { append: "import C from './cart.js';\nimport { money as m } from './format.js';\nconst x = new C();\nconsole.log(m(x.total), m(0.5));", to: 'index.js', o: '0.00 zł 0.50 zł' }], T('export default class Cart { … } oraz export const money = n => n.toFixed(2) + " zł";', 'export default class Cart { … } and export const money = n => n.toFixed(2) + " zł";'), { file: 'index.js' }),
      ]
    }
  ]
});
