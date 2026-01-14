'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('audit_logs', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.BIGINT
      },
      log_time: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('GETDATE()')
      },
      actor_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      action_type: {
        type: Sequelize.STRING,
        allowNull: false
      },
      target_user: {
        type: Sequelize.STRING
      },
      case_id: {
        type: Sequelize.STRING
      },
      result: {
        type: Sequelize.STRING,
        allowNull: false
      },
      client_ip: {
        type: Sequelize.STRING
      },
      device_id: {
        type: Sequelize.STRING
      },
      checksum: {
        type: Sequelize.STRING
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('GETDATE()')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('GETDATE()')
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('audit_logs');
  }
};