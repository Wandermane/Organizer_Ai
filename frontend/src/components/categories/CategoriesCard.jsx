import { useState } from 'react';
import { Tag, Trash2 } from 'lucide-react';

export default function CategoriesCard({
  categories,
  groups,
  onCreate,
  onDelete,
}) {
  const [name, setName] = useState('');
  const [groupId, setGroupId] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (await onCreate({ name: name.trim(), groupId })) setName('');
  };

  return (
    <div className="rounded-xl border border-gray-200/70 bg-white p-6 shadow-xs">
      <div className="mb-4 flex items-center gap-2">
        <Tag className="h-4 w-4 text-[#5B3AC9]" />
        <h2 className="text-sm font-semibold text-gray-800">My Categories</h2>
      </div>

      <form onSubmit={handleSubmit} className="mb-6 space-y-2.5">
        <input
          type="text"
          placeholder="Например: Уборка, Стирка..."
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg bg-[#F4F5F7] px-3 py-2 text-xs transition focus:ring-2 focus:ring-[#5B3AC9] focus:outline-none"
        />
        <div className="flex gap-2">
          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="flex-1 cursor-pointer rounded-lg bg-[#F4F5F7] px-3 py-2 text-xs text-gray-700 focus:outline-none"
          >
            <option value="">Без группы</option>
            {groups.map((g) => (
              <option key={g.category_group_id} value={g.category_group_id}>
                {g.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-[#5B3AC9] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#4c2eb3]"
          >
            Add Category
          </button>
        </div>
      </form>

      <div className="space-y-2">
        {categories.length === 0 ? (
          <p className="text-xs text-gray-400">
            У вас пока нет личных категорий
          </p>
        ) : (
          categories.map((cat) => (
            <div
              key={cat.category_id}
              className="flex items-center justify-between rounded-lg border border-gray-100 bg-[#F8F9FA] px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#5B3AC9]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#5B3AC9]">
                  {cat.name}
                </span>
                {cat.category_group && (
                  <span className="text-[11px] text-gray-500">
                    → {cat.category_group.name}
                  </span>
                )}
              </div>
              <button
                onClick={() => onDelete(cat.category_id)}
                className="cursor-pointer text-gray-400 transition hover:text-red-500"
                title="Удалить категорию"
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
