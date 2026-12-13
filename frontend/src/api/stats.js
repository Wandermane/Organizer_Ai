import { api } from './client';

export const statsApi = {
  get: (userId) =>
    api.get('/stats/', { params: { user_id: userId } }).then((r) => r.data),
};
