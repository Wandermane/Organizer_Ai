import {
  BarChart3,
  PieChart as PieIcon,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { statsApi } from '../api/stats';
import useCurrentUser from '../hooks/useCurrentUser';
import useFetch from '../hooks/useFetch';
import LoadingState from '../components/common/LoadingState';
import KpiCard from '../components/stats/KpiCard';
import ChartCard from '../components/stats/ChartCard';
import {
  StatusChart,
  PriorityChart,
  CategoryChart,
  CreatedByDayChart,
} from '../components/stats/StatsCharts';

export default function StatsPage() {
  const user = useCurrentUser();
  const {
    data: stats,
    loading,
    error,
  } = useFetch(() => statsApi.get(user.user_id), [user?.user_id]);

  if (loading) return <LoadingState text="Загрузка статистики..." />;
  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
        {error}
      </div>
    );
  }
  if (!stats) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard
          icon={<BarChart3 className="h-4 w-4" />}
          label="Всего задач"
          value={stats.total_tasks}
          color="text-[#5B3AC9]"
        />
        <KpiCard
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Завершено за неделю"
          value={stats.completed_last_week}
          color="text-[#63D458]"
        />
        <KpiCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Завершено за месяц"
          value={stats.completed_last_month}
          color="text-[#3498DB]"
        />
        <KpiCard
          icon={<AlertCircle className="h-4 w-4" />}
          label="Просрочено"
          value={stats.overdue_count}
          color="text-[#FF8E6E]"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Задачи по статусам"
          icon={<BarChart3 className="h-4 w-4" />}
        >
          <StatusChart data={stats.by_status} />
        </ChartCard>
        <ChartCard
          title="Распределение по приоритетам"
          icon={<PieIcon className="h-4 w-4" />}
        >
          <PriorityChart data={stats.by_priority} />
        </ChartCard>
        <ChartCard
          title="Задачи по категориям"
          icon={<BarChart3 className="h-4 w-4" />}
        >
          <CategoryChart data={stats.by_category} />
        </ChartCard>
        <ChartCard
          title="Создано задач за 14 дней"
          icon={<TrendingUp className="h-4 w-4" />}
        >
          <CreatedByDayChart data={stats.created_by_day} />
        </ChartCard>
      </div>
    </div>
  );
}
