/* ===== KapiReact: simulated npm packages =====
   react, react-dom, express (+ Router, json, urlencoded, static), cors, cookie-parser, express-session,
   bcrypt / bcryptjs, jsonwebtoken, dotenv, uuid, axios + a public mock API: https://api.kapipasta.pl          */
(function (G) {
  'use strict';
  const KR = G.KR;
  const reg = KR.reg;
  const STATUS = KR.STATUS;
  reg('react', s => { const R = s.reactInst(); const m = R.React; m.__sub = { 'jsx-runtime': R.jsxRuntime, 'jsx-dev-runtime': R.jsxRuntime }; return m; });
  reg('react-dom', s => { const R = s.reactInst(); const m = Object.assign({}, R.ReactDOM); m.__sub = { client: R.ReactDOM }; return m; });

  /* ---------- helpers ---------- */
  const enc = encodeURIComponent;
  function parseQuery(qs) {
    const out = {}; if (!qs) return out;
    for (const part of qs.replace(/^\?/, '').split('&')) { if (!part) continue; const k0 = part.indexOf('='); const k = decodeURIComponent((k0 < 0 ? part : part.slice(0, k0)).replace(/\+/g, ' ')); const v = k0 < 0 ? '' : decodeURIComponent(part.slice(k0 + 1).replace(/\+/g, ' ')); if (k in out) out[k] = [].concat(out[k], v); else out[k] = v; }
    return out;
  }
  function parseCookies(h) { const out = {}; if (!h) return out; h.split(';').forEach(p => { const k = p.indexOf('='); if (k < 0) return; const n = p.slice(0, k).trim(); let v = p.slice(k + 1).trim(); if (v[0] === '"') v = v.slice(1, -1); try { v = decodeURIComponent(v); } catch (e) { } if (!(n in out)) out[n] = v; }); return out; }
  const sign = (val, secret) => val + '.' + KR.fakeHash('cookie:' + secret + ':' + val, 27);
  const unsign = (val, secret) => { const k = val.lastIndexOf('.'); if (k < 0) return false; const v = val.slice(0, k); return sign(v, secret) === val ? v : false; };
  function serializeCookie(name, val, o = {}) {
    let s = `${name}=${enc(val)}`;
    if (o.maxAge !== undefined && o.maxAge !== null) { const ms = Math.floor(o.maxAge); s += `; Max-Age=${Math.floor(ms / 1000)}`; }
    if (o.domain) s += `; Domain=${o.domain}`;
    s += `; Path=${o.path || '/'}`;
    if (o.expires) s += `; Expires=${new Date(o.expires).toUTCString()}`;
    else if (o.maxAge !== undefined && o.maxAge !== null) s += `; Expires=${new Date(Date.now() + o.maxAge).toUTCString()}`;
    if (o.httpOnly) s += '; HttpOnly';
    if (o.secure) s += '; Secure';
    if (o.sameSite) s += `; SameSite=${o.sameSite === true ? 'Strict' : String(o.sameSite)[0].toUpperCase() + String(o.sameSite).slice(1).toLowerCase()}`;
    return s;
  }
  const MIME = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/json; charset=utf-8', txt: 'text/plain; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg' };
  const htmlErr = (title, pre) => `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>${title}</title>\n</head>\n<body>\n<pre>${pre}</pre>\n</body>\n</html>\n`;
  const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  KR.parseQuery = parseQuery; KR.parseCookies = parseCookies; KR.serializeCookie = serializeCookie;

  /* drive the virtual clock until a promise settles (checks, Postman in tests) */
  KR.drive = async function (sess, p, maxMs = 120000) {
    let done = false, val, err;
    p.then(v => { done = true; val = v; }, e => { done = true; err = e; });
    for (let k = 0; k < 4 && !done; k++) await KR.hostTick();
    const end = sess.loop.now + maxMs; let idle = 0;
    while (!done) {
      if (!sess.loop.virtual) { await new Promise(r => setTimeout(r, 15)); if (++idle > 700) break; continue; }
      const t = sess.loop.next();
      if (t && t.at <= end && !sess.dead) { sess.loop.fire(t); await KR.hostTick(); idle = 0; continue; }
      await KR.hostTick(); if (++idle > 8) break;
    }
    if (!done) { const e = new Error('socket hang up'); e.code = 'ECONNRESET'; e.krStall = true; throw e; }
    if (err) throw err; return val;
  };

  /* ---------- express ---------- */
  function pathRe(path, end, opts = {}) {
    if (path instanceof RegExp) return { re: path, keys: [] };
    const keys = [];
    let p = String(path);
    if (p.length > 1 && p.endsWith('/') && !opts.strict) p = p.slice(0, -1);
    let src = '';
    for (let i = 0; i < p.length; i++) {
      const c = p[i];
      if (c === ':') { let k = i + 1; while (k < p.length && /\w/.test(p[k])) k++; const name = p.slice(i + 1, k); let opt = false; if (p[k] === '?') { opt = true; k++; } keys.push(name); src = opt ? src.replace(/\\\/$/, '') + '(?:\\/([^\\/]+?))?' : src + '([^\\/]+?)'; i = k - 1; continue; }
      if (c === '*') { let k = i + 1; while (k < p.length && /\w/.test(p[k])) k++; const name = p.slice(i + 1, k) || '0'; keys.push(name); src += '(.*)'; i = k - 1; continue; }
      if (c === '{') { const e = p.indexOf('}', i); const inner = pathRe(p.slice(i + 1, e), false); keys.push(...inner.keys); src += '(?:' + inner.re.source.replace(/^\^/, '').replace(/\(\?:\\\/\(\?=\$\)\)\?\$?$|\(\?=\\\/\|\$\)$/, '') + ')?'; i = e; continue; }
      src += c.replace(/[.+?^${}()|[\]\\\/]/g, '\\$&');
    }
    const re = new RegExp('^' + (src === '\\/' && !end ? '' : src) + (end ? '\\/?$' : '(?=\\/|$)'), opts.caseSensitive ? '' : 'i');
    return { re, keys };
  }
  function Layer(path, opts, fn) { const { re, keys } = pathRe(path, opts.end, opts); this.path = path; this.re = re; this.keys = keys; this.fn = fn; this.end = opts.end; this.method = opts.method || null; this.route = opts.route || null; }
  Layer.prototype.match = function (p) {
    if (this.path === '/' && !this.end) { this.params = {}; this.mpath = ''; return true; }
    const m = this.re.exec(p); if (!m) return false;
    this.params = {}; this.keys.forEach((k, i) => { if (m[i + 1] !== undefined) { try { this.params[k] = decodeURIComponent(m[i + 1]); } catch (e) { this.params[k] = m[i + 1]; } } });
    this.mpath = m[0]; return true;
  };
  function callHandler(sess, fn, args, next) {
    try {
      const r = fn(...args);
      if (r && typeof r.then === 'function') r.then(undefined, e => next(e || new Error('Rejected promise')));
    } catch (e) { if (e instanceof KR.ExitSignal) throw e; if (e && e.krTimeout) throw e; next(e); }
  }
  const METHODS = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head', 'all'];
  function makeRouterProto(sess) {
    const proto = {
      use(...a) {
        let path = '/'; if (typeof a[0] === 'string' || a[0] instanceof RegExp || Array.isArray(a[0])) path = a.shift();
        const fns = a.flat(Infinity);
        if (!fns.length) throw new TypeError('app.use() requires a middleware function');
        for (const fn of fns) { if (typeof fn !== 'function') throw new TypeError(`app.use() requires a middleware function but got a ${fn === null ? 'null' : typeof fn}`); const L = new Layer(path, { end: false }, fn); if (fn._krApp) fn.parent = this; this.stack.push(L); }
        return this;
      },
      route(path) {
        const route = { path, stack: [], methods: {} };
        const disp = (req, res, next) => {
          let i = 0; const m = req.method.toLowerCase();
          const nx = err => {
            if (err === 'route') return next();
            if (err === 'router') return next(err);
            const L = route.stack[i++]; if (!L) return next(err);
            if (L.method !== 'all' && L.method !== m && !(m === 'head' && L.method === 'get')) return nx(err);
            if (err) { if (L.fn.length === 4) callHandler(sess, L.fn, [err, req, res, nx], nx); else nx(err); return; }
            if (L.fn.length === 4) return nx();
            callHandler(sess, L.fn, [req, res, nx], nx);
          };
          nx();
        };
        disp._route = route;
        const L = new Layer(path, { end: true, route }, disp); L.route = route; this.stack.push(L);
        const api = {};
        METHODS.forEach(m => { api[m] = (...h) => { h.flat(Infinity).forEach(fn => { if (typeof fn !== 'function') throw new TypeError(`Route.${m}() requires a callback function but got a [object ${fn === undefined ? 'Undefined' : typeof fn === 'object' ? 'Object' : typeof fn}]`); route.stack.push({ method: m, fn }); }); route.methods[m] = true; return api; }; });
        return api;
      },
      handle(req, res, done) {
        const stack = this.stack; let idx = 0;
        const parentUrl = req.url, parentBase = req.baseUrl || '';
        const self = this;
        const next = err => {
          if (err === 'router') err = undefined;
          req.url = parentUrl; req.baseUrl = parentBase;
          const path = req.url.split('?')[0];
          while (idx < stack.length) {
            const L = stack[idx++];
            if (!L.match(path)) continue;
            if (L.route) {
              const m = req.method.toLowerCase();
              const has = L.route.stack.some(x => x.method === m || x.method === 'all' || (m === 'head' && x.method === 'get'));
              if (!has && !(m === 'options')) continue;
              if (!has && m === 'options') { const allow = [...new Set(L.route.stack.map(x => x.method.toUpperCase()))].join(', '); if (!err) { res.set('Allow', allow); res.send(allow); return; } continue; }
            }
            req.params = Object.assign({}, self.mergeParams ? req.params : {}, L.params);
            if (!L.route) {
              // middleware: strip the matched prefix for sub apps / routers
              const removed = L.mpath && L.path !== '/' ? L.mpath : '';
              if (removed) { req.baseUrl = parentBase + removed; req.url = req.url.slice(removed.length) || '/'; if (req.url[0] !== '/') req.url = '/' + req.url; }
              if (err) { if (L.fn.length === 4) { callHandler(sess, L.fn, [err, req, res, next], next); return; } continue; }
              if (L.fn.length === 4) continue;
              callHandler(sess, L.fn, [req, res, next], next); return;
            }
            if (err) { L.fn(req, res, e2 => next(e2 === undefined ? err : e2)); return; }
            L.fn(req, res, next); return;
          }
          if (done) done(err); else finalHandler(sess, req, res, err);
        };
        next();
      },
      param() { return this; }, set(k, v) { this.settings[k] = v; return this; }, get(k, ...h) { if (!h.length && typeof k === 'string') return this.settings[k]; return this.route(k).get(...h), this; },
      enable(k) { this.settings[k] = true; return this; }, disable(k) { this.settings[k] = false; return this; }, enabled(k) { return !!this.settings[k]; }
    };
    METHODS.filter(m => m !== 'get').forEach(m => { proto[m] = function (path, ...h) { if (!h.length) throw new TypeError(`app.${m}() requires a callback function`); this.route(path)[m](...h); return this; }; });
    return proto;
  }
  function finalHandler(sess, req, res, err) {
    if (res.headersSent) { if (err) sess.console.error(fmtStack(err, sess)); return; }
    if (err) {
      const status = err.status || err.statusCode || 500;
      if (status >= 500 || !err.expose) sess.console.error(fmtStack(err, sess));
      res.status(status < 400 || status > 599 ? 500 : status).set('Content-Type', 'text/html; charset=utf-8').set('Content-Security-Policy', "default-src 'none'").set('X-Content-Type-Options', 'nosniff');
      res.send(htmlErr('Error', escH(err.stack ? fmtStack(err, sess) : String(err)).replace(/\n/g, '<br>').replace(/ {4}/g, ' &nbsp; &nbsp;')));
      return;
    }
    res.status(404).set('Content-Type', 'text/html; charset=utf-8').set('Content-Security-Policy', "default-src 'none'").set('X-Content-Type-Options', 'nosniff');
    res.send(htmlErr('Error', `Cannot ${req.method} ${escH(req.originalUrl.split('?')[0])}`));
  }
  function fmtStack(e, sess) {
    if (!(e instanceof Error)) return String(e);
    const info = sess.errInfo(e);
    return `${e.name}: ${e.message}` + (info.file ? `\n    at ${info.fn ? info.fn + ' (' : ''}${KR.APP_DIR}/${info.file}:${info.line}:${info.col}${info.fn ? ')' : ''}` : '');
  }
  KR.fmtStack = fmtStack;
  function makeReq(sess, app, rq) {
    const headers = {}; rq.headers.forEach((v, k) => { headers[k] = v; });
    const u = new URL(rq.url, 'http://' + (rq.host || 'localhost'));
    const req = {
      app, method: rq.method, url: rq.url, originalUrl: rq.url, baseUrl: '', headers, rawBody: rq.body, params: {}, query: parseQuery(u.search),
      get path() { return this.url.split('?')[0]; }, hostname: u.hostname, host: u.host, ip: '::1', ips: [], protocol: 'http', secure: false, subdomains: [], xhr: false, cookies: undefined, signedCookies: undefined, body: undefined, route: undefined,
      get(h) { h = String(h).toLowerCase(); if (h === 'referer' || h === 'referrer') return headers.referer || headers.referrer; return headers[h]; },
      header(h) { return this.get(h); },
      is(t) { const ct = (headers['content-type'] || '').split(';')[0].trim(); if (!ct) return null; if (t === 'json') return ct === 'application/json' ? 'json' : false; if (t === 'urlencoded') return ct === 'application/x-www-form-urlencoded' ? 'urlencoded' : false; return ct.includes(t) ? t : false; },
      accepts(t) { const a = headers.accept || '*/*'; return a.includes(t) || a.includes('*/*') ? t : false; }
    };
    Object.defineProperty(req, 'query', { value: req.query, writable: false, enumerable: true, configurable: true });
    return req;
  }
  function makeRes(sess, app, req, resolve) {
    const hs = { 'x-powered-by': 'Express' }; let sent = false;
    const res = {
      app, req, statusCode: 200, statusMessage: '', locals: {}, get headersSent() { return sent; }, get finished() { return sent; }, get writableEnded() { return sent; },
      status(c) { if (typeof c !== 'number' || c < 100 || c > 999 || !Number.isInteger(c)) { const e = new RangeError(`Invalid status code: ${JSON.stringify(c)}. Status code must be an integer.`); e.code = 'ERR_HTTP_INVALID_STATUS_CODE'; throw e; } this.statusCode = c; return this; },
      set(k, v) { if (typeof k === 'object') { for (const x in k) this.set(x, k[x]); return this; } if (sent) { const e = new Error('Cannot set headers after they are sent to the client'); e.code = 'ERR_HTTP_HEADERS_SENT'; throw e; } const lk = String(k).toLowerCase(); if (lk === 'content-type' && !/;/.test(v) && /^text\/|json|javascript/.test(v)) v = v + '; charset=utf-8'; hs[lk] = Array.isArray(v) ? v.map(String) : String(v); return this; },
      header(k, v) { return this.set(k, v); }, setHeader(k, v) { return this.set(k, v); }, get(k) { return hs[String(k).toLowerCase()]; }, getHeader(k) { return hs[String(k).toLowerCase()]; }, removeHeader(k) { delete hs[String(k).toLowerCase()]; },
      append(k, v) { const lk = String(k).toLowerCase(); const cur = hs[lk]; hs[lk] = cur === undefined ? v : [].concat(cur, v); return this; },
      type(t) { const m = MIME[String(t).replace(/^\./, '')] || (t.includes('/') ? t : 'application/octet-stream'); return this.set('Content-Type', m); },
      cookie(name, val, o = {}) { let v = typeof val === 'object' ? 'j:' + JSON.stringify(val) : String(val); if (o.signed) { const sec = req.secret; if (!sec) throw new Error('cookieParser("secret") required for signed cookies'); v = 's:' + sign(v, sec); } return this.append('Set-Cookie', serializeCookie(name, v, o)); },
      clearCookie(name, o = {}) { return this.append('Set-Cookie', serializeCookie(name, '', Object.assign({}, o, { expires: new Date(1), maxAge: undefined }))); },
      location(u) { return this.set('Location', u); },
      redirect(a, b) { let st = 302, u = a; if (typeof a === 'number') { st = a; u = b; } this.statusCode = st; this.set('Location', u); this.set('Content-Type', 'text/plain; charset=utf-8'); return this.end(`${STATUS[st] || 'Found'}. Redirecting to ${u}`); },
      send(body) {
        if (sent) { const e = new Error('Cannot set headers after they are sent to the client'); e.code = 'ERR_HTTP_HEADERS_SENT'; throw e; }
        if (body === undefined || body === null) body = '';
        if (typeof body === 'number' || typeof body === 'boolean') { return this.json(body); }
        if (typeof body === 'object' && !(typeof Buffer !== 'undefined' && Buffer.isBuffer(body))) return this.json(body);
        if (typeof body === 'string' && !hs['content-type']) this.set('Content-Type', 'text/html; charset=utf-8');
        return this.end(String(body));
      },
      json(obj) {
        if (sent) { const e = new Error('Cannot set headers after they are sent to the client'); e.code = 'ERR_HTTP_HEADERS_SENT'; throw e; }
        const sp = app.settings['json spaces']; const s = JSON.stringify(obj, null, sp);
        if (!hs['content-type']) this.set('Content-Type', 'application/json; charset=utf-8');
        return this.end(s === undefined ? '' : s);
      },
      sendStatus(c) { this.status(c); this.set('Content-Type', 'text/plain; charset=utf-8'); return this.end(STATUS[c] || String(c)); },
      sendFile(p, o, cb) { if (typeof o === 'function') cb = o; let k = String(p); if (k.startsWith(KR.APP_DIR + '/')) k = k.slice(KR.APP_DIR.length + 1); k = KR.P.norm(k); if (!(k in sess.files)) { const e = KR.nodeErr('ENOENT', `ENOENT: no such file or directory, stat '${p}'`); e.status = 404; if (cb) return cb(e); return req.next && req.next(e); } this.type(KR.P.ext(k)); this.end(sess.files[k]); if (cb) cb(); return this; },
      render(v, d) { this.send(`<h1>${escH(v)}</h1>`); },
      format(o) { const f = o.json || o['application/json'] || o.default || Object.values(o)[0]; if (f) f(); return this; },
      end(s) {
        if (sent) { const e = new Error('Cannot set headers after they are sent to the client'); e.code = 'ERR_HTTP_HEADERS_SENT'; throw e; }
        sent = true; const body = s === undefined || s === null ? '' : String(s);
        if (this.statusCode === 204 || this.statusCode === 304) { delete hs['content-type']; }
        else hs['content-length'] = String(new TextEncoder().encode(body).length);
        if (res._beforeEnd) res._beforeEnd.forEach(f => f());
        resolve({ status: this.statusCode, headers: Object.assign({}, hs), body: this.statusCode === 204 || req.method === 'HEAD' ? '' : body });
        return this;
      },
      write(s) { (res._chunks = res._chunks || []).push(String(s)); return true; },
      writeHead(c, h) { this.statusCode = c; if (h) this.set(h); return this; }
    };
    res.end = res.end.bind(res);
    return res;
  }
  function serverHandle(sess, app, rq) {
    return new Promise(resolve => {
      const req = makeReq(sess, app, rq); const res = makeRes(sess, app, req, resolve);
      req.res = res; res.req = req;
      sess.resetTick();
      try { app.handle(req, res); }
      catch (e) { if (e instanceof KR.ExitSignal || (e && e.krTimeout)) { sess.uncaught(e, 'request'); resolve({ status: 0, headers: {}, body: '' }); } else finalHandler(sess, req, res, e); }
    });
  }
  reg('express', sess => {
    const proto = makeRouterProto(sess);
    function express() {
      const app = function (req, res, next) { app.handle(req, res, next); };
      Object.assign(app, proto); app.stack = []; app.settings = { env: 'development', 'x-powered-by': true }; app.locals = {}; app._krApp = true; app.mountpath = '/';
      app.listen = function (port, host, cb) {
        if (typeof port === 'function') { cb = port; port = 0; } if (typeof host === 'function') cb = host;
        if (port === undefined || port === null || port === '' || port === 0) port = 3000 + (sess.net.ports().length);
        port = +port; if (isNaN(port)) throw new RangeError(`options.port should be >= 0 and < 65536. Received type string ('${arguments[0]}').`);
        const srv = new KR.EventEmitter(); srv.address = () => ({ port, address: '::', family: 'IPv6' }); srv.close = c => { sess.net.close(port); if (c) sess.loop.add(c, 0, [], false); return srv; };
        try { sess.net.listen(port, rq => serverHandle(sess, app, rq)); }
        catch (e) { sess.loop.add(() => { if (srv.listenerCount('error')) srv.emit('error', e); else sess.uncaught(e, 'listen'); }, 0, [], false); return srv; }
        if (cb) sess.loop.add(() => cb(), 0, [], false);
        sess.listening = (sess.listening || []).concat(port);
        return srv;
      };
      return app;
    }
    express.Router = function (o = {}) { const r = function (req, res, next) { r.handle(req, res, next); }; Object.assign(r, proto); r.stack = []; r.settings = {}; r.mergeParams = !!o.mergeParams; return r; };
    const ctype = req => (req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
    express.json = (o = {}) => function jsonParser(req, res, next) {
      if (req._body) return next();
      const want = o.type || 'application/json';
      if (ctype(req) !== want && !(want === 'application/json' && /\+json$/.test(ctype(req)))) return next();
      req._body = true; const raw = req.rawBody || '';
      if (o.limit && raw.length > 1024 * parseInt(o.limit)) { const e = new Error('request entity too large'); e.status = 413; e.type = 'entity.too.large'; e.expose = true; return next(e); }
      if (!raw.trim()) { req.body = {}; return next(); }
      try { const v = JSON.parse(raw); if (o.strict !== false && (v === null || typeof v !== 'object')) { const e = new SyntaxError(`Unexpected token ${JSON.stringify(raw.trim()[0])}, "${raw.slice(0, 20)}" is not valid JSON`); e.status = 400; e.type = 'entity.parse.failed'; e.expose = true; e.body = raw; return next(e); } req.body = v; next(); }
      catch (err) { const e = new SyntaxError(err.message); e.status = 400; e.statusCode = 400; e.type = 'entity.parse.failed'; e.expose = true; e.body = raw; next(e); }
    };
    express.urlencoded = () => function urlencodedParser(req, res, next) { if (req._body) return next(); if (ctype(req) !== 'application/x-www-form-urlencoded') return next(); req._body = true; req.body = parseQuery(req.rawBody || ''); next(); };
    express.text = () => function textParser(req, res, next) { if (req._body) return next(); if (!ctype(req).startsWith('text/')) return next(); req._body = true; req.body = req.rawBody || ''; next(); };
    express.raw = () => (req, res, next) => { req.body = req.rawBody; next(); };
    express.static = (dir, o = {}) => function serveStatic(req, res, next) {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      let d = String(dir); if (d.startsWith(KR.APP_DIR + '/')) d = d.slice(KR.APP_DIR.length + 1);
      let p = KR.P.norm(d + '/' + decodeURIComponent(req.path)); if (req.path.endsWith('/') || req.path === '') p = KR.P.norm(p + '/index.html');
      if (!(p in sess.files)) return next();
      res.type(KR.P.ext(p) || 'html'); res.status(200).end(sess.files[p]);
    };
    express.default = express; express.application = proto; express.request = {}; express.response = {};
    return express;
  });
  reg('cors', sess => {
    const cors = (o = {}) => function corsMiddleware(req, res, next) {
      const reqOrigin = req.headers.origin;
      let allow = o.origin === undefined ? '*' : o.origin;
      if (allow === true) allow = reqOrigin || '*';
      else if (Array.isArray(allow)) allow = allow.includes(reqOrigin) ? reqOrigin : false;
      else if (allow instanceof RegExp) allow = allow.test(reqOrigin || '') ? reqOrigin : false;
      else if (typeof allow === 'function') { let r; allow(reqOrigin, (e, ok) => { r = ok; }); allow = r === true ? reqOrigin : r || false; }
      if (allow) res.set('Access-Control-Allow-Origin', allow);
      if (allow && allow !== '*') res.set('Vary', 'Origin');
      if (o.credentials) res.set('Access-Control-Allow-Credentials', 'true');
      if (req.method === 'OPTIONS') { res.set('Access-Control-Allow-Methods', [].concat(o.methods || 'GET,HEAD,PUT,PATCH,POST,DELETE').join(',')); if (req.headers['access-control-request-headers']) res.set('Access-Control-Allow-Headers', req.headers['access-control-request-headers']); res.statusCode = o.optionsSuccessStatus || 204; return res.end(); }
      next();
    };
    cors.default = cors; return cors;
  });
  reg('cookie-parser', sess => {
    const cp = (secret) => function cookieParser(req, res, next) {
      if (req.cookies) return next();
      req.secret = secret; const all = parseCookies(req.headers.cookie);
      req.cookies = {}; req.signedCookies = {};
      for (const k in all) { let v = all[k]; if (secret && v.startsWith('s:')) { const u = unsign(v.slice(2), secret); req.signedCookies[k] = u === false ? false : u; continue; } if (v.startsWith('j:')) { try { v = JSON.parse(v.slice(2)); } catch (e) { } } req.cookies[k] = v; }
      next();
    };
    cp.default = cp; return cp;
  });
  reg('express-session', sess => {
    const store = sess._sessStore || (sess._sessStore = {});
    let n = 0;
    function session(o = {}) {
      if (!o.secret) sess.console.error('express-session deprecated req.secret; provide secret option');
      const name = o.name || 'connect.sid'; const ck = Object.assign({ path: '/', httpOnly: true, secure: false, maxAge: null }, o.cookie || {});
      return function sessionMiddleware(req, res, next) {
        if (req.session) return next();
        const raw = parseCookies(req.headers.cookie)[name]; let sid = null;
        if (raw && raw.startsWith('s:')) { const u = unsign(raw.slice(2), o.secret || ''); if (u) sid = u; }
        let isNew = false;
        if (!sid || !store[sid]) { sid = KR.fakeHash('sid' + (++n) + Date.now(), 32).replace(/[^a-z0-9]/g, '').slice(0, 32); isNew = true; store[sid] = { cookie: Object.assign({}, ck) }; }
        const data = JSON.parse(JSON.stringify(store[sid]));
        const before = JSON.stringify(data);
        const s = Object.assign(Object.create({
          save(cb) { store[this.id] = JSON.parse(JSON.stringify(Object.assign({}, this))); if (cb) cb(); return this; },
          destroy(cb) { delete store[this.id]; req.session = null; req._sdestroyed = true; if (cb) cb(); return this; },
          regenerate(cb) { delete store[this.id]; const nid = KR.fakeHash('sid' + (++n), 32); store[nid] = { cookie: Object.assign({}, ck) }; req.sessionID = nid; req.session = mk(nid, store[nid]); req._snew = true; if (cb) cb(); },
          reload(cb) { if (cb) cb(); return this; }, touch() { return this; }
        }), data);
        function mk(id, d) { const x = Object.assign(Object.create(Object.getPrototypeOf(s)), JSON.parse(JSON.stringify(d))); Object.defineProperty(x, 'id', { value: id, enumerable: false }); return x; }
        Object.defineProperty(s, 'id', { value: sid, enumerable: false });
        req.session = s; req.sessionID = sid; req._snew = isNew; req.sessionStore = { all: cb => cb(null, store), get: (id, cb) => cb(null, store[id]) };
        res._beforeEnd = (res._beforeEnd || []).concat(() => {
          if (req._sdestroyed) return;
          const cur = req.session; if (!cur) return;
          const now = JSON.stringify(Object.assign({}, cur));
          const changed = now !== before;
          if (changed || o.resave) store[cur.id] = JSON.parse(now);
          if ((req._snew && (changed || o.saveUninitialized)) || (!req._snew && ck.maxAge)) {
            const v = 's:' + sign(cur.id, o.secret || '');
            res.append('Set-Cookie', serializeCookie(name, v, { path: ck.path, httpOnly: ck.httpOnly, secure: ck.secure, maxAge: ck.maxAge === null ? undefined : ck.maxAge, sameSite: ck.sameSite }));
          }
          if (req._snew && !changed && !o.saveUninitialized) delete store[cur.id];
        });
        next();
      };
    }
    session.MemoryStore = function () { }; session.Store = function () { }; session.default = session;
    return session;
  });
  /* bcrypt / bcryptjs (deterministic, fast, the hash format looks like bcrypt) */
  function bcryptMod(sess) {
    let n = 0;
    const B64 = './ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const toB = hex => { let s = ''; for (let i = 0; i < hex.length; i += 2) s += B64[parseInt(hex.slice(i, i + 2), 16) % 64]; return s; };
    const genSaltSync = (r = 10) => `$2b$${String(r).padStart(2, '0')}$` + toB(KR.fakeHash('salt' + (++n), 44)).slice(0, 22);
    const hashSync = (pw, salt) => { if (pw === undefined || pw === null) throw new Error('data and salt arguments required'); if (typeof salt === 'number' || salt === undefined) salt = genSaltSync(salt); if (!/^\$2[aby]\$\d\d\$/.test(salt)) throw new Error('Invalid salt version'); const s = salt.slice(0, 29); return s + toB(KR.fakeHash('bcrypt:' + s + ':' + String(pw), 62)).slice(0, 31); };
    const compareSync = (pw, h) => typeof h === 'string' && h.length === 60 && hashSync(pw, h.slice(0, 29)) === h;
    const later = (fn, cb) => { let r, e = null; try { r = fn(); } catch (x) { e = x; } if (cb) { sess.loop.add(() => cb(e, r), 0, [], false); return; } return new Promise((res, rej) => sess.loop.add(() => (e ? rej(e) : res(r)), 0, [], false)); };
    const m = { genSaltSync, hashSync, compareSync, genSalt: (r, cb) => { if (typeof r === 'function') { cb = r; r = 10; } return later(() => genSaltSync(r), cb); }, hash: (pw, salt, cb) => later(() => hashSync(pw, salt), cb), compare: (pw, h, cb) => later(() => compareSync(pw, h), cb), getRounds: h => +h.slice(4, 6) };
    m.default = m; return m;
  }
  reg('bcrypt', bcryptMod); reg('bcryptjs', bcryptMod);
  /* jsonwebtoken */
  reg('jsonwebtoken', sess => {
    const b64u = s => (typeof Buffer !== 'undefined' ? Buffer.from(s, 'utf8').toString('base64') : btoa(unescape(encodeURIComponent(s)))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    const unb64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return typeof Buffer !== 'undefined' ? Buffer.from(s, 'base64').toString('utf8') : decodeURIComponent(escape(atob(s))); };
    const now = () => Math.floor(sess.clock() / 1000);
    const dur = v => { if (typeof v === 'number') return v; const m = String(v).match(/^(\d+)\s*(ms|s|m|h|d|w|y)?$/); if (!m) throw new Error('"expiresIn" should be a number of seconds or string representing a timespan'); const k = { ms: 0.001, s: 1, m: 60, h: 3600, d: 86400, w: 604800, y: 31557600 }[m[2] || 's']; return Math.floor(+m[1] * k); };
    class JsonWebTokenError extends Error { constructor(m) { super(m); this.name = 'JsonWebTokenError'; } }
    class TokenExpiredError extends JsonWebTokenError { constructor(m, at) { super(m); this.name = 'TokenExpiredError'; this.expiredAt = at; } }
    const sig = (data, secret) => b64u(KR.fakeHash('jwt:' + secret + ':' + data, 43)).slice(0, 43);
    function signT(payload, secret, o = {}, cb) {
      if (typeof o === 'function') { cb = o; o = {}; }
      if (!secret) throw new Error('secretOrPrivateKey must have a value');
      const p = typeof payload === 'object' ? Object.assign({}, payload) : payload;
      if (typeof p === 'object') { if (!('iat' in p) && o.noTimestamp !== true) p.iat = now(); if (o.expiresIn !== undefined) p.exp = p.iat + dur(o.expiresIn); if (o.subject) p.sub = o.subject; if (o.issuer) p.iss = o.issuer; }
      const h = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' })), b = b64u(JSON.stringify(p));
      const t = `${h}.${b}.${sig(h + '.' + b, secret)}`;
      if (cb) { sess.loop.add(() => cb(null, t), 0, [], false); return; } return t;
    }
    function decode(t, o = {}) { try { const [h, b] = String(t).split('.'); const p = JSON.parse(unb64u(b)); return o.complete ? { header: JSON.parse(unb64u(h)), payload: p, signature: String(t).split('.')[2] } : p; } catch (e) { return null; } }
    function verify(t, secret, o = {}, cb) {
      if (typeof o === 'function') { cb = o; o = {}; }
      const run = () => {
        if (!t) throw new JsonWebTokenError('jwt must be provided');
        const parts = String(t).split('.'); if (parts.length !== 3) throw new JsonWebTokenError('jwt malformed');
        const p = decode(t); if (!p) throw new JsonWebTokenError('invalid token');
        if (!secret) throw new JsonWebTokenError('secret or public key must be provided');
        if (sig(parts[0] + '.' + parts[1], secret) !== parts[2]) throw new JsonWebTokenError('invalid signature');
        if (p.exp !== undefined && now() >= p.exp && !o.ignoreExpiration) throw new TokenExpiredError('jwt expired', new Date(p.exp * 1000));
        return p;
      };
      if (cb) { let r, e = null; try { r = run(); } catch (x) { e = x; } sess.loop.add(() => cb(e, r), 0, [], false); return; }
      return run();
    }
    const m = { sign: signT, verify, decode, JsonWebTokenError, TokenExpiredError, NotBeforeError: JsonWebTokenError };
    m.default = m; return m;
  });
  reg('dotenv', sess => {
    const parse = src => { const out = {}; String(src || '').split('\n').forEach(l => { const m = l.match(/^\s*(?:export\s+)?([\w.-]+)\s*=\s*(.*?)\s*$/); if (!m || l.trim().startsWith('#')) return; let v = m[2]; if (/^(['"]).*\1$/.test(v)) v = v.slice(1, -1); else v = v.replace(/\s+#.*$/, ''); out[m[1]] = v; }); return out; };
    const config = (o = {}) => { const f = (o.path || '.env').replace(/^\.\//, ''); if (!(f in sess.files)) return { error: KR.nodeErr('ENOENT', `ENOENT: no such file or directory, open '${KR.APP_DIR}/${f}'`) }; const parsed = parse(sess.files[f]); for (const k in parsed) if (!(k in sess.env) || o.override) sess.env[k] = parsed[k]; return { parsed }; };
    const m = { config, parse }; m.default = m; m.__sub = { config: { __lazy: true } }; m.__sub.config = Object.assign(() => (config(), {}), { __lazy: true });
    return m;
  });
  reg('uuid', () => ({ v4: KR.uuid, validate: s => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s) }));
  reg('nanoid', () => ({ nanoid: (n = 21) => KR.fakeHash('nano' + Math.random(), n).slice(0, n) }));
  /* axios (on top of the virtual fetch) */
  reg('axios', sess => {
    class AxiosError extends Error { constructor(m, code, config, request, response) { super(m); this.name = 'AxiosError'; this.code = code; this.config = config; this.response = response; this.isAxiosError = true; } }
    function create(defaults = {}) {
      const inst = (cfg, c2) => (typeof cfg === 'string' ? request(Object.assign({}, c2 || {}, { url: cfg })) : request(cfg));
      async function request(cfg) {
        cfg = Object.assign({ method: 'get', headers: {} }, defaults, cfg, { headers: Object.assign({}, defaults.headers || {}, cfg.headers || {}) });
        let url = cfg.url || ''; if (cfg.baseURL && !/^https?:/.test(url)) url = cfg.baseURL.replace(/\/$/, '') + '/' + url.replace(/^\//, '');
        if (cfg.params) { const q = new URLSearchParams(cfg.params).toString(); if (q) url += (url.includes('?') ? '&' : '?') + q; }
        const init = { method: cfg.method.toUpperCase(), headers: Object.assign({ Accept: 'application/json, text/plain, */*' }, cfg.headers) };
        if (cfg.withCredentials) init.credentials = 'include';
        if (cfg.data !== undefined) { if (typeof cfg.data === 'object') { init.body = JSON.stringify(cfg.data); init.headers['Content-Type'] = init.headers['Content-Type'] || 'application/json'; } else init.body = String(cfg.data); }
        let r;
        try { r = await sess.fetch(url, init, !sess.browser); } catch (e) { throw new AxiosError('Network Error', 'ERR_NETWORK', cfg); }
        const text = await r.text(); let data = text; try { data = JSON.parse(text); } catch (e) { }
        const headers = {}; r.headers.forEach((v, k) => { headers[k] = v; });
        const resp = { data, status: r.status, statusText: r.statusText, headers, config: cfg };
        if (r.status >= 400) throw new AxiosError(`Request failed with status code ${r.status}`, r.status >= 500 ? 'ERR_BAD_RESPONSE' : 'ERR_BAD_REQUEST', cfg, null, resp);
        return resp;
      }
      inst.request = request;
      ['get', 'delete', 'head'].forEach(m => { inst[m] = (url, cfg = {}) => request(Object.assign({}, cfg, { url, method: m })); });
      ['post', 'put', 'patch'].forEach(m => { inst[m] = (url, data, cfg = {}) => request(Object.assign({}, cfg, { url, data, method: m })); });
      inst.defaults = defaults; inst.create = create; inst.isAxiosError = e => !!(e && e.isAxiosError); inst.AxiosError = AxiosError;
      inst.interceptors = { request: { use() { } }, response: { use() { } } };
      return inst;
    }
    const ax = create(); ax.default = ax; return ax;
  });

  /* ---------- public mock API: https://api.kapipasta.pl ---------- */
  const DATA = {
    users: [{ id: 1, name: 'Kapi', email: 'kapi@kapipasta.pl', city: 'Warszawa', age: 5 }, { id: 2, name: 'Ola', email: 'ola@kapipasta.pl', city: 'Kraków', age: 17 }, { id: 3, name: 'Ala', email: 'ala@kapipasta.pl', city: 'Gdańsk', age: 16 }, { id: 4, name: 'Tomek', email: 'tomek@kapipasta.pl', city: 'Poznań', age: 18 }, { id: 5, name: 'Zosia', email: 'zosia@kapipasta.pl', city: 'Wrocław', age: 15 }],
    posts: [{ id: 1, userId: 1, title: 'Pływanie z pomarańczą', likes: 12 }, { id: 2, userId: 1, title: 'Moja kąpiel w gorących źródłach', likes: 30 }, { id: 3, userId: 2, title: 'React w 5 minut', likes: 7 }, { id: 4, userId: 3, title: 'Hooki bez tajemnic', likes: 21 }, { id: 5, userId: 4, title: 'Express krok po kroku', likes: 4 }, { id: 6, userId: 2, title: 'MongoDB dla każdego', likes: 15 }],
    todos: [{ id: 1, userId: 1, title: 'Zjeść pomarańczę', done: true }, { id: 2, userId: 1, title: 'Popływać', done: false }, { id: 3, userId: 2, title: 'Nauczyć się useEffect', done: false }, { id: 4, userId: 2, title: 'Zrobić projekt', done: true }, { id: 5, userId: 3, title: 'Napisać API', done: false }],
    products: [{ id: 1, name: 'Pomarańcza', price: 2.5, category: 'owoce', stock: 40 }, { id: 2, name: 'Arbuz', price: 12, category: 'owoce', stock: 5 }, { id: 3, name: 'Kapelusz maga', price: 49.99, category: 'stroje', stock: 3 }, { id: 4, name: 'Ręcznik kąpielowy', price: 29, category: 'akcesoria', stock: 0 }, { id: 5, name: 'Mapa skarbów', price: 15, category: 'akcesoria', stock: 8 }],
    oranges: [{ id: 1, name: 'Valencia', price: 3, sweet: 8 }, { id: 2, name: 'Navel', price: 4, sweet: 9 }, { id: 3, name: 'Blood', price: 5, sweet: 7 }],
    quotes: [{ id: 1, text: 'Kto pływa, ten nie tonie.', author: 'Kapi' }, { id: 2, text: 'Najpierw działa, potem ładnie.', author: 'Ola' }, { id: 3, text: 'Każdy błąd to wskazówka.', author: 'Kapi' }]
  };
  KR.MOCK_DATA = DATA;
  KR.mockApi = {
    handles: u => u.hostname === 'api.kapipasta.pl',
    async handle(rq, u, sess) {
      const H = { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' };
      const send = (status, obj, delay = 0) => new Promise(r => { const done = () => r({ status, headers: H, body: JSON.stringify(obj) }); if (delay) sess.loop.add(done, delay, [], false); else done(); });
      const parts = u.pathname.replace(/^\/+|\/+$/g, '').split('/');
      const q = Object.fromEntries(u.searchParams);
      if (parts[0] === 'delay') return send(200, { ok: true, waited: +parts[1] || 0 }, +parts[1] || 0);
      if (parts[0] === 'weather') { const city = decodeURIComponent(parts[1] || 'warszawa'); let h = 0; for (const c of city.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) % 997; return send(200, { city, temp: 5 + h % 20, sky: ['słonecznie', 'pochmurno', 'deszcz'][h % 3] }); }
      if (parts[0] === 'echo') return send(200, { method: rq.method, query: q, body: rq.body ? (() => { try { return JSON.parse(rq.body); } catch (e) { return rq.body; } })() : null });
      const coll = DATA[parts[0]];
      if (!coll) return send(404, { error: 'Not found' });
      if (rq.method === 'POST') { let b = {}; try { b = JSON.parse(rq.body || '{}'); } catch (e) { return send(400, { error: 'Invalid JSON' }); } return send(201, Object.assign({ id: coll.length + 1 }, b)); }
      if (rq.method === 'DELETE') return send(200, {});
      if (rq.method === 'PUT' || rq.method === 'PATCH') { const it = coll.find(x => String(x.id) === parts[1]); if (!it) return send(404, { error: 'Not found' }); let b = {}; try { b = JSON.parse(rq.body || '{}'); } catch (e) { } return send(200, Object.assign({}, it, b)); }
      if (parts[1]) { const it = coll.find(x => String(x.id) === parts[1]); if (!it) return send(404, { error: 'Not found' }); if (parts[2] && DATA[parts[2]]) return send(200, DATA[parts[2]].filter(x => x.userId === it.id)); return send(200, it); }
      let list = coll.filter(x => Object.keys(q).every(k => k === '_limit' || k === 'q' ? true : String(x[k]) === q[k]));
      if (q.q) list = list.filter(x => JSON.stringify(x).toLowerCase().includes(q.q.toLowerCase()));
      if (q._limit) list = list.slice(0, +q._limit);
      return send(200, list);
    }
  };
  KR.Session.prototype.clock = function () { return Date.now() + (this.loop.virtual ? this.loop.now : 0); };
})(typeof window !== 'undefined' ? window : globalThis);
