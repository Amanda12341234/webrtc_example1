const { connectDB, sql } = require('../utils/database');
const Account = require('../models/account');
const AccountRoles = require('../models/accountRoles');
const logger = require('../utils/logger');
const { scrypt, randomBytes, timingSafeEqual } = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(scrypt);

const N = 16384, r = 8, p = 1, dkLen = 64;

class AccountRepository {
  constructor() {
    this.pool = null;
    this.initialize();
  }

  async initialize() {
    try {
      this.pool = await connectDB();
    } catch (error) {
      logger.error('Failed to initialize AccountRepository due to database connection error:', error);
      // Depending on the application's error handling strategy, you might want to re-throw or handle differently
    }
  }

  async create(username, password, roleName, region = null, status = Account.STATUSES.ACTIVE) {
    if (!this.pool) await this.initialize();
    try {
      const salt = randomBytes(16);
      const passwordHash = await scryptAsync(password, salt, dkLen, { N, r, p });

      const role = await this.pool.request()
        .input('roleName', sql.NVarChar, roleName)
        .query(`SELECT ${AccountRoles.COLUMNS.ID} FROM ${AccountRoles.TABLE_NAME} WHERE ${AccountRoles.COLUMNS.ROLE_NAME} = @roleName`);

      if (!role.recordset[0]) {
        throw new Error(`Role "${roleName}" not found.`);
      }
      const roleId = role.recordset[0].id;

      const result = await this.pool.request()
        .input('username', sql.NVarChar, username)
        .input('passwordHash', sql.NVarChar, passwordHash.toString('base64'))
        .input('salt', sql.NVarChar, salt.toString('base64')) // Store salt as base64
        .input('roleId', sql.Int, roleId)
        .input('region', sql.NVarChar, region)
        .input('status', sql.NVarChar, status)
        .query(`
          INSERT INTO ${Account.TABLE_NAME} (
            ${Account.COLUMNS.USERNAME},
            ${Account.COLUMNS.PASSWORD_HASH},
            ${Account.COLUMNS.SALT},
            ${Account.COLUMNS.ROLE_ID},
            ${Account.COLUMNS.REGION},
            ${Account.COLUMNS.STATUS}
          ) VALUES (
            @username, @passwordHash, @salt, @roleId, @region, @status
          );
          SELECT SCOPE_IDENTITY() AS id;
        `);
      return { id: result.recordset[0].id, username, roleId, region, status };
    } catch (error) {
      logger.error(`Error creating account ${username}:`, error);
      throw error;
    }
  }

  async findByUsername(username) {
    if (!this.pool) await this.initialize();
    try {
      const result = await this.pool.request()
        .input('username', sql.NVarChar, username)
        .query(`
          SELECT
            A.${Account.COLUMNS.ID},
            A.${Account.COLUMNS.USERNAME},
            A.${Account.COLUMNS.PASSWORD_HASH},
            A.${Account.COLUMNS.SALT},
            A.${Account.COLUMNS.REGION},
            A.${Account.COLUMNS.STATUS},
            AR.${AccountRoles.COLUMNS.ROLE_NAME} AS role
          FROM ${Account.TABLE_NAME} AS A
          JOIN ${AccountRoles.TABLE_NAME} AS AR ON A.${Account.COLUMNS.ROLE_ID} = AR.${AccountRoles.COLUMNS.ID}
          WHERE A.${Account.COLUMNS.USERNAME} = @username
        `);
      return result.recordset[0];
    } catch (error) {
      logger.error(`Error finding account by username ${username}:`, error);
      throw error;
    }
  }

  async verifyPassword(username, password) {
    if (!this.pool) await this.initialize();
    try {
      const account = await this.findByUsername(username);
      if (!account) {
        return false;
      }
      const storedSalt = Buffer.from(account[Account.COLUMNS.SALT], 'base64');
      const storedHash = Buffer.from(account[Account.COLUMNS.PASSWORD_HASH], 'base64');
      const derivedKey = await scryptAsync(password, storedSalt, dkLen, { N, r, p });
      logger.info(`Stored hash: ${storedHash.toString('base64')}`);
      logger.info(`Derived key: ${derivedKey.toString('base64')}`);
      return timingSafeEqual(storedHash, derivedKey);
    } catch (error) {
      logger.error(`Error verifying password for user ${username}:`, error);
      throw error;
    }
  }

  async findById(id) {
    if (!this.pool) await this.initialize();
    try {
      const result = await this.pool.request()
        .input('id', sql.Int, id)
        .query(`
          SELECT
            A.${Account.COLUMNS.ID},
            A.${Account.COLUMNS.USERNAME},
            A.${Account.COLUMNS.REGION},
            A.${Account.COLUMNS.STATUS},
            AR.${AccountRoles.COLUMNS.ROLE_NAME} AS role
          FROM ${Account.TABLE_NAME} AS A
          JOIN ${AccountRoles.TABLE_NAME} AS AR ON A.${Account.COLUMNS.ROLE_ID} = AR.${AccountRoles.COLUMNS.ID}
          WHERE A.${Account.COLUMNS.ID} = @id
        `);
      return result.recordset[0];
    } catch (error) {
      logger.error(`Error finding account by id ${id}:`, error);
      throw error;
    }
  }

  async update(id, { username, password, roleName, region, status }) {
    if (!this.pool) await this.initialize();
    try {
      let passwordHash = null;
      let salt = null;
      if (password) {
        salt = randomBytes(16);
        passwordHash = await scryptAsync(password, salt, dkLen, { N, r, p });
      }

      let roleId = null;
      if (roleName) {
        const role = await this.pool.request()
          .input('roleName', sql.NVarChar, roleName)
          .query(`SELECT ${AccountRoles.COLUMNS.ID} FROM ${AccountRoles.TABLE_NAME} WHERE ${AccountRoles.COLUMNS.ROLE_NAME} = @roleName`);
        if (!role.recordset[0]) {
          throw new Error(`Role "${roleName}" not found.`);
        }
        roleId = role.recordset[0].id;
      }

      const updateFields = [];
      if (username) updateFields.push(`${Account.COLUMNS.USERNAME} = @username`);
      if (passwordHash) updateFields.push(`${Account.COLUMNS.PASSWORD_HASH} = @passwordHash`, `${Account.COLUMNS.SALT} = @salt`);
      if (roleId) updateFields.push(`${Account.COLUMNS.ROLE_ID} = @roleId`);
      if (region) updateFields.push(`${Account.COLUMNS.REGION} = @region`);
      if (status) updateFields.push(`${Account.COLUMNS.STATUS} = @status`);
      updateFields.push(`${Account.COLUMNS.UPDATED_AT} = GETDATE()`); // Always update updatedAt

      if (updateFields.length === 0) {
        return false; // No fields to update
      }

      const request = this.pool.request().input('id', sql.Int, id);
      if (username) request.input('username', sql.NVarChar, username);
      if (passwordHash) request.input('passwordHash', sql.NVarChar, passwordHash.toString('base64')).input('salt', sql.NVarChar, salt.toString('base64'));
      if (roleId) request.input('roleId', sql.Int, roleId);
      if (region) request.input('region', sql.NVarChar, region);
      if (status) request.input('status', sql.NVarChar, status);

      const query = `UPDATE ${Account.TABLE_NAME} SET ${updateFields.join(', ')} WHERE ${Account.COLUMNS.ID} = @id`;
      const result = await request.query(query);
      return result.rowsAffected[0] > 0;
    } catch (error) {
      logger.error(`Error updating account ${id}:`, error);
      throw error;
    }
  }

  async delete(id) {
    if (!this.pool) await this.initialize();
    try {
      const result = await this.pool.request()
        .input('id', sql.Int, id)
        .query(`DELETE FROM ${Account.TABLE_NAME} WHERE ${Account.COLUMNS.ID} = @id`);
      return result.rowsAffected[0] > 0;
    } catch (error) {
      logger.error(`Error deleting account ${id}:`, error);
      throw error;
    }
  }
}

module.exports = AccountRepository;