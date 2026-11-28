/* ===== KapiReact: a small TypeScript checker =====
   Not tsc – it checks the things a beginner meets first, with tsc-like messages:
   TS2322 (wrong type in a variable / return / prop), TS2345 (wrong argument), TS2554 (argument count),
   TS2741 / TS2739 (missing properties), TS2353 (unknown property in an object literal), TS2339 / TS2551 (unknown property). */
(function (G) {
  'use strict';
  const KR = G.KR;
  const PRIM = new Set(['string', 'number', 'boolean', 'any', 'unknown', 'null', 'undefined', 'void', 'never', 'object', 'bigint', 'symbol']);
  function splitTop(s, sep) { const out = []; let d = 0, cur = '', q = null; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { cur += c; if (c === q && s[i - 1] !== '\\') q = null; continue; } if (c === '"' || c === "'" || c === '`') { q = c; cur += c; continue; } if ('([{<'.includes(c)) d++; else if (')]}>'.includes(c) && !(c === '>' && s[i - 1] === '=')) d--; if (c === sep && d === 0) { out.push(cur); cur = ''; continue; } cur += c; } if (cur.trim() || out.length) out.push(cur); return out.map(x => x.trim()).filter(x => x !== ''); }
  function lev(a, b) { const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; }
  function balancedEnd(s, p, o, c) { let d = 0, q = null; for (let i = p; i < s.length; i++) { const ch = s[i]; if (q) { if (ch === q && s[i - 1] !== '\\') q = null; continue; } if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; } if (ch === o) d++; else if (ch === c) { d--; if (!d) return i; } } return -1; }

  KR.tsCheck = function (t, src, file) {
    const tsi = t.tsi; const errs = [];
    const lineCol = p => { const pre = src.slice(0, p); const l = pre.split('\n'); return { line: l.length, col: l[l.length - 1].length + 1 }; };
    const add = (p, code, message) => { const { line, col } = lineCol(p); if (!errs.some(e => e.line === line && e.code === code)) errs.push({ line, col, code, message: `${code}: ${message}`, raw: message }); };
    const named = n => tsi.ifaces[n] ? { props: allProps(n), name: n } : tsi.aliases[n] ? (tsi.aliases[n].props ? { props: tsi.aliases[n].props, name: n } : null) : null;
    function allProps(n, seen = new Set()) { const i = tsi.ifaces[n]; if (!i || seen.has(n)) return []; seen.add(n); let p = i.props.slice(); for (const e of i.ext) p = allProps(e.replace(/<.*$/, ''), seen).concat(p); return p; }
    const resolveAlias = (ty, depth = 0) => { ty = ty.trim(); if (depth < 5 && tsi.aliases[ty] && !tsi.aliases[ty].props) return resolveAlias(tsi.aliases[ty].text, depth + 1); return ty; };
    // literal value -> {k: kind, v, props, items}
    const vars = {}; // name -> type text
    function litOf(e) {
      e = e.trim().replace(/;$/, '').trim();
      if (!e) return null;
      if (/^(['"])((?:\\.|(?!\1).)*)\1$/s.test(e)) return { k: 'string', v: e.slice(1, -1) };
      if (/^`[^`$]*`$/.test(e)) return { k: 'string', v: e.slice(1, -1) };
      if (/^`[\s\S]*`$/.test(e)) return { k: 'string' };
      if (/^-?\d+(\.\d+)?$/.test(e)) return { k: 'number', v: +e };
      if (e === 'true' || e === 'false') return { k: 'boolean', v: e === 'true' };
      if (e === 'null') return { k: 'null' }; if (e === 'undefined') return { k: 'undefined' };
      if (e[0] === '[' && balancedEnd(e, 0, '[', ']') === e.length - 1) return { k: 'array', items: splitTop(e.slice(1, -1), ',').map(litOf) };
      if (e[0] === '{' && balancedEnd(e, 0, '{', '}') === e.length - 1) { const props = {}; for (const part of splitTop(e.slice(1, -1), ',')) { const m = part.match(/^(?:['"]?([A-Za-z_$][\w$]*)['"]?)\s*:\s*([\s\S]+)$/); if (m) props[m[1]] = litOf(m[2]); else if (/^[A-Za-z_$][\w$]*$/.test(part)) props[part] = vars[part] ? { k: 'typed', t: vars[part] } : null; else if (part.startsWith('...')) return null; } return { k: 'object', props }; }
      if (/^[A-Za-z_$][\w$]*$/.test(e) && vars[e]) return { k: 'typed', t: vars[e] };
      return null;
    }
    const widen = l => (!l ? 'unknown' : l.k === 'object' ? '{ ' + Object.keys(l.props).map(k => `${k}: ${widen(l.props[k])};`).join(' ') + (Object.keys(l.props).length ? ' }' : '}') : l.k === 'array' ? (l.items.length && l.items[0] ? widen(l.items[0]) + '[]' : 'never[]') : l.k === 'typed' ? l.t : l.k);
    const litText = l => (l.k === 'string' && l.v !== undefined ? `"${l.v}"` : l.k === 'number' ? String(l.v) : l.k === 'boolean' ? String(l.v) : widen(l));
    // check: returns null (ok) or {msg, code, extra}
    function assign(l, ty, ctx = {}) {
      if (!l) return null; ty = resolveAlias(ty);
      if (l.k === 'typed') { const a = resolveAlias(l.t).replace(/\s+/g, ''), b = ty.replace(/\s+/g, ''); if (a === b || PRIM.has(b) && ['any', 'unknown'].includes(b) || ['any', 'unknown'].includes(a)) return null; if (PRIM.has(a) && PRIM.has(b) && a !== b) return { code: 'TS2322', msg: `Type '${l.t}' is not assignable to type '${ty}'.` }; return null; }
      const members = splitTop(ty, '|');
      if (members.length > 1) {
        for (const m of members) if (!assign(l, m, ctx)) return null;
        const hasLit = members.some(m => /^(['"]).*\1$|^-?\d/.test(m));
        return { code: 'TS2322', msg: `Type '${hasLit ? litText(l) : widen(l)}' is not assignable to type '${members.join(' | ').replace(/'/g, '"')}'.` };
      }
      const m = ty.trim();
      if (m === 'any' || m === 'unknown') return null;
      if (/^(['"]).*\1$/.test(m)) return l.k === 'string' && l.v === m.slice(1, -1) ? null : { code: 'TS2322', msg: `Type '${litText(l)}' is not assignable to type '${m.replace(/'/g, '"')}'.` };
      if (/^-?\d+(\.\d+)?$/.test(m)) return l.k === 'number' && l.v === +m ? null : { code: 'TS2322', msg: `Type '${litText(l)}' is not assignable to type '${m}'.` };
      if (m === 'true' || m === 'false') return l.k === 'boolean' && String(l.v) === m ? null : { code: 'TS2322', msg: `Type '${litText(l)}' is not assignable to type '${m}'.` };
      if (PRIM.has(m)) { if (m === 'object') return ['object', 'array'].includes(l.k) ? null : { code: 'TS2322', msg: `Type '${widen(l)}' is not assignable to type 'object'.` }; if (m === 'void' && l.k === 'undefined') return null; return l.k === m ? null : { code: 'TS2322', msg: `Type '${widen(l)}' is not assignable to type '${m}'.` }; }
      let am = m.match(/^(.+)\[\]$/) || m.match(/^Array<(.+)>$/);
      if (am) { if (l.k !== 'array') return { code: 'TS2322', msg: `Type '${widen(l)}' is not assignable to type '${m}'.` }; for (const it of l.items) { const r = assign(it, am[1]); if (r) return r; } return null; }
      if (m[0] === '{') { const props = parseInline(m); return objCheck(l, props, m, ctx); }
      const nm = named(m.replace(/<.*$/, ''));
      if (nm) return objCheck(l, nm.props, m, ctx);
      return null;
    }
    function parseInline(m) { return splitTop(m.slice(1, -1).replace(/;/g, ','), ',').map(p => { const x = p.match(/^(readonly\s+)?([\w$]+)(\?)?\s*:\s*([\s\S]+)$/); return x ? { name: x[2], opt: !!x[3], type: x[4].trim() } : null; }).filter(Boolean); }
    function objCheck(l, props, tyName, ctx) {
      if (l.k !== 'object') return { code: 'TS2322', msg: `Type '${widen(l)}' is not assignable to type '${tyName}'.` };
      for (const k in l.props) { if (!props.some(p => p.name === k)) return { code: 'TS2353', msg: `Object literal may only specify known properties, and '${k}' does not exist in type '${tyName}'.`, prop: k }; }
      for (const p of props) { if (p.name in l.props) { const r = assign(l.props[p.name], p.type); if (r) return Object.assign({}, r, { prop: p.name }); } }
      const missing = props.filter(p => !p.opt && !(p.name in l.props) && p.type !== 'function' || (!p.opt && p.type === 'function' && !(p.name in l.props)));
      if (missing.length === 1) return { code: 'TS2741', msg: `Property '${missing[0].name}' is missing in type '${widen(l)}' but required in type '${tyName}'.` };
      if (missing.length > 1) return { code: 'TS2739', msg: `Type '${widen(l)}' is missing the following properties from type '${tyName}': ${missing.map(p => p.name).join(', ')}` };
      return null;
    }
    // ---------- variable declarations ----------
    const declRe = /\b(let|const|var)\s+([A-Za-z_$][\w$]*)\s*:\s*/g; let m;
    while ((m = declRe.exec(src))) {
      const tStart = m.index + m[0].length; let k = tStart, d = 0;
      while (k < src.length) { const c = src[k]; if ('<({['.includes(c)) d++; else if ('>)}]'.includes(c) && !(c === '>' && src[k - 1] === '=')) d--; if (d === 0 && (c === '=' && src[k + 1] !== '>' || c === ';' || c === '\n')) break; k++; }
      const ty = src.slice(tStart, k).trim(); vars[m[2]] = ty;
      if (src[k] !== '=') continue;
      let e = k + 1; while (/\s/.test(src[e])) e++;
      let end; if (src[e] === '{') end = balancedEnd(src, e, '{', '}') + 1; else if (src[e] === '[') end = balancedEnd(src, e, '[', ']') + 1; else { end = e; while (end < src.length && src[end] !== ';' && src[end] !== '\n') end++; }
      const l = litOf(src.slice(e, end)); const r = assign(l, ty);
      if (r) { let p = m.index + m[1].length + 1; if (r.prop) { const pp = src.indexOf(r.prop, e); if (pp > 0 && pp < end) p = pp; } add(r.code === 'TS2353' || r.prop ? p : m.index + m[1].length + 1 + (src.slice(m.index + m[1].length + 1).match(/^\s*/)[0].length), r.code, r.msg); }
    }
    // reassignments of typed variables:  x = literal
    const asRe = /(^|[;{}\n]\s*)([A-Za-z_$][\w$]*)\s*=(?!=|>)\s*([^;\n]+)/g;
    while ((m = asRe.exec(src))) { const ty = vars[m[2]]; if (!ty) continue; const pre = src.slice(Math.max(0, m.index - 6), m.index + m[1].length); if (/(let|const|var)\s*$/.test(pre)) continue; const r = assign(litOf(m[3]), ty); if (r) add(m.index + m[1].length, r.code, r.msg); }
    // ---------- functions ----------
    const funcs = {};
    const fnRe = /\bfunction\s+([A-Za-z_$][\w$]*)\s*(?:<[^>]*>)?\s*\(/g;
    const arRe = /\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*(?::\s*[^=]+)?=\s*(?:async\s*)?\(/g;
    const collect = (re, arrow) => { let x; while ((x = re.exec(src))) { const ps = x.index + x[0].length - 1; const pe = balancedEnd(src, ps, '(', ')'); if (pe < 0) continue; let after = src.slice(pe + 1, pe + 200); let ret = null; const rm = after.match(/^\s*:\s*([^{=]+?)\s*(\{|=>)/); if (rm) ret = rm[1].trim(); if (arrow && !/^\s*(?::\s*[^=]+?)?\s*=>/.test(after)) continue; const params = splitTop(src.slice(ps + 1, pe), ',').map(p => { const q = p.match(/^(\.\.\.)?([\w$]+|\{[\s\S]*\}|\[[\s\S]*\])(\?)?\s*(?::\s*([\s\S]+?))?(?:\s*=\s*([\s\S]+))?$/); return q ? { name: q[2], opt: !!q[3] || q[5] !== undefined, rest: !!q[1], type: q[4] ? q[4].trim() : null } : { name: p, type: null }; }); funcs[x[1]] = { params, ret, at: x.index, bodyAt: pe + 1 }; } };
    collect(fnRe, false); collect(arRe, true);
    // return statements
    for (const name in funcs) { const f = funcs[name]; if (!f.ret || /Promise|JSX|React|void/.test(f.ret)) continue; const b = src.indexOf('{', f.bodyAt); if (b < 0) continue; const be = balancedEnd(src, b, '{', '}'); const body = src.slice(b, be); const rr = /\breturn\s+([^;\n]+)/g; let y; while ((y = rr.exec(body))) { const r = assign(litOf(y[1]), f.ret); if (r) add(b + y.index, r.code, r.msg); } }
    // calls
    for (const name in funcs) {
      const f = funcs[name]; if (f.params.some(p => p.name && p.name[0] === '{') && /^[A-Z]/.test(name)) continue;
      const cr = new RegExp('(^|[^\\w$.])' + name.replace(/\$/g, '\\$') + '\\s*\\(', 'g'); let y;
      while ((y = cr.exec(src))) {
        const p0 = y.index + y[1].length; if (p0 === f.at || Math.abs(p0 - f.at) < name.length + 12 && src.slice(Math.max(0, p0 - 12), p0).match(/function\s*$|(const|let)\s*$/)) continue;
        const pre = src.slice(Math.max(0, p0 - 10), p0); if (/function\s+$/.test(pre)) continue;
        const ps = y.index + y[0].length - 1; const pe = balancedEnd(src, ps, '(', ')'); if (pe < 0) continue;
        const args = splitTop(src.slice(ps + 1, pe), ',');
        const req = f.params.filter(p => !p.opt && !p.rest).length, max = f.params.some(p => p.rest) ? Infinity : f.params.length;
        if (args.length < req || args.length > max) { add(p0, 'TS2554', `Expected ${req === max ? req : max === Infinity ? 'at least ' + req : req + '-' + max} arguments, but got ${args.length}.`); continue; }
        args.forEach((a, i) => { const p = f.params[i]; if (!p || !p.type) return; const r = assign(litOf(a), p.type); if (r) { const ap = src.indexOf(a, ps); add(ap > 0 ? ap : p0, 'TS2345', r.code === 'TS2322' ? `Argument of type '${(r.msg.match(/^Type '(.*?)' is not/) || [])[1]}' is not assignable to parameter of type '${p.type.replace(/'/g, '"')}'.` : r.msg); } });
      }
    }
    // ---------- property access on typed variables ----------
    for (const v in vars) {
      const ty = resolveAlias(vars[v]).replace(/<.*$/, ''); const nm = named(ty); if (!nm) continue;
      const re = new RegExp('(^|[^\\w$.])' + v + '\\.([A-Za-z_$][\\w$]*)', 'g'); let y;
      while ((y = re.exec(src))) { const p = y[2]; if (nm.props.some(x => x.name === p)) continue; const sug = nm.props.map(x => x.name).find(x => lev(x, p) <= 2); add(y.index + y[1].length + v.length + 1, sug ? 'TS2551' : 'TS2339', `Property '${p}' does not exist on type '${ty}'.${sug ? ` Did you mean '${sug}'?` : ''}`); }
    }
    // destructured component props:  function Card({ title }: CardProps)
    const comps = {};
    for (const name in funcs) { const f = funcs[name]; if (!/^[A-Z]/.test(name) || !f.params[0] || !f.params[0].type) continue; comps[name] = f.params[0].type; const nm = named(resolveAlias(f.params[0].type)); if (nm && f.params[0].name[0] === '{') { splitTop(f.params[0].name.slice(1, -1), ',').forEach(x => { const k = x.split(/[:=]/)[0].trim(); if (k && !k.startsWith('...') && !nm.props.some(pp => pp.name === k)) add(f.at, 'TS2339', `Property '${k}' does not exist on type '${f.params[0].type}'.`); }); } }
    // JSX usage of typed components
    for (const j of tsi.jsx) {
      const ty = comps[j.name]; if (!ty) continue; const tyR = resolveAlias(ty); const props = tyR[0] === '{' ? parseInline(tyR) : (named(tyR.replace(/<.*$/, '')) || {}).props; if (!props) continue;
      if (j.spread) continue;
      const given = {}; j.attrs.forEach(a => { if (a.k === 'key') return; given[a.k] = a.v === 'true' ? { k: 'boolean', v: true } : /^"/.test(a.v) ? { k: 'string', v: JSON.parse(a.v) } : litOf(a.v.replace(/^\(|\)$/g, '')); });
      if (j.kids) given.children = { k: 'typed', t: 'ReactNode' };
      const shape = '{ ' + Object.keys(given).map(k => `${k}: ${widen(given[k])};`).join(' ') + (Object.keys(given).length ? ' }' : '}');
      const tn = `IntrinsicAttributes & ${ty}`;
      for (const k in given) if (!props.some(p => p.name === k) && k !== 'children') { add(j.p, 'TS2322', `Type '${shape}' is not assignable to type '${tn}'.\n  Property '${k}' does not exist on type '${tn}'.`); }
      for (const p of props) { if (p.name in given) { const r = given[p.name] && given[p.name].k !== 'typed' ? assign(given[p.name], p.type) : null; if (r) add(j.p, 'TS2322', r.msg); } else if (!p.opt && p.type !== 'any') add(j.p, 'TS2741', `Property '${p.name}' is missing in type '${shape}' but required in type '${ty}'.`); }
    }
    // useState<T> setters
    const usRe = /const\s*\[\s*([\w$]+)\s*,\s*([\w$]+)\s*\]\s*=\s*useState<([^>(]+(?:<[^>]*>)?[^>(]*)>\s*\(/g;
    while ((m = usRe.exec(src))) { const ty = m[3].trim(); vars[m[1]] = ty; const sr = new RegExp('(^|[^\\w$.])' + m[2] + '\\s*\\(', 'g'); let y; while ((y = sr.exec(src))) { const ps = y.index + y[0].length - 1; const pe = balancedEnd(src, ps, '(', ')'); const a = src.slice(ps + 1, pe); if (/=>/.test(a)) continue; const r = assign(litOf(a), ty); if (r && r.code === 'TS2322') add(ps + 1, 'TS2345', `Argument of type '${(r.msg.match(/^Type '(.*?)' is not/) || [])[1]}' is not assignable to parameter of type 'SetStateAction<${ty}>'.`); } }
    errs.sort((a, b) => a.line - b.line || a.col - b.col);
    return errs;
  };
})(typeof window !== 'undefined' ? window : globalThis);
