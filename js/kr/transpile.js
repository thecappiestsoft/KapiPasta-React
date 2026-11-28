/* ===== KapiReact: transpiler =====
   JS/JSX/TS -> plain JS that runs inside a module wrapper (see js/kr/run.js):
   - JSX -> __h(type, props, ...children)          (automatic runtime: no `import React` needed)
   - import/export -> require()/exports (live bindings via getters)
   - TypeScript: types, interfaces, type aliases, generics, `as`, `!` are removed; enums become objects
   - loops get a guard (__t / __it) so an endless loop stops instead of freezing the page
   Line numbers are preserved, so errors point to the student's line.                      */
(function (G) {
  'use strict';
  const KR = G.KR = G.KR || {};
  class KRSyntaxError extends Error {
    constructor(msg, line, col, file) { super(msg); this.name = 'SyntaxError'; this.line = line; this.col = col; this.file = file; this.kr = true; }
  }
  KR.SyntaxError = KRSyntaxError;
  const isIdStart = c => !!c && /[A-Za-z_$À-￿]/.test(c);
  const isIdPart = c => !!c && /[\w$À-￿]/.test(c);
  const KW_EXPR = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await', 'extends']);
  const STMT_KW = new Set(['if', 'for', 'while', 'return', 'function', 'const', 'let', 'var', 'class', 'switch', 'try', 'throw', 'do', 'break', 'continue', 'import', 'export']);
  const TS_MODS = new Set(['public', 'private', 'protected', 'readonly', 'override', 'declare', 'abstract']);
  const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", copy: '©', reg: '®', hellip: '…', mdash: '—', ndash: '–', middot: '·', times: '×', rarr: '→', larr: '←', hearts: '♥', deg: '°', euro: '€', bull: '•' };
  const decodeEnt = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] !== undefined ? ENT[e] : m));
  const nl = s => { const m = s.match(/\n/g); return m ? m.join('') : ''; };

  function transpile(src, opts = {}) {
    const ts = !!opts.ts, file = opts.file || 'index.js';
    src = String(src).replace(/\r\n?/g, '\n');
    if (src.startsWith('#!')) src = src.replace(/^#![^\n]*/, '');
    const n = src.length;
    let i = 0;
    const exps = [];            // [exported, local]
    const reexp = [];
    let esm = false, tla = false;
    const tsi = { vars: [], funcs: {}, ifaces: {}, aliases: {}, calls: [], jsx: [], comps: {} };
    let prev = null;            // last significant token: {t, v, p}
    const frames = [{ kind: 'top', tern: 0 }];
    const top = () => frames[frames.length - 1];

    function lineCol(p) { let line = 1, col = 1; for (let k = 0; k < p && k < n; k++) { if (src[k] === '\n') { line++; col = 1; } else col++; } return { line, col }; }
    function err(msg, p = i) { const { line, col } = lineCol(p); throw new KRSyntaxError(msg, line, col, file); }
    const OBJ_PUNCT = new Set(['=', '(', ',', '[', '?', '||', '&&', '??', '...', '+', '-', '*', '/', '%', '!', '<', '>', '<=', '>=', '==', '===', '!=', '!==', '+=', '-=', '*=', '||=', '&&=', '??=', '**']);
    function isObjCtx(f) {
      if (!prev) return false;
      if (prev.t === 'name') return ['return', 'typeof', 'in', 'of', 'yield', 'await', 'case', 'void', 'delete', 'throw'].includes(prev.v);
      if (prev.t !== 'punct') return false;
      if (prev.v === ':') return f.kind !== 'brace' || f.btype === 'obj';
      return OBJ_PUNCT.has(prev.v);
    }
    function exprAllowed() {
      if (!prev) return true;
      if (prev.t === 'name') return KW_EXPR.has(prev.v);
      if (prev.t === 'num' || prev.t === 'str' || prev.t === 'tmpl' || prev.t === 'regex' || prev.t === 'jsx') return false;
      if (prev.t === 'punct') return !(prev.v === ')' || prev.v === ']' || prev.v === '}' || prev.v === '++' || prev.v === '--');
      return true;
    }
    // skip whitespace + comments, returns new position
    function ws(p) {
      for (;;) {
        while (p < n && /\s/.test(src[p])) p++;
        if (src[p] === '/' && src[p + 1] === '/') { while (p < n && src[p] !== '\n') p++; continue; }
        if (src[p] === '/' && src[p + 1] === '*') { const e = src.indexOf('*/', p + 2); if (e < 0) err('Unterminated comment', p); p = e + 2; continue; }
        return p;
      }
    }
    function readName(p) { let q = p; while (q < n && isIdPart(src[q])) q++; return src.slice(p, q); }
    function strEnd(p) { const q = src[p]; let k = p + 1; while (k < n) { const c = src[k]; if (c === '\\') { k += 2; continue; } if (c === q) return k + 1; if (c === '\n' && q !== '`') err('Unterminated string constant', p); k++; } err('Unterminated string constant', p); }
    function tmplEndRaw(p) { // raw skip of a template literal (used inside types / lookahead)
      let k = p + 1, d = 0;
      while (k < n) { const c = src[k]; if (c === '\\') { k += 2; continue; } if (c === '`' && !d) return k + 1; if (c === '$' && src[k + 1] === '{') { d++; k += 2; continue; } if (c === '}' && d) { d--; } k++; }
      err('Unterminated template', p);
    }
    function balanced(p, o, c) {
      let d = 0, k = p;
      while (k < n) {
        const ch = src[k];
        if (ch === '"' || ch === "'") { k = strEnd(k); continue; }
        if (ch === '`') { k = tmplEndRaw(k); continue; }
        if (ch === '/' && (src[k + 1] === '/' || src[k + 1] === '*')) { k = ws(k); continue; }
        if (ch === o) d++; else if (ch === c) { d--; if (!d) return k + 1; }
        k++;
      }
      err(`Expected '${c}'`, p);
    }
    function balancedAngle(p) {
      let d = 0, k = p;
      while (k < n) {
        const ch = src[k];
        if (ch === '"' || ch === "'") { k = strEnd(k); continue; }
        if (ch === '=' && src[k + 1] === '>') { k += 2; continue; }
        if (ch === '(' ) { k = balanced(k, '(', ')'); continue; }
        if (ch === '{') { k = balanced(k, '{', '}'); continue; }
        if (ch === '<') d++; else if (ch === '>') { d--; if (!d) return k + 1; }
        else if (ch === ';' || (ch === '\n' && d > 3)) return -1;
        k++;
      }
      return -1;
    }
    /* ---- TypeScript type skipper ---- */
    function typeAt(p) { // returns end position of a type starting at p (after ws)
      p = ws(p);
      if (src[p] === '|' || (src[p] === '&' && src[p + 1] !== '&')) p = ws(p + 1);
      p = tInter(p);
      for (;;) { const q = ws(p); if (src[q] === '|' && src[q + 1] !== '|' && src[q + 1] !== '=') p = tInter(q + 1); else break; }
      // conditional type  A extends B ? C : D
      { const q = ws(p); if (src.startsWith('extends', q) && !isIdPart(src[q + 7])) { let r = typeAt(q + 7); r = ws(r); if (src[r] === '?') { r = typeAt(r + 1); r = ws(r); if (src[r] === ':') return typeAt(r + 1); } } }
      return p;
    }
    function tInter(p) { p = tPost(p); for (;;) { const q = ws(p); if (src[q] === '&' && src[q + 1] !== '&' && src[q + 1] !== '=') p = tPost(q + 1); else break; } return p; }
    function tPost(p) {
      p = tPrim(p);
      for (;;) { let q = p; while (q < n && (src[q] === ' ' || src[q] === '\t')) q++; if (src[q] === '[') { p = balanced(q, '[', ']'); } else break; }
      return p;
    }
    function tPrim(p) {
      p = ws(p); const c = src[p];
      if (c === '(') { const q = balanced(p, '(', ')'); const r = ws(q); if (src[r] === '=' && src[r + 1] === '>') return typeAt(r + 2); return q; }
      if (c === '{') return balanced(p, '{', '}');
      if (c === '[') return balanced(p, '[', ']');
      if (c === '"' || c === "'") return strEnd(p);
      if (c === '`') return tmplEndRaw(p);
      if (c === '<') { const q = balancedAngle(p); if (q < 0) err('Type expected', p); return tPrim(q); } // generic fn type <T>(x: T) => T
      if (c === '-' || /\d/.test(c)) { let q = p + 1; while (q < n && /[\d.]/.test(src[q])) q++; return q; }
      if (isIdStart(c)) {
        const w = readName(p);
        if (['keyof', 'typeof', 'readonly', 'unique', 'infer', 'asserts'].includes(w)) return tPrim(p + w.length);
        if (w === 'new') return tPrim(p + 3);
        let q = p + w.length;
        while (src[q] === '.' && isIdStart(src[q + 1])) q += 1 + readName(q + 1).length;
        const r = ws(q);
        if (src[r] === '<') { const e = balancedAngle(r); if (e > 0) q = e; }
        if (src.startsWith('is', ws(q)) && !isIdPart(src[ws(q) + 2]) && (w !== 'is')) { const s = ws(q); if (/\s/.test(src[s - 1] || '')) return typeAt(s + 2); }
        return q;
      }
      err('Type expected', p);
    }
    // try generic type arguments at p (src[p] === '<'): returns end or -1; must be followed by one of `allowed`
    function tryTypeArgs(p, allowed) {
      const e = balancedAngle(p); if (e < 0) return -1;
      const inner = src.slice(p + 1, e - 1);
      if (/[;]|&&|\|\||[+*%!]|==/.test(inner.replace(/=>/g, ''))) return -1;
      const r = ws(e);
      for (const a of allowed) if (src.startsWith(a, r)) return e;
      return -1;
    }
    const tText = (a, b) => src.slice(a, b).replace(/\s+/g, ' ').trim();

    /* ---- main scanner: returns output code for a region ---- */
    function emitStrip(a, b) { return nl(src.slice(a, b)); }

    function scan(endCh) { // scans until unmatched endCh (')', ']', '}') or EOF; returns code (without the closing char)
      let out = '';
      const base = frames.length;
      while (i < n) {
        const c = src[i];
        // whitespace & comments
        if (c === ' ' || c === '\t' || c === '\n') {
          if (c === '\n') { const f = top(); if (f.inDecl && prev && (prev.t !== 'punct' || [')', ']', '}'].includes(prev.v))) { const q = ws(i); if (src[q] !== ',' && src[q] !== '=' && src[q] !== '.' && src[q] !== '?' && src[q] !== ':') { f.inDecl = false; f.exportDecl = false; } } }
          out += c; i++; continue;
        }
        if (c === '/' && src[i + 1] === '/') { const e = src.indexOf('\n', i); const k = e < 0 ? n : e; out += src.slice(i, k); i = k; continue; }
        if (c === '/' && src[i + 1] === '*') { const e = src.indexOf('*/', i + 2); if (e < 0) err('Unterminated comment'); out += src.slice(i, e + 2); i = e + 2; continue; }
        if (c === '"' || c === "'") { const e = strEnd(i); out += src.slice(i, e); i = e; prev = { t: 'str' }; continue; }
        if (c === '`') { out += scanTemplate(); prev = { t: 'tmpl' }; continue; }
        if (/\d/.test(c) || (c === '.' && /\d/.test(src[i + 1]))) {
          let k = i; if (src[k] === '0' && /[xXbBoO]/.test(src[k + 1])) { k += 2; while (k < n && /[\w]/.test(src[k])) k++; }
          else { while (k < n && /[\d_]/.test(src[k])) k++; if (src[k] === '.') { k++; while (k < n && /[\d_]/.test(src[k])) k++; } if (/[eE]/.test(src[k]) && /[\d+-]/.test(src[k + 1])) { k += 2; while (k < n && /\d/.test(src[k])) k++; } if (src[k] === 'n') k++; }
          out += src.slice(i, k); i = k; prev = { t: 'num' }; continue;
        }
        if (isIdStart(c) || c === '#') {
          const w = (c === '#' ? '#' : '') + readName(c === '#' ? i + 1 : i);
          const afterDot = prev && prev.t === 'punct' && (prev.v === '.' || prev.v === '?.');
          const r = handleWord(w, afterDot);
          if (r !== null) { out += r; continue; }
          out += w; i += w.length; prev = { t: 'name', v: afterDot ? '.' + w : w, p: i - w.length };
          continue;
        }
        // regex
        if (c === '/' && exprAllowed()) {
          let k = i + 1, cls = false;
          while (k < n) { const ch = src[k]; if (ch === '\\') { k += 2; continue; } if (ch === '\n') err('Invalid regular expression: missing /'); if (ch === '[') cls = true; else if (ch === ']') cls = false; else if (ch === '/' && !cls) break; k++; }
          k++; while (k < n && /[a-z]/.test(src[k])) k++;
          out += src.slice(i, k); i = k; prev = { t: 'regex' }; continue;
        }
        // JSX
        if (c === '<' && exprAllowed() && (isIdStart(src[i + 1]) || src[i + 1] === '>')) {
          if (ts && prev && prev.t === 'punct' && prev.v === '(' ) { /* <T>(x) arrow generics are not supported – treat as JSX */ }
          out += parseJSX(); prev = { t: 'jsx' }; continue;
        }
        // TS generics after a name: f<T>(...), useState<string>(...), new Map<string, number>()
        if (c === '<' && ts && prev && prev.t === 'name' && !KW_EXPR.has(prev.v)) {
          const e = tryTypeArgs(i, ['(', '`', '{', 'extends', 'implements', '=']);
          if (e > 0) { out += emitStrip(i, e); i = e; continue; }
        }
        // punctuation
        const p3 = src.substr(i, 4);
        let pu = null;
        for (const cand of ['>>>=', '...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '**', '<<', '>>']) if (p3.startsWith(cand)) { pu = cand; break; }
        if (pu === '?.' && /\d/.test(src[i + 2])) pu = null;
        if (!pu) pu = c;
        const f = top();
        if (pu === ')' || pu === ']' || pu === '}') {
          if (frames.length === base) { if (endCh === pu) { i++; return out; } err(`Unexpected token '${pu}'`); }
          const fr = frames.pop();
          const expect = { paren: ')', bracket: ']', brace: ']' }[fr.kind] || '}';
          const need = fr.kind === 'paren' ? ')' : fr.kind === 'bracket' ? ']' : '}';
          if (need !== pu) err(`Unexpected token '${pu}'`);
          void expect;
          if (fr.forCond) out += ')';
          if (fr.ofWrap) out += ')';
          if (fr.loopWrap) out += ')';
          out += pu; i++;
          prev = { t: 'punct', v: pu, frame: fr };
          if (fr.kind === 'brace' && fr.classBody) prev.classEnd = true;
          continue;
        }
        if (pu === '(' || pu === '[' || pu === '{') {
          const fr = { kind: pu === '(' ? 'paren' : pu === '[' ? 'bracket' : 'brace', tern: 0 };
          if (pu === '{') {
            if (f.pendingClass) { fr.classBody = true; f.pendingClass = false; fr.btype = 'class'; }
            else if (prev && prev.t === 'punct' && prev.v === '=>') { fr.btype = 'block'; fr.fn = true; }
            else if (prev && prev.t === 'punct' && prev.v === ')' && prev.frame && prev.frame.params) { fr.btype = 'block'; fr.fn = true; }
            else if (isObjCtx(f)) fr.btype = 'obj';
            else fr.btype = 'block';
            if (f.fnBodyNext) { fr.fn = true; f.fnBodyNext = false; }
          }
          if (pu === '(') {
            if (f.loopNext === 'while') { fr.loopWrap = true; f.loopNext = null; out += '(__t()&&('; i++; frames.push(fr); prev = { t: 'punct', v: '(' }; continue; }
            if (f.loopNext === 'for') { fr.forLoop = true; fr.semis = 0; f.loopNext = null; }
            if (prev && prev.t === 'name' && (prev.v === 'function' || (prev.fnName))) fr.params = true;
            else if (prev && prev.t === 'name' && !KW_EXPR.has(prev.v) && !['if', 'while', 'for', 'switch', 'catch', 'with'].includes(prev.v) && (f.classBody || f.btype === 'obj')) fr.params = true;
            else if (prev && prev.t === 'name' && (prev.v === 'async')) fr.params = true;
            else if (prev && prev.t === 'name' && (prev.v === 'constructor' || prev.v === 'get' || prev.v === 'set')) fr.params = true;
            if (prev && prev.t === 'name' && prev.v === 'catch') fr.params = true;
          }
          frames.push(fr); out += pu; i++; prev = { t: 'punct', v: pu }; continue;
        }
        // statement-level `;` handling
        if (pu === ';') {
          if (f.kind === 'paren' && !f.forLoop) err('missing ) after argument list');
          if (f.kind === 'bracket' || (f.kind === 'brace' && f.btype === 'obj')) err("Unexpected token ';'");
          if (f.forLoop) {
            f.semis++;
            if (f.semis === 1) { out += ';'; i++; const q = ws(i); if (src[q] === ';') out += '__t()'; else { out += '__t()&&('; f.forCond = true; } prev = { t: 'punct', v: ';' }; continue; }
            if (f.semis === 2 && f.forCond) { out += ')'; f.forCond = false; }
          }
          f.inDecl = false; f.declName = false; f.exportDecl = false;
          out += ';'; i++; prev = { t: 'punct', v: ';' }; continue;
        }
        if (pu === '?') {
          if (ts) { const q = ws(i + 1); if (src[q] === ':' || ((src[q] === ',' || src[q] === ')' || src[q] === '=') && src[q + 1] !== '=' && f.kind === 'paren')) { i++; prev = { t: 'name', v: '?opt' }; continue; } }
          f.tern++;
        }
        if (pu === ':') {
          if (f.tern > 0) { f.tern--; out += ':'; i++; prev = { t: 'punct', v: ':' }; continue; }
          if (ts) {
            const annot = (prev && prev.t === 'punct' && prev.v === ')') // return type
              || f.kind === 'paren' || (f.kind === 'brace' && f.classBody) || (f.inDecl && f.declName)
              || (prev && prev.t === 'name' && prev.v === '?opt');
            if (annot && !(f.kind === 'brace' && f.btype === 'obj' && !(prev && prev.t === 'punct' && prev.v === ')'))) {
              const st = i + 1; const e = typeAt(st);
              const typ = tText(st, e);
              if (f.inDecl && f.declName && f.lastDeclName) { f.lastDeclType = typ; tsi.vars.push({ name: f.lastDeclName, type: typ, p: f.lastDeclP, after: e }); }
              if (f.kind === 'paren' && f.params !== false && prev && prev.t === 'name') (f.ptypes = f.ptypes || []).push({ name: prev.v, type: typ });
              if (f.kind === 'paren' && prev && prev.t === 'punct' && prev.v === '}' ) (f.ptypes = f.ptypes || []).push({ name: '{}', type: typ });
              out += emitStrip(i, e); i = e;
              continue;
            }
          }
        }
        if (pu === '=' ) { if (f.inDecl) f.declName = false; }
        if (pu === ',' ) { if (f.inDecl) { f.declName = true; } }
        if (pu === '=>' ) { prev = { t: 'punct', v: '=>' }; out += '=>'; i += 2; continue; }
        // TS non-null assertion x!
        if (ts && pu === '!' && prev && !exprAllowed() && src[i + 1] !== '=') { i++; continue; }
        out += pu; i += pu.length; prev = { t: 'punct', v: pu };
      }
      if (endCh) err(`Unexpected end of input – missing '${endCh}'`, n);
      if (frames.length > base) err(`Unexpected end of input – missing '${{ paren: ')', bracket: ']', brace: '}' }[top().kind]}'`, n);
      return out;
    }

    function scanTemplate() {
      let out = '`'; i++;
      while (i < n) {
        const ch = src[i];
        if (ch === '\\') { out += src.slice(i, i + 2); i += 2; continue; }
        if (ch === '`') { out += '`'; i++; return out; }
        if (ch === '$' && src[i + 1] === '{') {
          out += '${'; i += 2;
          const save = prev; prev = null; frames.push({ kind: 'expr', tern: 0 });
          const base = frames.length;
          const inner = scanExprUntilBrace(base);
          out += inner + '}';
          prev = save; continue;
        }
        out += ch; i++;
      }
      err('Unterminated template literal');
    }
    // scan an embedded expression until the matching `}` (template ${...} or JSX {...})
    function scanExprUntilBrace(base) {
      // frames[base-1] is an 'expr' frame; reuse scan with endCh '}' by temporarily popping it
      frames.pop();
      const r = scan('}');
      return r;
    }

    /* ---- words: keywords with special handling ---- */
    function handleWord(w, afterDot) {
      const f = top();
      if (afterDot) return null;
      const atStmt = !prev || (prev.t === 'punct' && (prev.v === ';' || prev.v === '}' || prev.v === '{')) || isNewlineBefore(i);
      if (w === 'import') {
        const q = ws(i + 6);
        if (src[q] === '(') { i += 6; prev = { t: 'name', v: '__import' }; return '__import'; }
        if (src[q] === '.') { i += 6; prev = { t: 'name', v: '__importMeta' }; return '__importMeta'; }
        if (frames.length === 1) return doImport();
      }
      if (w === 'export' && frames.length === 1) return doExport();
      if (w === 'while' || w === 'for') {
        f.loopNext = w; i += w.length; prev = { t: 'name', v: w };
        if (w === 'for') { const q = ws(i); if (src.startsWith('await', q)) { const s = src.slice(i, q + 5); i = q + 5; return w + s; } }
        return w;
      }
      if (w === 'of' && f.forLoop && f.semis === 0 && prev && (prev.t === 'name' || (prev.t === 'punct' && (prev.v === ']' || prev.v === '}')))) {
        i += 2; f.ofWrap = true; prev = { t: 'name', v: 'of' }; return 'of __it(';
      }
      if (w === 'await' && !f.fn && !frames.some(x => x.fn)) tla = true;
      if (w === 'let' || w === 'const' || w === 'var') { if (!(prev && prev.t === 'punct' && prev.v === '.')) { f.inDecl = true; f.declName = true; } }
      if (w === 'class') { f.pendingClass = true; }
      if (w === 'function') { const save = i; i += 8; let q = ws(i); if (src[q] === '*') q = ws(q + 1); const nm = readName(q); prev = { t: 'name', v: 'function' }; if (nm) { const out = src.slice(save, q) + nm; i = q + nm.length; prev = { t: 'name', v: nm, fnName: true }; f.lastFn = nm; if (ts) f.lastFnP = q; return out; } return 'function'; }
      if (ts) {
        if ((w === 'interface' || w === 'type') && atStmt) {
          const q = ws(i + w.length); const nm = readName(q);
          if (nm && (w === 'interface' || src[ws(q + nm.length)] === '=' || src[ws(q + nm.length)] === '<')) return tsDecl(w, i, nm, q);
        }
        if (w === 'enum' && atStmt) return tsEnum(i);
        if (w === 'declare' && atStmt) { const e = stmtEnd(i); const s = emitStrip(i, e); i = e; return s; }
        if (w === 'abstract' && /^\s*class\b/.test(src.slice(i + 8, i + 20))) { i += 8; return ''; }
        if ((w === 'implements') && f.pendingClass) { let q = i + 10; while (q < n && src[q] !== '{') q++; const s = emitStrip(i, q); i = q; return s; }
        if (TS_MODS.has(w) && f.kind === 'brace' && f.classBody) { const q = ws(i + w.length); if (isIdStart(src[q]) || src[q] === '#' || src[q] === '[') { i += w.length; return ''; } }
        if (TS_MODS.has(w) && f.kind === 'paren' && f.params) { const q = ws(i + w.length); if (isIdStart(src[q])) { i += w.length; return ''; } }
        if ((w === 'as' || w === 'satisfies') && prev && !exprAllowed() && !(prev.t === 'name' && (prev.v === 'import' || prev.v === 'export'))) {
          const q = ws(i + w.length);
          if (isIdStart(src[q]) || src[q] === '{' || src[q] === '[' || src[q] === '(' || src[q] === '"' || src[q] === "'") {
            const e = src.startsWith('const', q) && !isIdPart(src[q + 5]) ? q + 5 : typeAt(q);
            const s = emitStrip(i, e); i = e; return s;
          }
        }
      }
      if (f.inDecl && f.declName && !['let', 'const', 'var'].includes(w)) { f.lastDeclName = w; f.lastDeclP = i; if (f.exportDecl) exps.push([w, w]); }
      return null;
    }
    function isNewlineBefore(p) { let k = p - 1; while (k >= 0 && (src[k] === ' ' || src[k] === '\t')) k--; return k < 0 || src[k] === '\n'; }
    function stmtEnd(p) { // end of a simple statement (for stripping `declare ...`, `type X = ...`)
      let k = p, d = 0;
      while (k < n) { const ch = src[k]; if (ch === '"' || ch === "'") { k = strEnd(k); continue; } if ('({['.includes(ch)) d++; else if (')}]'.includes(ch)) { d--; if (d < 0) return k; if (!d && ch === '}') { const q = ws(k + 1); if (src[q] !== '|' && src[q] !== '&') return k + 1; } } else if (ch === ';' && !d) return k + 1; else if (ch === '\n' && !d) { const q = ws(k); if (!/^[|&=.?:<>(]/.test(src[q] || '')) return k; } k++; }
      return n;
    }
    function tsDecl(w, start, nm, q) {
      let p = q + nm.length; p = ws(p);
      let gen = '';
      if (src[p] === '<') { const e = balancedAngle(p); gen = src.slice(p, e); p = ws(e); }
      if (w === 'interface') {
        let ext = [];
        if (src.startsWith('extends', p)) { let k = p + 7; while (k < n && src[k] !== '{') k++; ext = src.slice(p + 7, k).split(',').map(s => s.trim()).filter(Boolean); p = k; }
        if (src[p] !== '{') err("'{' expected", p);
        const e = balanced(p, '{', '}');
        tsi.ifaces[nm] = { props: parseMembers(p + 1, e - 1), ext, gen };
        let end = e; const r = ws(end); if (src[r] === ';') end = r + 1;
        const s = emitStrip(start, end); i = end; prev = { t: 'punct', v: ';' }; return s;
      }
      // type alias
      if (src[p] !== '=') err("'=' expected", p);
      const ts0 = ws(p + 1); const e = typeAt(p + 1);
      const body = src.slice(ts0, e).trim();
      tsi.aliases[nm] = { text: body.replace(/\s+/g, ' '), props: body.startsWith('{') ? parseMembers(ts0 + 1, e - 1) : null };
      let end = e; const r = ws(end); if (src[r] === ';') end = r + 1;
      const s = emitStrip(start, end); i = end; prev = { t: 'punct', v: ';' }; return s;
    }
    function parseMembers(a, b) { // { name?: type; ... } -> [{name, opt, type}]
      const props = []; let k = a;
      while (k < b) {
        k = ws(k); if (k >= b) break;
        if (src[k] === ';' || src[k] === ',') { k++; continue; }
        if (src.startsWith('readonly', k) && /\s/.test(src[k + 8])) k = ws(k + 8);
        if (src[k] === '[') { k = balanced(k, '[', ']'); k = ws(k); if (src[k] === ':') k = typeAt(k + 1); continue; }
        let nm; if (src[k] === '"' || src[k] === "'") { const e = strEnd(k); nm = src.slice(k + 1, e - 1); k = e; } else { nm = readName(k); if (!nm) { k++; continue; } k += nm.length; }
        k = ws(k); let opt = false; if (src[k] === '?') { opt = true; k = ws(k + 1); }
        let method = false; if (src[k] === '(' || src[k] === '<') { method = true; if (src[k] === '<') k = balancedAngle(k); k = balanced(k, '(', ')'); k = ws(k); }
        let type = 'any';
        if (src[k] === ':') { const e = typeAt(k + 1); type = tText(k + 1, e); k = e; }
        if (method) type = 'function';
        props.push({ name: nm, opt, type });
      }
      return props;
    }
    function tsEnum(start) {
      let p = ws(start + 4); const nm = readName(p); p = ws(p + nm.length);
      if (src[p] !== '{') err("'{' expected", p);
      const e = balanced(p, '{', '}');
      const body = src.slice(p + 1, e - 1);
      let v = 0; const parts = [];
      body.split(',').forEach(raw => { const m = raw.trim().match(/^([A-Za-z_$][\w$]*)\s*(?:=\s*(.+))?$/s); if (!m) return; if (m[2] !== undefined) { const x = m[2].trim(); if (/^-?\d+(\.\d+)?$/.test(x)) { v = +x; parts.push(`${nm}[${nm}[${JSON.stringify(m[1])}]=${v}]=${JSON.stringify(m[1])};`); v++; } else parts.push(`${nm}[${JSON.stringify(m[1])}]=${x};`); } else { parts.push(`${nm}[${nm}[${JSON.stringify(m[1])}]=${v}]=${JSON.stringify(m[1])};`); v++; } });
      const out = `var ${nm};(function(${nm}){${parts.join('')}})(${nm}||(${nm}={}));` + nl(src.slice(start, e));
      i = e; prev = { t: 'punct', v: ';' }; return out;
    }

    /* ---- ESM ---- */
    function readModStr(p) { p = ws(p); if (src[p] !== '"' && src[p] !== "'") err('Unexpected token, expected module path in quotes', p); const e = strEnd(p); return { spec: src.slice(p + 1, e - 1), end: e }; }
    function endSemi(p) { const q = ws(p); let e = p; if (src[q] === ';' && !/\n/.test(src.slice(p, q))) e = q + 1; return e; }
    let modN = 0;
    function doImport() {
      esm = true; const start = i; let p = ws(i + 6);
      if (ts && src.startsWith('type', p) && /[\s{*]/.test(src[p + 4])) { const q = ws(p + 4); if (src[q] === '{' || src[q] === '*' || isIdStart(src[q])) { const fe = src.indexOf('from', q); const { end } = readModStr(fe + 4); const e = endSemi(end); const s = emitStrip(start, e); i = e; prev = { t: 'punct', v: ';' }; return s; } }
      let def = null, ns = null, named = null;
      if (src[p] === '"' || src[p] === "'") { const { spec, end } = readModStr(p); const e = endSemi(end); i = e; prev = { t: 'punct', v: ';' }; return `require(${JSON.stringify(spec)});` + emitStrip(start, e); }
      if (isIdStart(src[p])) { def = readName(p); p = ws(p + def.length); if (src[p] === ',') p = ws(p + 1); }
      if (src[p] === '*') { p = ws(p + 1); if (!src.startsWith('as', p)) err("Unexpected token, expected 'as'", p); p = ws(p + 2); ns = readName(p); p = ws(p + ns.length); }
      else if (src[p] === '{') {
        const e = balanced(p, '{', '}'); const body = src.slice(p + 1, e - 1);
        const items = []; const srcNames = []; body.split(',').forEach(raw => { const s = raw.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '').trim(); if (!s) return; if (ts && /^type\s/.test(s)) return; const m = s.match(/^([\w$]+|"[^"]*"|'[^']*')(?:\s+as\s+([\w$]+))?$/); if (!m) err('Unexpected token in import', p); const a = m[1].replace(/^["']|["']$/g, ''); srcNames.push(a); items.push(m[2] ? `${/^[\w$]+$/.test(a) ? a : JSON.stringify(a)}: ${m[2]}` : a); });
        named = items; named.src = srcNames; p = ws(e);
      }
      if (!src.startsWith('from', p)) err("Unexpected token, expected 'from'", p);
      const { spec, end } = readModStr(p + 4); const e = endSemi(end);
      const req = `require(${JSON.stringify(spec)})`;
      const sp = JSON.stringify(spec);
      const chk = (r) => named && named.src && named.src.length ? `__named(${r}, ${JSON.stringify(named.src)}, ${sp})` : r;
      let code;
      if (ns && def) code = `const ${def} = __def(${req}, ${sp}), ${ns} = ${req};`;
      else if (ns) code = `const ${ns} = ${req};`;
      else if (def && named) { const v = '__m' + (++modN); code = `const ${v} = ${req}, ${def} = __def(${v}, ${sp})${named.length ? `, {${named.join(', ')}} = ${chk(v)}` : ''};`; }
      else if (def) code = `const ${def} = __def(${req}, ${sp});`;
      else code = named.length ? `const {${named.join(', ')}} = ${chk(req)};` : `${req};`;
      i = e; prev = { t: 'punct', v: ';' };
      return code + emitStrip(start, e);
    }
    function doExport() {
      esm = true; const start = i; let p = ws(i + 6);
      const f = top();
      if (src.startsWith('default', p) && !isIdPart(src[p + 7])) {
        let q = ws(p + 7);
        let kw = readName(q), q2 = q;
        if (kw === 'async') { q2 = ws(q + 5); kw = readName(q2); }
        if (kw === 'function' || kw === 'class') {
          let r = ws(q2 + kw.length); if (src[r] === '*') r = ws(r + 1);
          const nm = readName(r);
          if (nm && nm !== 'extends') { exps.push(['default', nm]); i = q; prev = null; return emitStrip(start, q); }
          i = q; prev = { t: 'punct', v: '=' }; return 'exports.default = ' + emitStrip(start, q);
        }
        if (ts && kw === 'interface') { i = q; return emitStrip(start, q); }
        i = q; prev = { t: 'punct', v: '=' }; return 'exports.default = ' + emitStrip(start, q);
      }
      if (src[p] === '*') {
        let q = ws(p + 1); let asName = null;
        if (src.startsWith('as', q)) { q = ws(q + 2); asName = readName(q); q = ws(q + asName.length); }
        if (!src.startsWith('from', q)) err("Unexpected token, expected 'from'", q);
        const { spec, end } = readModStr(q + 4); const e = endSemi(end); i = e; prev = { t: 'punct', v: ';' };
        return (asName ? `Object.defineProperty(exports, ${JSON.stringify(asName)}, { enumerable: true, value: require(${JSON.stringify(spec)}) });` : `__reexp(exports, require(${JSON.stringify(spec)}));`) + emitStrip(start, e);
      }
      if (src[p] === '{' || (ts && src.startsWith('type', p) && src[ws(p + 4)] === '{')) {
        const typeOnly = src[p] !== '{'; if (typeOnly) p = ws(p + 4);
        const e = balanced(p, '{', '}'); const body = src.slice(p + 1, e - 1);
        const pairs = []; body.split(',').forEach(raw => { const s = raw.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '').trim(); if (!s) return; if (ts && /^type\s/.test(s)) return; const m = s.match(/^([\w$]+)(?:\s+as\s+([\w$]+))?$/); if (!m) err('Unexpected token in export', p); pairs.push([m[2] || m[1], m[1]]); });
        let q = ws(e); let code = '';
        if (src.startsWith('from', q)) { const { spec, end } = readModStr(q + 4); q = end; if (!typeOnly) code = `__reexp(exports, require(${JSON.stringify(spec)}), ${JSON.stringify(Object.fromEntries(pairs))});`; }
        else { q = e; if (!typeOnly) pairs.forEach(x => exps.push(x)); }
        const end = endSemi(q); i = end; prev = { t: 'punct', v: ';' }; return code + emitStrip(start, end);
      }
      let kw = readName(p), q = p;
      if (kw === 'async') { q = ws(p + 5); kw = readName(q); }
      if (kw === 'function' || kw === 'class') {
        let r = ws(q + kw.length); if (src[r] === '*') r = ws(r + 1);
        const nm = readName(r); if (!nm) err('Unexpected token: exported function needs a name', r);
        exps.push([nm, nm]); i = p; prev = null; return emitStrip(start, p);
      }
      if (kw === 'const' || kw === 'let' || kw === 'var') { f.exportDecl = true; i = p; prev = null; return emitStrip(start, p); }
      if (ts && (kw === 'interface' || kw === 'type')) { i = p; prev = null; return emitStrip(start, p); }
      if (ts && kw === 'enum') { const nm = readName(ws(p + 4)); exps.push([nm, nm]); i = p; prev = null; return emitStrip(start, p); }
      err("Unexpected token after 'export'", p);
    }

    /* ---- JSX ---- */
    function jsxName(p) { let q = p; while (q < n && (isIdPart(src[q]) || src[q] === '-' || src[q] === '.' || src[q] === ':')) q++; return src.slice(p, q); }
    function wsJ(p) { let s = ''; for (;;) { while (p < n && /\s/.test(src[p])) { if (src[p] === '\n') s += '\n'; p++; } if (src[p] === '/' && src[p + 1] === '*') { const e = src.indexOf('*/', p); s += nl(src.slice(p, e)); p = e + 2; continue; } if (src[p] === '/' && src[p + 1] === '/' && false) { continue; } return { p, s }; } }
    function jsxExpr() { // src[i] === '{' : returns inner code (expression), consumes '}'
      i++;
      const save = prev; prev = null;
      const code = scan('}');
      prev = save;
      return code;
    }
    function tagExpr(name) {
      if ((/^[a-z]/.test(name) && !name.includes('.')) || name.includes('-') || name.includes(':')) return JSON.stringify(name);
      return name;
    }
    function parseJSX() {
      const start = i;
      i++; // <
      let w = wsJ(i); i = w.p; let pre = w.s;
      if (src[i] === '>') { // fragment
        i++;
        const kids = jsxChildren(null, start);
        return `__h(__F, null${kids})` + pre;
      }
      const name = jsxName(i); if (!name) err('Unexpected token', i); i += name.length;
      const attrs = [];
      let selfClose = false;
      for (;;) {
        w = wsJ(i); i = w.p; if (w.s) attrs.push({ raw: w.s });
        if (i >= n) err('Unterminated JSX contents', start);
        if (src[i] === '/' && src[i + 1] === '>') { i += 2; selfClose = true; break; }
        if (src[i] === '>') { i++; break; }
        if (src[i] === '{') {
          const q = ws(i + 1); if (!src.startsWith('...', q)) err('Unexpected token, expected "..."', q);
          i = q + 3; const save = prev; prev = null; const code = scan('}'); prev = save;
          attrs.push({ spread: code }); continue;
        }
        const an = jsxName(i); if (!an) err('Unexpected token in JSX attributes', i); i += an.length;
        w = wsJ(i); i = w.p; const s1 = w.s;
        if (src[i] !== '=') { attrs.push({ k: an, v: 'true', raw2: s1 }); continue; }
        i++; w = wsJ(i); i = w.p; const s2 = s1 + w.s;
        if (src[i] === '"' || src[i] === "'") { const qch = src[i]; const e = src.indexOf(qch, i + 1); if (e < 0) err('Unterminated string constant', i); const raw = src.slice(i + 1, e); i = e + 1; attrs.push({ k: an, v: JSON.stringify(decodeEnt(raw)), raw2: s2 + nl(raw) }); continue; }
        if (src[i] === '{') { const q = ws(i + 1); if (src[q] === '}') err('JSX attributes must only be assigned a non-empty expression', i); const code = jsxExpr(); attrs.push({ k: an, v: '(' + code + ')', raw2: s2 }); continue; }
        if (src[i] === '<') { const code = parseJSX(); attrs.push({ k: an, v: code, raw2: s2 }); continue; }
        err('JSX value should be either an expression or a quoted JSX text', i);
      }
      let props = 'null';
      const items = []; let extraNl = '';
      for (const a of attrs) { if (a.raw !== undefined) { extraNl += a.raw; continue; } if (a.spread !== undefined) items.push(extraNl + '...' + a.spread); else items.push(extraNl + JSON.stringify(a.k) + ': ' + a.v + (a.raw2 || '')); extraNl = ''; }
      if (items.length) props = '{' + items.join(', ') + extraNl + '}'; else if (extraNl) props = 'null' + extraNl;
      if (ts) tsi.jsx.push({ name, attrs: attrs.filter(a => a.k).map(a => ({ k: a.k, v: a.v })), spread: attrs.some(a => a.spread !== undefined), p: start, kids: !selfClose });
      if (selfClose) return `__h(${tagExpr(name)}, ${props})` + pre;
      const kids = jsxChildren(name, start);
      return `__h(${tagExpr(name)}, ${props}${kids})` + pre;
    }
    function jsxChildren(name, start) {
      let out = '';
      for (;;) {
        if (i >= n) err(name ? `Unterminated JSX contents – missing </${name}>` : 'Unterminated JSX contents – missing </>', start);
        const c = src[i];
        if (c === '<' && src[i + 1] === '/') {
          let p = i + 2; const w = wsJ(p); p = w.p;
          const cn = jsxName(p); p += cn.length; const w2 = wsJ(p); p = w2.p;
          if (src[p] !== '>') err('Unexpected token, expected ">"', p);
          if ((name || '') !== cn) { const { line } = lineCol(start); err(name ? `Expected corresponding JSX closing tag for <${name}>` : 'Expected corresponding closing tag for JSX fragment', i); void line; }
          i = p + 1; return out + w.s + w2.s;
        }
        if (c === '<') { const code = parseJSX(); out += ', ' + code; continue; }
        if (c === '{') {
          const q = ws(i + 1);
          if (src[q] === '}') { out += nl(src.slice(i, q)); i = q + 1; continue; }
          const code = jsxExpr(); out += ', ' + code; continue;
        }
        if (c === '}' || c === '>') err(`Unexpected token. Did you mean \`{'${c}'}\` or \`&${c === '>' ? 'gt' : 'rbrace'};\`?`, i);
        let k = i; while (k < n && src[k] !== '<' && src[k] !== '{' && src[k] !== '}' && src[k] !== '>') k++;
        const raw = src.slice(i, k); i = k;
        const txt = jsxText(raw);
        if (txt) out += ', ' + JSON.stringify(decodeEnt(txt));
        out += nl(raw);
      }
    }
    function jsxText(raw) {
      const lines = raw.split('\n'); let last = -1;
      lines.forEach((l, k) => { if (/[^ \t]/.test(l)) last = k; });
      let s = '';
      lines.forEach((l, k) => { let t = l.replace(/\t/g, ' '); if (k !== 0) t = t.replace(/^[ ]+/, ''); if (k !== lines.length - 1) t = t.replace(/[ ]+$/, ''); if (t) { if (k !== last) t += ' '; s += t; } });
      return s;
    }

    const body = scan(null);
    let prefix = '';
    if (esm) prefix += 'Object.defineProperty(exports, "__esModule", { value: true });';
    const seen = new Set();
    for (const [e, l] of exps) { if (seen.has(e)) err(`Duplicate export '${e}'`, 0); seen.add(e); prefix += `__exp(exports, ${JSON.stringify(e)}, () => ${l});`; }
    void reexp;
    return { code: prefix + body, esm, tla, tsi, src };
  }
  KR.transpile = transpile;
  if (typeof module !== 'undefined' && module.exports) module.exports = KR;
})(typeof window !== 'undefined' ? window : globalThis);
