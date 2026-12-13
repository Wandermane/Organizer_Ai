export const STATUS = {
  PLANNED: 'Запланирована',
  IN_PROGRESS: 'В работе',
  DONE: 'Завершена',
  CANCELED: 'Отменена',
};

export const CLOSED_STATUSES = [STATUS.DONE, STATUS.CANCELED];

export const COLUMNS = [
  { id: STATUS.PLANNED, title: 'New', dot: 'bg-[#3498DB]' },
  { id: STATUS.IN_PROGRESS, title: 'Active', dot: 'bg-[#5B3AC9]' },
  { id: STATUS.DONE, title: 'Done', dot: 'bg-[#63D458]' },
  { id: STATUS.CANCELED, title: 'Inactive', dot: 'bg-[#707070]' },
];

export const PRIORITIES = [
  {
    value: 'Низкий',
    label: 'Low',
    bar: 'bg-[#63D458]',
    pill: 'bg-[#63D458]/15 text-[#2F8F26]',
    solid: 'bg-[#63D458] text-white',
  },
  {
    value: 'Средний',
    label: 'Medium',
    bar: 'bg-[#FFE64D]',
    pill: 'bg-[#FFE64D]/30 text-[#8A7400]',
    solid: 'bg-[#FFE64D] text-gray-800',
  },
  {
    value: 'Высокий',
    label: 'High',
    bar: 'bg-[#FF8E6E]',
    pill: 'bg-[#FF8E6E]/20 text-[#C2461F]',
    solid: 'bg-[#FF8E6E] text-white',
  },
];

export const DEFAULT_PRIORITY = 'Средний';

export const getPriority = (value) =>
  PRIORITIES.find((p) => p.value === value) ??
  PRIORITIES.find((p) => p.value === DEFAULT_PRIORITY);
