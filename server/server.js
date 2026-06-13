require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5174';
app.use(cors({
  origin: [
    clientUrl,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://172.21.0.115:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
    'http://172.21.0.115:5174'
  ],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/boltlink';
mongoose
  .connect(mongoUri)
  .then(() => console.log('MongoDB connected successfully'))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

// Routes Setup
app.use('/api/auth', require('./routes/auth'));
app.use('/api/url', require('./routes/url'));
app.use('/api/analytics', require('./routes/analytics'));

// Basic Health Check Route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'BoltLink Server is running' });
});

// Serve static assets if in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client', 'dist', 'index.html'));
  });
}

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`BoltLink API Server running at http://0.0.0.0:${PORT}`);
  console.log(`Local redirection base: ${process.env.BASE_URL || `http://localhost:${PORT}`}`);
});
