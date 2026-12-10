import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer,
} from 'recharts';
import { BarChart3, PieChart as PieIcon, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '../api/client';

const STATUS_COLORS = {
  'Запланирована': '#5B3AC9',
  'В работе': '#3498DB',
  'Завершена': '#63D458',
  'Отменена': '#FF8E6E',
};

const PRIORITY_COLORS = {
  'Низкий': '#63D458',
  'Средний': '#FFE64D',
  'Высокий': '#FF8E6E',
};

const CATEGORY_COLORS = ['#5B3AC9', '#3498DB', '#63D458', '#FFE64D', '#FF8E6E', '#9B59B6', '#1ABC9C'];

export default function StatsSection({ currentUser }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/stats/', { params: { user_id: currentUser.user_id } });
      setStats(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Не удалось загрузить статистику');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-gray-400 p-6">Загрузка статистики...</div>;
  }

  if (error) {
    return <div className="text-sm text-red-600 bg-red-50 p-4 rounded">{error}</div>;
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      {/* KPI-карточки */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard
          icon={<BarChart3 className="w-4 h-4" />}
          label="Всего задач"
          value={stats.total_tasks}
          color="text-[#5B3AC9]"
        />
        <KpiCard
          icon={<CheckCircle2 className="w-4 h-4" />}
          label="Завершено за неделю"
          value={stats.completed_last_week}
          color="text-[#63D458]"
        />
        <KpiCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="Завершено за месяц"
          value={stats.completed_last_month}
          color="text-[#3498DB]"
        />
        <KpiCard
          icon={<AlertCircle className="w-4 h-4" />}
          label="Просрочено"
          value={stats.overdue_count}
          color="text-[#FF8E6E]"
        />
      </div>

      {/* Графики в сетке 2x2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Гистограмма по статусам */}
        <ChartCard title="Задачи по статусам" icon={<BarChart3 className="w-4 h-4" />}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.by_status}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="status" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" name="Задач" radius={[4, 4, 0, 0]}>
                {stats.by_status.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#5B3AC9'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 2. Круговая по приоритетам */}
        <ChartCard title="Распределение по приоритетам" icon={<PieIcon className="w-4 h-4" />}>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={stats.by_priority}
                dataKey="count"
                nameKey="priority"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={(entry) => `${entry.priority}: ${entry.count}`}
              >
                {stats.by_priority.map((entry) => (
                  <Cell key={entry.priority} fill={PRIORITY_COLORS[entry.priority] || '#999'} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 3. Гистограмма по категориям */}
        <ChartCard title="Задачи по категориям" icon={<BarChart3 className="w-4 h-4" />}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.by_category} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
              <Tooltip />
              <Bar dataKey="count" name="Задач" radius={[0, 4, 4, 0]}>
                {stats.by_category.map((entry, idx) => (
                  <Cell key={entry.name} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 4. Линейный график создания задач за 14 дней */}
        <ChartCard title="Создано задач за 14 дней" icon={<TrendingUp className="w-4 h-4" />}>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={stats.created_by_day}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="count"
                name="Создано"
                stroke="#5B3AC9"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function KpiCard({ icon, label, value, color }) {
  return (
    <div className="bg-white rounded-md p-4 shadow-xs border border-gray-200">
      <div className={`flex items-center gap-2 ${color} mb-2`}>
        {icon}
        <span className="text-[11px] font-medium text-gray-500">{label}</span>
      </div>
      <div className="text-2xl font-semibold text-gray-800">{value}</div>
    </div>
  );
}

function ChartCard({ title, icon, children }) {
  return (
    <div className="bg-white rounded-md p-4 shadow-xs border border-gray-200">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[#5B3AC9]">{icon}</span>
        <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
      </div>
      {children}
    </div>
  );
}