const AccountRoles = {
  TABLE_NAME: 'account_roles',
  COLUMNS: {
    ID: 'id',
    ROLE_NAME: 'role_name',
  },
  // Define roles as constants for easier access and consistency
  ROLES: {
    ADMIN: 'ADMIN',
    TECHNICIAN: 'TECHNICIAN',
    APP_CLIENT: 'APP_CLIENT',
  }
};

module.exports = AccountRoles;
