const { test } = require('node:test');
const assert = require('node:assert/strict');
const { isNonEmptyString, isValidEmail, isPositiveNumber, isValidDate } = require('../../app-server/utils/validate');

test('aceita texto preenchido', () => {
  assert.equal(isNonEmptyString('Treino'), true);
  assert.equal(isNonEmptyString(' Treino '), true);
});
test('rejeita texto vazio, espacos e tipos incorretos', () => {
  assert.equal(isNonEmptyString('   '), false);
  assert.equal(isNonEmptyString(''), false);
  assert.equal(isNonEmptyString(null), false);
});
test('aceita email valido', () => {
  assert.equal(isValidEmail('atleta@example.com'), true);
});
test('rejeita email invalido', () => {
  assert.equal(isValidEmail('atleta@'), false);
  assert.equal(isValidEmail('atleta example.com'), false);
});
test('aceita peso positivo', () => {
  assert.equal(isPositiveNumber(42.5), true);
});
test('rejeita peso zero, negativo ou nao numerico', () => {
  assert.equal(isPositiveNumber(0), false);
  assert.equal(isPositiveNumber(-10), false);
  assert.equal(isPositiveNumber('10'), false);
  assert.equal(isPositiveNumber(NaN), false);
});
test('valida formato da data YYYY-MM-DD', () => {
  assert.equal(isValidDate('2026-12-01'), true);
  assert.equal(isValidDate('01/12/2026'), false);
  assert.equal(isValidDate(null), false);
});
