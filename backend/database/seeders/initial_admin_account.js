'use strict';
const { scrypt, randomBytes } = require('crypto');
const { promisify } = require('util');

const scryptAsync = promisify(scrypt);
const N = 16384, r = 8, p = 1, dkLen = 64;

module.exports = {
  up: async (queryInterface, Sequelize) => {
    const roles = await queryInterface.sequelize.query(
      `SELECT id FROM "account_roles" WHERE "role_name" = 'ADMIN'`,
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const adminRoleId = roles[0]?.id;

    if (adminRoleId) {
      const salt = randomBytes(16);
      const passwordHash = await scryptAsync('admin_password', salt, dkLen, { N, r, p });

      await queryInterface.bulkInsert('accounts', [{
        username: 'admin',
        password_hash: passwordHash.toString('base64'),
        salt: salt.toString('base64'),
        role_id: adminRoleId,
        status: 'ACTIVE'
      }], {});
    } else {
      console.log('ADMIN role not found. Skipping admin user seed.');
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('accounts', { username: 'admin' }, {});
  }
};