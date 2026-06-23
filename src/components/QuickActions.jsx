import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, Edit3, BarChart3, Table } from 'lucide-react';

const QuickActions = ({ onCreateTask }) => {
  const actions = [
    {
      title: '创建新任务',
      description: '设计新的填报任务',
      icon: Plus,
      onClick: onCreateTask,
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      title: '查看任务',
      description: '管理现有填报任务',
      icon: FileText,
      href: '/tasks',
      color: 'bg-green-600 hover:bg-green-700'
    },
    {
      title: '表单设计',
      description: '设计自定义表单',
      icon: Edit3,
      href: '/designer',
      color: 'bg-purple-600 hover:bg-purple-700'
    },
    {
      title: 'Excel设计器',
      description: '设计Excel模板',
      icon: Table,
      href: '/excel-designer',
      color: 'bg-orange-600 hover:bg-orange-700'
    },
    {
      title: '数据统计',
      description: '查看填报数据统计',
      icon: BarChart3,
      href: '/statistics',
      color: 'bg-indigo-600 hover:bg-indigo-700'
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">快速操作</h2>
      <div className="space-y-3">
        {actions.map((action, index) => {
          const Icon = action.icon;
          const content = (
            <div className={`flex items-center p-4 rounded-lg text-white transition-colors ${action.color}`}>
              <Icon className="h-6 w-6 mr-3" />
              <div>
                <h3 className="font-medium">{action.title}</h3>
                <p className="text-sm opacity-90">{action.description}</p>
              </div>
            </div>
          );

          if (action.onClick) {
            return (
              <button
                key={index}
                onClick={action.onClick}
                className="w-full"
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
