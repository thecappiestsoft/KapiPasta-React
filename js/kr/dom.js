/* ===== KapiReact: mini DOM =====
   A small, predictable DOM used to CHECK tasks (the same in the browser and in tools/build.js).
   The live preview uses the real browser DOM; checks always use this one, so results never depend on the browser. */
(function (G) {
  'use strict';
  const KR = G.KR = G.KR || {};
  const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
  const escT = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escA = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const camelToKebab = s => s.replace(/[A-Z]/g, m => '-' + m.toLowerCase());
  const kebabToCamel = s => s.replace(/-([a-z])/g, (m, c) => c.toUpperCase());

  class Event {
    constructor(type, o = {}) { this.type = type; this.bubbles = o.bubbles !== false; this.cancelable = o.cancelable !== false; this.defaultPrevented = false; this._stop = false; this.target = null; this.currentTarget = null; this.timeStamp = 0; Object.assign(this, o.props || {}); }
    preventDefault() { if (this.cancelable) this.defaultPrevented = true; }
    stopPropagation() { this._stop = true; }
    stopImmediatePropagation() { this._stop = true; this._stopNow = true; }
  }
  class Node {
    constructor(doc) { this.ownerDocument = doc; this.parentNode = null; this.childNodes = []; this._ls = {}; }
    get firstChild() { return this.childNodes[0] || null; }
    get lastChild() { return this.childNodes[this.childNodes.length - 1] || null; }
    get nextSibling() { const p = this.parentNode; if (!p) return null; const k = p.childNodes.indexOf(this); return p.childNodes[k + 1] || null; }
    get previousSibling() { const p = this.parentNode; if (!p) return null; const k = p.childNodes.indexOf(this); return k > 0 ? p.childNodes[k - 1] : null; }
    get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
    appendChild(c) { return this.insertBefore(c, null); }
    insertBefore(c, ref) {
      if (c.nodeType === 11) { [...c.childNodes].forEach(x => this.insertBefore(x, ref)); return c; }
      if (c.parentNode) c.parentNode.removeChild(c);
      const k = ref ? this.childNodes.indexOf(ref) : -1;
      if (k < 0) this.childNodes.push(c); else this.childNodes.splice(k, 0, c);
      c.parentNode = this; return c;
    }
    removeChild(c) { const k = this.childNodes.indexOf(c); if (k >= 0) { this.childNodes.splice(k, 1); c.parentNode = null; } if (this.ownerDocument && this.ownerDocument._active && c.contains && c.contains(this.ownerDocument._active)) this.ownerDocument._active = null; return c; }
    replaceChild(nw, old) { this.insertBefore(nw, old); this.removeChild(old); return old; }
    remove() { if (this.parentNode) this.parentNode.removeChild(this); }
    contains(x) { while (x) { if (x === this) return true; x = x.parentNode; } return false; }
    get textContent() { if (this.nodeType === 3 || this.nodeType === 8) return this.data; return this.childNodes.map(c => c.nodeType === 8 ? '' : c.textContent).join(''); }
    set textContent(v) { this.childNodes.forEach(c => { c.parentNode = null; }); this.childNodes = []; if (v !== '' && v !== null && v !== undefined) this.appendChild(this.ownerDocument.createTextNode(String(v))); }
    addEventListener(t, fn, o) { (this._ls[t] = this._ls[t] || []).push({ fn, capture: !!(o === true || (o && o.capture)), once: !!(o && o.once) }); }
    removeEventListener(t, fn) { if (this._ls[t]) this._ls[t] = this._ls[t].filter(l => l.fn !== fn); }
    dispatchEvent(ev) {
      ev.target = ev.target || this;
      const path = []; let x = this; while (x) { path.push(x); x = x.parentNode || (x.nodeType === 9 ? x.defaultView : null); }
      const call = (node, capture) => { const ls = (node._ls[ev.type] || []).slice(); for (const l of ls) { if (l.capture !== capture && node !== ev.target) continue; ev.currentTarget = node; try { l.fn.call(node, ev); } catch (e) { (this.ownerDocument && this.ownerDocument._onError ? this.ownerDocument._onError(e) : (() => { throw e; })()); } if (l.once) node.removeEventListener(ev.type, l.fn); if (ev._stopNow) return; } };
      for (let k = path.length - 1; k >= 1 && !ev._stop; k--) call(path[k], true);
      if (!ev._stop) { call(this, false); if (this !== ev.target) { } }
      if (ev.bubbles) for (let k = 1; k < path.length && !ev._stop; k++) call(path[k], false);
      ev.currentTarget = null;
      if (!ev.defaultPrevented && this._default) this._default(ev);
      if (!ev.defaultPrevented && ev.type === 'click' && this.nodeType === 1 && this.localName !== 'a' && this.closest) { const a = this.closest('a'); if (a && a._default) a._default(Object.assign(ev, { target: a })); }
      return !ev.defaultPrevented;
    }
  }
  class Text extends Node {
    constructor(doc, data) { super(doc); this.nodeType = 3; this.nodeName = '#text'; this.data = String(data); }
    get nodeValue() { return this.data; } set nodeValue(v) { this.data = String(v); }
  }
  class Comment extends Node { constructor(doc, data) { super(doc); this.nodeType = 8; this.nodeName = '#comment'; this.data = String(data); } }
  class Fragment extends Node { constructor(doc) { super(doc); this.nodeType = 11; this.nodeName = '#document-fragment'; } }

  function makeStyle(el) {
    const st = {};
    return new Proxy(st, {
      get(t, k) { if (k === 'cssText') return Object.keys(t).map(x => `${camelToKebab(x)}: ${t[x]};`).join(' '); if (k === 'setProperty') return (n, v) => { t[kebabToCamel(n)] = String(v); }; if (k === 'getPropertyValue') return n => t[kebabToCamel(n)] || ''; if (k === 'removeProperty') return n => { delete t[kebabToCamel(n)]; }; return t[k] === undefined ? '' : t[k]; },
      set(t, k, v) { if (k === 'cssText') { Object.keys(t).forEach(x => delete t[x]); String(v).split(';').forEach(d => { const m = d.split(':'); if (m.length >= 2 && m[0].trim()) t[kebabToCamel(m[0].trim())] = m.slice(1).join(':').trim(); }); return true; } if (v === null || v === '' || v === undefined) delete t[k]; else t[k] = String(v); return true; },
      ownKeys(t) { return Reflect.ownKeys(t); }, getOwnPropertyDescriptor(t, k) { return Reflect.getOwnPropertyDescriptor(t, k); }
    });
  }
  const BOOL_ATTR = new Set(['disabled', 'checked', 'selected', 'readonly', 'required', 'hidden', 'multiple', 'autofocus', 'open']);
  class Element extends Node {
    constructor(doc, tag) { super(doc); this.nodeType = 1; this.tagName = tag.toUpperCase(); this.nodeName = this.tagName; this.localName = tag.toLowerCase(); this.attributes = {}; this.style = makeStyle(this); this._value = undefined; this._checked = undefined; }
    get children() { return this.childNodes.filter(c => c.nodeType === 1); }
    get firstElementChild() { return this.children[0] || null; }
    get lastElementChild() { const c = this.children; return c[c.length - 1] || null; }
    get childElementCount() { return this.children.length; }
    get nextElementSibling() { let x = this.nextSibling; while (x && x.nodeType !== 1) x = x.nextSibling; return x; }
    get previousElementSibling() { let x = this.previousSibling; while (x && x.nodeType !== 1) x = x.previousSibling; return x; }
    setAttribute(k, v) { k = String(k).toLowerCase() === k ? k : k; if (k === 'style') { this.style.cssText = v; return; } this.attributes[k] = String(v); if (k === 'value' && this._value === undefined) { } if (k === 'checked' && this._checked === undefined) { } }
    getAttribute(k) { if (k === 'style') { const c = this.style.cssText; return c || null; } return k in this.attributes ? this.attributes[k] : null; }
    hasAttribute(k) { return k in this.attributes || (k === 'style' && !!this.style.cssText); }
    removeAttribute(k) { if (k === 'style') { this.style.cssText = ''; return; } delete this.attributes[k]; }
    toggleAttribute(k, f) { const on = f === undefined ? !this.hasAttribute(k) : f; if (on) this.setAttribute(k, ''); else this.removeAttribute(k); return on; }
    get id() { return this.attributes.id || ''; } set id(v) { this.attributes.id = String(v); }
    get className() { return this.attributes.class || ''; } set className(v) { if (v === null || v === undefined || v === '') delete this.attributes.class; else this.attributes.class = String(v); }
    get classList() { const el = this; const list = () => (el.className || '').split(/\s+/).filter(Boolean); return { add: (...c) => { el.className = [...new Set(list().concat(c))].join(' '); }, remove: (...c) => { el.className = list().filter(x => !c.includes(x)).join(' '); }, contains: c => list().includes(c), toggle: (c, f) => { const has = list().includes(c); const on = f === undefined ? !has : f; if (on && !has) el.className = list().concat(c).join(' '); if (!on && has) el.className = list().filter(x => x !== c).join(' '); return on; }, get length() { return list().length; }, toString: () => el.className, [Symbol.iterator]: function* () { yield* list(); } }; }
    get htmlFor() { return this.attributes.for || ''; } set htmlFor(v) { this.attributes.for = String(v); }
    get dataset() { const el = this; return new Proxy({}, { get: (t, k) => el.attributes['data-' + camelToKebab(String(k))], set: (t, k, v) => { el.attributes['data-' + camelToKebab(String(k))] = String(v); return true; } }); }
    // form properties
    get value() {
      if (this.localName === 'select') { const o = this.querySelectorAll('option'); const s = o.find(x => x.selected) || o[0]; return s ? s.value : ''; }
      if (this.localName === 'option') return this.attributes.value !== undefined ? this.attributes.value : this.textContent;
      if (this.localName === 'textarea' && this._value === undefined) return this.textContent;
      if (this._value !== undefined) return this._value;
      if (this.localName === 'input' && (this.type === 'checkbox' || this.type === 'radio')) return this.attributes.value !== undefined ? this.attributes.value : 'on';
      return this.attributes.value !== undefined ? this.attributes.value : '';
    }
    set value(v) {
      v = v === null || v === undefined ? '' : String(v);
      if (this.localName === 'select') { let found = false; this.querySelectorAll('option').forEach(o => { o._sel = !found && o.value === v; if (o._sel) found = true; }); return; }
      if (this.localName === 'option') { this.attributes.value = v; return; }
      this._value = v;
    }
    get checked() { return this._checked !== undefined ? this._checked : 'checked' in this.attributes; } set checked(v) { this._checked = !!v; if (v && this.type === 'radio' && this.attributes.name) { const root = this._root(); root.querySelectorAll(`input[type=radio]`).forEach(r => { if (r !== this && r.attributes.name === this.attributes.name) r._checked = false; }); } }
    get selected() { return this._sel !== undefined ? this._sel : 'selected' in this.attributes; } set selected(v) { if (v) { const s = this.closest('select'); if (s) s.querySelectorAll('option').forEach(o => { o._sel = false; }); } this._sel = !!v; }
    get selectedIndex() { const o = this.querySelectorAll('option'); const k = o.findIndex(x => x.selected); return k < 0 ? (o.length ? 0 : -1) : k; }
    get options() { return this.querySelectorAll('option'); }
    get type() { return (this.attributes.type || (this.localName === 'button' ? 'submit' : this.localName === 'input' ? 'text' : '')).toLowerCase(); } set type(v) { this.attributes.type = v; }
    get name() { return this.attributes.name || ''; } set name(v) { this.attributes.name = v; }
    get href() { return this.attributes.href || ''; } set href(v) { this.attributes.href = v; }
    get src() { return this.attributes.src || ''; } set src(v) { this.attributes.src = v; }
    get alt() { return this.attributes.alt || ''; } set alt(v) { this.attributes.alt = v; }
    get placeholder() { return this.attributes.placeholder || ''; } set placeholder(v) { this.attributes.placeholder = v; }
    get disabled() { return 'disabled' in this.attributes; } set disabled(v) { if (v) this.attributes.disabled = ''; else delete this.attributes.disabled; }
    get hidden() { return 'hidden' in this.attributes; } set hidden(v) { if (v) this.attributes.hidden = ''; else delete this.attributes.hidden; }
    get required() { return 'required' in this.attributes; } set required(v) { if (v) this.attributes.required = ''; else delete this.attributes.required; }
    get readOnly() { return 'readonly' in this.attributes; } set readOnly(v) { if (v) this.attributes.readonly = ''; else delete this.attributes.readonly; }
    get title() { return this.attributes.title || ''; } set title(v) { this.attributes.title = v; }
    get tabIndex() { return +(this.attributes.tabindex || 0); } set tabIndex(v) { this.attributes.tabindex = String(v); }
    get form() { return this.closest('form'); }
    get elements() { return this.querySelectorAll('input,select,textarea,button'); }
    _root() { let x = this; while (x.parentNode) x = x.parentNode; return x; }
    // html
    get innerHTML() { return this.childNodes.map(serialize).join(''); }
    set innerHTML(h) { this.textContent = ''; parseHTML(this.ownerDocument, String(h)).forEach(c => this.appendChild(c)); }
    get outerHTML() { return serialize(this); }
    get innerText() { return this.textContent; } set innerText(v) { this.textContent = v; }
    // queries
    matches(sel) { return parseSel(sel).some(s => matchComplex(this, s)); }
    closest(sel) { let x = this; while (x && x.nodeType === 1) { if (x.matches(sel)) return x; x = x.parentNode; } return null; }
    querySelectorAll(sel) { const groups = parseSel(sel); const out = []; walk(this, e => { if (e !== this && groups.some(s => matchComplex(e, s, this))) out.push(e); }); return out; }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    getElementsByTagName(t) { return this.querySelectorAll(t); }
    getElementsByClassName(c) { return this.querySelectorAll('.' + c.trim().split(/\s+/).join('.')); }
    getBoundingClientRect() { return { x: 0, y: 0, top: 0, left: 0, right: 100, bottom: 20, width: 100, height: 20 }; }
    get offsetWidth() { return 100; } get offsetHeight() { return 20; } get clientWidth() { return 100; } get clientHeight() { return 20; } get scrollHeight() { return 20; }
    scrollIntoView() { } scrollTo() { }
    focus() { if (this.disabled) return; const d = this.ownerDocument; const old = d._active; if (old === this) return; if (old) { d._active = null; old.dispatchEvent(new Event('blur', { bubbles: false })); old.dispatchEvent(new Event('focusout')); } d._active = this; this.dispatchEvent(new Event('focus', { bubbles: false })); this.dispatchEvent(new Event('focusin')); }
    blur() { const d = this.ownerDocument; if (d._active === this) { d._active = null; this.dispatchEvent(new Event('blur', { bubbles: false })); this.dispatchEvent(new Event('focusout')); } }
    click() { if (this.disabled) return; const ev = new Event('click', { props: { button: 0, clientX: 0, clientY: 0 } }); this._clickPre && this._clickPre(); const ok = this.dispatchEvent(ev); this._clickPost && this._clickPost(ok); return ok; }
    submit() { this.dispatchEvent(new Event('submit')); }
    requestSubmit() { this.dispatchEvent(new Event('submit')); }
    reset() { this.querySelectorAll('input,textarea').forEach(i => { i._value = undefined; i._checked = undefined; }); }
    select() { }
    setSelectionRange() { }
    checkValidity() { return !this.querySelectorAll('input,textarea,select').some(i => i.required && !i.value) && !(this.required && !this.value); }
    reportValidity() { return this.checkValidity(); }
  }
  // default actions (checkbox toggle, form submit, label click)
  Element.prototype._default = function (ev) {
    const el = this; const doc = this.ownerDocument;
    if (ev.type === 'submit' && el.localName === 'form') { if (doc && doc._onSubmitDefault) doc._onSubmitDefault(el, ev); return; }
    if (ev.type !== 'click') return;
    if (doc && doc._onLink) { const a = ev.target && ev.target.closest ? ev.target.closest('a') : null; if (a && a === el && a.attributes.href !== undefined && !/^(https?:|mailto:|#)/.test(a.attributes.href)) { doc._onLink(a.attributes.href); return; } }
    if (el.localName === 'button' || (el.localName === 'input' && (el.type === 'submit'))) {
      if (el.type === 'submit') { const f = el.closest('form'); if (f) { const s = new Event('submit'); s.submitter = el; f.dispatchEvent(s); } }
      if (el.type === 'reset') { const f = el.closest('form'); if (f) f.reset(); }
    }
    if (el.localName === 'label') { const id = el.attributes.for; const t = id ? el._root().querySelector('#' + id) : el.querySelector('input,select,textarea'); if (t && t !== ev.target) t.click(); }
  };
  Element.prototype._clickPre = function () { if (this.localName === 'input' && (this.type === 'checkbox' || this.type === 'radio')) { this._prevChecked = this.checked; this.checked = this.type === 'radio' ? true : !this.checked; } };
  Element.prototype._clickPost = function (ok) { if (this.localName === 'input' && (this.type === 'checkbox' || this.type === 'radio')) { if (!ok) this.checked = this._prevChecked; else if (this._prevChecked !== this.checked) { this.dispatchEvent(new Event('input')); this.dispatchEvent(new Event('change')); } } };

  function walk(node, fn) { for (const c of node.childNodes) if (c.nodeType === 1) { fn(c); walk(c, fn); } }
  /* selectors: tag, #id, .class, [attr], [attr=v], [attr^=v], :first-child, :last-child, :nth-child(n), :checked, :disabled, :not(x), descendant ' ', child '>', groups ',' */
  const selCache = {};
  function parseSel(sel) {
    if (selCache[sel]) return selCache[sel];
    const groups = splitTop(sel, ',').map(g => {
      const parts = []; let comb = ' ';
      const toks = g.trim().replace(/\s*>\s*/g, ' > ').replace(/\s*\+\s*/g, ' + ').replace(/\s*~\s*/g, ' ~ ').split(/\s+(?![^\[]*\])/);
      for (const t of toks) { if (!t) continue; if (t === '>' || t === '+' || t === '~') { comb = t; continue; } parts.push({ comb, c: parseCompound(t) }); comb = ' '; }
      return parts;
    });
    selCache[sel] = groups; return groups;
  }
  function splitTop(s, ch) { const out = []; let d = 0, cur = ''; for (const c of s) { if (c === '(' || c === '[') d++; if (c === ')' || c === ']') d--; if (c === ch && !d) { out.push(cur); cur = ''; } else cur += c; } out.push(cur); return out; }
  function parseCompound(t) {
    const c = { tag: null, id: null, cls: [], attrs: [], pseudo: [] };
    const re = /^(\*|[a-zA-Z][\w-]*)|#([\w-]+)|\.([\w-]+)|\[([\w-:]+)(?:([\^$*~|]?=)["']?([^\]"']*)["']?)?\]|:([\w-]+)(?:\(([^)]*)\))?/g;
    let m; let pos = 0;
    while ((m = re.exec(t)) && m[0]) {
      if (m.index !== pos) throw new SyntaxError(`'${t}' is not a valid selector`);
      pos = re.lastIndex;
      if (m[1]) c.tag = m[1] === '*' ? null : m[1].toLowerCase(); else if (m[2]) c.id = m[2]; else if (m[3]) c.cls.push(m[3]); else if (m[4]) c.attrs.push([m[4], m[5], m[6]]); else if (m[7]) c.pseudo.push([m[7], m[8]]);
    }
    if (pos !== t.length) throw new SyntaxError(`'${t}' is not a valid selector`);
    return c;
  }
  function matchCompound(e, c) {
    if (e.nodeType !== 1) return false;
    if (c.tag && e.localName !== c.tag) return false;
    if (c.id && e.attributes.id !== c.id) return false;
    if (c.cls.length) { const cl = (e.attributes.class || '').split(/\s+/); if (!c.cls.every(x => cl.includes(x))) return false; }
    for (const [k, op, v] of c.attrs) { const a = k === 'value' && e._value !== undefined ? e._value : e.getAttribute(k); if (a === null) return false; if (!op) continue; if (op === '=' && a !== v) return false; if (op === '^=' && !a.startsWith(v)) return false; if (op === '$=' && !a.endsWith(v)) return false; if (op === '*=' && !a.includes(v)) return false; if (op === '~=' && !a.split(/\s+/).includes(v)) return false; }
    for (const [p, arg] of c.pseudo) {
      const sib = e.parentNode ? e.parentNode.children : [e]; const k = sib.indexOf(e);
      if (p === 'first-child' && k !== 0) return false; if (p === 'last-child' && k !== sib.length - 1) return false;
      if (p === 'nth-child') { const a = arg.trim(); if (a === 'odd' ? k % 2 !== 0 : a === 'even' ? k % 2 !== 1 : k + 1 !== +a) return false; }
      if (p === 'checked' && !(e.checked || e.selected)) return false; if (p === 'disabled' && !e.disabled) return false; if (p === 'enabled' && e.disabled) return false;
      if (p === 'not' && parseSel(arg).some(s => matchComplex(e, s))) return false;
      if (p === 'empty' && e.childNodes.length) return false;
    }
    return true;
  }
  function matchComplex(e, parts, scope) {
    let k = parts.length - 1; if (!matchCompound(e, parts[k].c)) return false;
    let cur = e;
    while (k > 0) {
      const comb = parts[k].comb; k--;
      if (comb === '>') { cur = cur.parentNode; if (!cur || cur === scope && false || !matchCompound(cur, parts[k].c)) return false; }
      else if (comb === '+') { cur = cur.previousElementSibling; if (!cur || !matchCompound(cur, parts[k].c)) return false; }
      else if (comb === '~') { let x = cur.previousElementSibling; while (x && !matchCompound(x, parts[k].c)) x = x.previousElementSibling; if (!x) return false; cur = x; }
      else { let x = cur.parentNode; while (x && x.nodeType === 1 && !matchCompound(x, parts[k].c)) x = x.parentNode; if (!x || x.nodeType !== 1) return false; cur = x; }
    }
    return true;
  }
  function serialize(n) {
    if (n.nodeType === 3) return escT(n.data);
    if (n.nodeType === 8) return `<!--${n.data}-->`;
    if (n.nodeType === 11) return n.childNodes.map(serialize).join('');
    const at = Object.keys(n.attributes).map(k => ` ${k}${n.attributes[k] === '' && BOOL_ATTR.has(k) ? '' : `="${escA(n.attributes[k])}"`}`).join('') + (n.style.cssText ? ` style="${escA(n.style.cssText)}"` : '');
    if (VOID.has(n.localName)) return `<${n.localName}${at}>`;
    return `<${n.localName}${at}>${n.childNodes.map(serialize).join('')}</${n.localName}>`;
  }
  function parseHTML(doc, h) {
    const root = new Fragment(doc); const stack = [root];
    const re = /<!--([\s\S]*?)-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+|<)/g;
    let m;
    while ((m = re.exec(h))) {
      const cur = stack[stack.length - 1];
      if (m[1] !== undefined) cur.appendChild(new Comment(doc, m[1]));
      else if (m[2]) { for (let k = stack.length - 1; k > 0; k--) if (stack[k].localName === m[2].toLowerCase()) { stack.length = k; break; } }
      else if (m[3]) { const el = doc.createElement(m[3]); const ar = /([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g; let a; while ((a = ar.exec(m[4] || ''))) el.setAttribute(a[1].toLowerCase(), (a[2] ?? a[3] ?? a[4] ?? '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')); cur.appendChild(el); if (!m[5] && !VOID.has(el.localName)) stack.push(el); }
      else if (m[6] !== undefined) cur.appendChild(doc.createTextNode(m[6].replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')));
    }
    return [...root.childNodes];
  }
  class Document extends Node {
    constructor() {
      super(null); this.ownerDocument = this; this.nodeType = 9; this.nodeName = '#document'; this._active = null;
      this.documentElement = this.createElement('html'); this.appendChild(this.documentElement);
      this.head = this.createElement('head'); this.body = this.createElement('body');
      this.documentElement.appendChild(this.head); this.documentElement.appendChild(this.body);
      this.title = ''; this._cookie = null;
    }
    createElement(t) { return new Element(this, String(t)); }
    createElementNS(ns, t) { return new Element(this, String(t)); }
    createTextNode(s) { return new Text(this, s); }
    createComment(s) { return new Comment(this, s); }
    createDocumentFragment() { return new Fragment(this); }
    getElementById(id) { let r = null; walk(this, e => { if (!r && e.attributes.id === id) r = e; }); return r; }
    querySelectorAll(sel) { return this.documentElement.querySelectorAll(sel).concat(this.documentElement.matches(sel) ? [this.documentElement] : []); }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    getElementsByTagName(t) { return this.querySelectorAll(t); }
    getElementsByClassName(c) { return this.documentElement.getElementsByClassName(c); }
    get activeElement() { return this._active || this.body; }
    get cookie() { return this._cookie ? this._cookie.header() : ''; }
    set cookie(v) { if (this._cookie) this._cookie.setFromDoc(String(v)); }
    createEvent() { return new Event(''); }
  }
  KR.dom = { Document, Element, Text, Event, Node, serialize, parseHTML, VOID };
  if (typeof module !== 'undefined' && module.exports) module.exports = KR;
})(typeof window !== 'undefined' ? window : globalThis);
