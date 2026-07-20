import React from 'react';

const DashboardCard = ({ title, value, icon: Icon, color, change }) => {
  const isPositive = change && change.startsWith('+');

  return (
    <div className="card-base p-5">
      <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold text-slate-900">{value}</span>
        <div className={`${color} p-2.5 rounded-lg shadow-sm`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
      </div>
      {change && (
        <p className={`text-xs mt-2 ${isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
          {change} 较上月
        </p>
      )}
    </div>
  );
};

export default DashboardCard;
