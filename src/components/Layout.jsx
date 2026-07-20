import { Link, useLocation } from 'react-router-dom';
import { Home, GitBranch, BarChart3, X, Menu, FileText, LayoutTemplate, FolderOpen, ShieldCheck, ScrollText } from 'lucide-react';
import React, { useState } from 'react';
const Layout = ({ children }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: '首页', href: '/', icon: Home },
    { name: '任务管理', href: '/tasks', icon: FileText },
    { name: '模板管理', href: '/templates', icon: LayoutTemplate },
    { name: '文档中心', href: '/documents', icon: FolderOpen },
    { name: '流程中心', href: '/approval', icon: GitBranch },
    { name: '数据统计', href: '/statistics', icon: BarChart3 },
    { name: '日志审计', href: '/audit-log', icon: ScrollText },
    { name: '权限中心', href: '/permissions', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 移动端菜单按钮 */}
      <div className="lg:hidden bg-white shadow-sm border-b px-4 py-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-gray-600 hover:text-gray-900"
        >
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <div className="flex">
        {/* 侧边栏 - 固定在左侧 */}
        <div className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transition-transform duration-300 ease-in-out lg:sticky lg:top-0`}>
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-center h-16 bg-blue-600 text-white">
              <h1 className="text-xl font-bold">智能填报服务</h1>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="mr-3 h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        {/* 主内容区域 */}
        <div className="flex-1 lg:ml-0">
          <main className="p-6">
            {children}
          </main>
        </div>
      </div>

      {/* 移动端遮罩 */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 z-40 bg-black bg-opacity-50"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
