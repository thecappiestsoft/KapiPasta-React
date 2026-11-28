/* ===== KapiReact: runner =====
   KR.session({ files, mode, test, ... }) runs a small project (Node script, Express server, React app, Next.js app)
   - modules: import/require between project files, built-in modules (react, express, mongoose, fs, …)
   - event loop: real timers in the live preview, VIRTUAL time in checks (setTimeout(…, 5000) takes no time)
   - network: fetch() between the React app, Express servers, a mock public API (api.kapipasta.pl) and the Postman panel
   - checks: ui (mini DOM), api (HTTP client), console output, database, files                                     */
(function (G) {
  'use strict';
  const KR = G.KR = G.KR || {};
  const IS_NODE = typeof window === 'undefined' || typeof document === 'undefined';
  const NODE_V = 'v22.11.0';
  const APP_DIR = '/home/kapi/app';
  KR.APP_DIR = APP_DIR; KR.NODE_V = NODE_V;
  KR.mods = KR.mods || {};       // builtin modules: name -> (sess) => exports
  KR.modes = KR.modes || {};     // extra run modes (next)

  class ExitSignal { constructor(code) { this.code = code; } }
  class KRTimeout extends Error { constructor() { super('The program runs too long'); this.name = 'Timeout'; this.krTimeout = true; } }
  KR.ExitSignal = ExitSignal; KR.Timeout = KRTimeout;

  /* ---------- host macrotask (lets all microtasks of the student code finish) ---------- */
  const hostTick = IS_NODE ? () => new Promise(r => setImmediate(r)) : (() => { const ch = new MessageChannel(); const q = []; ch.port1.onmessage = () => { const f = q.shift(); if (f) f(); }; return () => new Promise(r => { q.push(r); ch.port2.postMessage(0); }); })();
  KR.hostTick = hostTick;
  // unhandled promise rejections of the student code (Node: the program stops; browser: an error in the console)
  if (IS_NODE && typeof process !== 'undefined' && process.on) process.on('unhandledRejection', r => { if (KR._unh) KR._unh(r); });
  else if (typeof window !== 'undefined') window.addEventListener('unhandledrejection', e => { if (KR._unh) { KR._unh(e.reason); e.preventDefault(); } });

  /* ---------- evaluate a wrapped module ---------- */
  let vm = null; if (IS_NODE) { try { vm = require('vm'); } catch (e) { } }
  let EVN = 0;
  function evalModule(code, file) {
    if (vm) {
      try { return vm.runInThisContext(code, { filename: file }); }
      catch (e) {
        if (e instanceof SyntaxError || (e && e.name === 'SyntaxError')) { const m = String(e.stack || '').match(/^(.*?):(\d+)\n/); const se = new KR.SyntaxError(e.message, m ? +m[2] : 0, 0, file); se.native = true; throw se; }
        throw e;
      }
    }
    const id = '__krm' + (++EVN);
    const s = document.createElement('script');
    s.textContent = `window.${id}=${code}\n//# sourceURL=${file.replace(/\s/g, '_')}`;
    let syn = null;
    const onErr = e => { syn = e; e.preventDefault(); };
    window.addEventListener('error', onErr);
    try { document.head.appendChild(s); } finally { window.removeEventListener('error', onErr); s.remove(); }
    if (syn) { const se = new KR.SyntaxError(String(syn.message || 'SyntaxError').replace(/^Uncaught (SyntaxError: )?/, ''), syn.lineno || 0, syn.colno || 0, file); se.native = true; throw se; }
    const fn = window[id]; try { delete window[id]; } catch (e) { window[id] = undefined; }
    return fn;
  }

  /* ---------- small Response / Headers that resolve bodies with microtasks only (deterministic) ---------- */
  class Headers {
    constructor(init) { this._h = {}; if (init) { if (init instanceof Headers) init.forEach((v, k) => this.append(k, v)); else if (Array.isArray(init)) init.forEach(([k, v]) => this.append(k, v)); else for (const k in init) { const v = init[k]; if (Array.isArray(v)) v.forEach(x => this.append(k, x)); else this.append(k, v); } } }
    append(k, v) { k = String(k).toLowerCase(); (this._h[k] = this._h[k] || []).push(String(v)); }
    set(k, v) { this._h[String(k).toLowerCase()] = [String(v)]; }
    get(k) { const v = this._h[String(k).toLowerCase()]; return v ? (String(k).toLowerCase() === 'set-cookie' ? v.join(', ') : v.join(', ')) : null; }
    getSetCookie() { return (this._h['set-cookie'] || []).slice(); }
    has(k) { return String(k).toLowerCase() in this._h; }
    delete(k) { delete this._h[String(k).toLowerCase()]; }
    forEach(fn) { Object.keys(this._h).sort().forEach(k => fn(this.get(k), k, this)); }
    *entries() { for (const k of Object.keys(this._h).sort()) yield [k, this.get(k)]; }
    *keys() { for (const k of Object.keys(this._h).sort()) yield k; }
    *values() { for (const k of Object.keys(this._h).sort()) yield this.get(k); }
    [Symbol.iterator]() { return this.entries(); }
  }
  const STATUS = { 200: 'OK', 201: 'Created', 202: 'Accepted', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 413: 'Payload Too Large', 415: 'Unsupported Media Type', 422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable' };
  KR.STATUS = STATUS;
  function bodyText(b) { if (b === undefined || b === null) return ''; if (typeof b === 'string') return b; if (b instanceof URLSearchParams) return b.toString(); if (typeof b === 'object' && b._krForm) return b._text(); return String(b); }
  class Response {
    constructor(body, init = {}) { this._body = bodyText(body); this.status = init.status === undefined ? 200 : init.status; this.statusText = init.statusText !== undefined ? init.statusText : (STATUS[this.status] || ''); this.headers = new Headers(init.headers); this.ok = this.status >= 200 && this.status < 300; this.url = init.url || ''; this.type = 'basic'; this.redirected = false; this.bodyUsed = false; if (typeof body === 'string' && !this.headers.has('content-type')) this.headers.set('content-type', 'text/plain;charset=UTF-8'); }
    _use() { if (this.bodyUsed) return Promise.reject(new TypeError('Body is unusable: Body has already been read')); this.bodyUsed = true; return Promise.resolve(this._body); }
    text() { return this._use(); }
    json() { return this._use().then(t => { try { return JSON.parse(t); } catch (e) { throw new SyntaxError(`Unexpected token '${(t.trim()[0] || ' ')}', "${t.slice(0, 20)}${t.length > 20 ? '"... ' : '" '}is not valid JSON`); } }); }
    clone() { const r = new Response(this._body, { status: this.status, statusText: this.statusText, headers: this.headers, url: this.url }); return r; }
    blob() { return this._use(); } arrayBuffer() { return this._use(); }
    static json(data, init = {}) { const h = new Headers(init.headers); if (!h.has('content-type')) h.set('content-type', 'application/json'); return new Response(JSON.stringify(data), Object.assign({}, init, { headers: h })); }
    static redirect(url, status = 302) { return new Response('', { status, headers: { location: url } }); }
    static error() { return new Response('', { status: 0 }); }
  }
  class Request {
    constructor(input, init = {}) { this.url = typeof input === 'string' ? input : input.url; this.method = (init.method || (input && input.method) || 'GET').toUpperCase(); this.headers = new Headers(init.headers || (input && input.headers)); this._body = init.body !== undefined ? bodyText(init.body) : (input && input._body) || ''; this.credentials = init.credentials || 'same-origin'; this.signal = init.signal || null; this.bodyUsed = false; }
    text() { this.bodyUsed = true; return Promise.resolve(this._body); }
    json() { this.bodyUsed = true; return Promise.resolve(this._body).then(t => JSON.parse(t)); }
    async formData() { const p = new URLSearchParams(this._body); return { get: k => p.get(k), entries: () => p.entries() }; }
    clone() { return new Request(this, {}); }
  }
  KR.Response = Response; KR.Headers = Headers; KR.Request = Request;

  /* ---------- cookies ---------- */
  class Jar {
    constructor() { this.c = {}; }
    set(host, raw) {
      const parts = String(raw).split(';').map(s => s.trim()); const [nv, ...attrs] = parts; const eq = nv.indexOf('='); if (eq < 0) return;
      const name = nv.slice(0, eq).trim(), value = nv.slice(eq + 1).trim(); const o = { name, value, path: '/', httpOnly: false, expires: null };
      for (const a of attrs) { const [k, v] = a.split('='); const kl = k.toLowerCase(); if (kl === 'httponly') o.httpOnly = true; else if (kl === 'path') o.path = v; else if (kl === 'expires') o.expires = Date.parse(v); else if (kl === 'max-age') o.expires = Date.now() + (+v) * 1000; }
      const h = this.c[host] || (this.c[host] = {});
      if ((o.expires !== null && o.expires <= Date.now()) || value === '' && o.expires !== null) delete h[name]; else h[name] = o;
    }
    get(host) { const h = this.c[host] || {}; const now = Date.now(); return Object.values(h).filter(o => o.expires === null || o.expires > now); }
    header(host) { return this.get(host).map(o => `${o.name}=${o.value}`).join('; '); }
  }
  KR.Jar = Jar;

  /* ---------- network ---------- */
  class Net {
    constructor(sess) { this.sess = sess; this.servers = new Map(); }
    listen(port, handler, sess) { port = +port; if (this.servers.has(port)) { const e = new Error(`listen EADDRINUSE: address already in use :::${port}`); e.code = 'EADDRINUSE'; throw e; } this.servers.set(port, handler); }
    close(port) { this.servers.delete(+port); }
    ports() { return [...this.servers.keys()]; }
    async request(input, init = {}, client = {}) {
      this.n = (this.n || 0) + 1;
      if (this.n > 150) { if (!this.flood) { this.flood = true; const S = this.sess; if (S && S.console) S.console._err(S.o.lang === 'en' ? 'KapiPasta: over 150 network requests – probably an effect fetching in a loop (missing dependency array?). Further requests are paused.' : 'KapiPasta: ponad 150 żądań sieciowych – prawdopodobnie efekt pobiera dane w pętli (brak tablicy zależności?). Kolejne żądania wstrzymano.'); } return new Promise(() => { }); }
      const req = input instanceof Request ? input : null;
      let url = req ? req.url : String(input && input.href ? input.href : input);
      const method = String(init.method || (req && req.method) || 'GET').toUpperCase();
      let u;
      try { u = new URL(url, client.origin || undefined); } catch (e) { throw new TypeError(client.browser ? `Failed to execute 'fetch' on 'Window': Failed to parse URL from ${url}` : `Failed to parse URL from ${url}`); }
      const headers = new Headers(init.headers || (req && req.headers));
      let body = init.body !== undefined ? init.body : req ? req._body : undefined;
      if (body !== undefined && body !== null && (method === 'GET' || method === 'HEAD')) throw new TypeError(client.browser ? "Failed to execute 'fetch' on 'Window': Request with GET/HEAD method cannot have body." : 'Request with GET/HEAD method cannot have body.');
      if (body instanceof URLSearchParams && !headers.has('content-type')) headers.set('content-type', 'application/x-www-form-urlencoded;charset=UTF-8');
      if (typeof body === 'string' && !headers.has('content-type')) headers.set('content-type', 'text/plain;charset=UTF-8');
      if (body !== undefined && body !== null && typeof body === 'object' && !(body instanceof URLSearchParams) && !body._krForm) body = '[object Object]';
      const host = u.host;
      const creds = init.credentials || (req && req.credentials) || 'same-origin';
      const sameOrigin = !client.origin || u.origin === client.origin;
      const jar = client.jar;
      const sendCookies = jar && (client.postman || creds === 'include' || (creds === 'same-origin' && sameOrigin));
      if (sendCookies && !headers.has('cookie')) { const c = jar.header(host); if (c) headers.set('cookie', c); }
      if (client.origin && !sameOrigin) headers.set('origin', client.origin);
      if (client.postman && !headers.has('user-agent')) headers.set('user-agent', 'PostmanRuntime/7.43.0');
      const rq = { method, url: u.pathname + u.search, href: u.href, host, headers, body: body === undefined || body === null ? '' : bodyText(body), protocol: u.protocol };
      let res;
      const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname);
      if (local && this.servers.has(+(u.port || 80))) res = await this.servers.get(+(u.port || 80))(rq);
      else if (local && client.devServer && +(u.port || 80) === client.devServer.port) res = await client.devServer.handle(rq);
      else if (KR.mockApi && KR.mockApi.handles(u)) res = await KR.mockApi.handle(rq, u, this.sess);
      else {
        const msg = local ? `connect ECONNREFUSED 127.0.0.1:${u.port || 80}` : `getaddrinfo ENOTFOUND ${u.hostname}`;
        if (client.browser) { this.sess.console._err(`GET ${u.href} net::ERR_${local ? 'CONNECTION_REFUSED' : 'NAME_NOT_RESOLVED'}`); throw new TypeError('Failed to fetch'); }
        const e = new TypeError('fetch failed'); e.cause = Object.assign(new Error(msg), { code: local ? 'ECONNREFUSED' : 'ENOTFOUND' }); throw e;
      }
      const rh = new Headers(res.headers || {});
      if (jar) rh.getSetCookie().forEach(c => { if (client.postman || creds === 'include' || sameOrigin) jar.set(host, c); });
      if (client.browser && !sameOrigin) {
        const acao = rh.get('access-control-allow-origin');
        if (!acao || (acao !== '*' && acao !== client.origin) || (creds === 'include' && (acao === '*' || rh.get('access-control-allow-credentials') !== 'true'))) {
          const why = !acao ? "No 'Access-Control-Allow-Origin' header is present on the requested resource." : creds === 'include' && acao === '*' ? "The value of the 'Access-Control-Allow-Origin' header in the response must not be the wildcard '*' when the request's credentials mode is 'include'." : creds === 'include' ? "The value of the 'Access-Control-Allow-Credentials' header in the response is '' which must be 'true' when the request's credentials mode is 'include'." : `The 'Access-Control-Allow-Origin' header has a value '${acao}' that is not equal to the supplied origin.`;
          this.sess.console._err(`Access to fetch at '${u.href}' from origin '${client.origin}' has been blocked by CORS policy: ${why}`);
          throw new TypeError('Failed to fetch');
        }
      }
      if (client.browser && (method !== 'GET') && res.status >= 400) this.sess.console._err(`${method} ${u.href} ${res.status} (${STATUS[res.status] || ''})`);
      else if (client.browser && res.status >= 400) this.sess.console._err(`GET ${u.href} ${res.status} (${STATUS[res.status] || ''})`);
      const r = new Response(res.body, { status: res.status, headers: rh, url: u.href });
      r._ms = res.ms || 0;
      return r;
    }
  }
  KR.Net = Net;

  /* ---------- virtual fs ---------- */
  function nodeErr(code, msg, extra) { const e = new Error(msg); e.code = code; Object.assign(e, extra || {}); return e; }
  KR.nodeErr = nodeErr;

  /* ---------- event loop ---------- */
  class Loop {
    constructor(sess, virtual) { this.sess = sess; this.virtual = virtual; this.now = 0; this.q = []; this.seq = 0; this.ids = 0; this.real = new Map(); this.fires = 0; this.stopped = false; }
    add(fn, ms, args, interval) {
      if (typeof fn !== 'function') { const e = new TypeError(`The "callback" argument must be of type function. Received ${fn === undefined ? 'undefined' : typeof fn === 'string' ? `type string ('${fn}')` : 'an instance of ' + typeof fn}`); e.code = 'ERR_INVALID_ARG_TYPE'; throw e; }
      ms = Math.max(this.sess.browser ? 0 : 1, Math.floor(+ms || 0)); if (ms > 2147483647) ms = 1;
      const id = ++this.ids;
      if (this.virtual) { this.q.push({ id, at: this.now + ms, seq: ++this.seq, fn, args, interval: interval ? ms : null }); return this.sess.browser ? id : this.timerObj(id); }
      const run = () => { if (this.stopped) return; if (!interval) this.real.delete(id); this.sess.guard(() => fn(...args), 'timer'); };
      const h = interval ? setInterval(run, ms) : setTimeout(run, ms);
      this.real.set(id, { h, interval });
      return this.sess.browser ? id : this.timerObj(id);
    }
    timerObj(id) { const self = this; const t = { _id: id, ref() { return t; }, unref() { return t; }, hasRef() { return true; }, refresh() { return t; }, [Symbol.toPrimitive]() { return id; }, close() { self.clear(t); } }; Object.defineProperty(t, '_krTimer', { value: true }); return t; }
    clear(id) { if (id && typeof id === 'object') id = id._id; id = +id; if (!id) return; if (this.virtual) this.q = this.q.filter(t => t.id !== id); else { const r = this.real.get(id); if (r) { r.interval ? clearInterval(r.h) : clearTimeout(r.h); this.real.delete(id); } } }
    pending() { return this.virtual ? this.q.length : this.real.size; }
    next() { if (!this.q.length) return null; let b = 0; for (let k = 1; k < this.q.length; k++) { const t = this.q[k], x = this.q[b]; if (t.at < x.at || (t.at === x.at && t.seq < x.seq)) b = k; } return this.q[b]; }
    fire(t) {
      this.now = Math.max(this.now, t.at); this.fires++;
      if (t.interval) { t.at = this.now + t.interval; t.seq = ++this.seq; } else this.q.splice(this.q.indexOf(t), 1);
      this.sess.guard(() => t.fn(...(t.args || [])), 'timer');
    }
    async run(maxMs = 120000, maxFires = 5000) { // run until idle (virtual)
      await hostTick();
      const end = this.now + maxMs;
      while (!this.stopped && !this.sess.dead) {
        const t = this.next(); if (!t || t.at > end || this.fires > maxFires) break;
        this.fire(t); await hostTick();
      }
      await hostTick();
    }
    async advance(ms) {
      await hostTick();
      const end = this.now + Math.max(0, ms);
      while (!this.stopped && !this.sess.dead) { const t = this.next(); if (!t || t.at > end) break; this.fire(t); await hostTick(); }
      this.now = end; await hostTick();
    }
    stop() { this.stopped = true; this.q = []; for (const r of this.real.values()) { r.interval ? clearInterval(r.h) : clearTimeout(r.h); } this.real.clear(); }
  }
  KR.Loop = Loop;

  /* ---------- console ---------- */
  function makeConsole(sess) {
    const out = sess.out; let indent = 0; const counts = {}, times = {};
    const push = (k, s) => { if (sess.quiet) return; const pad = ' '.repeat(indent); s = pad ? s.split('\n').map(l => pad + l).join('\n') : s; out.push({ k, s }); if (out.length > 4000) { out.splice(0, out.length - 4000); } if (sess.onOut) sess.onOut(k, s); };
    const fmt = (...a) => { if (IS_NODE && sess.cmpInspect) sess.cmpInspect(a); return KR.format(...a); };
    const c = {
      log: (...a) => push('log', fmt(...a)), info: (...a) => push('log', fmt(...a)), debug: (...a) => push('log', fmt(...a)),
      warn: (...a) => push('warn', fmt(...a)), error: (...a) => push('error', fmt(...a)), trace: (...a) => push('error', 'Trace: ' + fmt(...a)),
      dir: (v) => push('log', KR.inspect(v)), table: (d, cols) => push('log', KR.table(d, cols)),
      group: (...a) => { if (a.length) push('log', fmt(...a)); indent += 2; }, groupCollapsed: (...a) => { if (a.length) push('log', fmt(...a)); indent += 2; }, groupEnd: () => { indent = Math.max(0, indent - 2); },
      count: (l = 'default') => { counts[l] = (counts[l] || 0) + 1; push('log', `${l}: ${counts[l]}`); }, countReset: (l = 'default') => { counts[l] = 0; },
      time: (l = 'default') => { times[l] = Date.now(); }, timeEnd: (l = 'default') => { if (times[l] === undefined) return; const ms = sess.loop.virtual ? 0.042 : Date.now() - times[l]; push('log', `${l}: ${ms.toFixed(3)}ms`); delete times[l]; }, timeLog: (l = 'default', ...a) => { if (times[l] !== undefined) push('log', `${l}: ${(sess.loop.virtual ? 0.042 : Date.now() - times[l]).toFixed(3)}ms` + (a.length ? ' ' + fmt(...a) : '')); },
      assert: (cond, ...a) => { if (!cond) push('error', 'Assertion failed' + (a.length ? ': ' + fmt(...a) : '')); },
      clear: () => { out.length = 0; if (sess.onOut) sess.onOut('clear', ''); },
      _err: s => push('error', s)
    };
    return c;
  }

  /* ---------- paths ---------- */
  const P = {
    norm(p) { const parts = []; for (const s of p.split('/')) { if (!s || s === '.') continue; if (s === '..') parts.pop(); else parts.push(s); } return parts.join('/'); },
    dir(p) { const k = p.lastIndexOf('/'); return k < 0 ? '' : p.slice(0, k); },
    join(...a) { return P.norm(a.filter(Boolean).join('/')); },
    ext(p) { const b = p.split('/').pop(); const k = b.lastIndexOf('.'); return k <= 0 ? '' : b.slice(k); }
  };
  KR.P = P;
  const EXTS = ['', '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs', '.json', '/index.js', '/index.jsx', '/index.ts', '/index.tsx'];

  /* ---------- session ---------- */
  class Session {
    constructor(o) {
      this.o = o; this.mode = o.mode || 'node'; this.test = !!o.test; this.browser = this.mode !== 'node';
      this.files = Object.assign({}, o.files || {}); this.out = []; this.errors = []; this.warnings = [];
      this.cache = {}; this.styles = []; this.dead = false; this.exitCode = null;
      this.loop = new Loop(this, this.test || !!o.virtual);
      this.net = o.net || new Net(this);
      this.console = makeConsole(this);
      this.env = Object.assign({ NODE_ENV: 'development' }, o.env || {});
      this.db = o.db || null;            // shared Mongo store (KR.Mongo)
      this.started = Date.now(); this.tick = { n: 0, last: 0, start: 0 }; this.limit = o.limit || (IS_NODE ? 8000 : 3000);
      this.onOut = o.onOut || null; this.onError = o.onError || null;
      this.jar = new Jar(); this.origin = o.origin || 'http://localhost:5173';
      this.argv = ['/usr/local/bin/node', APP_DIR + '/' + (o.entry || 'index.js'), ...(o.args || [])];
      this.stdin = o.stdin || '';
      this.cmpInspect = o.cmpInspect || null;
    }
    // loop guard: called on every loop iteration of the student code
    guardTick() {
      const t = this.tick;
      if ((++t.n & 255) === 0) { const now = Date.now(); if (now - t.last > 80) t.start = now; t.last = now; if (now - t.start > this.limit) { throw new KRTimeout(); } }
    }
    resetTick() { const now = Date.now(); this.tick.start = now; this.tick.last = now; }
    // run a callback from a timer / event / promise: errors become an "uncaught" report
    guard(fn, where) {
      if (this.dead) return;
      this.resetTick();
      try { return fn(); } catch (e) { this.uncaught(e, where); }
    }
    uncaught(e, where) {
      if (e instanceof ExitSignal) { this.exit(e.code); return; }
      const info = this.errInfo(e);
      info.where = where;
      this.errors.push(info);
      if (this.onError) this.onError(info);
      if (!this.browser || info.kind === 'timeout') { this.dead = true; this.loop.stop(); this.net.servers.clear(); }
      else if (where !== 'main') this.console._err((where === 'promise' ? 'Uncaught (in promise) ' : 'Uncaught ') + info.name + ': ' + info.message);
    }
    exit(code) { this.exitCode = code || 0; this.dead = true; this.loop.stop(); this.net.servers.clear(); }
    errInfo(e) {
      if (e && e.krTimeout) return { kind: 'timeout', name: 'Timeout', message: 'The program runs too long – maybe an infinite loop?', file: null, line: 0, col: 0 };
      if (e && e.kr && e.name === 'SyntaxError') return { kind: 'syntax', name: 'SyntaxError', message: e.message, file: e.file, line: e.line, col: e.col };
      if (!(e instanceof Error) && !(e && typeof e === 'object' && 'message' in e)) return { kind: 'runtime', name: 'Uncaught', message: KR.inspect(e), value: e, file: null, line: 0, col: 0 };
      const st = String(e.stack || '');
      let file = null, line = 0, col = 0, fn = null;
      const files = Object.keys(this.files);
      const re = /(?:at (?:(?:async |new )?([^\s(]+)(?: \[as [^\]]+\])? )?\(?|@)([^\s()@]+?):(\d+):(\d+)\)?/g; let m;
      while ((m = re.exec(st))) { const f = m[2].replace(/^.*?\/home\/kapi\/app\//, ''); if (files.includes(f)) { file = f; line = +m[3]; col = +m[4]; fn = m[1] ? m[1].replace(/^Object\./, '') : null; break; } }
      return { kind: 'runtime', name: e.name || 'Error', message: e.message, file, line, col, fn, code: e.code, err: e };
    }
    // ----- modules -----
    resolve(spec, from) {
      if (spec.startsWith('node:')) spec = spec.slice(5);
      if (spec.startsWith('@/')) spec = './' + spec.slice(2), from = '';
      if (spec.startsWith('./') || spec.startsWith('../') || spec.startsWith('/')) {
        const base = spec.startsWith('/') ? spec.slice(1) : P.join(P.dir(from || ''), spec);
        for (const e of EXTS) { const p = P.norm(base + e); if (p in this.files) return { file: p }; }
        for (const e of ['.css', '.module.css', '.svg', '.png', '.jpg', '.jpeg', '.gif', '.webp']) { if (P.norm(base).endsWith(e)) return { asset: P.norm(base) }; }
        return null;
      }
      const name = spec;
      if (KR.mods[name]) return { builtin: name };
      const root = name.startsWith('@') ? name.split('/').slice(0, 2).join('/') : name.split('/')[0];
      if (KR.mods[root]) return { builtin: root, sub: name.slice(root.length + 1) };
      return null;
    }
    require(spec, from) {
      const r = this.resolve(spec, from);
      if (!r) {
        if (this.browser && from && /\.(jsx?|tsx?)$/.test(from) && !this.serverFile(from)) { const e = new Error(`Failed to resolve import "${spec}" from "src/${from}". Does the file exist?`); e.code = 'ERR_MODULE_NOT_FOUND'; e.vite = true; throw e; }
        const e = new Error(`Cannot find module '${spec}'\nRequire stack:\n- ${APP_DIR}/${from || 'index.js'}`); e.code = 'MODULE_NOT_FOUND'; throw e;
      }
      if (r.builtin) { const key = 'mod:' + r.builtin; if (!this.cache[key]) { const m = KR.mods[r.builtin](this); this.cache[key] = { exports: m }; } const ex = this.cache[key].exports; if (r.sub !== undefined) { const sub = ex.__sub && ex.__sub[r.sub]; if (!sub) { const e = new Error(`Cannot find module '${spec}'`); e.code = 'MODULE_NOT_FOUND'; throw e; } return typeof sub === 'function' && sub.__lazy ? sub() : sub; } return ex; }
      if (r.asset) { if (/\.css$/.test(r.asset)) { const css = this.files[r.asset]; if (css !== undefined && !this.styles.some(s => s.file === r.asset)) this.styles.push({ file: r.asset, css }); if (/\.module\.css$/.test(r.asset)) return new Proxy({}, { get: (t, k) => typeof k === 'string' ? k : undefined }); return {}; } return '/' + r.asset; }
      return this.load(r.file);
    }
    serverFile(f) { return /^(server|backend|api)\b|^(server|index|app)\.(js|ts)$/.test(f) && this.mode !== 'react'; }
    load(file) {
      if (this.cache[file]) return this.cache[file].exports;
      const src = this.files[file];
      if (/\.json$/.test(file)) { let v; try { v = JSON.parse(src); } catch (e) { const se = new SyntaxError(`${APP_DIR}/${file}: ${e.message}`); throw se; } this.cache[file] = { exports: v }; return v; }
      if (/\.(css|svg|png|jpe?g)$/.test(file)) { if (/\.css$/.test(file)) this.styles.push({ file, css: src }); this.cache[file] = { exports: {} }; return {}; }
      const mod = { exports: {}, id: file, filename: APP_DIR + '/' + file, loaded: false, children: [], paths: [] };
      this.cache[file] = mod;
      const fn = this.compile(file, src);
      const req = s => this.require(s, file);
      req.resolve = s => { const r = this.resolve(s, file); if (!r) throw nodeErr('MODULE_NOT_FOUND', `Cannot find module '${s}'`); return r.file ? APP_DIR + '/' + r.file : s; };
      req.cache = {};
      const args = this.globalsFor(file, mod, req);
      try { const r = fn.apply(this.thisFor(), args); mod.loaded = true; if (r && typeof r.then === 'function') { mod.tla = r; } const ex = mod.exports; if (ex && (typeof ex === 'object' || typeof ex === 'function')) for (const k of Object.keys(ex)) { let v; try { v = ex[k]; } catch (e) { continue; } if (typeof v === 'function' && !Object.prototype.hasOwnProperty.call(v, '__file')) { try { Object.defineProperty(v, '__file', { value: file, enumerable: false }); } catch (e) { } } } }
      catch (e) { delete this.cache[file]; throw e; }
      return mod.exports;
    }
    compile(file, src) {
      const ts = /\.tsx?$/.test(file);
      const t = KR.transpile(src, { file, ts });
      if (ts && KR.tsCheck) { const errs = KR.tsCheck(t, src, file, this); if (errs.length) { const e = errs[0]; const se = new KR.SyntaxError(e.message, e.line, e.col, file); se.ts = e.code; se.tsAll = errs; throw se; } }
      const strict = t.esm;
      const params = this.paramNames().join(',');
      const code = `(${t.tla && this.entryFile === file ? 'async ' : ''}function(${params}){${strict ? '"use strict";' : ''}${t.code}\n})`;
      return evalModule(code, file);
    }
    paramNames() { return ['exports', 'require', 'module', '__filename', '__dirname', '__h', '__F', '__def', '__t', '__it', '__exp', '__reexp', '__import', '__named', '__importMeta', 'console', 'process', 'window', 'document', 'global', 'globalThis', 'self', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'setImmediate', 'clearImmediate', 'queueMicrotask', 'fetch', 'Response', 'Request', 'Headers', 'localStorage', 'sessionStorage', 'alert', 'confirm', 'prompt', 'location', 'history', 'navigator', 'Buffer', 'performance', 'FormData']; }
    thisFor() { return undefined; }
    reactInst() { if (!this._react) { const self = this; this._react = KR.createReact({ console: this.console, onError: (e, stack) => self.reactError(e, stack), hostMap: this.hostMap || null }); } return this._react; }
    reactError(e, stack) {
      const info = this.errInfo(e); info.react = true; info.stack = stack;
      this.errors.push(info);
      this.console._err(`${info.name === 'Error' ? 'Uncaught Error' : 'Uncaught ' + info.name}: ${info.message}`);
      if (stack && stack.length) this.console._err(`The above error occurred in the <${stack[0]}> component:\n\n${stack.map(s => '    at ' + s).join('\n')}\n\nConsider adding an error boundary to your tree to customize error handling behavior.`);
      if (this.onError) this.onError(info);
    }
    globalsFor(file, mod, req) {
      const self = this, R = () => this.reactInst();
      const thrower = name => new Proxy({}, { get(t, k) { if (k === Symbol.toPrimitive || k === 'then') return undefined; throw new ReferenceError(`${name} is not defined`); }, has() { return false; } });
      const server = !this.browser || this.serverFile(file);
      const g = this.global(server);
      const L = this.loop;
      return [mod.exports, req, mod, APP_DIR + '/' + file, P.dir(APP_DIR + '/' + file),
        (...a) => R().h(...a), R().F, (m, spec) => { if (m && m.__esModule) { if (!('default' in m)) { const e = new SyntaxError(`The requested module '${spec}' does not provide an export named 'default'`); throw e; } return m.default; } return m; }, () => (this.guardTick(), true),
        it => { if (it === null || it === undefined) return it; if (typeof it[Symbol.iterator] !== 'function') return it; const self2 = this; return { [Symbol.iterator]() { const i2 = it[Symbol.iterator](); return { next() { self2.guardTick(); return i2.next(); }, return(v) { if (i2.return) i2.return(v); return { done: true, value: v }; } }; } }; },
        (ex, name, get) => Object.defineProperty(ex, name, { enumerable: true, get, configurable: true }),
        (ex, m, pick) => { if (pick) { for (const k in pick) Object.defineProperty(ex, k, { enumerable: true, get: () => m[pick[k]], configurable: true }); } else for (const k of Object.keys(m)) if (k !== 'default' && k !== '__esModule' && !(k in ex)) Object.defineProperty(ex, k, { enumerable: true, get: () => m[k], configurable: true }); },
        spec => Promise.resolve().then(() => req(spec)),
        (m, names, spec) => { if (m && (typeof m === 'object' || typeof m === 'function')) for (const n of names) { if (!(n in m)) throw new SyntaxError(`The requested module '${spec}' does not provide an export named '${n}'`); } return m; },
        { url: 'file://' + APP_DIR + '/' + file, env: Object.assign({ MODE: 'development', DEV: true, PROD: false, BASE_URL: '/' }, this.viteEnv()) , hot: undefined },
        this.console, server ? this.process() : thrower('process'), server ? thrower('window') : g, server ? thrower('document') : this.document,
        g, g, server ? thrower('self') : g,
        (fn, ms, ...a) => L.add(fn, ms, a, false), id => L.clear(id), (fn, ms, ...a) => L.add(fn, ms, a, true), id => L.clear(id),
        (fn, ...a) => L.add(fn, 0, a, false), id => L.clear(id), fn => { const s2 = this; queueMicrotask(() => s2.guard(fn, 'microtask')); },
        (u, init) => this.fetch(u, init, server), Response, Request, Headers,
        server ? thrower('localStorage') : this.storage('local'), server ? thrower('sessionStorage') : this.storage('session'),
        server ? thrower('alert') : (m => this.dialog('alert', m)), server ? thrower('confirm') : (m => this.dialog('confirm', m)), server ? thrower('prompt') : ((m, d) => this.dialog('prompt', m, d)),
        server ? thrower('location') : this.location(), server ? thrower('history') : this.history(), server ? thrower('navigator') : { userAgent: 'KapiPasta Browser', language: 'pl-PL', onLine: true, clipboard: { writeText: () => Promise.resolve() } },
        typeof Buffer !== 'undefined' ? Buffer : (KR.Buffer || undefined), { now: () => (this.loop.virtual ? this.loop.now : Date.now() - this.started) }, KR.FormData];
    }
    viteEnv() { const out = {}; const e = this.files['.env'] || ''; e.split('\n').forEach(l => { const m = l.match(/^\s*(VITE_\w+)\s*=\s*(.*)$/); if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, ''); }); return out; }
    global(server) {
      if (server && this._gNode) return this._gNode; if (!server && this._gWin) return this._gWin;
      const g = { console: this.console, setTimeout: (f, m, ...a) => this.loop.add(f, m, a, false), clearTimeout: i => this.loop.clear(i), setInterval: (f, m, ...a) => this.loop.add(f, m, a, true), clearInterval: i => this.loop.clear(i), fetch: (u, i) => this.fetch(u, i, server), Response, Request, Headers, JSON, Math, Date, Promise, Array, Object, String, Number, Boolean, Map, Set, Symbol, Error, TypeError, RangeError, parseInt, parseFloat, isNaN, URL, URLSearchParams, structuredClone: typeof structuredClone !== 'undefined' ? structuredClone : (v => JSON.parse(JSON.stringify(v))) };
      if (server) { g.process = this.process(); this._gNode = g; }
      else { g.document = this.document; g.localStorage = this.storage('local'); g.sessionStorage = this.storage('session'); g.location = this.location(); g.history = this.history(); g.innerWidth = 1024; g.innerHeight = 768; g.addEventListener = (t, f) => { (this._winL[t] = this._winL[t] || []).push(f); }; g.removeEventListener = (t, f) => { if (this._winL[t]) this._winL[t] = this._winL[t].filter(x => x !== f); }; g.dispatchEvent = ev => { (this._winL[ev.type] || []).forEach(f => this.guard(() => f(ev), 'event')); return true; }; g.alert = m => this.dialog('alert', m); g.confirm = m => this.dialog('confirm', m); g.prompt = (m, d) => this.dialog('prompt', m, d); g.scrollTo = () => { }; g.matchMedia = q => ({ matches: false, media: q, addEventListener() { }, removeEventListener() { } }); g.getComputedStyle = el => el.style; g.requestAnimationFrame = f => this.loop.add(() => f(this.loop.now), 16, [], false); g.cancelAnimationFrame = i => this.loop.clear(i); g.navigator = { userAgent: 'KapiPasta Browser', language: 'pl-PL', onLine: true }; g.window = g; g.self = g; g.globalThis = g; this._gWin = g; }
      g.global = g; g.globalThis = g;
      return g;
    }
    process() {
      if (this._proc) return this._proc;
      const self = this;
      const p = {
        argv: this.argv, env: this.env, platform: 'linux', version: NODE_V, versions: { node: NODE_V.slice(1), v8: '12.4.254.21-node.21' }, pid: 4242, arch: 'x64', execPath: '/usr/local/bin/node', title: 'node',
        cwd: () => APP_DIR, exit: code => { throw new ExitSignal(code === undefined ? 0 : code); }, uptime: () => (this.loop.virtual ? this.loop.now / 1000 : (Date.now() - this.started) / 1000),
        memoryUsage: () => ({ rss: 42000000, heapTotal: 8000000, heapUsed: 5200000, external: 1200000, arrayBuffers: 10000 }), hrtime: Object.assign(() => [0, 0], { bigint: () => BigInt(Math.round((this.loop.virtual ? this.loop.now : Date.now() - this.started) * 1e6)) }),
        nextTick: (fn, ...a) => { queueMicrotask(() => self.guard(() => fn(...a), 'tick')); },
        stdout: { write: s => { self.rawOut(String(s)); return true; }, isTTY: true, columns: 80 }, stderr: { write: s => { self.rawOut(String(s), 'error'); return true; } },
        stdin: { on() { }, setEncoding() { }, resume() { } },
        on() { return p; }, once() { return p; }, off() { return p; }, emit() { return false; }, exitCode: undefined
      };
      this._proc = p; return p;
    }
    rawOut(s, k = 'log') {
      // process.stdout.write: no newline – glue onto the last line
      const last = this.out[this.out.length - 1];
      if (last && last.open && last.k === k) { last.s += s; } else this.out.push({ k, s, open: true });
      const cur = this.out[this.out.length - 1];
      if (cur.s.endsWith('\n')) { cur.s = cur.s.slice(0, -1); cur.open = false; }
      if (this.onOut) this.onOut('raw', s);
    }
    storage(kind) {
      const key = '_st' + kind; if (this[key]) return this[key];
      const data = Object.assign({}, (this.o.storage && this.o.storage[kind]) || {});
      const st = { getItem: k => (Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null), setItem: (k, v) => { data[String(k)] = String(v); }, removeItem: k => { delete data[k]; }, clear: () => { for (const k in data) delete data[k]; }, key: i => Object.keys(data)[i] ?? null, get length() { return Object.keys(data).length; }, _data: data };
      this[key] = new Proxy(st, { get: (t, k) => (k in t ? t[k] : (Object.prototype.hasOwnProperty.call(data, k) ? data[k] : undefined)), set: (t, k, v) => { data[k] = String(v); return true; } });
      return this[key];
    }
    dialog(kind, msg, def) {
      this.dialogs = this.dialogs || []; this.dialogs.push({ kind, msg: String(msg === undefined ? '' : msg) });
      if (this.o.onDialog) return this.o.onDialog(kind, msg, def);
      const ans = (this.o.answers || {})[kind];
      if (kind === 'confirm') return ans === undefined ? true : !!ans;
      if (kind === 'prompt') return ans === undefined ? (def === undefined ? '' : String(def)) : ans;
      return undefined;
    }
    location() {
      if (this._loc) return this._loc;
      const self = this;
      this.url = this.url || new URL(this.o.url || '/', this.origin + '/');
      const loc = { get href() { return self.url.href; }, set href(v) { self.navigate(v); }, get pathname() { return self.url.pathname; }, get search() { return self.url.search; }, get hash() { return self.url.hash; }, set hash(v) { self.url.hash = v; }, get origin() { return self.url.origin; }, get host() { return self.url.host; }, get hostname() { return self.url.hostname; }, get port() { return self.url.port; }, get protocol() { return self.url.protocol; }, assign: v => self.navigate(v), replace: v => self.navigate(v), reload: () => { }, toString: () => self.url.href };
      this._loc = loc; return loc;
    }
    history() {
      if (this._hist) return this._hist; const self = this; this._stack = [this.location().href];
      this._hist = { pushState: (s, t, u) => { self.url = new URL(u, self.url); self._stack.push(self.url.href); self.onNav && self.onNav(); }, replaceState: (s, t, u) => { if (u) self.url = new URL(u, self.url); self.onNav && self.onNav(); }, back: () => { if (self._stack.length > 1) { self._stack.pop(); self.url = new URL(self._stack[self._stack.length - 1]); (self._winL.popstate || []).forEach(f => f({ state: null })); self.onNav && self.onNav(); } }, forward() { }, go() { }, get length() { return self._stack.length; }, state: null };
      return this._hist;
    }
    navigate(v) { this.url = new URL(v, this.url || this.origin); if (this.onNav) this.onNav(true); }
    fetch(u, init, server) {
      const client = server ? { node: true } : { browser: true, origin: this.origin, jar: this.jar, devServer: this.devServer };
      if (this.dead) return new Promise(() => { });
      return this.net.request(u, init || {}, client);
    }
    // ----- start -----
    async start() {
      KR._unh = reason => { if (!this.dead) this.uncaught(reason, 'promise'); };
      this.document = null; this._winL = {};
      if (this.browser) this.setupDom();
      const runEntry = async (file, browser) => {
        this.entryFile = file;
        try {
          this.resetTick();
          const exp = this.load(file);
          const mod = this.cache[file];
          if (mod && mod.tla) { if (this.loop.virtual && KR.drive) { try { await KR.drive(this, mod.tla); } catch (e) { if (!e.krStall) throw e; } } else await mod.tla; }
          return exp;
        } catch (e) { this.uncaught(e, 'main'); return null; }
      };
      const mode = KR.modes[this.mode];
      if (mode) await mode.start(this, runEntry);
      else if (this.mode === 'node') { const entry = this.o.entry || this.pickEntry(); this.argv[1] = APP_DIR + '/' + entry; await runEntry(entry); }
      else if (this.mode === 'react' || this.mode === 'full') {
        if (this.mode === 'full') { const se = this.o.server || ['server.js', 'server/index.js', 'server/server.js', 'backend/server.js', 'index.js'].find(f => f in this.files); if (se) { this.browser = false; await runEntry(se); if (this.loop.virtual) { for (let i = 0; i < 20 && !this.net.ports().length; i++) await this.loop.advance(5); } else { for (let i = 0; i < 40 && !this.net.ports().length; i++) await new Promise(r => setTimeout(r, 25)); } this.browser = true; } }
        const main = ['main.jsx', 'main.tsx', 'index.jsx', 'src/main.jsx', 'main.js'].find(f => f in this.files);
        if (main) await runEntry(main);
        else {
          const app = ['App.jsx', 'App.tsx', 'App.js', 'src/App.jsx'].find(f => f in this.files) || Object.keys(this.files).find(f => /\.(jsx|tsx)$/.test(f));
          if (app) {
            const exp = await runEntry(app);
            if (exp && !this.errors.length) {
              const App = exp.default || exp.App;
              if (!App) this.uncaught(new SyntaxError(`The requested module '/src/${app}' does not provide an export named 'default'`), 'main');
              else { const R = this.reactInst(); this._appComp = App; try { this.rootHandle = R.ReactDOM.createRoot(this.document.getElementById('root')); this.rootHandle.render(R.h(App, null)); } catch (e) { this.uncaught(e, 'main'); } }
            }
          }
        }
      }
      await this.settle();
      return this;
    }
    reload() {
      // a full page reload: the app starts again with fresh state (modules stay cached)
      const R = this.reactInst();
      if (this.mode === 'next' && this.go) { this.go(this.url.pathname + this.url.search, true); return; }
      try { if (this.rootHandle) this.rootHandle.unmount(); } catch (e) { }
      const main = ['main.jsx', 'main.tsx', 'index.jsx', 'src/main.jsx', 'main.js'].find(f => f in this.files);
      if (main) { delete this.cache[main]; this.rootEl.textContent = ''; try { this.load(main); } catch (e) { this.uncaught(e, 'main'); } return; }
      const app = this._appComp; if (app) { this.rootHandle = R.ReactDOM.createRoot(this.rootEl); this.rootHandle.render(R.h(app, null)); }
    }
    pickEntry() { const pj = this.files['package.json']; if (pj) { try { const j = JSON.parse(pj); if (j.main && j.main in this.files) return j.main; } catch (e) { } } return ['index.js', 'server.js', 'app.js', 'main.js', 'index.ts', 'server.ts'].find(f => f in this.files) || Object.keys(this.files).find(f => /\.(js|ts|mjs|cjs)$/.test(f)) || 'index.js'; }
    setupDom() {
      if (this.o.container) { this.document = this.o.container.ownerDocument; this.rootEl = this.o.container; }
      else { this.document = new KR.dom.Document(); const r = this.document.createElement('div'); r.id = 'root'; this.document.body.appendChild(r); this.rootEl = r; }
      const self = this;
      if (this.document._cookie !== undefined || !this.o.container) {
        const jar = this.jar, host = new URL(this.origin).host;
        this.document._cookie = { header: () => jar.get(host).filter(c => !c.httpOnly).map(c => `${c.name}=${c.value}`).join('; '), setFromDoc: v => jar.set(host, v) };
      }
      this.document._onError = e => self.uncaught(e, 'event');
      this.document._onSubmitDefault = form => { self.reloads = (self.reloads || 0) + 1; self.console._err(self.o.lang === 'en' ? 'The form was submitted the classic way – the page RELOADED and the React state was lost (missing e.preventDefault()).' : 'Formularz wysłał się po staremu – strona się PRZEŁADOWAŁA i stan Reacta zniknął (brakuje e.preventDefault()).'); self.reload(); };
      this.document._onLink = href => { if (self.go) self.go(href); else { self.navigate(href); self.reload(); } };
    }
    async settle(rounds = 3) { if (this.loop.virtual) { for (let k = 0; k < rounds; k++) await hostTick(); if (this.mode === 'node' || this.o.runTimers) await this.loop.run(this.o.maxMs || 120000); } else await hostTick(); }
    awaitV(p) { if (this.loop.virtual && KR.drive) return KR.drive(this, Promise.resolve(p)).catch(e => { if (e.krStall) return new Promise(() => { }); throw e; }); return p; }
    stdoutText() { return this.out.filter(o => o.k === 'log').map(o => o.s).join('\n'); }
    allText() { return this.out.map(o => o.s).join('\n'); }
    stop() { this.dead = true; this.loop.stop(); this.net.servers.clear(); if (this.rootHandle) { try { this.rootHandle.unmount(); } catch (e) { } } }
  }
  KR.Session = Session;
  KR.session = o => new Session(o);

  /* ---------- check helpers (mini DOM) ---------- */
  KR.makeUI = function (sess) {
    const doc = () => sess.document;
    const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
    const els = () => [doc().body, ...doc().body.querySelectorAll('*')];
    function byText(t, sel) {
      const match = el => { const x = norm(el.textContent); return t instanceof RegExp ? t.test(x) : x === norm(t); };
      const cand = (sel ? doc().querySelectorAll(sel) : els()).filter(match);
      return cand.filter(el => !cand.some(o => o !== el && el.contains(o)))[0] || null;
    }
    function find(x) {
      if (!x) return null; if (typeof x === 'object') return x;
      if (/^[#.\[]|^[a-z][a-z0-9]*(\[|\.|#|:|$|\s|>)/.test(x)) { try { const e = doc().querySelector(x); if (e) return e; } catch (e) { } }
      return byText(x, 'button') || byText(x, 'a') || byText(x, 'label') || byText(x) || null;
    }
    const need = (x, what) => { const e = find(x); if (!e) throw new Error((sess.o.lang === 'en' ? 'Element not found: ' : 'Nie znaleziono elementu: ') + (typeof x === 'string' ? x : what || '?')); return e; };
    const Ev = (t, o) => new KR.dom.Event(t, o);
    const after = async () => { await hostTick(); await hostTick(); };
    const ui = {
      get doc() { return doc(); }, root: () => doc().getElementById('root'), norm,
      text: x => norm(x ? (find(x) || { textContent: '' }).textContent : doc().body.textContent),
      html: () => doc().getElementById('root').innerHTML,
      q: s => doc().querySelector(s), qa: s => doc().querySelectorAll(s), has: s => !!doc().querySelector(s), count: s => doc().querySelectorAll(s).length,
      byText, find, btn: t => byText(t, 'button') || doc().querySelectorAll('button').find(b => norm(b.textContent).includes(norm(t))) || null,
      field: k => (() => { const q = `input[name="${k}"],textarea[name="${k}"],select[name="${k}"],input[placeholder="${k}"],textarea[placeholder="${k}"]`; try { return doc().querySelector(q + `,#${k}`); } catch (e) { try { return doc().querySelector(q); } catch (e2) { return null; } } })() || (() => { const l = byText(k, 'label'); if (!l) return null; const id = l.getAttribute('for'); return id ? doc().getElementById(id) : l.querySelector('input,select,textarea'); })(),
      inputs: () => doc().querySelectorAll('input,textarea,select'),
      async click(x) { const e = need(x); sess.resetTick(); e.click(); await after(); return e; },
      async type(x, v, o = {}) { const e = typeof x === 'string' && !find(x) ? ui.field(x) : need(x); if (!e) throw new Error('Nie znaleziono pola: ' + x); sess.resetTick(); if (o.keys) { let cur = o.append ? e.value : ''; for (const ch of String(v)) { cur += ch; e.value = cur; e.dispatchEvent(Ev('input')); } } else { e.value = (o.append ? e.value : '') + String(v); e.dispatchEvent(Ev('input')); } if (e.localName === 'select') e.dispatchEvent(Ev('change')); await after(); return e; },
      async clear(x) { return ui.type(x, ''); },
      async select(x, v) { const e = need(x); e.value = v; e.dispatchEvent(Ev('input')); e.dispatchEvent(Ev('change')); await after(); return e; },
      async check(x, on = true) { const e = need(x); if (e.checked !== on) e.click(); await after(); return e; },
      async submit(x) { const e = x ? need(x) : doc().querySelector('form'); if (!e) throw new Error('Brak formularza <form>'); const f = e.localName === 'form' ? e : e.closest('form'); f.dispatchEvent(Ev('submit')); await after(); return f; },
      async key(x, key, o = {}) { const e = x ? need(x) : doc().body; e.dispatchEvent(Ev('keydown', { props: Object.assign({ key, code: key }, o) })); e.dispatchEvent(Ev('keyup', { props: Object.assign({ key, code: key }, o) })); await after(); return e; },
      async focus(x) { need(x).focus(); await after(); }, async blur(x) { need(x).blur(); await after(); },
      async hover(x) { const e = need(x); e.dispatchEvent(Ev('mouseenter', { bubbles: false })); e.dispatchEvent(Ev('mouseover')); await after(); },
      async leave(x) { const e = need(x); e.dispatchEvent(Ev('mouseleave', { bubbles: false })); e.dispatchEvent(Ev('mouseout')); await after(); },
      async wait(ms = 0) { await sess.loop.advance(ms); await after(); },
      async go(path) { if (sess.go) await sess.go(path); else sess.navigate(path); await after(); },
      get url() { return sess.url ? sess.url.pathname + sess.url.search : '/'; },
      log: () => sess.stdoutText(), logs: () => sess.out.filter(o => o.k === 'log').map(o => o.s), errs: () => sess.out.filter(o => o.k === 'error').map(o => o.s),
      get errors() { return sess.errors; }, get dialogs() { return sess.dialogs || []; },
      storage: k => sess.storage(k || 'local')._data, cookies: () => sess.document.cookie,
      style: x => need(x).style, attr: (x, a) => { const e = find(x); return e ? e.getAttribute(a) : null; }
    };
    return ui;
  };
  KR.makeAPI = function (sess) {
    const jar = new Jar();
    const call = async (method, path, body, o = {}) => {
      const port = o.port || sess.net.ports()[0];
      if (!port && !/^https?:/.test(path)) throw new Error(sess.o.lang === 'en' ? 'The server is not running (app.listen?)' : 'Serwer nie działa (brak app.listen?)');
      const url = /^https?:/.test(path) ? path : `http://localhost:${port}${path}`;
      const headers = Object.assign({}, o.headers || {});
      let b; if (body !== undefined) { if (typeof body === 'string') b = body; else { b = JSON.stringify(body); if (!headers['Content-Type'] && !headers['content-type']) headers['Content-Type'] = 'application/json'; } }
      sess.resetTick();
      let r;
      try { r = await KR.drive(sess, sess.net.request(url, { method, headers, body: b }, { postman: true, jar })); }
      catch (e) { if (e.krStall) return { status: 0, headers: new Headers(), text: '', json: undefined, body: '', ok: false, stall: true, h: () => null }; throw e; }
      const text = await r.text(); let json; try { json = JSON.parse(text); } catch (e) { json = undefined; }
      await hostTick();
      return { status: r.status, headers: r.headers, text, json, body: json !== undefined ? json : text, ok: r.ok, h: k => r.headers.get(k) };
    };
    return { get: (p, o) => call('GET', p, undefined, o), post: (p, b, o) => call('POST', p, b, o), put: (p, b, o) => call('PUT', p, b, o), patch: (p, b, o) => call('PATCH', p, b, o), del: (p, o) => call('DELETE', p, undefined, o), delete: (p, o) => call('DELETE', p, undefined, o), req: call, jar, cookies: (host) => jar.header(host || ('localhost:' + sess.net.ports()[0])), get ports() { return sess.net.ports(); } };
  };

  /* ---------- run a check script ---------- */
  KR.check = async function (sess, script, extra = {}) {
    const ui = sess.browser ? KR.makeUI(sess) : null;
    const api = KR.makeAPI(sess);
    const AsyncFn = Object.getPrototypeOf(async function () { }).constructor;
    let fn; try { fn = new AsyncFn('ui', 'api', 'out', 'src', 'db', 'sess', 'files', 'wait', script); } catch (e) { return 'check syntax: ' + e.message; }
    const files = sess.files;
    const src = Object.keys(files).filter(f => /\.(jsx?|tsx?|mjs|cjs)$/.test(f)).map(f => files[f]).join('\n');
    try { const r = await fn(ui, api, () => sess.stdoutText(), src, sess.db, sess, files, ms => sess.loop.advance(ms || 0)); return r || ''; }
    catch (e) { return e && e.message ? e.message : String(e); }
  };

  /* ---------- node builtins ---------- */
  const reg = (name, f) => { KR.mods[name] = f; };
  KR.reg = reg;
  function fsMod(sess) {
    const F = sess.files;
    const p2k = p => { p = String(p); if (p.startsWith(APP_DIR + '/')) p = p.slice(APP_DIR.length + 1); if (p.startsWith('/home/kapi/app')) p = p.slice(14); return P.norm(p); };
    const enoent = (p, sys) => nodeErr('ENOENT', `ENOENT: no such file or directory, ${sys} '${p}'`, { errno: -2, syscall: sys, path: String(p) });
    const isDir = k => !(k in F) && Object.keys(F).some(f => f.startsWith(k + '/')) || k === '';
    const enc = (o) => (typeof o === 'string' ? o : o && o.encoding) || null;
    const asBuf = s => (typeof Buffer !== 'undefined' ? Buffer.from(s, 'utf8') : s);
    const fs = {
      readFileSync(p, o) { const k = p2k(p); if (!(k in F)) { if (isDir(k)) throw nodeErr('EISDIR', 'EISDIR: illegal operation on a directory, read', { syscall: 'read' }); throw enoent(p, 'open'); } return enc(o) ? F[k] : asBuf(F[k]); },
      writeFileSync(p, d) { const k = p2k(p); const dir = P.dir(k); if (dir && !isDir(dir) && !sess.dirs?.has(dir)) throw enoent(p, 'open'); F[k] = typeof d === 'string' ? d : (d && d.toString ? d.toString() : String(d)); },
      appendFileSync(p, d) { const k = p2k(p); F[k] = (F[k] || '') + String(d); },
      existsSync(p) { const k = p2k(p); return k in F || isDir(k) || !!(sess.dirs && sess.dirs.has(k)); },
      unlinkSync(p) { const k = p2k(p); if (!(k in F)) throw enoent(p, 'unlink'); delete F[k]; },
      readdirSync(p = '.') { const k = p2k(p); if (k in F) throw nodeErr('ENOTDIR', `ENOTDIR: not a directory, scandir '${p}'`); const pre = k ? k + '/' : ''; const s = new Set(); Object.keys(F).forEach(f => { if (f.startsWith(pre)) s.add(f.slice(pre.length).split('/')[0]); }); if (sess.dirs) sess.dirs.forEach(d => { if (d.startsWith(pre) && d !== k) s.add(d.slice(pre.length).split('/')[0]); }); if (!s.size && k && !(sess.dirs && sess.dirs.has(k))) throw enoent(p, 'scandir'); return [...s].sort(); },
      mkdirSync(p) { sess.dirs = sess.dirs || new Set(); sess.dirs.add(p2k(p)); },
      renameSync(a, b) { const ka = p2k(a); if (!(ka in F)) throw enoent(a, 'rename'); F[p2k(b)] = F[ka]; delete F[ka]; },
      statSync(p) { const k = p2k(p); if (!(k in F) && !isDir(k)) throw enoent(p, 'stat'); return { isFile: () => k in F, isDirectory: () => !(k in F), size: (F[k] || '').length, mtime: new Date(0) }; },
      copyFileSync(a, b) { const ka = p2k(a); if (!(ka in F)) throw enoent(a, 'copyfile'); F[p2k(b)] = F[ka]; },
    };
    const cbify = name => (...a) => { const cb = a.pop(); let r, err = null; try { r = fs[name + 'Sync'](...a); } catch (e) { err = e; } sess.loop.add(() => cb(err, r), 0, [], false); };
    ['readFile', 'writeFile', 'appendFile', 'unlink', 'readdir', 'mkdir', 'rename', 'stat', 'copyFile'].forEach(n => { fs[n] = cbify(n); });
    fs.exists = (p, cb) => sess.loop.add(() => cb(fs.existsSync(p)), 0, [], false);
    const pr = {}; ['readFile', 'writeFile', 'appendFile', 'unlink', 'readdir', 'mkdir', 'rename', 'stat', 'copyFile'].forEach(n => { pr[n] = (...a) => new Promise((res, rej) => { let r; try { r = fs[n + 'Sync'](...a); } catch (e) { sess.loop.add(() => rej(e), 0, [], false); return; } sess.loop.add(() => res(r), 0, [], false); }); });
    pr.access = p => fs.existsSync(p) ? Promise.resolve() : Promise.reject(enoent(p, 'access'));
    fs.promises = pr; fs.constants = { F_OK: 0, R_OK: 4, W_OK: 2 };
    fs.default = fs;
    return fs;
  }
  reg('fs', sess => { const m = fsMod(sess); m.__sub = { promises: m.promises }; return m; });
  reg('fs/promises', sess => sess.require('fs').promises);
  reg('path', () => {
    const path = {
      sep: '/', delimiter: ':',
      join: (...a) => { const s = a.join('/'); const abs = s.startsWith('/'); const r = P.norm(s); return (abs ? '/' : '') + r || '.'; },
      resolve: (...a) => { let cur = APP_DIR; for (const x of a) { if (!x) continue; cur = x.startsWith('/') ? x : cur + '/' + x; } return '/' + P.norm(cur); },
      basename: (p, ext) => { let b = String(p).split('/').filter(Boolean).pop() || ''; if (ext && b.endsWith(ext)) b = b.slice(0, -ext.length); return b; },
      dirname: p => { const s = String(p); const k = s.replace(/\/+$/, '').lastIndexOf('/'); return k < 0 ? '.' : k === 0 ? '/' : s.slice(0, k); },
      extname: p => P.ext(String(p)), normalize: p => (String(p).startsWith('/') ? '/' : '') + P.norm(String(p)), isAbsolute: p => String(p).startsWith('/'),
      relative: (a, b) => { const x = P.norm(a).split('/'), y = P.norm(b).split('/'); while (x.length && y.length && x[0] === y[0]) { x.shift(); y.shift(); } return [...x.map(() => '..'), ...y].join('/'); },
      parse: p => { const base = path.basename(p); const ext = P.ext(base); return { root: String(p).startsWith('/') ? '/' : '', dir: path.dirname(p), base, ext, name: ext ? base.slice(0, -ext.length) : base }; },
      format: o => (o.dir ? o.dir + '/' : '') + (o.base || (o.name || '') + (o.ext || ''))
    };
    path.posix = path; path.default = path; return path;
  });
  function EventEmitter() { this._ev = {}; }
  EventEmitter.prototype.on = EventEmitter.prototype.addListener = function (t, f) { (this._ev[t] = this._ev[t] || []).push(f); return this; };
  EventEmitter.prototype.once = function (t, f) { const w = (...a) => { this.off(t, w); f.apply(this, a); }; w._orig = f; return this.on(t, w); };
  EventEmitter.prototype.off = EventEmitter.prototype.removeListener = function (t, f) { if (this._ev[t]) this._ev[t] = this._ev[t].filter(x => x !== f && x._orig !== f); return this; };
  EventEmitter.prototype.emit = function (t, ...a) { const ls = (this._ev[t] || []).slice(); if (t === 'error' && !ls.length) throw a[0]; ls.forEach(f => f.apply(this, a)); return ls.length > 0; };
  EventEmitter.prototype.listenerCount = function (t) { return (this._ev[t] || []).length; };
  EventEmitter.prototype.removeAllListeners = function (t) { if (t) delete this._ev[t]; else this._ev = {}; return this; };
  EventEmitter.prototype.eventNames = function () { return Object.keys(this._ev).filter(k => this._ev[k].length); };
  KR.EventEmitter = EventEmitter;
  reg('events', () => { const m = EventEmitter; m.EventEmitter = EventEmitter; m.default = EventEmitter; m.once = (em, t) => new Promise(r => em.once(t, (...a) => r(a))); return m; });
  reg('util', () => ({ format: KR.format, inspect: KR.inspect, promisify: fn => (...a) => new Promise((res, rej) => fn(...a, (e, v) => (e ? rej(e) : res(v)))), isDeepStrictEqual: (a, b) => JSON.stringify(a) === JSON.stringify(b), types: {}, default: null }));
  reg('os', () => ({ platform: () => 'linux', type: () => 'Linux', arch: () => 'x64', cpus: () => Array.from({ length: 4 }, () => ({ model: 'Kapi CPU', speed: 2400 })), totalmem: () => 8 * 1024 ** 3, freemem: () => 3 * 1024 ** 3, homedir: () => '/home/kapi', hostname: () => 'kapi-pc', userInfo: () => ({ username: 'kapi' }), EOL: '\n', uptime: () => 3600, release: () => '6.8.0' }));
  let uuidN = 0;
  function fakeHash(s, n = 64) { let h1 = 0x811c9dc5, out = ''; while (out.length < n) { for (let i = 0; i < s.length; i++) { h1 ^= s.charCodeAt(i); h1 = Math.imul(h1, 16777619) >>> 0; } h1 ^= out.length * 2654435761; h1 = Math.imul(h1 ^ (h1 >>> 13), 1274126177) >>> 0; out += h1.toString(16).padStart(8, '0'); } return out.slice(0, n); }
  KR.fakeHash = fakeHash;
  const uuid = () => { const h = fakeHash('uuid' + (++uuidN), 32); return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`; };
  KR.uuid = uuid;
  reg('crypto', () => ({ randomUUID: uuid, randomBytes: n => ({ toString: () => fakeHash('rb' + (++uuidN), n * 2) }), randomInt: (a, b) => { if (b === undefined) { b = a; a = 0; } return a + Math.floor(Math.random() * (b - a)); }, createHash: alg => { let d = ''; const o = { update: s => { d += String(s); return o; }, digest: () => fakeHash(alg + ':' + d, alg === 'md5' ? 32 : alg === 'sha1' ? 40 : 64) }; return o; }, createHmac: (alg, key) => { let d = ''; const o = { update: s => { d += String(s); return o; }, digest: () => fakeHash('hmac:' + key + ':' + d, 64) }; return o; } }));
  reg('url', () => ({ URL, URLSearchParams, parse: s => { const u = new URL(s, 'http://localhost'); return { pathname: u.pathname, query: Object.fromEntries(u.searchParams), search: u.search }; }, fileURLToPath: u => String(u).replace(/^file:\/\//, ''), pathToFileURL: p => new URL('file://' + p) }));
  reg('http', sess => {
    function createServer(handler) {
      const srv = new EventEmitter();
      if (handler) srv.on('request', handler);
      srv.listen = (port, host, cb) => { if (typeof host === 'function') { cb = host; } sess.net.listen(port, rq => nodeHttpHandle(sess, srv, rq)); srv._port = port; if (cb) sess.loop.add(cb, 0, [], false); return srv; };
      srv.close = cb => { sess.net.close(srv._port); if (cb) sess.loop.add(cb, 0, [], false); };
      return srv;
    }
    return { createServer, STATUS_CODES: STATUS, METHODS: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'], default: null };
  });
  function nodeHttpHandle(sess, srv, rq) {
    return new Promise(resolve => {
      const req = new EventEmitter(); req.method = rq.method; req.url = rq.url; req.headers = {}; rq.headers.forEach((v, k) => { req.headers[k] = v; });
      const res = new EventEmitter(); res.statusCode = 200; res.statusMessage = ''; const hs = {}; let body = ''; res.headersSent = false; res.writableEnded = false;
      res.setHeader = (k, v) => { hs[String(k).toLowerCase()] = v; return res; }; res.getHeader = k => hs[String(k).toLowerCase()]; res.removeHeader = k => { delete hs[String(k).toLowerCase()]; };
      res.writeHead = (code, msg, h) => { res.statusCode = code; if (typeof msg === 'object') h = msg; if (h) for (const k in h) res.setHeader(k, h[k]); res.headersSent = true; return res; };
      res.write = s => { body += String(s); return true; };
      res.end = (s, cb) => { if (s !== undefined && typeof s !== 'function') body += String(s); res.writableEnded = true; resolve({ status: res.statusCode, headers: hs, body }); if (typeof s === 'function') s(); if (cb) cb(); };
      sess.guard(() => srv.emit('request', req, res), 'request');
      sess.loop.add(() => { if (rq.body) req.emit('data', rq.body); req.emit('end'); }, 0, [], false);
    });
  }
  KR.nodeHttpHandle = nodeHttpHandle;
  // FormData (for fetch bodies)
  KR.FormData = class FormData { constructor(form) { this._p = []; this._krForm = true; if (form && form.querySelectorAll) form.querySelectorAll('input,select,textarea').forEach(i => { if (i.name && (!(i.type === 'checkbox' || i.type === 'radio') || i.checked)) this._p.push([i.name, i.value]); }); } append(k, v) { this._p.push([k, String(v)]); } set(k, v) { this._p = this._p.filter(x => x[0] !== k); this._p.push([k, String(v)]); } get(k) { const x = this._p.find(y => y[0] === k); return x ? x[1] : null; } getAll(k) { return this._p.filter(y => y[0] === k).map(y => y[1]); } has(k) { return this._p.some(y => y[0] === k); } delete(k) { this._p = this._p.filter(x => x[0] !== k); } entries() { return this._p[Symbol.iterator](); } [Symbol.iterator]() { return this._p[Symbol.iterator](); } _text() { return new URLSearchParams(this._p).toString(); } };

  if (typeof module !== 'undefined' && module.exports) module.exports = KR;
})(typeof window !== 'undefined' ? window : globalThis);
