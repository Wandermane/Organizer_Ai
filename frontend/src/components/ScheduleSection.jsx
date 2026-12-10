import { useState, useEffect } from 'react';
import { Calendar, AlertCircle, Clock, CalendarDays, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';

export default function ScheduleSection({ currentUser, onTaskClick }) {
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSchedule();
  }, []);

  const fetchSchedule = async () => {
    try {
      const res = await api.get('/schedule/', { params: { user_id: currentUser.user_id } });
      setSchedule(res.data);
    } catch (err) {
      console.error('Ошибка загрузки расписания:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  if (loading) return <div className="text-sm text-gray-400 p-6">Загрузка расписания...</div>;
  if (!schedule) return null;

  // Компонент для колонки
  const Column = ({ title, icon, tasks, colorClass, emptyText }) => (
    <div className="bg-[#F4F5F7] rounded-md p-4 flex flex-col min-h-[400px]">
      <div className={`flex items-center gap-2 mb-4 pb-3 border-b border-gray-200 ${colorClass}`}>
        {icon}
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="bg-white/50 text-xs px-2 py-0.5 rounded-full font-bold ml-auto">
          {tasks.length}
        </span>
      </div>
      <div className="space-y-3 flex-1">
        {tasks.length === 0 ? (
          <div className="text-xs text-gray-400 text-center mt-10">{emptyText}</div>
        ) : (
          tasks.map((task) => (
            <div 
              key={task.task_id} 
              onClick={() => onTaskClick(task)}
              className="bg-white p-3 rounded shadow-2xs border-l-4 border-transparent hover:border-[#5B3AC9] cursor-pointer transition"
            >
              <div className="font-medium text-xs text-gray-800 mb-1">{task.task_title}</div>
              <div className="flex items-center justify-between text-[10px] text-gray-500">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {formatDate(task.ended_at)}
                </span>
                {task.category && (
                  <span className="bg-gray-100 px-1.5 py-0.5 rounded">{task.category.name}</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <CalendarDays className="w-5 h-5 text-[#5B3AC9]" />
        <h2 className="text-lg font-semibold text-gray-800">Your Schedule</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Column 
          title="Overdue" 
          icon={<AlertCircle className="w-4 h-4" />} 
          tasks={schedule.overdue} 
          colorClass="text-red-600" 
          emptyText="Нет просроченных задач"
        />
        <Column 
          title="Today" 
          icon={<Clock className="w-4 h-4" />} 
          tasks={schedule.today} 
          colorClass="text-[#5B3AC9]" 
          emptyText="На сегодня задач нет"
        />
        <Column 
          title="This Week" 
          icon={<Calendar className="w-4 h-4" />} 
          tasks={schedule.this_week} 
          colorClass="text-gray-700" 
          emptyText="На неделе задач нет"
        />
      </div>
    </div>
  );
}