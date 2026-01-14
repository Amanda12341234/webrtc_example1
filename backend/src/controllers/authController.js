const authService = require('../services/authService');

const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const { accessToken, refreshToken } = await authService.login(username, password);
    res.json({ accessToken, refreshToken });
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const tokens = await authService.refreshToken(refreshToken);
    res.json(tokens);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

module.exports = {
  login,
  refresh,
};
