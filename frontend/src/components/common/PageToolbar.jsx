import { Search, ChevronDown } from 'lucide-react';
import { PRIORITIES } from '../../constants/tasks';

export default function PageToolbar({
  searchQuery,
  onSearchChange,
  priorityFilter,
  onPriorityChange,
  center,
  actions,
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3 md:gap-4">
      <div className="relative w-full sm:w-52">
        <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-lg border border-transparent bg-white py-2 pr-3 pl-9 text-xs shadow-xs transition placeholder:text-gray-400 focus:border-[#5B3AC9] focus:ring-2 focus:ring-[#5B3AC9]/20 focus:outline-none"
        />
      </div>

      {center}

      <div className="ml-auto flex items-center gap-3">
        <div className="relative">
          <select
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value)}
            className="cursor-pointer appearance-none rounded-lg border border-transparent bg-white py-2 pr-8 pl-3 text-xs text-gray-600 shadow-xs transition focus:border-[#5B3AC9] focus:ring-2 focus:ring-[#5B3AC9]/20 focus:outline-none"
          >
            <option value="ALL">Priority: All</option>
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                Priority: {p.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
        </div>

        {actions}
      </div>
    </div>
  );
}
