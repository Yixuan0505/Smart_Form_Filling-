import { Link, useLocation } from 'react-router-dom';
import {
  Home,
  GitBranch,
  BarChart3,
  X,
  Menu,
  FileText,
  LayoutTemplate,
  FolderOpen,
  ShieldCheck,
  ScrollText,
  Database,
  Map,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  BrainCircuit,
  User,
} from 'lucide-react';
import React, { useState } from 'react';

const Layout = ({ children }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const sections = [
    {
      title: '主页',
      items: [{ name: '首页', href: '/', icon: Home }],
    },
    {
      title: '填报业务',
      items: [
        { name: '任务管理', href: '/tasks', icon: FileText },
      ],
    },
    {
      title: '模板资产',
      items: [
        { name: '模板管理', href: '/templates', icon: LayoutTemplate },
        { name: '文档中心', href: '/documents', icon: FolderOpen },
        { name: '个人数据中心', href: '/personal-data', icon: Database },
      ],
    },
    {
      title: '流程与统计',
      items: [
        { name: '流程中心', href: '/approval', icon: GitBranch },
        { name: '数据统计', href: '/statistics', icon: BarChart3 },
        { name: '填报地图', href: '/fill-map', icon: Map },
        { name: '逐级上报', href: '/escalation', icon: TrendingUp },
      ],
    },
    {
      title: '系统',
      items: [
        { name: '日志审计', href: '/audit-log', icon: ScrollText },
        { name: '权限中心', href: '/permissions', icon: ShieldCheck },
      ],
    },
  ];

  const isActive = (href) => {
    if (href === '/') return location.pathname === '/';
    return location.pathname === href || location.pathname.startsWith(href + '/');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 移动端菜单按钮 */}
      <div className="lg:hidden bg-white shadow-sm border-b border-slate-200 px-4 py-3 sticky top-0 z-30">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-slate-600 hover:text-slate-900 p-1"
        >
          {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
        <span className="ml-3 font-bold text-slate-900">智能填报服务</span>
      </div>

      <div className="flex">
        {/* 侧边栏 - 固定在左侧 */}
        <div
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:sticky inset-y-0 left-0 z-50 ${
            collapsed ? 'lg:w-20' : 'lg:w-64'
          } w-64 bg-slate-900 border-r border-slate-800 transition-all duration-300 ease-in-out lg:top-0 lg:h-screen`}
        >
          <div className="flex flex-col h-full">
            {/* 品牌区 */}
            <div className="p-5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/20">
                <BrainCircuit className="text-white w-5 h-5" />
              </div>
              {!collapsed && (
                <span className="font-bold text-base text-white tracking-tight whitespace-nowrap">
                  智能填报服务
                </span>
              )}
            </div>

            {/* 导航区 */}
            <nav className="flex-1 px-3 py-3 space-y-5 overflow-y-auto scrollbar-custom">
              {sections.map((section) => (
                <div key={section.title}>
                  {!collapsed && (
                    <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-2 px-3">
                      {section.title}
                    </div>
                  )}
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);
                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          onClick={() => setSidebarOpen(false)}
                          className={`sidebar-link w-full text-left ${
                            active ? 'active' : ''
                          } ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
                          title={collapsed ? item.name : undefined}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          {!collapsed && <span>{item.name}</span>}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {/* 底部用户区 */}
            <div className="p-3 border-t border-slate-800">
              <div
                className={`flex items-center gap-3 bg-slate-800 p-3 rounded-lg overflow-hidden transition-all ${
                  collapsed ? 'lg:justify-center lg:px-2' : 'px-3'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-slate-600 shrink-0 flex items-center justify-center">
                  <User size={16} className="text-slate-300" />
                </div>
                {!collapsed && (
                  <div className="text-xs truncate">
                    <p className="text-white font-medium">系统管理员</p>
                    <p className="text-slate-400">系统管理员</p>
                  </div>
                )}
              </div>
            </div>

            {/* 折叠按钮（仅桌面） */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 rounded-full bg-slate-800 border border-slate-700 text-slate-400 items-center justify-center hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-colors shadow-sm z-50"
            >
              {collapsed ? (
                <ChevronRight size={14} />
              ) : (
                <ChevronLeft size={14} />
              )}
            </button>
          </div>
        </div>

        {/* 主内容区域 */}
        <div className="flex-1 min-w-0">
          <main className="p-6 lg:p-8">{children}</main>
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
