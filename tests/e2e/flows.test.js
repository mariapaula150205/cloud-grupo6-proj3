const { test } = require('node:test');
const assert = require('node:assert/strict');
const { request, registerAndLogin, wod } = require('../helpers/http');
const base = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';

test('E2E: cadastro, login, treino e consulta de historico pelo gateway', async () => {
  const { user, token } = await registerAndLogin(base);
  const created = await request(base, '/api/wods', { method: 'POST', token, body: wod, status: 201 });
  const history = await request(base, `/api/users/${user.id}/history`, { token });
  assert.ok(history.wods.some(item => item.id === created.id && item.title === wod.title));
  await request(base, `/api/users/${user.id}/history`, { status: 401 });
});

test('E2E: treino, exercicios, recorde e historico pelo gateway', async () => {
  const { user, token } = await registerAndLogin(base);
  const created = await request(base, '/api/wods', { method: 'POST', token, body: wod, status: 201 });
  const entry = { exerciseName: 'Squat', weight: 40, reps: 5, sets: 3, date: '2026-12-01', wodId: created.id };
  const first = await request(base, '/api/exercise-entries', { method: 'POST', token, body: entry, status: 201 });
  const best = await request(base, '/api/exercise-entries', { method: 'POST', token, body: { ...entry, weight: 60 }, status: 201 });
  const lower = await request(base, '/api/exercise-entries', { method: 'POST', token, body: { ...entry, weight: 50 }, status: 201 });
  assert.equal(first.isPR, true);
  assert.equal(best.isPR, true);
  assert.equal(lower.isPR, false);
  const history = await request(base, `/api/users/${user.id}/history`, { token });
  assert.ok(history.exerciseEntries.some(item => item.id === best.id && Number(item.weight) === 60 && Number(item.is_pr) === 1));
  assert.ok(history.exerciseEntries.some(item => item.id === lower.id && Number(item.is_pr) === 0));
});
