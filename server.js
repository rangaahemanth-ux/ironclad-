'use strict';

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const { ChatGPTAPI } = require('chatgpt');  // Hypothetical library for Anthropic API

const app = express();
const PORT = process.env.PORT || 3000;

// CORS Configuration
app.use(cors());

// Middleware to parse JSON bodies
app.use(bodyParser.json());

// Rate Limiting: limit to 100 requests per 15 minutes
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Authentication Middleware
const authenticate = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).send('Access denied. No token provided.');
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});

// Sample API Endpoint for Anthropic API integration
app.post('/api/anthropic', authenticate, async (req, res) => {
  try {
    const api = new ChatGPTAPI(); // Initialize the API
    const response = await api.sendMessage(req.body.message);
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: 'Error communicating with Anthropic API.' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
