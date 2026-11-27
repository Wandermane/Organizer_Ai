import { LogOut, Menu } from 'lucide-react';

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function SideBar({ open, onClose }: Props) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
        />
      )}

      <aside
        aria-label="Navigation"
        className={`
          fixed inset-y-0 left-0 z-40 w-2/3 shrink-0
          border-r border-black/25 bg-white px-4 py-5
          transition-transform duration-300 motion-reduce:transition-none
          ${open ? 'translate-x-0' : '-translate-x-full'}
          md:static md:w-1/6 md:translate-x-0
          flex flex-col justify-between
        `}
      >
        <div>
          <span className="text-2xl font-semibold text-[#704de3]">Task Manager</span>
          <div className="mt-10 flex justify-start">
            <a
              href="/"
              aria-current="page"
              className="
                group flex w-full items-center gap-3 rounded-xl px-3 py-2.5
                font-medium text-black/85 text-base
                transition-all duration-200
              "
            >
              <Menu size={18} />
              <span>Tasks</span>
            </a>
          </div>
        </div>

        <a href="/login" className="flex items-center gap-5 text-black/85 text-base">
          <LogOut size={18} />
          <span>Logout</span>
        </a>
      </aside>
    </>
  );
}
