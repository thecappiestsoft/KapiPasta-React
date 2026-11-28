/* ===== KapiReact: console formatting like Node.js (util.inspect / util.format) ===== */
(function (G) {
  'use strict';
  const KR = G.KR = G.KR || {};
  const BREAK = 80, COMPACT = 3, DEPTH = 2;
  const CUSTOM = Symbol.for('nodejs.util.inspect.custom');
  const idKey = /^[a-zA-Z_][a-zA-Z_0-9]*$/;
  function quote(s) {
    let q = "'";
    if (s.includes("'")) { if (!s.includes('"')) q = '"'; else if (!s.includes('`') && !s.includes('${')) q = '`'; }
    const esc = s.replace(/[\\\n\t\r\b\f\v\x00-\x1f]/g, c => ({ '\\': '\\\\', '\n': '\\n', '\t': '\\t', '\r': '\\r', '\b': '\\b', '\f': '\\f', '\v': '\\v' }[c] || '\\x' + c.charCodeAt(0).toString(16).padStart(2, '0')));
    return q + (q === "'" ? esc.replace(/'/g, "\\'") : esc) + q;
  }
  const tag = v => Object.prototype.toString.call(v).slice(8, -1);
  function fnName(v) {
    const src = (() => { try { return Function.prototype.toString.call(v); } catch (e) { return ''; } })();
    if (/^class\b/.test(src)) { const p = Object.getPrototypeOf(v); const ext = p && p !== Function.prototype && p.name ? ` extends ${p.name}` : ''; return `[class ${v.name || '(anonymous)'}${ext}]`; }
    const t = tag(v); const kind = t === 'AsyncFunction' ? 'AsyncFunction' : t === 'GeneratorFunction' ? 'GeneratorFunction' : t === 'AsyncGeneratorFunction' ? 'AsyncGeneratorFunction' : 'Function';
    return v.name ? `[${kind}: ${v.name}]` : `[${kind} (anonymous)]`;
  }
  function ctorName(v) { let p = Object.getPrototypeOf(v); if (p === null) return null; const c = p.constructor; return c && typeof c === 'function' && c.name ? c.name : 'Object'; }
  function isBelow(output, start, base) { let total = output.length + start; if (total + output.length > BREAK) return false; for (const o of output) { total += o.length; if (total > BREAK) return false; } return base === '' || !base.includes('\n'); }
  function group(ctx, output, value) {
    let total = 0, maxLen = 0; const sep = 2; const outLen = output.length - (ctx.more ? 1 : 0); const dataLen = [];
    for (let i = 0; i < outLen; i++) { const len = output[i].length; dataLen[i] = len; total += len + sep; if (maxLen < len) maxLen = len; }
    const actualMax = maxLen + sep;
    if (actualMax * 3 + ctx.ind < BREAK && (total / actualMax > 5 || maxLen <= 6)) {
      const averageBias = Math.sqrt(actualMax - total / output.length);
      const biasedMax = Math.max(actualMax - 3 - averageBias, 1);
      const columns = Math.min(Math.round(Math.sqrt(2.5 * biasedMax * outLen) / biasedMax), Math.floor((BREAK - ctx.ind) / actualMax), COMPACT * 4, 15);
      if (columns <= 1) return output;
      const tmp = [], maxLine = [];
      for (let i = 0; i < columns; i++) { let l = 0; for (let j = i; j < output.length; j += columns) if (dataLen[j] > l) l = dataLen[j]; maxLine.push(l + sep); }
      let padStart = true; if (value !== undefined) for (let i = 0; i < output.length; i++) if (typeof value[i] !== 'number' && typeof value[i] !== 'bigint') { padStart = false; break; }
      for (let i = 0; i < outLen; i += columns) {
        const max = Math.min(i + columns, outLen); let str = ''; let j = i;
        for (; j < max - 1; j++) { const s = output[j] + ', '; str += padStart ? s.padStart(maxLine[j - i], ' ') : s.padEnd(maxLine[j - i], ' '); }
        str += padStart ? output[j].padStart(maxLine[j - i] - sep, ' ') : output[j];
        tmp.push(str);
      }
      if (ctx.more) tmp.push(output[outLen]);
      return tmp;
    }
    return output;
  }
  function reduce(ctx, output, base, braces, isArr, depth, value) {
    const entries = output.length;
    if (isArr && entries > 6) output = group(ctx, output, value);
    if (ctx.cur - depth < COMPACT && entries === output.length) {
      const start = output.length + ctx.ind + braces[0].length + base.length + 10;
      if (isBelow(output, start, base)) { const j = output.join(', '); if (!j.includes('\n')) return `${base ? base + ' ' : ''}${braces[0]} ${j} ${braces[1]}`; }
    }
    const ind = '\n' + ' '.repeat(ctx.ind);
    return `${base ? base + ' ' : ''}${braces[0]}${ind}  ${output.join(`,${ind}  `)}${ind}${braces[1]}`;
  }
  function fmtKey(k) { if (typeof k === 'symbol') return `[${k.toString()}]`; return idKey.test(k) ? k : quote(k); }
  function fmtValue(ctx, v, depth, nested) {
    if (v === null) return 'null';
    const t = typeof v;
    if (t === 'undefined') return 'undefined';
    if (t === 'string') return nested ? quote(v) : v;
    if (t === 'number') return Object.is(v, -0) ? '-0' : String(v);
    if (t === 'bigint') return v + 'n';
    if (t === 'boolean') return String(v);
    if (t === 'symbol') return v.toString();
    if (ctx.seen.includes(v)) { ctx.circ = true; return '[Circular *1]'; }
    const cust = v[CUSTOM];
    if (typeof cust === 'function' && cust !== inspect) { const r = cust.call(v, DEPTH - depth, { depth: DEPTH - depth }, inspect); if (typeof r === 'string') return r; if (r !== v) { ctx.seen.push(v); const o = fmtValue(ctx, r, depth, true); ctx.seen.pop(); return o; } }
    return fmtRaw(ctx, v, depth);
  }
  function fmtRaw(ctx, v, depth) {
    const tg = tag(v);
    if (typeof v === 'function') { const base = fnName(v); const keys = Object.keys(v); if (!keys.length) return base; return fmtObj(ctx, v, depth, base, keys); }
    if (tg === 'RegExp') return RegExp.prototype.toString.call(v);
    if (tg === 'Date') return isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString();
    if (tg === 'Error' || v instanceof Error) { const s = v.stack && typeof v.stack === 'string' ? v.stack.split('\n')[0] : `${v.name}: ${v.message}`; return depth > 0 ? `[${s}]` : s + '\n    at <anonymous>'; }
    if (tg === 'Promise') return 'Promise { <pending> }';
    if (tg === 'WeakMap' || tg === 'WeakSet') return `${tg} { <items unknown> }`;
    if (depth > DEPTH) { if (Array.isArray(v)) return '[Array]'; const cn = ctorName(v); return `[${cn === null ? 'Object: null prototype' : cn}]`; }
    ctx.seen.push(v); ctx.cur = depth;
    let out;
    if (Array.isArray(v)) {
      const output = []; let holes = 0; const len = v.length; const lim = Math.min(len, 100);
      const push = s => { output.push(s); };
      for (let i = 0; i < lim; i++) {
        if (!Object.prototype.hasOwnProperty.call(v, i)) { holes++; continue; }
        if (holes) { push(`<${holes} empty item${holes > 1 ? 's' : ''}>`); holes = 0; }
        ctx.ind += 2; push(fmtValue(ctx, v[i], depth + 1, true)); ctx.ind -= 2;
      }
      if (holes) push(`<${holes} empty item${holes > 1 ? 's' : ''}>`);
      ctx.more = len > 100; if (ctx.more) push(`... ${len - 100} more item${len - 100 > 1 ? 's' : ''}`);
      const cn = ctorName(v); const base = cn && cn !== 'Array' ? `${cn}(${len})` : '';
      out = output.length ? reduce(ctx, output, base, ['[', ']'], true, depth, v) : (base ? base + ' []' : '[]');
      ctx.more = false;
    } else if (tg === 'Map') {
      const output = []; v.forEach((val, key) => { ctx.ind += 2; output.push(`${fmtValue(ctx, key, depth + 1, true)} => ${fmtValue(ctx, val, depth + 1, true)}`); ctx.ind -= 2; });
      out = output.length ? reduce(ctx, output, `Map(${v.size})`, ['{', '}'], false, depth) : `Map(${v.size}) {}`;
    } else if (tg === 'Set') {
      const output = []; v.forEach(val => { ctx.ind += 2; output.push(fmtValue(ctx, val, depth + 1, true)); ctx.ind -= 2; });
      out = output.length ? reduce(ctx, output, `Set(${v.size})`, ['{', '}'], true, depth, [...v]) : `Set(${v.size}) {}`;
    } else {
      const cn = ctorName(v);
      let base = cn === null ? '[Object: null prototype]' : cn === 'Object' ? '' : cn;
      if (tg === 'Arguments') base = '[Arguments]';
      out = fmtObj(ctx, v, depth, base, null);
    }
    ctx.seen.pop();
    return out;
  }
  function fmtObj(ctx, v, depth, base, keysIn) {
    const keys = keysIn || Object.keys(v).concat(Object.getOwnPropertySymbols(v).filter(s => Object.getOwnPropertyDescriptor(v, s).enumerable));
    const output = [];
    for (const k of keys) {
      const d = Object.getOwnPropertyDescriptor(v, k); let s;
      if (d && (d.get || d.set)) s = d.get && d.set ? '[Getter/Setter]' : d.get ? '[Getter]' : '[Setter]';
      else { ctx.ind += 2; s = fmtValue(ctx, v[k], depth + 1, true); ctx.ind -= 2; }
      output.push(`${fmtKey(k)}: ${s}`);
    }
    if (!output.length) return base ? (typeof v === 'function' ? base : `${base} {}`) : '{}';
    return reduce(ctx, output, base, ['{', '}'], false, depth);
  }
  function inspect(v, opts) {
    const ctx = { seen: [], ind: 0, cur: 0, circ: false, more: false };
    let s = fmtValue(ctx, v, 0, true);
    if (ctx.circ) s = '<ref *1> ' + s;
    return s;
  }
  function format(...args) {
    if (!args.length) return '';
    let first = args[0], rest = 1, s = '';
    if (typeof first === 'string') {
      if (args.length === 1) return first;
      s = first.replace(/%([sdifjoOc%])/g, (m, c) => {
        if (c === '%') return '%';
        if (rest >= args.length) return m;
        const a = args[rest++];
        switch (c) {
          case 's': return typeof a === 'string' ? a : typeof a === 'bigint' ? a + 'n' : typeof a === 'object' && a !== null ? inspect(a) : String(a);
          case 'd': case 'i': { if (typeof a === 'object' && a !== null) return 'NaN'; const x = Number(a); return c === 'i' ? String(Math.trunc(x)) : String(x); }
          case 'f': return String(parseFloat(a));
          case 'j': try { return JSON.stringify(a); } catch (e) { return '[Circular]'; }
          case 'o': case 'O': return inspect(a);
          case 'c': return '';
        }
        return m;
      });
    } else { s = inspect(first); }
    for (; rest < args.length; rest++) { const a = args[rest]; s += ' ' + (typeof a === 'string' ? a : inspect(a)); }
    return s;
  }
  // console.table like Node.js
  function table(data, cols) {
    if (data === null || typeof data !== 'object') return format(data);
    const keys = Array.isArray(data) ? data.map((_, i) => i) : Object.keys(data);
    const heads = []; let hasValues = false;
    const rows = keys.map(k => { const r = data[k]; const row = { '(index)': String(k) }; if (r !== null && typeof r === 'object') { Object.keys(r).forEach(c => { if (cols && !cols.includes(c)) return; if (!heads.includes(c)) heads.push(c); row[c] = fmtCell(r[c]); }); } else { hasValues = true; row.Values = fmtCell(r); } return row; });
    const all = ['(index)', ...heads, ...(hasValues ? ['Values'] : [])];
    const w = all.map(h => Math.max(h.length, ...rows.map(r => (r[h] || '').length)) + 2);
    const center = (s, n) => ' ' + s + ' '.repeat(n - s.length - 1);
    const line = (a, b, c) => a + w.map(x => '─'.repeat(x)).join(b) + c;
    const out = [line('┌', '┬', '┐'), '│' + all.map((h, i) => center(h, w[i])).join('│') + '│', line('├', '┼', '┤')];
    rows.forEach(r => out.push('│' + all.map((h, i) => center(r[h] || '', w[i])).join('│') + '│'));
    out.push(line('└', '┴', '┘'));
    return out.join('\n');
  }
  function fmtCell(v) { return typeof v === 'string' ? quote(v) : inspect(v); }
  KR.inspect = inspect; KR.INSPECT = CUSTOM; KR.format = format; KR.table = table; KR.quote = quote;
  if (typeof module !== 'undefined' && module.exports) module.exports = KR;
})(typeof window !== 'undefined' ? window : globalThis);
