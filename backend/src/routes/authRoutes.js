const express = require('express');
const authService = require('../services/authService');
const logger = require('../utils/logger');

const router = express.Router();

// POST /api/v1/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    logger.warn('Login attempt with missing credentials.');
    return res.status(400).json({ message: 'Please enter all fields' });
  }

  try {
    const result = await authService.login(username, password);
    if (!result.success) {
      return res.status(401).json({ message: result.message });
    }
    res.json({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (error) {
    logger.error('Error during login:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/v1/auth/refresh
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    logger.warn('Refresh attempt with missing refresh token.');
    return res.status(400).json({ message: 'Refresh Token is required' });
  }

  try {
    const result = await authService.refresh(refreshToken);
    if (!result.success) {
      return res.status(401).json({ message: result.message });
    }
    res.json({
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (error) {
    logger.error('Error during token refresh:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;