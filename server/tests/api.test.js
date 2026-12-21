import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';
let mongo;
let token;

async function signUp(username) {
  const body = { username, password: 'secret123' };
  await request(app).post('/api/auth/register').send(body).expect(201);
  const res = await request(app).post('/api/auth/login').send(body).expect(200);
  return res.body.token;
}

function client() {
  const agent = request.agent(app);
  agent.set('Authorization', `Bearer ${token}`);
  return agent;
}
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await mongoose.model('User').init();
  token = await signUp('usera');
});
after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('create, list and delete an expense', async () => {
  const made = await client().post('/api/expenses').send({ title: 'Lunch', amount: 90 }).expect(201);
  const list = await client().get('/api/expenses').expect(200);
  assert.equal(list.body.length, 1);
  await client().delete(`/api/expenses/${made.body._id}`).expect(204);
});

test('rejects bad input and missing token', async () => {
  await client().post('/api/expenses').send({ title: 'x', amount: -1 }).expect(400);
  await request(app).get('/api/expenses').expect(401);
});

test('supports income and transaction editing', async () => {
  const made = await client().post('/api/expenses').send({
    title: 'Salary',
    amount: 50000,
    category: 'Salary',
    type: 'income',
  }).expect(201);
  assert.equal(made.body.type, 'income');
  const edited = await client().patch(`/api/expenses/${made.body._id}`).send({
    title: 'Monthly salary',
    amount: 52000,
  }).expect(200);
  assert.equal(edited.body.title, 'Monthly salary');
  assert.equal(edited.body.amount, 52000);
  await client().delete(`/api/expenses/${made.body._id}`).expect(204);
});

test('stores monthly budgets per user', async () => {
  await client().put('/api/budgets/2026-12').send({ amount: 18000 }).expect(200);
  const mine = await client().get('/api/budgets/2026-12').expect(200);
  assert.equal(mine.body.amount, 18000);
  await request(app).get('/api/budgets/2026-12').expect(401);
});

test('saves profile preferences', async () => {
  await client().patch('/api/profile').send({ darkMode: true }).expect(200);
  const profile = await client().get('/api/profile').expect(200);
  assert.equal(profile.body.darkMode, true);
});
