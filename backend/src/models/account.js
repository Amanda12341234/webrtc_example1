const Account = {
  TABLE_NAME: 'accounts',
  COLUMNS: {
    ID: 'id',
    USERNAME: 'username',
    PASSWORD_HASH: 'password_hash',
    SALT: 'salt',
    ROLE_ID: 'role_id',
    REGION: 'region',
    STATUS: 'status',
    CREATED_AT: 'createdAt',
    UPDATED_AT: 'updatedAt',
  },
  STATUSES: {
    ACTIVE: 'ACTIVE',
    DISABLED: 'DISABLED',
  }
};

module.exports = Account;
