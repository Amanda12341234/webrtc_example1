const { verifyAccessToken } = require('../utils/jwt');
const logger = require('../utils/logger');

const protect = (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    logger.warn('No token provided in protected route access attempt.');
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = verifyAccessToken(token);
    if (!decoded) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
    req.user = decoded; // Attach user payload to request
    next();
  } catch (error) {
    logger.error('Error in JWT verification middleware:', error);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };