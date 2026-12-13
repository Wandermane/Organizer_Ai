import { useState, useEffect, useCallback } from 'react';
import { tasksApi } from '../api/tasks';

export default function useTasks(userId) {
  const [tasks, setTasks] = useState([]);

  const reload = useCallback(async () => {
    if (!userId) return;
    try {
      setTasks(await tasksApi.getAll(userId));
    } catch (err) {
      console.error('Ошибка загрузки задач:', err);
    }
  }, [userId]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { tasks, setTasks, reload };
}
