const express = require('express');
const { protect } = require('../middleware/auth');
const accountService = require('../services/accountService');
const logger = require('../utils/logger');

const router = express.Router();

// GET /api/v1/account
router.get('/', protect, async (req, res) => {
  try {
    const result = await accountService.getAccountById(req.user.id);
    if (!result.success) {
      return res.status(404).json({ message: result.message });
    }
    res.json(result.account);
  } catch (error) {
    logger.error('Error getting account information:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;