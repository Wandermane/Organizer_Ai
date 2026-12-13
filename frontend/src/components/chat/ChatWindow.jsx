import { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { formatTime } from '../../utils/date';

export default function ChatWindow({
  chat,
  messages,
  currentUserId,
  scrollTick,
  onSend,
}) {
  const [text, setText] = useState('');
  const endRef = useRef(null);

  // Прокрутка вниз по сигналу от useChat (первичная загрузка и отправка),
  // но не при фоновом автообновлении
  useEffect(() => {
    if (!scrollTick) return;
    const timer = setTimeout(
      () => endRef.current?.scrollIntoView({ behavior: 'smooth' }),
      100
    );
    return () => clearTimeout(timer);
  }, [scrollTick]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText('');
    const ok = await onSend(value);
    if (!ok) setText(value); // возвращаем текст, если отправка не удалась
  };

  if (!chat) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#F4F5F7] text-xs text-gray-400">
        Выберите чат слева или создайте новый
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col bg-[#F4F5F7]">
      <div className="flex items-center gap-2.5 border-b border-gray-200 bg-white px-6 py-3.5">
        <MessageSquare className="h-4 w-4 text-[#5B3AC9]" />
        <h3 className="text-sm font-semibold text-gray-800">
          {chat.chat_name || `Чат #${chat.chat_id}`}
        </h3>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="pt-20 text-center text-xs text-gray-400">
            Сообщений пока нет. Напишите первым!
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender_id === currentUserId;
            const senderName = msg.sender
              ? `${msg.sender.first_name} ${msg.sender.second_name}`
              : `User #${msg.sender_id}`;

            return (
              <div
                key={msg.message_id}
                className={`flex max-w-[70%] flex-col ${
                  isMine ? 'ml-auto items-end' : 'mr-auto items-start'
                }`}
              >
                {!isMine && (
                  <span className="mb-1 px-1 text-[10px] font-medium text-gray-500">
                    {senderName}
                  </span>
                )}
                <div
                  className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-2xs ${
                    isMine
                      ? 'rounded-br-sm bg-[#5B3AC9] text-white'
                      : 'rounded-bl-sm bg-white text-gray-800'
                  }`}
                >
                  <p className="wrap-break-words whitespace-pre-wrap">
                    {msg.message_text}
                  </p>
                  <div
                    className={`mt-1 text-right text-[9px] ${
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
        <div ref={endRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2.5 border-t border-gray-200 bg-white p-3.5"
      >
        <input
          type="text"
          placeholder="Напишите сообщение..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 rounded-lg bg-[#F4F5F7] px-3.5 py-2 text-xs focus:ring-2 focus:ring-[#5B3AC9] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#5B3AC9] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#4c2eb3] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span>Send</span>
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
