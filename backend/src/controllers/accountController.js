const accountService = require('../services/accountService');

const getMe = async (req, res, next) => {
  try {
    // req.user is set by the auth middleware
    const user = await accountService.getAccountById(req.user.id);
    res.json(user);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMe,
};
