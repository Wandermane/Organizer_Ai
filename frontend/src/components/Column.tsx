import Card from '@/components/Card';
import type { Status, Task } from '@/components/Board';

type Props = {
  title: string;
  status: Status;
  tasks: Task[];
  onMove: (taskId: number, status: Status) => void;
};

export default function Column({ title, status, tasks, onMove }: Props) {
  return (
    <section
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const taskId = Number(event.dataTransfer.getData('taskId'));

        if (taskId) onMove(taskId, status);
      }}
      className="
        h-full w-[82vw] shrink-0 snap-start
        md:w-full md:rounded-xl md:border md:border-black/20
        md:bg-white md:p-3.5 md:shadow-xl
      "
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-lg font-medium text-black/85">{title}</span>
        <span className="rounded-full bg-black/25 px-2 py-0.5 text-sm font-medium">
          {tasks.length}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {tasks.map((task) => (
          <Card key={task.id} {...task} />
        ))}
      </div>
    </section>
  );
}
