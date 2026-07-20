import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, Database, GitBranch } from 'lucide-react';

const QuickActions = ({ onCreateTask }) => {
  const actions = [
    {
      title: '创建新任务',
      description: '设计新的填报任务',
      icon: Plus,
      onClick: onCreateTask,
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-600',
      iconBg: 'bg-blue-100 text-blue-600',
      hover: 'hover:border-blue-300 hover:bg-blue-50'
    },
    {
      title: '查看任务',
      description: '管理现有填报任务',
      icon: FileText,
      href: '/tasks',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-600',
      iconBg: 'bg-emerald-100 text-emerald-600',
      hover: 'hover:border-emerald-300 hover:bg-emerald-50'
    },
    {
      title: '个人数据中心',
      description: '管理我的填报数据',
      icon: Database,
      href: '/personal-data',
      bg: 'bg-purple-50',
      border: 'border-purple-200',
      text: 'text-purple-600',
      iconBg: 'bg-purple-100 text-purple-600',
      hover: 'hover:border-purple-300 hover:bg-purple-50'
    },
    {
      title: '流程中心',
      description: '审批流程与文件流转',
      icon: GitBranch,
      href: '/approval',
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-600',
      iconBg: 'bg-orange-100 text-orange-600',
      hover: 'hover:border-orange-300 hover:bg-orange-50'
    }
  ];

  return (
    <div className="card-base p-6">
      <h2 className="section-title mb-6">快速操作</h2>
      <div className="flex flex-col gap-2">
        {actions.map((action, index) => {
          const Icon = action.icon;
          const content = (
            <div className={`
              relative flex items-center gap-3 p-3 rounded-xl border
              transition-all duration-300 ${action.bg} ${action.border}
              ${action.hover}
            `}>
              <div className={`rounded-lg p-1.5 shrink-0 ${action.iconBg}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <h3 className={`font-semibold text-sm mb-0.5 ${action.text}`}>
                  {action.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {action.description}
                </p>
              </div>
              <div className="ml-auto opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                <svg className={`h-4 w-4 ${action.text}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </div>
            </div>
          );

          if (action.onClick) {
            return (
              <button
                key={index}
                onClick={action.onClick}
                className="w-full text-left"
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={index}
              to={action.href}
              className="block"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default QuickActions;
