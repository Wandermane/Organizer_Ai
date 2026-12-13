import { Plus } from 'lucide-react';
import { tasksApi } from '../api/tasks';
import { COLUMNS } from '../constants/tasks';
import useCurrentUser from '../hooks/useCurrentUser';
import useTasks from '../hooks/useTasks';
import useCategories from '../hooks/useCategories';
import useTaskFilters from '../hooks/useTaskFilters';
import useTaskModal from '../hooks/useTaskModal';
import PageToolbar from '../components/common/PageToolbar';
import AiTaskInput from '../components/tasks/AiTaskInput';
import KanbanBoard from '../components/tasks/KanbanBoard';
import TaskModal from '../components/tasks/TaskModal';

export default function TasksPage() {
  const user = useCurrentUser();
  const { tasks, setTasks, reload } = useTasks(user?.user_id);
  const { categories } = useCategories(user?.user_id);
  const filters = useTaskFilters();
  const modal = useTaskModal();

  const handleAiSubmit = async (prompt) => {
    await tasksApi.parseWithAi(user.user_id, prompt);
    await reload();
  };

  const handleMoveTask = async (taskId, newStatus) => {
    const task = tasks.find((t) => t.task_id === taskId);
    if (!task || task.status === newStatus) return;

    setTasks((prev) =>
      prev.map((t) => (t.task_id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      await tasksApi.update(taskId, { status: newStatus });
      await reload();
    } catch (err) {
      alert('Не удалось обновить статус задачи');
      reload();
    }
  };

  return (
    <>
      <PageToolbar
        searchQuery={filters.searchQuery}
        onSearchChange={filters.setSearchQuery}
        priorityFilter={filters.priorityFilter}
        onPriorityChange={filters.setPriorityFilter}
        center={<AiTaskInput onSubmit={handleAiSubmit} />}
        actions={
          <button
            onClick={modal.openCreate}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#5B3AC9] px-4 py-2 text-xs font-medium text-white shadow-sm shadow-[#5B3AC9]/30 transition hover:bg-[#4c2eb3] hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#5B3AC9]/40 focus-visible:outline-none active:scale-[0.98]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add New</span>
          </button>
        }
      />

      <KanbanBoard
        columns={COLUMNS}
        tasks={tasks.filter(filters.matches)}
        onMoveTask={handleMoveTask}
        onTaskClick={modal.openEdit}
      />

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
