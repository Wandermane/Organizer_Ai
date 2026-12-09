import { Calendar } from 'lucide-react';

const PRIORITY_STYLES = {
  'Низкий': { label: 'Low', bg: 'bg-[#63D458]', text: 'text-white' },
  'Средний': { label: 'Medium', bg: 'bg-[#FFE64D]', text: 'text-gray-800' },
  'Высокий': { label: 'High', bg: 'bg-[#FF8E6E]', text: 'text-white' },
};

export default function TaskCard({ task, onClick, onDragStart }) {
  const priorityInfo = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES['Средний'];

  const formatDate = (isoString) => {
    if (!isoString) return null;
    const d = new Date(isoString);
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onClick={() => onClick(task)}
      className="bg-white p-3 rounded-[4px] shadow-xs border border-transparent hover:border-[#3498DB] transition cursor-pointer select-none mb-2.5"
    >
      {/* Заголовок и бейдж приоритета */}
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <h3 className="text-xs font-semibold text-gray-800 leading-snug line-clamp-2">
          {task.task_title}
        </h3>
        <span
          className={`${priorityInfo.bg} ${priorityInfo.text} text-[10px] font-medium px-2.5 py-0.5 rounded-[3px] shrink-0`}
        >
          {priorityInfo.label}
        </span>
      </div>

      {/* Дата дедлайна и плашка категории */}
      <div className="flex flex-wrap items-center gap-2 mb-1.5">
        {task.ended_at && (
          <div className="flex items-center gap-1 text-[10px] text-gray-500">
            <Calendar className="w-3 h-3" />
            <span>{formatDate(task.ended_at)}</span>
          </div>
        )}
        {task.category && (
          <span className="bg-[#707070] text-white text-[10px] px-2.5 py-0.5 rounded-[3px]">
            {task.category.name}
          </span>
        )}
      </div>

      {/* Краткое описание */}
      {task.task_description && (
        <p className="text-[10px] text-gray-500 line-clamp-2 leading-tight">
          {task.task_description}
        </p>
      )}
    </div>
  );
}
