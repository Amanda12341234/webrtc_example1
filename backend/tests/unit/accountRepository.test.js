const AccountRepository = require('../../src/repositories/accountRepository');
const Account = require('../../src/models/account');
const { scrypt, randomBytes } = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(scrypt);

jest.mock('../../src/utils/database', () => ({
  connectDB: jest.fn(),
  sql: {
    NVarChar: jest.fn(),
    Int: jest.fn(),
  },
}));

const { connectDB, sql } = require('../../src/utils/database');

const N = 16384, r = 8, p = 1, dkLen = 64;

describe('AccountRepository', () => {
  let accountRepository;
  let mockRequest;
  let mockPool;

  beforeEach(() => {
    mockRequest = {
      input: jest.fn().mockReturnThis(),
      query: jest.fn(),
    };
    mockPool = {
      request: jest.fn().mockReturnValue(mockRequest),
    };
    connectDB.mockResolvedValue(mockPool);
    accountRepository = new AccountRepository();
  });

  it('should create a new account with a hashed password', async () => {
    const username = 'testuser';
    const password = 'password123';
    const roleName = 'ADMIN';
    const roleId = 1;

    mockRequest.query.mockResolvedValueOnce({ recordset: [{ id: roleId }] }); // Role lookup
    mockRequest.query.mockResolvedValueOnce({ recordset: [{ id: 123 }] }); // Insert account

    const result = await accountRepository.create(username, password, roleName);

    expect(result).toHaveProperty('id', 123);
    expect(mockRequest.input).toHaveBeenCalledWith('username', sql.NVarChar, username);
    expect(mockRequest.input).toHaveBeenCalledWith('passwordHash', sql.NVarChar, expect.any(String));
    expect(mockRequest.input).toHaveBeenCalledWith('salt', sql.NVarChar, expect.any(String));
  });

  it('should verify a correct password', async () => {
    const username = 'testuser';
    const password = 'password123';
    const salt = randomBytes(16);
    const passwordHash = await scryptAsync(password, salt, dkLen, { N, r, p });

    const mockAccount = {
      id: 1,
      username: username,
      [Account.COLUMNS.PASSWORD_HASH]: passwordHash.toString('base64'),
      [Account.COLUMNS.SALT]: salt.toString('base64'),
      role: 'ADMIN',
    };

    accountRepository.findByUsername = jest.fn().mockResolvedValue(mockAccount);

    const result = await accountRepository.verifyPassword(username, password);

    expect(result).toBe(true);
  });

  it('should not verify an incorrect password', async () => {
    const username = 'testuser';
    const password = 'password123';
    const wrongPassword = 'wrongpassword';
    const salt = randomBytes(16);
    const passwordHash = await scryptAsync(password, salt, dkLen, { N, r, p });

    const mockAccount = {
      id: 1,
      username: username,
      [Account.COLUMNS.PASSWORD_HASH]: passwordHash.toString('base64'),
      [Account.COLUMNS.SALT]: salt.toString('base64'),
      role: 'ADMIN',
    };

    accountRepository.findByUsername = jest.fn().mockResolvedValue(mockAccount);

    const result = await accountRepository.verifyPassword(username, wrongPassword);

    expect(result).toBe(false);
  });
});
