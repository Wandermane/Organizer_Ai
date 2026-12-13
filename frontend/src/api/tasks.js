import { api } from './client';

export const tasksApi = {
  getAll: (userId) =>
    api.get('/tasks/', { params: { user_id: userId } }).then((r) => r.data),

  getHistory: (userId) =>
    api
      .get('/task-history/', { params: { user_id: userId } })
      .then((r) => r.data),

  create: (payload) => api.post('/tasks/', payload).then((r) => r.data),

  update: (taskId, payload) =>
    api.patch(`/tasks/${taskId}`, payload).then((r) => r.data),

  remove: (taskId) => api.delete(`/tasks/${taskId}`),

  parseWithAi: (userId, prompt) =>
    api
      .post('/tasks/ai-parse', { user_id: userId, prompt })
      .then((r) => r.data),
};
