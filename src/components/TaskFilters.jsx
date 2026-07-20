import React from 'react';
import { Filter } from 'lucide-react';

const TaskFilters = ({ selectedFilter, onFilterChange, filters }) => {
  const list = filters || [
    { value: 'all', label: '全部任务' },
    { value: 'active', label: '进行中' },
    { value: 'completed', label: '已完成' },
    { value: 'approval', label: '待审批' }
  ];

  return (
    <div className="flex items-center space-x-2">
      <Filter className="h-4 w-4 text-slate-400" />
      <select
        value={selectedFilter}
        onChange={(e) => onFilterChange(e.target.value)}
        className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        {list.map((filter) => (
          <option key={filter.value} value={filter.value}>
            {filter.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default TaskFilters;
