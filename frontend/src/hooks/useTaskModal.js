import { useState } from 'react';

// Состояние модального окна задачи (создание / редактирование)
export default function useTaskModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [task, setTask] = useState(null);

  return {
    isOpen,
    task,
    openCreate: () => {
      setTask(null);
      setIsOpen(true);
    },
    openEdit: (t) => {
      setTask(t);
      setIsOpen(true);
    },
    close: () => setIsOpen(false),
  };
}
