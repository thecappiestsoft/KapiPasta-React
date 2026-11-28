/* ===== KapiReact: a small React 18 compatible runtime =====
   createElement / JSX, function & class components, hooks (useState, useReducer, useEffect, useLayoutEffect,
   useContext, useMemo, useCallback, useRef, useId, useImperativeHandle), Context, memo, forwardRef, Fragment, portals,
   keyed reconciliation, batched updates, controlled inputs, React-like warnings and errors.
   One instance per run: KR.createReact(env). Works with the real DOM (preview) and the mini DOM (checks). */
(function (G) {
  'use strict';
  const KR = G.KR = G.KR || {};
  const EL = Symbol.for('react.transitional.element'), CONSUMER = Symbol.for('react.consumer'), FRAG = Symbol.for('react.fragment'), PROV = Symbol.for('react.provider'), CONS = Symbol.for('react.context'),
    MEMO = Symbol.for('react.memo'), FWD = Symbol.for('react.forward_ref'), PORTAL = Symbol.for('react.portal'), STRICT = Symbol.for('react.strict_mode'), SUSP = Symbol.for('react.suspense'), PROFILER = Symbol.for('react.profiler');
  const UNITLESS = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flex', 'flexGrow', 'flexShrink', 'order', 'zoom', 'gridRow', 'gridColumn', 'columnCount', 'fillOpacity', 'strokeOpacity', 'tabSize', 'orphans', 'widows', 'animationIterationCount', 'aspectRatio', 'scale']);
  const ATTR = { className: 'class', htmlFor: 'for', tabIndex: 'tabindex', readOnly: 'readonly', maxLength: 'maxlength', minLength: 'minlength', autoComplete: 'autocomplete', autoFocus: 'autofocus', colSpan: 'colspan', rowSpan: 'rowspan', crossOrigin: 'crossorigin', encType: 'enctype', srcSet: 'srcset', spellCheck: 'spellcheck', contentEditable: 'contenteditable', inputMode: 'inputmode', noValidate: 'novalidate', formAction: 'formaction', acceptCharset: 'accept-charset', httpEquiv: 'http-equiv', dateTime: 'datetime', referrerPolicy: 'referrerpolicy' };
  const BOOL = new Set(['disabled', 'hidden', 'required', 'readOnly', 'multiple', 'autoFocus', 'noValidate', 'open', 'selected', 'controls', 'loop', 'muted', 'playsInline', 'allowFullScreen', 'reversed', 'async', 'defer']);
  const SVG_KEEP = new Set(['viewBox', 'preserveAspectRatio', 'gradientUnits', 'gradientTransform', 'patternUnits', 'markerWidth', 'markerHeight', 'refX', 'refY', 'stdDeviation', 'pathLength', 'textLength', 'baseFrequency', 'numOctaves']);
  const EVT = { onDoubleClick: 'dblclick', onMouseEnter: 'mouseenter', onMouseLeave: 'mouseleave', onPointerEnter: 'pointerenter', onPointerLeave: 'pointerleave' };
  const TEXTLIKE = el => el.localName === 'textarea' || (el.localName === 'input' && !['checkbox', 'radio', 'file', 'submit', 'button', 'reset', 'image', 'range', 'color'].includes(el.type));

  function createReact(env = {}) {
    const con = env.console || console;
    const warned = new Set();
    const warn = (k, msg) => { if (warned.has(k)) return; warned.add(k); try { con.error('Warning: ' + msg); } catch (e) { } };
    const qmt = env.queueMicrotask || (f => Promise.resolve().then(f));
    let idN = 0;

    /* ---------- elements ---------- */
    const hostMap = env.hostMap || null;
    function createElement(type, config, ...children) {
      if (hostMap && typeof type === 'string' && hostMap[type] !== undefined) { if (hostMap[type] === null) return null; type = hostMap[type] === 'frag' ? FRAG : hostMap[type]; }
      const props = {}; let key = null, ref = null;
      if (config) for (const k in config) { if (k === 'key') key = config[k] === undefined || config[k] === null ? null : String(config[k]); else if (k === 'ref') { ref = config[k]; if (typeof type === 'function' && !(type.prototype && type.prototype.isReactComponent)) props.ref = config[k]; } else if (k !== '__self' && k !== '__source') props[k] = config[k]; }
      if (children.length === 1) props.children = children[0]; else if (children.length > 1) { Object.defineProperty(children, '__s', { value: true }); props.children = children; }
      if (type && type.defaultProps && type.prototype && type.prototype.isReactComponent) for (const k in type.defaultProps) if (props[k] === undefined) props[k] = type.defaultProps[k];
      return { $$typeof: EL, type, key, ref, props, _owner: null };
    }
    const isValidElement = x => !!x && typeof x === 'object' && x.$$typeof === EL;
    function cloneElement(el, config, ...children) {
      const props = Object.assign({}, el.props); let key = el.key, ref = el.ref;
      if (config) for (const k in config) { if (k === 'key') key = String(config[k]); else if (k === 'ref') ref = config[k]; else props[k] = config[k]; }
      if (children.length === 1) props.children = children[0]; else if (children.length > 1) { Object.defineProperty(children, '__s', { value: true }); props.children = children; }
      return { $$typeof: EL, type: el.type, key, ref, props };
    }
    function toArr(children) { const out = []; (function f(c) { if (Array.isArray(c)) c.forEach(f); else if (c !== null && c !== undefined && typeof c !== 'boolean') out.push(c); })(children); return out; }
    const Children = {
      map: (c, fn) => c === null || c === undefined ? c : toArr(c).map((x, i) => fn(x, i)),
      forEach: (c, fn) => { toArr(c).forEach((x, i) => fn(x, i)); },
      count: c => toArr(c).length, toArray: c => toArr(c),
      only: c => { const a = toArr(c); if (a.length !== 1 || !isValidElement(a[0])) throw new Error('React.Children.only expected to receive a single React element child.'); return a[0]; }
    };
    class Component {
      constructor(props) { this.props = props; this.state = null; this.refs = {}; }
      setState(partial, cb) { const f = this._fiber; if (!f) { warn('setStateUnmounted', "Can't call setState on a component that is not yet mounted."); return; } (f.cq = f.cq || []).push({ partial, cb }); markDirty(f); }
      forceUpdate(cb) { const f = this._fiber; if (!f) return; f.force = true; (f.cq = f.cq || []).push({ partial: null, cb }); markDirty(f); }
    }
    Component.prototype.isReactComponent = {};
    class PureComponent extends Component { }
    PureComponent.prototype.isPureReactComponent = true;
    function createContext(def) { const ctx = { $$typeof: CONS, _default: def, _cur: def, displayName: undefined }; ctx.Provider = { $$typeof: PROV, _context: ctx }; ctx.Consumer = { $$typeof: CONSUMER, _context: ctx }; return ctx; }
    const memo = (type, compare) => ({ $$typeof: MEMO, type, compare: compare || null });
    const forwardRef = render => ({ $$typeof: FWD, render });
    const createRef = () => ({ current: null });
    const createPortal = (children, container, key) => ({ $$typeof: PORTAL, children, container, key: key === undefined ? null : String(key) });
    const lazy = () => { throw new Error('React.lazy is not supported in KapiReact'); };

    /* ---------- fibers ---------- */
    let rendering = null, hookIdx = 0;
    let effects = [], layouts = [], deletions = [], classCbs = [], refOps = [], focusOps = [];
    const dirty = new Set();
    let batch = 0, scheduled = false, flushing = false;
    const roots = [];
    function compName(t) { if (!t) return String(t); if (typeof t === 'string') return t; if (typeof t === 'function') return t.displayName || t.name || 'Anonymous'; if (t.$$typeof === MEMO) return compName(t.type); if (t.$$typeof === FWD) return t.render.displayName || t.render.name || 'ForwardRef'; if (t.$$typeof === PROV || t.$$typeof === CONS) return 'Context.Provider'; if (t.$$typeof === CONSUMER) return 'Context.Consumer'; return 'Unknown'; }
    function kindOf(t) {
      if (t === '#text') return 'text';
      if (typeof t === 'string') return 'host';
      if (typeof t === 'function') return t.prototype && t.prototype.isReactComponent ? 'class' : 'fn';
      if (t === FRAG || t === STRICT || t === SUSP || t === PROFILER) return 'frag';
      if (t && (t.$$typeof === PROV || t.$$typeof === CONS)) return 'provider';
      if (t && t.$$typeof === CONSUMER) return 'consumer';
      if (t && t.$$typeof === MEMO) return 'memo';
      if (t && t.$$typeof === FWD) return 'forward';
      if (t === PORTAL) return 'portal';
      return 'invalid';
    }
    function ownerName(f) { while (f) { if (f.kind === 'fn' || f.kind === 'class' || f.kind === 'forward') return compName(f.type); f = f.parent; } return null; }
    function invalidType(t, owner) {
      const got = t === undefined ? 'undefined' : t === null ? 'null' : Array.isArray(t) ? 'array' : typeof t === 'object' ? 'object' : typeof t;
      let msg = `Element type is invalid: expected a string (for built-in components) or a class/function (for composite components) but got: ${got}.`;
      if (t === undefined || (typeof t === 'object' && t !== null)) msg += " You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.";
      if (owner) msg += `\n\nCheck the render method of \`${owner}\`.`;
      return new Error(msg);
    }
    function normalize(children, parent) {
      const out = []; const seen = new Set(); const owner = ownerName(parent);
      const add = (c, k) => {
        if (c === null || c === undefined || typeof c === 'boolean') return;
        if (typeof c === 'string' || typeof c === 'number' || typeof c === 'bigint') { out.push({ k, el: String(c), type: '#text' }); return; }
        if (c.$$typeof === EL) { out.push({ k, el: c, type: c.type }); return; }
        if (c.$$typeof === PORTAL) { out.push({ k, el: c, type: PORTAL }); return; }
        if (typeof c === 'function') { warn('fnchild', 'Functions are not valid as a React child. This may happen if you return a Component instead of <Component /> from render. Or maybe you meant to call this function rather than return it.'); return; }
        if (typeof c === 'object' && typeof c.then === 'function') throw new Error('Objects are not valid as a React child (found: [object Promise]). If you meant to render a collection of children, use an array instead.');
        if (typeof c === 'object' && !Array.isArray(c)) throw new Error(`Objects are not valid as a React child (found: object with keys {${Object.keys(c).join(', ')}}). If you meant to render a collection of children, use an array instead.`);
      };
      const top = Array.isArray(children) && children.__s ? children : [children];
      top.forEach((c, i) => {
        if (Array.isArray(c)) {
          c.forEach((x, j) => {
            if (Array.isArray(x)) { x.forEach((y, m) => add(y, `${i}:${j}:${m}`)); return; }
            const hasKey = x && typeof x === 'object' && (x.$$typeof === EL || x.$$typeof === PORTAL) && x.key !== null;
            if (x && typeof x === 'object' && x.$$typeof === EL && !hasKey) warn('key:' + owner, `Each child in a list should have a unique "key" prop.${owner ? `\n\nCheck the render method of \`${owner}\`.` : ''} See https://react.dev/link/warning-keys for more information.`);
            const k = hasKey ? `${i}:k${x.key}` : `${i}:${j}`;
            if (hasKey) { if (seen.has(k)) warn('dupkey:' + x.key, `Encountered two children with the same key, \`${x.key}\`. Keys should be unique so that components maintain their identity across updates.`); seen.add(k); }
            add(x, k);
          });
        } else {
          const hasKey = c && typeof c === 'object' && c.$$typeof === EL && c.key !== null;
          add(c, hasKey ? 'k' + c.key : String(i));
        }
      });
      return out;
    }
    function mountFiber(item, parent) {
      const el = item.el;
      const f = { type: item.type, ckey: item.k, parent, kids: [], hooks: [], depth: parent.depth + 1, kind: kindOf(item.type), root: parent.root, svg: parent.svg || item.type === 'svg' };
      if (f.kind === 'text') f.text = el; else if (f.kind === 'portal') { f.props = { children: el.children }; f.container = el.container; } else { f.props = el.props; f.ref = el.ref; }
      if (f.kind === 'invalid') throw invalidType(item.type, ownerName(parent));
      renderFiber(f, true);
      return f;
    }
    function reconcile(f, children) {
      const items = normalize(children, f);
      const old = new Map(); for (const k of f.kids) old.set(k.ckey, k);
      const next = [];
      for (const it of items) {
        const o = old.get(it.k);
        if (o && o.type === it.type && !(o.kind === 'portal' && o.container !== it.el.container)) {
          old.delete(it.k);
          if (o.kind === 'text') { if (o.text !== it.el) { o.text = it.el; o.dom.nodeValue = it.el; } }
          else { const pp = o.props; o.props = o.kind === 'portal' ? { children: it.el.children } : it.el.props; const pr = o.ref; o.ref = it.el.ref; if (o.kind === 'memo' && !o.dirty && pp && memoEqual(o.type, pp, o.props) && pr === o.ref) { o.props = pp; } else renderFiber(o, false, pp, pr); }
          next.push(o);
        } else next.push(mountFiber(it, f));
      }
      old.forEach(o => deleteFiber(o));
      f.kids = next;
    }
    function memoEqual(t, a, b) { if (t.compare) return t.compare(a, b); return shallowEq(a, b); }
    function shallowEq(a, b) { if (Object.is(a, b)) return true; if (!a || !b) return false; const ka = Object.keys(a), kb = Object.keys(b); if (ka.length !== kb.length) return false; return ka.every(k => Object.prototype.hasOwnProperty.call(b, k) && Object.is(a[k], b[k])); }
    function hostNodes(f, out = []) {
      if (f.kind === 'host' || f.kind === 'text') { out.push(f.dom); return out; }
      if (f.kind === 'portal') return out;
      for (const k of f.kids) hostNodes(k, out);
      return out;
    }
    function hostParent(f) { let p = f.parent; while (p && p.kind !== 'host' && p.kind !== 'root' && p.kind !== 'portal') p = p.parent; return p; }
    function place(f) { // f is host/root/portal: order its DOM children
      const dom = f.kind === 'portal' ? f.container : f.dom;
      const nodes = []; for (const k of f.kids) hostNodes(k, nodes);
      let cur = f.kind === 'portal' ? (f.anchor || null) : dom.firstChild;
      if (f.kind === 'portal') { nodes.forEach(nd => { if (nd.parentNode !== dom) dom.appendChild(nd); }); return; }
      for (const nd of nodes) { if (nd === cur) { cur = cur.nextSibling; continue; } dom.insertBefore(nd, cur); }
    }
    function deleteFiber(f) { f.deleted = true; deletions.push(f); }
    function renderFiber(f, mount, prevProps, prevRef) {
      f.dirty = false; dirty.delete(f);
      switch (f.kind) {
        case 'text': f.dom = docOf(f).createTextNode(f.text); return;
        case 'host': {
          if (mount) { f.dom = f.svg ? docOf(f).createElementNS('http://www.w3.org/2000/svg', f.type) : docOf(f).createElement(f.type); f.dom.__krFiber = f; }
          updateProps(f, mount ? {} : prevProps || {}, f.props, mount);
          const p = f.props;
          if (p.dangerouslySetInnerHTML) { if (!mount && prevProps && prevProps.dangerouslySetInnerHTML && prevProps.dangerouslySetInnerHTML.__html === p.dangerouslySetInnerHTML.__html) { } else f.dom.innerHTML = p.dangerouslySetInnerHTML.__html; }
          else if (f.type === 'textarea') { if (mount && (p.value !== undefined || p.defaultValue !== undefined)) f.dom.value = p.value !== undefined ? p.value : p.defaultValue; }
          else { reconcile(f, p.children); place(f); }
          if (f.type === 'select' && (p.value !== undefined || (mount && p.defaultValue !== undefined))) { const v = p.value !== undefined ? p.value : p.defaultValue; if (!Array.isArray(v)) f.dom.value = v; }
          if (f.ref !== prevRef || mount) { if (!mount && prevRef) refOps.push([prevRef, null]); if (f.ref) refOps.push([f.ref, f.dom]); }
          if (mount && p.autoFocus) focusOps.push(f.dom);
          return;
        }
        case 'root': reconcile(f, f.props.children); place(f); return;
        case 'portal': reconcile(f, f.props.children); place(f); return;
        case 'frag': reconcile(f, f.props.children); return;
        case 'provider': { f.ctx = f.type.$$typeof === CONS ? f.type : f.type._context; f.value = f.props.value; reconcile(f, f.props.children); return; }
        case 'consumer': { const fn = f.props.children; const v = readContext(f, f.type._context); reconcile(f, typeof fn === 'function' ? fn(v) : null); return; }
        case 'memo': { const inner = f.type.type; reconcile(f, createElement(inner, Object.assign({}, f.props, f.ref ? { ref: f.ref } : {}))); return; }
        case 'forward': { const rf = f.type.render; const out = callComponent(f, () => rf(f.props, f.ref === undefined ? null : f.ref)); reconcile(f, out); pushEffects(f); return; }
        case 'fn': {
          const Comp = f.type; let out = callComponent(f, () => Comp(f.props));
          if (out && typeof out.then === 'function') {
            const props = f.props;
            if (f.asyncFor !== props) { f.asyncFor = props; f.asyncDone = false; out.then(v => { if (f.asyncFor !== props || f.deleted) return; f.asyncDone = true; f.asyncVal = v; markDirty(f); }, e => { if (!f.deleted) reportError(e, f); }); }
            out = f.asyncDone ? f.asyncVal : null;
          }
          if (out === undefined) out = null;
          reconcile(f, out); pushEffects(f); return;
        }
        case 'class': return renderClass(f, mount, prevProps);
      }
    }
    function docOf(f) { let p = f; while (p && !p.dom && p.kind !== 'portal') p = p.parent; if (p && p.kind === 'portal') return p.container.ownerDocument; return f.root.dom.ownerDocument; }
    function callComponent(f, call) {
      let n = 0, out;
      for (;;) {
        const prevR = rendering, prevH = hookIdx;
        rendering = f; hookIdx = 0; f.rerender = false; f.pend = []; f.lpend = [];
        let used = 0;
        try { out = call(); used = hookIdx; } finally { rendering = prevR; hookIdx = prevH; }
        if (f.hooksN !== undefined && used !== f.hooksN) throw new Error(used > f.hooksN ? 'Rendered more hooks than during the previous render.' : 'Rendered fewer hooks than expected. This may be caused by an accidental early return statement.');
        f.hooksN = used;
        if (!f.rerender) break;
        if (++n > 24) throw new Error('Too many re-renders. React limits the number of renders to prevent an infinite loop.');
      }
      return out;
    }
    function pushEffects(f) { for (const e of f.lpend) layouts.push(e); for (const e of f.pend) effects.push(e); f.pend = []; f.lpend = []; }
    function renderClass(f, mount, prevProps) {
      const T = f.type; let inst = f.inst, prevState = null;
      if (mount) {
        inst = f.inst = new T(f.props); inst.props = f.props; if (inst.state === undefined) inst.state = null; inst._fiber = f;
        if (T.contextType) inst.context = readContext(f, T.contextType);
        if (T.getDerivedStateFromProps) inst.state = Object.assign({}, inst.state, T.getDerivedStateFromProps(f.props, inst.state));
      } else {
        prevState = inst.state; prevProps = inst.props; let st = inst.state; const cbs = [];
        for (const u of (f.cq || [])) { const part = typeof u.partial === 'function' ? u.partial.call(inst, st, f.props) : u.partial; if (part !== null && part !== undefined) st = Object.assign({}, st, part); if (u.cb) cbs.push(u.cb); }
        f.cq = [];
        if (T.getDerivedStateFromProps) st = Object.assign({}, st, T.getDerivedStateFromProps(f.props, st));
        const force = f.force; f.force = false;
        let should = true;
        if (!force && inst.shouldComponentUpdate) should = inst.shouldComponentUpdate(f.props, st);
        else if (!force && T.prototype.isPureReactComponent) should = !shallowEq(prevProps, f.props) || !shallowEq(prevState, st);
        inst.props = f.props; inst.state = st; if (T.contextType) inst.context = readContext(f, T.contextType);
        cbs.forEach(cb => classCbs.push(() => cb.call(inst)));
        if (!should) return;
      }
      const prevR = rendering; rendering = f; let out;
      try { out = inst.render(); } finally { rendering = prevR; }
      if (out === undefined) out = null;
      reconcile(f, out);
      if (mount) { if (inst.componentDidMount) classCbs.push(() => inst.componentDidMount()); }
      else if (inst.componentDidUpdate) { const pp = prevProps, ps = prevState; classCbs.push(() => inst.componentDidUpdate(pp, ps)); }
      if (f.ref) refOps.push([f.ref, inst]);
    }
    function readContext(f, ctx) { let p = f.parent; while (p) { if (p.kind === 'provider' && p.ctx === ctx) return p.value; p = p.parent; } return ctx._default; }

    /* ---------- props → DOM ---------- */
    function evName(k, el) { let cap = false; if (k.endsWith('Capture')) { cap = true; k = k.slice(0, -7); } let n = EVT[k] || k.slice(2).toLowerCase(); if (k === 'onChange') n = TEXTLIKE(el) ? 'input' : 'change'; return { n, cap }; }
    function updateProps(f, prev, next, mount) {
      const el = f.dom;
      for (const k in prev) if (!(k in next) || next[k] === undefined) { if (k === 'children' || prev[k] === undefined) continue; setProp(f, el, k, undefined, prev[k]); }
      for (const k in next) { if (k === 'children') continue; const v = next[k], pv = prev[k]; if (v === pv && k !== 'value' && k !== 'checked' && !mount) continue; if (v === undefined && !(k in prev)) continue; setProp(f, el, k, v, pv, mount); }
      if (mount && /^(input|textarea|select)$/.test(el.localName) && !next.onChange && !next.readOnly && !next.disabled) {
        const hasChk = (el.type === 'checkbox' || el.type === 'radio') && next.checked !== undefined && next.checked !== null;
        const hasVal = next.value !== undefined && next.value !== null && !['button', 'checkbox', 'image', 'hidden', 'radio', 'reset', 'submit'].includes(el.type);
        if (hasChk || hasVal) warn('ro:' + ownerName(f), `You provided a \`${hasChk ? 'checked' : 'value'}\` prop to a form field without an \`onChange\` handler. This will render a read-only field. If the field should be mutable use \`${hasChk ? 'defaultChecked' : 'defaultValue'}\`. Otherwise, set either \`onChange\` or \`readOnly\`.`);
      }
      el.__krProps = next;
    }
    function setProp(f, el, k, v, pv, mount) {
      if (k === 'key' || k === 'ref' || k === 'dangerouslySetInnerHTML' || k === 'suppressHydrationWarning' || k === 'suppressContentEditableWarning') return;
      if (k[0] === 'o' && k[1] === 'n' && k.length > 2 && k[2] === k[2].toUpperCase()) {
        if (v !== undefined && v !== null && typeof v !== 'function') { warn('evfn:' + k, `Expected \`${k}\` listener to be a function, instead got a value of \`${typeof v}\` type.`); return; }
        const { n, cap } = evName(k, el); const key = n + (cap ? '!' : '');
        el.__krH = el.__krH || {};
        if (!el.__krL) el.__krL = {};
        el.__krH[key] = v || null;
        if (v && !el.__krL[key]) { const l = ev => dispatchReact(el, key, ev); el.__krL[key] = l; el.addEventListener(n, l, cap); }
        return;
      }
      if (k === 'style') {
        if (v !== undefined && v !== null && typeof v !== 'object') throw new Error("The `style` prop expects a mapping from style properties to values, not a string. For example, style={{marginRight: spacing + 'em'}} when using JSX.");
        const ps = pv || {}, ns = v || {};
        for (const s in ps) if (!(s in ns)) { if (s.startsWith('--')) el.style.removeProperty(s); else el.style[s] = ''; }
        for (const s in ns) { let x = ns[s]; if (x === null || x === undefined || typeof x === 'boolean') x = ''; else if (typeof x === 'number' && x !== 0 && !UNITLESS.has(s) && !s.startsWith('--')) x = x + 'px'; else x = String(x); if (s.startsWith('--')) el.style.setProperty(s, x); else el.style[s] = x; }
        return;
      }
      if (k === 'class') { warn('classattr', 'Invalid DOM property `class`. Did you mean `className`?'); }
      if (k === 'for') { warn('forattr', 'Invalid DOM property `for`. Did you mean `htmlFor`?'); }
      if (k === 'value') { if (v === undefined || v === null) { if (pv !== undefined && pv !== null && el.localName !== 'select') el.value = ''; return; } if (el.localName === 'select') return; if (String(el.value) !== String(v)) el.value = v; if (el.localName === 'input' && (el.type === 'checkbox' || el.type === 'radio')) el.setAttribute('value', v); return; }
      if (k === 'defaultValue') { if (mount && v !== undefined && el.localName !== 'select' && el.localName !== 'textarea') el.value = v; return; }
      if (k === 'checked') { el.checked = !!v; return; }
      if (k === 'defaultChecked') { if (mount) el.checked = !!v; return; }
      if (k === 'selected' && el.localName === 'option') { el.selected = !!v; return; }
      let name = ATTR[k] || k;
      if (f.svg) { if (!SVG_KEEP.has(k) && /[A-Z]/.test(k) && k !== 'className') name = k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()); if (k === 'className') name = 'class'; if (k === 'xlinkHref') name = 'href'; }
      else if (!k.startsWith('data-') && !k.startsWith('aria-')) name = name.toLowerCase();
      if (BOOL.has(k) || BOOL.has(name)) { if (v) el.setAttribute(name, ''); else el.removeAttribute(name); return; }
      if (v === undefined || v === null || (v === false && !k.startsWith('aria-') && !k.startsWith('data-'))) { el.removeAttribute(name); return; }
      if (typeof v === 'function' || typeof v === 'symbol') { warn('fnattr:' + k, `Invalid value for prop \`${k}\` on <${f.type}> tag.`); return; }
      el.setAttribute(name, v === true ? '' : String(v));
    }
    function dispatchReact(el, key, ev) {
      const h = el.__krH && el.__krH[key]; if (!h) return;
      try { if (!('nativeEvent' in ev)) { ev.nativeEvent = ev; ev.persist = () => { }; ev.isDefaultPrevented = () => ev.defaultPrevented; ev.isPropagationStopped = () => !!ev._stop; } } catch (e) { }
      batched(() => h(ev));
      restoreControlled(ev.target && ev.target.__krProps ? ev.target : el);
    }
    function restoreControlled(el) {
      const p = el && el.__krProps; if (!p) return;
      if (p.value !== undefined && p.value !== null && el.localName !== 'select' && !(el.type === 'checkbox' || el.type === 'radio')) { if (String(el.value) !== String(p.value)) el.value = p.value; }
      if (el.localName === 'select' && p.value !== undefined) el.value = p.value;
      if (p.checked !== undefined && (el.type === 'checkbox' || el.type === 'radio')) { if (el.checked !== !!p.checked) el.checked = !!p.checked; }
    }

    /* ---------- hooks ---------- */
    function hook(name) {
      if (!rendering || rendering.kind === 'class') throw new Error('Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app');
      const f = rendering, i = hookIdx++;
      let h = f.hooks[i];
      if (h && h.name !== name) throw new Error(`Rendered a different hook (${name}) than during the previous render (${h.name}). Hooks must be called in the same order on every render – do not call them inside conditions or loops.`);
      return { f, i, h };
    }
    const basic = (s, a) => (typeof a === 'function' ? a(s) : a);
    function useReducer(reducer, initArg, init) {
      const { f, i, h: h0 } = hook('useReducer'); let h = h0;
      if (!h) { const st = init === basic ? (typeof initArg === 'function' ? initArg() : initArg) : init ? init(initArg) : initArg; h = f.hooks[i] = { name: 'useReducer', state: st, q: [] }; h.dispatch = a => dispatchAction(f, h, a); }
      h.reducer = reducer;
      if (h.q.length) { let s = h.state; for (const u of h.q) s = (u.eager !== undefined && u.base === s && u.red === reducer) ? u.eager : reducer(s, u.a); h.q = []; h.state = s; }
      return [h.state, h.dispatch];
    }
    function dispatchAction(f, h, a) {
      if (f.deleted) return;
      if (rendering === f) { h.q.push({ a }); f.rerender = true; return; }
      if (!h.q.length && !f.dirty && h.reducer) { const next = h.reducer(h.state, a); if (Object.is(next, h.state)) return; h.q.push({ a, eager: next, base: h.state, red: h.reducer }); markDirty(f); return; }
      h.q.push({ a }); markDirty(f);
    }
    const useState = init => { const r = useReducer(basic, init, basic); return r; };
    function depsChanged(a, b) { if (!a || !b) return true; if (a.length !== b.length) return true; for (let k = 0; k < a.length; k++) if (!Object.is(a[k], b[k])) return true; return false; }
    function effectHook(name, fn, deps, layout) {
      const { f, i, h: h0 } = hook(name); let h = h0;
      if (typeof fn !== 'function') throw new Error(`${name} received a final argument that is not a function.`);
      if (deps !== undefined && deps !== null && !Array.isArray(deps)) warn('deps:' + name, `${name} received a final argument that is not an array (instead, received \`${typeof deps}\`). When specified, the final argument must be an array.`);
      if (!h) { h = f.hooks[i] = { name, deps: undefined, cleanup: null, mounted: false }; }
      if (!h.mounted || depsChanged(h.deps, deps)) (layout ? f.lpend : f.pend).push({ f, h, fn, deps });
    }
    const useEffect = (fn, deps) => effectHook('useEffect', fn, deps, false);
    const useLayoutEffect = (fn, deps) => effectHook('useLayoutEffect', fn, deps, true);
    const useInsertionEffect = useLayoutEffect;
    function useMemo(fn, deps) { const { f, i, h } = hook('useMemo'); if (h && !depsChanged(h.deps, deps)) return h.v; const v = fn(); f.hooks[i] = { name: 'useMemo', v, deps }; return v; }
    const useCallback = (fn, deps) => { const { f, i, h } = hook('useCallback'); if (h && !depsChanged(h.deps, deps)) return h.v; f.hooks[i] = { name: 'useCallback', v: fn, deps }; return fn; };
    function useRef(init) { const { f, i, h } = hook('useRef'); if (h) return h.v; const v = { current: init }; f.hooks[i] = { name: 'useRef', v }; return v; }
    function useContext(ctx) { const { f, i, h } = hook('useContext'); if (!h) f.hooks[i] = { name: 'useContext' }; if (!ctx || ctx.$$typeof !== CONS) throw new Error('useContext() expects a Context object created with createContext().'); return readContext(f, ctx); }
    function useId() { const { f, i, h } = hook('useId'); if (h) return h.v; const v = ':r' + (idN++).toString(32) + ':'; f.hooks[i] = { name: 'useId', v }; return v; }
    function useImperativeHandle(ref, create, deps) { effectHook('useLayoutEffect', () => { if (!ref) return; const v = create(); if (typeof ref === 'function') { ref(v); return () => ref(null); } ref.current = v; return () => { ref.current = null; }; }, deps, true); }
    const useDebugValue = () => { };
    const useTransition = () => [false, fn => fn()];
    const useDeferredValue = v => v;
    function useSyncExternalStore(subscribe, getSnapshot) { const [, force] = useState(0); const v = getSnapshot(); useEffect(() => subscribe(() => force(x => x + 1)), [subscribe]); return v; }
    function use(x) { if (x && x.$$typeof === CONS) return useContext(x); throw new Error('use() with promises is not supported in KapiReact – use useEffect + useState.'); }

    /* ---------- scheduling & commit ---------- */
    function markDirty(f) { f.dirty = true; dirty.add(f); schedule(); }
    function schedule() { if (batch || flushing) return; if (scheduled) return; scheduled = true; qmt(() => { scheduled = false; flush(); }); }
    function batched(fn) { batch++; try { return fn(); } finally { batch--; if (!batch && !flushing) flush(); } }
    function flushSync(fn) { let r; if (fn) { batch++; try { r = fn(); } finally { batch--; } } flush(); return r; }
    function reportError(e, f) {
      const stack = []; let p = f; while (p) { if (p.kind === 'fn' || p.kind === 'class' || p.kind === 'forward' || p.kind === 'memo') stack.push(compName(p.type)); p = p.parent; }
      const root = f ? f.root : null;
      if (root) { try { unmountRoot(root); } catch (x) { } }
      if (env.onError) env.onError(e, stack); else throw e;
    }
    let depth = 0;
    function flush() {
      if (flushing) return;
      flushing = true;
      let loops = 0;
      try {
        for (;;) {
          if (!dirty.size && !effects.length && !layouts.length && !deletions.length && !classCbs.length && !refOps.length) break;
          if (++loops > 50) { dirty.clear(); effects = []; layouts = []; throw new Error('Maximum update depth exceeded. This can happen when a component calls setState inside useEffect, but useEffect either doesn\'t have a dependency array, or one of the dependencies changes on every render.'); }
          const list = [...dirty].sort((a, b) => a.depth - b.depth);
          let errFiber = null;
          try {
            for (const f of list) { if (!f.dirty || f.deleted) { dirty.delete(f); continue; } errFiber = f; const hp = hostParent(f); renderFiber(f, false, f.props, f.ref); if (hp) place(hp); }
          } catch (e) { const ef = errFiber; dirty.clear(); effects = []; layouts = []; classCbs = []; reportError(e, ef); continue; }
          commit();
        }
      } finally { flushing = false; }
    }
    function runSafe(fn, f) { try { fn(); } catch (e) { reportError(e, f); } }
    function commit() {
      // mutation: deletions
      const dels = deletions; deletions = [];
      for (const d of dels) {
        const walk = (x, top) => {
          if (x.kind === 'class' && x.inst && x.inst.componentWillUnmount) runSafe(() => x.inst.componentWillUnmount(), x);
          for (const h of x.hooks || []) if (h && h.name === 'useLayoutEffect' && h.cleanup) { const c = h.cleanup; h.cleanup = null; runSafe(c, x); }
          if (x.ref) refOps.push([x.ref, null]);
          x.kids.forEach(k => walk(k, false));
          x.deleted = true; dirty.delete(x);
          void top;
        };
        walk(d, true);
        if (d.kind === 'portal') hostNodesDeep(d).forEach(nd => nd.parentNode && nd.parentNode.removeChild(nd));
        else hostNodes(d).forEach(nd => { if (nd.parentNode) nd.parentNode.removeChild(nd); });
      }
      // refs
      const rops = refOps; refOps = [];
      for (const [r, v] of rops) { if (typeof r === 'function') runSafe(() => r(v)); else if (r && typeof r === 'object') r.current = v; }
      // layout effects
      const ls = layouts; layouts = [];
      for (const e of ls) if (e.h.cleanup) { const c = e.h.cleanup; e.h.cleanup = null; runSafe(c, e.f); }
      for (const e of ls) { if (e.f.deleted) continue; e.h.deps = e.deps; e.h.mounted = true; runSafe(() => { const c = e.fn(); e.h.cleanup = typeof c === 'function' ? c : null; }, e.f); }
      const cbs = classCbs; classCbs = [];
      cbs.forEach(cb => runSafe(cb));
      const fo = focusOps; focusOps = []; fo.forEach(el => { try { el.focus(); } catch (e) { } });
      // passive effects: unmount cleanups, then update cleanups, then creates
      for (const d of dels) { const walk = x => { for (const h of x.hooks || []) if (h && h.name === 'useEffect' && h.cleanup) { const c = h.cleanup; h.cleanup = null; runSafe(c, x); } x.kids.forEach(walk); }; walk(d); }
      const es = effects; effects = [];
      for (const e of es) if (e.h.cleanup && !e.f.deleted) { const c = e.h.cleanup; e.h.cleanup = null; runSafe(c, e.f); }
      for (const e of es) { if (e.f.deleted) continue; e.h.deps = e.deps; e.h.mounted = true; runSafe(() => { const c = e.fn(); if (c && typeof c.then === 'function') warn('asyncEffect', 'useEffect must not return anything besides a function, which is used for clean-up. It looks like you wrote useEffect(async () => ...) or returned a Promise. Instead, write the async function inside your effect and call it immediately.'); e.h.cleanup = typeof c === 'function' ? c : null; }, e.f); }
    }
    function hostNodesDeep(f) { const out = []; for (const k of f.kids) hostNodes(k, out); return out; }
    function unmountRoot(root) { root.kids.forEach(k => deleteFiber(k)); root.kids = []; commit(); root.dom.textContent = ''; }

    /* ---------- roots ---------- */
    function createRoot(container) {
      if (!container || (container.nodeType !== 1 && container.nodeType !== 11 && container.nodeType !== 9)) throw new Error('Target container is not a DOM element.');
      const root = { kind: 'root', dom: container, kids: [], hooks: [], depth: 0, props: { children: null }, type: 'root' };
      root.root = root; let first = true;
      roots.push(root);
      return {
        render(el) { root.props = { children: el }; if (first) { first = false; container.textContent = ''; } markDirty(root); },
        unmount() { batched(() => unmountRoot(root)); }, _root: root
      };
    }
    function legacyRender(el, container) { const r = container.__krRoot || (container.__krRoot = createRoot(container)); r.render(el); flush(); }
    function findDOMNode() { return null; }

    const React = {
      createElement, cloneElement, isValidElement, Children, Component, PureComponent, Fragment: FRAG, StrictMode: STRICT, Suspense: SUSP, Profiler: PROFILER,
      createContext, memo, forwardRef, createRef, lazy, useState, useReducer, useEffect, useLayoutEffect, useInsertionEffect, useMemo, useCallback, useRef, useContext,
      useId, useImperativeHandle, useDebugValue, useTransition, useDeferredValue, useSyncExternalStore, use, startTransition: fn => fn(), version: '19.2.0'
    };
    React.default = React; React.__esModule = true;
    const ReactDOM = { createRoot, hydrateRoot: (c, el) => { const r = createRoot(c); r.render(el); return r; }, render: legacyRender, createPortal, flushSync, findDOMNode, unmountComponentAtNode: c => { if (c.__krRoot) { c.__krRoot.unmount(); return true; } return false; }, version: '19.2.0' };
    ReactDOM.default = ReactDOM; ReactDOM.__esModule = true;
    const jsxRuntime = { jsx: (t, p, k) => createElement(t, Object.assign({}, p, k !== undefined ? { key: k } : {})), jsxs: (t, p, k) => createElement(t, Object.assign({}, p, k !== undefined ? { key: k } : {})), Fragment: FRAG };
    return { React, ReactDOM, jsxRuntime, h: createElement, F: FRAG, flush, batched, roots, isBusy: () => dirty.size > 0 || scheduled };
  }
  KR.createReact = createReact;
  if (typeof module !== 'undefined' && module.exports) module.exports = KR;
})(typeof window !== 'undefined' ? window : globalThis);
