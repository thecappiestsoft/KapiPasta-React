// Loads KapiReact (the same files the browser uses) into Node.
const path = require('path');
for (const f of ['transpile.js', 'inspect.js', 'dom.js', 'react.js', 'run.js', 'libs.js', 'mongo.js', 'next.js', 'tscheck.js']) {
  const p = path.join(__dirname, '..', 'js', 'kr', f);
  try { require.resolve(p); } catch (e) { continue; }
  require(p);
}
module.exports = globalThis.KR;
