// Настройка Axion и запросы к FastAPI
// файл связывает интерфейс сбэкендом и сохраняет данные вошедшего пользователя в localStorage 
// (чтобы user_id подставлялся автоматически)
import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
});

export const authStorage = {
  getUser: () => {
    const data = localStorage.getItem('organizer_user');
    return data ? JSON.parse(data) : null;
  },
  setUser: (user, token) => {
    localStorage.setItem('organizer_user', JSON.stringify(user));
    if (token) localStorage.setItem('organizer_token', token);
  },
  clear: () => {
    localStorage.removeItem('organizer_user');
    localStorage.removeItem('organizer_token');
  },
};
