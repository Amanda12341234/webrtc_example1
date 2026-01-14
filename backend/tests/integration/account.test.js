const request = require('supertest');
const app = require('../../src/app'); // Assuming your app.js exports the express app
const { connectDB, sql } = require('../../src/utils/database');
const AccountRoles = require('../../src/models/accountRoles');
const Account = require('../../src/models/account');
const { scrypt, randomBytes } = require('crypto');
const { promisify } = require('util');
const jwt = require('jsonwebtoken');

const scryptAsync = promisify(scrypt);
const N = 16384, r = 8, p = 1, dkLen = 64;

let pool;
let testUserId;
let testUserAccessToken;
let adminRoleId;

beforeAll(async () => {
  pool = await connectDB();

  // Ensure AccountRoles table is populated
  await pool.request().query(`
    IF NOT EXISTS (SELECT * FROM ${AccountRoles.TABLE_NAME} WHERE ${AccountRoles.COLUMNS.ROLE_NAME} = 'ADMIN')
      INSERT INTO ${AccountRoles.TABLE_NAME} (${AccountRoles.COLUMNS.ROLE_NAME}) VALUES ('ADMIN');
    IF NOT EXISTS (SELECT * FROM ${AccountRoles.TABLE_NAME} WHERE ${AccountRoles.COLUMNS.ROLE_NAME} = 'TECHNICIAN')
      INSERT INTO ${AccountRoles.TABLE_NAME} (${AccountRoles.COLUMNS.ROLE_NAME}) VALUES ('TECHNICIAN');
    IF NOT EXISTS (SELECT * FROM ${AccountRoles.TABLE_NAME} WHERE ${AccountRoles.COLUMNS.ROLE_NAME} = 'APP_CLIENT')
      INSERT INTO ${AccountRoles.TABLE_NAME} (${AccountRoles.COLUMNS.ROLE_NAME}) VALUES ('APP_CLIENT');
  `);

  const result = await pool.request().query(`SELECT ${AccountRoles.COLUMNS.ID} FROM ${AccountRoles.TABLE_NAME} WHERE ${AccountRoles.COLUMNS.ROLE_NAME} = 'ADMIN'`);
  adminRoleId = result.recordset[0].id;

  // Create a test user
  const testUsername = 'testaccountuser';
  const testPassword = 'password123';
  const salt = randomBytes(16);
  const passwordHash = await scryptAsync(testPassword, salt, dkLen, { N, r, p });

  await pool.request().query(`DELETE FROM ${Account.TABLE_NAME} WHERE ${Account.COLUMNS.USERNAME} = '${testUsername}'`);

  const insertResult = await pool.request()
    .input('username', sql.NVarChar, testUsername)
    .input('passwordHash', sql.NVarChar, passwordHash.toString('base64'))
    .input('salt', sql.NVarChar, salt.toString('base64'))
    .input('roleId', sql.Int, adminRoleId)
    .input('status', sql.NVarChar, Account.STATUSES.ACTIVE)
    .query(`
      INSERT INTO ${Account.TABLE_NAME} (
        ${Account.COLUMNS.USERNAME},
        ${Account.COLUMNS.PASSWORD_HASH},
        ${Account.COLUMNS.SALT},
        ${Account.COLUMNS.ROLE_ID},
        ${Account.COLUMNS.REGION},
        ${Account.COLUMNS.STATUS}
      ) VALUES (
        @username, @passwordHash, @salt, @roleId, NULL, @status
      );
      SELECT SCOPE_IDENTITY() AS id;
    `);
  testUserId = insertResult.recordset[0].id;

  // Generate an access token for the test user
  const userPayload = { id: testUserId, username: testUsername, role: 'ADMIN' };
  testUserAccessToken = jwt.sign(userPayload, process.env.JWT_SECRET, { expiresIn: '1h' });
});

afterAll(async () => {
  // Clean up test user
  await pool.request().query(`DELETE FROM ${Account.TABLE_NAME} WHERE ${Account.COLUMNS.ID} = ${testUserId}`);
  // Close the database connection
  await sql.close();
});

describe('Account Endpoints', () => {
  it('should return account information for an authenticated user', async () => {
    const res = await request(app)
      .get('/api/v1/account')
      .set('Authorization', `Bearer ${testUserAccessToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('id', testUserId);
    expect(res.body).toHaveProperty('username', 'testaccountuser');
    expect(res.body).toHaveProperty('role', 'ADMIN');
    expect(res.body).not.toHaveProperty('passwordHash');
    expect(res.body).not.toHaveProperty('salt');
  });

  it('should return 401 if no token is provided', async () => {
    const res = await request(app)
      .get('/api/v1/account');

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Not authorized, no token');
  });

  it('should return 401 if an invalid token is provided', async () => {
    const res = await request(app)
      .get('/api/v1/account')
      .set('Authorization', `Bearer invalid.token.here`);

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Not authorized, token failed');
  });
});
