const router = require('express').Router();
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const { AppError } = require('../middleware/error');

// Express 4 does not catch rejected promises, so wrap handlers.
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const pick = ({ title, amount, category, date, note }) => {
  const body = { title, amount, category, date, note };
  Object.keys(body).forEach((k) => body[k] === undefined && delete body[k]);
  return body;
};

function buildFilter({ month, category }) {
  const filter = {};
  if (month) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new AppError(400, 'month must be YYYY-MM');
    const [y, m] = month.split('-').map(Number);
    filter.date = { $gte: new Date(Date.UTC(y, m - 1, 1)), $lt: new Date(Date.UTC(y, m, 1)) };
  }
  if (category) filter.category = String(category);
  return filter;
}

function requireValidId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return next(new AppError(400, 'Invalid expense id'));
  next();
}

router.get('/', wrap(async (req, res) => {
  res.json(await Expense.find(buildFilter(req.query)).sort({ date: -1, createdAt: -1 }));
}));

router.get('/summary', wrap(async (req, res) => {
  const rows = await Expense.aggregate([
    { $match: buildFilter(req.query) },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const byCategory = rows.map((r) => ({ category: r._id, total: Math.round(r.total * 100) / 100, count: r.count }));
  const total = Math.round(byCategory.reduce((s, r) => s + r.total, 0) * 100) / 100;
  res.json({ total, byCategory });
}));

router.post('/', wrap(async (req, res) => {
  res.status(201).json(await Expense.create(pick(req.body)));
}));

router.put('/:id', requireValidId, wrap(async (req, res) => {
  const updated = await Expense.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!updated) throw new AppError(404, 'Expense not found');
  res.json(updated);
}));

router.delete('/:id', requireValidId, wrap(async (req, res) => {
  const deleted = await Expense.findByIdAndDelete(req.params.id);
  if (!deleted) throw new AppError(404, 'Expense not found');
  res.status(204).end();
}));

module.exports = router;
