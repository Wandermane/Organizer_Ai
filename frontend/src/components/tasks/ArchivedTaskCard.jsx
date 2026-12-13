import { Calendar, RotateCcw } from 'lucide-react';
import { formatDate } from '../../utils/date';

export default function ArchivedTaskCard({ entry, onRestore }) {
  const task = entry.task;

  return (
    <div className="flex flex-col justify-between rounded-lg border border-gray-200/70 bg-white p-4 shadow-xs transition hover:shadow-md">
      <div>
        <h3 className="mb-2 text-[13px] font-semibold text-gray-800">
          {task.task_title}
        </h3>

        {task.category && (
          <span className="mb-2 inline-block rounded-full bg-[#5B3AC9]/10 px-2 py-0.5 text-[10px] font-medium text-[#5B3AC9]">
            {task.category.name}
          </span>
        )}

        {task.task_description && (
          <p className="mb-3 line-clamp-3 text-xs leading-relaxed text-gray-500">
            {task.task_description}
          </p>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 pt-3">
        <span className="flex items-center gap-1.5 text-[10px] text-gray-400">
          <Calendar className="h-3 w-3" />
          Закрыто: {formatDate(entry.added_at)}
        </span>

        <button
          onClick={() => onRestore(task.task_id)}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#5B3AC9] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#4c2eb3] focus-visible:ring-2 focus-visible:ring-[#5B3AC9]/40 focus-visible:outline-none active:scale-[0.98]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Restore</span>
        </button>
      </div>
    </div>
  );
}
