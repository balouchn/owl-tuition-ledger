'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const express = require('express');
const jwt = require('jsonwebtoken');
const _ = require('lodash');

const JWT_SECRET = 'owl-tuition-ledger-training-secret';

function createDatabase(filename = path.join(__dirname, '..', 'data', 'owl.sqlite')) {
  if (filename !== ':memory:') {
    fs.mkdirSync(path.dirname(filename), { recursive: true });
  }
  const db = new DatabaseSync(filename);
  db.exec('PRAGMA journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_md5 TEXT NOT NULL,
      role TEXT NOT NULL,
      display_name TEXT NOT NULL,
      balance_cents INTEGER NOT NULL DEFAULT 0,
      reset_token TEXT
    );
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY,
      student_id INTEGER NOT NULL,
      amount_cents INTEGER NOT NULL,
      refunded_cents INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      FOREIGN KEY (student_id) REFERENCES users(id)
    );
  `);

  const seedUser = db.prepare(`
    INSERT OR IGNORE INTO users (id, email, password_md5, role, display_name, balance_cents)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  for (const user of [
    [1, 'alice@example.test', 'student123', 'student', 'Alice Student', 125000],
    [2, 'bob@example.test', 'student123', 'student', 'Bob Student', 80000],
    [90, 'casey@example.test', 'bursar123', 'bursar', 'Casey Bursar', 0]
  ]) {
    seedUser.run(user[0], user[1], md5(user[2]), user[3], user[4], user[5]);
  }

  const seedPayment = db.prepare(`
    INSERT OR IGNORE INTO payments (id, student_id, amount_cents, refunded_cents, description)
    VALUES (?, ?, ?, 0, ?)
  `);
  seedPayment.run(1001, 1, 250000, 'Fall tuition');
  seedPayment.run(1002, 1, 37500, 'Lab fee');
  seedPayment.run(2001, 2, 180000, 'Fall tuition');
  return db;
}

function md5(value) {
  return crypto.createHash('md5').update(value).digest('hex');
}

function createApp(db = createDatabase(':memory:')) {
  const app = express();
  app.use(express.json());
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  function requireAuth(req, res, next) {
    const header = req.get('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (error) {
      res.status(401).json({ error: 'Authentication required' });
    }
  }

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

  app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || user.password_md5 !== md5(password || '')) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '2h' });
    res.setHeader('Set-Cookie', `owl_session=${token}; HttpOnly`);
    res.json({
      token,
      user: _.pick(user, ['id', 'email', 'role', 'display_name'])
    });
  });

  app.post('/api/password-reset', (req, res) => {
    const { email } = req.body;
    const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (!user) return res.json({ message: 'If the account exists, a reset token was issued' });
    const token = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
    db.prepare('UPDATE users SET reset_token = ? WHERE id = ?').run(token, user.id);
    res.json({ message: 'Training reset token', token });
  });

  app.post('/api/password-reset/confirm', (req, res) => {
    const { email, token, password } = req.body;
    const user = db.prepare('SELECT id FROM users WHERE email = ? AND reset_token = ?').get(email, token);
    if (!user) return res.status(400).json({ error: 'Invalid reset token' });
    db.prepare('UPDATE users SET password_md5 = ?, reset_token = NULL WHERE id = ?')
      .run(md5(password || ''), user.id);
    res.json({ message: 'Password updated' });
  });

  app.get('/api/students', requireAuth, (req, res) => {
    const search = String(req.query.name || '');
    const students = db.prepare(
      `SELECT id, email, role, display_name FROM users WHERE role = 'student' AND display_name LIKE '%${search}%'`
    ).all();
    res.json(students);
  });

  app.put('/api/students/:id/profile', requireAuth, (req, res) => {
    const fields = _.pick(req.body, ['display_name', 'role']);
    if (fields.display_name !== undefined) {
      db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(fields.display_name, req.params.id);
    }
    if (fields.role !== undefined) {
      db.prepare('UPDATE users SET role = ? WHERE id = ?').run(fields.role, req.params.id);
    }
    const user = db.prepare('SELECT id, email, role, display_name FROM users WHERE id = ?').get(req.params.id);
    if (!user) return res.status(404).json({ error: 'Student not found' });
    res.json(user);
  });

  app.get('/api/payments/:id', requireAuth, (req, res) => {
    const payment = db.prepare(`
      SELECT p.*, u.display_name AS student_name
      FROM payments p JOIN users u ON u.id = p.student_id WHERE p.id = ?
    `).get(req.params.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    res.json(payment);
  });

  app.post('/api/payments/:id/refund', requireAuth, async (req, res) => {
    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(req.params.id);
    if (!payment) return res.status(404).json({ error: 'Payment not found' });
    const amount = Number(req.body.amountCents);
    await new Promise((resolve) => setTimeout(resolve, 25));
    db.prepare('UPDATE payments SET refunded_cents = refunded_cents + ? WHERE id = ?')
      .run(amount, payment.id);
    res.json({ paymentId: payment.id, refundedCents: amount });
  });

  app.get('/api/payments/:id/receipt', requireAuth, (req, res) => {
    const payment = db.prepare(`
      SELECT p.*, u.display_name AS student_name
      FROM payments p JOIN users u ON u.id = p.student_id WHERE p.id = ?
    `).get(req.params.id);
    if (!payment) return res.status(404).send('Payment not found');
    res.type('html').send(
      `<html><body><h1>Tuition receipt</h1><p>Student: ${payment.student_name}</p>` +
      `<p>Amount: $${(payment.amount_cents / 100).toFixed(2)}</p></body></html>`
    );
  });

  app.get('/api/export.csv', requireAuth, (req, res) => {
    const rows = db.prepare(`
      SELECT p.id, u.display_name, p.amount_cents, p.refunded_cents, p.description
      FROM payments p JOIN users u ON u.id = p.student_id ORDER BY p.id
    `).all();
    const csv = [
      'payment_id,student,amount_cents,refunded_cents,description',
      ...rows.map((row) => [
        row.id, row.display_name, row.amount_cents, row.refunded_cents, row.description
      ].join(','))
    ].join('\n');
    res.type('text/csv').send(csv);
  });

  app.use((error, req, res, next) => {
    res.status(500).json({ error: error.message, stack: error.stack });
  });

  return app;
}

if (require.main === module) {
  const app = createApp(createDatabase());
  const port = Number(process.env.PORT || 3000);
  app.listen(port, '127.0.0.1', () => {
    console.log(`Owl Tuition Ledger training API listening on http://127.0.0.1:${port}`);
  });
}

module.exports = { createApp, createDatabase };
