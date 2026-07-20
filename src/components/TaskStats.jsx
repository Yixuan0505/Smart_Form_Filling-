import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend, CartesianGrid, ResponsiveContainer,
} from 'recharts';
import { Download, FileText, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

const COLORS = ['#22c55e', '#d1d5db'];

// 填报统计内容（嵌入填报明细弹窗）：填报率、部门/个人维度、提交时间分布、导出
const TaskStats = ({ task }) => {
  const fillers = task.fillers || [];
  const filled = fillers.filter((f) => f.filled);
  const unfilled = fillers.filter((f) => !f.filled);
  const total = fillers.length;
  const completionRate = total ? Math.round((filled.length / total) * 100) : 0;

  const [dim, setDim] = useState('overview');
  const [fields, setFields] = useState({ name: true, department: true, status: true, time: true });
  const allFields = [
    { key: 'name', label: '姓名' },
    { key: 'department', label: '部门' },
    { key: 'status', label: '填报状态' },
    { key: 'time', label: '提交时间' },
  ];

  const deptData = useMemo(() => {
    const map = {};
    fillers.forEach((f) => {
      const d = f.department || '未知';
      if (!map[d]) map[d] = { name: d, 已填报: 0, 未填报: 0 };
      if (f.filled) map[d].已填报 += 1; else map[d].未填报 += 1;
    });
    return Object.values(map);
  }, [fillers]);

  const deptRate = deptData.map((d) => ({
    name: d.name,
    完成率: d.已填报 + d.未填报 ? Math.round((d.已填报 / (d.已填报 + d.未填报)) * 100) : 0,
  }));

  const timeData = useMemo(() => {
    const map = {};
    filled.forEach((f) => {
      const d = (f.fillTime || '未知').slice(5);
      map[d] = (map[d] || 0) + 1;
    });
    return Object.entries(map).map(([name, v]) => ({ name, 提交数: v }));
  }, [filled]);

  const pieData = [
    { name: '已填报', value: filled.length },
    { name: '未填报', value: unfilled.length },
  ].filter((d) => d.value > 0);

  const handleExport = (format) => {
    const selected = allFields.filter((f) => fields[f.key]).map((f) => f.label);
    if (selected.length === 0) { toast.error('请至少选择一个导出字段'); return; }
    toast.success(`正在导出 ${format} 报表（字段：${selected.join('、')}）`);
  };

  const dims = [
    { k: 'overview', l: '任务总览' },
    { k: 'dept', l: '按部门' },
    { k: 'person', l: '按个人' },
  ];

  return (
    <div className="space-y-5 rounded-lg border border-slate-200 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center text-sm font-semibold text-slate-900">
          <BarChart3 className="mr-2 h-4 w-4 text-blue-600" />
          填报统计
        </h4>
        <div className="flex gap-2">
          {dims.map((t) => (
            <button
              key={t.k}
              onClick={() => setDim(t.k)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                dim === t.k ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.l}
            </button>
          ))}
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-emerald-50 p-3 text-center">
          <p className="text-xs text-slate-500">已填报</p>
          <p className="mt-1 text-xl font-bold text-emerald-600">{filled.length}</p>
        </div>
        <div className="rounded-lg bg-red-50 p-3 text-center">
          <p className="text-xs text-slate-500">未完成</p>
          <p className="mt-1 text-xl font-bold text-red-500">{unfilled.length}</p>
        </div>
        <div className="rounded-lg bg-blue-50 p-3 text-center">
          <p className="text-xs text-slate-500">完成率</p>
          <p className="mt-1 text-xl font-bold text-blue-600">{completionRate}%</p>
        </div>
      </div>

      {/* 任务总览：填报率 + 提交时间分布 */}
      {dim === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="mb-2 text-xs font-medium text-slate-600">填报率</p>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={65} label>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-slate-600">提交时间分布</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={timeData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="提交数" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 按部门 */}
      {dim === 'dept' && (
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-slate-600">各部门填报情况</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="已填报" stackId="a" fill="#22c55e" />
                <Bar dataKey="未填报" stackId="a" fill="#e5e7eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-slate-600">各部门完成率</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={deptRate}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="完成率" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 按个人 */}
      {dim === 'person' && (
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-slate-600">姓名</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-slate-600">部门</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-slate-600">状态</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-slate-600">提交时间</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {fillers.map((f) => (
                <tr key={f.name}>
                  <td className="px-3 py-2 text-sm text-slate-900">{f.name}</td>
                  <td className="px-3 py-2 text-sm text-slate-600">{f.department}</td>
                  <td className="px-3 py-2">
                    <span className={`rounded px-2 py-0.5 text-xs ${f.filled ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                      {f.filled ? '已填报' : '未填报'}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-sm text-slate-500">{f.fillTime || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 导出报表 */}
      <div className="space-y-2 rounded-lg bg-slate-50 p-3">
        <p className="text-xs font-medium text-slate-700">导出报表（可按字段筛选）</p>
        <div className="flex flex-wrap gap-3">
          {allFields.map((f) => (
            <label key={f.key} className="flex items-center text-xs text-slate-700">
              <input
                type="checkbox"
                checked={fields[f.key]}
                onChange={(e) => setFields({ ...fields, [f.key]: e.target.checked })}
                className="mr-1"
              />
              {f.label}
            </label>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport('Excel')} className="inline-flex items-center rounded-lg bg-green-600 px-3 py-1.5 text-xs text-white hover:bg-green-700">
            <Download className="mr-1 h-3.5 w-3.5" />导出 Excel
          </button>
          <button onClick={() => handleExport('PDF')} className="inline-flex items-center rounded-lg bg-red-600 px-3 py-1.5 text-xs text-white hover:bg-red-700">
            <FileText className="mr-1 h-3.5 w-3.5" />导出 PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskStats;
