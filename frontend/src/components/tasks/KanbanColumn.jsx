import { Inbox } from 'lucide-react';
import TaskCard from './TaskCard';

export default function KanbanColumn({
  column,
  tasks,
  isOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onTaskDragStart,
  onTaskClick,
}) {
  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`flex min-h-160 flex-col rounded-xl border-2 p-3.5 transition-colors ${
        isOver
          ? 'border-dashed border-[#5B3AC9]/50 bg-[#5B3AC9]/5'
          : 'border-transparent bg-[#F4F5F7]'
      }`}
    >
      <div className="mb-4 flex items-center gap-2 px-1">
        <span className={`h-2 w-2 rounded-full ${column.dot}`} />
        <h2 className="text-sm font-semibold text-gray-800">{column.title}</h2>
        {tasks.length > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-200 px-1.5 text-[10px] font-semibold text-gray-600">
            {tasks.length}
          </span>
        )}
      </div>

      <div className="flex-1">
        {tasks.length === 0 ? (
          <div className="flex h-32 flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-300 text-[11px] text-gray-400">
            <Inbox className="h-5 w-5" strokeWidth={1.5} />
            <span>Нет задач</span>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.task_id}
              task={task}
              onDragStart={onTaskDragStart}
              onClick={onTaskClick}
            />
          ))
        )}
      </div>
    </div>
  );
}
