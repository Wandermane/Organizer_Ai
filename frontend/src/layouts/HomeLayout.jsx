import {
  NavLink,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  AlignJustify,
  X,
  Archive,
  Tag,
  MessageSquare,
  BarChart3,
  CalendarClock,
  LogOut,
} from 'lucide-react';
import { authStorage } from '../api/client';
import logo from '../assets/logo.png';

const NAV_GROUPS = [
  {
    title: 'Board',
    items: [
      { to: '/tasks', label: 'Tasks', icon: AlignJustify },
      { to: '/inactive', label: 'Inactive', icon: X },
      { to: '/archive', label: 'Archive', icon: Archive },
    ],
  },
  {
    title: 'Workspace',
    items: [
      { to: '/categories', label: 'Categories', icon: Tag },
      { to: '/chat', label: 'Chat', icon: MessageSquare },
      { to: '/stats', label: 'Statistics', icon: BarChart3 },
      { to: '/schedule', label: 'Schedule', icon: CalendarClock },
    ],
  },
];

export default function HomeLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    authStorage.clear();
    navigate('/login');
  };

  if (!authStorage.getUser()) return <Navigate to="/login" replace />;

  const { pathname } = useLocation();
  const isFullBleed = pathname.startsWith('/chat');

  return (
    <div className="flex h-screen w-full bg-[#EBEDF0] text-gray-800">
      <aside className="flex w-60 shrink-0 flex-col justify-between border-r border-gray-200/80 bg-white">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex items-center gap-3 px-6 pt-6 pb-5">
            <img src={logo} className="flex w-12 items-center justify-center" />
            <h2 className="text-base leading-tight font-semibold tracking-tight text-[#5B3AC9]">
              Task
              <br />
              Manager
            </h2>
          </div>

          <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-2">
            {NAV_GROUPS.map((group) => (
              <div key={group.title}>
                <span className="mb-2 block px-3 text-[10px] font-semibold tracking-[0.12em] text-gray-400 uppercase">
                  {group.title}
                </span>

                <div className="space-y-1">
                  {group.items.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-[#5B3AC9]/40 ${
                          isActive
                            ? 'bg-[#5B3AC9]/10 text-[#5B3AC9]'
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span
                            className={`absolute top-1/2 -left-3 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[#5B3AC9] transition-opacity ${
                              isActive ? 'opacity-100' : 'opacity-0'
                            }`}
                          />
                          <Icon
                            className={`h-4.5 w-4.5 shrink-0 transition-colors ${
                              isActive
                                ? 'text-[#5B3AC9]'
                                : 'text-gray-400 group-hover:text-gray-600'
                            }`}
                            strokeWidth={isActive ? 2.25 : 2}
                          />
                          <span>{label}</span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-gray-100 p-3">
          <button
            onClick={handleLogout}
            className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors outline-none hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-500/30"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0 text-gray-400 transition-colors group-hover:text-red-500" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <main
        className={`flex-1 ${
          isFullBleed ? 'overflow-hidden' : 'overflow-auto p-6'
        }`}
      >
        <Outlet />
      </main>
    </div>
  );
}
