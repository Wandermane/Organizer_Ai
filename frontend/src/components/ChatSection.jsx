import { useState, useEffect, useRef } from 'react';
import { Send, Plus, MessageSquare, Users } from 'lucide-react';
import { api } from '../api/client';

export default function ChatSection({ currentUser }) {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [newChatName, setNewChatName] = useState('');
  const [isCreatingChat, setIsCreatingChat] = useState(false);

  const messagesEndRef = useRef(null);

  // Загрузка списка чатов при открытии вкладки
  useEffect(() => {
    fetchChats();
  }, []);

  // Загрузка сообщений при выборе чата + автообновление каждые 3 сек
  useEffect(() => {
    if (!selectedChat) return;
    fetchMessages(selectedChat.chat_id);

    const interval = setInterval(() => {
      fetchMessages(selectedChat.chat_id, false);
    }, 3000);

    return () => clearInterval(interval);
  }, [selectedChat]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchChats = async () => {
    try {
      const res = await api.get('/chats/');
      setChats(res.data);
      if (res.data.length > 0 && !selectedChat) {
        setSelectedChat(res.data[0]);
      }
    } catch (err) {
      console.error('Ошибка загрузки чатов:', err);
    }
  };

  const fetchMessages = async (chatId, shouldScroll = true) => {
    try {
      const res = await api.get(`/chats/${chatId}/messages`);
      setMessages(res.data);
      if (shouldScroll) {
        setTimeout(scrollToBottom, 100);
      }
    } catch (err) {
      console.error('Ошибка загрузки сообщений:', err);
    }
  };

  const handleCreateChat = async (e) => {
    e.preventDefault();
    if (!newChatName.trim()) return;
    try {
      const res = await api.post('/chats/', {
        chat_owner_id: currentUser.user_id,
        chat_type: 'group',
        chat_name: newChatName.trim(),
      });
      setNewChatName('');
      setIsCreatingChat(false);
      await fetchChats();
      setSelectedChat(res.data);
    } catch (err) {
      alert('Не удалось создать чат');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat) return;
    const text = newMessage.trim();
    setNewMessage('');

    try {
      await api.post(`/chats/${selectedChat.chat_id}/messages`, {
        sender_id: currentUser.user_id,
        message_text: text,
      });
      await fetchMessages(selectedChat.chat_id, true);
    } catch (err) {
      alert('Не удалось отправить сообщение');
      setNewMessage(text);
    }
  };

  const formatTime = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="bg-white rounded-md shadow-xs border border-gray-200 flex h-[600px] overflow-hidden">
      {/* Левая колонка: список чатов */}
      <div className="w-64 border-r border-gray-200 bg-[#F8F9FA] flex flex-col">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-800">Chats</h2>
          <button
            onClick={() => setIsCreatingChat(!isCreatingChat)}
            title="Создать новый чат"
            className="p-1.5 bg-[#5B3AC9] hover:bg-[#4c2eb3] text-white rounded-[3px] transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Форма создания чата */}
        {isCreatingChat && (
          <form onSubmit={handleCreateChat} className="p-3 bg-white border-b border-gray-200">
            <input
              type="text"
              placeholder="Название чата..."
              value={newChatName}
              onChange={(e) => setNewChatName(e.target.value)}
              autoFocus
              className="w-full border border-gray-300 rounded-[3px] px-2.5 py-1.5 text-xs mb-2 focus:outline-none focus:border-[#5B3AC9]"
            />
            <div className="flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setIsCreatingChat(false)}
                className="text-[11px] text-gray-500 px-2 py-1 hover:text-gray-700 cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="submit"
                className="bg-[#5B3AC9] text-white text-[11px] px-3 py-1 rounded-[3px] cursor-pointer"
              >
                Создать
              </button>
            </div>
          </form>
        )}

        {/* Список доступных чатов */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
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
                  onClick={() => setSelectedChat(chat)}
                  className={`w-full text-left p-3.5 flex items-center gap-3 transition cursor-pointer ${
                    isSelected ? 'bg-[#EFEAFF] border-r-2 border-[#5B3AC9]' : 'hover:bg-gray-100'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-[#6B5CE7]/15 text-[#5B3AC9] flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-xs font-semibold text-gray-800 truncate">
                      {chat.chat_name || `Чат #${chat.chat_id}`}
                    </div>
                    <div className="text-[10px] text-gray-400">
                      {new Date(chat.date_of_create).toLocaleDateString('ru-RU')}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Правая колонка: область переписки */}
      <div className="flex-1 flex flex-col bg-[#F4F5F7]">
        {selectedChat ? (
          <>
            {/* Шапка выбранного чата */}
            <div className="px-6 py-3.5 bg-white border-b border-gray-200 flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-[#5B3AC9]" />
              <h3 className="text-sm font-semibold text-gray-800">
                {selectedChat.chat_name || `Чат #${selectedChat.chat_id}`}
              </h3>
            </div>

            {/* Лента сообщений */}
            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {messages.length === 0 ? (
                <div className="text-center text-xs text-gray-400 my-auto pt-20">
                  Сообщений пока нет. Напишите первым!
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender_id === currentUser.user_id;
                  const senderName = msg.sender
                    ? `${msg.sender.first_name} ${msg.sender.second_name}`
                    : `User #${msg.sender_id}`;

                  return (
                    <div
                      key={msg.message_id}
                      className={`flex flex-col max-w-[70%] ${
                        isMine ? 'ml-auto items-end' : 'mr-auto items-start'
                      }`}
                    >
                      {!isMine && (
                        <span className="text-[10px] font-medium text-gray-500 mb-1 px-1">
                          {senderName}
                        </span>
                      )}

                      <div
                        className={`px-3.5 py-2 rounded-lg text-xs leading-relaxed shadow-2xs ${
                          isMine
                            ? 'bg-[#5B3AC9] text-white rounded-br-none'
                            : 'bg-white text-gray-800 rounded-bl-none'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{msg.message_text}</p>
                        <div
                          className={`text-[9px] mt-1 text-right ${
                            isMine ? 'text-purple-200' : 'text-gray-400'
                          }`}
                        >
                          {formatTime(msg.sent_at)}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Поле ввода нового сообщения */}
            <form
              onSubmit={handleSendMessage}
              className="p-3.5 bg-white border-t border-gray-200 flex items-center gap-2.5"
            >
              <input
                type="text"
                placeholder="Напишите сообщение..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 bg-[#F4F5F7] rounded-[4px] px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#5B3AC9]"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="bg-[#5B3AC9] hover:bg-[#4c2eb3] disabled:opacity-50 text-white px-4 py-2 rounded-[3px] text-xs font-medium flex items-center gap-1.5 transition cursor-pointer"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-xs text-gray-400">
            Выберите чат слева или создайте новый
          </div>
        )}
      </div>
    </div>
  );
}