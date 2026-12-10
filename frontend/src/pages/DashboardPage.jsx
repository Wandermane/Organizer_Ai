import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Plus, 
  LogOut, 
  AlignJustify, 
  X, 
  Archive, 
  RotateCcw, 
  Loader2, 
  Calendar, 
  MessageSquare, 
  Tag,
  BarChart3,
  CalendarClock
} from 'lucide-react';
import { api, authStorage } from '../api/client';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import ChatSection from '../components/ChatSection';
import CategoriesSection from '../components/CategoriesSection';
import StatsSection from '../components/StatsSection';
import ScheduleSection from '../components/ScheduleSection';

const COLUMNS = [
  { id: 'Запланирована', title: 'New' },
  { id: 'В работе', title: 'Active' },
  { id: 'Завершена', title: 'Done' },
  { id: 'Отменена', title: 'Inactive' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = authStorage.getUser();

  const [tasks, setTasks] = useState([]);
  const [archivedTasks, setArchivedTasks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryGroups, setCategoryGroups] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' | 'inactive' | 'archive' | 'categories' | 'chat' | 'stats' | 'schedule'

  // Состояние ИИ-строки
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Состояние модального окна
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    if (!user) return;
    try {
      const [tasksRes, historyRes, catsRes, groupsRes] = await Promise.all([
        api.get('/tasks/', { params: { user_id: user.user_id } }),
        api.get('/task-history/', { params: { user_id: user.user_id } }),
        api.get('/categories/', { params: { user_id: user.user_id } }),
        api.get('/category-groups/', { params: { user_id: user.user_id } }),
      ]);
      setTasks(tasksRes.data);
      setArchivedTasks(historyRes.data);
      setCategories(catsRes.data);
      setCategoryGroups(groupsRes.data);
    } catch (err) {
      console.error('Ошибка загрузки данных:', err);
    }
  };

  // Восстановление задачи из архива обратно в колонку New ("Запланирована")
  const handleRestoreTask = async (taskId) => {
    try {
      await api.patch(`/tasks/${taskId}`, { status: 'Запланирована' });
      await fetchData();
    } catch (err) {
      alert('Не удалось восстановить задачу из архива');
    }
  };

  // Отправка фразы в локальный ИИ-агент по нажатию Enter
  const handleAiSubmit = async (e) => {
    e.preventDefault();
    if (!aiPrompt.trim() || aiLoading) return;
    setAiLoading(true);
    try {
      await api.post('/tasks/ai-parse', {
        user_id: user.user_id,
        prompt: aiPrompt.trim(),
      });
      setAiPrompt('');
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.detail || 'Ошибка при обработке задачи ИИ-агентом');
    } finally {
      setAiLoading(false);
    }
  };

  // Drag & Drop между колонками
  const handleDragStart = (e, task) => {
    e.dataTransfer.setData('taskId', task.task_id.toString());
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    const taskId = Number(e.dataTransfer.getData('taskId'));
    const task = tasks.find((t) => t.task_id === taskId);
    if (!task || task.status === newStatus) return;

    // Оптимистичное обновление интерфейса
    setTasks((prev) =>
      prev.map((t) => (t.task_id === taskId ? { ...t, status: newStatus } : t))
    );

    try {
      await api.patch(`/tasks/${taskId}`, { status: newStatus });
      await fetchData();
    } catch (err) {
      alert('Не удалось обновить статус задачи');
      fetchData();
    }
  };

  const handleLogout = () => {
    authStorage.clear();
    navigate('/login');
  };

  // Фильтрация активных задач
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.task_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.task_description &&
        task.task_description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPriority = priorityFilter === 'ALL' || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  // Фильтрация архивных задач
  const filteredArchive = archivedTasks.filter((entry) => {
    if (!entry.task) return false;
    const matchesSearch =
      entry.task.task_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (entry.task.task_description &&
        entry.task.task_description.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesPriority = priorityFilter === 'ALL' || entry.task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const visibleColumns =
    activeTab === 'inactive'
      ? COLUMNS.filter((c) => c.id === 'Отменена')
      : COLUMNS;

  return (
    <div className="min-h-screen flex bg-[#EBEDF0] text-gray-800">
      {/* Левый сайдбар */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col justify-between p-6 shrink-0">
        <div>
          {/* Логотип */}
          <div className="flex items-center gap-3 mb-10">
            <img src="/logo.png" alt="Logo" className="w-9 h-9 object-contain" />
            <div className="leading-tight font-semibold text-[#6B5CE7] text-base">
              <div>Task</div>
              <div>Manager</div>
            </div>
          </div>

          {/* Навигация */}
          <nav className="space-y-3">
            <button
              onClick={() => setActiveTab('tasks')}
              className={`w-full flex items-center gap-2.5 text-sm font-medium py-1.5 transition cursor-pointer ${
                activeTab === 'tasks'
                  ? 'text-[#5B3AC9]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <AlignJustify className="w-4 h-4" />
              <span>Tasks</span>
            </button>

            <button
              onClick={() => setActiveTab('inactive')}
              className={`w-full flex items-center gap-2.5 text-sm font-medium py-1.5 transition cursor-pointer ${
                activeTab === 'inactive'
                  ? 'text-[#5B3AC9]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <X className="w-4 h-4" />
              <span>Inactive</span>
            </button>

            <button
              onClick={() => setActiveTab('archive')}
              className={`w-full flex items-center justify-between text-sm font-medium py-1.5 transition cursor-pointer ${
                activeTab === 'archive'
                  ? 'text-[#5B3AC9]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Archive className="w-4 h-4" />
                <span>Archive</span>
              </div>
              {archivedTasks.length > 0 && (
                <span className="bg-gray-200 text-gray-600 text-[10px] font-semibold px-1.5 py-0.5 rounded-full">
                  {archivedTasks.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`w-full flex items-center gap-2.5 text-sm font-medium py-1.5 transition cursor-pointer ${
                activeTab === 'categories'
                  ? 'text-[#5B3AC9]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Tag className="w-4 h-4" />
              <span>Categories</span>
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className={`w-full flex items-center gap-2.5 text-sm font-medium py-1.5 transition cursor-pointer ${
                activeTab === 'chat'
                  ? 'text-[#5B3AC9]'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat</span>
            </button>

            <button
              onClick={() => setActiveTab('stats')}
              className={`w-full flex items-center gap-2.5 text-sm font-medium py-1.5 transition cursor-pointer ${
                activeTab === 'stats' ? 'text-[#5B3AC9]' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Statistics</span>
            </button>

            <button
              onClick={() => setActiveTab('schedule')}
              className={`w-full flex items-center gap-2.5 text-sm font-medium py-1.5 transition cursor-pointer ${
                activeTab === 'schedule' ? 'text-[#5B3AC9]' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <CalendarClock className="w-4 h-4" />
              <span>Schedule</span>
            </button>
          </nav>
        </div>

        {/* Выход */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-red-600 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </aside>

      {/* Основная область */}
      <main className="flex-1 p-6 md:p-8 overflow-x-auto">
        {/* 1. ВЕТКА ЧАТА */}
        {activeTab === 'chat' ? (
          <ChatSection currentUser={user} />
        
        /* 2. ВЕТКА КАТЕГОРИЙ */
        ) : activeTab === 'categories' ? (
          <CategoriesSection
            currentUser={user}
            categories={categories}
            groups={categoryGroups}
            onUpdated={fetchData}
          />
        
        /* 3. ВЕТКА СТАТИСТИКИ */
        ) : activeTab === 'stats' ? (
          <StatsSection currentUser={user} />

        /* 4. ВЕТКА РАСПИСАНИЯ */
        ) : activeTab === 'schedule' ? (
          <ScheduleSection 
            currentUser={user} 
            onTaskClick={(task) => {
              setEditingTask(task);
              setModalOpen(true);
            }} 
          />

        /* 5. ВЕТКА ЗАДАЧ (ОСНОВНАЯ) */
        ) : (
          <>
            {/* Верхняя панель управления */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
              {/* Поиск по задачам */}
              <div className="relative w-52">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-1 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-b border-gray-300 pl-6 pr-2 py-1 text-xs focus:outline-none focus:border-[#5B3AC9]"
                />
              </div>

              {/* Главная ИИ-строка ввода задачи */}
              <form onSubmit={handleAiSubmit} className="flex-1 max-w-md">
                <div className="relative">
                  {aiLoading ? (
                    <Loader2 className="w-4 h-4 text-[#5B3AC9] animate-spin absolute left-3 top-1/2 -translate-y-1/2" />
                  ) : (
                    <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  )}
                  <input
                    type="text"
                    disabled={aiLoading}
                    placeholder={
                      aiLoading
                        ? 'ИИ анализирует задачу...'
                        : 'Enter your task (например: Сделать физику к пятнице)'
                    }
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    className="w-full bg-white rounded-[4px] pl-9 pr-4 py-2 text-xs shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#5B3AC9] disabled:opacity-70"
                  />
                </div>
              </form>

              {/* Фильтр приоритета и кнопка + Add New */}
              <div className="flex items-center gap-3">
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="bg-white text-gray-600 text-xs px-3 py-2 rounded-[4px] shadow-2xs focus:outline-none cursor-pointer"
                >
                  <option value="ALL">Priority: All</option>
                  <option value="Низкий">Priority: Low</option>
                  <option value="Средний">Priority: Medium</option>
                  <option value="Высокий">Priority: High</option>
                </select>

                <button
                  onClick={() => {
                    setEditingTask(null);
                    setModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 bg-[#5B3AC9] hover:bg-[#4c2eb3] text-white text-xs font-medium px-4 py-2 rounded-[3px] transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New</span>
                </button>
              </div>
            </div>

            {/* Отображение либо Архива, либо Канбан-доски */}
            {activeTab === 'archive' ? (
              <div className="bg-[#F4F5F7] rounded-md p-6 min-h-[540px]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-gray-800">
                      Completed Tasks Archive
                    </h2>
                    {filteredArchive.length > 0 && (
                      <span className="bg-gray-200 text-gray-600 text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                        {filteredArchive.length}
                      </span>
                    )}
                  </div>
                </div>

                {filteredArchive.length === 0 ? (
                  <div className="flex items-center justify-center h-64 text-sm text-gray-400">
                    В архиве пока нет выполненных задач
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filteredArchive.map((entry) => {
                      const t = entry.task;
                      return (
                        <div
                          key={entry.history_id ?? t.task_id}
                          className="bg-white rounded-md p-4 shadow-2xs flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <h3 className="text-sm font-semibold text-gray-800">
                                {t.task_title}
                              </h3>
                            </div>

                            {t.category && (
                              <span className="inline-block bg-gray-100 text-gray-600 text-[10px] font-medium px-2 py-0.5 rounded-full mb-2">
                                {t.category.name}
                              </span>
                            )}

                            {t.task_description && (
                              <p className="text-xs text-gray-500 mb-3 line-clamp-3">
                                {t.task_description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <span className="flex items-center gap-1.5 text-[10px] text-gray-400">
                              <Calendar className="w-3 h-3" />
                              Закрыто: {new Date(entry.added_at).toLocaleDateString('ru-RU')}
                            </span>

                            <button
                              onClick={() => handleRestoreTask(t.task_id)}
                              className="flex items-center gap-1.5 bg-[#5B3AC9] hover:bg-[#4c2eb3] text-white text-xs font-medium px-3 py-1.5 rounded-[3px] transition cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Restore</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 min-w-[820px]">
                {visibleColumns.map((col) => {
                  const colTasks = filteredTasks.filter((t) => t.status === col.id);
                  return (
                    <div
                      key={col.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, col.id)}
                      className="bg-[#F4F5F7] rounded-md p-3.5 min-h-[540px] flex flex-col"
                    >
                      <div className="flex items-center gap-2 mb-4 px-1">
                        <h2 className="text-sm font-semibold text-gray-800">{col.title}</h2>
                        {colTasks.length > 0 && (
                          <span className="bg-gray-200 text-gray-600 text-[10px] font-semibold w-4 h-4 rounded-full flex items-center justify-center">
                            {colTasks.length}
                          </span>
                        )}
                      </div>

                      <div className="flex-1">
                        {colTasks.map((task) => (
                          <TaskCard
                            key={task.task_id}
                            task={task}
                            onDragStart={handleDragStart}
                            onClick={(t) => {
                              setEditingTask(t);
                              setModalOpen(true);
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Модальное окно создания/редактирования */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editingTask}
        userId={user?.user_id}
        categories={categories}
        onSaved={fetchData}
      />
    </div>
  );
}