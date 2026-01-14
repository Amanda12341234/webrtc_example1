const AccountRepository = require('../repositories/accountRepository');
const accountRepository = new AccountRepository();
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const logger = require('../utils/logger');

class AuthService {
  async login(username, password) {
    try {
      const isValid = await accountRepository.verifyPassword(username, password);
      if (!isValid) {
        return { success: false, message: 'Invalid credentials' };
      }

      const account = await accountRepository.findByUsername(username);
      if (!account) {
        return { success: false, message: 'Account not found' };
      }

      const userPayload = { id: account.id, username: account.username, role: account.role };
      const accessToken = generateAccessToken(userPayload);
      const refreshToken = generateRefreshToken(userPayload);

      return { success: true, accessToken, refreshToken };
    } catch (error) {
      logger.error(`Login failed for user ${username}:`, error);
      throw new Error('Login failed');
    }
  }

  async refresh(refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      if (!decoded) {
        return { success: false, message: 'Invalid or expired refresh token' };
      }

      // In a real application, you would also verify if the refresh token
      // is present in a database and belongs to the user, and perform token rotation.
      // For this example, we'll just generate new tokens.

      const userPayload = { id: decoded.id, username: decoded.username, role: decoded.role };
      const newAccessToken = generateAccessToken(userPayload);
      const newRefreshToken = generateRefreshToken(userPayload); // Implement refresh token rotation

      return { success: true, accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      logger.error('Token refresh failed:', error);
      throw new Error('Token refresh failed');
    }
  }
}

module.exports = new AuthService();