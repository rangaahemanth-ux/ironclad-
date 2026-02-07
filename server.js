require('dotenv').config();
const express = require('express');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(express.json());
app.use(morgan('combined'));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});

app.use('/api/', apiLimiter);

// Sample Authentication Middleware
const authenticate = (req, res, next) => {
  // Add your authentication logic here
  // e.g., check for a token in headers
  const token = req.headers['authorization'];
  if (!token) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  // Placeholder for actual token verification
  next();
};

// API routes
app.get('/api/secure-data', authenticate, (req, res) => {
  res.json({ message: 'This is secure data!' });
});

// Global error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
