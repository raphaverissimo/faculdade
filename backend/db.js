const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'database', 'ecommerce.db');
const SCHEMA  = path.join(__dirname, '..', 'database', 'schema.sql');

let db = null;
let _ready = false;
let _callbacks = [];
let _inTx = false;

function save() {
  if (_inTx) return;
  fs.writeFileSync(DB_FILE, Buffer.from(db.export()));
}

async function init() {
  const SQL = await initSqlJs();
  db = fs.existsSync(DB_FILE)
    ? new SQL.Database(fs.readFileSync(DB_FILE))
    : new SQL.Database();
  db.run(fs.readFileSync(SCHEMA, 'utf8'));
  save();
  _ready = true;
  _callbacks.forEach(fn => fn());
}

init().catch(e => { console.error('Banco falhou:', e); process.exit(1); });

function onReady(fn) { _ready ? fn() : _callbacks.push(fn); }

// ── helpers ────────────────────────────────────────────────────────────────
function bindParams(params) {
  // sql.js quer array ou objeto; flatten se vier como args spread
  if (params.length === 1 && Array.isArray(params[0])) return params[0];
  return params;
}

function prepare(sql) {
  return {
    get(...args)  { return _get(sql, bindParams(args)); },
    all(...args)  { return _all(sql, bindParams(args)); },
    run(...args)  { return _run(sql, bindParams(args)); },
  };
}

function _get(sql, params) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const row = stmt.step() ? stmt.getAsObject() : undefined;
  stmt.free();
  return row;
}

function _all(sql, params) {
  const rows = [];
  const stmt = db.prepare(sql);
  stmt.bind(params);
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

function _run(sql, params) {
  db.run(sql, params);
  const id      = db.exec('SELECT last_insert_rowid()')[0]?.values[0][0] ?? 0;
  const changes = db.exec('SELECT changes()')[0]?.values[0][0] ?? 0;
  save();
  return { lastInsertRowid: id, changes };
}

function exec(sql) { db.exec(sql); save(); }

function transaction(fn) {
  return function() {
    _inTx = true;
    db.run('BEGIN');
    try {
      const result = fn();
      db.run('COMMIT');
      _inTx = false;
      save();
      return result;
    } catch (e) {
      db.run('ROLLBACK');
      _inTx = false;
      throw e;
    }
  };
}

module.exports = { prepare, exec, transaction, onReady };
