'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('account_roles', [
      {
        role_name: 'ADMIN'
      },
      {
        role_name: 'TECHNICIAN'
      },
      {
        role_name: 'APP_CLIENT'
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('account_roles', null, {});
  }
};