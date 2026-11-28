/* ===== KapiReact: Next.js (App Router) + Sanity CMS =====
   app/layout.jsx, app/page.jsx, app/blog/[slug]/page.jsx, app/api/x/route.js, middleware.js, 'use client',
   next/link, next/navigation, next/headers, next/server, next/image; @sanity/client / next-sanity with a GROQ subset. */
(function (G) {
  'use strict';
  const KR = G.KR;
  const reg = KR.reg;
  const PAGE_RE = /^app\/(.*?)\/?(page)\.(jsx|tsx|js|ts)$/;
  function segs(dir) { return dir ? dir.split('/').filter(s => !/^\(.*\)$/.test(s)) : []; }
  function routes(files) {
    const pages = [], apis = [];
    for (const f of Object.keys(files)) {
      let m = f.match(/^app\/(?:(.*)\/)?page\.(jsx|tsx|js|ts)$/); if (m) pages.push({ file: f, dir: m[1] || '', segs: segs(m[1] || '') });
      m = f.match(/^app\/(?:(.*)\/)?route\.(js|ts)$/); if (m) apis.push({ file: f, dir: m[1] || '', segs: segs(m[1] || '') });
    }
    const score = r => r.segs.reduce((a, s) => a + (s.startsWith('[...') ? 1 : s.startsWith('[') ? 2 : 3), 0) * 10 + r.segs.length;
    pages.sort((a, b) => score(b) - score(a)); apis.sort((a, b) => score(b) - score(a));
    return { pages, apis };
  }
  function matchRoute(r, path) {
    const parts = path.split('/').filter(Boolean).map(decodeURIComponent); const params = {};
    let i = 0;
    for (const s of r.segs) {
      if (s.startsWith('[[...')) { params[s.slice(5, -2)] = parts.slice(i); i = parts.length; continue; }
      if (s.startsWith('[...')) { if (i >= parts.length) return null; params[s.slice(4, -1)] = parts.slice(i); i = parts.length; continue; }
      if (s.startsWith('[')) { if (i >= parts.length) return null; params[s.slice(1, -1)] = parts[i++]; continue; }
      if (parts[i] !== s) return null; i++;
    }
    return i === parts.length ? params : null;
  }
  // a Promise that also exposes the values (Next 15: params is a Promise; old code reads params.slug)
  function thenable(obj, sess, what, route) {
    const p = Promise.resolve(obj); let warned = false;
    return new Proxy(obj, { get(t, k) { if (k === 'then') return p.then.bind(p); if (k === 'catch') return p.catch.bind(p); if (k === 'finally') return p.finally.bind(p); if (typeof k === 'string' && k in t && !warned) { warned = true; sess.console.error(`Error: Route "${route}" used \`${what}.${k}\`. \`${what}\` should be awaited before using its properties. Learn more: https://nextjs.org/docs/messages/sync-dynamic-apis`); } return t[k]; } });
  }
  class NextRedirect extends Error { constructor(url, status) { super('NEXT_REDIRECT'); this.url = url; this.status = status || 307; this.digest = 'NEXT_REDIRECT'; } }
  class NextNotFound extends Error { constructor() { super('NEXT_NOT_FOUND'); this.digest = 'NEXT_NOT_FOUND'; } }
  function isClientFile(sess, file) {
    const memo = sess._clientMemo || (sess._clientMemo = {});
    if (file in memo) return memo[file];
    memo[file] = false;
    const src = sess.files[file] || '';
    if (/^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*\s*['"]use client['"]/.test(src)) { memo[file] = true; return true; }
    // imported by a client file?
    for (const f of Object.keys(sess.files)) { if (f === file || !/\.(jsx?|tsx?)$/.test(f)) continue; const s2 = sess.files[f]; const re = /import\s+(?:[^'"]*?from\s+)?['"]([^'"]+)['"]/g; let m; while ((m = re.exec(s2))) { const r = sess.resolve(m[1], f); if (r && r.file === file && /^\s*['"]use client['"]/.test(s2.replace(/^\s*(\/\/[^\n]*\n)*/, ''))) { memo[file] = true; return true; } } }
    return false;
  }
  KR.isClientFile = isClientFile;
  const HOOKS = ['useState', 'useEffect', 'useReducer', 'useRef', 'useContext', 'useLayoutEffect', 'useRouter', 'usePathname', 'useSearchParams', 'useParams', 'useCallback', 'useMemo'];
  function serverComponentCheck(sess, file, src) {
    if (!/^app\//.test(file) && !/^(components|lib)\//.test(file)) return null;
    if (isClientFile(sess, file)) {
      if (/export\s+default\s+async\s+function/.test(src) && /^app\//.test(file)) return { line: lineOf(src, /export\s+default\s+async\s+function/), message: `async/await is not yet supported in Client Components, only Server Components.` };
      return null;
    }
    if (!/\.(jsx|tsx)$/.test(file) && !/page|layout/.test(file)) return null;
    for (const h of HOOKS) { const re = new RegExp('\\b' + h + '\\s*\\('); if (re.test(src)) return { line: lineOf(src, re), message: `You're importing a component that needs \`${h}\`. This React Hook only works in a Client Component. To fix, mark the file (or its parent) with the \`"use client"\` directive.` }; }
    const ev = src.match(/\bon(Click|Change|Submit|Input|KeyDown|MouseEnter)\s*=\s*\{/);
    if (ev) return { line: lineOf(src, /\bon(Click|Change|Submit|Input|KeyDown|MouseEnter)\s*=\s*\{/), message: `Event handlers cannot be passed to Client Component props.\n  <... on${ev[1]}={function} ...>\n If you need interactivity, consider converting part of this to a Client Component.` };
    return null;
  }
  function lineOf(src, re) { const m = re.exec(src); if (!m) return 1; return src.slice(0, m.index).split('\n').length; }

  KR.modes.next = {
    async start(sess, runEntry) {
      sess.hostMap = { html: 'frag', body: 'frag', head: null };
      sess.origin = 'http://localhost:3000'; sess.url = new URL(sess.o.url || '/', 'http://localhost:3000');
      sess.isServerFile = f => !isClientFile(sess, f);
      const R = () => sess.reactInst();
      const table = () => routes(sess.files);
      // the dev server (API routes + HTML)
      sess.devServer = { port: 3000, handle: rq => this.handle(sess, rq) };
      sess.net.servers.set(3000, rq => this.handle(sess, rq));
      // compile check for server components
      const origCompile = sess.compile.bind(sess);
      sess.compile = (file, src) => { const e = serverComponentCheck(sess, file, src); if (e) { const se = new KR.SyntaxError(e.message, e.line, 1, file); se.next = true; throw se; } return origCompile(file, src); };
      const origGlobals = sess.globalsFor.bind(sess);
      sess.globalsFor = (file, mod, req) => { const a = origGlobals(file, mod, req); const idx = sess.paramNames().indexOf('process'); if (isClientFile(sess, file)) { const env = {}; for (const k in sess.env) if (k.startsWith('NEXT_PUBLIC_') || k === 'NODE_ENV') env[k] = sess.env[k]; a[idx] = { env }; } else { a[idx] = sess.process(); const w = sess.paramNames().indexOf('window'); const d = sess.paramNames().indexOf('document'); const thrower = n => new Proxy({}, { get(t, k) { if (k === Symbol.toPrimitive || k === 'then') return undefined; throw new ReferenceError(`${n} is not defined`); } }); a[w] = thrower('window'); a[d] = thrower('document'); a[sess.paramNames().indexOf('localStorage')] = thrower('localStorage'); } return a; };
      const origRequire = sess.require.bind(sess);
      sess.require = (spec, from) => { const name = spec.replace(/^node:/, ''); if (from && isClientFile(sess, from) && ['fs', 'fs/promises', 'path', 'os', 'child_process', 'mongoose', 'mongodb', 'bcrypt', 'bcryptjs', 'jsonwebtoken'].includes(name)) { const e = new Error(`Module not found: Can't resolve '${name}'\n\nhttps://nextjs.org/docs/messages/module-not-found\n\nImport trace for requested module:\n./${from}`); e.code = 'MODULE_NOT_FOUND'; throw e; } return origRequire(spec, from); };
      sess.go = async (path, replace) => { sess.url = new URL(path, sess.url); if (!replace) (sess._stack = sess._stack || []).push(sess.url.href); await this.render(sess); };
      sess.onNav = () => { this.render(sess); };
      sess.nextTable = table;
      await this.render(sess);
    },
    async render(sess) {
      const R = sess.reactInst(); const { pages } = sess.nextTable();
      const path = sess.url.pathname;
      let page = null, params = null;
      for (const p of pages) { const m = matchRoute(p, path); if (m) { page = p; params = m; break; } }
      const h = R.h;
      sess.nextState = { path, params: params || {}, search: sess.url.searchParams };
      let tree;
      const layoutsFor = dir => { const out = []; const parts = dir ? dir.split('/') : []; for (let i = 0; i <= parts.length; i++) { const d = parts.slice(0, i).join('/'); for (const ext of ['jsx', 'tsx', 'js']) { const f = `app/${d ? d + '/' : ''}layout.${ext}`; if (f in sess.files) out.push(f); } } return out; };
      try {
        sess.resetTick();
        // middleware
        const mw = ['middleware.js', 'middleware.ts', 'src/middleware.js'].find(f => f in sess.files);
        if (mw) { const r = await this.runMiddleware(sess, mw, { method: 'GET', url: path + sess.url.search, headers: new KR.Headers({ cookie: sess.jar.header('localhost:3000') }) }); if (r && r.redirect) { sess.url = new URL(r.redirect, sess.url); return this.render(sess); } }
        if (!page) {
          const nf = ['app/not-found.jsx', 'app/not-found.tsx', 'app/not-found.js'].find(f => f in sess.files);
          const NF = nf ? sess.load(nf).default : () => h('div', { style: { fontFamily: 'system-ui', textAlign: 'center', marginTop: '20vh' } }, h('h1', { style: { display: 'inline-block', marginRight: 20, paddingRight: 23, borderRight: '1px solid' } }, '404'), h('h2', { style: { display: 'inline-block', fontWeight: 400 } }, 'This page could not be found.'));
          tree = h(NF, null); sess.nextStatus = 404;
          for (const L of layoutsFor('').reverse()) { const C = sess.load(L).default; tree = h(C, null, tree); }
        } else {
          sess.nextStatus = 200;
          const mod = sess.load(page.file);
          const Page = mod.default;
          if (typeof Page !== 'function') throw new Error(`The default export is not a React Component in "/${page.dir}/page"`);
          const route = '/' + page.segs.join('/');
          const sp = Object.fromEntries(sess.url.searchParams);
          const Wrapped = function NextPage() { return h(Page, { params: thenable(Object.assign({}, params), sess, 'params', route), searchParams: thenable(sp, sess, 'searchParams', route) }); };
          // resolve async server components before rendering (keeps the preview simple and stable)
          tree = await this.resolveServer(sess, h(Wrapped, null), mod);
          const lays = layoutsFor(page.dir);
          for (const L of lays.reverse()) { const lm = sess.load(L); const C = lm.default; if (lm.metadata && lm.metadata.title && !sess.nextTitle) sess.nextTitle = typeof lm.metadata.title === 'string' ? lm.metadata.title : lm.metadata.title.default; tree = await this.resolveServer(sess, h(C, { params: thenable(Object.assign({}, params), sess, 'params', route) }, tree), lm); }
          if (mod.metadata && mod.metadata.title) sess.nextTitle = mod.metadata.title;
          if (typeof mod.generateMetadata === 'function') { try { const md = await sess.awaitV(mod.generateMetadata({ params: thenable(Object.assign({}, params), sess, 'params', route) })); if (md && md.title) sess.nextTitle = md.title; } catch (e) { } }
        }
      } catch (e) {
        if (e instanceof NextRedirect) { sess.url = new URL(e.url, sess.url); return this.render(sess); }
        if (e instanceof NextNotFound) { const save = sess.url; sess.url = new URL('/__not_found__', save); await this.render(sess); sess.url = save; return; }
        sess.uncaught(e, 'render'); return;
      }
      if (!sess.rootHandle) sess.rootHandle = R.ReactDOM.createRoot(sess.rootEl);
      sess.rootHandle.render(tree);
      if (sess.onRoute) sess.onRoute(sess.url);
    },
    // render server components (async functions) to plain elements; client components stay as they are
    async resolveServer(sess, el, mod) {
      const R = sess.reactInst();
      const walk = async (x, depth = 0) => {
        if (depth > 60) return x;
        if (Array.isArray(x)) return Promise.all(x.map(y => walk(y, depth + 1)));
        if (!x || typeof x !== 'object' || !x.$$typeof) return x;
        const t = x.type;
        if (typeof t === 'function' && !(t.prototype && t.prototype.isReactComponent) && !t.__client && t.__krServer !== false) {
          const file = t.__file;
          if (file && isClientFile(sess, file)) return x;
          if (!file && !t.__nextPage && t.name !== 'NextPage' && !t.__server) { /* unknown origin: treat as server if it is async */ if (t.constructor && t.constructor.name !== 'AsyncFunction') return x; }
          let out;
          try { out = t(x.props); } catch (e) { if (e && e.message && /Invalid hook call/.test(e.message)) return x; throw e; }
          if (out && typeof out.then === 'function') out = await sess.awaitV(out);
          return walk(out, depth + 1);
        }
        if (x.props && x.props.children !== undefined) { const ch = await walk(x.props.children, depth + 1); if (ch !== x.props.children) return R.React.cloneElement(x, null, ...(Array.isArray(ch) ? ch : [ch])); }
        return x;
      };
      return walk(el);
    },
    async runMiddleware(sess, file, rq) {
      const mod = sess.load(file); const fn = mod.middleware || mod.default; if (typeof fn !== 'function') return null;
      const cfg = mod.config || {};
      const path = rq.url.split('?')[0];
      if (cfg.matcher) { const ms = [].concat(cfg.matcher); const ok = ms.some(m => { const re = new RegExp('^' + m.replace(/\/:path\*/g, '(?:/.*)?').replace(/:\w+\*/g, '.*').replace(/:\w+/g, '[^/]+') + '$'); return re.test(path); }); if (!ok) return null; }
      const req = nextRequest(sess, 'http://localhost:3000' + rq.url, { method: rq.method, headers: rq.headers });
      const r = await sess.awaitV(Promise.resolve(fn(req)));
      if (!r) return null;
      if (r._next) return null;
      const loc = r.headers.get('location'); if (loc) return { redirect: loc, res: r };
      return { res: r };
    },
    async handle(sess, rq) {
      const path = rq.url.split('?')[0];
      const mw = ['middleware.js', 'middleware.ts'].find(f => f in sess.files);
      if (mw) { try { const r = await this.runMiddleware(sess, mw, rq); if (r && r.res) return toPlain(r.res); } catch (e) { sess.console.error(KR.fmtStack(e, sess)); return { status: 500, headers: { 'content-type': 'text/plain' }, body: 'Internal Server Error' }; } }
      const { apis } = sess.nextTable();
      for (const a of apis) {
        const params = matchRoute(a, path); if (!params) continue;
        let mod; try { mod = sess.load(a.file); } catch (e) { sess.console.error(String(e.message)); return { status: 500, headers: { 'content-type': 'text/plain' }, body: 'Internal Server Error' }; }
        const fn = mod[rq.method];
        if (typeof fn !== 'function') return { status: 405, headers: { allow: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].filter(m => typeof mod[m] === 'function').join(', ') }, body: '' };
        const req = nextRequest(sess, 'http://localhost:3000' + rq.url, { method: rq.method, headers: rq.headers, body: rq.body || undefined });
        try {
          sess.resetTick();
          const res = await fn(req, { params: thenable(params, sess, 'params', '/' + a.segs.join('/')) });
          if (!res || typeof res.status !== 'number') { sess.console.error(`Error: No response is returned from route handler '${KR.APP_DIR}/${a.file}'. Ensure you return a \`Response\` or a \`NextResponse\` in all branches of your handler.`); return { status: 500, headers: {}, body: '' }; }
          return toPlain(res);
        } catch (e) { if (e instanceof NextRedirect) return { status: e.status, headers: { location: e.url }, body: '' }; sess.console.error(` ⨯ ${KR.fmtStack(e, sess)}`); return { status: 500, headers: { 'content-type': 'text/plain' }, body: 'Internal Server Error' }; }
      }
      // pages: return the rendered HTML (mini DOM render of the route)
      return { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' }, body: '<!DOCTYPE html><html><body><div id="__next"></div></body></html>' };
    }
  };
  function toPlain(res) { const hs = {}; res.headers.forEach((v, k) => { hs[k] = k === 'set-cookie' ? res.headers.getSetCookie() : v; }); return { status: res.status, headers: hs, body: res._body }; }
  function nextRequest(sess, url, init) {
    const r = new KR.Request(url, init);
    const u = new URL(url);
    Object.defineProperty(r, 'nextUrl', { value: Object.assign(new URL(url), { clone() { return new URL(url); } }) });
    const ck = KR.parseCookies(r.headers.get('cookie') || '');
    r.cookies = { get: n => (n in ck ? { name: n, value: ck[n] } : undefined), getAll: () => Object.keys(ck).map(n => ({ name: n, value: ck[n] })), has: n => n in ck };
    r.geo = {}; r.ip = '::1'; void u;
    return r;
  }
  /* ---------- next/* modules ---------- */
  reg('next', sess => {
    const R = sess.reactInst(), h = R.h;
    const nav = () => sess.nextState || { path: sess.url ? sess.url.pathname : '/', params: {}, search: new URLSearchParams() };
    function Link(props) {
      const { href, children, replace, prefetch, scroll, ...rest } = props;
      const to = typeof href === 'object' ? (href.pathname || '/') + (href.query ? '?' + new URLSearchParams(href.query) : '') : String(href);
      return h('a', Object.assign({}, rest, { href: to, onClick: e => { if (rest.onClick) rest.onClick(e); if (e.defaultPrevented || /^https?:/.test(to)) return; e.preventDefault(); if (sess.go) sess.go(to, replace); } }), children);
    }
    Link.__client = true;
    const router = () => ({ push: p => sess.go && sess.go(p), replace: p => sess.go && sess.go(p, true), back: () => { const st = sess._stack || []; if (st.length > 1) { st.pop(); sess.go(st[st.length - 1], true); } }, forward() { }, refresh: () => sess.go && sess.go(sess.url.pathname + sess.url.search, true), prefetch() { } });
    const navigation = {
      useRouter: () => router(), usePathname: () => nav().path, useParams: () => Object.assign({}, nav().params),
      useSearchParams: () => { const sp = new URLSearchParams(sess.url ? sess.url.search : ''); return sp; },
      redirect: (url, type) => { throw new NextRedirect(url); }, permanentRedirect: url => { throw new NextRedirect(url, 308); }, notFound: () => { throw new NextNotFound(); },
      RedirectType: { push: 'push', replace: 'replace' }
    };
    const cookiesApi = () => {
      const jar = sess.jar; const host = 'localhost:3000';
      const api = { get: n => { const c = jar.get(host).find(x => x.name === n); return c ? { name: n, value: c.value } : undefined; }, getAll: () => jar.get(host).map(c => ({ name: c.name, value: c.value })), has: n => jar.get(host).some(c => c.name === n), set: (n, v, o = {}) => { jar.set(host, KR.serializeCookie(n, v, o)); }, delete: n => { jar.set(host, `${n}=; Max-Age=0`); }, toString: () => jar.header(host) };
      return thenable(api, sess, 'cookies', nav().path);
    };
    const headersApi = () => thenable({ get: k => (k.toLowerCase() === 'user-agent' ? 'KapiPasta Browser' : null), has: () => false }, sess, 'headers', nav().path);
    class NextResponse extends KR.Response {
      static json(data, init = {}) { const r = KR.Response.json(data, init); Object.setPrototypeOf(r, NextResponse.prototype); r._cookies(); return r; }
      static next() { const r = new NextResponse('', { status: 200 }); r._next = true; return r; }
      static redirect(url, status = 307) { const r = new NextResponse('', { status, headers: { location: String(url) } }); return r; }
      static rewrite(url) { return NextResponse.next(); }
      constructor(b, i) { super(b, i); this._cookies(); }
      _cookies() { const self = this; this.cookies = { set: (n, v, o = {}) => { self.headers.append('set-cookie', KR.serializeCookie(n, v, Object.assign({ path: '/' }, o))); }, delete: n => { self.headers.append('set-cookie', `${n}=; Path=/; Max-Age=0`); }, get: () => undefined }; }
    }
    function Image(p) { const { src, alt, width, height, fill, priority, quality, placeholder, ...rest } = p; return h('img', Object.assign({}, rest, { src: typeof src === 'object' ? src.src : src, alt, width, height, loading: priority ? 'eager' : 'lazy' })); }
    function Script() { return null; }
    const font = () => ({ className: 'font-sans', style: { fontFamily: 'Inter, system-ui' }, variable: '--font-sans' });
    const m = { __sub: { link: Object.assign(Link, { default: Link }), navigation, headers: { cookies: cookiesApi, headers: headersApi, draftMode: () => ({ isEnabled: false }) }, server: { NextResponse, NextRequest: KR.Request }, image: Object.assign(Image, { default: Image }), script: Script, 'font/google': new Proxy({}, { get: () => font }), router: { useRouter: () => Object.assign(router(), { pathname: nav().path, query: Object.fromEntries(sess.url ? sess.url.searchParams : []) }) }, cache: { revalidatePath() { }, revalidateTag() { }, unstable_cache: f => f } } };
    m.__sub.link.__client = true;
    return m;
  });
  /* ---------- Sanity ---------- */
  function groq(strings, ...vals) { return strings.reduce((a, s, i) => a + s + (i < vals.length ? vals[i] : ''), ''); }
  KR.groq = groq;
  function makeSanity(sess) {
    const docs = () => sess.cms || (sess.cms = (sess.o.cms || []).map(d => JSON.parse(JSON.stringify(d))));
    function createClient(cfg = {}) {
      if (!cfg.projectId) throw new Error('Configuration must contain `projectId`');
      if (!/^[-a-z0-9]+$/.test(cfg.projectId)) throw new Error('`projectId` can only contain only a-z, 0-9 and dashes');
      if (!cfg.apiVersion) sess.console.warn('You have not configured an API version. Using the default version "1" – Set `apiVersion` in the client config.');
      const later = (v, ms = 2) => new Promise((res, rej) => sess.loop.add(() => (v instanceof Error ? rej(v) : res(v)), ms, [], false));
      const need = () => { if (!cfg.token) { const e = new Error('Unauthorized - Session not found'); e.statusCode = 401; return e; } return null; };
      let n = 0;
      const client = {
        config: () => Object.assign({}, cfg),
        fetch: (q, params = {}) => { let r; try { r = KR.groqEval(String(q), docs(), params); } catch (e) { return later(e); } return later(r); },
        getDocument: id => later(docs().find(d => d._id === id)),
        create: doc => { const e = need(); if (e) return later(e); const d = Object.assign({ _id: KR.fakeHash('sanity' + (++n) + Date.now(), 22).replace(/[^a-z0-9]/g, 'x'), _createdAt: new Date().toISOString(), _updatedAt: new Date().toISOString(), _rev: 'r' + n }, doc); docs().push(d); return later(d); },
        createOrReplace: doc => { const e = need(); if (e) return later(e); const i = docs().findIndex(d => d._id === doc._id); if (i >= 0) docs()[i] = doc; else docs().push(doc); return later(doc); },
        delete: id => { const e = need(); if (e) return later(e); const i = docs().findIndex(d => d._id === id); if (i >= 0) docs().splice(i, 1); return later({ results: [{ id, operation: 'delete' }] }); },
        patch: id => { const ops = []; const p = { set: o => { ops.push(d => Object.assign(d, o)); return p; }, inc: o => { ops.push(d => { for (const k in o) d[k] = (d[k] || 0) + o[k]; }); return p; }, unset: ks => { ops.push(d => ks.forEach(k => delete d[k])); return p; }, commit: () => { const e = need(); if (e) return later(e); const d = docs().find(x => x._id === id); if (!d) return later(new Error(`Document "${id}" not found`)); ops.forEach(f => f(d)); d._updatedAt = new Date().toISOString(); return later(d); } }; return p; },
        withConfig: c => createClient(Object.assign({}, cfg, c))
      };
      return client;
    }
    return { createClient, groq, default: createClient };
  }
  reg('@sanity/client', makeSanity);
  reg('next-sanity', sess => { const m = makeSanity(sess); return Object.assign({}, m, { defineQuery: q => q, PortableText: sess.require('@portabletext/react').PortableText }); });
  reg('groq', () => Object.assign(groq, { default: groq }));
  reg('sanity', () => { const id = x => x; return { defineType: id, defineField: id, defineArrayMember: id, defineConfig: id, default: null }; });
  reg('@sanity/image-url', () => { const b = () => { let src = null; const api = { image: s => { src = s; return api; }, width: () => api, height: () => api, fit: () => api, auto: () => api, url: () => (src && src.asset ? `https://cdn.sanity.io/images/kapi/production/${(src.asset._ref || 'image-x').replace(/^image-/, '').replace(/-(\w+)$/, '.$1')}` : '') }; return api; }; return Object.assign(b, { default: b }); });
  reg('@portabletext/react', sess => {
    const R = sess.reactInst(), h = R.h;
    function PortableText({ value, components }) {
      const blocks = Array.isArray(value) ? value : value ? [value] : [];
      const mk = (span, i, defs) => { let el = span.text; (span.marks || []).forEach(m => { if (m === 'strong') el = h('strong', null, el); else if (m === 'em') el = h('em', null, el); else if (m === 'code') el = h('code', null, el); else { const d = (defs || []).find(x => x._key === m); if (d && d._type === 'link') el = h('a', { href: d.href }, el); } }); return h(R.React.Fragment, { key: span._key || i }, el); };
      const out = []; let list = null;
      blocks.forEach((b, i) => {
        if (b._type !== 'block') { const C = components && components.types && components.types[b._type]; out.push(C ? h(C, { key: b._key || i, value: b }) : null); return; }
        const kids = (b.children || []).map((s, j) => mk(s, j, b.markDefs));
        if (b.listItem) { if (!list) { list = { type: b.listItem, items: [] }; out.push(list); } list.items.push(h('li', { key: b._key || i }, ...kids)); return; }
        list = null;
        const tag = { h1: 'h1', h2: 'h2', h3: 'h3', h4: 'h4', blockquote: 'blockquote' }[b.style] || 'p';
        out.push(h(tag, { key: b._key || i }, ...kids));
      });
      return h(R.React.Fragment, null, ...out.map((x, i) => (x && x.items ? h(x.type === 'number' ? 'ol' : 'ul', { key: 'l' + i }, ...x.items) : x)));
    }
    return { PortableText, default: PortableText };
  });

  /* ---------- GROQ (subset) ---------- */
  KR.groqEval = function (q, docs, params) {
    let i = 0; const s = q;
    const ws = () => { while (i < s.length && /\s/.test(s[i])) i++; if (s.startsWith('//', i)) { while (i < s.length && s[i] !== '\n') i++; ws(); } };
    const err = m => { const e = new Error(`${m} at position ${i}`); e.name = 'ClientError'; e.statusCode = 400; e.details = { description: m, query: q }; throw e; };
    const peek = t => { ws(); return s.startsWith(t, i); };
    const eat = t => { ws(); if (!s.startsWith(t, i)) err(`expected '${t}'`); i += t.length; };
    // AST
    function parsePipe() { let e = parseOr(); for (;;) { ws(); if (s[i] === '|' && s[i + 1] !== '|') { i++; ws(); const fn = name(); eat('('); const args = []; if (!peek(')')) { do { const a = parseOr(); ws(); let dir = 'asc'; if (/^(asc|desc)\b/.test(s.slice(i))) { dir = s.startsWith('desc', i) ? 'desc' : 'asc'; i += dir.length; } args.push({ a, dir }); ws(); } while (s[i] === ',' && ++i); } eat(')'); e = postfix({ t: 'pipe', fn, args, e }); } else break; } return e; }
    function parseOr() { let l = parseAnd(); while (peek('||')) { i += 2; l = { t: 'or', l, r: parseAnd() }; } return l; }
    function parseAnd() { let l = parseNot(); while (peek('&&')) { i += 2; l = { t: 'and', l, r: parseNot() }; } return l; }
    function parseNot() { ws(); if (s[i] === '!' && s[i + 1] !== '=') { i++; return { t: 'not', e: parseNot() }; } return parseCmp(); }
    function parseCmp() { const l = parseAdd(); ws(); for (const op of ['==', '!=', '>=', '<=', '>', '<', ' in ', ' match ']) { const o = op.trim(); if (op.startsWith(' ') ? new RegExp('^' + o + '\\b').test(s.slice(i)) : s.startsWith(op, i)) { i += o.length; return { t: 'cmp', op: o, l, r: parseAdd() }; } } return l; }
    function parseAdd() { let l = parsePost(); for (;;) { ws(); if ((s[i] === '+' || s[i] === '-') && s[i + 1] !== '>') { const op = s[i++]; l = { t: 'bin', op, l, r: parsePost() }; } else break; } return l; }
    function name() { ws(); const m = s.slice(i).match(/^[A-Za-z_][\w]*/); if (!m) err('expected identifier'); i += m[0].length; return m[0]; }
    function parsePrim() {
      ws(); const c = s[i];
      if (c === '*') { i++; return { t: 'all' }; }
      if (c === '@') { i++; return { t: 'this' }; }
      if (c === '^') { i++; return { t: 'parent' }; }
      if (c === '$') { i++; return { t: 'param', n: name() }; }
      if (c === '"' || c === "'") { let k = i + 1; let v = ''; while (k < s.length && s[k] !== c) { if (s[k] === '\\') { v += s[k + 1]; k += 2; continue; } v += s[k++]; } i = k + 1; return { t: 'lit', v }; }
      if (/[\d-]/.test(c)) { const m = s.slice(i).match(/^-?\d+(\.\d+)?/); i += m[0].length; return { t: 'lit', v: +m[0] }; }
      if (c === '(') { i++; const e = parsePipe(); eat(')'); return e; }
      if (c === '[') { i++; const items = []; ws(); if (s[i] !== ']') { do { items.push(parsePipe()); ws(); } while (s[i] === ',' && ++i); } eat(']'); return { t: 'arr', items }; }
      if (c === '{') return { t: 'proj', e: { t: 'this' }, p: parseProj() };
      const nm = name();
      if (nm === 'true' || nm === 'false') return { t: 'lit', v: nm === 'true' }; if (nm === 'null') return { t: 'lit', v: null };
      ws(); if (s[i] === '(') { i++; const args = []; ws(); if (s[i] !== ')') { do { args.push(parsePipe()); ws(); } while (s[i] === ',' && ++i); } eat(')'); return { t: 'fn', n: nm, args }; }
      return { t: 'attr', base: { t: 'this' }, n: nm };
    }
    function parseProj() { eat('{'); const fields = []; ws(); while (s[i] !== '}') { ws(); if (s.startsWith('...', i)) { i += 3; fields.push({ spread: true }); } else if (s[i] === '"') { const k = parsePrim().v; ws(); eat(':'); fields.push({ k, e: parsePipe() }); } else { const st = i; const e = parsePipe(); let k = null; const raw = s.slice(st, i).trim(); const mm = raw.match(/^([A-Za-z_]\w*)/); k = mm ? mm[1] : raw; fields.push({ k, e }); } ws(); if (s[i] === ',') i++; ws(); } eat('}'); return fields; }
    function parsePost() { return postfix(parsePrim()); }
    function postfix(e) {
      for (;;) {
        ws();
        if (s[i] === '.' && s[i + 1] !== '.') { i++; e = { t: 'attr', base: e, n: name() }; continue; }
        if (s.startsWith('->', i)) { i += 2; e = { t: 'deref', e }; ws(); if (s[i] === '{') { e = { t: 'proj', e, p: parseProj() }; } else if (/[A-Za-z_]/.test(s[i])) { e = { t: 'attr', base: e, n: name() }; } continue; }
        if (s[i] === '[') {
          i++; ws();
          if (s[i] === ']') { i++; e = { t: 'flat', e }; continue; }
          const st = i; const m = s.slice(i).match(/^(-?\d+|\$[A-Za-z_]\w*)\s*(\.\.\.?)\s*(-?\d+|\$[A-Za-z_]\w*)\s*\]/);
          const num = x => (x[0] === '$' ? { p: x.slice(1) } : +x);
          if (m) { i += m[0].length; e = { t: 'slice', e, a: num(m[1]), b: num(m[3]), ex: m[2] === '...' }; continue; }
          const m2 = s.slice(i).match(/^(-?\d+)\s*\]/);
          if (m2) { i += m2[0].length; e = { t: 'index', e, k: +m2[1] }; continue; }
          i = st; const f = parsePipe(); eat(']'); e = { t: 'filter', e, f }; continue;
        }
        if (s[i] === '{') { e = { t: 'proj', e, p: parseProj() }; continue; }
        break;
      }
      return e;
    }
    const ast = parsePipe(); ws(); if (i < s.length) err(`unexpected '${s.slice(i, i + 10)}'`);
    const byId = id => docs.find(d => d._id === id) || null;
    const cmp = (a, b) => (a === b ? 0 : a === undefined || a === null ? -1 : b === undefined || b === null ? 1 : a < b ? -1 : 1);
    function ev(n, ctx) {
      switch (n.t) {
        case 'all': return docs.slice();
        case 'this': return ctx.self; case 'parent': return ctx.parent ? ctx.parent.self : null;
        case 'param': if (!(n.n in params)) err(`param $${n.n} referenced, but not provided`); return params[n.n];
        case 'lit': return n.v;
        case 'arr': return n.items.map(x => ev(x, ctx));
        case 'attr': { const b = ev(n.base, ctx); if (Array.isArray(b) && n.base.t === 'flat') return b.map(x => (x ? x[n.n] : null)); if (b === null || b === undefined || typeof b !== 'object') return null; const v = b[n.n]; return v === undefined ? null : v; }
        case 'flat': { const v = ev(n.e, ctx); return Array.isArray(v) ? v : null; }
        case 'deref': { const v = ev(n.e, ctx); if (Array.isArray(v)) return v.map(x => (x && x._ref ? byId(x._ref) : null)); return v && v._ref ? byId(v._ref) : null; }
        case 'filter': { const arr = ev(n.e, ctx); if (!Array.isArray(arr)) return null; return arr.filter(d => truthy(ev(n.f, { self: d, parent: ctx }))); }
        case 'index': { const arr = ev(n.e, ctx); if (!Array.isArray(arr)) return null; const v = arr[n.k < 0 ? arr.length + n.k : n.k]; return v === undefined ? null : v; }
        case 'slice': { const arr = ev(n.e, ctx); if (!Array.isArray(arr)) return null; const pv = x => { if (typeof x === 'number') return x; if (!(x.p in params)) err(`param $${x.p} referenced, but not provided`); return +params[x.p]; }; const a = pv(n.a), b = pv(n.b); return arr.slice(a, n.ex ? b : b + 1); }
        case 'proj': { const v = ev(n.e, ctx); const one = d => { if (d === null || d === undefined) return null; const o = {}; for (const f of n.p) { if (f.spread) { Object.assign(o, d); continue; } o[f.k] = ev(f.e, { self: d, parent: ctx }); } return o; }; if (Array.isArray(v) && n.e.t !== 'this') return v.map(one); return one(v); }
        case 'or': return truthy(ev(n.l, ctx)) || truthy(ev(n.r, ctx));
        case 'and': return truthy(ev(n.l, ctx)) && truthy(ev(n.r, ctx));
        case 'not': return !truthy(ev(n.e, ctx));
        case 'bin': { const a = ev(n.l, ctx), b = ev(n.r, ctx); return n.op === '+' ? a + b : a - b; }
        case 'cmp': { const a = ev(n.l, ctx), b = ev(n.r, ctx); switch (n.op) { case '==': return JSON.stringify(a) === JSON.stringify(b); case '!=': return JSON.stringify(a) !== JSON.stringify(b); case '>': return a !== null && b !== null && a > b; case '<': return a !== null && b !== null && a < b; case '>=': return a !== null && b !== null && a >= b; case '<=': return a !== null && b !== null && a <= b; case 'in': return Array.isArray(b) && b.some(x => JSON.stringify(x) === JSON.stringify(a)); case 'match': { const pat = String(b).toLowerCase().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*'); return [].concat(a).some(x => typeof x === 'string' && new RegExp('\\b' + pat, 'i').test(x)); } } return false; }
        case 'fn': {
          const A = n.args.map(x => () => ev(x, ctx));
          switch (n.n) { case 'count': { const v = A[0](); return Array.isArray(v) ? v.length : null; } case 'defined': { const v = A[0](); return v !== null && v !== undefined; } case 'references': { const id = A[0](); return JSON.stringify(ctx.self || {}).includes(`"_ref":"${id}"`); } case 'lower': return String(A[0]() || '').toLowerCase(); case 'upper': return String(A[0]() || '').toUpperCase(); case 'coalesce': { for (const f of A) { const v = f(); if (v !== null && v !== undefined) return v; } return null; } case 'now': return new Date().toISOString(); case 'length': { const v = A[0](); return v === null ? null : v.length; } case 'round': return Math.round(A[0]()); case 'select': { for (const a of n.args) { if (a.t === 'cmp' && a.op === '=>') { } } return null; } }
          err(`unknown function ${n.n}()`);
        }
        case 'pipe': {
          const v = ev(n.e, ctx);
          if (n.fn === 'order') { if (!Array.isArray(v)) return v; return v.slice().sort((x, y) => { for (const { a, dir } of n.args) { const c = cmp(ev(a, { self: x, parent: ctx }), ev(a, { self: y, parent: ctx })); if (c) return dir === 'desc' ? -c : c; } return 0; }); }
          if (n.fn === 'score') return v;
          err(`unknown pipe function ${n.fn}()`);
        }
      }
      err('cannot evaluate');
    }
    const truthy = v => v === true;
    return ev(ast, { self: null });
  };
})(typeof window !== 'undefined' ? window : globalThis);
