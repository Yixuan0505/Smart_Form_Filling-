import React, { useState } from 'react';
import { load, exportToExcel, exportToPdf } from '@/lib/store';
import {
  Search, Download, Filter, Clock, User, FileText, LogIn, LogOut, Edit3,
  Trash2, Eye, ArrowUpDown, AlertTriangle, Bell, ShieldCheck, Activity,
  Calendar, X, ChevronLeft, ChevronRight, RefreshCw, Archive, Mail,
  FileDown, Users, Settings, Database, Zap, HardDrive, Gauge,
  Layers, CheckCircle2, XCircle, Clock8
} from 'lucide-react';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';

// ========== 模拟数据 ==========
const MOCK_LOGS = [
  { id: 1, time: '2026-07-01 09:15:32', user: '张三', dept: '教务处', type: 'login', action: '用户登录', ip: '192.168.1.101', detail: '浏览器 Chrome 126 / Windows 11', risk: 'normal' },
  { id: 2, time: '2026-07-01 09:20:15', user: '张三', dept: '教务处', type: 'create', action: '创建任务：2024年春季学期教学评估', ip: '192.168.1.101', detail: '任务ID: T-2024-001', risk: 'normal' },
  { id: 3, time: '2026-07-01 09:35:40', user: '李四', dept: '计算机系', type: 'login', action: '用户登录', ip: '192.168.1.205', detail: '浏览器 Firefox 127 / macOS', risk: 'normal' },
  { id: 4, time: '2026-07-01 10:05:22', user: '李四', dept: '计算机系', type: 'fill', action: '提交填报：教学评估-计算机系', ip: '192.168.1.205', detail: '任务ID: T-2024-001 / 数据条数: 15', risk: 'normal' },
  { id: 5, time: '2026-07-01 10:30:18', user: '王主任', dept: '教务处', type: 'approve', action: '审批通过：教学评估', ip: '192.168.1.100', detail: '任务ID: T-2024-001 / 审批节点: 教务处审核', risk: 'normal' },
  { id: 6, time: '2026-07-01 11:00:45', user: '赵静', dept: '人事处', type: 'dispatch', action: '分派任务：人事统计-教师信息采集', ip: '192.168.2.50', detail: '分派给: 李老师、王老师、刘老师', risk: 'normal' },
  { id: 7, time: '2026-07-01 11:15:30', user: '管理员', dept: '信息中心', type: 'export', action: '导出数据：财务统计报表', ip: '192.168.1.1', detail: '导出格式: Excel / 数据量: 2,350条', risk: 'normal' },
  { id: 8, time: '2026-07-01 13:20:10', user: '陈伟', dept: '财务处', type: 'edit', action: '修改数据：Q2预算申报表', ip: '192.168.3.20', detail: '修改字段: 预算金额 50,000 → 80,000', risk: 'warning' },
  { id: 9, time: '2026-07-01 14:05:33', user: '未知IP', dept: '-', type: 'login', action: '登录失败（密码错误）', ip: '10.0.0.99', detail: '尝试账号: admin / 连续失败3次', risk: 'danger' },
  { id: 10, time: '2026-07-01 14:10:00', user: '周处长', dept: '科研处', type: 'delete', action: '删除草稿：科研申报-2024年度', ip: '192.168.2.10', detail: '草稿ID: D-2024-015', risk: 'warning' },
  { id: 11, time: '2026-07-01 14:30:22', user: '管理员', dept: '信息中心', type: 'config', action: '修改系统配置：审批流程节点', ip: '192.168.1.1', detail: '修改审批节点: 2级 → 3级', risk: 'warning' },
  { id: 12, time: '2026-07-01 15:00:00', user: '系统', dept: '-', type: 'schedule', action: '计划任务执行：每周数据汇总', ip: '-', detail: '自动创建任务实例 / 任务ID: T-2024-AUTO-003', risk: 'normal' },
  { id: 13, time: '2026-07-01 15:20:45', user: '张三', dept: '教务处', type: 'logout', action: '用户登出', ip: '192.168.1.101', detail: '会话时长: 6小时5分钟', risk: 'normal' },
  { id: 14, time: '2026-07-01 16:00:00', user: '系统', dept: '-', type: 'alert', action: '异常告警：检测到批量数据导出', ip: '-', detail: '用户 陈伟 在10分钟内导出3次，数据量超限', risk: 'danger' },
  { id: 15, time: '2026-07-01 16:15:30', user: '李四', dept: '计算机系', type: 'fill', action: '保存草稿：教学评估-计算机系', ip: '192.168.1.205', detail: '任务ID: T-2024-001 / 版本: V2', risk: 'normal' },
  { id: 16, time: '2026-06-30 09:00:00', user: '系统', dept: '-', type: 'schedule', action: '计划任务执行：每月财务汇总', ip: '-', detail: '自动创建任务实例 / 任务ID: T-2024-AUTO-002', risk: 'normal' },
  { id: 17, time: '2026-06-30 10:30:00', user: '王主任', dept: '教务处', type: 'export', action: '导出数据：学生评教汇总', ip: '192.168.1.100', detail: '导出格式: PDF / 数据量: 1,200条', risk: 'normal' },
  { id: 18, time: '2026-06-30 14:00:00', user: '管理员', dept: '信息中心', type: 'config', action: '修改权限配置：人事处数据访问范围', ip: '192.168.1.1', detail: '扩展访问范围至全校教职工数据', risk: 'warning' },
  { id: 19, time: '2026-06-29 08:30:00', user: '赵静', dept: '人事处', type: 'login', action: '用户登录', ip: '192.168.2.50', detail: '浏览器 Chrome 126 / Windows 10', risk: 'normal' },
  { id: 20, time: '2026-06-29 11:00:00', user: '陈伟', dept: '财务处', type: 'export', action: '导出数据：年度预算执行情况', ip: '192.168.3.20', detail: '导出格式: Excel / 数据量: 5,600条', risk: 'normal' },
];

// 真实埋点日志归一化为 MOCK 兼容格式（user←operator, dept←module, type 按module/action推断）
const moduleToType = { '任务管理': 'fill', '任务填报': 'fill', '审批': 'approve', '模板管理': 'create', '表单设计': 'create', 'Excel设计器': 'create', '权限': 'config', '文档': 'edit' };
const fmtTime = (iso) => {
  try {
    const d = new Date(iso);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  } catch { return iso; }
};
const realLogs = (load('audit-logs', []) || []).map((l) => ({
  id: 'r' + l.id,
  time: fmtTime(l.time),
  user: l.operator || '当前用户',
  dept: l.module || '-',
  type: moduleToType[l.module] || (l.action && l.action.includes('删除') ? 'delete' : l.action && l.action.includes('导出') ? 'export' : 'edit'),
  action: l.target ? `${l.action}：${l.target}` : l.action,
  ip: '-',
  detail: l.detail || '',
  risk: l.risk === 'danger' ? 'danger' : l.risk === 'warning' ? 'warning' : 'normal',
}));

// 合并：真实日志置顶，MOCK作为历史样例
const ALL_LOGS = [...realLogs, ...MOCK_LOGS];

const MOCK_ALERTS = [
  { id: 1, time: '2026-07-01 16:00:00', level: 'danger', title: '批量数据导出异常', desc: '用户陈伟在10分钟内连续导出3次，总数据量超过10,000条，超出正常行为基线', status: 'pending', user: '陈伟', dept: '财务处' },
  { id: 2, time: '2026-07-01 14:05:33', level: 'danger', title: '暴力登录尝试', desc: 'IP 10.0.0.99 使用账号 admin 连续登录失败3次，疑似暴力破解', status: 'pending', user: '未知IP', dept: '-' },
  { id: 3, time: '2026-07-01 13:20:10', level: 'warning', title: '关键数据异常修改', desc: '用户陈伟修改Q2预算金额从50,000变更为80,000，修改幅度超60%', status: 'processed', user: '陈伟', dept: '财务处' },
  { id: 4, time: '2026-06-30 14:00:00', level: 'warning', title: '权限配置变更', desc: '管理员扩展人事处数据访问范围至全校教职工数据', status: 'processed', user: '管理员', dept: '信息中心' },
  { id: 5, time: '2026-06-28 22:15:00', level: 'danger', title: '非工作时间异常操作', desc: '用户周处长在非工作时间（22:15）删除科研申报草稿', status: 'processed', user: '周处长', dept: '科研处' },
];

// ========== 类型配置 ==========
const TYPE_META = {
  login: { label: '登录', icon: LogIn, color: 'bg-blue-50 text-blue-700' },
  logout: { label: '登出', icon: LogOut, color: 'bg-slate-100 text-slate-600' },
  create: { label: '创建', icon: FileText, color: 'bg-emerald-50 text-emerald-700' },
  fill: { label: '填报', icon: Edit3, color: 'bg-emerald-50 text-emerald-700' },
  edit: { label: '修改', icon: Edit3, color: 'bg-amber-50 text-amber-700' },
  delete: { label: '删除', icon: Trash2, color: 'bg-red-50 text-red-700' },
  approve: { label: '审批', icon: ShieldCheck, color: 'bg-purple-50 text-purple-700' },
  dispatch: { label: '分派', icon: Users, color: 'bg-indigo-50 text-indigo-700' },
  export: { label: '导出', icon: FileDown, color: 'bg-cyan-50 text-cyan-700' },
  config: { label: '配置', icon: Settings, color: 'bg-slate-50 text-slate-700' },
  schedule: { label: '计划任务', icon: Clock, color: 'bg-violet-50 text-violet-700' },
  alert: { label: '告警', icon: AlertTriangle, color: 'bg-red-50 text-red-700' },
};

const RISK_META = {
  normal: { label: '正常', color: 'text-slate-500' },
  warning: { label: '警告', color: 'text-amber-600' },
  danger: { label: '危险', color: 'text-red-600' },
};

// ========== 主组件 ==========
const AuditLog = () => {
  const [activeTab, setActiveTab] = useState('logs'); // logs | alerts | analytics
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [riskFilter, setRiskFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [showDetailModal, setShowDetailModal] = useState(null);
  const pageSize = 10;

  // 自定义通知弹窗状态
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [notifyContent, setNotifyContent] = useState('');
  const [notifyMethods, setNotifyMethods] = useState(['message', 'email']);
  const [notifyReceivers, setNotifyReceivers] = useState(['管理员', '安全审计员']);
  const [notifyPriority, setNotifyPriority] = useState('normal');
  const [notifyCustomReceivers, setNotifyCustomReceivers] = useState('');

  // 过滤日志
  const filteredLogs = ALL_LOGS.filter((log) => {
    const kw = searchTerm.trim().toLowerCase();
    const matchSearch = !kw || log.user.toLowerCase().includes(kw) || log.action.toLowerCase().includes(kw) || log.ip.includes(kw);
    const matchType = typeFilter === 'all' || log.type === typeFilter;
    const matchRisk = riskFilter === 'all' || log.risk === riskFilter;
    const matchDate = (!dateRange.start || log.time >= dateRange.start) && (!dateRange.end || log.time <= dateRange.end + ' 23:59:59');
    return matchSearch && matchType && matchRisk && matchDate;
  });

  const totalPages = Math.ceil(filteredLogs.length / pageSize);
  const pagedLogs = filteredLogs.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // 统计数据
  const todayStr = new Date().toISOString().slice(0, 10);
  const stats = {
    total: ALL_LOGS.length,
    today: ALL_LOGS.filter((l) => l.time.startsWith(todayStr)).length,
    warnings: ALL_LOGS.filter((l) => l.risk === 'warning').length,
    dangers: ALL_LOGS.filter((l) => l.risk === 'danger').length,
  };

  const TABS = [
    { key: 'logs', label: '操作日志', icon: FileText },
    { key: 'alerts', label: '异常告警', icon: AlertTriangle },
    { key: 'analytics', label: '审计分析', icon: Activity },
    { key: 'index', label: '索引管理', icon: Database },
  ];

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">日志管理与审计</h1>
        <p className="text-slate-600 mt-1">记录系统操作日志，支持审计分析和异常告警</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">总操作数</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
            </div>
            <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">近7天操作记录</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">今日操作</p>
              <p className="text-2xl font-bold text-blue-600">{stats.today}</p>
            </div>
            <div className="h-10 w-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Clock className="h-5 w-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">较昨日 +12%</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">警告操作</p>
              <p className="text-2xl font-bold text-amber-600">{stats.warnings}</p>
            </div>
            <div className="h-10 w-10 bg-amber-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">需关注</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">危险操作</p>
              <p className="text-2xl font-bold text-red-600">{stats.dangers}</p>
            </div>
            <div className="h-10 w-10 bg-red-100 rounded-lg flex items-center justify-center">
              <ShieldCheck className="h-5 w-5 text-red-600" />
            </div>
          </div>
          <p className="text-xs text-red-500 mt-2">需立即处理</p>
        </div>
      </div>

      {/* Tab切换 */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="flex border-b border-slate-200 px-6">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {tab.key === 'alerts' && MOCK_ALERTS.filter((a) => a.status === 'pending').length > 0 && (
                  <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none text-white bg-red-500 rounded-full">
                    {MOCK_ALERTS.filter((a) => a.status === 'pending').length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {/* ========== 操作日志 Tab ========== */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              {/* 筛选栏 */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    placeholder="搜索用户、操作内容或IP..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <select
                  value={typeFilter}
                  onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="all">全部类型</option>
                  {Object.entries(TYPE_META).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
                <select
                  value={riskFilter}
                  onChange={(e) => { setRiskFilter(e.target.value); setCurrentPage(1); }}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  <option value="all">全部风险</option>
                  <option value="normal">正常</option>
                  <option value="warning">警告</option>
                  <option value="danger">危险</option>
                </select>
                <div className="flex items-center gap-1">
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <span className="text-slate-400">-</span>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="inline-flex items-center px-3 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700"
                    >
                      <Download className="h-4 w-4 mr-1" />
                      导出
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem onClick={async () => {
                      const headers = { time: '时间', user: '操作人', dept: '部门', action: '操作', detail: '详情', risk: '风险' };
                      await exportToExcel('审计日志', filteredLogs, headers);
                      toast.success('已导出 Excel');
                    }}>
                      <FileDown className="mr-2 h-4 w-4" /> 导出 Excel
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={async () => {
                      const headers = { time: '时间', user: '操作人', dept: '部门', action: '操作', detail: '详情', risk: '风险' };
                      await exportToPdf('审计日志', filteredLogs, headers, '审计日志报表');
                      toast.success('已导出 PDF');
                    }}>
                      <FileDown className="mr-2 h-4 w-4" /> 导出 PDF
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* 日志表格 */}
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">时间</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">用户</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">类型</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">操作内容</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">IP地址</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">风险</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {pagedLogs.map((log) => {
                      const typeMeta = TYPE_META[log.type] || { label: log.type, icon: FileText, color: 'bg-slate-100 text-slate-600' };
                      const riskMeta = RISK_META[log.risk] || RISK_META.normal;
                      const TypeIcon = typeMeta.icon;
                      return (
                        <tr key={log.id} className={`hover:bg-slate-50 ${log.risk === 'danger' ? 'bg-red-50/50' : log.risk === 'warning' ? 'bg-amber-50/30' : ''}`}>
                          <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">{log.time}</td>
                          <td className="px-4 py-3">
                            <div className="text-sm font-medium text-slate-900">{log.user}</div>
                            <div className="text-xs text-slate-500">{log.dept}</div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2 py-1 rounded text-xs ${typeMeta.color}`}>
                              <TypeIcon className="h-3 w-3 mr-1" />
                              {typeMeta.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-700 max-w-xs truncate">{log.action}</td>
                          <td className="px-4 py-3 text-sm text-slate-500 font-mono whitespace-nowrap">{log.ip}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs font-medium ${riskMeta.color}`}>{riskMeta.label}</span>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => setShowDetailModal(log)}
                              className="text-blue-600 hover:text-blue-800 text-sm"
                            >
                              详情
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {pagedLogs.length === 0 && (
                  <div className="py-12 text-center text-slate-500">
                    <FileText className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                    <p className="text-sm">暂无匹配的日志记录</p>
                  </div>
                )}
              </div>

              {/* 分页 */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    共 {filteredLogs.length} 条记录，第 {currentPage}/{totalPages} 页
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="p-1 rounded border border-slate-300 disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => setCurrentPage(p)}
                        className={`px-3 py-1 text-sm rounded border ${
                          currentPage === p ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="p-1 rounded border border-slate-300 disabled:opacity-40"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========== 异常告警 Tab ========== */}
          {activeTab === 'alerts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-500">待处理告警</span>
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                    {MOCK_ALERTS.filter((a) => a.status === 'pending').length} 条
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toast.success('告警规则配置功能已打开')}
                    className="inline-flex items-center px-3 py-1.5 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4 mr-1" />
                    告警规则
                  </button>
                  <button
                    onClick={() => toast.success('告警记录已导出')}
                    className="inline-flex items-center px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    导出告警
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {MOCK_ALERTS.map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-lg border p-4 ${
                      alert.level === 'danger'
                        ? 'border-red-200 bg-red-50/30'
                        : 'border-amber-200 bg-amber-50/30'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className={`h-4 w-4 ${alert.level === 'danger' ? 'text-red-600' : 'text-amber-600'}`} />
                          <span className="font-medium text-slate-900">{alert.title}</span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            alert.level === 'danger' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {alert.level === 'danger' ? '高危' : '中危'}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            alert.status === 'pending' ? 'bg-orange-100 text-orange-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {alert.status === 'pending' ? '待处理' : '已处理'}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 mt-2">{alert.desc}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {alert.time}
                          </span>
                          <span className="flex items-center gap-1">
                            <User className="h-3 w-3" />
                            {alert.user} / {alert.dept}
                          </span>
                        </div>
                      </div>
                      {alert.status === 'pending' && (
                        <div className="flex items-center gap-2 ml-4">
                          <button
                            onClick={() => toast.success('已标记为已处理')}
                            className="px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                          >
                            标记已处理
                          </button>
                          <button
                            onClick={() => {
                              setSelectedAlert(alert);
                              setNotifyContent(`【${alert.level === 'danger' ? '高危' : '中危'}告警】${alert.title}\n${alert.desc}\n发生时间：${alert.time}\n涉及用户：${alert.user}（${alert.dept}）`);
                              setShowNotifyModal(true);
                            }}
                            className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                          >
                            发送通知
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* 告警规则配置预览 */}
              <div className="mt-6 border border-slate-200 rounded-lg p-4 bg-slate-50">
                <h4 className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  当前生效的告警规则
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { rule: '连续登录失败3次', level: '高危', action: '锁定账号 + 通知管理员' },
                    { rule: '10分钟内导出超过2次', level: '高危', action: '阻止导出 + 通知管理员' },
                    { rule: '关键数据修改幅度超50%', level: '中危', action: '记录 + 通知部门主管' },
                    { rule: '非工作时间删除操作', level: '中危', action: '记录 + 通知管理员' },
                    { rule: '权限配置变更', level: '中危', action: '记录 + 通知安全审计员' },
                    { rule: '单次导出数据量超5,000条', level: '高危', action: '需要二次确认 + 记录' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm">
                      <span className={`mt-0.5 px-1.5 py-0.5 rounded text-xs ${
                        item.level === '高危' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                      }`}>{item.level}</span>
                      <div>
                        <span className="text-slate-900">{item.rule}</span>
                        <span className="text-slate-500 ml-1">→ {item.action}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========== 审计分析 Tab ========== */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* 用户活跃度排行 */}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-3">用户活跃度排行</h4>
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">排名</th>
                        <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">用户</th>
                        <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">部门</th>
                        <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">操作次数</th>
                        <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">风险操作</th>
                        <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">活跃度</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {[
                        { user: '管理员', dept: '信息中心', ops: 5, risks: 2 },
                        { user: '陈伟', dept: '财务处', ops: 3, risks: 2 },
                        { user: '张三', dept: '教务处', ops: 3, risks: 0 },
                        { user: '李四', dept: '计算机系', ops: 3, risks: 0 },
                        { user: '王主任', dept: '教务处', ops: 2, risks: 0 },
                        { user: '赵静', dept: '人事处', ops: 2, risks: 0 },
                        { user: '周处长', dept: '科研处', ops: 1, risks: 1 },
                      ].map((item, i) => (
                        <tr key={i} className="hover:bg-slate-50">
                          <td className="px-4 py-2 text-sm">
                            <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold ${
                              i < 3 ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                            }`}>{i + 1}</span>
                          </td>
                          <td className="px-4 py-2 text-sm font-medium text-slate-900">{item.user}</td>
                          <td className="px-4 py-2 text-sm text-slate-600">{item.dept}</td>
                          <td className="px-4 py-2 text-sm text-slate-900">{item.ops}</td>
                          <td className="px-4 py-2">
                            {item.risks > 0 ? (
                              <span className="text-sm text-amber-600 font-medium">{item.risks}</span>
                            ) : (
                              <span className="text-sm text-emerald-600">0</span>
                            )}
                          </td>
                          <td className="px-4 py-2">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${item.risks > 0 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                                  style={{ width: `${Math.min(100, (item.ops / 5) * 100)}%` }}
                                />
                              </div>
                              <span className="text-xs text-slate-500">{Math.round((item.ops / 5) * 100)}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 合规审计概要 */}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-3">合规审计概要</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-slate-700 mb-3">审计合规状态</h5>
                    <div className="space-y-2">
                      {[
                        { label: '数据访问合规率', value: 98.5, color: 'green' },
                        { label: '审批流程合规率', value: 100, color: 'green' },
                        { label: '数据导出合规率', value: 85.2, color: 'amber' },
                        { label: '权限变更合规率', value: 92.0, color: 'green' },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-xs text-slate-600 w-28">{item.label}</span>
                          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${item.color === 'green' ? 'bg-emerald-500' : 'bg-amber-500'}`}
                              style={{ width: `${item.value}%` }}
                            />
                          </div>
                          <span className={`text-xs font-medium ${item.color === 'green' ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {item.value}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-slate-700 mb-3">日志存储</h5>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">存储方式</span>
                        <span className="text-slate-900">长期归档存储</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">保留期限</span>
                        <span className="text-slate-900">180天（可配置）</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">已使用空间</span>
                        <span className="text-slate-900">12.8 GB / 50 GB</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">日志完整性校验</span>
                        <span className="text-emerald-600 font-medium">通过</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">最近归档时间</span>
                        <span className="text-slate-900">2026-06-30 23:59</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200">
                      <button
                        onClick={() => toast.success('日志归档任务已启动')}
                        className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
                      >
                        <Archive className="h-4 w-4 mr-1" />
                        手动归档
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========== 索引管理 Tab ========== */}
          {activeTab === 'index' && (
            <div className="space-y-6">
              {/* 索引状态概览 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: '任务索引', count: '1,286', size: '256 MB', status: 'healthy', icon: FileText, color: 'blue' },
                  { label: '文档索引', count: '8,452', size: '1.2 GB', status: 'healthy', icon: FileDown, color: 'green' },
                  { label: '材料索引', count: '15,630', size: '3.8 GB', status: 'warning', icon: Layers, color: 'amber' },
                  { label: '用户索引', count: '2,340', size: '48 MB', status: 'healthy', icon: Users, color: 'purple' },
                ].map((item, i) => {
                  const Icon = item.icon;
                  const colorMap = {
                    blue: 'bg-blue-100 text-blue-600',
                    green: 'bg-emerald-100 text-emerald-600',
                    amber: 'bg-amber-100 text-amber-600',
                    purple: 'bg-purple-100 text-purple-600',
                  };
                  return (
                    <div key={i} className="border border-slate-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${colorMap[item.color]}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className={`inline-flex items-center text-xs font-medium ${
                          item.status === 'healthy' ? 'text-emerald-600' : 'text-amber-600'
                        }`}>
                          {item.status === 'healthy' ? (
                            <><CheckCircle2 className="h-3 w-3 mr-1" /> 正常</>
                          ) : (
                            <><AlertTriangle className="h-3 w-3 mr-1" /> 需优化</>
                          )}
                        </span>
                      </div>
                      <p className="text-lg font-bold text-slate-900">{item.count}</p>
                      <p className="text-xs text-slate-500">{item.label}</p>
                      <p className="text-xs text-slate-400 mt-1">索引大小: {item.size}</p>
                    </div>
                  );
                })}
              </div>

              {/* 索引重建 */}
              <div className="border border-slate-200 rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-base font-medium text-slate-900 flex items-center gap-2">
                      <RefreshCw className="h-4 w-4 text-blue-600" />
                      索引重建
                    </h4>
                    <p className="text-sm text-slate-500 mt-1">按需重建索引，确保数据在搜索和统计中的及时更新</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toast.success('增量索引重建已启动，预计需要 2 分钟')}
                      className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                    >
                      增量重建
                    </button>
                    <button
                      onClick={() => {
                        toast.warning('全量重建将清空现有索引并重新构建，是否继续？');
                        setTimeout(() => toast.success('全量索引重建已启动，预计需要 15 分钟'), 1500);
                      }}
                      className="px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      全量重建
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-50 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-slate-700 mb-3">选择重建范围</h5>
                    <div className="space-y-2">
                      {['任务数据', '文档数据', '材料数据', '用户数据', '审批数据', '统计数据'].map((item) => (
                        <label key={item} className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600" />
                          <span className="text-sm text-slate-600">{item}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-lg p-4">
                    <h5 className="text-sm font-medium text-slate-700 mb-3">重建选项</h5>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600" />
                        <span className="text-sm text-slate-600">重建完成后发送通知</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600" />
                        <span className="text-sm text-slate-600">低峰期执行（夜间 02:00-06:00）</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" className="rounded border-slate-300 text-blue-600" />
                        <span className="text-sm text-slate-600">重建前备份现有索引</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" defaultChecked className="rounded border-slate-300 text-blue-600" />
                        <span className="text-sm text-slate-600">自动优化索引结构</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* 定期重建配置 */}
              <div className="border border-slate-200 rounded-lg p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-base font-medium text-slate-900 flex items-center gap-2">
                      <Clock8 className="h-4 w-4 text-emerald-600" />
                      定期重建计划
                    </h4>
                    <p className="text-sm text-slate-500 mt-1">配置周期性索引重建任务，自动维护索引健康状态</p>
                  </div>
                  <button
                    onClick={() => toast.success('定期重建配置已保存')}
                    className="px-3 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
                  >
                    保存配置
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">重建频率</label>
                    <select className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                      <option>每天</option>
                      <option>每周</option>
                      <option>每月</option>
                      <option>自定义</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">执行时间</label>
                    <input type="time" defaultValue="02:30" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">重建方式</label>
                    <select className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                      <option>增量重建</option>
                      <option>全量重建</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 索引优化与分级存储 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="border border-slate-200 rounded-lg p-5">
                  <h4 className="text-base font-medium text-slate-900 flex items-center gap-2 mb-4">
                    <Zap className="h-4 w-4 text-amber-500" />
                    索引优化工具
                  </h4>
                  <div className="space-y-3">
                    {[
                      { name: '索引碎片整理', desc: '清理索引碎片，提升查询性能', action: '立即整理' },
                      { name: '索引压缩优化', desc: '压缩索引体积，减少存储空间', action: '开始压缩' },
                      { name: '查询性能分析', desc: '分析慢查询，优化索引结构', action: '开始分析' },
                      { name: '索引字段优化', desc: '智能推荐索引字段配置', action: '查看建议' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium text-slate-700">{item.name}</p>
                          <p className="text-xs text-slate-500">{item.desc}</p>
                        </div>
                        <button
                          onClick={() => toast.success(`${item.name}已开始执行`)}
                          className="px-3 py-1 text-xs text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50"
                        >
                          {item.action}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-slate-200 rounded-lg p-5">
                  <h4 className="text-base font-medium text-slate-900 flex items-center gap-2 mb-4">
                    <HardDrive className="h-4 w-4 text-indigo-500" />
                    分级存储管理
                  </h4>
                  <div className="space-y-3">
                    {[
                      { level: '热数据', period: '近7天', size: '2.3 GB', speed: '极速', color: 'bg-red-100 text-red-600' },
                      { level: '温数据', period: '7天-30天', size: '5.8 GB', speed: '快速', color: 'bg-orange-100 text-orange-600' },
                      { level: '冷数据', period: '30天-180天', size: '12.5 GB', speed: '标准', color: 'bg-blue-100 text-blue-600' },
                      { level: '归档数据', period: '180天以上', size: '28.6 GB', speed: '按需加载', color: 'bg-slate-100 text-slate-600' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 border border-slate-100 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`h-2 w-2 rounded-full ${item.color.split(' ')[0]}`} />
                          <div>
                            <p className="text-sm font-medium text-slate-700">{item.level}</p>
                            <p className="text-xs text-slate-500">{item.period}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-slate-900">{item.size}</p>
                          <p className="text-xs text-slate-500">{item.speed}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-200">
                    <button
                      onClick={() => toast.success('存储策略配置已打开')}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      配置存储分级策略 →
                    </button>
                  </div>
                </div>
              </div>

              {/* 索引重建历史 */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
                  <h4 className="text-base font-medium text-slate-900">索引重建历史</h4>
                  <button
                    onClick={() => toast.success('历史记录已导出')}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    导出记录
                  </button>
                </div>
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">时间</th>
                      <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">类型</th>
                      <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">范围</th>
                      <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">状态</th>
                      <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">耗时</th>
                      <th className="text-left px-4 py-2 text-sm font-medium text-slate-600">操作人</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      { time: '2026-07-01 02:30:00', type: '增量重建', range: '全部数据', status: 'success', duration: '2分15秒', user: '系统' },
                      { time: '2026-06-30 02:30:00', type: '增量重建', range: '全部数据', status: 'success', duration: '1分58秒', user: '系统' },
                      { time: '2026-06-29 14:20:00', type: '全量重建', range: '任务+文档', status: 'success', duration: '12分30秒', user: '管理员' },
                      { time: '2026-06-28 02:30:00', type: '增量重建', range: '全部数据', status: 'success', duration: '2分05秒', user: '系统' },
                      { time: '2026-06-27 02:30:00', type: '增量重建', range: '全部数据', status: 'failed', duration: '30秒', user: '系统' },
                    ].map((item, i) => (
                      <tr key={i} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-sm text-slate-600 whitespace-nowrap">{item.time}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded text-xs ${
                            item.type === '全量重建' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
                          }`}>
                            {item.type}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{item.range}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center text-xs font-medium ${
                            item.status === 'success' ? 'text-emerald-600' : 'text-red-600'
                          }`}>
                            {item.status === 'success' ? (
                              <><CheckCircle2 className="h-3 w-3 mr-1" /> 成功</>
                            ) : (
                              <><XCircle className="h-3 w-3 mr-1" /> 失败</>
                            )}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{item.duration}</td>
                        <td className="px-4 py-3 text-sm text-slate-600">{item.user}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 详情弹窗 */}
      {showDetailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">日志详情</h3>
              <button onClick={() => setShowDetailModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-500 mb-1">操作时间</p>
                  <p className="text-sm font-medium text-slate-900">{showDetailModal.time}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">操作用户</p>
                  <p className="text-sm font-medium text-slate-900">{showDetailModal.user}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">所属部门</p>
                  <p className="text-sm font-medium text-slate-900">{showDetailModal.dept}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">IP地址</p>
                  <p className="text-sm font-medium text-slate-900 font-mono">{showDetailModal.ip}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">操作类型</p>
                  <p className="text-sm">
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs ${(TYPE_META[showDetailModal.type] || TYPE_META.login).color}`}>
                      {(TYPE_META[showDetailModal.type] || TYPE_META.login).label}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">风险等级</p>
                  <p className={`text-sm font-medium ${(RISK_META[showDetailModal.risk] || RISK_META.normal).color}`}>
                    {(RISK_META[showDetailModal.risk] || RISK_META.normal).label}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">操作内容</p>
                <p className="text-sm text-slate-900">{showDetailModal.action}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 mb-1">详细信息</p>
                <p className="text-sm text-slate-700 bg-slate-50 rounded-lg p-3">{showDetailModal.detail}</p>
              </div>
            </div>
            <div className="flex justify-end border-t border-slate-200 bg-slate-50 p-4">
              <button
                onClick={() => setShowDetailModal(null)}
                className="px-4 py-2 text-sm text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 自定义通知弹窗 */}
      {showNotifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">发送通知</h3>
                <p className="text-sm text-slate-500 mt-1">自定义通知内容、方式和接收人</p>
              </div>
              <button onClick={() => setShowNotifyModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* 通知内容 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">通知内容</label>
                <textarea
                  value={notifyContent}
                  onChange={(e) => setNotifyContent(e.target.value)}
                  rows={4}
                  placeholder="请输入通知内容..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* 通知方式 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">通知方式（可多选）</label>
                <div className="flex flex-wrap gap-3">
                  {[
                    { key: 'message', label: '站内消息', icon: Bell },
                    { key: 'email', label: '邮件', icon: Mail },
                    { key: 'wechat', label: '微信', icon: Activity },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <label
                        key={item.key}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
                          notifyMethods.includes(item.key)
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={notifyMethods.includes(item.key)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setNotifyMethods([...notifyMethods, item.key]);
                            } else {
                              setNotifyMethods(notifyMethods.filter((m) => m !== item.key));
                            }
                          }}
                          className="sr-only"
                        />
                        <Icon className="h-4 w-4" />
                        <span className="text-sm">{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* 接收人 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">接收人</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {['管理员', '安全审计员', '部门主管', '系统运维'].map((role) => (
                    <label
                      key={role}
                      className={`flex items-center gap-1 px-2 py-1 rounded text-xs cursor-pointer transition-colors ${
                        notifyReceivers.includes(role)
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={notifyReceivers.includes(role)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNotifyReceivers([...notifyReceivers, role]);
                          } else {
                            setNotifyReceivers(notifyReceivers.filter((r) => r !== role));
                          }
                        }}
                        className="sr-only"
                      />
                      {role}
                    </label>
                  ))}
                </div>
                <input
                  type="text"
                  value={notifyCustomReceivers}
                  onChange={(e) => setNotifyCustomReceivers(e.target.value)}
                  placeholder="自定义接收人（多人用逗号分隔）"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* 优先级 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">通知优先级</label>
                <div className="flex gap-3">
                  {[
                    { key: 'low', label: '普通', color: 'bg-slate-100 text-slate-700' },
                    { key: 'normal', label: '重要', color: 'bg-blue-100 text-blue-700' },
                    { key: 'high', label: '紧急', color: 'bg-red-100 text-red-700' },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setNotifyPriority(item.key)}
                      className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                        notifyPriority === item.key
                          ? `${item.color} border-current`
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 附加选项 */}
              <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
                <h5 className="text-sm font-medium text-slate-700 mb-2">附加选项</h5>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded border-slate-300 text-blue-600" defaultChecked />
                    <span className="text-sm text-slate-600">包含告警详情链接</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded border-slate-300 text-blue-600" defaultChecked />
                    <span className="text-sm text-slate-600">记录本次通知发送日志</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" className="rounded border-slate-300 text-blue-600" />
                    <span className="text-sm text-slate-600">需要接收人确认阅读</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 p-4">
              <button
                onClick={() => setShowNotifyModal(false)}
                className="px-4 py-2 text-sm text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100"
              >
                取消
              </button>
              <button
                onClick={() => {
                  if (!notifyContent.trim()) {
                    toast.error('请填写通知内容');
                    return;
                  }
                  if (notifyMethods.length === 0) {
                    toast.error('请选择至少一种通知方式');
                    return;
                  }
                  if (notifyReceivers.length === 0 && !notifyCustomReceivers.trim()) {
                    toast.error('请选择或输入接收人');
                    return;
                  }
                  const allReceivers = [...notifyReceivers, ...notifyCustomReceivers.split(/[，,]/).filter(Boolean)];
                  const methodLabels = notifyMethods.map((m) => {
                    const labels = { message: '站内消息', email: '邮件', wechat: '微信' };
                    return labels[m] || m;
                  });
                  const priorityLabels = { low: '普通', normal: '重要', high: '紧急' };
                  toast.success(`通知已发送\n方式：${methodLabels.join('、')}\n接收人：${allReceivers.join('、')}\n优先级：${priorityLabels[notifyPriority]}`);
                  setShowNotifyModal(false);
                }}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                立即发送
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuditLog;
