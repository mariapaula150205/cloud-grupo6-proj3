const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mysql = require('../../app-server/node_modules/mysql2/promise');
const { request, newUser, registerAndLogin } = require('../helpers/http');
const base = process.env.INTEGRATION_BASE_URL || 'http://127.0.0.1:4000';
let db;
before(async () => {
  db = await mysql.createConnection({ host: '127.0.0.1', port: 3307, user: 'crossfit_app', password: 'local-app-only', database: 'crossfit_tracker' });
});
after(async () => { if (db) await db.end(); });

test('cadastro persiste usuario e hash no MySQL', async () => {
  const data = newUser();
  const user = await request(base, '/api/users', { method: 'POST', body: data, status: 201 });
  const [rows] = await db.execute('SELECT * FROM users WHERE id = ?', [user.id]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].email, data.email);
  assert.equal(rows[0].name, data.name);
  assert.ok(rows[0].password_hash);
  assert.notEqual(rows[0].password_hash, data.password);
});

test('login consulta usuario persistido e rejeita senha incorreta', async () => {
  const { user, token, data } = await registerAndLogin(base);
  const [rows] = await db.execute('SELECT id FROM users WHERE email = ?', [data.email]);
  assert.equal(rows[0].id, user.id);
  assert.ok(token);
  await request(base, '/api/auth/login', { method: 'POST', body: { email: data.email, password: 'incorrect' }, status: 401 });
});

test('exercicio atualiza recorde pessoal no MySQL', async () => {
  const { user, token } = await registerAndLogin(base);
  const entry = { exerciseName: 'Deadlift', weight: 60, reps: 3, sets: 2, date: '2026-12-01' };
  const first = await request(base, '/api/exercise-entries', { method: 'POST', token, body: entry, status: 201 });
  const higher = await request(base, '/api/exercise-entries', { method: 'POST', token, body: { ...entry, weight: 80 }, status: 201 });
  assert.equal(first.isPR, true);
  assert.equal(higher.isPR, true);
  const [rows] = await db.execute('SELECT best_weight FROM personal_records WHERE user_id = ? AND exercise_name = ?', [user.id, entry.exerciseName]);
  assert.equal(rows.length, 1);
  assert.equal(Number(rows[0].best_weight), 80);
  const [entries] = await db.execute('SELECT id FROM exercise_entries WHERE user_id = ?', [user.id]);
  assert.equal(entries.length, 2);
});
