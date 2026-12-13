import { CLOSED_STATUSES } from '../constants/tasks';

const LOCALE = 'ru-RU';

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString(LOCALE, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null;

export const formatDateTimeShort = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString(LOCALE, {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

export const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
  });

export const isOverdue = (task) =>
  Boolean(task.ended_at) &&
  !CLOSED_STATUSES.includes(task.status) &&
  new Date(task.ended_at).getTime() < Date.now();
