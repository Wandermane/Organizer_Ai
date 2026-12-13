import { api } from './client';

export const chatsApi = {
  getAll: () => api.get('/chats/').then((r) => r.data),

  create: ({ ownerId, name }) =>
    api
      .post('/chats/', {
        chat_owner_id: ownerId,
        chat_type: 'group',
        chat_name: name,
      })
      .then((r) => r.data),

  getMessages: (chatId) =>
    api.get(`/chats/${chatId}/messages`).then((r) => r.data),

  sendMessage: (chatId, { senderId, text }) =>
    api
      .post(`/chats/${chatId}/messages`, {
        sender_id: senderId,
        message_text: text,
      })
      .then((r) => r.data),
};
