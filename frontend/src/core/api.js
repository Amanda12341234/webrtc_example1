const API_BASE_URL = 'http://localhost:5000/api/v1'; // Assuming backend runs on port 5000

const api = {
  login: async (username, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });
      return response.json();
    } catch (error) {
      console.error('Error during login API call:', error);
      throw error;
    }
  },

  refreshToken: async (refreshToken) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });
      return response.json();
    } catch (error) {
      console.error('Error during refresh token API call:', error);
      throw error;
    }
  },

  getAccountInfo: async (accessToken) => {
    try {
      const response = await fetch(`${API_BASE_URL}/account`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`,
        },
      });
      return response.json();
    } catch (error) {
      console.error('Error during get account info API call:', error);
      throw error;
    }
  }
};

export default api;