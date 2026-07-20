import React, { useState } from 'react';
import { Search, ScrollText, Plus, FileText, CheckCircle, XCircle, LogIn, Trash2, X } from 'lucide-react';

const TYPE_META = {
  create: { label: '创建', Icon: Plus, color: 'bg-blue-50 text-blue-700' },
  fill: { label: '填报', Icon: FileText, color: 'bg-emerald-50 text-emerald-700' },
  approve: { label: '审批通过', Icon: CheckCircle, color: 'bg-emerald-50 text-emerald-700' },
  reject: { label: '打回', Icon: XCircle, color: 'bg-red-50 text-red-700' },
  delete: { label: '删除', Icon: Trash2, color: 'bg-red-50 text-red-700' },
  login: { label: '登录', Icon: LogIn, color: 'bg-slate-100 text-slate-600' },
};

// 全局操作日志（按 taskId 关联任务）
const ALL_LOGS = [
  { id: 1, taskId: 1, time: '2026-06-22 14:30:21', user: '张三', type: 'create', action: '创建任务' },
  { id: 2, taskId: 1, time: '2026-06-22 14:15:08', user: '李四', type: 'fill', action: '提交填报' },
  { id: 3, taskId: 1, time: '2026-06-22 10:05:47', user: '赵静', type: 'reject', action: '被打回，要求重填' },
  { id: 4, taskId: 2, time: '2026-06-22 13:50:33', user: '王主任', type: 'approve', action: '审批通过' },
  { id: 5, taskId: 2, time: '2026-06-21 16:22:55', user: '李四', type: 'fill', action: '提交填报' },
  { id: 6, taskId: 3, time: '2026-06-22 09:30:05', user: '张三', type: 'create', action: '创建任务' },
  { id: 7, taskId: 3, time: '2026-06-21 17:40:12', user: '王主任', type: 'approve', action: '审批至节点 2' },
  { id: 8, taskId: 4, time: '2026-06-20 11:20:10', user: '张三', type: 'create', action: '创建任务' },
  { id: 9, taskId: 4, time: '2026-06-19 15:10:30', user: '周处长', type: 'approve', action: '审批通过' },
  { id: 10, taskId: 5, time: '2026-06-18 10:00:00', user: '陈伟', type: 'fill', action: '保存草稿' },
  { id: 11, taskId: 6, time: '2026-06-21 09:00:00', user: '张三', type: 'create', action: '创建任务' },
  { id: 12, taskId: 6, time: '2026-06-22 16:22:55', user: '王主任', type: 'approve', action: '审批至节点 2' },
  { id: 13, taskId: 7, time: '2026-06-22 08:30:00', user: '张三', type: 'create', action: '创建任务' },
  { id: 14, taskId: 8, time: '2026-06-22 14:00:00', user: '当前用户', type: 'approve', action: '待我审批' },
  { id: 15, taskId: 9, time: '2026-06-21 18:00:00', user: '当前用户', type: 'approve', action: '审批通过' },
];

// 单个任务的操作日志弹窗
const TaskLogs = ({ task, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const logs = ALL_LOGS.filter((l) => l.taskId === task.id);
  const filtered = logs.filter((l) => {
    const kw = searchTerm.trim().toLowerCase();
    const matchSearch = !kw || l.user.toLowerCase().includes(kw) || l.action.toLowerCase().includes(kw);
    const matchType = typeFilter === 'all' || l.type === typeFilter;
    return matchSearch && matchType;
  });

  const filters = [
    { key: 'all', label: '全部' },
    ...Object.entries(TYPE_META).map(([k, v]) => ({ key: k, label: v.label })),
  ];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">操作日志</h3>
            <p className="text-sm text-slate-500">{task.title}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
        </div>

        {/* 搜索 + 类型筛选 */}
        <div className="border-b border-slate-100 p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="搜索操作人或内容..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {filters.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setTypeFilter(f.key)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    typeFilter === f.key ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 日志表格 */}
        <div className="overflow-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">时间</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">操作人</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">类型</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">操作内容</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((l) => {
                const meta = TYPE_META[l.type];
                const Icon = meta.Icon;
                return (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 text-sm text-slate-600 whitespace-nowrap">{l.time}</td>
                    <td className="px-6 py-3 text-sm font-medium text-slate-900 whitespace-nowrap">{l.user}</td>
                    <td className="px-6 py-3">
                      <span className={`inline-flex items-center px-2 py-1 rounded text-xs ${meta.color}`}>
                        <Icon className="h-3 w-3 mr-1" />
                        {meta.label}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-700">{l.action}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              <ScrollText className="h-10 w-10 mx-auto mb-3 text-slate-300" />
              <p className="text-sm">暂无该任务的日志记录</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskLogs;
