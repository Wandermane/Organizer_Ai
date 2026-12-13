import { useState } from 'react';
import { FolderPlus, Trash2 } from 'lucide-react';

export default function CategoryGroupsCard({ groups, onCreate, onDelete }) {
  const [name, setName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (await onCreate(name.trim())) setName('');
  };

  return (
    <div className="rounded-xl border border-gray-200/70 bg-white p-6 shadow-xs">
      <div className="mb-4 flex items-center gap-2">
        <FolderPlus className="h-4 w-4 text-[#5B3AC9]" />
        <h2 className="text-sm font-semibold text-gray-800">Category Groups</h2>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 flex gap-2">
        <input
          type="text"
          placeholder="Например: Быт, Учеба..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded-lg bg-[#F4F5F7] px-3 py-2 text-xs transition focus:ring-2 focus:ring-[#5B3AC9] focus:outline-none"
        />
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-[#5B3AC9] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#4c2eb3]"
        >
          Add Group
        </button>
      </form>

      <div className="space-y-2">
        {groups.length === 0 ? (
          <p className="text-xs text-gray-400">
            У вас пока нет групп категорий
          </p>
        ) : (
          groups.map((g) => (
            <div
              key={g.category_group_id}
              className="flex items-center justify-between rounded-lg border border-gray-100 bg-[#F8F9FA] px-3.5 py-2.5"
            >
              <span className="text-xs font-medium text-gray-800">
                {g.name}
              </span>
              <button
                onClick={() => onDelete(g.category_group_id)}
                className="cursor-pointer text-gray-400 transition hover:text-red-500"
                title="Удалить группу"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
