import { api } from './client';

export const categoriesApi = {
  getAll: (userId) =>
    api
      .get('/categories/', { params: { user_id: userId } })
      .then((r) => r.data),

  create: ({ userId, name, groupId }) =>
    api
      .post('/categories/', {
        user_id: userId,
        name,
        category_group_id: groupId ? Number(groupId) : null,
      })
      .then((r) => r.data),

  remove: (categoryId) => api.delete(`/categories/${categoryId}`),

  getGroups: (userId) =>
    api
      .get('/category-groups/', { params: { user_id: userId } })
      .then((r) => r.data),

  createGroup: ({ userId, name }) =>
    api
      .post('/category-groups/', { user_id: userId, name })
      .then((r) => r.data),

  removeGroup: (groupId) => api.delete(`/category-groups/${groupId}`),
};
