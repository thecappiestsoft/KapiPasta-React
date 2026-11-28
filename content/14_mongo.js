// Dział 14: MongoDB i Mongoose, Atlas, full stack, uwierzytelnianie
const R14 = (call) => `const r = await ${call}; return r.status + ' ' + r.text;`;
const USERS_DB = { users: [{ _id: '665f1c2ab4e3d2c1100000a1', name: 'Kapi', email: 'kapi@kapipasta.pl', age: 5, city: 'Warszawa' }, { _id: '665f1c2ab4e3d2c1100000a2', name: 'Ola', email: 'ola@kapipasta.pl', age: 17, city: 'Kraków' }, { _id: '665f1c2ab4e3d2c1100000a3', name: 'Tomek', email: 'tomek@kapipasta.pl', age: 18, city: 'Poznań' }] };
const SHOP_DB = { products: [{ _id: '665f1c2ab4e3d2c1100000b1', name: 'Pomarańcza', price: 2.5, category: 'owoce', stock: 40 }, { _id: '665f1c2ab4e3d2c1100000b2', name: 'Arbuz', price: 12, category: 'owoce', stock: 5 }, { _id: '665f1c2ab4e3d2c1100000b3', name: 'Kapelusz maga', price: 49.99, category: 'stroje', stock: 3 }, { _id: '665f1c2ab4e3d2c1100000b4', name: 'Ręcznik', price: 29, category: 'akcesoria', stock: 0 }] };
CH({
  id: 'mongo', icon: { mage: '🗄️', rogue: '🔐', cleric: '📿' },
  name: { neutral: 'MongoAndAuth', mage: T('Księga Skarbca Pamięci', 'Tome of the Memory Vault'), rogue: T('Kryjówka Sejfów', 'Hideout of Safes'), cleric: T('Świątynia Kluczy', 'Temple of Keys') },
  topic: T('MongoDB i Mongoose (schematy, modele, CRUD, zapytania, walidacja, relacje), MongoDB Atlas i łańcuch połączenia, aplikacja full stack React + Express + MongoDB, uwierzytelnianie: hasła bcrypt, sesje i ciasteczka, JWT, kontrola dostępu', 'MongoDB and Mongoose (schemas, models, CRUD, queries, validation, relations), MongoDB Atlas and the connection string, a full-stack React + Express + MongoDB app, authentication: bcrypt passwords, sessions and cookies, JWT, access control'),
  outcomes: T('Programuje aplikację z bazą danych MongoDB (Mongoose, Atlas), łączy frontend React z API, obsługuje sesje i ciasteczka, logowanie oraz kontrolę dostępu (3.1, 3.2, 3.3).', 'Programs an app with a MongoDB database (Mongoose, Atlas), connects a React frontend to an API, handles sessions and cookies, login and access control (3.1, 3.2, 3.3).'),
  lessons: [
    {
      id: 'mongoose', title: T('MongoDB i Mongoose', 'MongoDB and Mongoose'),
      theory: T(`<p><b>MongoDB</b> to dokumentowa baza NoSQL: zamiast tabel ma <b>kolekcje</b>, a zamiast wierszy – <b>dokumenty</b> podobne do obiektów JSON. Każdy dokument ma unikalne <code>_id</code> typu <code>ObjectId</code>. <b>Mongoose</b> dodaje do niej schematy, walidację i wygodne modele:</p>
<pre>const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name:  { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  age:   { type: Number, min: 0 },
  role:  { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });                       // createdAt, updatedAt
const User = mongoose.model('User', userSchema);  // kolekcja „users”

await mongoose.connect(process.env.MONGODB_URI);  // np. mongodb://localhost:27017/kapi
await User.create({ name: 'Kapi', email: 'KAPI@kapipasta.pl', age: 5 });
const adults = await User.find({ age: { $gte: 18 } }).sort({ name: 1 }).limit(10);
const one = await User.findById(id);              // null, gdy brak
await User.findByIdAndUpdate(id, { $inc: { age: 1 } }, { new: true });
await User.deleteOne({ email: 'kapi@kapipasta.pl' });</pre>
<ul><li>operatory zapytań: <code>$gt</code>, <code>$gte</code>, <code>$lt</code>, <code>$in</code>, <code>$ne</code>, <code>$regex</code>; aktualizacji: <code>$set</code>, <code>$inc</code>, <code>$push</code>, <code>$pull</code>,</li>
<li>niespełniona walidacja → <code>ValidationError</code>; zły format id → <code>CastError</code>; powtórzona wartość <code>unique</code> → błąd <code>E11000 duplicate key</code>,</li>
<li>relacje: pole <code>author: { type: Schema.Types.ObjectId, ref: 'User' }</code> i <code>.populate('author')</code>,</li>
<li><code>.lean()</code> zwraca zwykłe obiekty (szybciej, bez metod Mongoose).</li></ul>
<p>Podgląd danych w KapiPaście: panel <b>MongoDB Compass</b> pod konsolą.</p>`,
      `<p><b>MongoDB</b> is a NoSQL document database: instead of tables it has <b>collections</b>, and instead of rows – <b>documents</b> similar to JSON objects. Every document has a unique <code>_id</code> of type <code>ObjectId</code>. <b>Mongoose</b> adds schemas, validation and handy models:</p>
<pre>const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name:  { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  age:   { type: Number, min: 0 },
  role:  { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });                       // createdAt, updatedAt
const User = mongoose.model('User', userSchema);  // the “users” collection

await mongoose.connect(process.env.MONGODB_URI);  // e.g. mongodb://localhost:27017/kapi
await User.create({ name: 'Kapi', email: 'KAPI@kapipasta.pl', age: 5 });
const adults = await User.find({ age: { $gte: 18 } }).sort({ name: 1 }).limit(10);
const one = await User.findById(id);              // null when missing
await User.findByIdAndUpdate(id, { $inc: { age: 1 } }, { new: true });
await User.deleteOne({ email: 'kapi@kapipasta.pl' });</pre>
<ul><li>query operators: <code>$gt</code>, <code>$gte</code>, <code>$lt</code>, <code>$in</code>, <code>$ne</code>, <code>$regex</code>; update operators: <code>$set</code>, <code>$inc</code>, <code>$push</code>, <code>$pull</code>,</li>
<li>failed validation → <code>ValidationError</code>; a bad id format → <code>CastError</code>; a repeated <code>unique</code> value → an <code>E11000 duplicate key</code> error,</li>
<li>relations: a field <code>author: { type: Schema.Types.ObjectId, ref: 'User' }</code> and <code>.populate('author')</code>,</li>
<li><code>.lean()</code> returns plain objects (faster, no Mongoose methods).</li></ul>
<p>Data preview in KapiPasta: the <b>MongoDB Compass</b> panel below the console.</p>`),
      ex: [
        EX(c`const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Nazwa jest wymagana'], trim: true },
  price: { type: Number, required: true, min: [0, 'Cena nie może być ujemna'] },
  category: { type: String, enum: ['owoce', 'stroje', 'akcesoria'] },
  stock: { type: Number, default: 0 },
});
const Product = mongoose.model('Product', productSchema);

async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapishop');
  await Product.create({ name: '  Kiwi ', price: 1.2, category: 'owoce', stock: 12 });

  const cheap = await Product.find({ price: { $lt: 20 } }).sort({ price: 1 }).select('name price -_id').lean();
  console.log('tanie:', cheap);
  console.log('dostępne owoce:', await Product.countDocuments({ category: 'owoce', stock: { $gt: 0 } }));

  await Product.updateOne({ name: 'Arbuz' }, { $inc: { stock: -1 } });
  console.log('arbuzów:', (await Product.findOne({ name: 'Arbuz' })).stock);

  try {
    await Product.create({ name: 'Zła cena', price: -5 });
  } catch (e) {
    console.log(e.name + ':', e.errors.price.message);
  }
  await mongoose.disconnect();
}
main();`, T('Schemat z walidacją, zapytania z operatorami i sortowaniem, aktualizacja $inc. Zajrzyj do panelu Compass.', 'A schema with validation, queries with operators and sorting, an $inc update. Look into the Compass panel.'), { db: SHOP_DB, scene: { s: 'db', cap: 'kapishop.products' } }),
      ],
      tasks: [
        QZ(1, T('Jak w MongoDB nazywa się odpowiednik <b>wiersza</b> tabeli z bazy SQL?', 'What is the MongoDB equivalent of a SQL table <b>row</b>?'), [T('Dokument', 'A document'), T('Kolekcja', 'A collection'), T('Schemat', 'A schema'), T('Klaster', 'A cluster')], T('Tabela ↔ kolekcja, wiersz ↔ dokument (obiekt JSON/BSON z polem _id).', 'Table ↔ collection, row ↔ document (a JSON/BSON object with an _id field).')),
        OUT(1, c`const mongoose = require('mongoose');
const User = mongoose.model('User', new mongoose.Schema({ name: String, age: Number, city: String }));
async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapi');
  const list = await User.find({ age: { $gte: 17 } }).sort({ age: -1 });
  console.log(list.map(u => u.name).join(', '));
  console.log(await User.countDocuments({ city: { $in: ['Kraków', 'Gdańsk'] } }));
  await mongoose.disconnect();
}
main();`, ['Tomek, Ola\n1', 'Ola, Tomek\n1', 'Tomek, Ola, Kapi\n2', 'Tomek\n1'], T('$gte: 17 wybiera Olę (17) i Tomka (18); sort({ age: -1 }) – malejąco. $in sprawdza listę miast.', '$gte: 17 selects Ola (17) and Tomek (18); sort({ age: -1 }) – descending. $in checks a list of cities.'), { kind: 'node', db: USERS_DB, q: T('Co wypisze program? (baza: Kapi 5 lat, Warszawa; Ola 17, Kraków; Tomek 18, Poznań)', 'What will the program print? (database: Kapi 5 years, Warszawa; Ola 17, Kraków; Tomek 18, Poznań)') }),
        FILL(1, T('Uzupełnij model i dodanie dokumentu.', 'Fill in the model and adding a document.'), c`const mongoose = require('mongoose');
const noteSchema = new mongoose.___({ text: { type: String, required: true } });
const Note = mongoose.___('Note', noteSchema);
async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapi');
  const n = await Note.___({ text: 'Kupić pomarańcze' });
  console.log(n.text, await Note.countDocuments());
  await mongoose.disconnect();
}
main();`, ['Schema', 'model', ['create', 'insertOne']], T('new mongoose.Schema(...) → mongoose.model(nazwa, schemat) → Model.create(dane).', 'new mongoose.Schema(...) → mongoose.model(name, schema) → Model.create(data).'), { expect: 'Kupić pomarańcze 1' }),
        CODE(1, T('Baza <code>kapishop</code> ma kolekcję produktów (model <code>Product</code> jest gotowy). Wypisz nazwy i ceny produktów <b>dostępnych</b> (<code>stock &gt; 0</code>), posortowane od najtańszego, w formacie <code>NAZWA – CENA zł</code>, a na końcu <code>Dostępnych: N</code>.', 'The <code>kapishop</code> database has a products collection (the <code>Product</code> model is ready). Print the names and prices of <b>available</b> products (<code>stock &gt; 0</code>), sorted from the cheapest, in the format <code>NAME – PRICE zł</code>, and finally <code>Dostępnych: N</code>.'),
          c`const mongoose = require('mongoose');
const Product = mongoose.model('Product', new mongoose.Schema({ name: String, price: Number, category: String, stock: Number }));

async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapishop');
  // ...
  await mongoose.disconnect();
}
main();
`, c`const mongoose = require('mongoose');
const Product = mongoose.model('Product', new mongoose.Schema({ name: String, price: Number, category: String, stock: Number }));

async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapishop');
  const list = await Product.find({ stock: { $gt: 0 } }).sort({ price: 1 });
  for (const p of list) console.log(\`\${p.name} – \${p.price} zł\`);
  console.log('Dostępnych: ' + list.length);
  await mongoose.disconnect();
}
main();`, [{ o: 'Pomarańcza – 2.5 zł\nArbuz – 12 zł\nKapelusz maga – 49.99 zł\nDostępnych: 3' }], T('Product.find({ stock: { $gt: 0 } }).sort({ price: 1 })', 'Product.find({ stock: { $gt: 0 } }).sort({ price: 1 })'), { db: SHOP_DB }),
        OUT(2, c`const mongoose = require('mongoose');
const User = mongoose.model('User', new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}));
async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapi');
  const u = await User.create({ name: 'Ala', email: '  ALA@Kapipasta.PL ' });
  console.log(u.email, u.role);
  try { await User.create({ name: 'Zosia', email: 'z@k.pl', role: 'boss' }); }
  catch (e) { console.log(e.name, Object.keys(e.errors).join(',')); }
  await mongoose.disconnect();
}
main();`, ['ala@kapipasta.pl user\nValidationError role', '  ALA@Kapipasta.PL  user\nValidationError role', 'ala@kapipasta.pl undefined\nValidationError role', 'ala@kapipasta.pl user\nCastError role'], T('trim i lowercase czyszczą e-mail, default nadaje rolę; wartość spoza enum to błąd walidacji pola role.', 'trim and lowercase clean the e-mail, default sets the role; a value outside enum is a validation error of the role field.'), { kind: 'node' }),
        CODE(2, T('Aktualizacje: w bazie <code>kapishop</code> (1) zmniejsz o 2 <code>stock</code> Arbuza (<code>$inc</code>), (2) obniż o 10% cenę wszystkich produktów z kategorii <code>stroje</code> (zaokrąglij do 2 miejsc – możesz pobrać, zmienić i zapisać), (3) usuń produkty z <code>stock: 0</code>. Na koniec wypisz wszystkie produkty jako <code>NAZWA: CENA (STOCK)</code> w kolejności nazw.', 'Updates: in the <code>kapishop</code> database (1) decrease Arbuz\'s <code>stock</code> by 2 (<code>$inc</code>), (2) lower the price of all products in the <code>stroje</code> category by 10% (round to 2 places – you may load, change and save), (3) delete products with <code>stock: 0</code>. Finally print all products as <code>NAME: PRICE (STOCK)</code> ordered by name.'),
          c`const mongoose = require('mongoose');
const Product = mongoose.model('Product', new mongoose.Schema({ name: String, price: Number, category: String, stock: Number }));

async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapishop');
  // ...
  await mongoose.disconnect();
}
main();
`, c`const mongoose = require('mongoose');
const Product = mongoose.model('Product', new mongoose.Schema({ name: String, price: Number, category: String, stock: Number }));

async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapishop');
  await Product.updateOne({ name: 'Arbuz' }, { $inc: { stock: -2 } });
  for (const p of await Product.find({ category: 'stroje' })) {
    p.price = Math.round(p.price * 0.9 * 100) / 100;
    await p.save();
  }
  await Product.deleteMany({ stock: 0 });
  for (const p of await Product.find().sort({ name: 1 })) console.log(\`\${p.name}: \${p.price} (\${p.stock})\`);
  await mongoose.disconnect();
}
main();`, [{ o: 'Arbuz: 12 (3)\nKapelusz maga: 44.99 (3)\nPomarańcza: 2.5 (40)' }], T('updateOne + $inc; find + zmiana pola + save(); deleteMany({ stock: 0 }).', 'updateOne + $inc; find + changing a field + save(); deleteMany({ stock: 0 }).'), { db: SHOP_DB, check: "if (db.count('products', { name: 'Ręcznik' })) return '«Ręcznik (stock 0) ma zniknąć z bazy|Ręcznik (stock 0) must be removed from the database»'; if (!/\\$inc/.test(src)) return '«Użyj $inc|Use $inc»';" }),
        BUG(2, c`const mongoose = require('mongoose');
const User = mongoose.model('User', new mongoose.Schema({ name: String }));
async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapi');
  const u = User.findOne({ name: 'Ola' });
  console.log('Znaleziono:', u.name);
  await mongoose.disconnect();
}
main();`, 4, "const u = await User.findOne({ name: 'Ola' });", T('Zapytania Mongoose są asynchroniczne – bez await u to obiekt Query, a nie dokument, więc u.name to undefined. Dodaj await.', 'Mongoose queries are asynchronous – without await u is a Query object, not a document, so u.name is undefined. Add await.'), { noerr: true, db: USERS_DB, expect: 'Znaleziono: Ola' }),
        QZ(2, T('Wywołanie <code>User.findById("abc")</code> kończy się błędem. Dlaczego?', 'Calling <code>User.findById("abc")</code> fails with an error. Why?'), [T('"abc" nie jest poprawnym ObjectId (24 znaki szesnastkowe) – Mongoose zgłasza CastError', '"abc" is not a valid ObjectId (24 hex characters) – Mongoose reports a CastError'), T('findById nie istnieje w Mongoose', 'findById does not exist in Mongoose'), T('Użytkownik abc jest zablokowany', 'The user abc is blocked'), T('Brakuje await przed User', 'await is missing before User')], T('W API taki przypadek obsługujemy jak „nie znaleziono” (404) albo „złe dane” (400), np. sprawdzając mongoose.isValidObjectId(id).', 'In an API we treat this case as “not found” (404) or “bad data” (400), e.g. by checking mongoose.isValidObjectId(id).')),
        OUT(3, c`const mongoose = require('mongoose');
const { Schema } = mongoose;
const User = mongoose.model('User', new Schema({ name: String }));
const Post = mongoose.model('Post', new Schema({ title: String, author: { type: Schema.Types.ObjectId, ref: 'User' }, tags: [String] }));
async function main() {
  await mongoose.connect('mongodb://localhost:27017/kapi');
  const ola = await User.findOne({ name: 'Ola' });
  await Post.create({ title: 'React w 5 minut', author: ola._id, tags: ['react'] });
  await Post.updateOne({ title: 'React w 5 minut' }, { $push: { tags: 'hooki' } });
  const p = await Post.findOne().populate('author', 'name');
  console.log(p.title, '–', p.author.name, p.tags.join('+'));
  console.log(typeof (await Post.findOne()).author);
  await mongoose.disconnect();
}
main();`, ['React w 5 minut – Ola react+hooki\nobject', 'React w 5 minut – undefined react+hooki\nstring', 'React w 5 minut – Ola react\nobject', 'React w 5 minut – Ola react+hooki\nstring'], T('populate zamienia ObjectId na dokument autora (tu tylko pole name). Bez populate author to ObjectId – obiekt, nie tekst.', 'populate replaces the ObjectId with the author document (here only the name field). Without populate author is an ObjectId – an object, not a string.'), { kind: 'node', db: USERS_DB }),
        API(3, T('API produktów z Mongoose: <code>GET /api/products</code> (filtr <code>?category=</code>, sortowanie po cenie rosnąco), <code>GET /api/products/:id</code> (400 <code>{ "error": "Złe id" }</code> dla niepoprawnego ObjectId, 404 <code>{ "error": "Nie znaleziono" }</code> gdy brak) i <code>POST /api/products</code> (201; przy błędzie walidacji 400 i <code>{ "error": e.message }</code>). Model z walidacją jest gotowy.', 'A products API with Mongoose: <code>GET /api/products</code> (a <code>?category=</code> filter, sorted by price ascending), <code>GET /api/products/:id</code> (400 <code>{ "error": "Złe id" }</code> for an invalid ObjectId, 404 <code>{ "error": "Nie znaleziono" }</code> when missing) and <code>POST /api/products</code> (201; on a validation error 400 and <code>{ "error": e.message }</code>). The model with validation is ready.'),
          c`const express = require('express');
const mongoose = require('mongoose');
const app = express();
app.use(express.json());

const Product = mongoose.model('Product', new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  category: String,
  stock: { type: Number, default: 0 },
}));

mongoose.connect('mongodb://localhost:27017/kapishop').then(() => app.listen(3000));
`, c`const express = require('express');
const mongoose = require('mongoose');
const app = express();
app.use(express.json());

const Product = mongoose.model('Product', new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  category: String,
  stock: { type: Number, default: 0 },
}));

app.get('/api/products', async (req, res) => {
  const filter = req.query.category ? { category: req.query.category } : {};
  res.json(await Product.find(filter).sort({ price: 1 }));
});
app.get('/api/products/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Złe id' });
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ error: 'Nie znaleziono' });
  res.json(p);
});
app.post('/api/products', async (req, res) => {
  try {
    res.status(201).json(await Product.create(req.body));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

mongoose.connect('mongodb://localhost:27017/kapishop').then(() => app.listen(3000));`, "const a = await api.get('/api/products?category=owoce'); if ((a.json || []).map(p => p.name).join(',') !== 'Pomarańcza,Arbuz') return '«?category=owoce → Pomarańcza, Arbuz (wg ceny)|?category=owoce → Pomarańcza, Arbuz (by price)»'; const all = await api.get('/api/products'); if ((all.json || []).length !== 4 || all.json[0].name !== 'Pomarańcza' || all.json[3].name !== 'Kapelusz maga') return '«Bez filtra: 4 produkty od najtańszego|Without a filter: 4 products from the cheapest»'; const one = await api.get('/api/products/665f1c2ab4e3d2c1100000b2'); if (one.status !== 200 || one.json?.name !== 'Arbuz') return '«GET po id → Arbuz|GET by id → Arbuz»'; const bad = await api.get('/api/products/xyz'); if (bad.status !== 400 || bad.json?.error !== 'Złe id') return '«Złe id → 400 { error: \"Złe id\" }|A bad id → 400 { error: \"Złe id\" }»'; const nf = await api.get('/api/products/665f1c2ab4e3d2c1100000ff'); if (nf.status !== 404) return '«Nieistniejące id → 404|A missing id → 404»'; const c = await api.post('/api/products', { name: 'Kiwi', price: 1.2 }); if (c.status !== 201 || c.json?.stock !== 0 || !c.json?._id) return '«POST → 201 z _id i stock: 0|POST → 201 with _id and stock: 0»'; const e = await api.post('/api/products', { name: 'Zły', price: -1 }); if (e.status !== 400 || !/validation failed/.test(e.json?.error || '')) return '«Ujemna cena → 400 z komunikatem walidacji|A negative price → 400 with the validation message»'; if (db.count('products', { name: 'Kiwi' }) !== 1) return '«Kiwi ma trafić do bazy|Kiwi must be saved in the database»';", T('async trasy z await Product.find/findById/create; mongoose.isValidObjectId(id); try/catch przy create.', 'async routes with await Product.find/findById/create; mongoose.isValidObjectId(id); try/catch around create.'), { db: SHOP_DB }),
      ]
    },
    {
      id: 'atlas', title: T('MongoDB Atlas – baza w chmurze', 'MongoDB Atlas – a cloud database'),
      theory: T(`<p><b>MongoDB Atlas</b> to baza MongoDB w chmurze (darmowy klaster M0 wystarcza do nauki i małych projektów). Kroki:</p>
<ol><li>załóż konto i <b>klaster</b> (wybierz dostawcę i region, np. Frankfurt),</li>
<li><b>Database Access</b> – utwórz użytkownika bazy z hasłem (to nie jest konto Atlas!),</li>
<li><b>Network Access</b> – dodaj dozwolony adres IP (swój albo <code>0.0.0.0/0</code> dla serwera w chmurze – z mocnym hasłem),</li>
<li><b>Connect → Drivers</b> – skopiuj łańcuch połączenia:</li></ol>
<pre>mongodb+srv\u003a//kapi:HASLO@cluster0.ab1cd.mongodb.net/kapishop?retryWrites=true&w=majority
          └użytkownik └hasło └adres klastra             └nazwa bazy</pre>
<ul><li>łańcuch trzymaj w <code>.env</code> (<code>MONGODB_URI=…</code>) i czytaj przez <code>process.env.MONGODB_URI</code> – nigdy w kodzie w repozytorium,</li>
<li>znaki specjalne w haśle (<code>@ : / ? #</code>) trzeba zakodować: <code>encodeURIComponent(haslo)</code>,</li>
<li>typowe błędy: <code>bad auth : authentication failed</code> (zły użytkownik/hasło), przekroczony czas połączenia (IP nie jest na liście Network Access), <code>querySrv ENOTFOUND</code> (literówka w adresie klastra),</li>
<li>lokalnie (MongoDB Community / Docker) adres to <code>mongodb://localhost:27017/nazwa</code>; podgląd danych – <b>MongoDB Compass</b> albo zakładka <i>Data Explorer</i> w Atlasie.</li></ul>`,
      `<p><b>MongoDB Atlas</b> is MongoDB in the cloud (the free M0 cluster is enough for learning and small projects). Steps:</p>
<ol><li>create an account and a <b>cluster</b> (choose a provider and region, e.g. Frankfurt),</li>
<li><b>Database Access</b> – create a database user with a password (this is not your Atlas account!),</li>
<li><b>Network Access</b> – add an allowed IP address (yours, or <code>0.0.0.0/0</code> for a cloud server – with a strong password),</li>
<li><b>Connect → Drivers</b> – copy the connection string:</li></ol>
<pre>mongodb+srv\u003a//kapi:PASSWORD@cluster0.ab1cd.mongodb.net/kapishop?retryWrites=true&w=majority
          └user  └password └cluster address           └database name</pre>
<ul><li>keep the string in <code>.env</code> (<code>MONGODB_URI=…</code>) and read it with <code>process.env.MONGODB_URI</code> – never in code in the repository,</li>
<li>special characters in the password (<code>@ : / ? #</code>) must be encoded: <code>encodeURIComponent(password)</code>,</li>
<li>typical errors: <code>bad auth : authentication failed</code> (wrong user/password), a connection timeout (the IP is not on the Network Access list), <code>querySrv ENOTFOUND</code> (a typo in the cluster address),</li>
<li>locally (MongoDB Community / Docker) the address is <code>mongodb://localhost:27017/name</code>; to view data – <b>MongoDB Compass</b> or the <i>Data Explorer</i> tab in Atlas.</li></ul>`),
      ex: [
        EX({ 'index.js': c`require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;
if (!uri) { console.error('Brak MONGODB_URI w .env'); process.exit(1); }
console.log('Łączę z:', uri.replace(/\/\/(.*?):(.*?)@/, '//$1:****@'));   // nie wypisuj hasła!

mongoose.connect(uri)
  .then(async () => {
    console.log('✅ Połączono z bazą', mongoose.connection.name);
    const Quote = mongoose.model('Quote', new mongoose.Schema({ text: String }));
    await Quote.create({ text: 'Kto pływa, ten nie tonie.' });
    console.log('cytatów:', await Quote.countDocuments());
    await mongoose.disconnect();
  })
  .catch(err => console.error('❌', err.name + ':', err.message));`, '.env': 'MONGODB_URI=mongodb+srv\u003a//kapi:Pomarancza%402026@cluster0.ab1cd.mongodb.net/kapiquotes?retryWrites=true&w=majority\n' }, T('Łańcuch połączenia z .env, maskowanie hasła w logach i obsługa błędu połączenia. Hasło „Pomarancza@2026” ma zakodowane @ jako %40.', 'The connection string from .env, masking the password in logs and handling a connection error. The password “Pomarancza@2026” has @ encoded as %40.'), { mongo: { atlas: { user: 'kapi', pass: 'Pomarancza@2026' } } }),
      ],
      tasks: [
        QZ(1, T('Jak zaczyna się łańcuch połączenia do klastra MongoDB Atlas?', 'How does a connection string to a MongoDB Atlas cluster start?'), ['mongodb+srv\u003a//', 'http://atlas/', 'mysql://', 'atlas://mongodb'], T('+srv oznacza, że adresy serwerów klastra są pobierane z rekordu DNS.', '+srv means the cluster server addresses are taken from a DNS record.')),
        QZ(1, T('Gdzie przechowywać łańcuch połączenia z hasłem do bazy w projekcie Node?', 'Where should the connection string with the database password be stored in a Node project?'), [T('W pliku .env (dodanym do .gitignore), odczytywanym przez process.env', 'In a .env file (added to .gitignore), read via process.env'), T('Na stałe w pliku server.js', 'Hard-coded in server.js'), T('W pliku README.md', 'In README.md'), T('W komponencie React', 'In a React component')], T('Kod trafia do repozytorium, sekrety – nie. Kod frontendu widzi każdy użytkownik, więc tam haseł do bazy być nie może.', 'Code goes into the repository, secrets do not. Every user can see frontend code, so database passwords can never be there.')),
        FILL(1, T('Uzupełnij połączenie z bazą z adresem z pliku <code>.env</code>.', 'Fill in connecting to the database with the address from <code>.env</code>.'), { 'index.js': c`require('dotenv').___();
const mongoose = require('mongoose');
mongoose.connect(process.env.___)
  .then(() => { console.log('Połączono z', mongoose.connection.name); return mongoose.disconnect(); });`, '.env': 'MONGODB_URI=mongodb://localhost:27017/kapiblog\n' }, ['config', 'MONGODB_URI'], T('dotenv.config() wczytuje .env, a nazwa zmiennej musi się zgadzać z plikiem.', 'dotenv.config() loads .env, and the variable name must match the file.'), { expect: 'Połączono z kapiblog' }),
        OUT(2, c`const user = 'kapi';
const pass = 'Kapi@2026#Pływa';
const uri = \`mongodb+srv://\${user}:\${encodeURIComponent(pass)}@cluster0.ab1cd.mongodb.net/shop\`;
console.log(uri);
console.log(new URL(uri).pathname.slice(1));`, ['mongodb+srv\u003a//kapi:Kapi%402026%23P%C5%82ywa@cluster0.ab1cd.mongodb.net/shop\nshop', 'mongodb+srv\u003a//kapi:Kapi@2026#Pływa@cluster0.ab1cd.mongodb.net/shop\nshop', 'mongodb+srv\u003a//kapi:Kapi%402026%23Pływa@cluster0.ab1cd.mongodb.net/shop\nshop', 'mongodb+srv\u003a//kapi:Kapi%402026%23P%C5%82ywa@cluster0.ab1cd.mongodb.net/shop\ncluster0'], T('encodeURIComponent koduje @ (%40), # (%23) i polskie litery (ł → %C5%82). Ścieżka adresu to nazwa bazy.', 'encodeURIComponent encodes @ (%40), # (%23) and Polish letters (ł → %C5%82). The URL path is the database name.')),
        BUG(2, { 'index.js': c`require('dotenv').config();
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ połączono'))
  .catch(e => console.log('❌', e.message));`, '.env': 'MONGODB_URI=mongodb+srv\u003a//kapi:Pomarancza@2026@cluster0.ab1cd.mongodb.net/kapi\n' }, 0, 'MONGODB_URI=mongodb+srv\u003a//kapi:Pomarancza%402026@cluster0.ab1cd.mongodb.net/kapi', T('Hasło zawiera @, który w adresie oddziela dane logowania od hosta – adres jest źle odczytany i Atlas odrzuca logowanie. Zakoduj @ jako %40 (encodeURIComponent).', 'The password contains @, which separates the credentials from the host in a URL – the address is parsed wrongly and Atlas rejects the login. Encode @ as %40 (encodeURIComponent).'), { noerr: true, bugfile: '.env', mongo: { atlas: { user: 'kapi', pass: 'Pomarancza@2026' } }, expect: '✅ połączono' }),
        QZ(2, T('Serwer na Twoim komputerze nie może połączyć się z Atlasem – po ok. 30 s pojawia się błąd przekroczenia czasu (server selection timed out). Użytkownik i hasło są poprawne. Co sprawdzić najpierw?', 'The server on your computer cannot connect to Atlas – after about 30 s a timeout error appears (server selection timed out). The user and password are correct. What should you check first?'), [T('Czy Twój adres IP jest na liście Network Access w Atlasie', 'Whether your IP address is on the Network Access list in Atlas'), T('Czy masz zainstalowany React', 'Whether React is installed'), T('Czy port 3000 jest wolny', 'Whether port 3000 is free'), T('Czy plik package.json ma pole main', 'Whether package.json has a main field')], T('Atlas domyślnie blokuje połączenia z nieznanych adresów – połączenie „wisi” zamiast od razu zgłosić zły login.', 'Atlas blocks connections from unknown addresses by default – the connection “hangs” instead of reporting a bad login right away.')),
        CODE(3, T('Bezpieczny start serwera: wczytaj <code>.env</code>; gdy brak <code>MONGODB_URI</code> – wypisz <code>Brak MONGODB_URI</code> i zakończ z kodem 1. Wypisz adres <b>z zamaskowanym hasłem</b> (<code>Łączę: mongodb+srv\u003a//kapi:****@…</code>), połącz się i wypisz <code>OK: NAZWA_BAZY</code>; przy błędzie połączenia wypisz <code>Błąd: NAZWA</code> (nazwa błędu, np. MongoServerError) i zakończ z kodem 1.', 'A safe server start: load <code>.env</code>; when <code>MONGODB_URI</code> is missing – print <code>Brak MONGODB_URI</code> and exit with code 1. Print the address <b>with the password masked</b> (<code>Łączę: mongodb+srv\u003a//kapi:****@…</code>), connect and print <code>OK: DB_NAME</code>; on a connection error print <code>Błąd: NAME</code> (the error name, e.g. MongoServerError) and exit with code 1.'),
          { 'index.js': c`require('dotenv').config();
const mongoose = require('mongoose');
`, '.env': 'MONGODB_URI=mongodb+srv\u003a//kapi:Tajne123@cluster0.ab1cd.mongodb.net/kapishop\n' }, { 'index.js': c`require('dotenv').config();
const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.log('Brak MONGODB_URI');
  process.exit(1);
}
console.log('Łączę: ' + uri.replace(/:\/\/([^:]+):[^@]+@/, '://$1:****@'));
mongoose.connect(uri)
  .then(() => { console.log('OK: ' + mongoose.connection.name); return mongoose.disconnect(); })
  .catch(e => { console.log('Błąd: ' + e.name); process.exit(1); });`, '.env': 'MONGODB_URI=mongodb+srv\u003a//kapi:Tajne123@cluster0.ab1cd.mongodb.net/kapishop\n' }, [{ o: 'Łączę: mongodb+srv\u003a//kapi:****@cluster0.ab1cd.mongodb.net/kapishop\nOK: kapishop' }], T('uri.replace(/:\\/\\/([^:]+):[^@]+@/, "://$1:****@"); mongoose.connect(uri).then(...).catch(e => ... e.name ...).', 'uri.replace(/:\\/\\/([^:]+):[^@]+@/, "://$1:****@"); mongoose.connect(uri).then(...).catch(e => ... e.name ...).'), { mongo: { atlas: { user: 'kapi', pass: 'Tajne123' } }, check: "if (/Tajne123/.test(out())) return '«Hasło nie może pojawić się w konsoli|The password must not appear in the console»';" }),
        QZ(3, T('Dlaczego w Atlasie warto utworzyć osobnego użytkownika bazy dla aplikacji, z uprawnieniami tylko do jednej bazy (readWrite), zamiast używać konta administratora?', 'Why is it worth creating a separate database user for the app in Atlas, with permissions to only one database (readWrite), instead of using an admin account?'), [T('Zasada najmniejszych uprawnień: po wycieku hasła atakujący ma dostęp tylko do tej jednej bazy', 'The principle of least privilege: after a password leak the attacker can access only that one database'), T('Bo konto administratora nie umie zapisywać danych', 'Because an admin account cannot write data'), T('Bo Atlas pobiera opłatę za konto administratora', 'Because Atlas charges for an admin account'), T('Nie ma to znaczenia dla bezpieczeństwa', 'It does not matter for security')], T('Każda aplikacja/środowisko (dev, prod) powinna mieć własne dane logowania z minimalnymi uprawnieniami.', 'Every app/environment (dev, prod) should have its own credentials with minimal permissions.')),
      ]
    },
    {
      id: 'fullstack', title: T('Aplikacja full stack: React + Express + MongoDB', 'A full-stack app: React + Express + MongoDB'),
      theory: T(`<p>W aplikacji full stack frontend React (np. Vite, port 5173) rozmawia przez <code>fetch</code> z API Express (port 3000), które zapisuje dane w MongoDB:</p>
<pre>// server.js
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.get('/api/todos', async (req, res) => res.json(await Todo.find()));
app.post('/api/todos', async (req, res) => res.status(201).json(await Todo.create(req.body)));

// App.jsx
useEffect(() => { fetch(API + '/api/todos').then(r => r.json()).then(setTodos); }, []);
async function add(title) {
  const r = await fetch(API + '/api/todos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }) });
  const todo = await r.json();
  setTodos(t => [...t, todo]);           // dodaj to, co zwrócił serwer (z _id)
}</pre>
<ul><li>stan React to <b>kopia</b> danych z serwera – po zapisie aktualizuj go odpowiedzią serwera albo pobierz listę ponownie,</li>
<li>obsłuż trzy stany: ładowanie, błąd (np. <code>!r.ok</code>) i dane,</li>
<li>w trybie deweloperskim zamiast CORS można użyć <b>proxy</b> Vite (<code>server.proxy: { '/api': 'http://localhost:3000' }</code>), a w produkcji Express może serwować zbudowany frontend (<code>express.static('dist')</code>),</li>
<li>adres API trzymaj w zmiennej, np. <code>import.meta.env.VITE_API_URL</code> (w Vite tylko zmienne z prefiksem <code>VITE_</code> trafiają do przeglądarki – i są publiczne!).</li></ul>
<p>W KapiPaście zadania full stack mają oba pliki: <code>server.js</code> (uruchamiany pierwszy) i <code>App.jsx</code>.</p>`,
      `<p>In a full-stack app the React frontend (e.g. Vite, port 5173) talks via <code>fetch</code> to an Express API (port 3000), which stores the data in MongoDB:</p>
<pre>// server.js
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());
app.get('/api/todos', async (req, res) => res.json(await Todo.find()));
app.post('/api/todos', async (req, res) => res.status(201).json(await Todo.create(req.body)));

// App.jsx
useEffect(() => { fetch(API + '/api/todos').then(r => r.json()).then(setTodos); }, []);
async function add(title) {
  const r = await fetch(API + '/api/todos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }) });
  const todo = await r.json();
  setTodos(t => [...t, todo]);           // add what the server returned (with _id)
}</pre>
<ul><li>React state is a <b>copy</b> of the server data – after saving, update it with the server response or fetch the list again,</li>
<li>handle three states: loading, error (e.g. <code>!r.ok</code>) and data,</li>
<li>in development you can use a Vite <b>proxy</b> instead of CORS (<code>server.proxy: { '/api': 'http://localhost:3000' }</code>), and in production Express can serve the built frontend (<code>express.static('dist')</code>),</li>
<li>keep the API address in a variable, e.g. <code>import.meta.env.VITE_API_URL</code> (in Vite only variables prefixed with <code>VITE_</code> reach the browser – and they are public!).</li></ul>
<p>In KapiPasta full-stack tasks have both files: <code>server.js</code> (started first) and <code>App.jsx</code>.</p>`),
      ex: [
        EX({ 'server.js': c`const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

const Todo = mongoose.model('Todo', new mongoose.Schema({ title: { type: String, required: true }, done: { type: Boolean, default: false } }));

app.get('/api/todos', async (req, res) => res.json(await Todo.find()));
app.post('/api/todos', async (req, res) => {
  try { res.status(201).json(await Todo.create(req.body)); }
  catch (e) { res.status(400).json({ error: 'Podaj tytuł' }); }
});
app.patch('/api/todos/:id', async (req, res) => res.json(await Todo.findByIdAndUpdate(req.params.id, req.body, { new: true })));
app.delete('/api/todos/:id', async (req, res) => { await Todo.findByIdAndDelete(req.params.id); res.sendStatus(204); });

mongoose.connect('mongodb://localhost:27017/kapitodo').then(() => app.listen(3000));`, 'App.jsx': c`import { useState, useEffect } from 'react';
const API = 'http://localhost:3000/api/todos';

export default function App() {
  const [todos, setTodos] = useState(null);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(API).then(r => r.json()).then(setTodos).catch(() => setError('Serwer nie odpowiada'));
  }, []);

  async function add(e) {
    e.preventDefault();
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }) });
    const data = await r.json();
    if (!r.ok) return setError(data.error);
    setTodos(t => [...t, data]); setTitle(''); setError('');
  }
  async function toggle(t) {
    const r = await fetch(\`\${API}/\${t._id}\`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ done: !t.done }) });
    const upd = await r.json();
    setTodos(list => list.map(x => (x._id === upd._id ? upd : x)));
  }
  async function remove(id) {
    await fetch(\`\${API}/\${id}\`, { method: 'DELETE' });
    setTodos(list => list.filter(x => x._id !== id));
  }

  if (!todos) return <p>{error || 'Ładowanie…'}</p>;
  return (
    <form onSubmit={add}>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Nowe zadanie" />
      <button>Dodaj</button> {error && <b style={{ color: 'crimson' }}>{error}</b>}
      <ul>
        {todos.map(t => (
          <li key={t._id}>
            <span onClick={() => toggle(t)} style={{ textDecoration: t.done ? 'line-through' : 'none', cursor: 'pointer' }}>{t.title}</span>{' '}
            <button type="button" onClick={() => remove(t._id)}>✕</button>
          </li>
        ))}
      </ul>
    </form>
  );
}` }, T('Pełny CRUD: React → fetch → Express → Mongoose → MongoDB. Dodawaj zadania i patrz w panel Compass.', 'A full CRUD: React → fetch → Express → Mongoose → MongoDB. Add todos and watch the Compass panel.'), { kind: 'full', db: { todos: [{ _id: '665f1c2ab4e3d2c1100000c1', title: 'Zjeść pomarańczę', done: true, __v: 0 }, { _id: '665f1c2ab4e3d2c1100000c2', title: 'Popływać', done: false, __v: 0 }] } }),
      ],
      tasks: [
        QZ(1, T('React po zapisaniu nowego zadania (<code>POST</code>) dostaje od serwera obiekt z <code>_id</code>. Co najlepiej zrobić ze stanem listy?', 'After saving a new todo (<code>POST</code>) React receives an object with an <code>_id</code> from the server. What is best to do with the list state?'), [T('Dodać do stanu obiekt zwrócony przez serwer', 'Add the object returned by the server to the state'), T('Dodać tylko wpisany tytuł bez _id', 'Add only the typed title without _id'), T('Przeładować całą stronę', 'Reload the whole page'), T('Nic – React sam zauważy zmianę w bazie', 'Nothing – React notices the database change by itself')], T('Obiekt z serwera ma _id (potrzebny jako key i do edycji/usuwania) oraz wartości domyślne ze schematu.', 'The object from the server has the _id (needed as a key and for editing/deleting) and the default values from the schema.')),
        UIQ(1, { 'server.js': c`const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.get('/api/fruits', (req, res) => res.json(['🍊', '🍉', '🥝']));
app.listen(3000);`, 'App.jsx': c`import { useState, useEffect } from 'react';
export default function App() {
  const [fruits, setFruits] = useState([]);
  useEffect(() => {
    fetch('http://localhost:3000/api/fruits').then(r => r.json()).then(setFruits);
  }, []);
  return <p>Owoców: {fruits.length} {fruits.join('')}</p>;
}` }, ['Owoców: 3 🍊🍉🥝', 'Owoców: 0', 'Owoców: 3', 'Owoców: 0 🍊🍉🥝'], T('Najpierw renderuje się pusta tablica, a po odpowiedzi serwera – trzy owoce.', 'First an empty array renders, and after the server responds – three fruits.'), { kind: 'full', q: T('Co wyświetli aplikacja po odebraniu odpowiedzi z serwera? (sam tekst strony)', 'What will the app display after the server responds? (page text only)'), act: 'await ui.wait(10);' }),
        BUG(1, { 'server.js': c`const express = require('express');
const app = express();
app.get('/api/hello', (req, res) => res.json({ msg: 'Cześć z serwera!' }));
app.listen(3000);`, 'App.jsx': c`import { useState, useEffect } from 'react';
export default function App() {
  const [msg, setMsg] = useState('…');
  useEffect(() => {
    fetch('http://localhost:3000/api/hello').then(r => r.json()).then(d => setMsg(d.msg)).catch(() => setMsg('Błąd połączenia'));
  }, []);
  return <h2>{msg}</h2>;
}` }, 1, "const app = express(); app.use(require('cors')());", T('Frontend (localhost:5173) i API (localhost:3000) mają różne pochodzenie – bez CORS przeglądarka blokuje odpowiedź (Failed to fetch). Dodaj middleware cors w serwerze.', 'The frontend (localhost:5173) and the API (localhost:3000) have different origins – without CORS the browser blocks the response (Failed to fetch). Add the cors middleware on the server.'), { kind: 'full', noerr: true, bugfile: 'server.js', check: "await ui.wait(10); if (ui.text('h2') !== 'Cześć z serwera!') return 'CORS';" }),
        RC(1, T('Połącz frontend z gotowym API: komponent ma pobrać <code>GET http://localhost:3000/api/quotes</code> i wyświetlić cytaty w <code>&lt;li&gt;TEKST – AUTOR&lt;/li&gt;</code>. Podczas ładowania pokaż <code>&lt;p&gt;Ładowanie…&lt;/p&gt;</code>.', 'Connect the frontend to the ready API: the component must fetch <code>GET http://localhost:3000/api/quotes</code> and show the quotes as <code>&lt;li&gt;TEXT – AUTHOR&lt;/li&gt;</code>. While loading show <code>&lt;p&gt;Ładowanie…&lt;/p&gt;</code>.'),
          { 'server.js': c`const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
app.use(cors());
const Quote = mongoose.model('Quote', new mongoose.Schema({ text: String, author: String }));
app.get('/api/quotes', async (req, res) => res.json(await Quote.find()));
mongoose.connect('mongodb://localhost:27017/kapi').then(() => app.listen(3000));`, 'App.jsx': c`import { useState, useEffect } from 'react';

export default function App() {
  return <p>Ładowanie…</p>;
}
` }, { 'server.js': c`const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
app.use(cors());
const Quote = mongoose.model('Quote', new mongoose.Schema({ text: String, author: String }));
app.get('/api/quotes', async (req, res) => res.json(await Quote.find()));
mongoose.connect('mongodb://localhost:27017/kapi').then(() => app.listen(3000));`, 'App.jsx': c`import { useState, useEffect } from 'react';

export default function App() {
  const [quotes, setQuotes] = useState(null);
  useEffect(() => {
    fetch('http://localhost:3000/api/quotes').then(r => r.json()).then(setQuotes);
  }, []);
  if (!quotes) return <p>Ładowanie…</p>;
  return <ul>{quotes.map(q => <li key={q._id}>{q.text} – {q.author}</li>)}</ul>;
}` }, "await ui.wait(20); const li = ui.qa('li').map(l => ui.norm(l.textContent)); if (li.join('|') !== 'Kto pływa, ten nie tonie. – Kapi|Każdy błąd to wskazówka. – Ola') return '«Lista cytatów z bazy (2 cytaty)|The list of quotes from the database (2 quotes)»'; if (ui.has('p')) return '«Po załadowaniu nie pokazuj Ładowanie…|After loading do not show Ładowanie…»'; if (!/Ładowanie…/.test(files['App.jsx'])) return '«Pokaż Ładowanie… w trakcie|Show Ładowanie… meanwhile»';", T('useState(null) + useEffect z fetch; if (!quotes) return <p>Ładowanie…</p>; key={q._id}.', 'useState(null) + useEffect with fetch; if (!quotes) return <p>Ładowanie…</p>; key={q._id}.'), { kind: 'full', file: 'App.jsx', db: { quotes: [{ _id: '665f1c2ab4e3d2c1100000d1', text: 'Kto pływa, ten nie tonie.', author: 'Kapi' }, { _id: '665f1c2ab4e3d2c1100000d2', text: 'Każdy błąd to wskazówka.', author: 'Ola' }] } }),
        RC(2, T('Formularz zapisu do bazy: dokończ <code>App.jsx</code> – formularz z polem <code>imię</code> i przyciskiem <code>Zapisz</code> wysyła <code>POST /api/guests</code> z JSON <code>{ name }</code>. Po sukcesie dopisz zwróconego gościa do listy <code>&lt;li&gt;</code> i wyczyść pole; gdy serwer zwróci błąd (400), pokaż jego treść w <code>&lt;p className="error"&gt;</code>. Lista na start pobierana jest z <code>GET /api/guests</code>.', 'A form saving to the database: finish <code>App.jsx</code> – a form with an <code>imię</code> field and a <code>Zapisz</code> button sends <code>POST /api/guests</code> with JSON <code>{ name }</code>. On success add the returned guest to the <code>&lt;li&gt;</code> list and clear the field; when the server returns an error (400), show its text in <code>&lt;p className="error"&gt;</code>. At the start the list is fetched from <code>GET /api/guests</code>.'),
          { 'server.js': c`const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
app.use(cors());
app.use(express.json());
const Guest = mongoose.model('Guest', new mongoose.Schema({ name: { type: String, required: true, minlength: 2 } }));
app.get('/api/guests', async (req, res) => res.json(await Guest.find()));
app.post('/api/guests', async (req, res) => {
  try { res.status(201).json(await Guest.create({ name: req.body.name })); }
  catch (e) { res.status(400).json({ error: 'Imię: min. 2 znaki' }); }
});
mongoose.connect('mongodb://localhost:27017/kapi').then(() => app.listen(3000));`, 'App.jsx': c`import { useState, useEffect } from 'react';
const API = 'http://localhost:3000/api/guests';

export default function App() {
  const [guests, setGuests] = useState([]);
  const [name, setName] = useState('');
  useEffect(() => { fetch(API).then(r => r.json()).then(setGuests); }, []);
  return (
    <form>
      <input placeholder="imię" value={name} onChange={e => setName(e.target.value)} />
      <button>Zapisz</button>
      <ul>{guests.map(g => <li key={g._id}>{g.name}</li>)}</ul>
    </form>
  );
}
` }, { 'server.js': c`const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
app.use(cors());
app.use(express.json());
const Guest = mongoose.model('Guest', new mongoose.Schema({ name: { type: String, required: true, minlength: 2 } }));
app.get('/api/guests', async (req, res) => res.json(await Guest.find()));
app.post('/api/guests', async (req, res) => {
  try { res.status(201).json(await Guest.create({ name: req.body.name })); }
  catch (e) { res.status(400).json({ error: 'Imię: min. 2 znaki' }); }
});
mongoose.connect('mongodb://localhost:27017/kapi').then(() => app.listen(3000));`, 'App.jsx': c`import { useState, useEffect } from 'react';
const API = 'http://localhost:3000/api/guests';

export default function App() {
  const [guests, setGuests] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { fetch(API).then(r => r.json()).then(setGuests); }, []);
  async function save(e) {
    e.preventDefault();
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) });
    const data = await r.json();
    if (!r.ok) return setError(data.error);
    setGuests(g => [...g, data]);
    setName('');
    setError('');
  }
  return (
    <form onSubmit={save}>
      <input placeholder="imię" value={name} onChange={e => setName(e.target.value)} />
      <button>Zapisz</button>
      {error && <p className="error">{error}</p>}
      <ul>{guests.map(g => <li key={g._id}>{g.name}</li>)}</ul>
    </form>
  );
}` }, "await ui.wait(10); const li = () => ui.qa('li').map(l => ui.norm(l.textContent)).join(','); if (li() !== 'Kapi') return '«Na start lista z bazy: Kapi|At the start the list from the database: Kapi»'; await ui.type('imię', 'K'); await ui.click('Zapisz'); await ui.wait(10); if (sess.reloads) return '«Strona się przeładowała (e.preventDefault)|The page reloaded (e.preventDefault)»'; if (ui.text('p.error') !== 'Imię: min. 2 znaki') return '«Za krótkie imię: pokaż błąd z serwera w p.error|A too short name: show the server error in p.error»'; await ui.type('imię', 'Ola'); await ui.click('Zapisz'); await ui.wait(10); if (li() !== 'Kapi,Ola') return '«Po zapisie Ola pojawia się na liście|After saving, Ola appears on the list»'; if (ui.q('input').value !== '' || ui.has('p.error')) return '«Po sukcesie wyczyść pole i błąd|After success clear the field and the error»'; if (db.count('guests', { name: 'Ola' }) !== 1) return '«Ola ma trafić do bazy|Ola must be saved in the database»';", T('async function save(e) { e.preventDefault(); const r = await fetch(API, { method: "POST", headers, body }); const data = await r.json(); if (!r.ok) … }', 'async function save(e) { e.preventDefault(); const r = await fetch(API, { method: "POST", headers, body }); const data = await r.json(); if (!r.ok) … }'), { kind: 'full', file: 'App.jsx', db: { guests: [{ _id: '665f1c2ab4e3d2c1100000e1', name: 'Kapi', __v: 0 }] } }),
        UIQ(2, { 'server.js': c`const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.get('/api/user', (req, res) => res.status(404).json({ error: 'Brak użytkownika' }));
app.listen(3000);`, 'App.jsx': c`import { useState, useEffect } from 'react';
export default function App() {
  const [text, setText] = useState('…');
  useEffect(() => {
    fetch('http://localhost:3000/api/user')
      .then(r => r.json())
      .then(u => setText('Witaj, ' + u.name))
      .catch(() => setText('Błąd sieci'));
  }, []);
  return <h3>{text}</h3>;
}` }, ['Witaj, undefined', 'Błąd sieci', 'Brak użytkownika', '…'], T('fetch nie odrzuca obietnicy przy statusie 404 – catch się nie wykona. Odpowiedź { error } nie ma pola name. Dlatego trzeba sprawdzać r.ok.', 'fetch does not reject the promise on a 404 status – catch does not run. The { error } response has no name field. That is why you must check r.ok.'), { kind: 'full', q: T('Co wyświetli aplikacja po odpowiedzi serwera?', 'What will the app display after the server responds?'), act: 'await ui.wait(10);' }),
        BUG(2, { 'server.js': c`const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
const likes = { count: 0 };
app.post('/api/like', (req, res) => { likes.count++; res.json(likes); });
app.listen(3000);`, 'App.jsx': c`import { useState } from 'react';
export default function App() {
  const [count, setCount] = useState(0);
  async function like() {
    fetch('http://localhost:3000/api/like', { method: 'POST' }).then(r => r.json());
    setCount(count + 1);
  }
  return <button onClick={like}>❤ {count}</button>;
}` }, 4, "const data = await fetch('http://localhost:3000/api/like', { method: 'POST' }).then(r => r.json()); setCount(data.count); return;", T('Licznik w React rośnie niezależnie od serwera – po odświeżeniu albo przy kilku kartach wartości się rozjeżdżają. Ustaw stan z odpowiedzi serwera (źródła prawdy): await, a potem setCount(data.count).', 'The React counter grows independently of the server – after a refresh or with several tabs the values drift apart. Set the state from the server response (the source of truth): await, then setCount(data.count).'), { kind: 'full', noerr: true, fixcheck: false, bugfile: 'App.jsx', check: "await ui.click('button'); await ui.wait(10); if (!/await/.test(files['App.jsx'])) return 'brak await';" }),
        QZ(2, T('W projekcie Vite dodałeś do <code>.env</code> zmienną <code>VITE_API_URL=https://api.kapi.pl</code>. Co jest prawdą?', 'In a Vite project you added <code>VITE_API_URL=https://api.kapi.pl</code> to <code>.env</code>. What is true?'), [T('Jest dostępna w kodzie jako import.meta.env.VITE_API_URL i trafi do przeglądarki – każdy ją zobaczy', 'It is available in code as import.meta.env.VITE_API_URL and goes to the browser – anyone can see it'), T('Jest tajna i bezpieczna dla haseł', 'It is secret and safe for passwords'), T('Działa tylko na serwerze Express', 'It works only on the Express server'), T('Vite ignoruje pliki .env', 'Vite ignores .env files')], T('Zmienne VITE_ są wklejane do zbudowanego JS. Sekrety (hasło do bazy, klucze prywatne) muszą zostać po stronie serwera.', 'VITE_ variables are inlined into the built JS. Secrets (the database password, private keys) must stay on the server side.')),
        RC(3, T('Lista z usuwaniem i optymistyczną aktualizacją: produkty pobierz z <code>GET /api/products</code> i pokaż jako <code>&lt;li&gt;NAZWA &lt;button&gt;usuń&lt;/button&gt;&lt;/li&gt;</code>. Kliknięcie „usuń” <b>od razu</b> usuwa element z ekranu i wysyła <code>DELETE /api/products/:id</code>; gdy serwer odpowie błędem (403 dla produktu „Kapelusz maga”), przywróć poprzednią listę i pokaż <code>&lt;p className="error"&gt;</code> z treścią błędu z serwera.', 'A list with deleting and an optimistic update: fetch products from <code>GET /api/products</code> and show them as <code>&lt;li&gt;NAME &lt;button&gt;usuń&lt;/button&gt;&lt;/li&gt;</code>. Clicking “usuń” <b>immediately</b> removes the item from the screen and sends <code>DELETE /api/products/:id</code>; when the server responds with an error (403 for the product “Kapelusz maga”), restore the previous list and show a <code>&lt;p className="error"&gt;</code> with the error text from the server.'),
          { 'server.js': c`const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
app.use(cors());
const Product = mongoose.model('Product', new mongoose.Schema({ name: String, price: Number, category: String, stock: Number }));
app.get('/api/products', async (req, res) => res.json(await Product.find().sort({ name: 1 })));
app.delete('/api/products/:id', async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ error: 'Nie znaleziono' });
  if (p.name === 'Kapelusz maga') return res.status(403).json({ error: 'Tego nie wolno usunąć' });
  await p.deleteOne();
  res.sendStatus(204);
});
mongoose.connect('mongodb://localhost:27017/kapishop').then(() => app.listen(3000));`, 'App.jsx': c`import { useState, useEffect } from 'react';
const API = 'http://localhost:3000/api/products';

export default function App() {
  return <ul></ul>;
}
` }, { 'server.js': c`const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
app.use(cors());
const Product = mongoose.model('Product', new mongoose.Schema({ name: String, price: Number, category: String, stock: Number }));
app.get('/api/products', async (req, res) => res.json(await Product.find().sort({ name: 1 })));
app.delete('/api/products/:id', async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).json({ error: 'Nie znaleziono' });
  if (p.name === 'Kapelusz maga') return res.status(403).json({ error: 'Tego nie wolno usunąć' });
  await p.deleteOne();
  res.sendStatus(204);
});
mongoose.connect('mongodb://localhost:27017/kapishop').then(() => app.listen(3000));`, 'App.jsx': c`import { useState, useEffect } from 'react';
const API = 'http://localhost:3000/api/products';

export default function App() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { fetch(API).then(r => r.json()).then(setItems); }, []);
  async function remove(id) {
    const before = items;
    setItems(items.filter(i => i._id !== id));
    setError('');
    const r = await fetch(\`\${API}/\${id}\`, { method: 'DELETE' });
    if (!r.ok) {
      const data = await r.json();
      setItems(before);
      setError(data.error);
    }
  }
  return (
    <div>
      {error && <p className="error">{error}</p>}
      <ul>{items.map(i => <li key={i._id}>{i.name} <button onClick={() => remove(i._id)}>usuń</button></li>)}</ul>
    </div>
  );
}` }, "await ui.wait(10); const names = () => ui.qa('li').map(l => ui.norm(l.textContent).replace(/ usuń$/, '')).join(','); if (names() !== 'Arbuz,Kapelusz maga,Pomarańcza,Ręcznik') return '«Lista z serwera: Arbuz, Kapelusz maga, Pomarańcza, Ręcznik|The list from the server: Arbuz, Kapelusz maga, Pomarańcza, Ręcznik»'; const btn = n => ui.qa('li').find(l => l.textContent.startsWith(n)).querySelector('button'); await ui.click(btn('Arbuz')); if (names() !== 'Kapelusz maga,Pomarańcza,Ręcznik') return '«Arbuz ma zniknąć od razu|Arbuz must disappear at once»'; await ui.wait(10); if (db.count('products', { name: 'Arbuz' })) return '«Arbuz ma zniknąć z bazy (DELETE)|Arbuz must be removed from the database (DELETE)»'; await ui.click(btn('Kapelusz')); await ui.wait(10); if (names() !== 'Kapelusz maga,Pomarańcza,Ręcznik') return '«Po błędzie 403 przywróć listę|After the 403 error restore the list»'; if (ui.text('p.error') !== 'Tego nie wolno usunąć') return '«Pokaż błąd z serwera: Tego nie wolno usunąć|Show the server error: Tego nie wolno usunąć»';", T('Zapamiętaj const before = items; usuń ze stanu; po !r.ok przywróć setItems(before) i setError(data.error).', 'Remember const before = items; remove from state; after !r.ok restore setItems(before) and setError(data.error).'), { kind: 'full', file: 'App.jsx', db: SHOP_DB }),
        UIQ(3, { 'server.js': c`const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
let n = 0;
app.get('/api/visit', (req, res) => { n++; res.json({ n }); });
app.listen(3000);`, 'App.jsx': c`import { useState, useEffect } from 'react';
function Counter() {
  const [n, setN] = useState('?');
  useEffect(() => { fetch('http://localhost:3000/api/visit').then(r => r.json()).then(d => setN(d.n)); }, []);
  return <b>[{n}]</b>;
}
export default function App() {
  const [show, setShow] = useState(true);
  return <div>{show && <Counter />}<Counter /><button onClick={() => setShow(s => !s)}>x</button></div>;
}` }, ['[3][2]x', '[1][2]x', '[2][2]x', '[3][3]x'], T('Na starcie dwa Countery pobierają liczniki 1 i 2. Pierwszy zostaje odmontowany i zamontowany ponownie – nowy efekt pobiera 3. Drugi nadal pokazuje 2.', 'At the start the two Counters fetch 1 and 2. The first is unmounted and mounted again – a new effect fetches 3. The second still shows 2.'), { kind: 'full', q: T('Co wyświetli aplikacja, gdy po załadowaniu klikniesz „x” dwa razy (i poczekasz na odpowiedzi)?', 'What will the app display when after loading you click “x” twice (and wait for the responses)?'), act: "await ui.wait(10); await ui.click('x'); await ui.click('x'); await ui.wait(10);" }),
        QZ(3, T('Jak w produkcji podać zbudowaną aplikację React (folder <code>dist</code>) z tego samego serwera Express co API?', 'How do you serve the built React app (the <code>dist</code> folder) in production from the same Express server as the API?'), [T("app.use(express.static('dist')) – wtedy frontend i API mają to samo pochodzenie i CORS nie jest potrzebny", "app.use(express.static('dist')) – then the frontend and the API share an origin and CORS is not needed"), T('Skopiować node_modules na serwer i uruchomić npm run dev', 'Copy node_modules to the server and run npm run dev'), T('Wysłać plik App.jsx do przeglądarki', 'Send App.jsx to the browser'), T('Nie da się – frontend musi być na innym porcie', 'You cannot – the frontend must be on another port')], T('Dla tras SPA (np. /produkt/7) dodaje się jeszcze trasę „catch-all” zwracającą index.html.', 'For SPA routes (e.g. /product/7) you also add a “catch-all” route returning index.html.')),
      ]
    },
    {
      id: 'auth', title: T('Logowanie: hasła, sesje, ciasteczka, JWT, kontrola dostępu', 'Login: passwords, sessions, cookies, JWT, access control'),
      theory: T(`<p><b>Hasła</b> nigdy nie są zapisywane wprost – przechowujemy ich <b>skrót</b> (hash) z solą: <code>const hash = await bcrypt.hash(haslo, 10)</code>, a przy logowaniu porównujemy: <code>await bcrypt.compare(haslo, user.hash)</code>.</p>
<p>Po zalogowaniu serwer musi „pamiętać” użytkownika. Dwa sposoby:</p>
<table><tr><th></th><th>sesja + ciasteczko</th><th>JWT (token)</th></tr>
<tr><td>gdzie dane</td><td>na serwerze (<code>req.session.userId</code>), w przeglądarce tylko id sesji w ciasteczku</td><td>w samym tokenie podpisanym kluczem serwera (<code>jwt.sign({ sub: id, role }, SECRET, { expiresIn: '1h' })</code>)</td></tr>
<tr><td>jak wysyłany</td><td>przeglądarka sama dołącza ciasteczko</td><td>nagłówek <code>Authorization: Bearer &lt;token&gt;</code></td></tr>
<tr><td>wylogowanie</td><td><code>req.session.destroy()</code></td><td>usunięcie tokenu u klienta; token działa do wygaśnięcia</td></tr></table>
<pre>app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: false /* true przy HTTPS */, maxAge: 3600000 } }));
const requireLogin = (req, res, next) => req.session.userId ? next() : res.status(401).json({ error: 'Zaloguj się' });
const requireRole = role => (req, res, next) => req.session.role === role ? next() : res.status(403).json({ error: 'Brak uprawnień' });</pre>
<ul><li><b>ciasteczka</b>: <code>httpOnly</code> (JavaScript strony nie odczyta – chroni przed kradzieżą przez XSS), <code>secure</code> (tylko HTTPS), <code>sameSite</code> (ochrona przed CSRF), <code>maxAge</code>,</li>
<li><b>401</b> – nie wiemy, kim jesteś (zaloguj się); <b>403</b> – wiemy, ale nie masz uprawnień (np. nie jesteś adminem),</li>
<li>przy błędnym logowaniu odpowiadaj jednym komunikatem („Zły login lub hasło”), żeby nie zdradzać, które konta istnieją,</li>
<li>uprawnienia sprawdzaj <b>zawsze na serwerze</b> – ukrycie przycisku w React to tylko wygoda, nie zabezpieczenie.</li></ul>`,
      `<p><b>Passwords</b> are never stored as they are – we store their salted <b>hash</b>: <code>const hash = await bcrypt.hash(password, 10)</code>, and on login we compare: <code>await bcrypt.compare(password, user.hash)</code>.</p>
<p>After logging in the server must “remember” the user. Two ways:</p>
<table><tr><th></th><th>session + cookie</th><th>JWT (token)</th></tr>
<tr><td>where the data is</td><td>on the server (<code>req.session.userId</code>), the browser has only the session id in a cookie</td><td>in the token itself, signed with the server key (<code>jwt.sign({ sub: id, role }, SECRET, { expiresIn: '1h' })</code>)</td></tr>
<tr><td>how it is sent</td><td>the browser attaches the cookie by itself</td><td>the header <code>Authorization: Bearer &lt;token&gt;</code></td></tr>
<tr><td>logout</td><td><code>req.session.destroy()</code></td><td>deleting the token on the client; the token works until it expires</td></tr></table>
<pre>app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: false /* true with HTTPS */, maxAge: 3600000 } }));
const requireLogin = (req, res, next) => req.session.userId ? next() : res.status(401).json({ error: 'Log in' });
const requireRole = role => (req, res, next) => req.session.role === role ? next() : res.status(403).json({ error: 'No permission' });</pre>
<ul><li><b>cookies</b>: <code>httpOnly</code> (page JavaScript cannot read it – protects against theft via XSS), <code>secure</code> (HTTPS only), <code>sameSite</code> (protection against CSRF), <code>maxAge</code>,</li>
<li><b>401</b> – we do not know who you are (log in); <b>403</b> – we know, but you lack permission (e.g. you are not an admin),</li>
<li>on a failed login answer with one message (“Wrong login or password”), so as not to reveal which accounts exist,</li>
<li>check permissions <b>always on the server</b> – hiding a button in React is only a convenience, not protection.</li></ul>`),
      ex: [
        EX(c`const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const app = express();
app.use(express.json());
app.use(session({ secret: 'kapi-sekret-z-env', resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 } }));

const users = [];   // w prawdziwej aplikacji: kolekcja MongoDB
(async () => { users.push({ login: 'admin', hash: await bcrypt.hash('Admin!2026', 10), role: 'admin' }); })();

app.post('/api/register', async (req, res) => {
  const { login, password } = req.body;
  if (!login || !password || password.length < 8) return res.status(400).json({ error: 'Login i hasło (min. 8 znaków)' });
  if (users.some(u => u.login === login)) return res.status(409).json({ error: 'Login zajęty' });
  users.push({ login, hash: await bcrypt.hash(password, 10), role: 'user' });
  res.status(201).json({ login });
});
app.post('/api/login', async (req, res) => {
  const user = users.find(u => u.login === req.body.login);
  if (!user || !(await bcrypt.compare(req.body.password ?? '', user.hash))) return res.status(401).json({ error: 'Zły login lub hasło' });
  req.session.login = user.login; req.session.role = user.role;
  res.json({ login: user.login, role: user.role });
});
const requireLogin = (req, res, next) => (req.session.login ? next() : res.status(401).json({ error: 'Zaloguj się' }));
const requireRole = role => (req, res, next) => (req.session.role === role ? next() : res.status(403).json({ error: 'Brak uprawnień' }));

app.get('/api/me', requireLogin, (req, res) => res.json({ login: req.session.login, role: req.session.role }));
app.get('/api/admin/users', requireLogin, requireRole('admin'), (req, res) => res.json(users.map(u => ({ login: u.login, role: u.role, hash: u.hash.slice(0, 7) + '…' }))));
app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));

app.listen(3000, () => console.log('Zarejestruj się (POST /api/register), zaloguj (POST /api/login) i sprawdź /api/me'));`, T('Rejestracja z bcrypt, logowanie z sesją, strażnicy requireLogin i requireRole. Testuj w Postmanie – ciasteczko sesji zostaje między żądaniami.', 'Registration with bcrypt, login with a session, the requireLogin and requireRole guards. Test in Postman – the session cookie persists between requests.'), { kind: 'api' }),
      ],
      tasks: [
        QZ(1, T('Jak poprawnie przechowywać hasła użytkowników w bazie?', 'How should user passwords be stored in the database?'), [T('Jako skrót bcrypt z solą (bcrypt.hash)', 'As a salted bcrypt hash (bcrypt.hash)'), T('Jako zwykły tekst w polu password', 'As plain text in a password field'), T('Zakodowane w Base64', 'Encoded in Base64'), T('Zaszyfrowane kluczem zapisanym obok w bazie', 'Encrypted with a key stored next to it in the database')], T('Skrótu nie da się odwrócić; bcrypt jest celowo wolny, co utrudnia łamanie. Base64 to tylko kodowanie – każdy je odkoduje.', 'A hash cannot be reversed; bcrypt is deliberately slow, which makes cracking hard. Base64 is just an encoding – anyone can decode it.')),
        OUT(1, c`const bcrypt = require('bcryptjs');
async function main() {
  const hash = await bcrypt.hash('pomarancza', 10);
  const hash2 = await bcrypt.hash('pomarancza', 10);
  console.log(hash.length, hash.startsWith('$2'), hash === hash2);
  console.log(await bcrypt.compare('pomarancza', hash), await bcrypt.compare('Pomarancza', hash));
}
main();`, ['60 true false\ntrue false', '60 true true\ntrue false', '10 true false\ntrue true', '60 false false\nfalse false'], T('Skrót bcrypt ma 60 znaków; dzięki losowej soli dwa skróty tego samego hasła są różne, a compare i tak działa. Wielkość liter ma znaczenie.', 'A bcrypt hash has 60 characters; thanks to the random salt two hashes of the same password differ, yet compare still works. Letter case matters.')),
        FILL(1, T('Uzupełnij sprawdzanie hasła przy logowaniu.', 'Fill in checking the password on login.'), c`const bcrypt = require('bcryptjs');
async function main() {
  const user = { login: 'kapi', hash: await bcrypt.hash('Kapibara1', 10) };
  const ok = await bcrypt.___('Kapibara1', user.___);
  console.log(ok ? 'Zalogowano' : 'Zły login lub hasło');
}
main();`, ['compare', 'hash'], T('bcrypt.compare(hasło, zapisany_skrót).', 'bcrypt.compare(password, stored_hash).'), { expect: 'Zalogowano' }),
        RQ(1, c`const express = require('express');
const session = require('express-session');
const app = express();
app.use(session({ secret: 'kapi', resave: false, saveUninitialized: false }));
app.get('/api/visit', (req, res) => {
  req.session.visits = (req.session.visits || 0) + 1;
  res.send('Wizyta nr ' + req.session.visits);
});
app.listen(3000);`, ['200 Wizyta nr 3', '200 Wizyta nr 1', '200 Wizyta nr NaN', '401 Unauthorized'], T('Pierwsza odpowiedź ustawia ciasteczko connect.sid, które Postman (jak przeglądarka) odsyła – serwer rozpoznaje sesję i liczy dalej.', 'The first response sets the connect.sid cookie, which Postman (like a browser) sends back – the server recognises the session and keeps counting.'), "await api.get('/api/visit'); await api.get('/api/visit'); const r = await api.get('/api/visit'); return r.status + ' ' + r.text;", { q: T('W Postmanie trzy razy wysyłasz <code>GET /api/visit</code>. Co odpowie serwer za trzecim razem?', 'In Postman you send <code>GET /api/visit</code> three times. What will the server respond the third time?') }),
        API(2, T('Logowanie z sesją: użytkownicy są w tablicy <code>USERS</code> (hasła jako skróty bcrypt). <code>POST /api/login</code> z <code>{ login, password }</code>: przy poprawnych danych zapisz <code>login</code> w <code>req.session</code> i odpowiedz <code>{ "login": … }</code>; w przeciwnym razie 401 <code>{ "error": "Zły login lub hasło" }</code> (ten sam komunikat dla złego loginu i hasła). <code>GET /api/me</code> zwraca <code>{ "login": … }</code> albo 401 <code>{ "error": "Zaloguj się" }</code>. <code>POST /api/logout</code> niszczy sesję.', 'Login with a session: the users are in the <code>USERS</code> array (passwords as bcrypt hashes). <code>POST /api/login</code> with <code>{ login, password }</code>: with correct data save <code>login</code> in <code>req.session</code> and answer <code>{ "login": … }</code>; otherwise 401 <code>{ "error": "Zły login lub hasło" }</code> (the same message for a wrong login and password). <code>GET /api/me</code> returns <code>{ "login": … }</code> or 401 <code>{ "error": "Zaloguj się" }</code>. <code>POST /api/logout</code> destroys the session.'),
          c`const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const app = express();
app.use(express.json());
app.use(session({ secret: 'kapi-sekret', resave: false, saveUninitialized: false, cookie: { httpOnly: true } }));

const USERS = [
  { login: 'kapi', hash: bcrypt.hashSync('Pomarancza1', 10) },
  { login: 'ola', hash: bcrypt.hashSync('Arbuz2026', 10) },
];

app.listen(3000);
`, c`const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const app = express();
app.use(express.json());
app.use(session({ secret: 'kapi-sekret', resave: false, saveUninitialized: false, cookie: { httpOnly: true } }));

const USERS = [
  { login: 'kapi', hash: bcrypt.hashSync('Pomarancza1', 10) },
  { login: 'ola', hash: bcrypt.hashSync('Arbuz2026', 10) },
];

app.post('/api/login', async (req, res) => {
  const { login, password } = req.body;
  const user = USERS.find(u => u.login === login);
  if (!user || !(await bcrypt.compare(password ?? '', user.hash))) return res.status(401).json({ error: 'Zły login lub hasło' });
  req.session.login = user.login;
  res.json({ login: user.login });
});
app.get('/api/me', (req, res) => {
  if (!req.session.login) return res.status(401).json({ error: 'Zaloguj się' });
  res.json({ login: req.session.login });
});
app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.listen(3000);`, "const m0 = await api.get('/api/me'); if (m0.status !== 401 || m0.json?.error !== 'Zaloguj się') return '«Przed logowaniem /api/me → 401 { error: \"Zaloguj się\" }|Before login /api/me → 401 { error: \"Zaloguj się\" }»'; const b1 = await api.post('/api/login', { login: 'kapi', password: 'zle' }); const b2 = await api.post('/api/login', { login: 'nikt', password: 'Pomarancza1' }); if (b1.status !== 401 || b2.status !== 401 || b1.json?.error !== 'Zły login lub hasło' || b2.json?.error !== b1.json?.error) return '«Złe hasło i zły login → 401 z tym samym komunikatem|A wrong password and a wrong login → 401 with the same message»'; const ok = await api.post('/api/login', { login: 'ola', password: 'Arbuz2026' }); if (ok.status !== 200 || ok.json?.login !== 'ola') return '«Poprawne dane → { login: \"ola\" }|Correct data → { login: \"ola\" }»'; if (!/HttpOnly/i.test(ok.h('set-cookie') || '')) return '«Ciasteczko sesji ma mieć HttpOnly|The session cookie must be HttpOnly»'; const me = await api.get('/api/me'); if (me.json?.login !== 'ola') return '«Po logowaniu /api/me → { login: \"ola\" }|After login /api/me → { login: \"ola\" }»'; await api.post('/api/logout'); const m2 = await api.get('/api/me'); if (m2.status !== 401) return '«Po wylogowaniu /api/me → 401|After logout /api/me → 401»'; if (/password\\s*===|===\\s*password/.test(src)) return '«Porównuj hasła przez bcrypt.compare|Compare passwords with bcrypt.compare»';", T('USERS.find po loginie; await bcrypt.compare(password, user.hash); req.session.login = …; req.session.destroy().', 'USERS.find by login; await bcrypt.compare(password, user.hash); req.session.login = …; req.session.destroy().')),
        OUT(2, c`const jwt = require('jsonwebtoken');
const SECRET = 'kapi-tajny-klucz';
const token = jwt.sign({ sub: 'u7', role: 'user' }, SECRET, { expiresIn: '1h' });
console.log(token.split('.').length);
const data = jwt.verify(token, SECRET);
console.log(data.sub, data.role, data.exp - data.iat);
try { jwt.verify(token, 'inny-klucz'); } catch (e) { console.log(e.name, e.message); }
console.log(jwt.decode(token).role);`, ['3\nu7 user 3600\nJsonWebTokenError invalid signature\nuser', '3\nu7 user 1\nJsonWebTokenError invalid signature\nuser', '2\nu7 user 3600\nTokenExpiredError jwt expired\nuser', '3\nu7 user 3600\nJsonWebTokenError invalid signature\nundefined'], T('JWT ma 3 części (nagłówek.dane.podpis); exp − iat = 3600 s. Inny klucz → zły podpis. decode czyta dane BEZ sprawdzania podpisu – dane w tokenie są jawne!', 'A JWT has 3 parts (header.payload.signature); exp − iat = 3600 s. Another key → an invalid signature. decode reads the data WITHOUT checking the signature – token data is not secret!')),
        QZ(2, T('Zalogowany użytkownik z rolą <code>user</code> wysyła <code>DELETE /api/admin/users/5</code>. Jaki status powinien zwrócić serwer?', 'A logged-in user with the <code>user</code> role sends <code>DELETE /api/admin/users/5</code>. Which status should the server return?'), [T('403 – wiemy, kim jest, ale nie ma uprawnień', '403 – we know who they are, but they lack permission'), T('401 – trzeba się zalogować', '401 – they need to log in'), T('200 – i usunąć użytkownika', '200 – and delete the user'), T('404 – i nic nie mówić', '404 – and say nothing')], T('401 oznacza brak uwierzytelnienia (nie wiemy, kto to), 403 – brak autoryzacji (wiemy, ale nie wolno).', '401 means no authentication (we do not know who it is), 403 – no authorisation (we know, but it is not allowed).')),
        BUG(2, c`const express = require('express');
const session = require('express-session');
const app = express();
app.use(express.json());
app.use(session({ secret: 'kapi', resave: false, saveUninitialized: false }));
app.post('/api/login', (req, res) => { req.session.role = req.body.login === 'admin' ? 'admin' : 'user'; res.json({ role: req.session.role }); });
function requireAdmin(req, res, next) {
  if (req.session.role !== 'admin') res.status(403).json({ error: 'Brak uprawnień' });
  next();
}
app.delete('/api/posts', requireAdmin, (req, res) => res.json({ deleted: 'wszystkie posty' }));
app.listen(3000);`, 7, "if (req.session.role !== 'admin') return res.status(403).json({ error: 'Brak uprawnień' });", T('Strażnik wysyła 403, ale potem i tak woła next() – trasa usuwania wykonuje się dla każdego użytkownika (a w konsoli pojawia się błąd podwójnej odpowiedzi). Dodaj return.', 'The guard sends 403, but then calls next() anyway – the delete route runs for every user (and the console shows a double-response error). Add return.'), { kind: 'api', noerr: true, check: "await api.post('/api/login', { login: 'ola' }); const r = await api.del('/api/posts'); if (r.status !== 403) return '403'; if (sess.out.some(o => /headers after they are sent/i.test(o.s))) return 'trasa się wykonała';" }),
        API(3, T('API z JWT i rolami: <code>POST /api/login</code> (użytkownicy w <code>USERS</code>, hasła bcrypt) zwraca <code>{ "token": … }</code> – JWT z <code>{ sub: login, role }</code>, ważny 15 minut (401 <code>Zły login lub hasło</code> przy złych danych). Middleware <code>auth</code> czyta nagłówek <code>Authorization: Bearer …</code>, weryfikuje token (<code>jwt.verify</code>) i ustawia <code>req.user</code>; brak lub zły token → 401 <code>{ "error": "Nieważny token" }</code>. <code>GET /api/notes</code> (każdy zalogowany) zwraca <code>{ "user": login }</code>, a <code>GET /api/admin</code> tylko dla roli <code>admin</code> (inaczej 403 <code>{ "error": "Brak uprawnień" }</code>) zwraca <code>{ "ok": true }</code>.', 'An API with JWT and roles: <code>POST /api/login</code> (users in <code>USERS</code>, bcrypt passwords) returns <code>{ "token": … }</code> – a JWT with <code>{ sub: login, role }</code>, valid for 15 minutes (401 <code>Zły login lub hasło</code> on bad data). An <code>auth</code> middleware reads the <code>Authorization: Bearer …</code> header, verifies the token (<code>jwt.verify</code>) and sets <code>req.user</code>; a missing or bad token → 401 <code>{ "error": "Nieważny token" }</code>. <code>GET /api/notes</code> (any logged-in user) returns <code>{ "user": login }</code>, and <code>GET /api/admin</code> only for the <code>admin</code> role (otherwise 403 <code>{ "error": "Brak uprawnień" }</code>) returns <code>{ "ok": true }</code>.'),
          c`const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());
const SECRET = process.env.JWT_SECRET || 'kapi-dev-secret';

const USERS = [
  { login: 'kapi', hash: bcrypt.hashSync('Pomarancza1', 10), role: 'admin' },
  { login: 'ola', hash: bcrypt.hashSync('Arbuz2026', 10), role: 'user' },
];

app.listen(3000);
`, c`const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());
const SECRET = process.env.JWT_SECRET || 'kapi-dev-secret';

const USERS = [
  { login: 'kapi', hash: bcrypt.hashSync('Pomarancza1', 10), role: 'admin' },
  { login: 'ola', hash: bcrypt.hashSync('Arbuz2026', 10), role: 'user' },
];

app.post('/api/login', async (req, res) => {
  const user = USERS.find(u => u.login === req.body.login);
  if (!user || !(await bcrypt.compare(req.body.password ?? '', user.hash))) return res.status(401).json({ error: 'Zły login lub hasło' });
  const token = jwt.sign({ sub: user.login, role: user.role }, SECRET, { expiresIn: '15m' });
  res.json({ token });
});

function auth(req, res, next) {
  const [type, token] = (req.get('authorization') || '').split(' ');
  try {
    if (type !== 'Bearer' || !token) throw new Error('brak');
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: 'Nieważny token' });
  }
}
const requireRole = role => (req, res, next) => (req.user.role === role ? next() : res.status(403).json({ error: 'Brak uprawnień' }));

app.get('/api/notes', auth, (req, res) => res.json({ user: req.user.sub }));
app.get('/api/admin', auth, requireRole('admin'), (req, res) => res.json({ ok: true }));

app.listen(3000);`, "const bad = await api.post('/api/login', { login: 'ola', password: 'x' }); if (bad.status !== 401) return '«Złe hasło → 401|A wrong password → 401»'; const lo = await api.post('/api/login', { login: 'ola', password: 'Arbuz2026' }); const tok = lo.json?.token; if (!tok || tok.split('.').length !== 3) return '«Poprawne dane → { token: JWT }|Correct data → { token: JWT }»'; const jwt = sess.require('jsonwebtoken'); const p = jwt.decode(tok); if (p.sub !== 'ola' || p.role !== 'user' || p.exp - p.iat !== 900) return '«Token: { sub: \"ola\", role: \"user\" }, ważny 15 min|Token: { sub: \"ola\", role: \"user\" }, valid 15 min»'; const H = t => ({ headers: { Authorization: 'Bearer ' + t } }); const n0 = await api.get('/api/notes'); const n1 = await api.get('/api/notes', H('abc.def.ghi')); if (n0.status !== 401 || n1.status !== 401 || n1.json?.error !== 'Nieważny token') return '«Brak lub zły token → 401 { error: \"Nieważny token\" }|A missing or bad token → 401 { error: \"Nieważny token\" }»'; const n2 = await api.get('/api/notes', H(tok)); if (n2.json?.user !== 'ola') return '«Z tokenem Oli /api/notes → { user: \"ola\" }|With Ola\\'s token /api/notes → { user: \"ola\" }»'; const a1 = await api.get('/api/admin', H(tok)); if (a1.status !== 403 || a1.json?.error !== 'Brak uprawnień') return '«Ola (user) /api/admin → 403|Ola (user) /api/admin → 403»'; const ka = await api.post('/api/login', { login: 'kapi', password: 'Pomarancza1' }); const a2 = await api.get('/api/admin', H(ka.json.token)); if (a2.status !== 200 || a2.json?.ok !== true) return '«Kapi (admin) /api/admin → { ok: true }|Kapi (admin) /api/admin → { ok: true }»'; const forged = jwt.sign({ sub: 'ola', role: 'admin' }, 'zly-klucz'); const a3 = await api.get('/api/admin', H(forged)); if (a3.status !== 401) return '«Token podpisany innym kluczem → 401|A token signed with another key → 401»'; await wait(16 * 60 * 1000); const old = await api.get('/api/notes', H(tok)); if (old.status !== 401) return '«Po 15 minutach token wygasa → 401|After 15 minutes the token expires → 401»';", T('jwt.sign({ sub, role }, SECRET, { expiresIn: "15m" }); w auth: split(" "), jwt.verify w try/catch; requireRole sprawdza req.user.role.', 'jwt.sign({ sub, role }, SECRET, { expiresIn: "15m" }); in auth: split(" "), jwt.verify in try/catch; requireRole checks req.user.role.')),
        RC(3, T('Logowanie w React z sesją (full stack): formularz z polami <code>login</code> i <code>hasło</code> (atrybuty <code>name</code>) i przyciskiem <code>Zaloguj</code> wysyła <code>POST /api/login</code> <b>z ciasteczkami</b> (<code>credentials: "include"</code>). Po sukcesie pokaż <code>&lt;h2&gt;Cześć, LOGIN!&lt;/h2&gt;</code> i przycisk <code>Wyloguj</code>; przy błędzie <code>&lt;p className="error"&gt;</code> z komunikatem z serwera. Po starcie sprawdź <code>GET /api/me</code> (też z ciasteczkami), by zalogowany użytkownik od razu widział powitanie. Serwer jest gotowy.', 'A React login with a session (full stack): a form with the fields <code>login</code> and <code>hasło</code> (<code>name</code> attributes) and a <code>Zaloguj</code> button sends <code>POST /api/login</code> <b>with cookies</b> (<code>credentials: "include"</code>). On success show <code>&lt;h2&gt;Cześć, LOGIN!&lt;/h2&gt;</code> and a <code>Wyloguj</code> button; on an error a <code>&lt;p className="error"&gt;</code> with the message from the server. After start check <code>GET /api/me</code> (also with cookies), so that a logged-in user sees the greeting straight away. The server is ready.'),
          { 'server.js': c`const express = require('express');
const cors = require('cors');
const session = require('express-session');
const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(session({ secret: 'kapi', resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax' } }));
app.post('/api/login', (req, res) => {
  if (req.body.login !== 'kapi' || req.body.password !== 'Pomarancza1') return res.status(401).json({ error: 'Zły login lub hasło' });
  req.session.login = 'kapi';
  res.json({ login: 'kapi' });
});
app.get('/api/me', (req, res) => (req.session.login ? res.json({ login: req.session.login }) : res.status(401).json({ error: 'Zaloguj się' })));
app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));
app.listen(3000);`, 'App.jsx': c`import { useState, useEffect } from 'react';
const API = 'http://localhost:3000/api';

export default function App() {
  return (
    <form>
      <input name="login" />
      <input name="hasło" type="password" />
      <button>Zaloguj</button>
    </form>
  );
}
` }, { 'server.js': c`const express = require('express');
const cors = require('cors');
const session = require('express-session');
const app = express();
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(session({ secret: 'kapi', resave: false, saveUninitialized: false, cookie: { httpOnly: true, sameSite: 'lax' } }));
app.post('/api/login', (req, res) => {
  if (req.body.login !== 'kapi' || req.body.password !== 'Pomarancza1') return res.status(401).json({ error: 'Zły login lub hasło' });
  req.session.login = 'kapi';
  res.json({ login: 'kapi' });
});
app.get('/api/me', (req, res) => (req.session.login ? res.json({ login: req.session.login }) : res.status(401).json({ error: 'Zaloguj się' })));
app.post('/api/logout', (req, res) => req.session.destroy(() => res.json({ ok: true })));
app.listen(3000);`, 'App.jsx': c`import { useState, useEffect } from 'react';
const API = 'http://localhost:3000/api';

export default function App() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    fetch(API + '/me', { credentials: 'include' }).then(r => (r.ok ? r.json() : null)).then(u => u && setUser(u.login));
  }, []);
  async function login(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch(API + '/login', {
      method: 'POST', credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: f.login, password: f['hasło'] }),
    });
    const data = await r.json();
    if (!r.ok) return setError(data.error);
    setError('');
    setUser(data.login);
  }
  async function logout() {
    await fetch(API + '/logout', { method: 'POST', credentials: 'include' });
    setUser(null);
  }
  if (user) return <div><h2>Cześć, {user}!</h2><button onClick={logout}>Wyloguj</button></div>;
  return (
    <form onSubmit={login}>
      <input name="login" />
      <input name="hasło" type="password" />
      <button>Zaloguj</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}` }, "await ui.wait(10); await ui.type('input[name=login]', 'kapi'); await ui.type('input[type=password]', 'zle'); await ui.click('Zaloguj'); await ui.wait(10); if (sess.reloads) return '«Strona się przeładowała (e.preventDefault)|The page reloaded (e.preventDefault)»'; if (ui.text('p.error') !== 'Zły login lub hasło') return '«Złe hasło: pokaż błąd z serwera|A wrong password: show the server error»'; await ui.type('input[type=password]', 'Pomarancza1'); await ui.click('Zaloguj'); await ui.wait(10); if (ui.text('h2') !== 'Cześć, kapi!') return '«Po zalogowaniu: Cześć, kapi!|After login: Cześć, kapi!»'; await sess.reload(); await ui.wait(10); if (ui.text('h2') !== 'Cześć, kapi!') return '«Po odświeżeniu strony sesja (ciasteczko) ma zostać – użyj credentials: \"include\" i GET /api/me|After a page refresh the session (cookie) must stay – use credentials: \"include\" and GET /api/me»'; await ui.click('Wyloguj'); await ui.wait(10); if (!ui.has('form')) return '«Wyloguj wraca do formularza|Wyloguj returns to the form»'; await sess.reload(); await ui.wait(10); if (ui.has('h2')) return '«Po wylogowaniu i odświeżeniu – formularz|After logout and refresh – the form»';", T('fetch(…, { credentials: "include" }) przy /me, /login i /logout; useEffect z GET /api/me; dane z FormData(e.currentTarget).', 'fetch(…, { credentials: "include" }) for /me, /login and /logout; useEffect with GET /api/me; data from FormData(e.currentTarget).'), { kind: 'full', file: 'App.jsx' }),
        QZ(3, T('Które ustawienia ciasteczka sesji są najbezpieczniejsze dla aplikacji działającej przez HTTPS?', 'Which session cookie settings are the safest for an app running over HTTPS?'), ["{ httpOnly: true, secure: true, sameSite: 'lax' }", "{ httpOnly: false, secure: false }", "{ httpOnly: false, sameSite: 'none' }", "{ maxAge: 0 }"], T('httpOnly – niedostępne dla JS (XSS), secure – tylko HTTPS, sameSite – ogranicza wysyłanie z obcych stron (CSRF).', 'httpOnly – not accessible to JS (XSS), secure – HTTPS only, sameSite – limits sending from other sites (CSRF).')),
      ]
    }
  ]
});
