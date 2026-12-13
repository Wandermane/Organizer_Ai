import { Archive } from 'lucide-react';
import { tasksApi } from '../api/tasks';
import { STATUS } from '../constants/tasks';
import useCurrentUser from '../hooks/useCurrentUser';
import useFetch from '../hooks/useFetch';
import useTaskFilters from '../hooks/useTaskFilters';
import PageToolbar from '../components/common/PageToolbar';
import SectionPanel from '../components/common/SectionPanel';
import EmptyState from '../components/common/EmptyState';
import LoadingState from '../components/common/LoadingState';
import ArchivedTaskCard from '../components/tasks/ArchivedTaskCard';

export default function ArchivePage() {
  const user = useCurrentUser();
  const filters = useTaskFilters();

  const {
    data: entries,
    loading,
    reload,
  } = useFetch(() => tasksApi.getHistory(user.user_id), [user?.user_id]);

  const handleRestore = async (taskId) => {
    try {
      await tasksApi.update(taskId, { status: STATUS.PLANNED });
      await reload();
    } catch (err) {
      alert('Не удалось восстановить задачу из архива');
    }
  };

  const filtered = (entries ?? []).filter((entry) =>
    filters.matches(entry.task)
  );

  return (
    <>
      <PageToolbar
        searchQuery={filters.searchQuery}
        onSearchChange={filters.setSearchQuery}
        priorityFilter={filters.priorityFilter}
        onPriorityChange={filters.setPriorityFilter}
      />

      <SectionPanel title="Completed Tasks Archive" count={filtered.length}>
        {loading ? (
          <LoadingState />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Archive}
            text="В архиве пока нет выполненных задач"
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((entry) => (
              <ArchivedTaskCard
                key={entry.history_id ?? entry.task.task_id}
                entry={entry}
                onRestore={handleRestore}
              />
            ))}
          </div>
        )}
      </SectionPanel>
    </>
  );
}
