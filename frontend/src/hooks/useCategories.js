import { useState, useEffect, useCallback } from 'react';
import { categoriesApi } from '../api/categories';

export default function useCategories(userId, { withGroups = false } = {}) {
  const [categories, setCategories] = useState([]);
  const [groups, setGroups] = useState([]);

  const reload = useCallback(async () => {
    if (!userId) return;
    try {
      const [cats, grps] = await Promise.all([
        categoriesApi.getAll(userId),
        withGroups ? categoriesApi.getGroups(userId) : Promise.resolve([]),
      ]);
      setCategories(cats);
      setGroups(grps);
    } catch (err) {
      console.error('Ошибка загрузки категорий:', err);
    }
  }, [userId, withGroups]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { categories, groups, reload };
}
