require('dotenv').config();

const path = require('node:path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const brandRoutes = require('./routes/brandRoutes');
const salesRoutes = require('./routes/salesRoutes');

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(',').map((value) => value.trim()) || '*',
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', salesRoutes);

app.use((request, response) => {
  response.status(404).json({
    message: `Route not found: ${request.method} ${request.originalUrl}`,
  });
});

app.use((error, _request, response, _next) => {
  if (error.name === 'MulterError') {
    response.status(400).json({ message: error.message });
    return;
  }

  if (error.message === 'Only image files are allowed.') {
    response.status(400).json({ message: error.message });
    return;
  }

  console.error(error);

  response.status(500).json({
    message: 'Internal server error',
  });
});

module.exports = app;
