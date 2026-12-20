const mongoose = require('mongoose');

const CATEGORIES = ['Food', 'Transport', 'Housing', 'Health', 'Leisure', 'Other'];

const expenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: [80, 'Title must be 80 characters or fewer'] },
    amount: { type: Number, required: [true, 'Amount is required'], min: [0.01, 'Amount must be greater than 0'] },
    category: { type: String, enum: { values: CATEGORIES, message: 'Category must be one of: ' + CATEGORIES.join(', ') }, default: 'Other' },
    date: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: [300, 'Note must be 300 characters or fewer'], default: '' },
  },
  { timestamps: true }
);

expenseSchema.index({ date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
module.exports.CATEGORIES = CATEGORIES;
