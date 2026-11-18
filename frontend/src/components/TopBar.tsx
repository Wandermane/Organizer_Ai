import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import Input from './Input';
import Select from './Select';

const fieldClassName =
  'w-full rounded-xl border border-black/15 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none';

const priorities = ['Low', 'Medium', 'High'];
const statuses = ['New', 'Active', 'Done', 'Inactive'];

export default function TopBar() {
  const [isOpen, setIsOpen] = useState(false);

  const closeModal = () => setIsOpen(false);

  return (
    <>
      <div className="flex w-full justify-between gap-3">
        <input
          type="search"
          aria-label="Search tasks by name"
          placeholder="Search by name ..."
          className="
            w-full rounded-full border border-black/25 px-3 
            py-1.5 focus:outline-none md:w-full md:rounded-xl
          "
        />

        <button
          type="button"
          aria-label="Add new task"
          onClick={() => setIsOpen(true)}
          className="
            flex h-10 w-10 items-center justify-center gap-1 rounded-full 
            bg-[#5b3ac9] px-2 text-white md:w-auto md:rounded-xl
          "
        >
          <Plus size={24} />
          <span className="hidden w-25 md:inline">Add New</span>
        </button>
      </div>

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
            aria-labelledby="new-task-title"
            className="relative flex max-h-[85vh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close add task modal"
              onClick={closeModal}
              className="absolute right-4 top-4 rounded-full p-2 text-black/60 hover:bg-black/5"
            >
              <X size={20} />
            </button>

            <h2 id="new-task-title" className="pr-8 text-xl font-semibold">
              Add new task
            </h2>

            <form className="flex flex-col gap-4">
              <Input
                label="Task title"
                placeholder="Task title"
                required
                autoFocus
                className={fieldClassName}
              />

              <Input label="Due date" type="date" className={fieldClassName} />

              <label className="flex flex-col gap-2 text-sm text-black/60">
                <span>Priority</span>
                <Select defaultValue="Low">
                  {priorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </Select>
              </label>

              <Input label="Category" placeholder="Category" className={fieldClassName} />

              <label className="flex flex-col gap-2 text-sm text-black/60">
                <span>Status</span>
                <Select defaultValue="New">
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Select>
              </label>

              <label className="flex flex-col gap-2 text-sm text-black/60">
                <span>Description</span>
                <textarea className={`${fieldClassName} resize-none`} rows={3} />
              </label>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-black/15 px-4 py-2 text-sm"
                >
                  Cancel
                </button>
                <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2">
                  <span className="text-sm font-medium text-white">Add task</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
