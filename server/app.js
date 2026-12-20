const express = require('express');
const cors = require('cors');
const expenses = require('./routes/expenses');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10kb' }));
app.use('/api/expenses', expenses);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
