import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { getPriority } from '../../constants/tasks';
import { formatDate, isOverdue } from '../../utils/date';

export default function TaskCard({ task, onClick, onDragStart }) {
  const [dragging, setDragging] = useState(false);
  const priority = getPriority(task.priority);
  const overdue = isOverdue(task);
  const draggable = Boolean(onDragStart);

  return (
    <div
      draggable={draggable}
      onDragStart={(e) => {
        setDragging(true);
        onDragStart?.(e, task);
      }}
      onDragEnd={() => setDragging(false)}
      onClick={() => onClick?.(task)}
      className={`group relative mb-2.5 cursor-pointer overflow-hidden rounded-lg border border-gray-200/70 bg-white p-3 pl-4 shadow-xs transition-all duration-150 select-none hover:-translate-y-px hover:border-[#5B3AC9]/40 hover:shadow-md ${
        draggable ? 'cursor-grab active:cursor-grabbing' : ''
      } ${dragging ? 'rotate-1 opacity-50' : ''}`}
    >
      {/* Цветная полоса приоритета */}
      <span
        className={`absolute inset-y-0 left-0 w-1 ${priority.bar}`}
        aria-hidden="true"
      />

      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 text-[13px] leading-snug font-semibold text-gray-800 transition-colors group-hover:text-[#5B3AC9]">
          {task.task_title}
        </h3>
        <span
          className={`${priority.pill} shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold`}
        >
          {priority.label}
        </span>
      </div>

      {task.task_description && (
        <p className="mb-2.5 line-clamp-2 text-[11px] leading-relaxed text-gray-500">
          {task.task_description}
        </p>
      )}

      {(task.ended_at || task.category) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {task.ended_at && (
            <div
              className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                overdue ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'
              }`}
              title={overdue ? 'Срок выполнения истёк' : undefined}
            >
              <Calendar className="h-3 w-3" />
              <span>{formatDate(task.ended_at)}</span>
            </div>
          )}
          {task.category && (
            <span className="rounded-full bg-[#5B3AC9]/10 px-2 py-0.5 text-[10px] font-medium text-[#5B3AC9]">
              {task.category.name}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
