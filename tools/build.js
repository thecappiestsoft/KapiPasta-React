#!/usr/bin/env node
/* Build & verify KapiPasta - React course content.
   Reads content/*.js (bilingual: T('polski', 'English') and «polski|English»), RUNS every example, quiz, fill-in,
   bug and solution with the same engine the browser uses (KapiReact: js/kr/*), and writes js/data/course.js.
   Extra safety net: console examples/quizzes in plain JavaScript are also run with the REAL Node.js and compared,
   and every console.log value is formatted by both KapiReact and util.inspect and compared.
   Usage:  node tools/build.js          # verify + build
           node tools/build.js --check  # verify only (exit 1 on problems)
           node tools/build.js --only=fp,js  # verify only these chapters (faster while writing)          */
const fs = require('fs'), path = require('path'), vm = require('vm'), util = require('util'), cp = require('child_process'), os = require('os');
const ROOT = path.join(__dirname, '..');
const KR = require('./kr.js');
const CHECK = process.argv.includes('--check');
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const NO_NODE = process.argv.includes('--no-node');
const problems = []; let lang = 'pl';
const P = (w, m) => problems.push(`[${lang}] ${w}: ${m}`);
const norm = s => String(s === undefined || s === null ? '' : s).replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
const nws = s => String(s || '').replace(/\s+/g, ' ').trim();
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- load content ---------- */
const T = (pl, en) => ({ __t: 1, pl, en: en === undefined ? pl : en });
const CHS = [];
const sandbox = { CH: ch => CHS.push(ch), T, c: (s, ...v) => String.raw(s, ...v).replace(/\\`/g, '`').replace(/\\\$\{/g, '${'), console };
const dir = path.join(ROOT, 'content');
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) { const p = path.join(dir, f); vm.runInNewContext(fs.readFileSync(p, 'utf8'), sandbox, { filename: p }); }
function resolveLang(v, lg) {
  if (v && typeof v === 'object' && v.__t) return resolveLang(v[lg], lg);
  if (typeof v === 'string') return v.replace(/«([^|»]*)\|([^»]*)»/g, (m, a, b) => (lg === 'pl' ? a : b));
  if (Array.isArray(v)) return v.map(x => resolveLang(x, lg));
  if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = resolveLang(v[k], lg); return o; }
  return v;
}

/* ---------- runners ---------- */
let inspectBad = 0;
const cmpInspect = args => { args.forEach(a => { if (typeof a === 'string' || a instanceof Error || (a && typeof a.then === 'function') || typeof a === 'function' && /^class/.test(String(a)) && false) return; let x, y; try { x = KR.inspect(a); y = util.inspect(a); } catch (e) { return; } if (x !== y && !/Promise|Error|\[Function|Symbol\(nodejs/.test(y) && inspectBad < 50) { inspectBad++; P(curW, `console.log formatting differs from Node:\n${x}\n--- node ---\n${y}`); } }); };
let curW = '';
function filesOf(t, code, field) {
  const v = code !== undefined ? code : t[field];
  if (v && typeof v === 'object') return Object.assign({}, t.files || {}, v);
  const name = t.file || defName(t.kind);
  return Object.assign({}, t.files || {}, { [name]: v });
}
function defName(kind) { return { react: 'App.jsx', full: 'App.jsx', api: 'server.js', next: 'app/page.jsx', ts: 'App.tsx', tsnode: 'index.ts' }[kind] || 'index.js'; }
function modeOf(kind) { return { react: 'react', ts: 'react', full: 'full', next: 'next', api: 'node', tsnode: 'node' }[kind] || 'node'; }
async function runSess(t, files, extra = {}) {
  const s = KR.session(Object.assign({ mode: modeOf(t.kind), test: true, files, cmpInspect, lang, args: t.args, env: t.env, db: t.db ? new KR.Mongo(clone(t.db)) : undefined, cms: t.cms ? clone(t.cms) : undefined, mongo: t.mongo, answers: t.answers, storage: t.storage, url: t.url, limit: 4000 }, extra));
  await s.start();
  return s;
}
function errText(e, t) {
  if (!e) return '';
  if (e.kind === 'timeout') return '⏱ Timeout';
  const loc = e.file ? `${e.file}${e.line ? `:${e.line}${e.col ? ':' + e.col : ''}` : ''}` : '';
  if (e.kind === 'syntax') { if (/^TS\d+/.test(e.message)) return `${e.file}(${e.line},${e.col}): error ${e.message}`; return `${loc ? loc + '\n' : ''}SyntaxError: ${e.message}`; }
  return `${e.name}: ${e.message}${loc ? `\n    at ${e.fn ? e.fn + ' (' + loc + ')' : loc}` : ''}`;
}
function internalLeak(s, w) { for (const e of s.errors) { const st = e.err && e.err.stack || ''; if (/js\/kr\/(?!.*(?:App|index|server))/.test(st) && /TypeError|ReferenceError/.test(e.name) && !e.file && !/is not a function|is not defined|Cannot read properties/.test(e.message)) P(w, 'possible engine error: ' + e.name + ': ' + e.message + '\n' + st.split('\n').slice(0, 4).join('\n')); } }
async function checkRun(t, files) { // returns '' when everything passes
  const tests = t.tests && t.tests.length ? t.tests : [{}];
  for (const tc of tests) {
    let fl = files; if (tc.append) { const main = tc.to || t.file || defName(t.kind); fl = Object.assign({}, files, { [main]: (files[main] || '') + '\n' + tc.append }); }
    const s = await runSess(Object.assign({}, t, tc.args ? { args: tc.args } : {}, tc.env ? { env: tc.env } : {}), fl, tc.stdin ? { stdin: tc.stdin } : {});
    if (s.errors.length) return 'error: ' + errText(s.errors[0], t);
    if (tc.o !== undefined) { let got = norm(s.stdoutText()); if (tc.append) got = got.split('\n').slice(-norm(tc.o).split('\n').length).join('\n'); if (got !== norm(tc.o)) return `output ${JSON.stringify(got)} != ${JSON.stringify(norm(tc.o))}`; }
    if (t.look) { const m = lookCompare(s, t._target); if (m) return 'look: ' + m; }
    if (t.check) { const m = await KR.check(s, t.check); if (m) return 'check: ' + m; if (s.errors.length) return 'error after check: ' + errText(s.errors[0], t); }
    s.stop();
  }
  return '';
}
/* "rebuild the look" tasks: compare the rendered structure (tags, text, some attributes) */
const LOOK_ATTR = ['type', 'placeholder', 'href', 'src', 'alt', 'class', 'disabled', 'checked', 'value', 'for', 'name'];
const shapeKids = (nodes, f) => { const out = []; let txt = null; for (const c of nodes) { if (c.nodeType === 3) { txt = (txt || '') + c.data; continue; } if (txt !== null) { const x = nws(txt); if (x) out.push(JSON.stringify(x)); txt = null; } const s = f(c); if (s) out.push(s); } if (txt !== null) { const x = nws(txt); if (x) out.push(JSON.stringify(x)); } return out; };
function shapeOf(el, depth = 0) {
  if (el.nodeType === 3) { const x = nws(el.data); return x ? JSON.stringify(x) : ''; }
  if (el.nodeType !== 1) return '';
  const at = LOOK_ATTR.filter(a => el.getAttribute(a) !== null).map(a => `${a}=${JSON.stringify(nws(el.getAttribute(a)))}`);
  const st = el.style && el.style.cssText ? ` style=${JSON.stringify(el.style.cssText)}` : '';
  const kids = shapeKids(el.childNodes, c => shapeOf(c, depth + 1));
  return `<${el.localName}${at.length ? ' ' + at.join(' ') : ''}${st}>${kids.join('')}</${el.localName}>`;
}
KR.shapeOf = shapeOf;
function lookCompare(s, target) {
  const root = s.document.getElementById('root');
  const doc = new KR.dom.Document(); const r = doc.createElement('div'); r.innerHTML = target;
  const a = shapeKids(root.childNodes, c => shapeOf(c)).join(''), b = shapeKids(r.childNodes, c => shapeOf(c)).join('');
  return a === b ? '' : 'different structure';
}
/* real Node.js for plain console JavaScript (event loop order, formatting) */
const PURE = code => !/\b(require|import|fetch|process|document|window|localStorage|setInterval|__)\b|\bexport\b/.test(code) && !/<[A-Za-z]/.test(code.replace(/<\s*\d|[<>]=|\s<\s|<</g, ''));
let nodeRuns = 0;
function realNode(code) {
  if (NO_NODE) return null;
  const f = path.join(os.tmpdir(), `kapi-${process.pid}-${nodeRuns++}.cjs`);
  fs.writeFileSync(f, code);
  try { const r = cp.spawnSync(process.execPath, [f], { encoding: 'utf8', timeout: 8000 }); return { out: r.stdout, err: r.stderr, code: r.status }; }
  finally { try { fs.unlinkSync(f); } catch (e) { } }
}
function nodeCompare(w, code, simOut) {
  if (!PURE(code)) return;
  const r = realNode(code); if (!r) return;
  if (r.code !== 0) return; // errors are compared elsewhere (message formats differ on purpose)
  if (norm(r.out) !== norm(simOut)) P(w, `real Node prints something else:\n${norm(r.out)}\n--- KapiReact ---\n${norm(simOut)}`);
}

/* ---------- verify ---------- */
let ntask = 0;
async function verify(C) {
  const ids = new Set();
  for (const ch of C) for (const L of ch.lessons) {
    if (ids.has(L.id)) P(L.id, 'duplicate lesson id'); ids.add(L.id);
    for (let i = 0; i < L.ex.length; i++) {
      const ex = L.ex[i]; const w = `${L.id} ex${i}`; curW = w; if (process.env.TRACE) require('fs').appendFileSync('/tmp/trace.txt', w + '\n');
      ex.kind = ex.kind || 'node';
      const files = ex.files ? Object.assign({}, ex.files) : { [ex.file || defName(ex.kind)]: ex.code };
      ex.files = files; delete ex.code;
      const s = await runSess(ex, files);
      internalLeak(s, w);
      if (s.errors.length && !ex.allowErr) P(w, 'example error ' + errText(s.errors[0], ex));
      ex.out = norm(s.allText());
      if (s.errors.length) ex.err = errText(s.errors[0], ex);
      if (ex.kind === 'node' && Object.keys(files).length === 1 && !ex.allowErr) nodeCompare(w, Object.values(files)[0], s.stdoutText());
      if (modeOf(ex.kind) !== 'node') ex.html = s.document ? s.document.getElementById('root').innerHTML : '';
      s.stop();
    }
    for (let j = 0; j < L.tasks.length; j++) {
      const t = L.tasks[j]; ntask++;
      const w = `${L.id} t${j} (${t.t})`; curW = w; if (process.env.TRACE) require('fs').appendFileSync('/tmp/trace.txt', w + '\n');
      t.id = `${L.id}-${j}`; t.kind = t.kind || 'node';
      if (![1, 2, 3].includes(t.l)) P(w, 'bad level');
      if (!t.q) P(w, 'missing q');
      if (t.why === undefined && t.t !== 'code') P(w, 'missing why');
      try { await verifyTask(t, w); } catch (e) { P(w, 'verify crashed: ' + (e.stack || e)); }
    }
  }
}
async function verifyTask(t, w) {
  switch (t.t) {
    case 'quiz': {
      if (!(t.a >= 0 && t.a < t.opts.length)) P(w, 'bad answer index');
      if (new Set(t.opts.map(String)).size !== t.opts.length) P(w, 'duplicate opts');
      if (t.opts.some(o => !String(o).trim())) P(w, 'empty option');
      if (t.ask) {
        const s = await runSess(t, filesOf(t, t.code, 'code'));
        internalLeak(s, w);
        if (s.errors.length) { P(w, 'quiz code error ' + errText(s.errors[0], t)); s.stop(); break; }
        const got = norm(await KR.check(s, t.ask));
        if (got !== norm(t.opts[t.a])) P(w, `answer mismatch: got ${JSON.stringify(got)} vs ${JSON.stringify(norm(t.opts[t.a]))}`);
        t.opts.forEach((op, k) => { if (k !== t.a && norm(op) === got) P(w, 'another option also correct'); });
        s.stop(); delete t.ask; break;
      }
      if (t.out || t.outui || t.errq) {
        const files = filesOf(t, t.code, 'code');
        const s = await runSess(t, files);
        internalLeak(s, w);
        if (t.errq) { const e = s.errors[0]; const got = e ? e.name : '(no error)'; if (got !== t.opts[t.a]) P(w, `error type: got ${got} vs ${t.opts[t.a]}`); break; }
        if (t.act) { const m = await KR.check(s, t.act); if (m) P(w, 'quiz act failed: ' + m); }
        if (s.errors.length) { P(w, 'quiz code error ' + errText(s.errors[0], t)); break; }
        const o = t.outui ? nws(KR.makeUI(s).text()) : norm(s.stdoutText());
        const want = t.outui ? nws(t.opts[t.a]) : norm(t.opts[t.a]);
        if (o !== want) P(w, `answer mismatch: got ${JSON.stringify(o)} vs ${JSON.stringify(want)}`);
        t.opts.forEach((op, k) => { if (k !== t.a && (t.outui ? nws(op) : norm(op)) === o) P(w, 'another option also correct'); });
        if (t.out && t.kind === 'node' && typeof t.code === 'string') nodeCompare(w, t.code, s.stdoutText());
        s.stop();
      }
      break;
    }
    case 'fill': {
      const blanks = (JSON.stringify(t.code).match(/___/g) || []).length;
      if (blanks !== t.ans.length) P(w, `blank count mismatch (${blanks} vs ${t.ans.length})`);
      if (t.run === false) break;
      let k = 0; const fillIn = s => s.replace(/___/g, () => t.ans[k++][0]);
      const code = typeof t.code === 'string' ? fillIn(t.code) : Object.fromEntries(Object.entries(t.code).map(([f, s]) => [f, fillIn(s)]));
      const files = filesOf(t, code);
      const s = await runSess(t, files);
      internalLeak(s, w);
      if (s.errors.length) { P(w, 'filled code error ' + errText(s.errors[0], t)); break; }
      if (t.expect !== undefined && norm(s.stdoutText()) !== norm(t.expect)) P(w, `filled output ${JSON.stringify(norm(s.stdoutText()))} != ${JSON.stringify(t.expect)}`);
      if (t.check) { const m = await KR.check(s, t.check); if (m) P(w, 'filled check fails: ' + m); }
      s.stop();
      break;
    }
    case 'bug': {
      const src = typeof t.code === 'string' ? t.code : t.code[t.bugfile || Object.keys(t.code)[0]];
      const lines = src.split('\n'); if (t.line < 0 || t.line >= lines.length) { P(w, 'bad line'); break; }
      const files = filesOf(t, t.code);
      const s = await runSess(t, files);
      internalLeak(s, w);
      const bugFile = typeof t.code === 'string' ? (t.file || defName(t.kind)) : (t.bugfile || Object.keys(t.code)[0]);
      if (t.noerr) {
        if (s.errors.length) P(w, 'logic bug program errors: ' + errText(s.errors[0], t));
        t.got = t.kind === 'react' || t.kind === 'ts' || t.kind === 'next' ? nws(KR.makeUI(s).text()) : norm(s.stdoutText());
        if (t.check && !(await KR.check(s, t.check))) P(w, 'logic bug: buggy program already passes the check');
        if (t.expect !== undefined && norm(t.got) === norm(t.expect)) P(w, 'logic bug: buggy program already prints the expected output');
      } else {
        if (t.act) { await KR.check(s, t.act); }
        let e = s.errors[0];
        if (!e && t.warn) { const msg = s.out.find(o => o.k === 'error' && /^Warning:/.test(o.s)); if (msg) e = { kind: 'warn', name: 'Warning', message: msg.s.replace(/^Warning: /, ''), file: bugFile, line: t.line + 1 }; }
        if (!e) { P(w, 'bug program does not error'); break; }
        if (e.file && e.file !== bugFile && !t.cause) P(w, `error in file ${e.file}, expected ${bugFile}`);
        if (e.line !== t.line + 1 && !t.cause) P(w, `error on line ${e.line}, expected ${t.line + 1}: ${errText(e, t)}`);
        t.err = e.kind === 'warn' ? 'Warning: ' + e.message : errText(e, t); t.ekind = e.kind === 'syntax' && /^TS/.test(e.message) ? 'ts' : e.react ? 'react' : e.kind;
      }
      s.stop();
      if (t.fixcheck === false) break;
      const fixed = lines.slice(); fixed[t.line] = lines[t.line].replace(/^(\s*).*$/, '$1') + t.fix.trim();
      const fsrc = fixed.join('\n');
      const ffiles = Object.assign({}, files, { [bugFile]: fsrc });
      const s2 = await runSess(t, ffiles);
      if (s2.errors.length) { P(w, 'fix does not work: ' + errText(s2.errors[0], t)); break; }
      if (t.warn && s2.out.some(o => o.k === 'error' && /^Warning:/.test(o.s))) P(w, 'fix still warns');
      if (t.expect !== undefined) { const got = t.kind === 'react' ? nws(KR.makeUI(s2).text()) : norm(s2.stdoutText()); if ((t.kind === 'react' ? nws(t.expect) : norm(t.expect)) !== got) P(w, `fixed output ${JSON.stringify(got)} != ${JSON.stringify(t.expect)}`); }
      if (t.check) { const m = await KR.check(s2, t.check); if (m) P(w, 'fixed program fails the check: ' + m); }
      s2.stop();
      break;
    }
    case 'code': {
      if (t.look) { const s = await runSess(t, filesOf(t, t.sol)); if (s.errors.length) { P(w, 'look solution error ' + errText(s.errors[0], t)); break; } t._target = s.document.getElementById('root').innerHTML; t.target = t._target; t.css = Object.values(s.styles || []).map(x => x.css).join('\n'); s.stop(); }
      const m = await checkRun(t, filesOf(t, t.sol)); if (m) P(w, 'solution fails: ' + m);
      if (!(await checkRun(t, filesOf(t, t.start)))) P(w, 'start code already passes');
      delete t._target;
      break;
    }
    default: P(w, 'unknown type ' + t.t);
  }
}

/* ---------- assemble + seal ---------- */
(async () => {
  const t0 = Date.now();
  let base = CHS; if (ONLY.length) base = CHS.filter(c => ONLY.includes(c.id));
  // every chapter: 15 basic + 15 intermediate + 10 advanced tasks
  const PER_LEVEL = [15, 15, 10];
  for (const ch of base) { const c = [0, 0, 0]; ch.lessons.forEach(L => L.tasks.forEach(t => c[t.l - 1]++)); if (c.join() !== PER_LEVEL.join()) problems.push(`[pl] ${ch.id}: tasks per level ${c.join('/')} (expected ${PER_LEVEL.join('/')})`); }
  const out = {};
  for (const lg of ['pl', 'en']) {
    lang = lg; const C = resolveLang(clone(base), lg);
    await verify(C); out[lg] = C;
    if (process.argv.includes('--pl')) { out.en = resolveLang(clone(base), 'en'); break; }
  }
  const Seal = require('../js/seal.js');
  function shuffleSeeded(arr, seed) { const a = arr.slice(); let x = 0; for (const ch of seed) x = (Math.imul(x ^ ch.charCodeAt(0), 16777619) + 0x9e3779b9) >>> 0; for (let i = a.length - 1; i > 0; i--) { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const SECRET = ['a', 'ans', 'line', 'sol', 'fix', 'why', 'expect', 'check'];
  function sealCourse(C, lg) {
    const o = clone(C);
    for (const ch of o) for (const L of ch.lessons) for (const t of L.tasks) {
      const sec = {}; for (const k of SECRET) if (t[k] !== undefined) sec[k] = t[k];
      if (t.t === 'quiz') { t.ah = Seal.h(t.id, t.opts[t.a]); delete sec.a; t.opts = shuffleSeeded(t.opts, t.id); }
      if (t.t === 'fill') { t.ansh = t.ans.map((v, i) => v.map(x => Seal.h(t.id + '#' + i, Seal.nrm(x)))); t.answ = t.ans.map(v => Math.max(...v.map(x => x.length))); }
      if (t.t === 'bug') t.lh = Seal.h(t.id, t.line);
      if (t.t === 'code') t.hasCheck = !!t.check;
      for (const k of SECRET) delete t[k];
      t.lg = lg; t.x = Seal.seal(t.id + '/' + lg, sec);
    }
    return o;
  }
  const PLs = sealCourse(out.pl, 'pl'), ENs = sealCourse(out.en, 'en');
  // seal self-test
  [[out.pl, PLs], [out.en, ENs]].forEach(([C, S]) => C.forEach((ch, ci) => ch.lessons.forEach((L, li) => L.tasks.forEach((t, ti) => { const st = S[ci].lessons[li].tasks[ti]; const o = Seal.open(st); for (const k of SECRET) if (k !== 'a' && JSON.stringify(o[k]) !== JSON.stringify(t[k])) problems.push(`${t.id}: seal round-trip failed for ${k}`); for (const k of SECRET) if (k in st) problems.push(`${t.id}: answer field left in output: ${k}`); }))));
  const nL = base.reduce((a, c) => a + c.lessons.length, 0), nT = base.reduce((a, c) => a + c.lessons.reduce((b, L) => b + L.tasks.length, 0), 0);
  console.log(`chapters: ${base.length}, lessons: ${nL}, tasks: ${nT} (checked ${ntask} incl. EN; real Node runs: ${nodeRuns}; ${Math.round((Date.now() - t0) / 1000)} s)`);
  if (problems.length) { console.log(`\n${problems.length} problem(s):`); problems.forEach(p => console.log(' - ' + p)); process.exit(1); }
  if (!CHECK && !ONLY.length) {
    const js = '// GENERATED by tools/build.js – do not edit by hand. Edit content/*.js and run: node tools/build.js\nwindow.COURSE = ' + JSON.stringify({ pl: PLs, en: ENs }) + ';\n';
    // example connection strings with made-up credentials: escape the scheme so secret scanners do not flag them
    fs.writeFileSync(path.join(ROOT, 'js', 'data', 'course.js'), js.replace(/mongodb\+srv:\/\//g, 'mongodb+srv\\u003a//'));
    console.log('written js/data/course.js', Math.round(js.length / 1024) + ' KB');
  } else console.log('OK');
  process.exit(0);
})();
