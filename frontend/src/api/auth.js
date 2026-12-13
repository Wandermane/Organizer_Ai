import { api } from './client';

export const authApi = {
  login: (login, password) =>
    api.post('/auth/login/json', { login, password }).then((r) => r.data),

  register: (data) => api.post('/users/', data).then((r) => r.data),
};
