'use strict';

const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');
const { createApp, createDatabase } = require('../src/server');

let server;
let db;
let baseUrl;
let token;

before(async () => {
  db = createDatabase(':memory:');
  server = createApp(db).listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  db.close();
});

test('health endpoint and seeded login work locally', async () => {
  assert.equal(
    db.prepare('SELECT balance_cents FROM users WHERE id = 1').get().balance_cents,
    125000
  );
  const health = await fetch(`${baseUrl}/api/health`);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const login = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'alice@example.test', password: 'student123' })
  });
  assert.equal(login.status, 200);
  const body = await login.json();
  assert.equal(body.user.role, 'student');
  assert.ok(body.token);
  token = body.token;
});

test('authenticated student search and payment lookup return seeded records', async () => {
  const headers = { authorization: `Bearer ${token}` };
  const students = await fetch(`${baseUrl}/api/students?name=Alice`, { headers });
  assert.equal(students.status, 200);
  assert.equal((await students.json()).length, 1);

  const payment = await fetch(`${baseUrl}/api/payments/1001`, { headers });
  assert.equal(payment.status, 200);
  assert.equal((await payment.json()).amount_cents, 250000);
});

test('unauthenticated payment lookup is rejected', async () => {
  const response = await fetch(`${baseUrl}/api/payments/1001`);
  assert.equal(response.status, 401);
});

test('profile update, receipt, refund, and CSV export routes respond', async () => {
  const bursarLogin = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'casey@example.test', password: 'bursar123' })
  });
  const bursar = await bursarLogin.json();
  const headers = {
    authorization: `Bearer ${bursar.token}`,
    'content-type': 'application/json'
  };

  const profile = await fetch(`${baseUrl}/api/students/1/profile`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({ display_name: 'Alice Student' })
  });
  assert.equal(profile.status, 200);

  const receipt = await fetch(`${baseUrl}/api/payments/1002/receipt`, { headers });
  assert.equal(receipt.status, 200);
  assert.match(await receipt.text(), /Tuition receipt/);

  const refund = await fetch(`${baseUrl}/api/payments/1002/refund`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ amountCents: 500 })
  });
  assert.equal(refund.status, 200);

  const csv = await fetch(`${baseUrl}/api/export.csv`, { headers });
  assert.equal(csv.status, 200);
  assert.match(await csv.text(), /payment_id,student/);
});

test('password reset and confirmation work for a seeded account', async () => {
  const reset = await fetch(`${baseUrl}/api/password-reset`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'bob@example.test' })
  });
  const { token: resetToken } = await reset.json();
  assert.match(resetToken, /^\d{6}$/);

  const confirmation = await fetch(`${baseUrl}/api/password-reset/confirm`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: 'bob@example.test',
      token: resetToken,
      password: 'updated123'
    })
  });
  assert.equal(confirmation.status, 200);

  const login = await fetch(`${baseUrl}/api/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'bob@example.test', password: 'updated123' })
  });
  assert.equal(login.status, 200);
});
