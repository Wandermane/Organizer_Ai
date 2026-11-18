import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Status } from '@/components/Board';

type Props = {
  id: number;
  title: string;
  date: string;
  description: string;
  priority: string;
  category: string;
  status: Status;
};

const priorityStyles: Record<string, string> = {
  Low: 'bg-green-100 text-emerald-700',
  Medium: 'bg-amber-100 text-amber-700',
  High: 'bg-rose-100 text-rose-700',
};

export default function Card({ id, title, date, description, priority, category, status }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    title,
    date,
    description,
    priority,
    category,
    status,
  });

  useEffect(() => {
    setForm({ title, date, description, priority, category, status });
  }, [title, date, description, priority, category, status]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('keydown', handleEscape);

    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  const closeModal = () => {
    setForm({ title, date, description, priority, category, status });
    setIsEditing(false);
    setIsOpen(false);
  };

  const priorityStyle = priorityStyles[priority] ?? 'bg-gray-100 text-gray-700';

  return (
    <>
      <button
        type="button"
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData('taskId', String(id));
          event.dataTransfer.effectAllowed = 'move';
        }}
        onClick={() => setIsOpen(true)}
        className="
          flex w-full cursor-grab flex-col items-start gap-3 rounded-2xl
          border border-black/10 bg-white p-4 text-left shadow-sm
          transition-shadow hover:shadow-md active:cursor-grabbing
        "
      >
        <h3 className="text-lg font-medium leading-tight text-black/85">{title}</h3>

        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${priorityStyle}`}>
            {priority}
          </span>
          <span
            className="
              rounded-full bg-violet-100 px-3 py-1 
              text-xs font-medium text-violet-700
            "
          >
            {category}
          </span>
        </div>

        <time className="text-sm text-black/50">{date}</time>

        <p className="line-clamp-3 text-sm leading-6 text-black/70">{description}</p>
      </button>

      {isOpen && (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
            className="
              relative flex max-h-[85vh] w-full max-w-lg flex-col 
              gap-5 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl
            "
          >
            <button
              type="button"
              aria-label="Close task details"
              onClick={closeModal}
              className="
                absolute right-4 top-4 rounded-full p-2 
                text-black/60 hover:bg-black/5 hover:text-black
              "
            >
              <X size={20} />
            </button>

            {isEditing ? (
              <div className="flex flex-col gap-4 pr-8">
                <h2 className="text-xl font-semibold text-black/85">Edit task</h2>

                <input
                  value={form.title}
                  onChange={(event) => setForm({ ...form, title: event.target.value })}
                  placeholder="Task title"
                  className="
                    w-full rounded-xl border border-black/15 px-3 py-2 text-sm 
                    focus:border-violet-500 focus:outline-none
                  "
                />

                <input
                  type="date"
                  value={form.date}
                  onChange={(event) => setForm({ ...form, date: event.target.value })}
                  className="
                    w-full rounded-xl border border-black/15 px-3 py-2 
                    text-sm focus:border-violet-500 focus:outline-none
                  "
                />

                <select
                  value={form.priority}
                  onChange={(event) => setForm({ ...form, priority: event.target.value })}
                  className="
                    w-full rounded-xl border border-black/15 px-3 py-2 
                    text-sm focus:border-violet-500 focus:outline-none
                  "
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>

                <input
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  placeholder="Category"
                  className="
                    w-full rounded-xl border border-black/15 px-3 py-2 
                    text-sm focus:border-violet-500 focus:outline-none
                  "
                />

                <select
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value as Status })}
                  className="
                    w-full rounded-xl border border-black/15 px-3 py-2 
                    text-sm focus:border-violet-500 focus:outline-none
                  "
                >
                  <option value="New">New</option>
                  <option value="Active">Active</option>
                  <option value="Done">Done</option>
                  <option value="Inactive">Inactive</option>
                </select>

                <textarea
                  rows={5}
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  placeholder="Description"
                  className="
                    w-full rounded-xl border border-black/15 px-3 py-2 text-sm 
                    focus:border-violet-500 focus:outline-none resize-none
                  "
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-xl border border-black/15 px-4 py-2 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="pr-10">
                  <h2 id="task-modal-title" className="text-2xl font-semibold text-black/85">
                    {title}
                  </h2>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${priorityStyle}`}>
                      {priority}
                    </span>
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-700">
                      {category}
                    </span>
                    <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-medium text-sky-700">
                      {status}
                    </span>
                  </div>
                </div>

                <time className="text-sm text-black/50">Due date: {date}</time>

                <div className="border-t border-black/10 pt-5">
                  <h3 className="mb-2 font-medium text-black/80">Description</h3>
                  <p className="whitespace-pre-line leading-7 text-black/70">{description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="
                    flex items-center justify-center gap-2 rounded-xl 
                    bg-violet-600 px-4 py-2 text-sm font-medium text-white
                  "
                >
                  Edit task
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
