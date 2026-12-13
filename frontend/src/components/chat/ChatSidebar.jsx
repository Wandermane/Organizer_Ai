import { useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { formatDate } from '../../utils/date';

export default function ChatSidebar({
  chats,
  selectedChat,
  onSelect,
  onCreate,
}) {
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (await onCreate(name.trim())) {
      setName('');
      setIsCreating(false);
    }
  };

  return (
    <div className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-[#F8F9FA]">
      <div className="flex items-center justify-between border-b border-gray-200 p-4">
        <h2 className="text-sm font-semibold text-gray-800">Chats</h2>
        <button
          onClick={() => setIsCreating(!isCreating)}
          title="Создать новый чат"
          className="cursor-pointer rounded-lg bg-[#5B3AC9] p-1.5 text-white transition hover:bg-[#4c2eb3]"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {isCreating && (
        <form
          onSubmit={handleSubmit}
          className="border-b border-gray-200 bg-white p-3"
        >
          <input
            type="text"
            placeholder="Название чата..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            className="mb-2 w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs focus:border-[#5B3AC9] focus:outline-none"
          />
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="cursor-pointer px-2 py-1 text-[11px] text-gray-500 hover:text-gray-700"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-[#5B3AC9] px-3 py-1 text-[11px] text-white"
            >
              Создать
            </button>
          </div>
        </form>
      )}

      <div className="flex-1 divide-y divide-gray-100 overflow-y-auto">
        {chats.length === 0 ? (
          <div className="p-6 text-center text-xs text-gray-400">
            Чатов пока нет. Нажмите +, чтобы создать первый.
          </div>
        ) : (
          chats.map((chat) => {
            const isSelected = selectedChat?.chat_id === chat.chat_id;
            return (
              <button
                key={chat.chat_id}
                onClick={() => onSelect(chat)}
                className={`flex w-full cursor-pointer items-center gap-3 p-3.5 text-left transition ${
                  isSelected ? 'bg-[#EFEAFF]' : 'hover:bg-gray-100'
                }`}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#6B5CE7]/15 text-[#5B3AC9]">
                  <Users className="h-4 w-4" />
                </div>
                <div className="overflow-hidden">
                  <div className="truncate text-xs font-semibold text-gray-800">
                    {chat.chat_name || `Чат #${chat.chat_id}`}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    {formatDate(chat.date_of_create)}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
