import { useState } from 'react';
import KanbanColumn from './KanbanColumn';

export default function KanbanBoard({
  columns,
  tasks,
  onMoveTask,
  onTaskClick,
}) {
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task.task_id.toString());
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    setDragOverCol(null);
    const taskId = Number(e.dataTransfer.getData('taskId'));
    onMoveTask(taskId, status);
  };

  return (
    <div className="grid min-w-205 grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
      {columns.map((col) => (
        <KanbanColumn
          key={col.id}
          column={col}
          tasks={tasks.filter((t) => t.status === col.id)}
          isOver={dragOverCol === col.id}
          onDragOver={(e) => {
            e.preventDefault();
            if (dragOverCol !== col.id) setDragOverCol(col.id);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setDragOverCol(null);
            }
          }}
          onDrop={(e) => handleDrop(e, col.id)}
          onTaskDragStart={handleDragStart}
          onTaskClick={onTaskClick}
        />
      ))}
    </div>
  );
}
