process.env.JWT_SECRET = 'test-secret';

const test = require('node:test');
const assert = require('node:assert');
const { generateClientCredentials, hashPassword, comparePassword } = require('../src/utils/crypto');
const { signAccessToken, verifyAccessToken } = require('../src/utils/token');

test('generateClientCredentials produces random values', async () => {
  const first = generateClientCredentials();
  const second = generateClientCredentials();

  assert.strictEqual(typeof first.clientToken, 'string');
  assert.strictEqual(typeof first.clientSecret, 'string');
  assert.notStrictEqual(first.clientToken, second.clientToken);
  assert.notStrictEqual(first.clientSecret, second.clientSecret);
});

test('hashPassword and comparePassword succeed', async () => {
  const hash = await hashPassword('secret');
  assert.ok(hash.startsWith('$2'));
  const matches = await comparePassword('secret', hash);
  assert.strictEqual(matches, true);
});

test('JWT utils sign and verify payload', () => {
  const token = signAccessToken({ sub: 123, role: 'admin' });
  const payload = verifyAccessToken(token);
  assert.strictEqual(payload.sub, 123);
  assert.strictEqual(payload.role, 'admin');
});
