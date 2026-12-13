import { api } from './client';

export const scheduleApi = {
  get: (userId) =>
    api.get('/schedule/', { params: { user_id: userId } }).then((r) => r.data),
};
