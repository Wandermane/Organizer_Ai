import { useState, useEffect } from 'react';
import { X, Trash2 } from 'lucide-react';
import { tasksApi } from '../../api/tasks';
import {
  PRIORITIES,
  STATUS,
  COLUMNS,
  getPriority,
} from '../../constants/tasks';
import { formatDate } from '../../utils/date';

const inputClass =
  'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm transition focus:border-[#5B3AC9] focus:ring-2 focus:ring-[#5B3AC9]/20 focus:outline-none';

function Field({ label, children }) {
  return (
    <div className="flex items-center gap-4">
      <label className="w-24 shrink-0 text-sm font-medium text-gray-600">
        {label}
      </label>
      <div className="flex-1">{children}</div>
    </div>
  );
}

export default function TaskModal({
  isOpen,
  onClose,
  task,
  userId,
  categories,
  onSaved,
}) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState(PRIORITIES[0].value);
  const [endedAt, setEndedAt] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState(STATUS.PLANNED);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.task_title || '');
      setPriority(task.priority || PRIORITIES[0].value);
      setEndedAt(task.ended_at ? task.ended_at.slice(0, 16) : '');
      setCategoryId(task.category_id || '');
      setDescription(task.task_description || '');
      setStatus(task.status || STATUS.PLANNED);
    } else {
      setTitle('');
      setPriority(PRIORITIES[0].value);
      setEndedAt('');
      setCategoryId(categories[0]?.category_id || '');
      setDescription('');
      setStatus(STATUS.PLANNED);
    }
  }, [task, categories, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const currentPriority = getPriority(priority);

  const cyclePriority = () => {
    const idx = PRIORITIES.findIndex((p) => p.value === priority);
    setPriority(PRIORITIES[(idx + 1) % PRIORITIES.length].value);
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
        await tasksApi.update(task.task_id, payload);
      } else {
        await tasksApi.create({ ...payload, user_id: userId });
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
    if (!task || !window.confirm('Удалить эту задачу?')) return;
    try {
      await tasksApi.remove(task.task_id);
      onSaved();
      onClose();
    } catch (err) {
      alert('Не удалось удалить задачу');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-xs"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-md rounded-2xl bg-[#F4F5F7] p-6 text-gray-800 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-semibold">
            {task ? 'Edit task' : 'New task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-md p-1 text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3.5">
          <Field label="Task name">
            <input
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Priority">
            <button
              type="button"
              onClick={cyclePriority}
              title="Нажмите, чтобы сменить приоритет"
              className={`${currentPriority.solid} cursor-pointer rounded-lg px-6 py-1.5 text-xs font-medium transition hover:opacity-90`}
            >
              {currentPriority.label}
            </button>
          </Field>

          <Field label="End to">
            <input
              type="datetime-local"
              value={endedAt}
              onChange={(e) => setEndedAt(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field label="Category">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={`${inputClass} cursor-pointer`}
            >
              <option value="">Без категории</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </Field>

          {task && (
            <Field label="Status">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`${inputClass} cursor-pointer`}
              >
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </Field>
          )}

          <textarea
            rows={5}
            placeholder="add description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} resize-none`}
          />
        </div>

        <div className="mt-5 flex items-end justify-between">
          <div>
            <div className="mb-1 text-xs font-medium text-gray-500">
              Created at
            </div>
            <div className="min-w-27.5 rounded-lg bg-white px-4 py-1.5 text-xs text-gray-600">
              {formatDate(task?.created_at ?? new Date().toISOString())}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {task && (
              <button
                type="button"
                onClick={handleDelete}
                className="cursor-pointer rounded-lg p-2.5 text-red-500 transition hover:bg-red-100"
                title="Удалить задачу"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-[#5B3AC9] px-8 py-2.5 text-sm font-medium text-white shadow-sm shadow-[#5B3AC9]/30 transition hover:bg-[#4c2eb3] disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
