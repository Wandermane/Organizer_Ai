import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
} from 'recharts';
import { STATUS } from '../../constants/tasks';

const STATUS_COLORS = {
  [STATUS.PLANNED]: '#5B3AC9',
  [STATUS.IN_PROGRESS]: '#3498DB',
  [STATUS.DONE]: '#63D458',
  [STATUS.CANCELED]: '#FF8E6E',
};

const PRIORITY_COLORS = {
  Низкий: '#63D458',
  Средний: '#FFE64D',
  Высокий: '#FF8E6E',
};

const CATEGORY_COLORS = [
  '#5B3AC9',
  '#3498DB',
  '#63D458',
  '#FFE64D',
  '#FF8E6E',
  '#9B59B6',
  '#1ABC9C',
];

const CHART_HEIGHT = 260;

export function StatusChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
        <XAxis dataKey="status" tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
        <Tooltip />
        <Bar dataKey="count" name="Задач" radius={[4, 4, 0, 0]}>
          {data.map((entry) => (
            <Cell
              key={entry.status}
              fill={STATUS_COLORS[entry.status] || '#5B3AC9'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function PriorityChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="priority"
          cx="50%"
          cy="50%"
          outerRadius={90}
          label={(entry) => `${entry.priority}: ${entry.count}`}
        >
          {data.map((entry) => (
            <Cell
              key={entry.priority}
              fill={PRIORITY_COLORS[entry.priority] || '#999'}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function CategoryChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
        <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fontSize: 11 }}
          width={90}
        />
        <Tooltip />
        <Bar dataKey="count" name="Задач" radius={[0, 4, 4, 0]}>
          {data.map((entry, idx) => (
            <Cell
              key={entry.name}
              fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CreatedByDayChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <LineChart data={data}>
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
  );
}
