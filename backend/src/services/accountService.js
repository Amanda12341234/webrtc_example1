const AccountRepository = require('../repositories/accountRepository');
const accountRepository = new AccountRepository();
const logger = require('../utils/logger');

class AccountService {
  async getAccountById(id) {
    try {
      const account = await accountRepository.findById(id);
      if (!account) {
        return { success: false, message: 'Account not found' };
      }
      // Omit sensitive information like passwordHash and salt
      const { passwordHash, salt, ...safeAccount } = account;
      return { success: true, account: safeAccount };
    } catch (error) {
      logger.error(`Error getting account by ID ${id}:`, error);
      throw new Error('Failed to retrieve account');
    }
  }
}

module.exports = new AccountService();