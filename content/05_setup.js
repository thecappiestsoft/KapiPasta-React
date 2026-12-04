// Dział 5: Narzędzia i pierwszy projekt React
CH({
  id: 'setup', icon: { mage: '🛠️', rogue: '🧰', cleric: '🕯️' },
  name: { neutral: 'ToolsAndFirstProject', mage: T('Księga Narzędzi Alchemika', 'Tome of Alchemist Tools'), rogue: T('Kryjówka z Narzędziami', 'Toolkit Hideout'), cleric: T('Świątynia Pierwszego Ołtarza', 'Temple of the First Altar') },
  topic: T('VS Code, Node.js, npm, Vite, package.json, pakiety npm, ReactDOM.createRoot, pierwszy komponent', 'VS Code, Node.js, npm, Vite, package.json, npm packages, ReactDOM.createRoot, the first component'),
  outcomes: T('Dobiera środowisko programistyczne do zadania (1.1); rozpoznaje narzędzia do tworzenia aplikacji webowych (1.3); wykorzystuje zewnętrzne pakiety npm (1.2); tworzy projekt React i pierwszy komponent.', 'Chooses a development environment for a task (1.1); recognises tools used to build web applications (1.3); uses external npm packages (1.2); creates a React project and the first component.'),
  lessons: [
    {
      id: 'tools', title: T('Środowisko pracy: VS Code, Node.js, Vite', 'The workspace: VS Code, Node.js, Vite'),
      theory: T(`<p>Do pracy z Reactem potrzebujesz:</p>
<ul><li><b>Node.js</b> – środowisko uruchamiające JavaScript poza przeglądarką; razem z nim instaluje się <b>npm</b> (menedżer pakietów). Wersję sprawdzisz poleceniem <code>node -v</code>.</li>
<li><b>Edytor</b> – najczęściej <b>Visual Studio Code</b> (darmowy, rozszerzenia: ES7+ React snippets, ESLint, Prettier). Pełne <b>Visual Studio</b> też ma szablony projektów React i Node.js.</li>
<li><b>Przeglądarkę</b> z narzędziami deweloperskimi (<b>F12</b>: Konsola, Elementy, Sieć) i rozszerzeniem <b>React Developer Tools</b>.</li>
<li><b>Git</b> – system kontroli wersji.</li></ul>
<p>Nowy projekt React najprościej utworzyć narzędziem <b>Vite</b>:</p>
<pre>npm create vite@latest moja-apka -- --template react
cd moja-apka
npm install
npm run dev        # serwer deweloperski: http://localhost:5173</pre>
<p>Vite to <b>bundler</b> i serwer deweloperski: zamienia JSX na JavaScript, przeładowuje stronę po zapisaniu pliku (<i>HMR</i>) i buduje wersję produkcyjną (<code>npm run build</code> → folder <code>dist</code>). Dawne <code>create-react-app</code> jest przestarzałe. Do dużych aplikacji dokumentacja Reacta poleca frameworki, np. <b>Next.js</b> (ostatni dział).</p>
<p>Struktura projektu Vite: <code>index.html</code> (z <code>&lt;div id="root"&gt;</code>), <code>src/main.jsx</code> (start aplikacji), <code>src/App.jsx</code> (główny komponent), <code>package.json</code>, <code>node_modules</code>.</p>`,
      `<p>To work with React you need:</p>
<ul><li><b>Node.js</b> – a runtime that runs JavaScript outside the browser; it installs <b>npm</b> (the package manager) too. Check the version with <code>node -v</code>.</li>
<li>An <b>editor</b> – most often <b>Visual Studio Code</b> (free; extensions: ES7+ React snippets, ESLint, Prettier). Full <b>Visual Studio</b> also has React and Node.js project templates.</li>
<li>A <b>browser</b> with developer tools (<b>F12</b>: Console, Elements, Network) and the <b>React Developer Tools</b> extension.</li>
<li><b>Git</b> – a version control system.</li></ul>
<p>The easiest way to create a new React project is the <b>Vite</b> tool:</p>
<pre>npm create vite@latest my-app -- --template react
cd my-app
npm install
npm run dev        # the dev server: http://localhost:5173</pre>
<p>Vite is a <b>bundler</b> and a dev server: it turns JSX into JavaScript, reloads the page when you save a file (<i>HMR</i>) and builds the production version (<code>npm run build</code> → the <code>dist</code> folder). The old <code>create-react-app</code> is deprecated. For big apps the React docs recommend frameworks, e.g. <b>Next.js</b> (the last chapter).</p>
<p>A Vite project structure: <code>index.html</code> (with <code>&lt;div id="root"&gt;</code>), <code>src/main.jsx</code> (app start), <code>src/App.jsx</code> (the main component), <code>package.json</code>, <code>node_modules</code>.</p>`),
      ex: [
        EX(c`console.log('Node.js', process.version);
console.log('system:', process.platform);
console.log('folder:', process.cwd());
console.log('argumenty:', process.argv.slice(2));`, T('Node.js uruchamia JavaScript w terminalu. Obiekt process opisuje działający program.', 'Node.js runs JavaScript in the terminal. The process object describes the running program.'), { args: ['--port', '3000'] }),
      ],
      tasks: [
        QZ(1, T('Którym poleceniem sprawdzisz zainstalowaną wersję Node.js?', 'Which command shows the installed Node.js version?'), ['node -v', 'npm start', 'node --run', 'vite -v'], T('node -v (albo node --version) wypisuje wersję, np. v22.11.0.', 'node -v (or node --version) prints the version, e.g. v22.11.0.')),
        QZ(1, T('Które polecenie uruchamia <b>serwer deweloperski</b> w projekcie Vite?', 'Which command starts the <b>dev server</b> in a Vite project?'), ['npm run dev', 'npm install', 'npm run build', 'node App.jsx'], T('Skrypt "dev" w package.json uruchamia vite – serwer z podglądem na żywo (domyślnie port 5173).', 'The "dev" script in package.json runs vite – a live-reloading server (port 5173 by default).')),
        QZ(1, T('Do czego służy <b>npm</b>?', 'What is <b>npm</b> for?'), [T('Do instalowania pakietów i uruchamiania skryptów projektu', 'Installing packages and running project scripts'), T('Do pisania stylów CSS', 'Writing CSS styles'), T('Do debugowania w przeglądarce', 'Debugging in the browser'), T('Do zarządzania bazą danych', 'Managing a database')], T('npm (Node Package Manager) pobiera biblioteki z rejestru npmjs.com i uruchamia skrypty z package.json.', 'npm (Node Package Manager) downloads libraries from the npmjs.com registry and runs scripts from package.json.')),
        QZ(1, T('W którym pliku projektu Vite jest element <code>&lt;div id="root"&gt;</code>, do którego React „wkłada” aplikację?', 'Which file of a Vite project contains <code>&lt;div id="root"&gt;</code>, where React puts the app?'), ['index.html', 'src/App.jsx', 'package.json', 'vite.config.js'], T('index.html jest jedyną stroną HTML (SPA). main.jsx szuka w niej #root i renderuje tam komponent App.', 'index.html is the only HTML page (SPA). main.jsx looks for #root there and renders the App component into it.')),
        CODE(1, T('Napisz skrypt Node.js, który wypisze wersję Node.js (<code>process.version</code>), a w drugiej linii system (<code>process.platform</code>).', 'Write a Node.js script that prints the Node.js version (<code>process.version</code>) and, on the second line, the system (<code>process.platform</code>).'),
          c`// Twój kod
`, c`console.log(process.version);
console.log(process.platform);`, [{ o: 'v22.11.0\nlinux' }], T('console.log(process.version); console.log(process.platform);', 'console.log(process.version); console.log(process.platform);'), { check: "if (/v22|linux/.test(src)) return '«Nie wpisuj wartości na sztywno – użyj process|Do not hard-code the values – use process»';" }),
        QZ(2, T('Co robi <b>Vite</b> podczas pracy nad projektem?', 'What does <b>Vite</b> do while you work on a project?'), [T('Zamienia JSX na JavaScript i odświeża stronę po zapisaniu pliku', 'It turns JSX into JavaScript and refreshes the page when you save a file'), T('Przechowuje dane w bazie', 'It stores data in a database'), T('Hostuje aplikację w internecie', 'It hosts the app on the internet'), T('Pisze testy za programistę', 'It writes tests for the programmer')], T('Vite to serwer deweloperski z HMR (hot module replacement) i bundler do budowania wersji produkcyjnej.', 'Vite is a dev server with HMR (hot module replacement) and a bundler for building the production version.')),
        QZ(2, T('Co powstaje po <code>npm run build</code> w projekcie Vite?', 'What does <code>npm run build</code> produce in a Vite project?'), [T('Folder dist ze zoptymalizowanymi plikami HTML/CSS/JS do wdrożenia', 'A dist folder with optimised HTML/CSS/JS files to deploy'), T('Nowy projekt React', 'A new React project'), T('Kopia zapasowa node_modules', 'A backup of node_modules'), T('Raport z błędami', 'An error report')], T('Wersję produkcyjną (dist) można wrzucić na dowolny hosting statyczny, np. GitHub Pages.', 'The production version (dist) can be uploaded to any static hosting, e.g. GitHub Pages.')),
        OUT(2, c`const args = process.argv.slice(2);
console.log(args.length, args[1]);`, ['2 3000', '4 3000', '2 --port', '0 undefined'], T('argv[0] to ścieżka do node, argv[1] do skryptu; slice(2) zostawia argumenty użytkownika: --port i 3000.', 'argv[0] is the path to node, argv[1] to the script; slice(2) leaves the user arguments: --port and 3000.'), { args: ['--port', '3000'] }),
        QZ(2, T('Który skrót otwiera narzędzia deweloperskie przeglądarki (Konsola, Elementy, Sieć)?', 'Which shortcut opens the browser developer tools (Console, Elements, Network)?'), ['F12', 'F5', 'Ctrl+S', 'Alt+F4'], T('F12 (albo Ctrl+Shift+I) otwiera DevTools. Zakładka Sieć pokazuje żądania fetch, a React DevTools – drzewo komponentów.', 'F12 (or Ctrl+Shift+I) opens DevTools. The Network tab shows fetch requests, and React DevTools shows the component tree.')),
        BUG(2, c`const name = process.argv[2];
console.log('Cześć, ' + name.toUpperCase());`, 1, "console.log('Cześć, ' + (name ?? 'gościu').toUpperCase());", T('Uruchomiono skrypt bez argumentu (node index.js), więc process.argv[2] to undefined i toUpperCase zgłasza TypeError. Podaj wartość domyślną.', 'The script was run without an argument (node index.js), so process.argv[2] is undefined and toUpperCase throws a TypeError. Provide a default value.')),
        QZ(3, T('Dlaczego dokumentacja Reacta nie poleca już <code>create-react-app</code>?', 'Why do the React docs no longer recommend <code>create-react-app</code>?'), [T('Projekt jest przestarzały; poleca się Vite albo frameworki (np. Next.js)', 'The project is deprecated; Vite or frameworks (e.g. Next.js) are recommended'), T('Bo nie działa z JSX', 'Because it does not support JSX'), T('Bo jest płatny', 'Because it is paid'), T('Bo działa tylko na Linuksie', 'Because it works only on Linux')], T('create-react-app nie był rozwijany i w 2025 r. został oficjalnie oznaczony jako przestarzały. Nowe projekty: Vite lub framework.', 'create-react-app was no longer maintained and in 2025 it was officially deprecated. New projects: Vite or a framework.')),
        CODE(3, T('Napisz skrypt, który czyta liczby z argumentów (<code>node index.js 4 7 1</code>) i wypisuje ich sumę i średnią w formacie <code>suma=12 średnia=4</code>. Bez argumentów wypisz <code>brak liczb</code>.', 'Write a script that reads numbers from the arguments (<code>node index.js 4 7 1</code>) and prints their sum and average as <code>suma=12 średnia=4</code>. Without arguments print <code>brak liczb</code>.'),
          c`// process.argv.slice(2) – argumenty
`, c`const nums = process.argv.slice(2).map(Number);
if (nums.length === 0) {
  console.log('brak liczb');
} else {
  const sum = nums.reduce((a, b) => a + b, 0);
  console.log(\`suma=\${sum} średnia=\${sum / nums.length}\`);
}`, [{ args: ['4', '7', '1'], o: 'suma=12 średnia=4' }, { args: ['10', '5'], o: 'suma=15 średnia=7.5' }, { args: [], o: 'brak liczb' }], T('process.argv.slice(2).map(Number) zamienia teksty na liczby.', 'process.argv.slice(2).map(Number) turns the strings into numbers.')),
        QZ(3, T('Jaki adres ma domyślnie serwer deweloperski Vite?', 'What is the default address of the Vite dev server?'), ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:8080', 'http://127.0.0.1:80'], T('Vite domyślnie używa portu 5173. Port 3000 to częsty wybór dla serwerów Express i Next.js.', 'Vite uses port 5173 by default. Port 3000 is a common choice for Express servers and Next.js.')),
      ]
    },
    {
      id: 'npm', title: T('npm, package.json i pakiety', 'npm, package.json and packages'),
      theory: T(`<p><b>package.json</b> opisuje projekt: nazwę, wersję, skrypty i zależności:</p>
<pre>{
  "name": "moja-apka",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "dev": "vite", "build": "vite build", "start": "node server.js" },
  "dependencies": { "react": "^19.2.0", "axios": "^1.7.9" },
  "devDependencies": { "vite": "^6.0.0" }
}</pre>
<ul><li><code>npm install axios</code> (krócej <code>npm i axios</code>) – instaluje pakiet i dopisuje go do <code>dependencies</code>,</li>
<li><code>npm i -D vite</code> – narzędzie potrzebne tylko przy pracy → <code>devDependencies</code>,</li>
<li><code>npm install</code> bez nazwy – instaluje wszystko z package.json (np. po sklonowaniu repozytorium),</li>
<li><code>npm run nazwa</code> – uruchamia skrypt (<code>npm start</code> i <code>npm test</code> działają bez <code>run</code>),</li>
<li><code>npx narzędzie</code> – uruchamia narzędzie z pakietu bez instalowania go globalnie.</li></ul>
<p>Pakiety lądują w <code>node_modules</code> – tego folderu <b>nie</b> wysyłamy do Gita (wpis w <code>.gitignore</code>). Dokładne wersje zapisuje <code>package-lock.json</code>. Zapis <code>^1.7.9</code> pozwala na aktualizacje do <code>&lt; 2.0.0</code> (<i>semver</i>: WIĘKSZA.mniejsza.poprawka).</p>`,
      `<p><b>package.json</b> describes the project: name, version, scripts and dependencies:</p>
<pre>{
  "name": "my-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": { "dev": "vite", "build": "vite build", "start": "node server.js" },
  "dependencies": { "react": "^19.2.0", "axios": "^1.7.9" },
  "devDependencies": { "vite": "^6.0.0" }
}</pre>
<ul><li><code>npm install axios</code> (short: <code>npm i axios</code>) – installs a package and adds it to <code>dependencies</code>,</li>
<li><code>npm i -D vite</code> – a tool needed only while developing → <code>devDependencies</code>,</li>
<li><code>npm install</code> without a name – installs everything from package.json (e.g. after cloning a repository),</li>
<li><code>npm run name</code> – runs a script (<code>npm start</code> and <code>npm test</code> work without <code>run</code>),</li>
<li><code>npx tool</code> – runs a tool from a package without installing it globally.</li></ul>
<p>Packages go to <code>node_modules</code> – we do <b>not</b> push that folder to Git (an entry in <code>.gitignore</code>). Exact versions are recorded in <code>package-lock.json</code>. <code>^1.7.9</code> allows updates up to <code>&lt; 2.0.0</code> (<i>semver</i>: MAJOR.minor.patch).</p>`),
      more: T(`<p>W tym kursie popularne pakiety są już „zainstalowane”: <code>react</code>, <code>react-dom</code>, <code>express</code>, <code>cors</code>, <code>mongoose</code>, <code>mongodb</code>, <code>dotenv</code>, <code>bcrypt</code>, <code>jsonwebtoken</code>, <code>cookie-parser</code>, <code>express-session</code>, <code>axios</code>, <code>uuid</code>, <code>nanoid</code>, <code>next</code>, <code>@sanity/client</code>.</p>`, `<p>In this course popular packages are already “installed”: <code>react</code>, <code>react-dom</code>, <code>express</code>, <code>cors</code>, <code>mongoose</code>, <code>mongodb</code>, <code>dotenv</code>, <code>bcrypt</code>, <code>jsonwebtoken</code>, <code>cookie-parser</code>, <code>express-session</code>, <code>axios</code>, <code>uuid</code>, <code>nanoid</code>, <code>next</code>, <code>@sanity/client</code>.</p>`),
      ex: [
        EX({ 'index.js': c`import axios from 'axios';
import { v4 as uuid } from 'uuid';
const { data } = await axios.get('https://api.kapipasta.pl/products');
console.log(data.length, 'produktów');
console.log('tani:', data.filter(p => p.price < 10).map(p => p.name));
console.log('nowe id:', uuid().length, 'znaków');`, 'package.json': c`{
  "name": "kapi-shop",
  "type": "module",
  "scripts": { "start": "node index.js" },
  "dependencies": { "axios": "^1.7.9", "uuid": "^11.0.0" }
}` }, T('Pakiety z npm importujemy po nazwie (bez ./). axios sam zamienia odpowiedź na JSON (data).', 'npm packages are imported by name (without ./). axios turns the response into JSON (data) by itself.')),
      ],
      tasks: [
        QZ(1, T('Które polecenie instaluje pakiet <code>axios</code> i dopisuje go do <code>dependencies</code>?', 'Which command installs the <code>axios</code> package and adds it to <code>dependencies</code>?'), ['npm install axios', 'npm run axios', 'node axios', 'npx install axios'], T('npm install (npm i) pobiera pakiet do node_modules i zapisuje go w package.json.', 'npm install (npm i) downloads the package into node_modules and records it in package.json.')),
        QZ(1, T('Czego <b>nie</b> wysyłamy do repozytorium Git?', 'What do we <b>not</b> push to a Git repository?'), ['node_modules', 'package.json', 'src/App.jsx', 'package-lock.json'], T('node_modules odtworzy npm install na podstawie package.json i package-lock.json, dlatego jest w .gitignore.', 'npm install rebuilds node_modules from package.json and package-lock.json, so it goes into .gitignore.')),
        FILL(1, T('Uzupełnij <code>package.json</code>, aby <code>npm run dev</code> uruchamiało <code>vite</code>.', 'Fill in <code>package.json</code> so that <code>npm run dev</code> runs <code>vite</code>.'), { 'package.json': c`{
  "name": "kapi-app",
  "___": {
    "dev": "vite",
    "build": "vite build"
  }
}` }, ['scripts'], T('Skrypty wpisujemy w sekcji "scripts"; npm run dev uruchamia skrypt o nazwie dev.', 'Scripts go into the "scripts" section; npm run dev runs the script named dev.'), { run: false }),
        OUT(1, { 'index.js': c`import { v4 as uuid, validate } from 'uuid';
const id = uuid();
console.log(validate(id), validate('kapi'));` }, ['true false', 'false false', 'true true', 'kapi true'], T('validate sprawdza, czy tekst ma format UUID. uuid() zawsze tworzy poprawny identyfikator.', 'validate checks whether the text is in UUID format. uuid() always creates a valid identifier.')),
        QZ(1, T('Co oznacza zapis <code>"type": "module"</code> w package.json?', 'What does <code>"type": "module"</code> in package.json mean?'), [T('Pliki .js w projekcie są modułami ES (import/export)', '.js files in the project are ES modules (import/export)'), T('Projekt jest biblioteką do publikacji', 'The project is a library for publishing'), T('Wszystkie pliki są w TypeScripcie', 'All files are TypeScript'), T('Projekt nie ma zależności', 'The project has no dependencies')], T('Bez tego Node.js traktuje pliki .js jako CommonJS (require/module.exports).', 'Without it Node.js treats .js files as CommonJS (require/module.exports).')),
        QZ(2, T('Gdzie trafi pakiet po <code>npm i -D vite</code>?', 'Where does a package go after <code>npm i -D vite</code>?'), ['devDependencies', 'dependencies', 'scripts', 'peerDependencies'], T('-D (--save-dev) oznacza zależność potrzebną tylko podczas tworzenia i budowania, a nie w działającej aplikacji.', '-D (--save-dev) marks a dependency needed only while developing and building, not in the running app.')),
        QZ(2, T('Jaką najwyższą wersję może zainstalować npm dla zapisu <code>"axios": "^1.7.9"</code>?', 'What is the highest version npm may install for <code>"axios": "^1.7.9"</code>?'), [T('dowolną 1.x.x (np. 1.9.0), ale nie 2.0.0', 'any 1.x.x (e.g. 1.9.0), but not 2.0.0'), T('tylko 1.7.9', 'only 1.7.9'), T('dowolną, także 2.0.0', 'any, including 2.0.0'), T('tylko 1.7.x', 'only 1.7.x')], T('^ pozwala na nowsze wersje mniejsze i poprawki w ramach tej samej wersji GŁÓWNEJ. ~ pozwala tylko na poprawki.', '^ allows newer minor and patch versions within the same MAJOR version. ~ allows only patches.')),
        OUT(2, { 'index.js': c`import axios from 'axios';
const res = await axios.get('https://api.kapipasta.pl/users/2');
console.log(res.status, res.data.name, typeof res.data);` }, ['200 Ola object', '200 Ola string', '200 undefined object', 'Ola 200 object'], T('axios od razu parsuje JSON do res.data (bez res.json()).', 'axios parses the JSON into res.data right away (no res.json()).')),
        BUG(2, { 'index.js': c`import axios from 'axios';
const res = await axios.get('https://api.kapipasta.pl/users/99');
console.log(res.data.name);` }, 1, "const res = await axios.get('https://api.kapipasta.pl/users/1');", T('axios – w przeciwieństwie do fetch – zgłasza błąd dla odpowiedzi 4xx/5xx: AxiosError: Request failed with status code 404. Użytkownik 99 nie istnieje.', 'axios – unlike fetch – throws for 4xx/5xx responses: AxiosError: Request failed with status code 404. User 99 does not exist.')),
        CODE(2, T('Użyj pakietu <code>axios</code>: pobierz <code>https://api.kapipasta.pl/products</code> i wypisz nazwy produktów, które są w magazynie (<code>stock &gt; 0</code>), oddzielone przecinkiem i spacją.', 'Use the <code>axios</code> package: fetch <code>https://api.kapipasta.pl/products</code> and print the names of the products in stock (<code>stock &gt; 0</code>), separated by a comma and a space.'),
          { 'index.js': c`import axios from 'axios';
` }, { 'index.js': c`import axios from 'axios';
const { data } = await axios.get('https://api.kapipasta.pl/products');
console.log(data.filter(p => p.stock > 0).map(p => p.name).join(', '));` }, [{ o: 'Pomarańcza, Arbuz, Kapelusz maga, Mapa skarbów' }], T('const { data } = await axios.get(…); potem filter, map i join(", ").', 'const { data } = await axios.get(…); then filter, map and join(", ").'), { file: 'index.js', check: "if (!/axios\\.get/.test(src)) return '«Użyj axios.get|Use axios.get»';" }),
        QZ(3, T('Do czego służy <code>package-lock.json</code>?', 'What is <code>package-lock.json</code> for?'), [T('Zapisuje dokładne wersje wszystkich zainstalowanych pakietów', 'It records the exact versions of all installed packages'), T('Blokuje edycję package.json', 'It locks package.json from editing'), T('Szyfruje hasła w projekcie', 'It encrypts passwords in the project'), T('Zawiera kod pakietów', 'It contains the code of the packages')], T('Dzięki niemu npm install na innym komputerze zainstaluje te same wersje (także zależności zależności).', 'Thanks to it npm install on another computer installs the same versions (including dependencies of dependencies).')),
        QZ(3, T('Czym różni się <code>npx</code> od <code>npm</code>?', 'How is <code>npx</code> different from <code>npm</code>?'), [T('npx uruchamia program z pakietu bez instalowania go globalnie', 'npx runs a program from a package without installing it globally'), T('npx to szybsza wersja npm install', 'npx is a faster npm install'), T('npx usuwa pakiety', 'npx removes packages'), T('npx działa tylko w przeglądarce', 'npx works only in the browser')], T('Np. npx serve dist uruchamia serwer plików bez dodawania pakietu do projektu.', 'E.g. npx serve dist starts a file server without adding the package to the project.')),
        CODE(3, T('Napisz moduł <code>index.js</code>, który przez <code>axios</code> pobiera <code>/users</code> i <code>/todos</code> z <code>https://api.kapipasta.pl</code> (równolegle) i dla każdego użytkownika wypisuje <code>IMIĘ: N</code>, gdzie N to liczba jego niezrobionych zadań (<code>done: false</code>).', 'Write an <code>index.js</code> module that uses <code>axios</code> to fetch <code>/users</code> and <code>/todos</code> from <code>https://api.kapipasta.pl</code> (in parallel) and prints <code>NAME: N</code> for every user, where N is the number of their unfinished todos (<code>done: false</code>).'),
          { 'index.js': c`import axios from 'axios';
` }, { 'index.js': c`import axios from 'axios';
const api = axios.create({ baseURL: 'https://api.kapipasta.pl' });
const [users, todos] = await Promise.all([api.get('/users'), api.get('/todos')]);
for (const u of users.data) {
  const n = todos.data.filter(t => t.userId === u.id && !t.done).length;
  console.log(\`\${u.name}: \${n}\`);
}` }, [{ o: 'Kapi: 1\nOla: 1\nAla: 1\nTomek: 0\nZosia: 0' }], T('Promise.all([axios.get(…), axios.get(…)]), potem dla każdego użytkownika filter po userId i !done.', 'Promise.all([axios.get(…), axios.get(…)]), then for every user filter by userId and !done.'), { file: 'index.js', check: "if (!/Promise\\.all/.test(src)) return '«Pobierz dane równolegle (Promise.all)|Fetch the data in parallel (Promise.all)»';" }),
      ]
    },
    {
      id: 'first', title: T('ReactDOM i pierwszy komponent', 'ReactDOM and the first component'),
      theory: T(`<p><b>React</b> to biblioteka do budowania interfejsów z <b>komponentów</b>. Komponent to funkcja, której nazwa zaczyna się <b>wielką literą</b> i która zwraca <b>JSX</b> – coś, co wygląda jak HTML:</p>
<pre>// src/App.jsx
export default function App() {
  return <h1>Cześć, jestem Kapi!</h1>;
}</pre>
<p>Plik <code>src/main.jsx</code> uruchamia aplikację: pakiet <b>react-dom</b> tworzy „korzeń” w elemencie <code>#root</code> i renderuje w nim komponent:</p>
<pre>import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);</pre>
<p>Komponenty używamy jak znaczników: <code>&lt;App /&gt;</code>, <code>&lt;Header /&gt;</code>. Jeden komponent może zawierać inne – tak powstaje <b>drzewo komponentów</b>. React sam aktualizuje stronę (DOM), gdy zmienią się dane.</p>
<p><b>W tym kursie</b>: jeśli zadanie ma tylko plik <code>App.jsx</code>, podgląd sam wyrenderuje jego eksport domyślny (jak gdyby był <code>main.jsx</code>). Gdy zadanie ma <code>main.jsx</code>, startuje od niego.</p>`,
      `<p><b>React</b> is a library for building interfaces from <b>components</b>. A component is a function whose name starts with a <b>capital letter</b> and which returns <b>JSX</b> – something that looks like HTML:</p>
<pre>// src/App.jsx
export default function App() {
  return <h1>Hi, I am Kapi!</h1>;
}</pre>
<p>The file <code>src/main.jsx</code> starts the app: the <b>react-dom</b> package creates a “root” in the <code>#root</code> element and renders the component there:</p>
<pre>import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);</pre>
<p>Components are used like tags: <code>&lt;App /&gt;</code>, <code>&lt;Header /&gt;</code>. One component can contain others – this makes a <b>component tree</b>. React updates the page (the DOM) by itself when the data changes.</p>
<p><b>In this course</b>: if a task has only an <code>App.jsx</code> file, the preview renders its default export by itself (as if there were a <code>main.jsx</code>). When a task has a <code>main.jsx</code>, it starts from it.</p>`),
      ex: [
        RX({ 'main.jsx': c`import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);`, 'App.jsx': c`import Header from './Header.jsx';

export default function App() {
  return (
    <div>
      <Header />
      <p>To moja pierwsza aplikacja w React.</p>
    </div>
  );
}`, 'Header.jsx': c`export default function Header() {
  return <h1>🦫 KapiPasta - React</h1>;
}` }, T('main.jsx renderuje App w #root, a App używa komponentu Header.', 'main.jsx renders App in #root, and App uses the Header component.'), { scene: { s: 'tree', root: ['App', null, [['Header', null, []], ['p', null, []]]], cap: T('Drzewo komponentów: App zawiera Header i akapit.', 'The component tree: App contains Header and a paragraph.') } }),
      ],
      tasks: [
        UIQ(1, c`export default function App() {
  return <h1>Witaj w React!</h1>;
}`, ['Witaj w React!', '<h1>Witaj w React!</h1>', 'App', 'nic'], T('Komponent zwraca JSX, a React zamienia go na element h1 z tym tekstem.', 'The component returns JSX, and React turns it into an h1 element with this text.')),
        QZ(1, T('Jak musi się zaczynać nazwa komponentu Reacta?', 'How must a React component name start?'), [T('Wielką literą, np. Header', 'With a capital letter, e.g. Header'), T('Małą literą, np. header', 'With a lowercase letter, e.g. header'), T('Od słowa component', 'With the word component'), T('Od znaku $', 'With a $ sign')], T('<header> to znacznik HTML, a <Header> – komponent. React rozpoznaje to po wielkiej literze.', '<header> is an HTML tag and <Header> is a component. React tells them apart by the capital letter.')),
        FILL(1, T('Uzupełnij <code>main.jsx</code>, aby wyrenderować komponent <code>App</code> w elemencie <code>#root</code>.', 'Fill in <code>main.jsx</code> to render the <code>App</code> component in the <code>#root</code> element.'), { 'main.jsx': c`import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('root')).___(<App />);`, 'App.jsx': c`export default function App() {
  return <p>Działa!</p>;
}` }, ['render'], T('createRoot(…) tworzy korzeń, a .render(<App />) rysuje w nim komponent.', 'createRoot(…) creates a root and .render(<App />) draws the component in it.'), { kind: 'react', check: "if (ui.text() !== 'Działa!') return 'Brak tekstu Działa!';" }),
        RC(1, T('Zmień komponent tak, aby wyświetlał nagłówek <code>h1</code> z tekstem <code>Cześć, Kapi!</code>.', 'Change the component so that it shows an <code>h1</code> heading with the text <code>Cześć, Kapi!</code>.'), c`export default function App() {
  return <p>...</p>;
}
`, c`export default function App() {
  return <h1>Cześć, Kapi!</h1>;
}`, "const h = ui.q('h1'); if (!h) return '«Brak elementu h1|No h1 element»'; if (ui.text('h1') !== 'Cześć, Kapi!') return '«Tekst h1 ma brzmieć: Cześć, Kapi!|The h1 text must be: Cześć, Kapi!»';", T('return <h1>Cześć, Kapi!</h1>;', 'return <h1>Cześć, Kapi!</h1>;')),
        BUG(1, c`export default function App() {
  return <Title />;
}
function title() {
  return <h1>Kapi</h1>;
}`, 3, 'function Title() {', T('Komponent nazywa się title (małą literą), a w JSX użyto <Title />. JavaScript nie znajduje zmiennej Title: ReferenceError: Title is not defined. Nazwy komponentów piszemy wielką literą.', 'The component is called title (lowercase), but JSX uses <Title />. JavaScript cannot find a variable Title: ReferenceError: Title is not defined. Component names start with a capital letter.'), { kind: 'react', cause: true }),
        UIQ(2, { 'App.jsx': c`import Logo from './Logo.jsx';
export default function App() {
  return (
    <header>
      <Logo />
      <Logo />
      <span>Menu</span>
    </header>
  );
}`, 'Logo.jsx': c`export default function Logo() {
  return <b>🦫Kapi</b>;
}` }, ['🦫Kapi🦫KapiMenu', '🦫KapiMenu', 'LogoLogoMenu', 'Menu'], T('Komponent można użyć wiele razy – każde <Logo /> rysuje swoją kopię.', 'A component can be used many times – each <Logo /> draws its own copy.')),
        QZ(2, T('Co robi <code>createRoot(document.getElementById(\'root\'))</code>?', 'What does <code>createRoot(document.getElementById(\'root\'))</code> do?'), [T('Przygotowuje element #root, w którym React będzie rysował aplikację', 'It prepares the #root element where React will draw the app'), T('Tworzy nowy plik index.html', 'It creates a new index.html file'), T('Pobiera Reacta z internetu', 'It downloads React from the internet'), T('Usuwa całą stronę', 'It deletes the whole page')], T('createRoot zwraca obiekt korzenia z metodą render. Od tej pory React zarządza zawartością #root.', 'createRoot returns a root object with a render method. From then on React manages the contents of #root.')),
        RC(2, T('Zbuduj aplikację z dwóch komponentów: <code>Header</code> (zwraca <code>&lt;h1&gt;Sklep Kapi&lt;/h1&gt;</code>) i <code>Footer</code> (zwraca <code>&lt;footer&gt;© 2026&lt;/footer&gt;</code>). <code>App</code> ma zwrócić <code>&lt;div&gt;</code> z oboma, w tej kolejności.', 'Build an app from two components: <code>Header</code> (returns <code>&lt;h1&gt;Sklep Kapi&lt;/h1&gt;</code>) and <code>Footer</code> (returns <code>&lt;footer&gt;© 2026&lt;/footer&gt;</code>). <code>App</code> must return a <code>&lt;div&gt;</code> with both, in this order.'),
          c`function Header() {

}

function Footer() {

}

export default function App() {
  return <div></div>;
}
`, c`function Header() {
  return <h1>Sklep Kapi</h1>;
}

function Footer() {
  return <footer>© 2026</footer>;
}

export default function App() {
  return (
    <div>
      <Header />
      <Footer />
    </div>
  );
}`, "if (!/<Header\\s*\\/>/.test(src) || !/<Footer\\s*\\/>/.test(src)) return '«Użyj komponentów <Header /> i <Footer /> w App|Use the <Header /> and <Footer /> components in App»'; if (ui.html() !== '<div><h1>Sklep Kapi</h1><footer>© 2026</footer></div>') return '«Wynik ma być: div z h1 „Sklep Kapi” i footer „© 2026”|The result must be: a div with h1 “Sklep Kapi” and footer “© 2026”»';", T('W App: return (<div><Header /><Footer /></div>);', 'In App: return (<div><Header /><Footer /></div>);')),
        LOOK(2, T('Odtwórz wygląd z podglądu: karta produktu w <code>&lt;div&gt;</code> z nagłówkiem <code>h2</code>, akapitem z ceną i przyciskiem.', 'Rebuild the look from the preview: a product card in a <code>&lt;div&gt;</code> with an <code>h2</code> heading, a paragraph with the price and a button.'),
          c`export default function App() {
  return (
    <div>

    </div>
  );
}
`, c`export default function App() {
  return (
    <div>
      <h2>Kapelusz maga</h2>
      <p>Cena: 49.99 zł</p>
      <button>Do koszyka</button>
    </div>
  );
}`, T('Zajrzyj do wzoru: h2 „Kapelusz maga”, p „Cena: 49.99 zł”, button „Do koszyka”.', 'Look at the target: h2 “Kapelusz maga”, p “Cena: 49.99 zł”, button “Do koszyka”.')),
        BUG(2, { 'main.jsx': c`import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('app')).render(<App />);`, 'App.jsx': c`export default function App() {
  return <h1>Kapi</h1>;
}` }, 3, "createRoot(document.getElementById('root')).render(<App />);", T('Na stronie jest <div id="root">, a nie #app. getElementById zwraca null i React zgłasza: Target container is not a DOM element.', 'The page has <div id="root">, not #app. getElementById returns null and React reports: Target container is not a DOM element.'), { kind: 'react', bugfile: 'main.jsx' }),
        UIQ(3, { 'App.jsx': c`import { Badge, default as Card } from './Card.jsx';
export default function App() {
  return (
    <section>
      <Card />
      <Badge />
    </section>
  );
}`, 'Card.jsx': c`export function Badge() {
  return <i>NEW</i>;
}
export default function Card() {
  return <h3>Karta</h3>;
}` }, ['KartaNEW', 'NEWKarta', 'Karta', 'CardBadge'], T('Z jednego pliku można importować eksport domyślny (Card) i nazwany (Badge) naraz.', 'From one file you can import the default export (Card) and a named one (Badge) at the same time.')),
        RC(3, T('Podziel aplikację na pliki: w <code>Avatar.jsx</code> wyeksportuj domyślnie komponent <code>Avatar</code>, który zwraca <code>&lt;span&gt;🦫&lt;/span&gt;</code>. W <code>App.jsx</code> zaimportuj go i zwróć <code>&lt;div&gt;</code> z trzema avatarami, a potem tekstem <code>Drużyna Kapi</code> w <code>&lt;p&gt;</code>.', 'Split the app into files: in <code>Avatar.jsx</code> default-export an <code>Avatar</code> component that returns <code>&lt;span&gt;🦫&lt;/span&gt;</code>. In <code>App.jsx</code> import it and return a <code>&lt;div&gt;</code> with three avatars, then the text <code>Drużyna Kapi</code> in a <code>&lt;p&gt;</code>.'),
          { 'App.jsx': c`export default function App() {
  return <div></div>;
}
`, 'Avatar.jsx': c`` }, { 'App.jsx': c`import Avatar from './Avatar.jsx';

export default function App() {
  return (
    <div>
      <Avatar />
      <Avatar />
      <Avatar />
      <p>Drużyna Kapi</p>
    </div>
  );
}`, 'Avatar.jsx': c`export default function Avatar() {
  return <span>🦫</span>;
}` }, "if (!/import\\s+\\w+\\s+from\\s+['\"]\\.\\/Avatar/.test(files['App.jsx'])) return '«Zaimportuj Avatar w App.jsx|Import Avatar in App.jsx»'; if (ui.count('span') !== 3) return '«Mają być 3 avatary (span)|There must be 3 avatars (span)»'; if (ui.text('p') !== 'Drużyna Kapi') return '«Brak akapitu Drużyna Kapi|The paragraph Drużyna Kapi is missing»';", T('W Avatar.jsx: export default function Avatar() { return <span>🦫</span>; }', 'In Avatar.jsx: export default function Avatar() { return <span>🦫</span>; }')),
        QZ(3, T('Na co narzędzia (Vite/Babel) zamieniają JSX <code>&lt;h1&gt;Hi&lt;/h1&gt;</code> przed uruchomieniem w przeglądarce?', 'What do the tools (Vite/Babel) turn the JSX <code>&lt;h1&gt;Hi&lt;/h1&gt;</code> into before it runs in the browser?'), [T('Na wywołanie funkcji tworzącej element, np. jsx("h1", { children: "Hi" })', 'A call to a function that creates an element, e.g. jsx("h1", { children: "Hi" })'), T('Na tekst "<h1>Hi</h1>" wstawiany do innerHTML', 'The text "<h1>Hi</h1>" put into innerHTML'), T('Na osobny plik HTML', 'A separate HTML file'), T('Na nic – przeglądarka rozumie JSX', 'Nothing – the browser understands JSX')], T('Przeglądarka nie zna JSX. Kompilator zamienia każdy znacznik na wywołanie funkcji, które zwraca zwykły obiekt opisujący element (React element).', 'The browser does not know JSX. The compiler turns every tag into a function call that returns a plain object describing the element (a React element).')),
        QZ(3, T('Co React robi, gdy zmienią się dane wyświetlane przez komponent?', 'What does React do when the data shown by a component changes?'), [T('Wywołuje komponent ponownie i aktualizuje tylko zmienione miejsca w DOM', 'It calls the component again and updates only the changed parts of the DOM'), T('Przeładowuje całą stronę', 'It reloads the whole page'), T('Nic – trzeba ręcznie zmienić HTML', 'Nothing – you have to change the HTML by hand'), T('Tworzy nowy plik HTML', 'It creates a new HTML file')], T('React porównuje nowy wynik z poprzednim i zmienia w DOM tylko to, co trzeba – to jego główna zaleta.', 'React compares the new result with the previous one and changes only what is needed in the DOM – that is its main advantage.')),
      ]
    }
  ]
});
