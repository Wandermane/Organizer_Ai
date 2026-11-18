import { useState } from 'react';
import Column from '@/components/Column';

export type Status = 'New' | 'Active' | 'Done' | 'Inactive';

export type Task = {
  id: number;
  title: string;
  date: string;
  description: string;
  priority: string;
  category: string;
  status: Status;
};

const initialTasks: Task[] = [];

export default function Board() {
  const [tasks, setTasks] = useState(initialTasks);
  const statuses: Status[] = ['New', 'Active', 'Done', 'Inactive'];

  const moveTask = (taskId: number, status: Status) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? { ...task, status } : task)),
    );
  };

  return (
    <div
      className="
        flex h-full min-w-0 gap-3 overflow-x-auto pb-3
        snap-x snap-mandatory
        md:grid md:grid-cols-4 md:overflow-hidden md:snap-none
      "
    >
      {statuses.map((status) => (
        <Column
          key={status}
          title={status}
          status={status}
          tasks={tasks.filter((task) => task.status === status)}
          onMove={moveTask}
        />
      ))}
    </div>
  );
}
