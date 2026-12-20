const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Expense = require('../models/Expense');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
beforeEach(() => Expense.deleteMany({}));

const valid = { title: 'Lunch', amount: 12.5, category: 'Food', date: '2026-12-05' };

describe('POST /api/expenses', () => {
  it('creates an expense', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Lunch');
  });
  it.each([
    [{ ...valid, title: '' }, 'title'],
    [{ ...valid, amount: -5 }, 'amount'],
    [{ ...valid, amount: 'abc' }, 'amount'],
    [{ ...valid, category: 'Gold' }, 'category'],
  ])('rejects invalid input %#', async (body, field) => {
    const res = await request(app).post('/api/expenses').send(body);
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body)).toContain(field);
  });
  it('rejects malformed JSON', async () => {
    const res = await request(app).post('/api/expenses').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('read, update, delete', () => {
  it('filters by month and category', async () => {
    await Expense.create([valid, { ...valid, date: '2026-11-05' }, { ...valid, category: 'Leisure' }]);
    const res = await request(app).get('/api/expenses?month=2026-12&category=Food');
    expect(res.body).toHaveLength(1);
  });
  it('rejects a bad month', async () => {
    expect((await request(app).get('/api/expenses?month=12-2026')).status).toBe(400);
  });
  it('summarises totals per category', async () => {
    await Expense.create([valid, { ...valid, amount: 7.5 }, { ...valid, category: 'Leisure', amount: 20 }]);
    const { body } = await request(app).get('/api/expenses/summary');
    expect(body.total).toBe(40);
    expect(body.byCategory[0]).toMatchObject({ category: 'Food', total: 20, count: 2 });
  });
  it('updates with validation', async () => {
    const { _id } = await Expense.create(valid);
    expect((await request(app).put(`/api/expenses/${_id}`).send({ amount: 30 })).body.amount).toBe(30);
    expect((await request(app).put(`/api/expenses/${_id}`).send({ amount: 0 })).status).toBe(400);
  });
  it('returns 404 for a missing id and 400 for a malformed id', async () => {
    expect((await request(app).delete(`/api/expenses/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
    expect((await request(app).delete('/api/expenses/nope')).status).toBe(400);
  });
  it('deletes', async () => {
    const { _id } = await Expense.create(valid);
    expect((await request(app).delete(`/api/expenses/${_id}`)).status).toBe(204);
    expect(await Expense.countDocuments()).toBe(0);
  });
});
