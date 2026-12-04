/* ================= KapiPasta - React ================= */
const LS = 'rekapi-v1', LST = 'rekapi-teacher-v1';
const DEF = { onboarded: false, name: '', cls: '', stage: 1, theme: 'mage', ide: 'vscode', mode: null, lang: 'pl', sound: true, unlockedCh: [], grades: null,
  xp: 0, done: {}, stars: {}, badges: {}, streak: { last: '', n: 0 }, today: { d: '', xp: 0 }, combo: 0, bestCombo: 0, codeRuns: 0, sbRuns: 0, drafts: {}, proofs: {}, time: {}, away: {}, appMs: 0, clip: {}, clipA: { c: 0, p: 0 }, rc: {}, rcA: 0, leaves: 0, leaveMs: 0, created: 0, lastSeen: 0 };
function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
let S = Object.assign(JSON.parse(JSON.stringify(DEF)), lsGet(LS) || {});
const THEMES = ['mage', 'rogue', 'cleric'];
const THICO = { mage: '🧙', rogue: '🗡️', cleric: '✨' };
if (!THEMES.includes(S.theme)) S.theme = 'mage';
if (!['vs', 'vscode'].includes(S.ide)) S.ide = 'vscode';
delete S.unlockAll;
const normStage = v => ([1, 2, 3].includes(+v) ? +v : 1);
S.stage = normStage(S.stage);
if (!S.mode) S.mode = (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
const save = () => { S.lastSeen = Date.now(); lsSet(LS, S); };
window.S = S;

function tr(k, p) {
  let s = (UI[S.lang] && UI[S.lang][k] !== undefined) ? UI[S.lang][k] : (UI.pl[k] !== undefined ? UI.pl[k] : k);
  if (p && typeof s === 'string') for (const x in p) s = s.split('{' + x + '}').join(p[x]);
  return s;
}
window.tr = tr;
const pick = a => a[Math.floor(Math.random() * a.length)];
const W = () => WORDS[S.theme][S.lang] || WORDS[S.theme].pl;
const COURSE_DATA = window.COURSE; try { delete window.COURSE; } catch (e) { window.COURSE = undefined; }
const course = () => (COURSE_DATA[S.lang] && COURSE_DATA[S.lang].length) ? COURSE_DATA[S.lang] : COURSE_DATA.pl;
const sec = t => Seal.open(t);
const isRightOpt = (t, oi) => Seal.h(t.id, t.opts[oi]) === t.ah;
const todayStr = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const stageTasks = L => L.tasks.filter(t => t.l <= S.stage);
const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l').replace(/Ł/g, 'L').split(/[^A-Za-z0-9]+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join('').slice(0, 26);
const fname = (ci, li, L) => `${String(li + 1).padStart(2, '0')}_${slug(L.title)}.jsx`;
const chName = ch => ch.name[S.theme];
const projName = (ci, ch) => `${String(ci + 1).padStart(2, '0')}-${slug(ch.name.neutral || ch.name[S.theme]).replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`;

/* ===== progress math ===== */
/* lesson stars = school grades 1–6 in half-stars: ½★ = 1 (<30%), ★ = 2 (30%), ★½ = 3 (50%), ★★ = 4 (75%), ★★½ = 5 (90%), ★★★ = 6 (100%).
   The thresholds can be changed by the teacher – they travel inside the unlock code (S.grades). */
const GRADE_MIN = [0, 0.3, 0.5, 0.75, 0.9, 1]; // lowest share of tasks for grades 1..6 (default)
const curMins = () => (Array.isArray(S.grades) && S.grades.length === 6 ? S.grades : GRADE_MIN);
function gradeOf(r, mins = curMins()) { for (let g = 6; g >= 1; g--) if (r >= mins[g - 1] - 1e-9) return g; return 1; }
function starsFor(ts, done) {
  const n = ts.length, d = ts.filter(t => done[t.id] && done[t.id].ok).length, first = ts.filter(t => done[t.id] && done[t.id].ok && done[t.id].first).length;
  const r = n ? d / n : 1; const grade = d ? gradeOf(r) : 0;
  return { d, n, first, grade, stars: grade / 2, perfect: n > 0 && d === n && first === n };
}
function lessonStars(L) { const ts = stageTasks(L); if (!ts.length) return null; const st = starsFor(ts, S.done); return st.d ? st : null; }
const perfectIco = big => `<i class="cpy-grad ${big ? 'big' : ''}" title="${esc(tr('perfectTip'))}" aria-label="${esc(tr('perfectTip'))}"></i>`;
function starsHtml(st, big) { const h = starRow(st.grade) + (st.perfect ? perfectIco() : ''); return big ? h : `<span class="stars ${st.grade === 6 ? 'max' : ''}" title="${esc(tr('starsTip', { d: st.d, n: st.n, f: st.first, g: st.grade }))}">${h}</span>`; }
function starRow(grade) { let h = ''; for (let i = 0; i < 3; i++) { const v = grade - 2 * i; h += v >= 2 ? '<b class="sf">★</b>' : v === 1 ? '<b class="sh">★</b>' : '<b class="se">★</b>'; } return h; }
/* time on tasks (only while the task is on screen and the tab is visible; one stretch counts max 10 min) */
const TT = { id: null, since: 0 };
const TT_CAP = 10 * 60 * 1000;
function timeTick(id) {
  const now = Date.now();
  if (TT.id && !(S.done[TT.id] && S.done[TT.id].ok)) { S.time = S.time || {}; S.time[TT.id] = (S.time[TT.id] || 0) + Math.min(now - TT.since, TT_CAP); }
  TT.id = id && !(S.done[id] && S.done[id].ok) ? id : null; TT.since = now;
}
// live time of the task on screen (saved time + the current stretch, same 10-min cap as timeTick)
function liveSec(id) { let ms = (S.time || {})[id] || 0; if (TT.id === id && !document.hidden) ms += Math.min(Date.now() - TT.since, TT_CAP); return Math.floor(ms / 1000); }
setInterval(() => { const el = document.getElementById('ttimer'); if (!el) return; const id = el.dataset.id; if (S.done[id] && S.done[id].ok) return; el.textContent = '⏱ ' + fmtDur(liveSec(id)); el.classList.toggle('paused', TT.id !== id); }, 1000);
function taskSec(id) { const d = S.done[id]; if (d && d.sec !== undefined) return d.sec; return Math.round(((S.time || {})[id] || 0) / 1000); }
function fmtDur(sec) { sec = Math.round(sec || 0); if (sec < 60) return sec + ' s'; const m = Math.floor(sec / 60); if (m < 60) return m + ' min' + (sec % 60 && m < 10 ? ' ' + (sec % 60) + ' s' : ''); return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') + ' min'; }
/* whole-app counters: active time in the app (tab visible, window focused, some input in the last 5 min)
   and every time the student leaves the app (other tab, other window, minimised) – shown in the status bar,
   on the start page and in the profile, saved in the progress file for the teacher */
const APP = { since: 0, lastInput: Date.now(), out: 0 };
const APP_IDLE = 5 * 60 * 1000;
const inPreview = () => { const a = document.activeElement; return !!(a && a.tagName === 'IFRAME' && a.classList.contains('pv-frame')); };
const appActive = () => !document.hidden && (document.hasFocus() || inPreview()) && S.onboarded;
function appTick() {
  const now = Date.now();
  if (APP.since) { const until = Math.min(now, APP.lastInput + APP_IDLE); if (until > APP.since) S.appMs = (S.appMs || 0) + (until - APP.since); }
  APP.since = appActive() && now - APP.lastInput < APP_IDLE ? now : 0;
}
function appLeft() { appTick(); APP.since = 0; if (APP.out || !S.onboarded) return; APP.out = Date.now(); S.leaves = (S.leaves || 0) + 1; save(); liveCounters(); }
function appBack() {
  if (!appActive()) return;
  if (APP.out) {
    const ms = Math.min(Date.now() - APP.out, 4 * 3600 * 1000); S.leaveMs = (S.leaveMs || 0) + ms; APP.out = 0; save();
    // Kapi tells the student right away that the exit was recorded
    const t = AWAY_TASK; AWAY_TASK = null;
    let msg = tr('kapiLeft', { n: S.leaves || 0, t: fmtDur(ms / 1000) });
    if (t) msg += '<br>' + tr('awayNote', { n: t.n });
    kapiSay('👀 ' + msg, 'think'); liveCounters();
  }
  APP.lastInput = Date.now(); appTick();
}
/* update every counter on screen at once (status bar, start page, profile, task chips) – no re-render, no reload needed */
/* copy / cut / paste in the whole app – Ctrl+C / Ctrl+X / Ctrl+V, the mouse menu or Shift+Insert all fire the same
   browser events, so every way is counted (like leaving the app). Total for the app + per task, saved in the
   progress file and shown to the teacher. Kapi notes every one. The app's own "copy" buttons and dialogs do not count. */
let CLIP_SELF = 0;
function clipSelf(f) { CLIP_SELF = 1; try { return f(); } finally { CLIP_SELF = 0; } }
const clipOf = id => (S.clip || {})[id] || { c: 0, p: 0 };
const clipAll = () => S.clipA || (S.clipA = { c: 0, p: 0 });
const clipInTasks = () => Object.values(S.clip || {}).reduce((a, x) => ({ c: a.c + x.c, p: a.p + x.p }), { c: 0, p: 0 });
const clipPack = () => Object.fromEntries(Object.entries(S.clip || {}).filter(([, x]) => x.c || x.p).map(([k, x]) => [k, [x.c, x.p]]));
const clipUnpack = o => Object.fromEntries(Object.entries(o || {}).map(([k, a]) => [k, { c: a[0] || 0, p: a[1] || 0 }]));
function clipHtml() { const a = clipAll(), t = clipInTasks(); return `${a.c} / ${a.p ? `<span style="color:var(--bad)">${a.p}</span>` : 0}` + (t.c || t.p ? ` <small class="muted">(${tr('clipInTasks')}: ${t.c} / ${t.p})</small>` : ''); }
function clipTask() { if (V.view !== 'lesson' || V.phase !== 'tasks' || typeof curTask !== 'function') return null; const t = curTask(); return t && !(S.done[t.id] && S.done[t.id].ok) ? t : null; }
/* Only text copied OUTSIDE the app counts. The browser cannot read the clipboard while the student is away, so the app
   remembers what was copied inside it (Ctrl+C / Ctrl+X / mouse / its own copy buttons); a paste of anything else
   is text brought in from outside: a new text = one copy from outside, every such paste = one paste. */
const clipNorm = s => String(s || '').replace(/\s+/g, ' ').trim();
function clipHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function clipRemember(txt) { const n = clipNorm(txt).slice(0, 4000); if (!n) return; S.clipIn = (S.clipIn || []).filter(x => x !== n); S.clipIn.push(n); while (S.clipIn.length > 40) S.clipIn.shift(); save(); }
function copiedText(e) {
  const d = (e.target && e.target.ownerDocument) || document; const a = d.activeElement;
  try { if (a && /^(TEXTAREA|INPUT)$/.test(a.tagName) && a.selectionEnd > a.selectionStart) return a.value.slice(a.selectionStart, a.selectionEnd); } catch (x) { /* input without selection */ }
  const sel = d.getSelection && d.getSelection(); return sel ? sel.toString() : '';
}
const onCopyIn = e => clipRemember(copiedText(e));                                   // before the editors handle it
const onCopyInLate = e => { try { const t = e.clipboardData && e.clipboardData.getData('text/plain'); if (t) clipRemember(t); } catch (x) { /* no data */ } }; // what the editor put there
const fromInside = txt => { const n = clipNorm(txt); return !n || (S.clipIn || []).some(x => x === n || x.includes(n)); };
function onPaste(e) {
  if (CLIP_SELF || !S.onboarded || V.view === 'teacher' || (e.target && e.target.closest && e.target.closest('#ov'))) return;
  let txt = ''; try { txt = e.clipboardData.getData('text/plain'); } catch (x) { /* no data */ }
  if (fromInside(txt)) return;                                                          // copied inside the app – not counted
  const h = clipHash(clipNorm(txt)); const isNew = !(S.clipOut || []).includes(h);
  if (isNew) { S.clipOut = (S.clipOut || []).concat(h).slice(-200); }
  const a = clipAll(); if (isNew) a.c++; a.p++;
  const t = clipTask(); let x = null;
  if (t) { S.clip = S.clip || {}; x = S.clip[t.id] || (S.clip[t.id] = { c: 0, p: 0 }); if (isNew) x.c++; x.p++; }
  save(); clipLive();
  let msg = tr('kapiPaste', { n: a.p });
  if (x) msg += '<br>' + tr('clipTaskNote', { n: x.p });
  kapiSay('📋 ' + msg + '<br>' + tr('clipTry'), 'think');
}
const clipListen = d => { d.addEventListener('copy', onCopyIn, true); d.addEventListener('cut', onCopyIn, true); d.addEventListener('copy', onCopyInLate); d.addEventListener('cut', onCopyInLate); d.addEventListener('paste', onPaste, true); };
clipListen(document);
// previews in frames (same origin): their copy/paste events do not reach this document, so hook them too
function clipHookFrame(f) { try { const d = f.contentDocument; if (!d || d.__clipHook) return; d.__clipHook = 1; clipListen(d); d.addEventListener('contextmenu', onRc); } catch (e) { /* other origin */ } }
document.addEventListener('load', e => { if (e.target && e.target.tagName === 'IFRAME') clipHookFrame(e.target); }, true);
setInterval(() => document.querySelectorAll('iframe').forEach(clipHookFrame), 1000);
function clipLive() {
  document.querySelectorAll('[data-cnt=clip]').forEach(e => { e.innerHTML = clipHtml(); });
  const sb = document.getElementById('appclip'); if (sb) { const a = clipAll(); sb.textContent = '📋 ' + a.c + '/' + a.p; }
  clipChip();
}
function clipChip() {
  const tm = document.getElementById('ttimer') || document.getElementById('tt'); const t = V.view === 'lesson' && V.phase === 'tasks' && typeof curTask === 'function' ? curTask() : null;
  let c = document.getElementById('tclipchip'); if (!tm || !t) return;
  const x = clipOf(t.id); if (!x.c && !x.p) { if (c) c.remove(); return; }
  if (!c || c.dataset.id !== t.id) { if (c) c.remove(); c = document.createElement('span'); c.id = 'tclipchip'; c.className = 'chip'; c.dataset.id = t.id; c.title = tr('clipLive'); tm.parentNode.insertBefore(c, tm.nextSibling); }
  c.textContent = '📋 ' + x.c + ' / ' + x.p; c.style.color = x.p ? 'var(--bad)' : '';
}
setInterval(clipChip, 1000);
/* right mouse button: counted when the browser's own menu opens (copy / paste / inspect…), in the whole app and per task.
   The app's own context menus (e.g. the window designer) prevent the browser menu and are not counted. */
const rcOf = id => (S.rc || {})[id] || 0;
const rcInTasks = () => Object.values(S.rc || {}).reduce((a, n) => a + n, 0);
function rcHtml() { const t = rcInTasks(); return `${S.rcA || 0}` + (t ? ` <small class="muted">(${tr('clipInTasks')}: ${t})</small>` : ''); }
function onRc(e) {
  if (e.defaultPrevented || !S.onboarded || V.view === 'teacher' || (e.target && e.target.closest && e.target.closest('#ov'))) return;
  S.rcA = (S.rcA || 0) + 1; const t = clipTask(); let n = 0;
  if (t) { S.rc = S.rc || {}; n = S.rc[t.id] = (S.rc[t.id] || 0) + 1; }
  save(); rcLive();
  kapiSay('🖱️ ' + tr('kapiRc', { n: S.rcA }) + (t ? '<br>' + tr('clipTaskNote', { n }) : ''), 'think');
}
document.addEventListener('contextmenu', onRc); // bubble phase: the app's own menus have already called preventDefault
function rcLive() {
  document.querySelectorAll('[data-cnt=rclick]').forEach(e => { e.innerHTML = rcHtml(); });
  const sb = document.getElementById('apprc'); if (sb) sb.textContent = '🖱️ ' + (S.rcA || 0);
  const tm = document.getElementById('tclipchip') || document.getElementById('ttimer') || document.getElementById('tt'); const t = V.view === 'lesson' && V.phase === 'tasks' && typeof curTask === 'function' ? curTask() : null;
  let c = document.getElementById('trcchip'); if (!tm || !t) return; const n = rcOf(t.id); if (!n) { if (c) c.remove(); return; }
  if (!c || c.dataset.id !== t.id) { if (c) c.remove(); c = document.createElement('span'); c.id = 'trcchip'; c.className = 'chip'; c.dataset.id = t.id; c.title = tr('rcLive'); tm.parentNode.insertBefore(c, tm.nextSibling); }
  c.textContent = '🖱️ ' + n;
}
setInterval(rcLive, 1000);
function liveCounters() {
  const set = (sel, txt) => document.querySelectorAll(sel).forEach(e => { e.textContent = txt; });
  set('[data-cnt=leaves]', String(S.leaves || 0)); set('[data-cnt=apptime]', fmtDur(appSecNow()));
  set('[data-cnt=away]', String(Object.values(S.away || {}).reduce((x, a) => x + a.n, 0)));
  const lv = document.getElementById('appleaves'); if (lv) lv.textContent = '🚪 ' + (S.leaves || 0);
  const tm = document.getElementById('ttimer');
  if (tm) { const n = awayOf(tm.dataset.id).n; let c = document.getElementById('tawaychip'); if (n) { if (!c) { c = document.createElement('span'); c.id = 'tawaychip'; c.className = 'chip'; c.title = tr('awayLive'); tm.after(c); } c.textContent = '👀 ' + n; } }
}
['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { const idle = Date.now() - APP.lastInput >= APP_IDLE; APP.lastInput = Date.now(); if (idle || !APP.since) appTick(); }, { passive: true, capture: true }));
const appSecNow = () => Math.floor(((S.appMs || 0) + (APP.since ? Math.max(0, Math.min(Date.now(), APP.lastInput + APP_IDLE) - APP.since) : 0)) / 1000);
setInterval(() => { appTick(); const el = document.getElementById('apptime'); if (el) el.textContent = '🕒 ' + fmtDur(appSecNow()); document.querySelectorAll('[data-cnt=apptime]').forEach(e => { e.textContent = fmtDur(appSecNow()); }); }, 1000);
setInterval(save, 30000);
/* leaving the app during a task */
const AW = { id: null, since: 0 };
let AWAY_TASK = null; // the task left during the last exit (for Kapi's message)
function taskOnScreen() { const t = V.view === 'lesson' && V.phase === 'tasks' && typeof curTask === 'function' ? curTask() : null; return t && !(S.done[t.id] && S.done[t.id].ok) ? t : null; }
function goneAway() { if (AW.id) return; const t = taskOnScreen(); timeTick(null); if (!t) return; AW.id = t.id; AW.since = Date.now(); S.away = S.away || {}; const a = S.away[t.id] || (S.away[t.id] = { n: 0, ms: 0 }); a.n++; AWAY_TASK = { id: t.id, n: a.n }; save(); liveCounters(); }
function cameBack() {
  if (document.hidden || !document.hasFocus()) return;
  if (AW.id) { const a = (S.away || {})[AW.id]; if (a) a.ms += Math.min(Date.now() - AW.since, 4 * 3600 * 1000); AW.id = null; save(); }
  const t = taskOnScreen(); timeTick(t ? t.id : null);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { goneAway(); appLeft(); } else { cameBack(); appBack(); } });
// a click inside the live preview (iframe) moves the focus there – that is not leaving the app
window.addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (a && a.tagName === 'IFRAME' && a.classList.contains('pv-frame')) return; if (!document.hasFocus()) { goneAway(); appLeft(); } }, 150));
window.addEventListener('focus', () => { cameBack(); appBack(); });
setTimeout(appBack, 0);
function awayOf(id) { const a = (S.away || {})[id]; return a ? { n: a.n, sec: Math.round(a.ms / 1000) } : { n: 0, sec: 0 }; }
window.addEventListener('pagehide', () => { timeTick(null); appTick(); save(); });
function lessonProg(L) { const ts = stageTasks(L); const d = ts.filter(t => S.done[t.id] && S.done[t.id].ok).length; return { d, n: ts.length }; }
function chapStars(ch) { const ts = ch.lessons.flatMap(L => stageTasks(L)); const st = starsFor(ts, S.done); return st.d ? st : null; }
function chapGradeHtml(ch, withNum) { const st = chapStars(ch); if (!st) return ''; return `<span class="stars ${st.grade === 6 ? 'max' : ''}" title="${esc(tr('chapGradeTip', { g: st.grade, d: st.d, n: st.n, p: Math.round(st.d / st.n * 100) }))}">${starRow(st.grade)}${withNum ? ` <b class="gnum">${st.grade}</b>` : ''}${st.perfect ? perfectIco() : ''}</span>`; }
function chapProg(ch) { let d = 0, n = 0; ch.lessons.forEach(L => { const p = lessonProg(L); d += p.d; n += p.n; }); return { d, n, p: n ? d / n : 0 }; }
/* unlock codes from the teacher: KAPI-<chapters as a base36 bit mask>[-G<grade thresholds>]-<check>
   grade part: 5 × 2 base36 chars = thresholds (%) for grades 2..6; a new code replaces the previous one (also the thresholds) */
const unlockSum = m => (parseInt(fnv(SALT + '|unlock|' + m), 16) % 1296).toString(36).toUpperCase().padStart(2, '0');
function gradePart(g) { if (!g || g.length !== 6 || g.every((x, i) => Math.abs(x - GRADE_MIN[i]) < 1e-9)) return ''; return 'G' + g.slice(1).map(x => Math.round(x * 100).toString(36).toUpperCase().padStart(2, '0')).join(''); }
function makeUnlockCode(indexes, grades) { let m = 0; indexes.forEach(i => { m += 2 ** i; }); const b = m.toString(36).toUpperCase(); const g = gradePart(grades); const body = g ? `${b}-${g}` : b; return `KAPI-${body}-${unlockSum(body)}`; }
function parseUnlockCode(code) {
  const x = String(code || '').trim().toUpperCase().match(/^KAPI-([0-9A-Z]+)(?:-(G[0-9A-Z]{10}))?-([0-9A-Z]{2})$/); if (!x) return null;
  const body = x[2] ? `${x[1]}-${x[2]}` : x[1]; if (unlockSum(body) !== x[3]) return null;
  const m = parseInt(x[1], 36); const C = course();
  let grades = null; if (x[2]) { const v = [0]; for (let i = 0; i < 5; i++) v.push(parseInt(x[2].slice(1 + i * 2, 3 + i * 2), 36) / 100); if (v.slice(1).every((y, i) => y > 0 && y <= 1 && (i === 0 || y > v[i]))) grades = v; }
  return { ids: C.map((ch, i) => (Math.floor(m / 2 ** i) % 2 ? ch.id : null)).filter(Boolean), grades };
}
function applyUnlockCode(code) {
  const r = parseUnlockCode(code); if (!r) { toast('⚠️ ' + tr('unlockBad')); return false; }
  S.unlockedCh = r.ids; S.grades = r.grades; save(); render();
  const names = course().filter(ch => r.ids.includes(ch.id)).map(ch => chName(ch));
  toast('🔓 ' + (names.length ? tr('unlockOk', { list: names.join(', ') }) : tr('unlockNone')) + (r.grades ? '<br>📝 ' + tr('gradesFromCode', { list: [2, 3, 4, 5, 6].map(g => `${g}: ${Math.round(r.grades[g - 1] * 100)}%`).join(' · ') }) : ''), 5000); return true;
}
function unlocked(ci) { if (ci === 0 || (S.unlockedCh || []).includes(course()[ci].id)) return true; return chapProg(course()[ci - 1]).p >= 0.5; }
const LVT = k => 50 * k * (k + 1);
function levelOf(xp) { let l = 0; while (xp >= LVT(l + 1)) l++; return { lv: l + 1, cur: xp - LVT(l), need: LVT(l + 1) - LVT(l) }; }
const lvTitle = lv => W().lv[Math.min(lv - 1, 9)];
const isUiTask = t => t && ['react', 'next', 'full', 'ts'].includes(t.kind);
function statsOf(st) {
  const C = course(); let okCount = 0, first = 0, codeOk = 0, bugOk = 0, uiOk = 0, apiOk = 0;
  const types = {}; C.forEach(ch => ch.lessons.forEach(L => L.tasks.forEach(t => types[t.id] = t)));
  for (const id in st.done) { const d = st.done[id]; if (d.ok) { okCount++; if (d.first) first++; const t = types[id]; if (t && t.t === 'code') codeOk++; if (t && t.t === 'bug') bugOk++; if (t && t.t === 'code' && isUiTask(t)) uiOk++; if (t && t.t === 'code' && t.kind === 'api') apiOk++; } }
  const perfect = Object.values(st.stars || {}).filter(x => x >= 3).length;
  return { okCount, first, codeOk, bugOk, uiOk, apiOk, perfect, bestCombo: st.bestCombo || 0, streak: (st.streak && st.streak.n) || 0, xp: st.xp || 0, sbRuns: st.sbRuns || 0 };
}

/* ===== sound / fx ===== */
let AC = null;
function beep(type) {
  if (!S.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { ok: [[660, .08], [880, .12]], bad: [[220, .15]], lvl: [[523, .1], [659, .1], [784, .1], [1046, .2]], click: [[500, .03]] }[type] || [];
    let t = AC.currentTime;
    seq.forEach(([f, d]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d); t += d; });
  } catch (e) { }
}
function confetti(n = 60) {
  const cols = { mage: ['#5b3fc4', '#f5c542', '#8e5cf7', '#61dafb', '#fff6c2'], rogue: ['#2f4f3a', '#c9a227', '#7b8c5f', '#d9d9d9', '#8d2c2c'], cleric: ['#f2c14e', '#fff8dc', '#7fb3ff', '#ffffff', '#e0b23a'] }[S.theme];
  for (let i = 0; i < n; i++) { const c = document.createElement('div'); c.className = 'confetti'; c.style.left = Math.random() * 100 + 'vw'; c.style.background = pick(cols); c.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; c.style.animationDelay = Math.random() * .4 + 's'; document.body.appendChild(c); setTimeout(() => c.remove(), 3600); }
}
function toast(html, ms = 2600) { let box = document.querySelector('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); } const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html; box.appendChild(t); setTimeout(() => t.remove(), ms); }
function kapiSay(msg, mood = 'happy') { KAPI = { msg, mood }; const p = document.getElementById('kp'); if (p && p.offsetParent !== null) { p.innerHTML = kapiInner(); } else toast(`${capy({ size: 44, mood })}<span>${msg}</span>`, 3000); }
let KAPI = null;
function kapiInner() { const k = KAPI || { msg: `<b>${tr('kapiSays')}</b><br>${pick(tr('tips'))}`, mood: 'happy' }; return `<div class="bubble">${k.msg}</div><div class="kp-capy">${capy({ size: 160, mood: k.mood })}</div>`; }

/* ===== XP / rewards ===== */
const BASE = { quiz: 10, fill: 15, bug: 15, code: 25 };
function touchStreak() { const td = todayStr(); if (S.streak.last === td) return; const y = new Date(); y.setDate(y.getDate() - 1); S.streak.n = (S.streak.last === todayStr(y)) ? S.streak.n + 1 : 1; S.streak.last = td; }
function addXP(n) {
  const before = levelOf(S.xp).lv; S.xp += n;
  const td = todayStr(); if (S.today.d !== td) S.today = { d: td, xp: 0 };
  const wasGoal = S.today.xp >= 50; S.today.xp += n; touchStreak();
  const after = levelOf(S.xp).lv;
  if (after > before) setTimeout(() => { beep('lvl'); confetti(90); modal(`<div class="mb" style="text-align:center">${capy({ size: 170, mood: 'wow' })}<h2>🎉 ${tr('levelUp')}</h2><h1>${tr('level')} ${after} – ${lvTitle(after)}</h1></div><div class="mf"><button class="btn pri" data-act="close">${tr('ok')}</button></div>`); }, 700);
  if (!wasGoal && S.today.xp >= 50) setTimeout(() => toast('🎯 ' + tr('dailyDone')), 1200);
}
function checkBadges() {
  const st = statsOf(S);
  const all = BADGES.map(b => ({ id: b.id, ico: b.ico, name: b[S.lang][0], ok: b.f(st) }));
  course().forEach(ch => { const p = chapProg(ch); all.push({ id: 'ch_' + ch.id, ico: ch.icon[S.theme], name: chName(ch), ok: p.n > 0 && p.d === p.n }); });
  all.forEach(b => { if (b.ok && !S.badges[b.id]) { S.badges[b.id] = Date.now(); setTimeout(() => { beep('lvl'); toast(`<span style="font-size:26px">${b.ico}</span><span>${tr('newBadge')}<br>${b.name}</span>`, 3500); }, 900); } });
}
function award(t, extra = {}) {
  const prev = S.done[t.id] || { tries: 0 }; if (prev.ok) return 0;
  timeTick(t.id); const sec = Math.round(((S.time || {})[t.id] || 0) / 1000);
  const first = (prev.tries || 0) === 0 && !prev.revealed;
  let xp = BASE[t.t] + (t.l - 1) * 5 + (first ? 5 : 0);
  if (prev.revealed || extra.self) xp = Math.round(xp / 2);
  S.done[t.id] = { ok: 1, first: first ? 1 : 0, tries: (prev.tries || 0) + 1, ts: Date.now(), sec };
  if (first) { S.combo++; S.bestCombo = Math.max(S.bestCombo, S.combo); } else S.combo = 0;
  addXP(xp);
  if (first && S.combo > 0 && S.combo % 5 === 0) { addXP(10); setTimeout(() => toast('🔥 ' + tr('combo', { n: S.combo, xp: 10 })), 500); }
  checkBadges(); save(); beep('ok');
  return xp;
}
function fail(t) { const d = S.done[t.id] || { tries: 0 }; if (!d.ok) { d.tries = (d.tries || 0) + 1; S.done[t.id] = d; } S.combo = 0; save(); beep('bad'); }
function reveal(t) { const d = S.done[t.id] || { tries: 0 }; if (!d.ok) { d.revealed = 1; S.done[t.id] = d; save(); } }

/* ===== syntax highlight: JS / JSX / TS, CSS, JSON, HTML, shell ===== */
const KW = new Set('break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new of return static super switch this throw try typeof var void while with yield async await from as interface type enum implements public private protected readonly declare namespace keyof satisfies'.split(' '));
const CTL = new Set('if else for while do switch case default break continue return throw try catch finally await yield import export from'.split(' '));
const LITK = new Set('true false null undefined NaN Infinity'.split(' '));
const TYPES = new Set('string number boolean any unknown void never object Array Promise Record Partial React JSX Map Set Date Math JSON Object console Error Response Request Headers URL URLSearchParams'.split(' '));
function hlJs(code) {
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|\$\{[^}]*\}|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(<\/?[A-Za-z][\w.:-]*|\/?>)|(\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?\b)|([A-Za-z_$][\w$]*)(\s*\()?/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index)); last = re.lastIndex;
    if (m[1]) out += `<span class="c">${esc(m[1])}</span>`;
    else if (m[2]) out += m[2][0] === '`' ? hlTmpl(m[2]) : `<span class="s">${esc(m[2])}</span>`;
    else if (m[3]) { const tag = m[3]; if (/^<\/?[A-Z]/.test(tag)) out += `<span class="xt">${esc(tag[1] === '/' ? '</' : '<')}</span><span class="t">${esc(tag.replace(/^<\/?/, ''))}</span>`; else if (/^<\/?[a-z]/.test(tag)) out += `<span class="xt">${esc(tag)}</span>`; else out += `<span class="xt">${esc(tag)}</span>`; }
    else if (m[4]) out += `<span class="n">${m[4]}</span>`;
    else if (m[5]) {
      const w = m[5]; let cls = '';
      if (CTL.has(w)) cls = 'kc'; else if (KW.has(w)) cls = 'k'; else if (LITK.has(w)) cls = 'k'; else if (m[6]) cls = 'f'; else if (TYPES.has(w) || /^[A-Z]/.test(w)) cls = 't';
      else if (/^\s*=\s*\{|^\s*=\s*"/.test(code.slice(re.lastIndex, re.lastIndex + 4)) && /<[A-Za-z][^>]*$/.test(code.slice(Math.max(0, m.index - 200), m.index))) cls = 'xa';
      out += (cls ? `<span class="${cls}">${esc(w)}</span>` : esc(w)) + (m[6] ? esc(m[6]) : '');
    }
  }
  return out + esc(code.slice(last));
}
function hlTmpl(s) { return `<span class="s">${esc(s).replace(/\$\{([^{}]*)\}/g, (x, inner) => `</span><span class="ip">\${</span>${hlJs(unesc(inner))}<span class="ip">}</span><span class="s">`)}</span>`; }
const unesc = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function hlCss(code) { return esc(code).replace(/(\/\*[\s\S]*?\*\/)|([^{}\n;]+)(?=\s*\{)|([\w-]+)(\s*:)([^;\n}]*)/g, (m, c, sel, prop, col, val) => c ? `<span class="c">${c}</span>` : sel ? `<span class="t">${sel}</span>` : `<span class="xa">${prop}</span>${col}<span class="s">${val}</span>`); }
function hlJson(code) { return esc(code).replace(/(&quot;(?:\\.|[^&\\]|&(?!quot;))*?&quot;)(\s*:)?|(\b-?\d+(?:\.\d+)?\b)|\b(true|false|null)\b/g, (m, s, col, num, kw) => s ? (col ? `<span class="xa">${s}</span>${col}` : `<span class="s">${s}</span>`) : num ? `<span class="n">${num}</span>` : `<span class="k">${kw}</span>`); }
function hlBash(code) { return esc(code).replace(/^(\s*)(\$|PS [^&]*&gt;)?(\s*)(\S+)/gm, (m, a, p, b, cmd) => `${a}${p ? `<span class="c">${p}</span>` : ''}${b}<span class="f">${cmd}</span>`).replace(/(#[^\n]*)/g, '<span class="c">$1</span>'); }
function langOf(name) { const e = (String(name).match(/\.(\w+)$/) || [])[1] || 'js'; return { css: 'css', json: 'json', html: 'html', sh: 'bash', env: 'bash', md: 'bash' }[e] || 'js'; }
function hl(code, lang) { if (lang === 'css') return hlCss(code); if (lang === 'json') return hlJson(code); if (lang === 'bash') return hlBash(code); if (lang === 'html') return hlJs(code); return hlJs(code); }
function fileIco(name) {
  const n = String(name);
  if (/\.jsx$/.test(n)) return '<span class="fi jsx">⚛</span>'; if (/\.tsx$/.test(n)) return '<span class="fi tsx">⚛</span>'; if (/\.ts$/.test(n)) return '<span class="fi ts">TS</span>';
  if (/\.css$/.test(n)) return '<span class="fi css">#</span>'; if (/\.json$/.test(n)) return '<span class="fi json">{}</span>'; if (/\.env/.test(n)) return '<span class="fi env">⚙</span>'; if (/\.html$/.test(n)) return '<span class="fi html">⟨⟩</span>';
  return '<span class="fi js">JS</span>';
}
function codeBlock(code, o = {}) {
  const lines = code.split('\n'); const hlines = hl(code, o.lang || langOf(o.title || 'x.js')).split('\n');
  const gut = lines.map((_, i) => `<div>${i === 0 && o.run ? `<span class="rg" data-act="${o.run}" data-a="${o.runArg || ''}" title="Run">▶</span>` : ''}${i + 1}</div>`).join('');
  const body = hlines.map((h, i) => `<div class="ln" data-ln="${i}">${h || ' '}</div>`).join('');
  const title = o.title || 'index.js';
  return `<div class="code ${o.cls || ''}">${o.head !== false ? `<div class="code-head">${fileIco(title)} <span>${esc(title)}</span><span class="sp"></span>${o.right || ''}</div>` : ''}<div class="code-body"><div class="gutter">${gut}</div><div class="lines">${body}</div></div></div>`;
}
function filesBlock(key, files, o = {}) {
  const names = Object.keys(files); const cur = V.ftab[key] && files[V.ftab[key]] !== undefined ? V.ftab[key] : (o.main && files[o.main] !== undefined ? o.main : names[0]);
  if (names.length === 1) return codeBlock(files[cur], Object.assign({ title: cur }, o));
  return `<div class="code-files">${fileTabs(key, files, cur)}${codeBlock(files[cur], Object.assign({ title: cur }, o))}</div>`;
}
function fileTabs(key, files, cur) { return `<div class="ftabs">${Object.keys(files).map(f => `<button class="ftab ${f === cur ? 'on' : ''}" data-act="ftab" data-a="${key}|${esc(f)}">${fileIco(f)} ${esc(f)}</button>`).join('')}</div>`; }

/* ===== running code (KapiReact) ===== */
const BASEDIR = 'C:\\KapiPasta';
const RUNS = {};          // key -> { sess, kind, out[] }
const modeOf = kind => ({ react: 'react', ts: 'react', full: 'full', next: 'next', api: 'node', tsnode: 'node' }[kind] || 'node');
const defName = kind => ({ react: 'App.jsx', full: 'App.jsx', api: 'server.js', next: 'app/page.jsx', ts: 'App.tsx', tsnode: 'index.ts' }[kind] || 'index.js');
function fileMap(t, v) { if (v && typeof v === 'object') return Object.assign({}, t.files || {}, v); return Object.assign({}, t.files || {}, { [t.file || defName(t.kind)]: v }); }
function stopRun(key) { const r = RUNS[key]; if (!r) return; try { r.sess.stop(); } catch (e) { } if (r.timer) clearInterval(r.timer); delete RUNS[key]; }
function stopAllRuns() { for (const k in RUNS) stopRun(k); }
function cmdFor(kind, files) {
  if (kind === 'next') return 'npm run dev';
  if (kind === 'react' || kind === 'ts' || kind === 'full') return 'npm run dev';
  const entry = files ? (['index.js', 'server.js', 'app.js', 'main.js', 'index.ts'].find(f => f in files) || Object.keys(files).find(f => /\.(m?js|ts)$/.test(f)) || 'index.js') : 'index.js';
  return `node ${entry.replace(/\//g, S.ide === 'vs' ? '\\' : '/')}`;
}
/* start a live run in a panel; the panel's DOM must exist (id="run-<key>") */
async function startRun(key, kind, files, o = {}) {
  stopRun(key);
  const box = document.getElementById('run-' + key); if (!box) return null;
  const mode = modeOf(kind);
  const rec = { kind, files, mode, url: '/', postman: o.postman, task: o.task };
  RUNS[key] = rec;
  S.codeRuns++; saveSoon();
  const conEl = () => document.getElementById('con-' + key);
  const paint = () => { const c = conEl(); if (c) { c.innerHTML = consoleHtml(rec.sess, mode); c.scrollTop = c.scrollHeight; } const st = document.getElementById('rst-' + key); if (st) st.innerHTML = runState(rec); const dbe = document.getElementById('db-' + key); if (dbe && rec.sess && rec.sess.db) { let sig = ''; try { sig = JSON.stringify(rec.sess.db.all()); } catch (e) { } if (sig !== rec.dbSig) { rec.dbSig = sig; dbe.outerHTML = dbHtml(key, rec.sess); } } };
  let paintT = null; const later = () => { if (paintT) return; paintT = setTimeout(() => { paintT = null; paint(); }, 40); };
  const opts = { mode, files: Object.assign({}, files), test: false, lang: S.lang, onOut: later, onError: () => { later(); kapiSay(tr('retry'), 'sad'); }, db: o.task && o.task.db ? new KR.Mongo(JSON.parse(JSON.stringify(o.task.db))) : new KR.Mongo(), cms: o.task && o.task.cms, mongo: o.task && o.task.mongo, env: o.task && o.task.env, args: o.task && o.task.args, storage: o.task && o.task.storage, limit: 3000 };
  if (mode !== 'node') {
    const fr = document.getElementById('pv-' + key);
    if (fr) {
      const d = fr.contentDocument; d.open(); d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${PREVIEW_CSS}</style></head><body><div id="root"></div></body></html>`); d.close();
      opts.container = d.getElementById('root');
      d.addEventListener('click', ev => { const a = ev.target.closest && ev.target.closest('a'); if (!a || ev.defaultPrevented) return; const href = a.getAttribute('href') || ''; if (/^https?:/.test(href)) { ev.preventDefault(); toast('🔗 ' + esc(href)); return; } ev.preventDefault(); if (rec.sess && rec.sess.go) rec.sess.go(href); else if (rec.sess) { rec.sess.navigate(href); rec.sess.reload(); } });
      d.addEventListener('submit', ev => { if (ev.defaultPrevented) return; ev.preventDefault(); if (rec.sess) { rec.sess.console._err(tr('formReload')); setTimeout(() => { if (rec.sess) rec.sess.reload(); }, 10); } });
    }
  }
  const sess = KR.session(opts); rec.sess = sess;
  sess.onRoute = u => { const ub = document.getElementById('url-' + key); if (ub) ub.value = u.pathname + u.search; const tt = document.getElementById('ptitle-' + key); if (tt) tt.textContent = sess.nextTitle || 'KapiPasta'; };
  if (mode !== 'node') { const doc = opts.container && opts.container.ownerDocument; if (doc) sess.styles = new Proxy([], { set(t, k, v) { t[k] = v; if (v && v.css !== undefined) { const st = doc.createElement('style'); st.textContent = v.css; doc.head.appendChild(st); } return true; } }); }
  paint();
  try { await sess.start(); } catch (e) { sess.uncaught(e, 'main'); }
  if (sess.url && sess.onRoute) sess.onRoute(sess.url);
  paint();
  rec.timer = setInterval(() => { if (!RUNS[key]) return; paint(); if (sess.dead) { clearInterval(rec.timer); } }, 600);
  return sess;
}
function runState(rec) {
  const s = rec.sess; if (!s) return '';
  if (s.dead) return `<span class="chip">${tr('stopped')}${s.exitCode !== null ? ' · exit ' + s.exitCode : ''}</span>`;
  const ports = s.net.ports().filter(p => p !== 3000 || rec.mode !== 'next');
  if (ports.length) return `<span class="chip ok">● ${tr('listening')} :${ports.join(', :')}</span>`;
  if (rec.mode !== 'node') return `<span class="chip ok">● localhost:${rec.mode === 'next' ? 3000 : 5173}</span>`;
  return s.loop.pending() ? `<span class="chip ok">● ${tr('running')}</span>` : `<span class="chip">${tr('finished')}</span>`;
}
function errBlock(e, mode) {
  if (!e) return '';
  const where = e.file ? `${e.file}${e.line ? ':' + e.line + (e.col ? ':' + e.col : '') : ''}` : '';
  if (e.kind === 'timeout') return `<span class="err">⏱ ${tr('timeout')}</span>\n`;
  if (e.kind === 'syntax' && /^TS\d+/.test(e.message)) return `<span class="err">${esc(e.file)}(${e.line},${e.col}): error ${esc(e.message)}</span>\n<span class="err">${tr('tsFail')}</span>\n`;
  if (mode === 'node') {
    const src = (e.file && RUNSRC[e.file] || '').split('\n')[e.line - 1];
    return `<span class="err">${where ? esc(KR.APP_DIR + '/' + where.replace(/:\d+$/, '')) + '\n' : ''}${src !== undefined ? esc(src) + '\n' + ' '.repeat(Math.max(0, (e.col || 1) - 1)) + '^\n\n' : ''}${esc(e.name)}: ${esc(e.message)}${where ? `\n    at ${esc(e.fn ? e.fn + ' (' + KR.APP_DIR + '/' + where + ')' : KR.APP_DIR + '/' + where)}` : ''}\n\nNode.js ${KR.NODE_V}</span>\n`;
  }
  return `<span class="err">${e.kind === 'syntax' ? `[plugin:vite] ${esc(where)}\n` : 'Uncaught '}${esc(e.name)}: ${esc(e.message)}${where && e.kind !== 'syntax' ? `\n    at ${esc(e.fn ? e.fn + ' (' + where + ')' : where)}` : ''}</span>\n`;
}
let RUNSRC = {};
function consoleHtml(sess, mode) {
  if (!sess) return '';
  RUNSRC = sess.files;
  let h = sess.out.map(o => o.k === 'error' ? `<span class="err">${esc(o.s)}</span>` : o.k === 'warn' ? `<span class="warn">${esc(o.s)}</span>` : esc(o.s)).join('\n');
  if (h) h += '\n';
  for (const e of sess.errors) { if (mode !== 'node' && (e.react || e.where !== 'main')) continue; h += errBlock(e, mode); }
  return h;
}
function errHint(e) { if (!e) return ''; const k = e.kind === 'timeout' ? 'hint_Timeout' : /^TS(\d+)/.test(e.message || '') ? 'hint_' + e.message.match(/^(TS\d+)/)[1] : 'hint_' + e.name; const h = tr(k); return h !== k ? `<div class="errhint"><i class="cpy"></i> ${h}</div>` : ''; }
function termHtml(key, kind, files, o = {}) {
  const cmd = cmdFor(kind, files);
  if (S.ide === 'vs') return `<div class="vsdc" id="run-${key}"><div class="vsdc-h"><span class="vsdc-i">⬢</span> ${tr('debugConsole')}<span class="sp"></span><span id="rst-${key}"></span><button class="btn sm ghost" data-act="runstop" data-a="${key}" title="Stop">■</button></div><pre id="con-${key}"></pre></div>`;
  return `<div class="term" id="run-${key}"><div class="term-h"><span class="on">${tr('terminal')}</span><span>${tr('problems')}</span><span>${tr('output')}</span><span class="sp"></span><span id="rst-${key}"></span><button class="btn sm ghost" data-act="runstop" data-a="${key}" title="Stop">■</button></div><pre><span class="cmd">PS ${BASEDIR}&gt; ${esc(cmd)}</span>\n<span id="con-${key}"></span></pre></div>`;
}
const PREVIEW_CSS = `body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;margin:8px;color:#1a1a1a;background:#fff;font-size:15px}button{font:inherit;padding:4px 10px;cursor:pointer}input,select,textarea{font:inherit;padding:3px 6px}img{max-width:100%}`;
function previewHtml(key, kind, o = {}) {
  const port = kind === 'next' ? 3000 : 5173;
  return `<div class="pv" id="run-${key}"><div class="pv-bar"><span class="pv-dots"><i></i><i></i><i></i></span><span class="pv-tab">⚛ <span id="ptitle-${key}">${kind === 'next' ? 'Next.js' : 'Vite + React'}</span></span><span class="sp"></span><span id="rst-${key}"></span><button class="btn sm ghost" data-act="runstop" data-a="${key}" title="Stop">■</button><button class="btn sm" data-act="runagain" data-a="${key}" title="Reload">↻</button></div>
<div class="pv-url"><button class="btn sm ghost" data-act="pvback" data-a="${key}">←</button><span class="pv-host">localhost:${port}</span><input class="pv-path" id="url-${key}" value="/" data-key="${key}" spellcheck="false"><button class="btn sm ghost" data-act="pvgo" data-a="${key}">↵</button></div>
<iframe class="pv-frame" id="pv-${key}" title="preview"></iframe>
<details class="pv-con" open><summary>🧰 ${tr('devConsole')}</summary><pre id="con-${key}"></pre></details></div>`;
}
function postmanHtml(key, def = {}) {
  const P = PM[key] || (PM[key] = Object.assign({ method: 'GET', url: def.url || 'http://localhost:3000/', body: '', headers: '', res: null }, def));
  const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
  let res = '';
  if (P.res) {
    const r = P.res;
    if (r.error) res = `<div class="pm-res"><div class="pm-st bad">⚠ ${esc(r.error)}</div></div>`;
    else {
      let body = r.text; let lang = 'html'; try { body = JSON.stringify(JSON.parse(r.text), null, 2); lang = 'json'; } catch (e) { }
      res = `<div class="pm-res"><div class="pm-meta"><span class="pm-st s${String(r.status)[0]}">${r.status} ${esc(KR.STATUS[r.status] || '')}</span><span>${r.ms} ms</span><span>${r.size} B</span><span class="sp"></span><button class="btn sm ${P.tab !== 'h' ? 'on' : 'ghost'}" data-act="pmtab" data-a="${key}|b">Body</button><button class="btn sm ${P.tab === 'h' ? 'on' : 'ghost'}" data-act="pmtab" data-a="${key}|h">Headers (${r.headers.length})</button></div>${P.tab === 'h' ? `<table class="pm-h">${r.headers.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table>` : `<pre class="pm-body">${lang === 'json' ? hlJson(body) : esc(body)}</pre>`}</div>`;
    }
  }
  return `<div class="pm" id="pm-${key}"><div class="pm-h1"><b>📮 Postman</b><span class="muted">${tr('pmHint')}</span></div>
<div class="pm-req"><select class="inp pm-m" id="pmm-${key}">${methods.map(m => `<option ${P.method === m ? 'selected' : ''}>${m}</option>`).join('')}</select><input class="inp pm-u" id="pmu-${key}" value="${esc(P.url)}" spellcheck="false"><button class="btn pri" data-act="pmsend" data-a="${key}">${tr('send')}</button></div>
<div class="pm-io"><label class="lbl">Headers <small class="muted">(${tr('pmHeaders')})</small></label><textarea class="inp pm-hd" id="pmh-${key}" rows="2" placeholder="Authorization: Bearer …">${esc(P.headers)}</textarea>
<label class="lbl">Body <small class="muted">(raw JSON)</small></label><textarea class="inp pm-b" id="pmb-${key}" rows="3" placeholder='{ "name": "Kapi" }' spellcheck="false">${esc(P.body)}</textarea></div>${res}</div>`;
}
const PM = {};
async function pmSend(key) {
  const P = PM[key]; const rec = RUNS[P.run || key] || Object.values(RUNS).find(r => r.sess && r.sess.net.ports().length);
  P.method = document.getElementById('pmm-' + key).value; P.url = document.getElementById('pmu-' + key).value.trim(); P.headers = document.getElementById('pmh-' + key).value; P.body = document.getElementById('pmb-' + key).value;
  if (!rec || !rec.sess || rec.sess.dead) { P.res = { error: tr('pmNoServer') }; refreshPm(key); return; }
  const headers = {}; P.headers.split('\n').forEach(l => { const k = l.indexOf(':'); if (k > 0) headers[l.slice(0, k).trim()] = l.slice(k + 1).trim(); });
  let body; if (P.body.trim() && P.method !== 'GET') { body = P.body; if (!Object.keys(headers).some(h => h.toLowerCase() === 'content-type')) headers['Content-Type'] = 'application/json'; }
  rec.jar = rec.jar || new KR.Jar();
  const t0 = performance.now();
  try {
    const r = await Promise.race([rec.sess.net.request(P.url, { method: P.method, headers, body }, { postman: true, jar: rec.jar }), new Promise((res, rej) => setTimeout(() => rej(new Error(tr('pmTimeout'))), 8000))]);
    const text = await r.text(); const hs = []; r.headers.forEach((v, k) => hs.push([k, v]));
    P.res = { status: r.status, text, headers: hs, ms: Math.max(1, Math.round(performance.now() - t0)) + 3, size: new TextEncoder().encode(text).length };
  } catch (e) { P.res = { error: (e.cause && e.cause.message) || e.message }; }
  refreshPm(key); const c = document.getElementById('con-' + (P.run || key)); if (c && rec.sess) c.innerHTML = consoleHtml(rec.sess, rec.mode);
  const db = document.getElementById('db-' + (P.run || key)); if (db && rec.sess) db.outerHTML = dbHtml(P.run || key, rec.sess);
}
function refreshPm(key) { const el = document.getElementById('pm-' + key); if (el) el.outerHTML = postmanHtml(key); }
function dbHtml(key, sess) {
  const dbs = sess && sess.db ? sess.db.dbs : {};
  const names = Object.keys(dbs); if (!names.length) return `<details class="dbv" id="db-${key}"><summary>🍃 MongoDB Compass <span class="muted">(${tr('dbEmpty')})</span></summary></details>`;
  return `<details class="dbv" id="db-${key}" ${V.dbOpen ? 'open' : ''}><summary>🍃 MongoDB Compass</summary>${names.map(db => Object.keys(dbs[db]).map(c => `<div class="dbc"><b>${esc(db)}.${esc(c)}</b> <span class="muted">${dbs[db][c].length} ${tr('docs')}</span>${dbs[db][c].slice(0, 20).map(d => `<pre>${hlJson(JSON.stringify(d, null, 1).replace(/\n\s*/g, ' '))}</pre>`).join('')}</div>`).join('')).join('')}</details>`;
}
function outPanel(key, kind, files, o = {}) {
  const mode = modeOf(kind);
  if (mode === 'node') { const pm = kind === 'api' || o.postman || /listen\s*\(/.test(Object.values(files).join('\n')); PM[key + 'pm'] = PM[key + 'pm'] || { method: 'GET', url: 'http://localhost:3000' + (o.path || '/'), body: '', headers: '', run: key }; PM[key + 'pm'].run = key; return termHtml(key, kind, files, o) + (pm ? postmanHtml(key + 'pm') + dbHtml(key, null) : ''); }
  if (kind === 'full') { PM[key + 'pm'] = PM[key + 'pm'] || { method: 'GET', url: 'http://localhost:3000/', body: '', headers: '', run: key }; return previewHtml(key, kind, o) + postmanHtml(key + 'pm') + dbHtml(key, null); }
  return previewHtml(key, kind, o);
}
const norm = s => (s || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
const nws = s => String(s || '').replace(/\s+/g, ' ').trim();

/* ===== view state ===== */
const V = { view: 'welcome', ci: 0, li: 0, phase: 'theory', ti: 0, tabs: [], open: {}, drawer: false, ans: {}, ftab: {}, dbOpen: false };
function openLesson(ci, li, phase = 'theory') {
  V.view = 'lesson'; V.ci = ci; V.li = li; V.phase = phase; V.ti = firstUndone(course()[ci].lessons[li]); V.ans = {};
  const key = ci + ':' + li; if (!V.tabs.includes(key)) V.tabs.push(key); if (V.tabs.length > 6) V.tabs.shift();
  V.open[course()[ci].id] = true; V.drawer = false; render(); scrollTop();
}
function firstUndone(L) { const ts = stageTasks(L); const i = ts.findIndex(t => !(S.done[t.id] && S.done[t.id].ok)); return i < 0 ? 0 : i; }
function go(view) { V.view = view; V.drawer = false; render(); scrollTop(); }
const scrollTop = () => { const e = document.querySelector('.editor-scroll'); if (e) e.scrollTop = 0; };

/* ===== render frame ===== */
function render() {
  stopAllScenes(); stopAllRuns();
  document.body.className = `${S.theme} ${S.mode} ide-${S.ide}`;
  document.documentElement.lang = S.lang;
  if (!S.onboarded) { document.getElementById('app').innerHTML = frame(onboardView()); return; }
  document.getElementById('app').innerHTML = frame(mainView());
  afterRender();
}
function renderMain() { stopAllScenes(); stopAllRuns(); const m = document.querySelector('.editor-scroll'); if (!m) return render(); const sc = m.scrollTop; m.innerHTML = mainView(); m.scrollTop = sc; afterRender(); const t = document.querySelector('.tabs'); if (t) t.outerHTML = tabsHtml(); const tr2 = document.getElementById('proj'); if (tr2) tr2.innerHTML = treeHtml(); const sb = document.querySelector('.statusbar'); if (sb) sb.outerHTML = statusHtml(); }
function modeBtn() { return `<button class="tb-btn" data-act="mode" title="${S.mode === 'dark' ? tr('modeLight') : tr('modeDark')}" aria-label="${S.mode === 'dark' ? tr('modeLight') : tr('modeDark')}">${S.mode === 'dark' ? '☀️' : '🌙'}</button>`; }
function langSeg() { return `<div class="seg" role="group" aria-label="language"><button class="${S.lang === 'pl' ? 'on' : ''}" data-act="lang" data-a="pl">PL</button><button class="${S.lang === 'en' ? 'on' : ''}" data-act="lang" data-a="en">EN</button></div>`; }
function frame(inner) {
  const C = course();
  const proj = V.view === 'lesson' ? chName(C[V.ci]) : 'KapiPasta';
  const ob = S.onboarded;
  const menu = (S.ide === 'vs' ? tr('vsMenu') : tr('vscMenu')).map(m => `<span>${m}</span>`).join('');
  const navBtns = ob ? `<button class="tb-btn ${V.view === 'sandbox' ? 'on' : ''}" data-act="go" data-a="sandbox" title="${tr('sandbox')}">🏖️</button><button class="tb-btn ${V.view === 'profile' ? 'on' : ''}" data-act="go" data-a="profile" title="${tr('profile')}">🏅</button><button class="tb-btn" data-act="progress" title="${tr('progress')}">💾</button><button class="tb-btn ${V.view === 'teacher' ? 'on' : ''}" data-act="go" data-a="teacher" title="${tr('teacher')}">🧑‍🏫</button>` : '';
  const titlebar = `<header class="titlebar">
 <button class="tb-btn menu-btn" data-act="drawer" aria-label="menu">☰</button>
 <button class="tb-logo" data-act="go" data-a="welcome"><span class="lg">${LOGO_SVG}</span><span class="tb-name">KapiPasta - React</span></button>
 <nav class="menubar desk-only">${menu}</nav>
 ${S.ide === 'vs' ? `<span class="vs-search desk-only">🔍 ${S.lang === 'pl' ? 'Wyszukaj' : 'Search'} (Ctrl+Q)</span><span class="tb-proj desk-only">${esc(proj)}</span>` : `<span class="vsc-cmd desk-only">🔍 ${esc(proj)}</span>`}
 <span class="tb-sp"></span>
 ${langSeg()}${modeBtn()}
 ${ob ? `<button class="tb-btn" data-act="settings" title="${tr('settings')}">⚙️</button>` : ''}
</header>`;
  const vsTool = S.ide === 'vs' && ob ? `<div class="vstool"><span class="vt-g desk-only">◀ ▶</span><span class="vt-sep desk-only"></span><span class="vt-dd desk-only">Debug ▾</span><span class="vt-dd desk-only">Node.js ▾</span><button class="vt-run" data-act="runcur">▶ KapiPasta</button><span class="vt-sep"></span>${navBtns}<span class="tb-sp"></span><button class="tb-btn" data-act="go" data-a="welcome" title="Home">🏠</button></div>` : '';
  const tree = ob ? `<aside class="project ${V.drawer ? 'show' : ''}" id="proj">${treeHtml()}</aside>` : '';
  const kapi = ob ? `<aside class="kapi-panel"><div class="pane-title"><span><i class="cpy"></i> Kapi Assistant</span></div><div class="kp-body" id="kp">${kapiInner()}</div></aside>` : '';
  const main = `<div class="main-col">${ob ? tabsHtml() : ''}<div class="editor-scroll">${inner}</div></div>`;
  let ws;
  if (S.ide === 'vs') ws = `<div class="workspace">${main}${ob ? `<div class="vs-right">${tree}${kapi}</div>` : ''}</div>`;
  else ws = `<div class="workspace">${ob ? `<nav class="stripe">
  <button class="${V.view === 'welcome' || V.view === 'lesson' ? 'on' : ''}" data-act="go" data-a="welcome" title="${tr('explorer')}">📄</button>
  <button class="${V.view === 'sandbox' ? 'on' : ''}" data-act="go" data-a="sandbox" title="${tr('sandbox')}">🏖️</button>
  <button class="${V.view === 'profile' ? 'on' : ''}" data-act="go" data-a="profile" title="${tr('profile')}">🏅</button>
  <button data-act="progress" title="${tr('progress')}">💾</button>
  <span class="sp"></span>
  <button class="${V.view === 'teacher' ? 'on' : ''}" data-act="go" data-a="teacher" title="${tr('teacher')}">🧑‍🏫</button>
  <button data-act="settings" title="${tr('settings')}">⚙️</button>
 </nav>${tree}` : ''}${main}${kapi}</div>`;
  return `<div id="ide">${titlebar}${vsTool}${ws}${statusHtml()}<footer><a href="https://cappysoft.pl" target="_blank" rel="noopener" style="color:inherit;text-decoration:none">${tr('footer')}</a></footer></div>`;
}
function statusHtml() {
  const lv = levelOf(S.xp);
  const left = S.ide === 'vs' ? `<span class="it">✔ ${S.lang === 'pl' ? 'Gotowe' : 'Ready'}</span>` : `<span class="it">⎇ main</span><span class="it">⊗ 0 ⚠ 0</span>`;
  return `<div class="statusbar">
 ${left}
 ${S.onboarded ? `<span class="it">⭐ ${tr('level')} ${lv.lv} · ${esc(lvTitle(lv.lv))}</span>
 <span class="it"><span class="xpbar"><i style="width:${Math.round(lv.cur / lv.need * 100)}%"></i></span> ${S.xp} XP</span>
 <span class="it">🔥 ${S.streak.n}</span>
 <span class="it" id="apptime" title="${esc(tr('appTime'))}">🕒 ${fmtDur(appSecNow())}</span>
 <span class="it" id="appleaves" title="${esc(tr('appLeaves'))}">🚪 ${S.leaves || 0}</span>
 <span class="it" id="appclip" title="${esc(tr('clipTip'))}">📋 ${clipAll().c}/${clipAll().p}</span>
 <span class="it" id="apprc" title="${esc(tr('rcTip'))}">🖱️ ${S.rcA || 0}</span>
 <span class="it">🎯 ${tr('daily')} ${Math.min(S.today.d === todayStr() ? S.today.xp : 0, 50)}/50</span>` : ''}
 <span class="tb-sp"></span><span class="it desk-only" title="${tr('rtNote')}">⚙ ${tr('rtReady')}</span><span class="it desk-only">UTF-8</span><span class="it desk-only">LF</span><span class="it desk-only">JavaScript JSX</span>
</div>`;
}
function tabsHtml() {
  const C = course();
  const t = [`<button class="tab ${V.view === 'welcome' ? 'on' : ''}" data-act="go" data-a="welcome">🏠 ${S.ide === 'vs' ? (S.lang === 'pl' ? 'Strona startowa' : 'Start Page') : 'Welcome'}</button>`];
  V.tabs.forEach(k => { const [ci, li] = k.split(':').map(Number); const L = C[ci] && C[ci].lessons[li]; if (!L) return; const on = V.view === 'lesson' && V.ci === ci && V.li === li;
    t.push(`<button class="tab ${on ? 'on' : ''}" data-act="lesson" data-a="${k}">${fileIco('.jsx')}${fname(ci, li, L)}<span class="x" data-act="closetab" data-a="${k}">✕</span></button>`); });
  if (V.view === 'sandbox') t.push(`<button class="tab on">🏖️ playground.jsx</button>`);
  if (V.view === 'profile') t.push(`<button class="tab on">🏅 BADGES.md</button>`);
  if (V.view === 'teacher') t.push(`<button class="tab on">🧑‍🏫 teacher.jsx</button>`);
  return `<div class="tabs">${t.join('')}</div>`;
}
function treeHtml() {
  const C = course();
  const title = S.ide === 'vs' ? tr('solExp') : tr('explorer');
  let h = `<div class="pane-title"><span>${title}</span><span class="chip">${tr('st' + S.stage)}</span></div><ul class="tree">`;
  if (S.ide === 'vs') h += `<li class="open"><div data-act="go" data-a="welcome"><span class="tw">▶</span><span class="sln">⧉</span> <span class="nm"><b>${S.lang === 'pl' ? 'Rozwiązanie' : 'Solution'} 'KapiPasta'</b> <span class="muted">(${C.length})</span></span></div><ul>`;
  else h += `<li class="open"><div data-act="go" data-a="welcome"><span class="tw">▶</span><span class="nm"><b>KAPIPASTA-REACT</b></span></div><ul>`;
  C.forEach((ch, ci) => {
    const p = chapProg(ch), ul = unlocked(ci), open = V.open[ch.id];
    h += `<li class="${open ? 'open' : ''} ${ul ? '' : 'lock'}"><div data-act="${ul ? 'fold' : 'locked'}" data-a="${ch.id}"><span class="tw">▶</span>${ul ? ch.icon[S.theme] : '🔒'} <span class="nm">${String(ci + 1).padStart(2, '0')}_${esc(chName(ch))}</span>${chapStars(ch) ? chapGradeHtml(ch) : `<span class="pct">${Math.round(p.p * 100)}%</span>`}</div>`;
    if (open && ul) {
      h += '<ul>';
      ch.lessons.forEach((L, li) => { const lp = lessonProg(L); const st = lessonStars(L); const sel = V.view === 'lesson' && V.ci === ci && V.li === li;
        h += `<li><div class="${sel ? 'sel' : ''}" data-act="lesson" data-a="${ci}:${li}">${fileIco('.jsx')}<span class="nm">${fname(ci, li, L)}</span>${st ? starsHtml(st) : `<span class="pct">${lp.d}/${lp.n}</span>`}</div></li>`; });
      h += '</ul>';
    }
    h += '</li>';
  });
  return h + '</ul></li></ul>';
}
function mainView() { switch (V.view) { case 'lesson': return lessonView(); case 'sandbox': return sandboxView(); case 'profile': return profileView(); case 'teacher': return teacherView(); default: return welcomeView(); } }

/* ===== onboarding ===== */
function stageChoices() { return [1, 2, 3].map(i => `<button class="choice ${S.stage === i ? 'on' : ''}" data-act="setstage" data-a="${i}"><span class="ce">${['🌱', '🚀', '🏆'][i - 1]}</span><b>${tr('st' + i)}</b><small>${tr('st' + i + 'd')}</small></button>`).join(''); }
function themeChoices() { return THEMES.map(x => `<button class="choice ${S.theme === x ? 'on' : ''}" data-act="settheme" data-a="${x}"><span class="ce">${THICO[x]}</span><b>${tr('th_' + x)}</b><small>${tr('th_' + x + 'd')}</small></button>`).join(''); }
function ideChoices() { return ['vscode', 'vs'].map(x => `<button class="choice ide-ch ${S.ide === x ? 'on' : ''}" data-act="setide" data-a="${x}"><span class="ce"><span class="ide-logo ${x}">${x === 'vs' ? '∞' : '⟩'}</span></span><b>${tr('ide_' + x)}</b><small>${tr('ide_' + x + 'd')}</small></button>`).join(''); }
function onboardView() {
  return `<div class="doc"><div class="banner">${capy({ size: 160, mood: 'wow' })}<div><h1>${tr('tagline')}</h1><p>${tr('intro')}</p></div></div>
<div class="readme"><label class="lbl">${tr('yourName')}</label><input class="inp" id="ob-name" maxlength="30" placeholder="${tr('namePh')}" value="${esc(S.name)}">
<label class="lbl">${tr('yourClass')}</label><input class="inp" id="ob-cls" maxlength="12" placeholder="${tr('classPh')}" value="${esc(S.cls)}">
<h3 style="margin-top:16px">${tr('chooseStage')}</h3><div class="choices">${stageChoices()}</div>
<h3 style="margin-top:16px">${tr('chooseTheme')}</h3><div class="choices">${themeChoices()}</div>
<h3 style="margin-top:16px">${tr('chooseIde')}</h3><div class="choices">${ideChoices()}</div>
<div class="row-btns" style="justify-content:space-between;margin-top:18px"><button class="btn ghost" data-act="teacherstart">${tr('teacherLink')}</button><button class="btn pri" data-act="startapp">${tr('start')}</button></div></div></div>`;
}

/* ===== welcome ===== */
function welcomeView() {
  const C = course(), lv = levelOf(S.xp);
  const tx = S.today.d === todayStr() ? S.today.xp : 0;
  const cols = ['#61dafb', '#e0a52b', '#57965c', '#3574f0', '#a855f7', '#20b2aa', '#ff7ac6', '#8b5cf6', '#d9a441', '#2d9cdb', '#f2994a', '#27ae60', '#9b51e0', '#eb5757', '#56ccf2'];
  let next = null; C.some((ch, ci) => unlocked(ci) && ch.lessons.some((L, li) => { const p = lessonProg(L); if (p.d < p.n) { next = [ci, li]; return true; } }));
  return `<div class="doc welcome">
<div class="banner">${capy({ size: 130 })}<div style="flex:1"><h1>${tr('hello', { name: esc(S.name || 'Kapi') })}</h1><div class="muted">${tr('kapiSays')} ${pick(tr('tips'))}</div>
${next ? `<div class="row-btns"><button class="btn pri" data-act="lesson" data-a="${next[0]}:${next[1]}">▶ ${esc(C[next[0]].lessons[next[1]].title)}</button></div>` : ''}</div>
<div class="ring" style="--p:${Math.min(100, tx * 2)}"><span>${Math.min(tx, 50)}/50</span></div></div>
<div class="statgrid">
 <div class="stat"><div class="l">⭐ ${tr('level')} ${lv.lv}</div><div class="v">${esc(lvTitle(lv.lv))}</div><div class="xpbar" style="width:100%;margin-top:6px"><i style="width:${Math.round(lv.cur / lv.need * 100)}%"></i></div></div>
 <div class="stat"><div class="l">💎 XP</div><div class="v">${S.xp}</div></div>
 <div class="stat"><div class="l">🔥 ${tr('streak')}</div><div class="v">${S.streak.n}</div></div>
 <div class="stat"><div class="l">🏅 ${tr('badges')}</div><div class="v">${Object.keys(S.badges).length}</div></div>
 <div class="stat" title="${esc(tr('appTimeD'))}"><div class="l">🕒 ${tr('appTime')}</div><div class="v" data-cnt="apptime">${fmtDur(appSecNow())}</div></div>
 <div class="stat" title="${esc(tr('appLeavesD'))}"><div class="l">🚪 ${tr('appLeaves')}</div><div class="v" data-cnt="leaves">${S.leaves || 0}</div></div><div class="stat" title="${esc(tr('clipTip'))}"><div class="l">📋 ${tr('clipCnt')}</div><div class="v" data-cnt="clip">${clipHtml()}</div></div><div class="stat" title="${esc(tr('rcTip'))}"><div class="l">🖱️ ${tr('rcCnt')}</div><div class="v" data-cnt="rclick">${rcHtml()}</div></div>
</div>
<div class="quick">
 <button class="qk" data-act="go" data-a="sandbox"><span class="e">🏖️</span><span><b>${tr('sandbox')}</b><small>${tr('sandboxD')}</small></span></button>
 <button class="qk" data-act="go" data-a="profile"><span class="e">🏅</span><span><b>${tr('profile')}</b><small>${tr('profileD')}</small></span></button>
 <button class="qk" data-act="progress"><span class="e">💾</span><span><b>${tr('progress')}</b><small>${tr('progressD')}</small></span></button>
 <button class="qk" data-act="go" data-a="teacher"><span class="e">🧑‍🏫</span><span><b>${tr('teacher')}</b><small>${tr('teacherD')}</small></span></button>
</div>
<div><h2>📁 ${W().ch}</h2><div class="projlist">${C.map((ch, ci) => { const p = chapProg(ch), ul = unlocked(ci);
  return `<button class="proj ${ul ? '' : 'lk'}" data-act="${ul ? 'opench' : 'locked'}" data-a="${ci}"><span class="pi" style="background:${cols[ci % cols.length]}">${ul ? ch.icon[S.theme] : '🔒'}</span><span style="flex:1;min-width:0"><span class="pn">${W().ch} ${ci + 1}: ${esc(chName(ch))}</span><br><span class="pp">~/kapipasta/${projName(ci, ch)} · ${esc(ch.topic)}</span></span><span class="pb"><span class="pbar"><i style="width:${Math.round(p.p * 100)}%"></i></span><small class="muted">${p.d}/${p.n}</small>${chapGradeHtml(ch, true)}</span></button>`; }).join('')}</div></div></div>`;
}

/* ===== lesson ===== */
function lessonView() {
  const C = course(), ch = C[V.ci], L = ch.lessons[V.li], ts = stageTasks(L), lp = lessonProg(L);
  const head = `<div class="crumb">// ${esc(chName(ch))} › ${fname(V.ci, V.li, L)}</div><h1>${ch.icon[S.theme]} ${W().les} ${V.ci + 1}.${V.li + 1}: ${esc(L.title)}</h1>
<div class="lesson-nav"><button class="${V.phase === 'theory' ? 'on' : ''}" data-act="phase" data-a="theory">📖 ${tr('theory')}</button><button class="${V.phase !== 'theory' ? 'on' : ''}" data-act="phase" data-a="tasks">🧩 ${tr('tasks')} (${lp.d}/${lp.n})</button></div>`;
  if (V.phase === 'theory') {
    const exs = L.ex.filter(e => !e.lvl || e.lvl <= S.stage);
    let h = `<div class="readme">${L.theory}</div>`;
    if (L.more) h += S.stage >= 2 ? `<div class="readme more"><b>${tr('more')}</b>${L.more}</div>` : `<details class="readme more"><summary>${tr('more')}</summary>${L.more}</details>`;
    exs.forEach((ex, i) => {
      const k = 'ex' + i;
      h += `<h3>🧪 ${tr('example')} ${i + 1}</h3>`;
      h += filesBlock(L.id + '-' + k, ex.files, { run: 'runex', runArg: i, right: `<button class="btn sm ghost" data-act="tryex" data-a="${i}" title="${esc(tr('tryIt'))}">✏️</button><button class="btn sm" data-act="runex" data-a="${i}" style="color:var(--ok)">▶ ${S.lang === 'pl' ? 'Uruchom' : 'Run'}</button>` });
      h += `<div id="exout-${i}">${V.ans[k] ? outPanel(k, ex.kind, ex.files) : ''}</div>`;
      if (ex.scene) h += `<div class="scene-head"><i class="cpy"></i> Kapi Preview</div>` + renderScene(ex.scene, ex);
    });
    h += `<div class="row-btns"><button class="btn pri" data-act="phase" data-a="tasks">${tr('toTasks', { n: ts.length })}</button></div>`;
    return `<div class="doc">${head}${h}</div>`;
  }
  if (V.phase === 'done') return `<div class="doc">${head}${doneView(L)}</div>`;
  if (V.ti >= ts.length || V.ti < 0) V.ti = 0;
  const t = ts[V.ti];
  const dots = ts.map((x, i) => { const d = S.done[x.id]; return `<i class="${d && d.ok ? 'ok' : d && d.tries ? 'fail' : ''} ${i === V.ti ? 'cur' : ''}" data-act="gotask" data-a="${i}" title="${i + 1}"></i>`; }).join('');
  return `<div class="doc">${head}<div class="tprog">${dots}</div>${taskView(t, ts)}</div>`;
}
const TICO = t => ({ quiz: '❓', fill: '✍️', bug: '🐞', code: t.look ? '🎯' : t.kind === 'api' ? '📮' : isUiTask(t) ? '⚛️' : '💻' }[t.t]);
function typeChip(t) { return `<span class="chip acc">${TICO(t)} ${t.t === 'quiz' && t.out ? tr('t_quiz') : t.t === 'quiz' && t.outui ? tr('t_quizUi') : t.t === 'quiz' ? tr('t_quizGen') : t.t === 'code' && t.look ? tr('t_look') : t.t === 'code' && t.kind === 'api' ? tr('t_api') : t.t === 'code' && isUiTask(t) ? tr('t_ui') : tr('t_' + t.t)}</span>`; }
function seeded(id) { let h = 2166136261; for (const c of id) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return () => { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; }; }
function editorHtml(id, code, minLines = 8, lang) {
  const nl = Math.max(minLines, code.split('\n').length + 1);
  return `<div class="ed-wrap"><div class="gutter" id="${id}g">${Array.from({ length: nl }, (_, i) => `<div>${i + 1}</div>`).join('')}</div><textarea class="ed" id="${id}" data-lang="${lang || 'js'}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" rows="${nl}">${esc(code)}</textarea></div>${keysBar(lang)}`;
}
function displayName(t) { return t.file || defName(t.kind); }
function taskFiles(t, which) { const v = which === 'start' ? t.start : which; return fileMap({ kind: t.kind, file: t.file, files: {} }, v); }
function curFiles(t) { const d = S.drafts[t.id]; if (d && typeof d === 'object') return Object.assign({}, d); if (typeof d === 'string') return { [displayName(t)]: d }; return taskFiles(t, 'start'); }
function taskView(t, ts) {
  const A = V.ans[t.id] || (V.ans[t.id] = {});
  const done = S.done[t.id] && S.done[t.id].ok;
  let h = `<div class="task"><div class="qh">${typeChip(t)}<span class="chip">${tr('q', { i: V.ti + 1, n: ts.length })}</span><span class="chip">${'●'.repeat(t.l)}${'○'.repeat(3 - t.l)}</span>${done ? `<span class="chip" style="color:var(--ok)">✔</span>${taskSec(t.id) ? `<span class="chip" title="${esc(tr('timeSpent'))}">⏱ ${fmtDur(taskSec(t.id))}</span>` : ''}` : `<span class="chip ttimer" id="ttimer" data-id="${t.id}" title="${esc(tr('timeLive'))}">⏱ ${fmtDur(liveSec(t.id))}</span>${awayOf(t.id).n ? `<span class="chip" id="tawaychip" title="${esc(tr('awayLive'))}">👀 ${awayOf(t.id).n}</span>` : ''}`}</div><div class="qt">${t.q}</div>`;
  if (t.t === 'quiz') {
    if (t.code) h += typeof t.code === 'object' ? filesBlock(t.id, t.code) : codeBlock(t.code, { title: displayName(t) });
    const rnd = seeded(t.id), order = t.opts.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const multi = t.opts.some(o => String(o).includes('\n'));
    h += `<div class="opts ${multi ? 'mono' : ''}">${order.map((oi, k) => { const cls = (A.right || done) && isRightOpt(t, oi) ? 'right' : (A.wrong || []).includes(oi) ? 'wrong' : '';
      return `<button class="opt ${cls}" data-act="quiz" data-a="${oi}" ${A.right ? 'disabled' : ''}><span class="lt">${'ABCD'[k]}</span>${multi ? `<pre>${esc(t.opts[oi])}</pre>` : esc(t.opts[oi])}</button>`; }).join('')}</div>`;
  } else if (t.t === 'fill') {
    const src = typeof t.code === 'string' ? t.code : t.code[Object.keys(t.code)[0]];
    const fn = typeof t.code === 'string' ? displayName(t) : Object.keys(t.code)[0];
    const parts = src.split('___'); let html = '';
    parts.forEach((p, i) => { html += hl(p, langOf(fn)); if (i < parts.length - 1) { const v = A.vals ? A.vals[i] : ''; const w = Math.max(3, (t.answ || [])[i] || 3) + 1;
      html += `<input class="blank ${A.res ? (A.res[i] ? 'okb' : 'badb') : ''}" data-blank="${i}" style="width:${w + 1}ch" value="${esc(v || '')}" autocapitalize="off" autocomplete="off" spellcheck="false" ${A.right ? 'disabled' : ''}>`; } });
    const lines = html.split('\n');
    if (typeof t.code === 'object' && Object.keys(t.code).length > 1) { const rest = Object.assign({}, t.code); delete rest[fn]; h += filesBlock(t.id + '-ctx', rest); }
    h += `<div class="code"><div class="code-head">${fileIco(fn)} <span>${esc(fn)}</span></div><div class="code-body"><div class="gutter">${lines.map((_, i) => `<div>${i + 1}</div>`).join('')}</div><div class="lines">${lines.map(l => `<div class="ln">${l || ' '}</div>`).join('')}</div></div></div>`;
    if (!A.right) h += `<div class="row-btns"><button class="btn pri" data-act="checkfill">${tr('check')}</button>${(S.done[t.id] && S.done[t.id].tries >= 2) ? `<button class="btn ghost" data-act="revealfill">${tr('showAns')}</button>` : ''}</div>`;
  } else if (t.t === 'bug') {
    if (t.err) h += `<div class="pybox e">${{ ts: tr('tsTalks'), react: tr('reactTalks'), syntax: tr('compTalks'), warn: tr('warnTalks') }[t.ekind] || tr('exTalks')}<br><code>${esc(noLine(t.err))}</code></div>`;
    else h += `<div class="pybox l">${tr('logicBug')}${t.got !== undefined && t.got !== '' ? `<br>${isUiTask(t) ? tr('shows') : tr('prints')} <code>${esc(t.got).replace(/\n/g, ' ⏎ ')}</code>` : ''}</div>`;
    h += `<div class="muted" style="font-size:13px">${tr('clickLine')}</div>`;
    const bf = typeof t.code === 'string' ? displayName(t) : (t.bugfile || Object.keys(t.code)[0]);
    const src = typeof t.code === 'string' ? t.code : t.code[bf];
    if (typeof t.code === 'object' && Object.keys(t.code).length > 1) { const rest = Object.assign({}, t.code); delete rest[bf]; h += filesBlock(t.id + '-ctx', rest); }
    h += codeBlock(src, { title: bf, cls: 'bug' }).replace(/<div class="ln" data-ln="(\d+)">/g, (m, n) => `<div class="ln ${A.right && Seal.h(t.id, +n) === t.lh ? 'right' : (A.wrong || []).includes(+n) ? 'wrong' : ''}" data-ln="${n}" data-act="${A.right ? '' : 'bugline'}" data-a="${n}">`);
  } else if (t.t === 'code') {
    const files = curFiles(t); const names = Object.keys(files);
    const cur = A.ftab && files[A.ftab] !== undefined ? A.ftab : names[0]; A.ftab = cur;
    if (t.look) h += `<div class="look"><div class="look-h">🎯 ${tr('lookTarget')}</div><iframe class="look-frame" id="look-${t.id}" title="target"></iframe></div>`;
    h += `<div class="code">${names.length > 1 ? fileTabs('task', files, cur) : ''}<div class="code-head">${fileIco(cur)} <span>${esc(cur)}</span><span class="sp"></span>${['next', 'full', 'api', 'react', 'ts', 'node', 'tsnode'].includes(t.kind) ? `<button class="btn sm ghost" data-act="tnewfile" title="${tr('newFile')}">＋ ${tr('newFile')}</button>${!(cur in taskFiles(t, 'start')) ? `<button class="btn sm ghost" data-act="tdelfile" title="${tr('delFile')}">🗑</button>` : ''}` : ''}<button class="btn sm ghost" data-act="resetcode">${tr('reset')}</button></div>${editorHtml('ed', files[cur], 8, langOf(cur))}</div>`;
    h += `<div class="row-btns"><button class="btn" data-act="runcode" style="color:var(--ok)">${tr('run')}</button><button class="btn pri" data-act="checkcode" ${A.busy ? 'disabled' : ''}>${A.busy ? '⏳ ' + tr('checking') : tr('check')}</button>${t.hint ? `<button class="btn ghost" data-act="hint">${tr('hint')}</button>` : ''}${((S.done[t.id] && S.done[t.id].tries >= 2) || done) ? `<button class="btn ghost" data-act="showsol">${tr('showSol')}</button>` : ''}</div>`;
    if (A.hint) h += `<div class="pybox l">💡 ${t.hint}</div>`;
    if (A.sol) { const sol = sec(t).sol; const sf = fileMap(t, sol); h += `<h3>${tr('solution')}</h3>` + filesBlock(t.id + '-sol', sf); }
    if (A.run) h += `<div id="taskrun">${outPanel('task', t.kind, files, { task: t })}</div>`;
    if (A.tests) h += `<div class="tests">${A.tests.map((r, i) => `<div class="trow ${r.ok ? 'okt' : 'badt'}">${r.ok ? '✅' : '❌'} ${A.tests.length > 1 || r.o !== undefined ? tr('test', { i: i + 1 }) + ' ' : ''}${r.ok ? tr('testOk') : ''}${r.ok ? '' : r.err ? `<pre class="err" style="color:var(--bad)">${esc(r.err)}</pre>${errHint(r.e)}` : r.msg ? `<pre>${esc(r.msg)}</pre>` : `<pre>${tr('expected')}:\n${esc(r.o)}\n${tr('got')}:\n${esc(r.got) || tr('noOut')}</pre>`}</div>`).join('')}</div>`;
  }
  if (A.right || (done && A.showDone)) h += feedback(t, A);
  else if (A.badMsg) h += `<div class="fb badf"><div class="big">🙈 ${A.badMsg}</div>${tr('retry')}</div>`;
  if (done && !A.right) h += `<div class="row-btns"><button class="btn pri" data-act="nexttask">${V.ti === ts.length - 1 ? tr('finish') : tr('next')}</button></div>`;
  return h + '</div>';
}
function feedback(t, A) {
  return `<div class="fb good"><div class="big">🎉 ${A.praise || ''} ${A.xp ? `<span class="xpfly">+${A.xp} XP</span>` : ''}</div>${sec(t).why ? `<div><b>${tr('why')}</b> ${sec(t).why}</div>` : ''}${t.t === 'bug' && sec(t).fix ? `<div style="margin-top:6px"><b>${tr('fixIs')}</b> <code>${esc(sec(t).fix)}</code></div>` : ''}
<div class="row-btns"><button class="btn pri" data-act="nexttask">${V.ti === stageTasks(course()[V.ci].lessons[V.li]).length - 1 ? tr('finish') : tr('next')}</button></div></div>`;
}
function keysBar(lang) { const k = lang === 'css' ? ['⇥', '{', '}', ':', ';', '#', '.', '-'] : ['⇥', '{', '}', '(', ')', '<', '>', '/', '=', '"', "'", '`', '[', ']', ';', '.', '=>', '$']; return `<div class="keys">${k.map(x => `<button data-key="${esc(x)}">${esc(x)}</button>`).join('')}</div>`; }
function doneView(L) {
  const ts = stageTasks(L); const st = starsFor(ts, S.done), first = st.first, stars = st.stars, perfect = st.perfect;
  const secs = ts.reduce((a, t) => a + taskSec(t.id), 0);
  const C = course(); let nxt = null;
  if (V.li + 1 < C[V.ci].lessons.length) nxt = [V.ci, V.li + 1]; else if (V.ci + 1 < C.length && unlocked(V.ci + 1)) nxt = [V.ci + 1, 0];
  const full = Math.floor(stars), half = stars - full >= 0.5;
  return `<div class="task" style="text-align:center">${capy({ size: 170, mood: 'wow' })}<h1>${tr('done')}</h1><div style="font-size:42px;letter-spacing:4px">${starRow(st.grade)}${perfect ? perfectIco(true) : ''}</div><p style="font-weight:700;margin:4px 0">📝 ${tr('grade')}: ${st.grade}</p>${perfect ? `<p style="font-weight:700;margin:4px 0">🎓 ${tr('perfectTip')}</p>` : ''}
<p class="muted">${tr('accuracy')}: ${first}/${ts.length} · ⏱ ${tr('timeSpent')}: ${fmtDur(secs)}</p>${!perfect ? `<p class="muted" style="font-size:13px">${tr('starsHow')}</p>` : ''}<div class="row-btns" style="justify-content:center">${nxt ? `<button class="btn pri" data-act="lesson" data-a="${nxt[0]}:${nxt[1]}">${tr('nextLesson')}</button>` : ''}<button class="btn" data-act="go" data-a="welcome">${tr('backMap')}</button><button class="btn ghost" data-act="gotask" data-a="0">${tr('again')}</button></div></div>`;
  void full; void half;
}
function finishLesson() {
  const L = course()[V.ci].lessons[V.li], ts = stageTasks(L);
  if (ts.every(t => S.done[t.id] && S.done[t.id].ok)) { const stars = starsFor(ts, S.done).stars; S.stars[L.id] = Math.max(S.stars[L.id] || 0, stars); checkBadges(); save(); V.phase = 'done'; confetti(); beep('lvl'); kapiSay(pick(tr(starsFor(ts, S.done).perfect ? 'correct' : 'lessonDone')), 'wow'); }
  else { V.ti = firstUndone(L); }
  renderMain(); scrollTop();
}

/* ===== sandbox ===== */
const SB_TPL = {
  node: { kind: 'node', files: () => ({ 'index.js': tr('sbNode') }) },
  react: { kind: 'react', files: () => ({ 'App.jsx': tr('sbReact'), 'App.css': '.card {\n  border: 2px solid #61dafb;\n  border-radius: 12px;\n  padding: 12px;\n  max-width: 260px;\n}\n' }) },
  api: { kind: 'api', files: () => ({ 'server.js': tr('sbApi') }) },
  next: { kind: 'next', files: () => ({ 'app/layout.jsx': `export const metadata = { title: 'Kapi Next' };\n\nexport default function RootLayout({ children }) {\n  return (\n    <html lang="pl">\n      <body>\n        <nav><a href="/">Start</a> | <a href="/about">O mnie</a></nav>\n        {children}\n      </body>\n    </html>\n  );\n}\n`, 'app/page.jsx': `export default function Home() {\n  return <h1>Cześć z Next.js! 🦫</h1>;\n}\n`, 'app/about/page.jsx': `export default function About() {\n  return <p>Kapi uczy się routingu plikowego.</p>;\n}\n` }) }
};
let SB = { mode: 'node', files: null, ftab: null, run: false };
function sandboxView() {
  if (!SB.files) SB.files = SB_TPL[SB.mode].files();
  const seg = `<div class="seg big">${[['node', '⬢ Node.js'], ['react', '⚛ React'], ['api', '📮 Express API'], ['next', '▲ Next.js']].map(([k, n]) => `<button class="${SB.mode === k ? 'on' : ''}" data-act="sbmode" data-a="${k}">${n}</button>`).join('')}</div>`;
  const cur = SB.ftab && SB.files[SB.ftab] !== undefined ? SB.ftab : Object.keys(SB.files)[0]; SB.ftab = cur;
  return `<div class="doc"><div class="crumb">// playground</div><h1>🏖️ ${tr('sbTitle')}</h1>${seg}
<div class="code">${fileTabs('sb', SB.files, cur)}<div class="code-head">${fileIco(cur)} <span>${esc(cur)}</span><span class="sp"></span><button class="btn sm ghost" data-act="sbnewfile">＋ ${tr('newFile')}</button><button class="btn sm ghost" data-act="sbreset">↺</button><button class="btn sm" data-act="sbrun" style="color:var(--ok)">${tr('run')}</button></div>${editorHtml('ed', SB.files[cur], 14, langOf(cur))}</div>
<div class="row-btns"><button class="btn pri" data-act="sbrun">${tr('run')}</button></div><div id="sbrun">${SB.run ? outPanel('sb', SB_TPL[SB.mode].kind, SB.files, { postman: SB.mode === 'api' }) : ''}</div></div>`;
}

/* ===== profile ===== */
function profileView() {
  const st = statsOf(S), lv = levelOf(S.xp), total = course().reduce((a, ch) => a + chapProg(ch).n, 0);
  const list = BADGES.map(b => ({ ico: b.ico, n: b[S.lang][0], d: b[S.lang][1], ok: !!S.badges[b.id] }));
  course().forEach(ch => list.push({ ico: ch.icon[S.theme], n: chName(ch), d: '100% ' + W().ch, ok: !!S.badges['ch_' + ch.id] }));
  return `<div class="doc"><div class="crumb">// BADGES.md</div><div class="banner">${capy({ size: 120 })}<div><h1>${esc(S.name)}</h1><div class="muted">${S.cls ? esc(S.cls) + ' · ' : ''}${tr('st' + S.stage)} · ${tr('level')} ${lv.lv} ${esc(lvTitle(lv.lv))}</div></div></div>
<h2>📊 ${tr('stats')}</h2><div class="statgrid"><div class="stat"><div class="l">💎 XP</div><div class="v">${S.xp}</div></div><div class="stat"><div class="l">✅ ${tr('tasksDone')}</div><div class="v">${st.okCount}/${total}</div></div>
<div class="stat"><div class="l">🎯 ${tr('accuracy')}</div><div class="v">${st.okCount ? Math.round(st.first / st.okCount * 100) : 0}%</div></div><div class="stat"><div class="l">🔥 ${tr('bestCombo')}</div><div class="v">${S.bestCombo}</div></div>
<div class="stat"><div class="l">📅 ${tr('streak')}</div><div class="v">${S.streak.n}</div></div><div class="stat"><div class="l">👀 ${tr('awayCount')}</div><div class="v" data-cnt="away">${Object.values(S.away || {}).reduce((x, a) => x + a.n, 0)}</div></div><div class="stat"><div class="l">⏱ ${tr('timeSpent')}</div><div class="v">${fmtDur(Object.keys(S.done).filter(id => S.done[id].ok).reduce((x, id) => x + taskSec(id), 0))}</div></div><div class="stat"><div class="l">▶ ${tr('codeRuns')}</div><div class="v">${S.codeRuns}</div></div></div>
<div class="statgrid" style="margin-top:10px"><div class="stat"><div class="l">🕒 ${tr('appTime')}</div><div class="v" data-cnt="apptime">${fmtDur(appSecNow())}</div></div><div class="stat"><div class="l">🚪 ${tr('appLeaves')}</div><div class="v"><span data-cnt="leaves">${S.leaves || 0}</span>${S.leaveMs ? ` <small class="muted">(${fmtDur(S.leaveMs / 1000)})</small>` : ''}</div></div><div class="stat" title="${esc(tr('clipTip'))}"><div class="l">📋 ${tr('clipCnt')}</div><div class="v" data-cnt="clip">${clipHtml()}</div></div><div class="stat" title="${esc(tr('rcTip'))}"><div class="l">🖱️ ${tr('rcCnt')}</div><div class="v" data-cnt="rclick">${rcHtml()}</div></div></div>
<p class="muted" style="font-size:12px">ℹ️ ${tr('awayInfo')}</p><h2>📝 ${tr('chapGrades')}</h2>${S.grades ? `<p class="muted" style="font-size:12px">📝 ${tr('gradesFromCode', { list: [2, 3, 4, 5, 6].map(g => `${g}: ${Math.round(S.grades[g - 1] * 100)}%`).join(' · ') })}</p>` : ''}<div class="grades">${course().map((ch, i) => `<div><span>${ch.icon[S.theme]} ${i + 1}. ${esc(chName(ch))}</span>${chapGradeHtml(ch, true) || '<span class="muted">—</span>'}</div>`).join('')}</div><h2>🏅 ${tr('badges')}</h2><div class="badges">${list.map(b => `<div class="badge ${b.ok ? '' : 'off'}"><div class="bi">${b.ico}</div><b>${esc(b.n)}</b><small>${esc(b.d)}</small></div>`).join('')}</div>
<div class="row-btns" style="margin-top:18px"><button class="btn pri" data-act="progress">💾 ${tr('progress')}</button><button class=\"btn\" style=\"color:var(--bad)\" data-act=\"resetall\">🗑️ ${tr('resetProg')}</button></div></div>`;
}

/* ===== modal ===== */
function modal(html, cls = '') { closeModal(); const o = document.createElement('div'); o.className = 'ov'; o.id = 'ov'; o.innerHTML = `<div class="modal ${cls}">${html}</div>`; o.addEventListener('click', e => { if (e.target === o) closeModal(); }); document.body.appendChild(o); }
function closeModal() { const o = document.getElementById('ov'); if (o) o.remove(); }
function confirmBox(msg, onYes) { modal(`<div class="mb">${capy({ size: 80, mood: 'think' })}<p>${msg}</p></div><div class="mf"><button class="btn" data-act="close">${tr('no')}</button><button class="btn pri" id="yesbtn">${tr('yes')}</button></div>`); document.getElementById('yesbtn').onclick = () => { closeModal(); onYes(); }; }
let SETTAB = 'look';
function settingsModal() {
  const secs = {
    look: `<h3>${tr('chooseTheme')}</h3><div class="choices">${themeChoices()}</div><h3 style="margin-top:14px">${tr('chooseIde')}</h3><div class="choices">${ideChoices()}</div>
      <div class="switch"><span>${tr('sound')}</span><input type="checkbox" data-set="sound" ${S.sound ? 'checked' : ''}></div>`,
    learn: `<label class="lbl">${tr('yourName')}</label><input class="inp" data-set="name" value="${esc(S.name)}" maxlength="30"><label class="lbl">${tr('yourClass')}</label><input class="inp" data-set="cls" value="${esc(S.cls)}" maxlength="12">
      <h3 style="margin-top:14px">${tr('chooseStage')}</h3><div class="choices">${stageChoices()}</div>
      <h3 style="margin-top:14px">🔓 ${tr('unlockCode')}</h3><p class="muted" style="font-size:13px">${tr('unlockCodeD')}</p>
      <div class="row-btns"><input class="inp" id="ucode" placeholder="KAPI-…" style="max-width:260px;text-transform:uppercase" autocomplete="off"><button class="btn pri" data-act="unlockcode">${tr('apply')}</button></div>
      ${(S.unlockedCh || []).length ? `<p class="muted" style="font-size:13px">${tr('unlockNow')}: ${course().filter(ch => S.unlockedCh.includes(ch.id)).map(ch => esc(chName(ch))).join(', ')}</p>` : ''}${S.grades ? `<p class="muted" style="font-size:13px">📝 ${tr('gradesFromCode', { list: [2, 3, 4, 5, 6].map(g => `${g}: ${Math.round(S.grades[g - 1] * 100)}%`).join(' · ') })}</p>` : ''}`,
    prog: `<div class="row-btns"><button class="btn pri" data-act="progress">💾 ${tr('progress')}</button></div><div class="row-btns"><button class="btn" style="color:var(--bad)" data-act="resetall">🗑️ ${tr('resetProg')}</button></div>`
  };
  modal(`<div class="mh">⚙️ ${tr('settings')}<button class="btn sm ghost" data-act="close">✕</button></div><div class="settings"><nav>${[['look', '🎨 ' + tr('look')], ['learn', '🎓 ' + tr('chooseStage')], ['prog', '💾 ' + tr('progress')]].map(([k, n]) => `<button class="${SETTAB === k ? 'on' : ''}" data-act="settab" data-a="${k}">${n}</button>`).join('')}</nav><section>${secs[SETTAB]}</section></div><div class="mf"><button class="btn pri" data-act="close">${tr('close')}</button></div>`, 'wide');
}

/* ===== events ===== */
document.addEventListener('click', async e => {
  const kb = e.target.closest('[data-key]');
  if (kb && kb.tagName === 'BUTTON') { const ed = document.getElementById('ed'); if (ed) { const k = kb.dataset.key === '⇥' ? '  ' : kb.dataset.key; insertAt(ed, k); } return; }
  const pb = e.target.closest('[data-play]'); if (pb) { playScene(pb.dataset.play); return; }
  const rb = e.target.closest('[data-reset]'); if (rb) { resetScene(rb.dataset.reset); return; }
  const el = e.target.closest('[data-act]'); if (!el || !el.dataset.act) { if (V.drawer && !e.target.closest('#proj')) { V.drawer = false; document.getElementById('proj')?.classList.remove('show'); } return; }
  const act = el.dataset.act, a = el.dataset.a;
  const C = course();
  switch (act) {
    case 'close': closeModal(); render(); break;
    case 'drawer': V.drawer = !V.drawer; document.getElementById('proj')?.classList.toggle('show', V.drawer); e.stopPropagation(); break;
    case 'go': if (a === 'teacher') return openTeacher(); go(a); break;
    case 'lang': S.lang = a; save(); render(); if (document.getElementById('ov')) closeModal(); break;
    case 'mode': S.mode = S.mode === 'dark' ? 'light' : 'dark'; save(); render(); break;
    case 'settings': SETTAB = 'look'; settingsModal(); break;
    case 'settab': SETTAB = a; settingsModal(); break;
    case 'setstage': S.stage = normStage(a); save(); if (S.onboarded) { settingsModal(); render(); } else render(); break;
    case 'settheme': S.theme = a; save(); render(); if (S.onboarded && document.getElementById('ov')) settingsModal(); break;
    case 'setide': S.ide = a; save(); render(); if (S.onboarded && document.getElementById('ov')) settingsModal(); break;
    case 'startapp': S.name = (document.getElementById('ob-name').value || '').trim() || 'Kapi'; S.cls = (document.getElementById('ob-cls').value || '').trim(); S.onboarded = true; S.created = Date.now(); touchStreak(); save(); confetti(); render(); kapiSay(tr('hello', { name: esc(S.name) }) + ' <i class="cpy"></i>'); break;
    case 'teacherstart': S.onboarded = true; save(); openTeacher(); break;
    case 'fold': V.open[a] = !V.open[a]; document.getElementById('proj').innerHTML = treeHtml(); break;
    case 'locked': beep('bad'); kapiSay('🔒 ' + tr('locked'), 'sad'); break;
    case 'unlockcode': { const v = (document.getElementById('ucode') || {}).value; if (applyUnlockCode(v)) settingsModal(); break; }
    case 'opench': { const ci = +a; V.open[C[ci].id] = true; const L = C[ci].lessons; let li = L.findIndex(x => { const p = lessonProg(x); return p.d < p.n; }); openLesson(ci, li < 0 ? 0 : li); break; }
    case 'lesson': { const [ci, li] = a.split(':').map(Number); if (!unlocked(ci)) { kapiSay('🔒 ' + tr('locked'), 'sad'); break; } openLesson(ci, li); break; }
    case 'closetab': e.stopPropagation(); V.tabs = V.tabs.filter(x => x !== a); if (V.view === 'lesson' && a === V.ci + ':' + V.li) V.view = 'welcome'; render(); break;
    case 'phase': V.phase = a; if (a === 'tasks') V.ti = firstUndone(C[V.ci].lessons[V.li]); renderMain(); scrollTop(); break;
    case 'gotask': V.phase = 'tasks'; V.ti = +a; renderMain(); break;
    case 'ftab': {
      const [key, f] = a.split('|');
      if (key === 'sb') { syncEditor(); SB.ftab = f; renderMain(); break; }
      if (key === 'task') { syncEditor(); const t = curTask(); V.ans[t.id].ftab = f; renderMain(); break; }
      V.ftab[key] = f; renderMain(); break;
    }
    case 'runex': case 'runcur': {
      if (V.view === 'sandbox') return sbRun();
      if (V.view === 'lesson' && V.phase !== 'theory') { if (document.getElementById('ed')) return codeRun(); return; }
      if (V.view !== 'lesson') { go('sandbox'); return; }
      const L = C[V.ci].lessons[V.li]; const exs = L.ex.filter(x => !x.lvl || x.lvl <= S.stage); const i = act === 'runcur' ? 0 : +a; const ex = exs[i]; if (!ex) return;
      const k = 'ex' + i; V.ans[k] = true;
      document.getElementById('exout-' + i).innerHTML = outPanel(k, ex.kind, ex.files);
      startRun(k, ex.kind, ex.files, { task: ex }); beep('click');
      break; }
    case 'runstop': stopRun(a); { const st = document.getElementById('rst-' + a); if (st) st.innerHTML = `<span class="chip">${tr('stopped')}</span>`; } break;
    case 'runagain': { const r = RUNS[a]; const info = r ? { kind: r.kind, files: r.files, task: r.task } : null; if (info) startRun(a, info.kind, info.files, { task: info.task }); else if (a === 'task') codeRun(); else if (a === 'sb') sbRun(); break; }
    case 'pvgo': { const r = RUNS[a]; const v = (document.getElementById('url-' + a) || {}).value || '/'; if (r && r.sess) { if (r.sess.go) r.sess.go(v); else { r.sess.navigate(v); r.sess.reload(); } } break; }
    case 'pvback': { const r = RUNS[a]; if (r && r.sess && r.sess.history) { try { r.sess.history().back(); } catch (x) { } if (r.sess.go && r.sess._stack && r.sess._stack.length > 1) { r.sess._stack.pop(); r.sess.go(r.sess._stack[r.sess._stack.length - 1], true); } } break; }
    case 'pmsend': pmSend(a); break;
    case 'pmtab': { const [k, tb] = a.split('|'); PM[k].tab = tb; refreshPm(k); break; }
    case 'tryex': { const L = C[V.ci].lessons[V.li]; const ex = L.ex.filter(x => !x.lvl || x.lvl <= S.stage)[+a]; SB.mode = { react: 'react', ts: 'react', next: 'next', api: 'api', full: 'react' }[ex.kind] || (/listen\s*\(/.test(Object.values(ex.files).join('')) ? 'api' : 'node'); SB.files = Object.assign({}, ex.files); SB.ftab = Object.keys(ex.files)[0]; SB.run = false; go('sandbox'); break; }
    case 'quiz': quizAnswer(+a); break;
    case 'checkfill': fillCheck(); break;
    case 'revealfill': { const t = curTask(); reveal(t); const A = V.ans[t.id]; A.vals = sec(t).ans.map(x => x[0]); A.res = null; renderMain(); break; }
    case 'bugline': bugAnswer(+a); break;
    case 'runcode': codeRun(); break;
    case 'checkcode': codeCheck(); break;
    case 'hint': V.ans[curTask().id].hint = true; renderMain(); break;
    case 'showsol': { const t = curTask(); if (!(S.done[t.id] && S.done[t.id].ok)) reveal(t); V.ans[t.id].sol = true; renderMain(); break; }
    case 'tnewfile': { const t = curTask(); if (!t) break; const n = (prompt(tr('newFileQ'), t.kind === 'next' ? 'app/o-nas/page.jsx' : 'components/Card.jsx') || '').trim(); if (!n) break; if (!/^[\w./\[\]()@-]+\.(jsx?|tsx?|css|json|env)$|^\.env$/.test(n) || n.includes('..')) { toast('⚠️ ' + esc(n)); break; } syncEditor(); const f = curFiles(t); if (!(n in f)) f[n] = /page\.(jsx|tsx)$/.test(n) ? `export default function Page() {\n  return <h1>Nowa strona</h1>;\n}\n` : /\.(jsx|tsx)$/.test(n) ? `export default function Component() {\n  return <div></div>;\n}\n` : ''; S.drafts[t.id] = f; V.ans[t.id] = V.ans[t.id] || {}; V.ans[t.id].ftab = n; save(); renderMain(); break; }
    case 'tdelfile': { const t = curTask(); if (!t) break; syncEditor(); const f = curFiles(t); const cur = V.ans[t.id].ftab; if (cur && !(cur in taskFiles(t, 'start')) && confirm(tr('delFileQ', { f: cur }))) { delete f[cur]; S.drafts[t.id] = f; V.ans[t.id].ftab = null; save(); renderMain(); } break; }
    case 'resetcode': { const t = curTask(); delete S.drafts[t.id]; save(); V.ans[t.id].ftab = null; renderMain(); break; }
    case 'nexttask': { const ts = stageTasks(C[V.ci].lessons[V.li]); if (V.ti < ts.length - 1) { V.ti++; renderMain(); scrollToTask(); } else finishLesson(); break; }
    case 'sbrun': sbRun(); break;
    case 'sbmode': syncEditor(); SB.mode = a; SB.files = null; SB.ftab = null; SB.run = false; renderMain(); break;
    case 'sbreset': SB.files = null; SB.ftab = null; SB.run = false; renderMain(); break;
    case 'sbnewfile': { const n = prompt(tr('newFileQ'), 'components/Card.jsx'); if (n && /^[\w./-]+\.(jsx?|tsx?|css|json|env)$|^\.env$/.test(n.trim())) { syncEditor(); SB.files[n.trim()] = n.endsWith('.jsx') ? `export default function Card() {\n  return <div>Karta</div>;\n}\n` : ''; SB.ftab = n.trim(); renderMain(); } break; }
    case 'progress': progressModal(); break;
    case 'resetall': confirmBox(tr('resetQ'), () => { APP.since = 0; APP.out = 0; const keep = { lang: S.lang, mode: S.mode, theme: S.theme, ide: S.ide }; S = Object.assign(JSON.parse(JSON.stringify(DEF)), keep); window.S = S; save(); V.view = 'welcome'; V.tabs = []; render(); }); break;
    case 'copy': copyText(el.dataset.src ? document.getElementById(el.dataset.src).textContent : ''); el.textContent = '✔ ' + tr('copied'); break;
    case 'dl': downloadProgress(); break;
    case 'pickfile': document.getElementById(a).click(); break;
    case 'impcode': importStudentText(document.getElementById('impta').value); break;
    default: if (typeof teacherAct === 'function') teacherAct(act, a, el);
  }
});
document.addEventListener('change', e => {
  const s = e.target.dataset.set;
  if (s) { S[s] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; save(); if (s !== 'name' && s !== 'cls') render(); return; }
  if (e.target.id === 'impfile' && e.target.files[0]) e.target.files[0].text().then(importStudentText);
  if (e.target.id === 'tfile') teacherFiles(e.target.files);
});
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('dbv')) V.dbOpen = e.target.open; }, true);
function syncEditor() {
  const ed = document.getElementById('ed'); if (!ed) return;
  if (V.view === 'sandbox') { SB.files[SB.ftab] = ed.value; return; }
  const t = curTask(); if (!t || t.t !== 'code') return;
  const f = curFiles(t); f[V.ans[t.id].ftab || Object.keys(f)[0]] = ed.value; S.drafts[t.id] = f;
  saveSoon();
}
document.addEventListener('input', e => {
  if (e.target.id === 'ob-name') S.name = e.target.value;
  if (e.target.id === 'ob-cls') S.cls = e.target.value;
  if (e.target.id === 'ed') {
    syncEditor();
    const v = e.target.value; const g = document.getElementById('edg'); const n = Math.max(8, v.split('\n').length + 1);
    if (g && g.children.length !== n) g.innerHTML = Array.from({ length: n }, (_, i) => `<div>${i + 1}</div>`).join(''); e.target.rows = n;
  }
  if (e.target.classList.contains('blank')) { const t = curTask(); const A = V.ans[t.id]; A.vals = A.vals || []; A.vals[+e.target.dataset.blank] = e.target.value; e.target.classList.remove('okb', 'badb'); }
});
document.addEventListener('keydown', e => {
  if (e.target.id === 'ed') {
    const ed = e.target;
    if (e.key === 'Tab') { e.preventDefault(); insertAt(ed, '  '); }
    else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); V.view === 'sandbox' ? sbRun() : codeRun(); }
    else if (e.key === 'Enter') {
      const pos = ed.selectionStart, before = ed.value.slice(0, pos), line = before.split('\n').pop();
      let ind = (line.match(/^\s*/) || [''])[0]; if (/[{([]\s*$/.test(line) || /<[A-Za-z][^>]*[^/]>\s*$/.test(line)) ind += '  ';
      e.preventDefault(); insertAt(ed, '\n' + ind);
    } else if (e.key === '}' || e.key === ')' || e.key === ']') {
      const pos = ed.selectionStart, before = ed.value.slice(0, pos), line = before.split('\n').pop();
      if (/^\s{2,}$/.test(line)) { e.preventDefault(); ed.setRangeText(line.slice(2) + e.key, pos - line.length, pos, 'end'); ed.dispatchEvent(new Event('input', { bubbles: true })); }
    }
  }
  if (e.target.classList && e.target.classList.contains('pv-path') && e.key === 'Enter') { e.preventDefault(); const k = e.target.dataset.key; const r = RUNS[k]; if (r && r.sess) { if (r.sess.go) r.sess.go(e.target.value); else { r.sess.navigate(e.target.value); r.sess.reload(); } } }
  if (e.target.classList && e.target.classList.contains('pm-u') && e.key === 'Enter') { e.preventDefault(); pmSend(e.target.id.slice(4)); }
  if (e.key === 'F5' && S.onboarded) { e.preventDefault(); const r = document.querySelector('[data-act="runcur"]'); if (r) r.click(); else if (V.view === 'lesson' && document.getElementById('ed')) codeRun(); }
  if (e.target.classList && e.target.classList.contains('blank') && e.key === 'Enter') { e.preventDefault(); fillCheck(); }
  if (e.key === 'Escape') closeModal();
});
let saveT; const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(save, 500); };
function insertAt(ed, s) { const a = ed.selectionStart, b = ed.selectionEnd; ed.setRangeText(s, a, b, 'end'); ed.dispatchEvent(new Event('input', { bubbles: true })); ed.focus(); }
/* "find the bug" tasks: the student has to find the line, so the error shown must not give it away */
const noLine = s => String(s)
  .replace(/^[\w./-]+:\d+:\d+\s*\n/, '')                    // App.jsx:6:5 ⏎ SyntaxError…
  .replace(/\n\s*at [^\n]*/g, '')                            // stack: at App (App.jsx:2:14)
  .replace(/([\w./-]+\.[jt]sx?)\(\d+,\d+\)/g, '$1')           // index.ts(2,37): error TS…
  .replace(/\s*\(([\w./-]+), line \d+\)/g, ' ($1)')           // (views.py, line 8)
  .replace(/\s*\(detected at line \d+\)/g, '')
  .replace(/\s*\(line \d+ column \d+\)/g, '')
  .replace(/\s+at position \d+/g, '')
  .replace(/\s+on line \d+/g, '')
  .replace(/,?\s*\bline \d+/gi, '');
function curTask() { if (V.view !== 'lesson') return null; return stageTasks(course()[V.ci].lessons[V.li])[V.ti]; }
function scrollToTask() { const t = document.querySelector('.task'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function afterRender() {
  { const t = V.view === 'lesson' && V.phase === 'tasks' && !document.hidden ? curTask() : null; const id = t ? t.id : null; if (id !== TT.id || !id) timeTick(id); }
  if (V.view === 'lesson' && V.phase === 'theory') { const L = course()[V.ci].lessons[V.li]; const exs = L.ex.filter(x => !x.lvl || x.lvl <= S.stage); exs.forEach((ex, i) => { const k = 'ex' + i; if (V.ans[k]) startRun(k, ex.kind, ex.files, { task: ex }); }); }
  if (V.view === 'sandbox' && SB.run) startRun('sb', SB_TPL[SB.mode].kind, SB.files);
  if (V.view === 'lesson' && V.phase === 'tasks') {
    const t = curTask();
    if (t && t.t === 'code' && V.ans[t.id] && V.ans[t.id].run) startRun('task', t.kind, curFiles(t), { task: t });
    if (t && t.look) { const fr = document.getElementById('look-' + t.id); if (fr) { const d = fr.contentDocument; d.open(); d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${PREVIEW_CSS}${t.css || ''}</style></head><body><div id="root">${t.target}</div></body></html>`); d.close(); } }
  }
}

/* ===== answer handlers ===== */
/* praise depends on how the task went: 'Flawless!' only for the first try, otherwise praise for not giving up */
function praiseFor(t, prev = {}) { const d = S.done[t.id] || {}; return pick(tr(d.first ? 'correct' : (prev.revealed || d.rv) ? 'correctShown' : 'correctRetry')); }
function good(t, A) { const prev = Object.assign({}, S.done[t.id]); A.xp = award(t); A.right = true; A.praise = praiseFor(t, prev); kapiSay(`<b>${A.praise}</b>${A.xp ? ` +${A.xp} XP` : ''}`, 'happy'); if (A.xp) confetti(25); }
function bad(t, A, msg) { fail(t); A.badMsg = msg || pick(tr('wrong')); kapiSay(A.badMsg + (sec(t).why && (S.done[t.id].tries >= 2) ? '<br><small>' + sec(t).why + '</small>' : ''), 'sad'); }
function quizAnswer(oi) { const t = curTask(), A = V.ans[t.id]; if (isRightOpt(t, oi)) { A.badMsg = null; good(t, A); } else { A.wrong = (A.wrong || []).concat(oi); bad(t, A); } renderMain(); }
function fillCheck() {
  const t = curTask(), A = V.ans[t.id];
  document.querySelectorAll('.blank').forEach(b => { A.vals = A.vals || []; A.vals[+b.dataset.blank] = b.value; });
  A.res = t.ansh.map((acc, i) => acc.includes(Seal.h(t.id + '#' + i, Seal.nrm((A.vals || [])[i]))));
  if (A.res.every(Boolean)) { A.badMsg = null; good(t, A); } else bad(t, A);
  renderMain();
}
function bugAnswer(n) { const t = curTask(), A = V.ans[t.id]; if (Seal.h(t.id, n) === t.lh) { A.badMsg = null; good(t, A); } else { A.wrong = (A.wrong || []).concat(n); bad(t, A); } renderMain(); }
/* run the checks of a code task (the same engine as tools/build.js, virtual time) */
async function runChecks(t, files, opts = {}) {
  const S2 = sec(t); const tests = t.tests && t.tests.length ? t.tests : [{}]; const res = [];
  for (const tc of tests) {
    let fl = files; if (tc.append) { const main = tc.to || t.file || defName(t.kind); fl = Object.assign({}, files, { [main]: (files[main] || '') + '\n' + tc.append }); }
    const sess = KR.session({ mode: modeOf(t.kind), test: true, files: Object.assign({}, fl), lang: S.lang, args: tc.args || t.args, env: tc.env || t.env, db: t.db ? new KR.Mongo(JSON.parse(JSON.stringify(t.db))) : undefined, cms: t.cms ? JSON.parse(JSON.stringify(t.cms)) : undefined, mongo: t.mongo, answers: t.answers, storage: t.storage, url: t.url, limit: 4000 });
    try { await sess.start(); } catch (e) { sess.uncaught(e, 'main'); }
    let r = { ok: true, o: tc.o };
    const e0 = sess.errors[0];
    if (e0) r = { ok: false, err: errTextOf(e0), e: e0 };
    else {
      if (tc.o !== undefined) { let got = norm(sess.stdoutText()); if (tc.append) got = got.split('\n').slice(-norm(tc.o).split('\n').length).join('\n'); if (got !== norm(tc.o)) r = { ok: false, o: tc.o, got }; }
      if (r.ok && t.look) { const m = lookCompare(sess, t.target); if (m) r = { ok: false, msg: m }; }
      if (r.ok && S2.check) { const m = await KR.check(sess, S2.check); if (m) r = { ok: false, msg: m }; else if (sess.errors.length) r = { ok: false, err: errTextOf(sess.errors[0]), e: sess.errors[0] }; }
    }
    sess.stop(); res.push(r);
    if (opts.stopOnFail && !r.ok) break;
  }
  return res;
}
function errTextOf(e) { if (e.kind === 'timeout') return '⏱ ' + tr('timeout'); const loc = e.file ? `${e.file}${e.line ? ':' + e.line : ''}` : ''; if (e.kind === 'syntax' && /^TS\d+/.test(e.message)) return `${e.file}(${e.line},${e.col}): error ${e.message}`; return `${e.name}: ${e.message}${loc ? ` (${loc})` : ''}`; }
const LOOK_ATTR = ['type', 'placeholder', 'href', 'src', 'alt', 'class', 'disabled', 'checked', 'value', 'for', 'name'];
const shapeKids = (nodes, f) => { const out = []; let txt = null; for (const c of nodes) { if (c.nodeType === 3) { txt = (txt || '') + c.data; continue; } if (txt !== null) { const x = nws(txt); if (x) out.push(JSON.stringify(x)); txt = null; } const s = f(c); if (s) out.push(s); } if (txt !== null) { const x = nws(txt); if (x) out.push(JSON.stringify(x)); } return out; };
function shapeOf(el) {
  if (el.nodeType === 3) { const x = nws(el.data); return x ? JSON.stringify(x) : ''; }
  if (el.nodeType !== 1) return '';
  const at = LOOK_ATTR.filter(a => el.getAttribute(a) !== null).map(a => `${a}=${JSON.stringify(nws(el.getAttribute(a)))}`);
  const st = el.style && el.style.cssText ? ` style=${JSON.stringify(el.style.cssText)}` : '';
  return `<${el.localName}${at.length ? ' ' + at.join(' ') : ''}${st}>${shapeKids(el.childNodes, shapeOf).join('')}</${el.localName}>`;
}
function lookCompare(sess, target) {
  const root = sess.document.getElementById('root');
  const doc = new KR.dom.Document(); const r = doc.createElement('div'); r.innerHTML = target;
  const a = shapeKids(root.childNodes, shapeOf), b = shapeKids(r.childNodes, shapeOf);
  if (a.join('') === b.join('')) return '';
  // first difference, in words
  const flat = el => { const out = []; (function w(x, d) { if (x.nodeType === 1) { out.push({ d, tag: x.localName, text: nws(x.childNodes.filter(c => c.nodeType === 3).map(c => c.data).join(' ')), x }); x.childNodes.forEach(c => w(c, d + 1)); } })(el, 0); return out; };
  const fa = root.childNodes.flatMap(c => flat(c)), fb = r.childNodes.flatMap(c => flat(c));
  for (let i = 0; i < Math.max(fa.length, fb.length); i++) {
    const x = fa[i], y = fb[i];
    if (!x) return tr('lookMissing', { tag: y.tag, text: y.text });
    if (!y) return tr('lookExtra', { tag: x.tag });
    if (x.tag !== y.tag) return tr('lookTag', { want: y.tag, got: x.tag, n: i + 1 });
    if (x.text !== y.text) return tr('lookText', { tag: y.tag, want: y.text, got: x.text });
    if (shapeOf(x.x).split('>')[0] !== shapeOf(y.x).split('>')[0]) return tr('lookAttr', { tag: y.tag, want: shapeOf(y.x).split('>')[0] + '>' });
  }
  return tr('lookDiff');
}
async function codeRun() {
  const t = curTask(); if (!t || t.t !== 'code') return; const A = V.ans[t.id];
  syncEditor(); A.run = true; A.tests = null; renderMain();
}
async function codeCheck() {
  const t = curTask(); if (!t) return; const A = V.ans[t.id];
  syncEditor(); const files = curFiles(t);
  A.busy = true; A.tests = null; renderMain();
  try {
    const res = await runChecks(t, files);
    A.tests = res; A.busy = false;
    if (res.every(x => x.ok)) { A.badMsg = null; S.proofs = S.proofs || {}; S.proofs[t.id] = files; good(t, A); A.praise = tr('allOk') + ' ' + A.praise; } else bad(t, A);
  } catch (e) { A.busy = false; A.tests = [{ ok: false, err: String(e.message || e) }]; }
  renderMain();
}
function sbRun() { syncEditor(); SB.run = true; S.sbRuns++; checkBadges(); save(); renderMain(); }

/* ===== progress encode / decode ===== */
const SALT = 'CappySoft.pl/ReKapi#2026';
const PFX = 'REKAPI1';
function fnv(str) { let h = 0x811c9dc5; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, '0'); }
const xorb = b => { const k = new TextEncoder().encode(SALT); return b.map((x, i) => x ^ k[i % k.length] ^ (i * 7 & 255)); };
const b64e = b => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64d = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const r = atob(s); const b = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; };
async function zip(b, mode) { const st = mode === 'c' ? new CompressionStream('deflate-raw') : new DecompressionStream('deflate-raw'); return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(st)).arrayBuffer()); }
function payload() {
  const done = {}; for (const id in S.done) { const d = S.done[id]; done[id] = [d.ok ? 1 : 0, d.first ? 1 : 0, d.tries || 0, d.ok ? taskSec(id) : Math.round(((S.time || {})[id] || 0) / 1000), awayOf(id).n, awayOf(id).sec]; }
  const proof = {}; for (const id in (S.proofs || {})) if (S.done[id] && S.done[id].ok) proof[id] = S.proofs[id];
  return { app: 'rekapi', v: 1, name: S.name, cls: S.cls, stage: S.stage, xp: S.xp, done, stars: S.stars, badges: Object.keys(S.badges), streak: S.streak.n, appt: [Math.round(appSecNow()), S.leaves || 0, Math.round((S.leaveMs || 0) / 1000)], bestCombo: S.bestCombo, codeRuns: S.codeRuns, clip: clipPack(), clipA: [clipAll().c, clipAll().p], rc: Object.fromEntries(Object.entries(S.rc || {}).filter(([, n]) => n)), rcA: S.rcA || 0, proof, created: S.created, ts: Date.now(), lang: S.lang, theme: S.theme, ide: S.ide };
}
async function encodeProgress(obj) {
  const json = JSON.stringify(obj); const sum = fnv(SALT + json); let bytes = new TextEncoder().encode(json); let fl = 'p';
  if (window.CompressionStream) { try { bytes = await zip(bytes, 'c'); fl = 'z'; } catch (e) { bytes = new TextEncoder().encode(json); } }
  return `${PFX}.${fl}.${sum}.${b64e(xorb(bytes))}`;
}
async function decodeProgress(text) {
  const m = (text || '').replace(/\s+/g, '').match(/REKAPI1\.([pz])\.([0-9a-f]{8})\.([A-Za-z0-9_-]+)/); if (!m) throw new Error('fmt');
  let bytes = xorb(b64d(m[3])); if (m[1] === 'z') bytes = await zip(bytes, 'd');
  const json = new TextDecoder().decode(bytes); if (fnv(SALT + json) !== m[2]) throw new Error('sum');
  const o = JSON.parse(json); if (o.app !== 'rekapi') throw new Error('app'); return o;
}
let DL = null;
const IN_CLAUDE = !!(window.claude && window.claude.use);
const canSave = () => !!DL || !IN_CLAUDE;
async function saveFile(filename, data, mime = 'text/plain') {
  if (DL) { await DL.save({ filename, data }); return; }
  const url = URL.createObjectURL(new Blob([data], { type: mime + ';charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
(async () => { try { if (window.claude && claude.use) DL = await claude.use('downloads'); } catch (e) { DL = null; } })();
function fileName() { return `kapipasta-react-${(S.name || 'uczen').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w-]+/g, '_')}${S.cls ? '-' + S.cls.replace(/[^\w-]+/g, '') : ''}-${todayStr()}.txt`; }
async function progressModal() {
  const code = await encodeProgress(payload());
  const fileTxt = `# KapiPasta - React – ${S.lang === 'en' ? 'student progress (encoded file, do not edit)' : 'postęp ucznia (plik zakodowany, nie edytuj)'}\n# ${S.name}${S.cls ? ' / ' + S.cls : ''} · ${new Date().toLocaleString()}\n${code.match(/.{1,76}/g).join('\n')}\n`;
  window._PF = fileTxt;
  modal(`<div class="mh">💾 ${tr('progress')}<button class="btn sm ghost" data-act="close">✕</button></div><div class="mb">
<h3>📤 ${tr('expTitle')}</h3><p class="muted">${tr('expDesc')}</p><p class="muted" style="font-size:12px">ℹ️ ${tr('awayInfo')}</p>
<div class="row-btns">${canSave() ? `<button class="btn pri" data-act="dl">${tr('dlFile')}</button>` : ''}<button class="btn" data-act="copy" data-src="pcode">${tr('copyCode')}</button></div>
${canSave() ? '' : `<p class="muted" style="font-size:12px">${tr('dlNo')}</p>`}<div class="codeout" id="pcode">${esc(code)}</div>
<h3 style="margin-top:18px">📥 ${tr('impTitle')}</h3><p class="muted">${tr('impDesc')}</p>
<input type="file" id="impfile" accept=".txt,.kapi,text/plain" hidden><div class="row-btns"><button class="btn" data-act="pickfile" data-a="impfile">${tr('pickFile')}</button></div>
<textarea class="inp" id="impta" placeholder="${tr('pasteCode')}"></textarea><div class="row-btns"><button class="btn pri" data-act="impcode">${tr('load')}</button></div>
<h3 style="margin-top:18px">🗑️ ${tr('resetProg')}</h3><p class="muted">${tr('resetD')}</p><div class="row-btns"><button class="btn" style="color:var(--bad)" data-act="resetall">🗑️ ${tr('resetProg')}</button></div></div>`);
}
async function downloadProgress() { if (!canSave()) return; try { await saveFile(fileName(), window._PF); toast('✔ ' + tr('saved')); } catch (e) { if (e && (e.code === 'unavailable' || e.code === 'not_granted')) { DL = null; progressModal(); } } }
function copyText(s) { clipRemember(s); const done = () => toast('📋 ' + tr('copied')); try { navigator.clipboard.writeText(s).then(done, () => fallbackCopy(s)); } catch (e) { fallbackCopy(s); } }
function fallbackCopy(s) { const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); try { clipSelf(() => document.execCommand('copy')); toast('📋 ' + tr('copied')); } catch (e) { } ta.remove(); }
async function importStudentText(text) {
  let o; try { o = await decodeProgress(text); } catch (e) { toast('⚠️ ' + tr('badCode')); return; }
  confirmBox(tr('impQ', { name: esc(o.name), xp: o.xp }), () => {
    const done = {}, time = {}, away = {}; for (const id in o.done) { const d = o.done[id]; done[id] = { ok: d[0], first: d[1], tries: d[2] }; if (d[3] !== undefined) { if (d[0]) done[id].sec = d[3]; time[id] = d[3] * 1000; } if (d[4]) away[id] = { n: d[4], ms: (d[5] || 0) * 1000 }; }
    Object.assign(S, { name: o.name, cls: o.cls || '', stage: normStage(o.stage), xp: o.xp, done, stars: o.stars || {}, bestCombo: o.bestCombo || 0, codeRuns: o.codeRuns || 0, onboarded: true });
    S.proofs = o.proof || {}; S.clip = clipUnpack(o.clip); S.clipA = { c: (o.clipA || [])[0] || 0, p: (o.clipA || [])[1] || 0 }; S.rc = o.rc || {}; S.rcA = o.rcA || 0; S.time = time; S.away = away; S.appMs = ((o.appt || [])[0] || 0) * 1000; S.leaves = (o.appt || [])[1] || 0; S.leaveMs = ((o.appt || [])[2] || 0) * 1000; APP.since = 0; S.badges = {}; (o.badges || []).forEach(b => S.badges[b] = Date.now()); S.streak = { last: todayStr(), n: o.streak || 1 };
    save(); render(); confetti(); toast('✔ ' + tr('impOk'));
  });
}
const LOGO_SVG = `<svg viewBox="0 0 100 100" width="22" height="22" aria-hidden="true"><g fill="none" stroke="#61dafb" stroke-width="4"><ellipse cx="50" cy="25" rx="27" ry="10"/><ellipse cx="50" cy="25" rx="27" ry="10" transform="rotate(60 50 25)"/><ellipse cx="50" cy="25" rx="27" ry="10" transform="rotate(120 50 25)"/></g><circle cx="50" cy="25" r="4.5" fill="#61dafb"/><ellipse cx="48" cy="107" rx="0" ry="0" fill="#000" opacity=".35"/><g transform="translate(14 40) scale(1.72)"><ellipse cx="18" cy="19" rx="16" ry="10" fill="#b98258"/><rect x="6" y="24" width="4.5" height="8" rx="2" fill="#7a4f31"/><rect x="11.5" y="24.5" width="4.5" height="7.5" rx="2" fill="#8a5c3b"/><rect x="21" y="24" width="4.5" height="8" rx="2" fill="#7a4f31"/><rect x="26" y="24.5" width="4.5" height="7.5" rx="2" fill="#8a5c3b"/><ellipse cx="14" cy="15" rx="10" ry="4" fill="#c8946a" opacity=".55"/><ellipse cx="27" cy="13" rx="9" ry="8" fill="#b98258"/><rect x="28" y="8" width="13" height="13" rx="6" fill="#a3714b"/><ellipse cx="23" cy="6" rx="3.2" ry="2.8" fill="#7a4f31"/><ellipse cx="23" cy="6.4" rx="1.7" ry="1.5" fill="#5d3a22"/><circle cx="29" cy="11.5" r="1.9" fill="#2b1a10"/><circle cx="29.6" cy="10.9" r=".6" fill="#fff"/><ellipse cx="38.6" cy="12.6" rx=".9" ry="1.5" fill="#3b2414"/><circle cx="31.5" cy="16.5" r="2" fill="#ff8fa3" opacity=".5"/><path d="M35 17.5 q2 1.8 4 0" stroke="#5a3a24" stroke-width=".8" fill="none"/></g></svg>`;

// link from the teacher: …#unlock-kapi-XXX[-gYYYYYYYYYY]-ZZ
function checkUnlockHash() {
  const h = decodeURIComponent(location.hash || '').match(/^#unlock-(kapi-[0-9a-z]+(?:-g[0-9a-z]{10})?-[0-9a-z]{2})$/i);
  if (h) { applyUnlockCode(h[1]); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; } }
}
window.addEventListener('DOMContentLoaded', () => { render(); checkUnlockHash(); });
window.addEventListener('hashchange', checkUnlockHash);
