const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
async function request(base, path, { method = 'GET', body, token, status = 200 } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${base}${path}`, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const text = await response.text();
  assert.equal(response.status, status, `${method} ${path}: ${text}`);
  return JSON.parse(text);
}
function newUser() {
  return { name: 'Atleta teste', email: `${randomUUID()}@example.com`, password: 'test-password-123' };
}
async function registerAndLogin(base) {
  const data = newUser();
  const user = await request(base, '/api/users', { method: 'POST', body: data, status: 201 });
  const session = await request(base, '/api/auth/login', { method: 'POST', body: { email: data.email, password: data.password } });
  assert.equal(session.user.id, user.id);
  assert.ok(session.token);
  return { user, token: session.token, data };
}
const wod = { title: 'Treino CI', type: 'AMRAP', focus: 'Forca', description: 'Treino de teste', date: '2026-12-01' };
module.exports = { request, newUser, registerAndLogin, wod };
