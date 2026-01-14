const { connectDB, sql } = require('../utils/database');
const AccountRoles = require('../models/accountRoles');
const logger = require('../utils/logger');

class AccountRoleRepository {
  constructor() {
    this.pool = null;
    this.initialize();
  }

  async initialize() {
    try {
      this.pool = await connectDB();
    } catch (error) {
      logger.error('Failed to initialize AccountRoleRepository due to database connection error:', error);
      // Depending on the application's error handling strategy, you might want to re-throw or handle differently
    }
  }

  async findById(id) {
    if (!this.pool) await this.initialize();
    try {
      const result = await this.pool.request()
        .input('id', sql.Int, id)
        .query(`SELECT * FROM ${AccountRoles.TABLE_NAME} WHERE ${AccountRoles.COLUMNS.ID} = @id`);
      return result.recordset[0];
    } catch (error) {
      logger.error(`Error finding AccountRole by id ${id}:`, error);
      throw error;
    }
  }

  async findByName(roleName) {
    if (!this.pool) await this.initialize();
    try {
      const result = await this.pool.request()
        .input('roleName', sql.NVarChar, roleName)
        .query(`SELECT * FROM ${AccountRoles.TABLE_NAME} WHERE ${AccountRoles.COLUMNS.ROLE_NAME} = @roleName`);
      return result.recordset[0];
    } catch (error) {
      logger.error(`Error finding AccountRole by name ${roleName}:`, error);
      throw error;
    }
  }

  async findAll() {
    if (!this.pool) await this.initialize();
    try {
      const result = await this.pool.request()
        .query(`SELECT * FROM ${AccountRoles.TABLE_NAME}`);
      return result.recordset;
    } catch (error) {
      logger.error('Error finding all AccountRoles:', error);
      throw error;
    }
  }

  async create(roleName) {
    if (!this.pool) await this.initialize();
    try {
      const result = await this.pool.request()
        .input('roleName', sql.NVarChar, roleName)
        .query(`INSERT INTO ${AccountRoles.TABLE_NAME} (${AccountRoles.COLUMNS.ROLE_NAME}) VALUES (@roleName); SELECT SCOPE_IDENTITY() AS id;`);
      return { id: result.recordset[0].id, roleName };
    } catch (error) {
      logger.error(`Error creating AccountRole ${roleName}:`, error);
      throw error;
    }
  }

  async update(id, roleName) {
    if (!this.pool) await this.initialize();
    try {
      const result = await this.pool.request()
        .input('id', sql.Int, id)
        .input('roleName', sql.NVarChar, roleName)
        .query(`UPDATE ${AccountRoles.TABLE_NAME} SET ${AccountRoles.COLUMNS.ROLE_NAME} = @roleName WHERE ${AccountRoles.COLUMNS.ID} = @id`);
      return result.rowsAffected[0] > 0;
    } catch (error) {
      logger.error(`Error updating AccountRole ${id}:`, error);
      throw error;
    }
  }

  async delete(id) {
    if (!this.pool) await this.initialize();
    try {
      const result = await this.pool.request()
        .input('id', sql.Int, id)
        .query(`DELETE FROM ${AccountRoles.TABLE_NAME} WHERE ${AccountRoles.COLUMNS.ID} = @id`);
      return result.rowsAffected[0] > 0;
    } catch (error) {
      logger.error(`Error deleting AccountRole ${id}:`, error);
      throw error;
    }
  }
}

module.exports = new AccountRoleRepository();