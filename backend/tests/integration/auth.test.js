const request = require('supertest');
const app = require('../../src/app'); // Assuming your app.js exports the express app
const { connectDB, sql } = require('../../src/utils/database');
const AccountRoles = require('../../src/models/accountRoles');
const Account = require('../../src/models/account');
const { scrypt, randomBytes } = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(scrypt);
const N = 16384, r = 8, p = 1, dkLen = 64;

let pool;
let adminRoleId;

beforeAll(async () => {
  // Connect to DB and ensure schema is ready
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

  // Create a test user for login
  const testUsername = 'testuser';
  const testPassword = 'password123';
  const salt = randomBytes(16);
  const passwordHash = await scryptAsync(testPassword, salt, dkLen, { N, r, p });

  await pool.request().query(`DELETE FROM ${Account.TABLE_NAME} WHERE ${Account.COLUMNS.USERNAME} = '${testUsername}'`);

  await pool.request()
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
    `);
});

afterAll(async () => {
  // Clean up test user
  await pool.request().query(`DELETE FROM ${Account.TABLE_NAME} WHERE ${Account.COLUMNS.USERNAME} = 'testuser'`);
  // Close the database connection
  await sql.close();
});

describe('Auth Endpoints', () => {
  it('should allow a user to login and receive tokens', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'testuser',
        password: 'password123',
      });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
  });

  it('should not allow login with incorrect password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'testuser',
        password: 'wrongpassword',
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Invalid credentials');
  });

  it('should not allow login with non-existent user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'nonexistentuser',
        password: 'anypassword',
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Invalid credentials');
  });

  it('should allow a user to refresh tokens', async () => {
    // First, login to get a refresh token
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'testuser',
        password: 'password123',
      });

    const refreshToken = loginRes.body.refreshToken;

    // Then, use the refresh token to get new tokens
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({
        refreshToken: refreshToken,
      });

    expect(refreshRes.statusCode).toEqual(200);
    expect(refreshRes.body).toHaveProperty('accessToken');
    expect(refreshRes.body).toHaveProperty('refreshToken');
    expect(refreshRes.body.accessToken).not.toEqual(loginRes.body.accessToken); // New access token
  });

  it('should not allow refresh with an invalid refresh token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .send({
        refreshToken: 'invalid.refresh.token',
      });

    expect(res.statusCode).toEqual(401);
    expect(res.body).toHaveProperty('message', 'Invalid or expired refresh token');
  });
});
