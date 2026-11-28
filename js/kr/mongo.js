/* ===== KapiReact: MongoDB in memory =====
   - 'mongodb' (native driver): MongoClient, db().collection().insertOne/find/updateOne/…
   - 'mongoose': connect, Schema (types, required, min/max, enum, match, unique, default, trim…), model, documents,
     queries (sort/limit/skip/select/populate/lean), update operators, validation & cast errors like the real ones.
   The data lives in sess.db (KR.Mongo) – a task can seed it, checks can read it (db.find('users')).           */
(function (G) {
  'use strict';
  const KR = G.KR;
  const CUSTOM = KR.INSPECT;
  let oidN = 0;
  class ObjectId {
    constructor(id) {
      if (id instanceof ObjectId) id = id.hex;
      if (id === undefined || id === null) { oidN++; id = '665f1c2a' + 'b4e3d2c1' + (0x10000000 + oidN).toString(16).slice(-8); }
      else if (!ObjectId.isValid(id)) { const e = new Error('input must be a 24 character hex string, 12 byte Uint8Array, or an integer'); e.name = 'BSONError'; throw e; }
      this.hex = String(id).toLowerCase();
    }
    toString() { return this.hex; } toHexString() { return this.hex; } toJSON() { return this.hex; } valueOf() { return this.hex; }
    equals(o) { return !!o && String(o) === this.hex; }
    getTimestamp() { return new Date(parseInt(this.hex.slice(0, 8), 16) * 1000); }
    [CUSTOM]() { return `new ObjectId('${this.hex}')`; }
    static isValid(v) { if (v instanceof ObjectId) return true; return typeof v === 'string' && /^[0-9a-fA-F]{24}$/.test(v); }
    static createFromHexString(h) { return new ObjectId(h); }
  }
  Object.defineProperty(ObjectId.prototype, '_bsontype', { value: 'ObjectId' });
  KR.ObjectId = ObjectId;
  const isOid = v => v instanceof ObjectId;
  const clone = v => { if (isOid(v)) return new ObjectId(v.hex); if (v instanceof Date) return new Date(v.getTime()); if (Array.isArray(v)) return v.map(clone); if (v && typeof v === 'object') { const o = {}; for (const k in v) o[k] = clone(v[k]); return o; } return v; };
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a === null || a === undefined ? undefined : Array.isArray(a) && !/^\d+$/.test(k) ? a.map(x => x && x[k]) : a[k]), o);
  const setPath = (o, p, v) => { const ks = p.split('.'); let c = o; ks.slice(0, -1).forEach(k => { if (c[k] === undefined || c[k] === null || typeof c[k] !== 'object') c[k] = {}; c = c[k]; }); c[ks[ks.length - 1]] = v; };
  const delPath = (o, p) => { const ks = p.split('.'); let c = o; for (const k of ks.slice(0, -1)) { c = c[k]; if (!c) return; } delete c[ks[ks.length - 1]]; };
  const norm = v => (isOid(v) ? 'oid:' + v.hex : v instanceof Date ? v.getTime() : v);
  function eq(a, b) { if (isOid(a) || isOid(b)) return String(a) === String(b); if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime(); if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => eq(x, b[i])); if (a && b && typeof a === 'object' && typeof b === 'object') return JSON.stringify(a) === JSON.stringify(b); return a === b; }
  function cmp(a, b) { a = norm(a); b = norm(b); if (a === b) return 0; if (a === undefined || a === null) return -1; if (b === undefined || b === null) return 1; return a < b ? -1 : 1; }
  function matchVal(v, cond) {
    if (cond instanceof RegExp) return Array.isArray(v) ? v.some(x => cond.test(x)) : typeof v === 'string' && cond.test(v);
    if (cond && typeof cond === 'object' && !isOid(cond) && !(cond instanceof Date) && !Array.isArray(cond) && Object.keys(cond).some(k => k[0] === '$')) {
      return Object.keys(cond).every(op => {
        const c = cond[op];
        const any = f => (Array.isArray(v) ? v.some(f) || f(v) : f(v));
        switch (op) {
          case '$eq': return any(x => eq(x, c));
          case '$ne': return !any(x => eq(x, c));
          case '$gt': return any(x => x !== undefined && x !== null && cmp(x, c) > 0);
          case '$gte': return any(x => x !== undefined && x !== null && cmp(x, c) >= 0);
          case '$lt': return any(x => x !== undefined && x !== null && cmp(x, c) < 0);
          case '$lte': return any(x => x !== undefined && x !== null && cmp(x, c) <= 0);
          case '$in': return c.some(y => (y instanceof RegExp ? matchVal(v, y) : any(x => eq(x, y))));
          case '$nin': return !c.some(y => any(x => eq(x, y)));
          case '$exists': return c ? v !== undefined : v === undefined;
          case '$regex': { const re = c instanceof RegExp ? c : new RegExp(c, cond.$options || ''); return any(x => typeof x === 'string' && re.test(x)); }
          case '$options': return true;
          case '$not': return !matchVal(v, c);
          case '$size': return Array.isArray(v) && v.length === c;
          case '$all': return Array.isArray(v) && c.every(y => v.some(x => eq(x, y)));
          case '$elemMatch': return Array.isArray(v) && v.some(x => (x && typeof x === 'object' ? matches(x, c) : matchVal(x, c)));
          case '$type': return typeof v === c;
          default: throw mongoErr(`unknown operator: ${op}`, 2);
        }
      });
    }
    if (Array.isArray(v) && !Array.isArray(cond)) return v.some(x => eq(x, cond));
    if (cond === null) return v === null || v === undefined;
    return eq(v, cond);
  }
  function matches(doc, f) {
    if (!f) return true;
    return Object.keys(f).every(k => {
      if (k === '$and') return f[k].every(x => matches(doc, x));
      if (k === '$or') return f[k].some(x => matches(doc, x));
      if (k === '$nor') return !f[k].some(x => matches(doc, x));
      if (k === '$expr' || k === '$where' || k === '$text') return true;
      return matchVal(getPath(doc, k), f[k]);
    });
  }
  function mongoErr(msg, code, name = 'MongoServerError') { const e = new Error(msg); e.name = name; if (code !== undefined) e.code = code; return e; }
  function applyUpdate(doc, u, isNew) {
    const ops = Object.keys(u);
    if (!ops.length) return;
    if (!ops.every(k => k[0] === '$')) throw mongoErr('Update document requires atomic operators', undefined, 'MongoInvalidArgumentError');
    for (const op of ops) {
      const fields = u[op];
      for (const p in fields) {
        const v = fields[p], cur = getPath(doc, p);
        switch (op) {
          case '$set': setPath(doc, p, clone(v)); break;
          case '$setOnInsert': if (isNew) setPath(doc, p, clone(v)); break;
          case '$unset': delPath(doc, p); break;
          case '$inc': if (cur !== undefined && typeof cur !== 'number') throw mongoErr(`Cannot apply $inc to a value of non-numeric type. {_id: ObjectId('${doc._id}')} has the field '${p}' of non-numeric type ${typeof cur}`, 14); setPath(doc, p, (cur || 0) + v); break;
          case '$mul': setPath(doc, p, (cur || 0) * v); break;
          case '$min': if (cur === undefined || cmp(v, cur) < 0) setPath(doc, p, v); break;
          case '$max': if (cur === undefined || cmp(v, cur) > 0) setPath(doc, p, v); break;
          case '$push': { const arr = cur === undefined ? [] : cur; if (!Array.isArray(arr)) throw mongoErr(`The field '${p}' must be an array but is of type ${typeof arr} in document {_id: ObjectId('${doc._id}')}`, 2); if (v && v.$each) arr.push(...clone(v.$each)); else arr.push(clone(v)); setPath(doc, p, arr); break; }
          case '$addToSet': { const arr = cur === undefined ? [] : cur; const items = v && v.$each ? v.$each : [v]; items.forEach(x => { if (!arr.some(y => eq(y, x))) arr.push(clone(x)); }); setPath(doc, p, arr); break; }
          case '$pull': { if (Array.isArray(cur)) setPath(doc, p, cur.filter(x => !(v && typeof v === 'object' && !isOid(v) && !Array.isArray(v) ? (Object.keys(v).some(k => k[0] === '$') ? matchVal(x, v) : matches(x, v)) : eq(x, v)))); break; }
          case '$pop': { if (Array.isArray(cur)) { if (v === -1) cur.shift(); else cur.pop(); } break; }
          case '$rename': { if (cur !== undefined) { delPath(doc, p); setPath(doc, v, cur); } break; }
          case '$currentDate': setPath(doc, p, new Date()); break;
          default: throw mongoErr(`Unknown modifier: ${op}. Expected a valid update modifier or pipeline-style update specified as an array`, 9);
        }
      }
    }
  }
  function project(doc, proj) {
    if (!proj) return doc;
    let keys = proj; if (typeof proj === 'string') { keys = {}; proj.split(/\s+/).filter(Boolean).forEach(k => { if (k[0] === '-') keys[k.slice(1)] = 0; else if (k[0] === '+') { } else keys[k] = 1; }); }
    const inc = Object.keys(keys).filter(k => keys[k] && k !== '_id'), exc = Object.keys(keys).filter(k => !keys[k]);
    if (inc.length) { const o = {}; if (keys._id !== 0 && keys._id !== false) o._id = doc._id; inc.forEach(k => { const v = getPath(doc, k); if (v !== undefined) setPath(o, k, v); }); return o; }
    const o = clone(doc); exc.forEach(k => delPath(o, k)); return o;
  }
  function sortDocs(docs, s) {
    if (!s) return docs;
    let spec = s; if (typeof s === 'string') { spec = {}; s.split(/\s+/).filter(Boolean).forEach(k => { if (k[0] === '-') spec[k.slice(1)] = -1; else spec[k] = 1; }); }
    if (Array.isArray(spec)) spec = Object.fromEntries(spec);
    const keys = Object.keys(spec);
    return docs.slice().sort((a, b) => { for (const k of keys) { const d = spec[k] === -1 || spec[k] === 'desc' || spec[k] === 'descending' ? -1 : 1; const c = cmp(getPath(a, k), getPath(b, k)); if (c) return c * d; } return 0; });
  }
  function aggregate(docs, pipeline) {
    let cur = docs.map(clone);
    for (const st of pipeline) {
      const op = Object.keys(st)[0], a = st[op];
      if (op === '$match') cur = cur.filter(d => matches(d, a));
      else if (op === '$sort') cur = sortDocs(cur, a);
      else if (op === '$limit') cur = cur.slice(0, a);
      else if (op === '$skip') cur = cur.slice(a);
      else if (op === '$project') cur = cur.map(d => { const o = {}; if (a._id !== 0) o._id = d._id; for (const k in a) { if (k === '_id') continue; const v = a[k]; if (v === 1 || v === true) o[k] = getPath(d, k); else if (typeof v === 'string' && v[0] === '$') o[k] = getPath(d, v.slice(1)); else if (v && typeof v === 'object') o[k] = expr(d, v); } return o; });
      else if (op === '$count') cur = [{ [a]: cur.length }];
      else if (op === '$unwind') { const p = (typeof a === 'string' ? a : a.path).slice(1); cur = cur.flatMap(d => (Array.isArray(getPath(d, p)) ? getPath(d, p).map(x => { const c = clone(d); setPath(c, p, x); return c; }) : [d])); }
      else if (op === '$group') {
        const groups = new Map();
        for (const d of cur) { const key = a._id === null ? null : typeof a._id === 'string' ? getPath(d, a._id.slice(1)) : a._id && typeof a._id === 'object' ? JSON.stringify(Object.fromEntries(Object.entries(a._id).map(([k, v]) => [k, getPath(d, String(v).slice(1))]))) : a._id; const kk = JSON.stringify(norm(key)); if (!groups.has(kk)) groups.set(kk, { key, docs: [] }); groups.get(kk).docs.push(d); }
        cur = [...groups.values()].map(g => { const o = { _id: typeof g.key === 'string' && g.key.startsWith('{') ? JSON.parse(g.key) : g.key }; for (const f in a) { if (f === '_id') continue; const acc = a[f]; const aop = Object.keys(acc)[0]; const ex = acc[aop]; const vals = g.docs.map(d => (typeof ex === 'string' && ex[0] === '$' ? getPath(d, ex.slice(1)) : ex)); if (aop === '$sum') o[f] = vals.reduce((x, y) => x + (typeof y === 'number' ? y : 0), 0); else if (aop === '$avg') { const nums = vals.filter(x => typeof x === 'number'); o[f] = nums.length ? nums.reduce((x, y) => x + y, 0) / nums.length : null; } else if (aop === '$min') o[f] = vals.reduce((x, y) => (x === undefined || cmp(y, x) < 0 ? y : x), undefined); else if (aop === '$max') o[f] = vals.reduce((x, y) => (x === undefined || cmp(y, x) > 0 ? y : x), undefined); else if (aop === '$push') o[f] = vals; else if (aop === '$addToSet') o[f] = [...new Set(vals)]; else if (aop === '$first') o[f] = vals[0]; else if (aop === '$last') o[f] = vals[vals.length - 1]; else if (aop === '$count') o[f] = vals.length; } return o; });
      }
      else if (op === '$lookup') { /* handled by caller with access to db */ cur = cur.map(d => Object.assign(d, { [a.as]: (st._db ? st._db(a.from) : []).filter(x => eq(getPath(x, a.foreignField), getPath(d, a.localField))) })); }
      else if (op === '$addFields' || op === '$set') cur = cur.map(d => { for (const k in a) d[k] = typeof a[k] === 'string' && a[k][0] === '$' ? getPath(d, a[k].slice(1)) : a[k] && typeof a[k] === 'object' ? expr(d, a[k]) : a[k]; return d; });
      else throw mongoErr(`Unrecognized pipeline stage name: '${op}'`, 40324);
    }
    return cur;
  }
  function expr(d, e) { const op = Object.keys(e)[0]; const args = [].concat(e[op]).map(x => (typeof x === 'string' && x[0] === '$' ? getPath(d, x.slice(1)) : x && typeof x === 'object' ? expr(d, x) : x)); switch (op) { case '$add': return args.reduce((a, b) => a + b, 0); case '$multiply': return args.reduce((a, b) => a * b, 1); case '$subtract': return args[0] - args[1]; case '$divide': return args[0] / args[1]; case '$concat': return args.join(''); case '$toUpper': return String(args[0]).toUpperCase(); case '$toLower': return String(args[0]).toLowerCase(); case '$size': return (args[0] || []).length; } return null; }

  /* ---------- the store ---------- */
  class Mongo {
    constructor(seed, dbName = 'test') { this.dbs = {}; this.indexes = {}; this.defaultDb = dbName; if (seed) this.seed(seed, dbName); this.ops = 0; }
    seed(data, dbName = this.defaultDb) { for (const c in data) { const coll = this.coll(dbName, c); data[c].forEach(d => { const x = revive(clone(d)); if (x._id === undefined) x._id = new ObjectId(); coll.push(x); }); } }
    coll(db, name) { const d = this.dbs[db] || (this.dbs[db] = {}); return d[name] || (d[name] = []); }
    // helpers for checks
    find(name, f, db) { return this.coll(db || this.lastDb || this.defaultDb, name).filter(d => matches(d, f || {})).map(d => JSON.parse(JSON.stringify(d))); }
    count(name, f, db) { return this.find(name, f, db).length; }
    names(db) { return Object.keys(this.dbs[db || this.lastDb || this.defaultDb] || {}); }
    all() { return this.dbs; }
  }
  function revive(o) { if (o && typeof o === 'object') { for (const k in o) { const v = o[k]; if (typeof v === 'string' && (k === '_id' || /Id$/.test(k)) && /^[0-9a-f]{24}$/.test(v)) o[k] = new ObjectId(v); else if (v && typeof v === 'object') revive(v); } } return o; }
  KR.Mongo = Mongo;
  KR.mongoMatch = matches;
  const storeOf = sess => sess.db || (sess.db = new Mongo());

  function parseUri(uri, sess) {
    if (typeof uri !== 'string') { const e = new Error(`The \`uri\` parameter to \`openUri()\` must be a string, got "${typeof uri}". Make sure the first parameter to \`mongoose.connect()\` or \`mongoose.createConnection()\` is a string.`); e.name = 'MongooseError'; throw e; }
    const m = uri.match(/^(mongodb(?:\+srv)?):\/\/(?:([^:@/]+)(?::([^@/]*))?@)?([^/?]+)(?:\/([^?]*))?(?:\?(.*))?$/);
    if (!m) { const e = new Error('Invalid scheme, expected connection string to start with "mongodb://" or "mongodb+srv://"'); e.name = 'MongoParseError'; throw e; }
    return { scheme: m[1], user: m[2] ? decodeURIComponent(m[2]) : null, pass: m[3] !== undefined ? decodeURIComponent(m[3]) : null, host: m[4], db: m[5] || 'test', opts: m[6] || '' };
  }
  function connectCheck(info, sess) {
    const cfg = sess.o.mongo || {};
    if (cfg.down) { const e = new Error(`connect ECONNREFUSED 127.0.0.1:27017`); e.name = 'MongooseServerSelectionError'; return e; }
    if (info.scheme === 'mongodb+srv' && !/\.mongodb\.net$/.test(info.host)) { const e = new Error(`querySrv ENOTFOUND _mongodb._tcp.${info.host}`); e.name = 'MongooseServerSelectionError'; e.code = 'ENOTFOUND'; return e; }
    if (cfg.atlas && info.scheme === 'mongodb+srv') { if (info.user !== cfg.atlas.user || info.pass !== cfg.atlas.pass) { const e = new Error('bad auth : authentication failed'); e.name = 'MongoServerError'; e.code = 8000; e.codeName = 'AtlasError'; return e; } if (cfg.atlas.ip === false) { const e = new Error("Could not connect to any servers in your MongoDB Atlas cluster. One common reason is that you're trying to access the database from an IP that isn't whitelisted. Make sure your current IP address is on your Atlas cluster's IP whitelist: https://www.mongodb.com/docs/atlas/security-whitelist/"); e.name = 'MongooseServerSelectionError'; return e; } }
    if (info.scheme === 'mongodb' && /^(localhost|127\.0\.0\.1)/.test(info.host) && cfg.localDown) { const e = new Error('connect ECONNREFUSED 127.0.0.1:27017'); e.name = 'MongooseServerSelectionError'; return e; }
    return null;
  }

  /* ---------- native driver ---------- */
  KR.reg('mongodb', sess => {
    const later = v => new Promise((res, rej) => sess.loop.add(() => (v instanceof Error ? rej(v) : res(v)), 1, [], false));
    const run = f => { let v; try { v = f(); } catch (e) { v = e instanceof Error ? e : new Error(String(e)); } return later(v); };
    class Cursor {
      constructor(coll, f, o = {}) { this.c = coll; this.f = f || {}; this.o = Object.assign({}, o); }
      sort(s) { this.o.sort = s; return this; } limit(n) { this.o.limit = n; return this; } skip(n) { this.o.skip = n; return this; } project(p) { this.o.projection = p; return this; }
      _get() { let d = this.c._docs().filter(x => matches(x, this.f)); d = sortDocs(d, this.o.sort); if (this.o.skip) d = d.slice(this.o.skip); if (this.o.limit) d = d.slice(0, this.o.limit); return d.map(x => project(clone(x), this.o.projection)); }
      toArray() { return run(() => this._get()); }
      forEach(fn) { return run(() => { this._get().forEach(fn); }); }
      async next() { const a = await this.toArray(); return a[0] || null; }
      count() { return run(() => this._get().length); }
      [Symbol.asyncIterator]() { let i = 0; let arr = null; return { next: async () => { if (!arr) arr = await this.toArray(); return i < arr.length ? { value: arr[i++], done: false } : { value: undefined, done: true }; } }; }
    }
    class Collection {
      constructor(db, name) { this.db = db; this.collectionName = name; this.namespace = db.databaseName + '.' + name; }
      _docs() { return storeOf(sess).coll(this.db.databaseName, this.collectionName); }
      _uniq(doc, except) { const idx = storeOf(sess).indexes[this.namespace] || []; for (const f of idx) { const v = getPath(doc, f); if (v === undefined) continue; if (this._docs().some(d => d !== except && eq(getPath(d, f), v))) throw mongoErr(`E11000 duplicate key error collection: ${this.namespace} index: ${f}_1 dup key: { ${f}: ${JSON.stringify(v)} }`, 11000); } if (doc._id !== undefined && this._docs().some(d => d !== except && eq(d._id, doc._id))) throw mongoErr(`E11000 duplicate key error collection: ${this.namespace} index: _id_ dup key: { _id: ${isOid(doc._id) ? `ObjectId('${doc._id}')` : JSON.stringify(doc._id)} }`, 11000); }
      insertOne(doc) { return run(() => { if (!doc || typeof doc !== 'object') throw mongoErr('document must be a valid JavaScript object', undefined, 'MongoInvalidArgumentError'); if (doc._id === undefined) doc._id = new ObjectId(); const d = clone(doc); this._uniq(d); this._docs().push(d); return { acknowledged: true, insertedId: doc._id }; }); }
      insertMany(docs) { return run(() => { const ids = {}; docs.forEach((doc, i) => { if (doc._id === undefined) doc._id = new ObjectId(); const d = clone(doc); this._uniq(d); this._docs().push(d); ids[i] = doc._id; }); return { acknowledged: true, insertedCount: docs.length, insertedIds: ids }; }); }
      find(f, o) { return new Cursor(this, f, o); }
      findOne(f, o = {}) { return run(() => { const d = this._docs().find(x => matches(x, f || {})); return d ? project(clone(d), o.projection) : null; }); }
      _upd(f, u, many, o = {}) { const docs = this._docs().filter(x => matches(x, f || {})); const list = many ? docs : docs.slice(0, 1); let mod = 0; list.forEach(d => { const before = JSON.stringify(d); const tmp = clone(d); applyUpdate(tmp, u); this._uniq(tmp, d); Object.keys(d).forEach(k => delete d[k]); Object.assign(d, tmp); if (JSON.stringify(d) !== before) mod++; }); let upsertedId = null; if (!list.length && o.upsert) { const nd = {}; for (const k in f) if (k[0] !== '$' && (typeof f[k] !== 'object' || isOid(f[k]))) nd[k] = f[k]; applyUpdate(nd, u, true); nd._id = nd._id || new ObjectId(); this._docs().push(nd); upsertedId = nd._id; } return { acknowledged: true, matchedCount: list.length, modifiedCount: mod, upsertedId, upsertedCount: upsertedId ? 1 : 0 }; }
      updateOne(f, u, o) { return run(() => this._upd(f, u, false, o)); }
      updateMany(f, u, o) { return run(() => this._upd(f, u, true, o)); }
      replaceOne(f, doc) { return run(() => { const d = this._docs().find(x => matches(x, f || {})); if (!d) return { acknowledged: true, matchedCount: 0, modifiedCount: 0 }; const id = d._id; Object.keys(d).forEach(k => delete d[k]); Object.assign(d, clone(doc), { _id: id }); return { acknowledged: true, matchedCount: 1, modifiedCount: 1 }; }); }
      findOneAndUpdate(f, u, o = {}) { return run(() => { const d = this._docs().find(x => matches(x, f || {})); if (!d) return null; const before = clone(d); applyUpdate(d, u); return o.returnDocument === 'after' ? clone(d) : before; }); }
      findOneAndDelete(f) { return run(() => { const arr = this._docs(); const i = arr.findIndex(x => matches(x, f || {})); if (i < 0) return null; return arr.splice(i, 1)[0]; }); }
      deleteOne(f) { return run(() => { const arr = this._docs(); const i = arr.findIndex(x => matches(x, f || {})); if (i >= 0) arr.splice(i, 1); return { acknowledged: true, deletedCount: i >= 0 ? 1 : 0 }; }); }
      deleteMany(f) { return run(() => { const arr = this._docs(); const keep = arr.filter(x => !matches(x, f || {})); const n = arr.length - keep.length; arr.length = 0; arr.push(...keep); return { acknowledged: true, deletedCount: n }; }); }
      countDocuments(f) { return run(() => this._docs().filter(x => matches(x, f || {})).length); }
      estimatedDocumentCount() { return run(() => this._docs().length); }
      distinct(k, f) { return run(() => [...new Set(this._docs().filter(x => matches(x, f || {})).map(x => getPath(x, k)).flat())]); }
      aggregate(p) { const self = this; const st = p.map(s => (s.$lookup ? Object.assign({}, s, { _db: n => storeOf(sess).coll(self.db.databaseName, n) }) : s)); return { toArray: () => run(() => aggregate(this._docs(), st)) }; }
      createIndex(spec, o = {}) { return run(() => { if (o.unique) { const idx = storeOf(sess).indexes[this.namespace] = storeOf(sess).indexes[this.namespace] || []; Object.keys(spec).forEach(k => { if (!idx.includes(k)) idx.push(k); }); } return Object.keys(spec).map(k => k + '_' + spec[k]).join('_'); }); }
      drop() { return run(() => { delete storeOf(sess).dbs[this.db.databaseName][this.collectionName]; return true; }); }
    }
    class Db { constructor(name) { this.databaseName = name; } collection(n) { return new Collection(this, n); } listCollections() { return { toArray: () => run(() => Object.keys(storeOf(sess).dbs[this.databaseName] || {}).map(name => ({ name }))) }; } dropDatabase() { return run(() => { delete storeOf(sess).dbs[this.databaseName]; return true; }); } command() { return run(() => ({ ok: 1 })); } }
    class MongoClient {
      constructor(uri, o) { this.uri = uri; this.info = parseUri(uri, sess); this.connected = false; }
      connect() { const e = connectCheck(this.info, sess); if (e) { if (e.name === 'MongooseServerSelectionError') e.name = 'MongoServerSelectionError'; return later(e); } this.connected = true; storeOf(sess).lastDb = this.info.db; return later(this); }
      db(name) { const n = name || this.info.db; storeOf(sess).lastDb = n; return new Db(n); }
      close() { this.connected = false; return later(undefined); }
    }
    return { MongoClient, ObjectId, Db, Collection, default: null };
  });

  /* ---------- mongoose ---------- */
  KR.reg('mongoose', sess => {
    const later = (v, ms = 1) => new Promise((res, rej) => sess.loop.add(() => (v instanceof Error ? rej(v) : res(v)), ms, [], false));
    const conn = new KR.EventEmitter();
    conn.readyState = 0; conn.models = {}; conn.name = undefined; conn.host = undefined;
    let connecting = null; const waiting = [];
    class CastError extends Error { constructor(type, value, path, model, reason) { const vt = value === null ? 'null' : Array.isArray(value) ? 'Array' : typeof value; const vs = typeof value === 'string' ? `"${value}"` : typeof value === 'object' ? JSON.stringify(value) : String(value); super(`Cast to ${type} failed for value ${vs} (type ${vt}) at path "${path}"${model ? ` for model "${model}"` : ''}`); this.name = 'CastError'; this.kind = type; this.value = value; this.path = path; this.stringValue = vs; this.valueType = vt; if (reason) this.reason = reason; } }
    class ValidatorError extends Error { constructor(o) { super(o.message); this.name = 'ValidatorError'; this.properties = o; this.kind = o.type; this.path = o.path; this.value = o.value; } }
    class ValidationError extends Error { constructor(model, errors) { const list = Object.keys(errors).map(k => `${k}: ${errors[k].message}`).join(', '); super(`${model} validation failed: ${list}`); this.name = 'ValidationError'; this.errors = errors; this._message = `${model} validation failed`; } }
    const Types = { ObjectId, String, Number, Boolean, Date, Mixed: 'Mixed', Array, Map: 'Map', Decimal128: Number, Buffer: 'Buffer', UUID: String };
    function typeName(t) { if (t === String) return 'String'; if (t === Number) return 'Number'; if (t === Boolean) return 'Boolean'; if (t === Date) return 'Date'; if (t === ObjectId || t === Types.ObjectId || t === 'ObjectId') return 'ObjectId'; if (t === Array) return 'Array'; if (t === 'Mixed' || t === Object || t === Schema.Types.Mixed) return 'Mixed'; if (t === 'Map' || t === Map) return 'Map'; if (typeof t === 'string') return t[0].toUpperCase() + t.slice(1); return 'Mixed'; }
    function castTo(tn, v, path, model) {
      if (v === null || v === undefined) return v;
      switch (tn) {
        case 'String': if (typeof v === 'object' && !(v instanceof Date) && !isOid(v)) throw new CastError('string', v, path, model); return String(v);
        case 'Number': { if (typeof v === 'number') { if (isNaN(v)) throw new CastError('Number', v, path, model); return v; } if (typeof v === 'boolean') return v ? 1 : 0; if (typeof v === 'string' && v.trim() !== '' && !isNaN(+v)) return +v; throw new CastError('Number', v, path, model); }
        case 'Boolean': { if (v === true || v === 'true' || v === 1 || v === '1' || v === 'yes') return true; if (v === false || v === 'false' || v === 0 || v === '0' || v === 'no') return false; throw new CastError('Boolean', v, path, model); }
        case 'Date': { const d = v instanceof Date ? v : new Date(typeof v === 'string' && /^\d+$/.test(v) ? +v : v); if (isNaN(d.getTime())) throw new CastError('date', v, path, model); return d; }
        case 'ObjectId': { if (isOid(v)) return v; if (v && v._id && isOid(v._id)) return v._id; if (ObjectId.isValid(v)) return new ObjectId(v); throw new CastError('ObjectId', v, path, model); }
        default: return v;
      }
    }
    class Schema {
      constructor(def = {}, opts = {}) { this.obj = def; this.options = Object.assign({ versionKey: '__v', timestamps: false, strict: true }, opts); this.paths = {}; this.methods = {}; this.statics = {}; this.virtuals = {}; this.hooks = { pre: {}, post: {} }; this.childSchemas = []; this._build(def, ''); }
      _build(def, prefix) {
        for (const k in def) {
          let d = def[k]; const p = prefix + k;
          if (d instanceof Schema) { this.paths[p] = { type: 'Embedded', schema: d, opts: {} }; continue; }
          if (Array.isArray(d)) { const it = d[0]; const inner = it === undefined ? { type: 'Mixed' } : it instanceof Schema ? { type: 'Embedded', schema: it } : typeof it === 'function' || typeof it === 'string' ? { type: typeName(it), opts: {} } : it.type ? { type: typeName(it.type), opts: it } : { type: 'Embedded', schema: new Schema(it) }; this.paths[p] = { type: 'Array', item: inner, opts: { default: () => [] } }; continue; }
          if (typeof d === 'function' || typeof d === 'string' || d === Schema.Types.Mixed) { this.paths[p] = { type: typeName(d), opts: {} }; continue; }
          if (d && typeof d === 'object' && d.type !== undefined && !(d.type && d.type.type)) { if (Array.isArray(d.type)) { const it = d.type[0]; this.paths[p] = { type: 'Array', item: it && it.type ? { type: typeName(it.type), opts: it } : { type: typeName(it), opts: {} }, opts: Object.assign({ default: () => [] }, d) }; continue; } this.paths[p] = { type: typeName(d.type), opts: d }; continue; }
          if (d && typeof d === 'object') { this._build(d, p + '.'); continue; }
          this.paths[p] = { type: 'Mixed', opts: {} };
        }
      }
      add(def) { this._build(def, ''); return this; }
      path(p) { return this.paths[p]; }
      virtual(name) { const v = this.virtuals[name] = this.virtuals[name] || {}; const api = { get: fn => { v.get = fn; return api; }, set: fn => { v.set = fn; return api; } }; return api; }
      pre(ev, fn) { (this.hooks.pre[ev] = this.hooks.pre[ev] || []).push(fn); return this; }
      post(ev, fn) { (this.hooks.post[ev] = this.hooks.post[ev] || []).push(fn); return this; }
      index(spec, o = {}) { if (o.unique) Object.keys(spec).forEach(k => { if (this.paths[k]) this.paths[k].opts = Object.assign({}, this.paths[k].opts, { unique: true }); }); return this; }
      set(k, v) { this.options[k] = v; return this; }
      plugin(fn, o) { fn(this, o); return this; }
      method(n, f) { this.methods[n] = f; return this; } static(n, f) { this.statics[n] = f; return this; }
    }
    Schema.Types = { ObjectId: 'ObjectId', String, Number, Boolean, Date, Mixed: 'Mixed', Array, Map: 'Map', Decimal128: Number, Buffer: 'Buffer', UUID: String };
    function msgT(t, o) { return String(t).replace(/\{VALUE\}/g, o.value).replace(/\{PATH\}/g, o.path).replace(/\{MIN\}/g, o.min).replace(/\{MAX\}/g, o.max).replace(/\{MINLENGTH\}/g, o.min).replace(/\{MAXLENGTH\}/g, o.max); }
    const pick = (v, def) => (Array.isArray(v) ? { val: v[0], msg: v[1] } : v && typeof v === 'object' && !(v instanceof RegExp) && 'values' in v ? { val: v.values, msg: v.message } : { val: v, msg: def });
    function validateDoc(model, schema, obj, onlyPaths) {
      const errors = {};
      for (const p in schema.paths) {
        if (onlyPaths && !onlyPaths.some(x => x === p || p.startsWith(x + '.'))) continue;
        const def = schema.paths[p], o = def.opts || {}; const v = getPath(obj, p);
        const err = (type, message, extra = {}) => { if (!errors[p]) errors[p] = new ValidatorError(Object.assign({ message, type, path: p, value: v }, extra)); };
        if (o.required) { const r = pick(o.required, `Path \`${p}\` is required.`); const req = typeof r.val === 'function' ? r.val.call(obj) : r.val; if (req && (v === undefined || v === null || v === '' || (def.type === 'Array' && false))) { err('required', msgT(r.msg || `Path \`${p}\` is required.`, { path: p, value: v })); continue; } }
        if (v === undefined || v === null) continue;
        if (def.type === 'Number') { if (o.min !== undefined) { const r = pick(o.min); if (v < r.val) err('min', msgT(r.msg || `Path \`${p}\` ({VALUE}) is less than minimum allowed value (${r.val}).`, { path: p, value: v, min: r.val }), { min: r.val }); } if (o.max !== undefined) { const r = pick(o.max); if (v > r.val) err('max', msgT(r.msg || `Path \`${p}\` ({VALUE}) is more than maximum allowed value (${r.val}).`, { path: p, value: v, max: r.val }), { max: r.val }); } }
        if (def.type === 'Date') { if (o.min !== undefined && v < new Date(o.min)) err('min', `Path \`${p}\` (${v}) is before minimum allowed value (${new Date(o.min)}).`); }
        if (def.type === 'String') {
          const mn = o.minlength !== undefined ? o.minlength : o.minLength, mx = o.maxlength !== undefined ? o.maxlength : o.maxLength;
          if (mn !== undefined) { const r = pick(mn); if (v.length < r.val) err('minlength', msgT(r.msg || `Path \`${p}\` (\`{VALUE}\`, length ${v.length}) is shorter than the minimum allowed length (${r.val}).`, { path: p, value: v, min: r.val }), { minlength: r.val }); }
          if (mx !== undefined) { const r = pick(mx); if (v.length > r.val) err('maxlength', msgT(r.msg || `Path \`${p}\` (\`{VALUE}\`, length ${v.length}) is longer than the maximum allowed length (${r.val}).`, { path: p, value: v, max: r.val }), { maxlength: r.val }); }
          if (o.enum) { const r = pick(o.enum); if (!r.val.includes(v)) err('enum', msgT(r.msg || `\`{VALUE}\` is not a valid enum value for path \`{PATH}\`.`, { path: p, value: v }), { enumValues: r.val }); }
          if (o.match) { const r = pick(o.match); if (!r.val.test(v)) err('regexp', msgT(r.msg || `Path \`${p}\` is invalid ({VALUE}).`, { path: p, value: v }), { regexp: r.val }); }
        }
        if (def.type === 'Array' && def.item && def.item.type === 'Embedded') v.forEach((it, i) => { const sub = validateDoc(model, def.item.schema, it); for (const k in sub) errors[`${p}.${i}.${k}`] = sub[k]; });
        if (def.type === 'Embedded' && v) { const sub = validateDoc(model, def.schema, v); for (const k in sub) errors[`${p}.${k}`] = sub[k]; }
        if (o.validate) { const vs = Array.isArray(o.validate) ? o.validate : [o.validate]; for (const vv of vs) { const fn = typeof vv === 'function' ? vv : vv.validator; const ok = fn.call(obj, v); if (ok === false) { const m = typeof vv === 'object' && vv.message ? (typeof vv.message === 'function' ? vv.message({ value: v, path: p }) : msgT(vv.message, { path: p, value: v })) : `Validator failed for path \`${p}\` with value \`${v}\``; err('user defined', m); } } }
      }
      return errors;
    }
    function castDoc(model, schema, obj, isNew) {
      const errors = {};
      const out = {};
      for (const k in obj) if (k === '_id' || k === '__v' || k === 'createdAt' || k === 'updatedAt' || schema.paths[k] || Object.keys(schema.paths).some(p => p.startsWith(k + '.')) || !schema.options.strict) out[k] = obj[k];
      for (const p in schema.paths) {
        const def = schema.paths[p], o = def.opts || {}; let v = getPath(out, p);
        if (v === undefined && isNew && o.default !== undefined) { v = typeof o.default === 'function' ? o.default.call(out) : clone(o.default); }
        if (v === undefined) continue;
        try {
          if (def.type === 'Array') { if (!Array.isArray(v)) v = [v]; v = v.map((x, i) => { if (def.item.type === 'Embedded') { const c = castDoc(model, def.item.schema, x || {}, true); if (Object.keys(c.errors).length) Object.assign(errors, c.errors); return Object.assign({ _id: new ObjectId() }, c.out); } return castTo(def.item.type, x, `${p}.${i}`, null); }); }
          else if (def.type === 'Embedded') { const c = castDoc(model, def.schema, v || {}, true); v = c.out; }
          else v = castTo(def.type, v, p, null);
          if (typeof v === 'string') { if (o.trim) v = v.trim(); if (o.lowercase) v = v.toLowerCase(); if (o.uppercase) v = v.toUpperCase(); }
          if (o.set) v = o.set(v);
          setPath(out, p, v);
        } catch (e) { if (e instanceof CastError) { errors[p] = e; e.message = e.message.replace(/ for model "[^"]*"$/, ''); } else throw e; }
      }
      if (out._id !== undefined && !isOid(out._id)) { try { out._id = castTo('ObjectId', out._id, '_id', model); } catch (e) { } }
      return { out, errors };
    }
    function pluralize(n) { const s = n.toLowerCase(); if (/(s|x|z|ch|sh)$/.test(s)) return s + 'es'; if (/[^aeiou]y$/.test(s)) return s.slice(0, -1) + 'ies'; if (s === 'person') return 'people'; if (s === 'child') return 'children'; if (s === 'mouse') return 'mice'; return s + 's'; }
    function waitConn(what) {
      if (conn.readyState === 1) return Promise.resolve();
      return new Promise((res, rej) => { const t = sess.loop.add(() => { const i = waiting.indexOf(w); if (i >= 0) waiting.splice(i, 1); const e = new Error(`Operation \`${what}\` buffering timed out after 10000ms`); e.name = 'MongooseError'; rej(e); }, 10000, [], false); const w = { res: () => { sess.loop.clear(t); res(); } }; waiting.push(w); });
    }
    const models = {};
    function model(name, schema, collName) {
      if (!schema) { if (models[name]) return models[name]; const e = new Error(`Schema hasn't been registered for model "${name}".\nUse mongoose.model(name, schema)`); e.name = 'MissingSchemaError'; throw e; }
      if (models[name]) { const e = new Error(`Cannot overwrite \`${name}\` model once compiled.`); e.name = 'OverwriteModelError'; throw e; }
      if (!(schema instanceof Schema)) schema = new Schema(schema);
      const cname = collName || schema.options.collection || pluralize(name);
      const store = () => storeOf(sess);
      const docs = () => store().coll(conn.name || store().defaultDb, cname);
      const vk = schema.options.versionKey;
      class Model {
        constructor(data = {}, fields, skipCast) {
          const self = this;
          Object.defineProperty(this, '$__', { value: { isNew: true, modified: new Set(), errors: {} }, enumerable: false });
          let c;
          if (skipCast) c = { out: clone(data), errors: {} }; else c = castDoc(name, schema, data, true);
          if (!c.out._id && schema.options._id !== false) c.out._id = new ObjectId();
          Object.defineProperty(this, '_doc', { value: c.out, enumerable: false, writable: true });
          this.$__.errors = c.errors;
          if (!skipCast) Object.keys(data).forEach(k => this.$__.modified.add(k));
          for (const k of Object.keys(schema.paths).map(p => p.split('.')[0]).concat(['_id', vk, 'createdAt', 'updatedAt']).filter(Boolean)) if (!Object.prototype.hasOwnProperty.call(this, k)) Object.defineProperty(this, k, { get() { return self._doc[k]; }, set(v) { self.set(k, v); }, enumerable: true, configurable: true });
          for (const vn in schema.virtuals) Object.defineProperty(this, vn, { get() { return schema.virtuals[vn].get ? schema.virtuals[vn].get.call(self) : undefined; }, set(v) { if (schema.virtuals[vn].set) schema.virtuals[vn].set.call(self, v); }, enumerable: false, configurable: true });
        }
        get id() { return this._doc._id ? String(this._doc._id) : undefined; }
        get isNew() { return this.$__.isNew; } set isNew(v) { this.$__.isNew = v; }
        set(path, v) { if (typeof path === 'object') { for (const k in path) this.set(k, path[k]); return this; } const def = schema.paths[path]; let x = v; if (def && def.type !== 'Array' && def.type !== 'Embedded' && def.type !== 'Mixed') { try { x = castTo(def.type, v, path, null); if (typeof x === 'string') { const o = def.opts || {}; if (o.trim) x = x.trim(); if (o.lowercase) x = x.toLowerCase(); if (o.uppercase) x = x.toUpperCase(); } delete this.$__.errors[path]; } catch (e) { this.$__.errors[path] = e; x = v; } } setPath(this._doc, path, x); this.$__.modified.add(path.split('.')[0]); return this; }
        get(path) { return getPath(this._doc, path); }
        isModified(p) { return p ? this.$__.modified.has(p) : this.$__.modified.size > 0; }
        markModified(p) { this.$__.modified.add(p); }
        validateSync() { const errs = Object.assign({}, this.$__.errors, validateDoc(name, schema, this._doc)); return Object.keys(errs).length ? new ValidationError(name, errs) : undefined; }
        validate() { const e = this.validateSync(); return e ? later(e) : later(undefined); }
        async save(o = {}) {
          await waitConn(`${cname}.${this.$__.isNew ? 'insertOne' : 'updateOne'}()`);
          for (const h of schema.hooks.pre.save || []) { await new Promise((res, rej) => { const r = h.call(this, e => (e ? rej(e) : res())); if (h.length === 0) Promise.resolve(r).then(res, rej); }); }
          const ve = o.validateBeforeSave === false ? null : this.validateSync(); if (ve) return later(ve);
          const now = new Date(sess.clock());
          if (schema.options.timestamps) { if (this.$__.isNew) { this._doc.createdAt = now; } this._doc.updatedAt = now; }
          const arr = docs();
          if (this.$__.isNew) { if (vk) this._doc[vk] = 0; uniqueCheck(this._doc, null); arr.push(clone(this._doc)); this.$__.isNew = false; }
          else { const i = arr.findIndex(d => eq(d._id, this._doc._id)); if (i < 0) { const e = new Error(`No document found for query "{ _id: new ObjectId('${this._doc._id}') }" on model "${name}"`); e.name = 'DocumentNotFoundError'; return later(e); } uniqueCheck(this._doc, arr[i]); if (vk && this.$__.modified.size) this._doc[vk] = (arr[i][vk] || 0) + (Object.keys(this._doc).some(k => Array.isArray(this._doc[k]) && this.$__.modified.has(k)) ? 1 : 0); arr[i] = clone(this._doc); }
          this.$__.modified.clear();
          for (const h of schema.hooks.post.save || []) h.call(this, this);
          return later(this);
        }
        async deleteOne() { await waitConn(`${cname}.deleteOne()`); const arr = docs(); const i = arr.findIndex(d => eq(d._id, this._doc._id)); if (i >= 0) arr.splice(i, 1); return later({ acknowledged: true, deletedCount: i >= 0 ? 1 : 0 }); }
        toObject(o = {}) { const x = clone(this._doc); if (o.virtuals) for (const vn in schema.virtuals) if (schema.virtuals[vn].get) x[vn] = schema.virtuals[vn].get.call(this); hidePaths(x); return x; }
        toJSON(o) { const tj = schema.options.toJSON || {}; let x = this.toObject({ virtuals: tj.virtuals }); if (tj.virtuals) x.id = this.id; if (tj.transform) { const r = tj.transform(this, x, tj); if (r !== undefined) x = r; } return x; }
        populate(path) { return Query.prototype._populateDocs.call({ model: M, _pop: [].concat(path).map(p => (typeof p === 'string' ? { path: p } : p)) }, [this]).then(() => this); }
        equals(d) { return d && eq(d._id, this._doc._id); }
        [KR.INSPECT]() { return this.toObject(); }
      }
      function hidePaths(x) { for (const p in schema.paths) if (schema.paths[p].opts && schema.paths[p].opts.select === false) { } }
      function uniqueCheck(doc, except) { for (const p in schema.paths) { const o = schema.paths[p].opts || {}; if (!o.unique) continue; const v = getPath(doc, p); if (v === undefined || v === null) continue; if (docs().some(d => d !== except && !eq(d._id, doc._id) && eq(getPath(d, p), v))) throw mongoErr(`E11000 duplicate key error collection: ${conn.name || 'test'}.${cname} index: ${p}_1 dup key: { ${p}: ${JSON.stringify(v)} }`, 11000); } }
      const M = Model;
      Object.defineProperty(M, 'name', { value: name });
      M.modelName = name; M.schema = schema; M.collection = { name: cname, collectionName: cname };
      M.db = conn; M.base = mg;
      const hyd = d => { const m = new M(d, null, true); m.$__.isNew = false; m.$__.modified.clear(); return m; };
      M.hydrate = hyd;
      function castFilter(f) {
        if (!f || typeof f !== 'object') return f || {};
        const out = {};
        for (const k in f) {
          const v = f[k];
          if (k === '$or' || k === '$and' || k === '$nor') { out[k] = v.map(castFilter); continue; }
          const def = k === '_id' ? { type: 'ObjectId' } : schema.paths[k];
          if (!def || def.type === 'Mixed') { out[k] = v; continue; }
          const tn = def.type === 'Array' ? def.item.type : def.type;
          const cv = x => (x instanceof RegExp ? x : castTo(tn, x, k, name));
          if (v && typeof v === 'object' && !isOid(v) && !(v instanceof Date) && !(v instanceof RegExp) && !Array.isArray(v) && Object.keys(v).some(x => x[0] === '$')) { const o = {}; for (const op in v) o[op] = ['$in', '$nin', '$all'].includes(op) ? v[op].map(cv) : ['$exists', '$size', '$options', '$regex', '$elemMatch', '$not', '$type'].includes(op) ? v[op] : cv(v[op]); out[k] = o; }
          else out[k] = Array.isArray(v) && tn !== 'Array' ? { $in: v.map(cv) } : cv(v);
        }
        return out;
      }
      function castUpdate(u, runValidators) {
        let up = u || {};
        if (!Object.keys(up).some(k => k[0] === '$')) up = { $set: up };
        else { const plain = {}; const ops = {}; for (const k in up) (k[0] === '$' ? ops : plain)[k] = up[k]; up = Object.assign({}, ops); if (Object.keys(plain).length) up.$set = Object.assign({}, up.$set || {}, plain); }
        if (up.$set) { const c = {}; for (const k in up.$set) { const def = schema.paths[k]; let v = up.$set[k]; if (def && def.type !== 'Array' && def.type !== 'Mixed' && def.type !== 'Embedded') { v = castTo(def.type, v, k, name); if (typeof v === 'string') { if (def.opts.trim) v = v.trim(); if (def.opts.lowercase) v = v.toLowerCase(); } } if (k === '_id') continue; c[k] = v; } up.$set = c; }
        if (up.$inc) for (const k in up.$inc) up.$inc[k] = castTo('Number', up.$inc[k], k, name);
        if (schema.options.timestamps) { up.$set = Object.assign({}, up.$set || {}, { updatedAt: new Date(sess.clock()) }); }
        return up;
      }
      class Query {
        constructor(op, filter, extra) { this.op = op; this.filter = filter; this.extra = extra || {}; this._sort = null; this._limit = 0; this._skip = 0; this._proj = null; this._lean = false; this._pop = []; this.model = M; }
        sort(s) { this._sort = s; return this; } limit(n) { this._limit = n; return this; } skip(n) { this._skip = n; return this; }
        select(p) { this._proj = p; return this; } lean() { this._lean = true; return this; } populate(p, sel) { [].concat(p).forEach(x => this._pop.push(typeof x === 'string' ? { path: x, select: sel } : x)); return this; }
        where(k, v) { this.filter = Object.assign({}, this.filter, typeof k === 'object' ? k : v !== undefined ? { [k]: v } : {}); this._w = k; return this; }
        equals(v) { this.filter[this._w] = v; return this; } gt(v) { this.filter[this._w] = Object.assign({}, this.filter[this._w], { $gt: v }); return this; } lt(v) { this.filter[this._w] = Object.assign({}, this.filter[this._w], { $lt: v }); return this; }
        countDocuments() { this.op = 'count'; return this; } exec() { return this.then(); } catch(f) { return this.then(undefined, f); } finally(f) { return this.then().finally(f); }
        then(res, rej) { if (!this._p) this._p = this._run(); return this._p.then(res, rej); }
        async _run() {
          await waitConn(`${cname}.${{ find: 'find', findOne: 'findOne', count: 'countDocuments', upd: 'findOneAndUpdate', del: 'findOneAndDelete' }[this.op] || this.op}()`);
          let f; try { f = castFilter(this.filter); } catch (e) { return later(e); }
          const arr = docs(); let r;
          try {
            switch (this.op) {
              case 'find': { let d = arr.filter(x => matches(x, f)); d = sortDocs(d, this._sort); if (this._skip) d = d.slice(this._skip); if (this._limit) d = d.slice(0, this._limit); d = d.map(x => project(clone(x), this._proj)); r = this._lean ? d : d.map(hyd); await this._populateDocs(r); break; }
              case 'findOne': { let d = sortDocs(arr.filter(x => matches(x, f)), this._sort)[0]; d = d ? project(clone(d), this._proj) : null; r = d ? (this._lean ? d : hyd(d)) : null; if (r) await this._populateDocs([r]); break; }
              case 'count': r = arr.filter(x => matches(x, f)).length; break;
              case 'exists': { const d = arr.find(x => matches(x, f)); r = d ? { _id: d._id } : null; break; }
              case 'distinct': r = [...new Set(arr.filter(x => matches(x, f)).map(x => getPath(x, this.extra.field)).flat().map(x => (isOid(x) ? x.hex : x)))]; break;
              case 'upd': case 'updOne': case 'updMany': {
                const o = this.extra.opts || {}; const up = castUpdate(this.extra.update, o.runValidators);
                const list = this.op === 'updMany' ? arr.filter(x => matches(x, f)) : [sortDocs(arr.filter(x => matches(x, f)), this._sort)[0]].filter(Boolean);
                let before = null, mod = 0;
                for (const d of list) {
                  const tmp = clone(d); applyUpdate(tmp, up);
                  if (o.runValidators) { const ve = validateDoc(name, schema, tmp, Object.keys(up.$set || {}).concat(Object.keys(up.$inc || {}))); if (Object.keys(ve).length) throw new ValidationError(name.replace(/^/, ''), ve); }
                  uniqueCheck(tmp, d);
                  if (this.op === 'upd') before = clone(d);
                  const chg = JSON.stringify(tmp) !== JSON.stringify(d); if (chg) mod++;
                  Object.keys(d).forEach(k => delete d[k]); Object.assign(d, tmp);
                }
                let upId = null;
                if (!list.length && o.upsert) { const nd = { _id: new ObjectId() }; for (const k in f) if (k[0] !== '$' && (typeof f[k] !== 'object' || isOid(f[k]))) nd[k] = f[k]; applyUpdate(nd, up, true); if (vk) nd[vk] = 0; arr.push(nd); upId = nd._id; if (this.op === 'upd') { r = o.new || o.returnDocument === 'after' ? hyd(clone(nd)) : null; break; } }
                if (this.op === 'upd') { const d = list[0]; r = d ? (o.new || o.returnDocument === 'after' ? clone(d) : before) : null; if (r && o.projection) r = project(r, o.projection); if (r && !this._lean && !o.lean) r = hyd(r); }
                else r = { acknowledged: true, modifiedCount: mod, upsertedId: upId, upsertedCount: upId ? 1 : 0, matchedCount: list.length };
                break;
              }
              case 'del': { const i = arr.findIndex(x => matches(x, f)); r = i >= 0 ? arr.splice(i, 1)[0] : null; if (r && !this._lean) r = hyd(r); break; }
              case 'delOne': { const i = arr.findIndex(x => matches(x, f)); if (i >= 0) arr.splice(i, 1); r = { acknowledged: true, deletedCount: i >= 0 ? 1 : 0 }; break; }
              case 'delMany': { const keep = arr.filter(x => !matches(x, f)); const n = arr.length - keep.length; arr.length = 0; arr.push(...keep); r = { acknowledged: true, deletedCount: n }; break; }
            }
          } catch (e) { return later(e); }
          return later(r);
        }
        async _populateDocs(list) {
          for (const pp of this._pop || []) {
            const def = schema.paths[pp.path]; if (!def) continue;
            const ref = (def.opts && def.opts.ref) || (def.item && def.item.opts && def.item.opts.ref); const RM = models[ref]; if (!RM) { const e = new Error(`Schema hasn't been registered for model "${ref}".\nUse mongoose.model(name, schema)`); e.name = 'MissingSchemaError'; throw e; }
            const rdocs = storeOf(sess).coll(conn.name || storeOf(sess).defaultDb, RM.collection.name);
            const look = id => { const d = rdocs.find(x => eq(x._id, id)); if (!d) return null; const pr = project(clone(d), pp.select); return this._lean ? pr : RM.hydrate(pr); };
            for (const doc of list) { const tgt = doc._doc || doc; const v = getPath(tgt, pp.path); if (v === undefined || v === null) continue; setPath(tgt, pp.path, Array.isArray(v) ? v.map(look).filter(Boolean) : look(v)); }
          }
        }
      }
      M.find = (f, proj, o = {}) => { const q = new Query('find', f); if (proj) q.select(proj); if (o.sort) q.sort(o.sort); if (o.limit) q.limit(o.limit); if (o.skip) q.skip(o.skip); return q; };
      M.findOne = (f, proj) => { const q = new Query('findOne', f); if (proj) q.select(proj); return q; };
      M.findById = (id, proj) => { if (id === undefined) return M.findOne({ _id: null }); const q = new Query('findOne', { _id: id }); if (proj) q.select(proj); return q; };
      M.countDocuments = f => new Query('count', f);
      M.estimatedDocumentCount = () => new Query('count', {});
      M.exists = f => new Query('exists', f);
      M.distinct = (field, f) => new Query('distinct', f, { field });
      M.findOneAndUpdate = (f, u, o) => new Query('upd', f, { update: u, opts: o });
      M.findByIdAndUpdate = (id, u, o) => new Query('upd', { _id: id }, { update: u, opts: o });
      M.updateOne = (f, u, o) => new Query('updOne', f, { update: u, opts: o });
      M.updateMany = (f, u, o) => new Query('updMany', f, { update: u, opts: o });
      M.findOneAndDelete = f => new Query('del', f);
      M.findByIdAndDelete = id => new Query('del', { _id: id });
      M.deleteOne = f => new Query('delOne', f);
      M.deleteMany = f => new Query('delMany', f || {});
      M.create = async (d, ...more) => { if (more.length) d = [d, ...more]; if (Array.isArray(d)) { const out = []; for (const x of d) out.push(await new M(x).save()); return out; } return new M(d).save(); };
      M.insertMany = async ds => { const out = []; for (const x of ds) out.push(await new M(x).save()); return out; };
      M.aggregate = p => { const st = (p || []).map(s => (s.$lookup ? Object.assign({}, s, { _db: n => storeOf(sess).coll(conn.name || storeOf(sess).defaultDb, n) }) : s)); const q = { then: (a, b) => waitConn(`${cname}.aggregate()`).then(() => later(aggregate(docs(), st))).then(a, b), exec() { return q.then(); } }; return q; };
      M.where = (k, v) => new Query('find', {}).where(k, v);
      M.syncIndexes = () => later([]); M.createIndexes = () => later(undefined); M.init = () => later(M);
      M.validate = d => { const e = new M(d).validateSync(); return e ? later(e) : later(undefined); };
      Object.assign(M.prototype, schema.methods);
      for (const s in schema.statics) M[s] = schema.statics[s];
      models[name] = M; conn.models[name] = M;
      return M;
    }
    const mg = {
      Schema, model, models, connection: conn, Types: { ObjectId }, ObjectId, isValidObjectId: v => ObjectId.isValid(v), isObjectIdOrHexString: v => ObjectId.isValid(v),
      Error: { ValidationError, CastError, ValidatorError }, set() { return mg; }, get() { }, version: '8.8.1', STATES: { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' },
      connect(uri, o) {
        let info; try { info = parseUri(uri, sess); } catch (e) { return later(e); }
        conn.readyState = 2;
        connecting = later(null, 5).then(() => {
          const e = connectCheck(info, sess);
          if (e) { conn.readyState = 0; conn.emit('error', e); throw e; }
          conn.readyState = 1; conn.name = info.db; conn.host = info.host; storeOf(sess).lastDb = info.db; storeOf(sess).defaultDb = storeOf(sess).defaultDb || info.db;
          if (storeOf(sess).dbs[storeOf(sess).defaultDb] && !storeOf(sess).dbs[info.db] && sess.o.seedAnyDb !== false) { storeOf(sess).dbs[info.db] = storeOf(sess).dbs[storeOf(sess).defaultDb]; }
          conn.emit('connected'); conn.emit('open');
          waiting.splice(0).forEach(w => w.res());
          return mg;
        });
        return connecting;
      },
      disconnect() { conn.readyState = 0; conn.emit('disconnected'); return later(undefined); },
      createConnection(uri) { mg.connect(uri); return conn; },
      plugin() { return mg; }
    };
    conn.close = () => mg.disconnect();
    conn.asPromise = () => connecting || later(conn);
    Object.defineProperty(conn, 'db', { get: () => ({ databaseName: conn.name, collection: n => ({ find: () => ({ toArray: () => later(storeOf(sess).coll(conn.name, n).map(clone)) }) }) }) });
    mg.default = mg; mg.mongoose = mg;
    return mg;
  });
})(typeof window !== 'undefined' ? window : globalThis);
