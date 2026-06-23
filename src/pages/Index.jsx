import CreateTaskModal from '../components/CreateTaskModal';
import { Link, useNavigate } from 'react-router-dom';
import RecentTasks from '../components/RecentTasks';
import DashboardCard from '../components/DashboardCard';
import { BarChart3, CheckCircle, GitBranch, Users, FileText, AlertCircle, Clock, Plus, Bell, CheckCheck } from 'lucide-react';
import React, { useState } from 'react';
import QuickActions from '../components/QuickActions';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from '../components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../components/ui/sheet';

const Index = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState('all');

  // 消息通知（原型内置示例），to 为点击跳转的目标
  const [notifications, setNotifications] = useState([
    { id: 1, title: '催办提醒', desc: '张主任催办「2026春季教学评估」，请尽快填报', time: '10 分钟前', read: false, to: '/fill/1' },
    { id: 2, title: '审批通过', desc: '你提交的「科研项目申报表」已审批通过', time: '1 小时前', read: false, to: '/approval' },
    { id: 3, title: '新任务分配', desc: '李四分配了「教职工年度考核」给你', time: '昨天', read: false, to: '/fill/3' },
    { id: 4, title: '填报截止提醒', desc: '「实验室安全检查」将于明天截止', time: '昨天', read: true, to: '/fill/5' },
    { id: 5, title: '打回重填', desc: '「财务信息采集表」被退回，请修改后重新提交', time: '2 天前', read: true, to: '/fill/4' },
  ]);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const filteredNotifs = notifFilter === 'all' ? notifications
    : notifFilter === 'unread' ? notifications.filter((n) => !n.read)
    : notifications.filter((n) => n.read);

  const handleNotifClick = (n) => {
    setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    setNotifOpen(false);
    if (n.to) navigate(n.to);
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((x) => ({ ...x, read: true })));
  };

  const stats = [
    {
      title: '总任务数',
      value: '156',
      icon: FileText,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      title: '待填报',
      value: '23',
      icon: Clock,
      color: 'bg-yellow-500',
      change: '+5%'
    },
    {
      title: '已完成',
      value: '98',
      icon: CheckCircle,
      color: 'bg-green-500',
      change: '+18%'
    },
    {
      title: '待审批',
      value: '35',
      icon: AlertCircle,
      color: 'bg-red-500',
      change: '+8%'
    }
  ];

  const handleCreateTask = (taskData) => {
    console.log('创建任务:', taskData);
    // 这里可以添加创建任务的逻辑
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-gray-900">智能填报系统</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/tasks" className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium">
                任务管理
              </Link>
              <Link to="/approval" className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium">
                审批流程
              </Link>
              <Link to="/statistics" className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium">
                数据统计
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" className="relative rounded-full p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100" aria-label="消息通知">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-0 -top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-medium text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 p-0">
                  <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                    <span className="text-sm font-semibold text-gray-900">消息通知</span>
                    <span className="text-xs text-gray-400">{unreadCount} 条未读</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} onClick={() => handleNotifClick(n)} className="flex cursor-pointer gap-3 border-b border-gray-50 px-4 py-3 last:border-0 hover:bg-gray-50">
                        <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-gray-300' : 'bg-blue-500'}`} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-gray-900">{n.title}</p>
                          <p className="mt-0.5 text-xs text-gray-600">{n.desc}</p>
                          <p className="mt-1 text-xs text-gray-400">{n.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-gray-100 px-4 py-2 text-center">
                    <button onClick={() => setNotifOpen(true)} className="text-xs text-blue-600 hover:text-blue-700">查看全部通知</button>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* 主要内容区域 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 欢迎区域 */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">欢迎使用智能填报系统</h2>
          <p className="mt-1 text-gray-600">
            满足学校日常运营中的教学管理、科研申报、人事统计等数据采集需求
          </p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <DashboardCard key={index} {...stat} />
          ))}
        </div>

        {/* 快速操作和最近任务 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 快速操作 */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">快速操作</h3>
            <div className="space-y-3">
              <button 
                onClick={() => setIsModalOpen(true)}
                className="w-full flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                创建新任务
              </button>
              <Link 
                to="/tasks" 
                className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <FileText className="h-4 w-4 mr-2" />
                查看任务
              </Link>
              <Link
                to="/statistics"
                className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                数据统计
              </Link>
            </div>
          </div>

          {/* 最近任务 */}
          <div className="lg:col-span-2">
            <RecentTasks />
          </div>
        </div>
      </main>

      {/* 创建任务弹窗 */}
      <CreateTaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
      />

      {/* 通知中心抽屉 */}
      <Sheet open={notifOpen} onOpenChange={setNotifOpen}>
        <SheetContent className="flex w-[420px] flex-col sm:max-w-[420px]">
          <SheetHeader className="border-b border-gray-100">
            <div className="flex items-center justify-between">
              <SheetTitle className="text-lg">消息通知</SheetTitle>
              <button onClick={markAllRead} className="inline-flex items-center text-xs text-blue-600 hover:text-blue-700">
                <CheckCheck className="mr-1 h-3.5 w-3.5" />
                全部已读
              </button>
            </div>
          </SheetHeader>
          <div className="flex gap-2 border-b border-gray-100 p-3">
            {[
              { key: 'all', label: '全部' },
              { key: 'unread', label: `未读(${notifications.filter((n) => !n.read).length})` },
              { key: 'read', label: '已读' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setNotifFilter(t.key)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  notifFilter === t.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto">
            {filteredNotifs.length === 0 ? (
              <p className="py-12 text-center text-sm text-gray-400">暂无通知</p>
            ) : (
              filteredNotifs.map((n) => (
                <div
                  key={n.id}
                  onClick={() => handleNotifClick(n)}
                  className={`flex cursor-pointer gap-3 border-b border-gray-50 px-4 py-4 hover:bg-gray-50 ${!n.read ? 'bg-blue-50/40' : ''}`}
                >
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-gray-300' : 'bg-blue-500'}`} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900">{n.title}</p>
                      <span className="text-xs text-gray-400">{n.time}</span>
                    </div>
                    <p className="mt-1 text-xs text-gray-600">{n.desc}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Index;
