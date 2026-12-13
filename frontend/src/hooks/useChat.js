import { useState, useEffect, useCallback } from 'react';
import { chatsApi } from '../api/chats';

const POLL_INTERVAL_MS = 3000;

// Логика чата — как в исходном ChatSection:
//  • список чатов грузится при открытии, первый чат выбирается автоматически;
//  • при выборе чата сообщения грузятся сразу и обновляются каждые 3 сек;
//  • прокрутка вниз — только после первичной загрузки и после отправки,
//    но не при фоновом автообновлении (shouldScroll = false).
export default function useChat(currentUser) {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  // Счётчик-сигнал для ChatWindow: растёт, когда нужно прокрутить ленту вниз
  const [scrollTick, setScrollTick] = useState(0);

  const fetchChats = useCallback(async () => {
    try {
      const data = await chatsApi.getAll();
      setChats(data);
      if (data.length > 0) setSelectedChat((prev) => prev ?? data[0]);
    } catch (err) {
      console.error('Ошибка загрузки чатов:', err);
    }
  }, []);

  const fetchMessages = useCallback(async (chatId, shouldScroll = true) => {
    try {
      setMessages(await chatsApi.getMessages(chatId));
      if (shouldScroll) setScrollTick((t) => t + 1);
    } catch (err) {
      console.error('Ошибка загрузки сообщений:', err);
    }
  }, []);

  // Загрузка списка чатов при открытии страницы
  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  // Загрузка сообщений при выборе чата + автообновление каждые 3 сек
  useEffect(() => {
    if (!selectedChat) return;
    fetchMessages(selectedChat.chat_id);

    const interval = setInterval(() => {
      fetchMessages(selectedChat.chat_id, false);
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [selectedChat, fetchMessages]);

  // Возвращают true/false, чтобы компонент знал, очищать ли поле ввода
  const createChat = async (name) => {
    try {
      const chat = await chatsApi.create({
        ownerId: currentUser.user_id,
        name,
      });
      await fetchChats();
      setSelectedChat(chat);
      return true;
    } catch (err) {
      alert('Не удалось создать чат');
      return false;
    }
  };

  const sendMessage = async (text) => {
    if (!selectedChat) return false;
    try {
      await chatsApi.sendMessage(selectedChat.chat_id, {
        senderId: currentUser.user_id,
        text,
      });
      await fetchMessages(selectedChat.chat_id, true);
      return true;
    } catch (err) {
      alert('Не удалось отправить сообщение');
      return false;
    }
  };

  return {
    chats,
    selectedChat,
    setSelectedChat,
    messages,
    scrollTick,
    createChat,
    sendMessage,
  };
}
