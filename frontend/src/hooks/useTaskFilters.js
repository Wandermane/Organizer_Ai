import { useState, useCallback } from 'react';

// Поиск + фильтр приоритета. matches(task) — предикат для .filter()
export default function useTaskFilters() {
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  const matches = useCallback(
    (task) => {
      if (!task) return false;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        task.task_title.toLowerCase().includes(q) ||
        (task.task_description || '').toLowerCase().includes(q);
      const matchesPriority =
        priorityFilter === 'ALL' || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    },
    [searchQuery, priorityFilter]
  );

  return {
    searchQuery,
    setSearchQuery,
    priorityFilter,
    setPriorityFilter,
    matches,
  };
}
