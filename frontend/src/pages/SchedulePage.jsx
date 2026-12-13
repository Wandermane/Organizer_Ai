import { AlertCircle, Clock, Calendar, CalendarDays } from 'lucide-react';
import { scheduleApi } from '../api/schedule';
import useCurrentUser from '../hooks/useCurrentUser';
import useFetch from '../hooks/useFetch';
import useCategories from '../hooks/useCategories';
import useTaskModal from '../hooks/useTaskModal';
import LoadingState from '../components/common/LoadingState';
import ScheduleColumn from '../components/schedule/ScheduleColumn';
import TaskModal from '../components/tasks/TaskModal';

export default function SchedulePage() {
  const user = useCurrentUser();
  const modal = useTaskModal();
  const { categories } = useCategories(user?.user_id);

  const {
    data: schedule,
    loading,
    error,
    reload,
  } = useFetch(() => scheduleApi.get(user.user_id), [user?.user_id]);

  if (loading) return <LoadingState text="Загрузка расписания..." />;
  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
        {error}
      </div>
    );
  }
  if (!schedule) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <CalendarDays className="h-5 w-5 text-[#5B3AC9]" />
        <h2 className="text-lg font-semibold text-gray-800">Your Schedule</h2>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ScheduleColumn
          title="Overdue"
          icon={<AlertCircle className="h-4 w-4" />}
          tasks={schedule.overdue}
          colorClass="text-red-600"
          emptyText="Нет просроченных задач"
          onTaskClick={modal.openEdit}
        />
        <ScheduleColumn
          title="Today"
          icon={<Clock className="h-4 w-4" />}
          tasks={schedule.today}
          colorClass="text-[#5B3AC9]"
          emptyText="На сегодня задач нет"
          onTaskClick={modal.openEdit}
        />
        <ScheduleColumn
          title="This Week"
          icon={<Calendar className="h-4 w-4" />}
          tasks={schedule.this_week}
          colorClass="text-gray-700"
          emptyText="На неделе задач нет"
          onTaskClick={modal.openEdit}
        />
      </div>

      <TaskModal
        isOpen={modal.isOpen}
        onClose={modal.close}
        task={modal.task}
        userId={user?.user_id}
        categories={categories}
        onSaved={reload}
      />
    </div>
  );
}
