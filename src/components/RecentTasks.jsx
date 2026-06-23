import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, CheckCircle, AlertCircle, FileText } from 'lucide-react';

const RecentTasks = () => {
  const recentTasks = [
    {
      id: 1,
      title: '2024年春季学期教学评估',
      status: 'pending',
      deadline: '2024-03-15',
      participants: 45
    },
    {
      id: 2,
      title: '科研项目申报表',
      status: 'completed',
      deadline: '2024-03-10',
      participants: 23
    },
    {
      id: 3,
      title: '教职工年度考核',
      status: 'approval',
      deadline: '2024-03-20',
      participants: 156
    },
    {
      id: 4,
      title: '学生信息统计',
      status: 'pending',
      deadline: '2024-03-25',
      participants: 89
    }
  ];

  const getStatusInfo = (status) => {
    switch (status) {
      case 'pending':
        return { icon: Clock, text: '待填报', color: 'text-yellow-600 bg-yellow-100' };
      case 'completed':
        return { icon: CheckCircle, text: '已完成', color: 'text-green-600 bg-green-100' };
      case 'approval':
        return { icon: AlertCircle, text: '待审批', color: 'text-red-600 bg-red-100' };
      default:
        return { icon: FileText, text: '未知', color: 'text-gray-600 bg-gray-100' };
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900">最近任务</h2>
        <Link 
          to="/tasks" 
          className="text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          查看全部
        </Link>
      </div>
      <div className="space-y-3">
        {recentTasks.map((task) => {
          const statusInfo = getStatusInfo(task.status);
          const StatusIcon = statusInfo.icon;
          
          return (
            <Link key={task.id} to={`/fill/${task.id}`} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{task.title}</h3>
                <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                  <span>截止: {task.deadline}</span>
                  <span>参与: {task.participants}人</span>
                </div>
              </div>
              <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                <StatusIcon className="h-3 w-3 mr-1" />
                {statusInfo.text}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default RecentTasks;
