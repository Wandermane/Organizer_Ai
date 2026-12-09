import { useState } from 'react';
import { FolderPlus, Tag, Trash2 } from 'lucide-react';
import { api } from '../api/client';

export default function CategoriesSection({ currentUser, categories, groups, onUpdated }) {
  const [groupName, setGroupName] = useState('');
  const [catName, setCatName] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('');

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    try {
      await api.post('/category-groups/', {
        user_id: currentUser.user_id,
        name: groupName.trim(),
      });
      setGroupName('');
      onUpdated();
    } catch (err) {
      alert('Ошибка при создании группы');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    try {
      await api.post('/categories/', {
        user_id: currentUser.user_id,
        name: catName.trim(),
        category_group_id: selectedGroupId ? Number(selectedGroupId) : null,
      });
      setCatName('');
      onUpdated();
    } catch (err) {
      alert('Ошибка при создании категории');
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await api.delete(`/categories/${id}`);
      onUpdated();
    } catch (err) {
      alert('Не удалось удалить категорию');
    }
  };

  const handleDeleteGroup = async (id) => {
    try {
      await api.delete(`/category-groups/${id}`);
      onUpdated();
    } catch (err) {
      alert('Не удалось удалить группу');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Левая карточка: Группы категорий */}
      <div className="bg-white rounded-md p-6 shadow-xs border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <FolderPlus className="w-4 h-4 text-[#5B3AC9]" />
          <h2 className="text-sm font-semibold text-gray-800">Category Groups</h2>
        </div>

        <form onSubmit={handleCreateGroup} className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Например: Быт, Учеба..."
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            className="flex-1 bg-[#F4F5F7] rounded-[4px] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#5B3AC9]"
          />
          <button
            type="submit"
            className="bg-[#5B3AC9] hover:bg-[#4c2eb3] text-white text-xs font-medium px-4 py-2 rounded-[3px] transition cursor-pointer"
          >
            Add Group
          </button>
        </form>

        <div className="space-y-2">
          {groups.length === 0 ? (
            <p className="text-xs text-gray-400">У вас пока нет групп категорий</p>
          ) : (
            groups.map((g) => (
              <div
                key={g.category_group_id}
                className="flex items-center justify-between bg-[#F8F9FA] px-3.5 py-2.5 rounded-[4px] border border-gray-100"
              >
                <span className="text-xs font-medium text-gray-800">{g.name}</span>
                <button
                  onClick={() => handleDeleteGroup(g.category_group_id)}
                  className="text-gray-400 hover:text-red-500 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Правая карточка: Категории */}
      <div className="bg-white rounded-md p-6 shadow-xs border border-gray-200">
        <div className="flex items-center gap-2 mb-4">
          <Tag className="w-4 h-4 text-[#5B3AC9]" />
          <h2 className="text-sm font-semibold text-gray-800">My Categories</h2>
        </div>

        <form onSubmit={handleCreateCategory} className="space-y-2.5 mb-6">
          <input
            type="text"
            placeholder="Например: Уборка, Стирка..."
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            className="w-full bg-[#F4F5F7] rounded-[4px] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#5B3AC9]"
          />
          <div className="flex gap-2">
            <select
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="flex-1 bg-[#F4F5F7] text-gray-700 text-xs px-3 py-2 rounded-[4px] focus:outline-none cursor-pointer"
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
              className="bg-[#5B3AC9] hover:bg-[#4c2eb3] text-white text-xs font-medium px-4 py-2 rounded-[3px] transition cursor-pointer"
            >
              Add Category
            </button>
          </div>
        </form>

        <div className="space-y-2">
          {categories.length === 0 ? (
            <p className="text-xs text-gray-400">У вас пока нет личных категорий</p>
          ) : (
            categories.map((cat) => (
              <div
                key={cat.category_id}
                className="flex items-center justify-between bg-[#F8F9FA] px-3.5 py-2.5 rounded-[4px] border border-gray-100"
              >
                <div className="flex items-center gap-2">
                  <span className="bg-[#707070] text-white text-[11px] px-2.5 py-0.5 rounded-[3px]">
                    {cat.name}
                  </span>
                  {cat.category_group && (
                    <span className="text-[11px] text-gray-500">
                      → {cat.category_group.name}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => handleDeleteCategory(cat.category_id)}
                  className="text-gray-400 hover:text-red-500 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
