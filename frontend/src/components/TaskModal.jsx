import { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { api } from '../api/client';

const PRIORITIES = [
  { value: 'Низкий', label: 'Low', bg: 'bg-[#63D458] text-white' },
  { value: 'Средний', label: 'Medium', bg: 'bg-[#FFE64D] text-gray-800' },
  { value: 'Высокий', label: 'High', bg: 'bg-[#FF8E6E] text-white' },
];

export default function TaskModal({ isOpen, onClose, task, userId, categories, onSaved }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Низкий');
  const [endedAt, setEndedAt] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Запланирована');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.task_title || '');
      setPriority(task.priority || 'Низкий');
      setEndedAt(task.ended_at ? task.ended_at.slice(0, 16) : '');
      setCategoryId(task.category_id || '');
      setDescription(task.task_description || '');
      setStatus(task.status || 'Запланирована');
    } else {
      setTitle('');
      setPriority('Низкий');
      setEndedAt('');
      setCategoryId(categories[0]?.category_id || '');
      setDescription('');
      setStatus('Запланирована');
    }
  }, [task, categories, isOpen]);

  if (!isOpen) return null;

  const cyclePriority = () => {
    const idx = PRIORITIES.findIndex((p) => p.value === priority);
    const next = PRIORITIES[(idx + 1) % PRIORITIES.length];
    setPriority(next.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        task_title: title.trim(),
        task_description: description.trim() || null,
        ended_at: endedAt ? new Date(endedAt).toISOString() : null,
        category_id: categoryId ? Number(categoryId) : null,
        priority,
        status,
      };

      if (task) {
        await api.patch(`/tasks/${task.task_id}`, payload);
      } else {
        await api.post('/tasks/', { ...payload, user_id: userId });
      }
      onSaved();
      onClose();
    } catch (err) {
      alert(err.response?.data?.detail || 'Ошибка при сохранении задачи');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!task || !confirm('Удалить эту задачу?')) return;
    try {
      await api.delete(`/tasks/${task.task_id}`);
      onSaved();
      onClose();
    } catch (err) {
      alert('Не удалось удалить задачу');
    }
  };

  const currentPriorityObj = PRIORITIES.find((p) => p.value === priority) || PRIORITIES[0];
  const createdFormatted = task?.created_at
    ? new Date(task.created_at).toLocaleDateString('ru-RU')
    : new Date().toLocaleDateString('ru-RU');

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-[#EAEBEF] w-full max-w-md rounded-lg shadow-xl p-6 relative text-gray-800"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Поля как на скриншоте 4 */}
        <div className="space-y-3.5 mt-2">
          <div className="flex items-center justify-between gap-4">
            <label className="text-base font-medium w-28 shrink-0">Task name</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 bg-white rounded-[4px] px-3 py-1.5 text-sm shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#5B3AC9]"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="text-base font-medium w-28 shrink-0">Priority</label>
            <button
              type="button"
              onClick={cyclePriority}
              title="Нажмите, чтобы сменить приоритет"
              className={`${currentPriorityObj.bg} px-6 py-1 rounded-[4px] text-xs font-medium cursor-pointer transition`}
            >
              {currentPriorityObj.label}
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <label className="text-base font-medium w-28 shrink-0">End to</label>
            <input
              type="datetime-local"
              value={endedAt}
              onChange={(e) => setEndedAt(e.target.value)}
              className="flex-1 bg-white rounded-[4px] px-3 py-1.5 text-sm shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#5B3AC9]"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="text-base font-medium w-28 shrink-0">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="bg-[#707070] text-white text-xs font-medium px-3 py-1.5 rounded-[4px] focus:outline-none cursor-pointer"
            >
              <option value="">Без категории</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {task && (
            <div className="flex items-center gap-4">
              <label className="text-base font-medium w-28 shrink-0">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="bg-white text-gray-700 text-xs font-medium px-3 py-1.5 rounded-[4px] shadow-2xs focus:outline-none"
              >
                <option value="Запланирована">New</option>
                <option value="В работе">Active</option>
                <option value="Завершена">Done</option>
                <option value="Отменена">Inactive</option>
              </select>
            </div>
          )}

          <div className="pt-1">
            <textarea
              rows={5}
              placeholder="add description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white rounded-md p-3 text-sm shadow-2xs resize-none focus:outline-none focus:ring-2 focus:ring-[#5B3AC9]"
            />
          </div>
        </div>

        {/* Нижняя панель: Created at + Save */}
        <div className="flex items-end justify-between mt-4">
          <div>
            <div className="text-xs font-medium text-gray-700 mb-1">Created at</div>
            <div className="bg-white px-4 py-1.5 rounded-[4px] text-xs text-gray-600 shadow-2xs min-w-[110px]">
              {createdFormatted}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {task && (
              <button
                type="button"
                onClick={handleDelete}
                className="p-2.5 text-red-500 hover:bg-red-100 rounded-[4px] transition cursor-pointer"
                title="Удалить задачу"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="bg-[#5B3AC9] hover:bg-[#4c2eb3] text-white font-medium px-8 py-2.5 rounded-[4px] text-sm transition cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
