import { Clock } from 'lucide-react';
import { formatDateTimeShort } from '../../utils/date';

export default function ScheduleColumn({
  title,
  icon,
  tasks,
  colorClass,
  emptyText,
  onTaskClick,
}) {
  return (
    <div className="flex min-h-100 flex-col rounded-xl bg-[#F4F5F7] p-4">
      <div
        className={`mb-4 flex items-center gap-2 border-b border-gray-200 pb-3 ${colorClass}`}
      >
        {icon}
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="ml-auto rounded-full bg-white/70 px-2 py-0.5 text-xs font-bold">
          {tasks.length}
        </span>
      </div>

      <div className="flex-1 space-y-3">
        {tasks.length === 0 ? (
          <div className="mt-10 text-center text-xs text-gray-400">
            {emptyText}
          </div>
        ) : (
          tasks.map((task) => (
            <div
              key={task.task_id}
              onClick={() => onTaskClick(task)}
              className="cursor-pointer rounded-lg border border-l-4 border-gray-200/70 border-l-transparent bg-white p-3 shadow-2xs transition hover:border-l-[#5B3AC9] hover:shadow-md"
            >
              <div className="mb-1 text-xs font-medium text-gray-800">
                {task.task_title}
              </div>
              <div className="flex items-center justify-between text-[10px] text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />{' '}
                  {formatDateTimeShort(task.ended_at)}
                </span>
                {task.category && (
                  <span className="rounded-full bg-[#5B3AC9]/10 px-2 py-0.5 text-[#5B3AC9]">
                    {task.category.name}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
