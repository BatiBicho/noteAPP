import api from '../../services/api';

export const authService = {
  async login(email, password) {
    const params = new URLSearchParams();
    params.append('username', email);
    params.append('password', password);
    
    const response = await api.post('/api/v1/auth/login', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data; // { access_token, token_type }
  },

  async register(email, password) {
    const response = await api.post('/api/v1/users/', { email, password });
    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get('/api/v1/users/me');
    return response.data;
  },
};
