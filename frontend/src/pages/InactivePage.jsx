import { Inbox } from 'lucide-react';
import { STATUS } from '../constants/tasks';
import useCurrentUser from '../hooks/useCurrentUser';
import useTasks from '../hooks/useTasks';
import useCategories from '../hooks/useCategories';
import useTaskFilters from '../hooks/useTaskFilters';
import useTaskModal from '../hooks/useTaskModal';
import PageToolbar from '../components/common/PageToolbar';
import SectionPanel from '../components/common/SectionPanel';
import EmptyState from '../components/common/EmptyState';
import TaskCard from '../components/tasks/TaskCard';
import TaskModal from '../components/tasks/TaskModal';

export default function InactivePage() {
  const user = useCurrentUser();
  const { tasks, reload } = useTasks(user?.user_id);
  const { categories } = useCategories(user?.user_id);
  const filters = useTaskFilters();
  const modal = useTaskModal();

  const inactiveTasks = tasks.filter(
    (t) => t.status === STATUS.CANCELED && filters.matches(t)
  );

  return (
    <>
      <PageToolbar
        searchQuery={filters.searchQuery}
        onSearchChange={filters.setSearchQuery}
        priorityFilter={filters.priorityFilter}
        onPriorityChange={filters.setPriorityFilter}
      />

      <SectionPanel
        title="Inactive Tasks"
        count={inactiveTasks.length}
        dot="bg-[#707070]"
      >
        {inactiveTasks.length === 0 ? (
          <EmptyState icon={Inbox} text="Нет неактивных задач" />
        ) : (
          <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2 xl:grid-cols-3">
            {inactiveTasks.map((task) => (
              <TaskCard
                key={task.task_id}
                task={task}
                onClick={modal.openEdit}
              />
            ))}
          </div>
        )}
      </SectionPanel>

      <TaskModal
        isOpen={modal.isOpen}
        onClose={modal.close}
        task={modal.task}
        userId={user?.user_id}
        categories={categories}
        onSaved={reload}
      />
    </>
  );
}
