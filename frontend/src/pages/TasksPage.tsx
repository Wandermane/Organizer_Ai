import { TextAlignJustifyStart } from 'lucide-react';
import { useState } from 'react';
import Board from '@/components/Board';
import Button from '@/components/Button';
import SideBar from '@/components/SideBar';
import TopBar from '@/components/TopBar';

export default function TasksPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full">
      <SideBar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex w-full flex-col gap-5 bg-[#f0f1f7] p-5">
        <div className="flex items-center justify-between gap-5">
          <button
            type="button"
            aria-label="Open sidebar"
            onClick={() => setSidebarOpen(true)}
            className="md:hidden"
          >
            <TextAlignJustifyStart size={18} />
          </button>

          <TopBar />
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="hidden md:inline">Priority:</span>
            <Button label="All" style="filter" />
            <Button label="Low" style="filter" />
            <Button label="Medium" style="filter" />
            <Button label="High" style="filter" />
          </div>

          <Button label="Reset" style="filter" />
        </div>

        <Board />
      </main>
    </div>
  );
}
