import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, AreaChart, Area,
} from 'recharts';
import { TrendingUp, Users, FileText, Calendar, Download, Filter, Bell, Sparkles, X, ShieldCheck, MapPin, Layers, BarChart3, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePersistedState, uid, logAudit } from '@/lib/store';

const Statistics = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [showExport, setShowExport] = useState(false);
  const [exportFields, setExportFields] = useState({ type: true, total: true, completed: true, rate: true, time: true });
  const [preprocess, setPreprocess] = useState({ outlier: true, missing: false, standardize: false });
  // 数据分享
  const [showShare, setShowShare] = useState(false);
  const [shares, setShares] = usePersistedState('statistics-shares', []);
  const [shareForm, setShareForm] = useState({ target: '', fields: ['dept', 'completed', 'rate'], format: 'Excel', scope: 'all' });
  const shareFieldOptions = [
    { key: 'dept', label: '部门' },
    { key: 'total', label: '总任务数' },
    { key: 'completed', label: '已完成' },
    { key: 'pending', label: '未填报' },
    { key: 'rate', label: '完成率' },
    { key: 'leader', label: '负责人' },
  ];
  const handleCreateShare = () => {
    if (!shareForm.target.trim()) { toast.error('请输入共享对象'); return; }
    const code = uid('sh').slice(-8);
    const link = `${window.location.origin}${window.location.pathname}#/share/${code}`;
    const rec = {
      id: uid('sh'),
      target: shareForm.target,
      fields: shareForm.fields,
      format: shareForm.format,
      scope: shareForm.scope,
      link,
      createdAt: new Date().toISOString(),
    };
    setShares((prev) => [rec, ...prev]);
    logAudit({ module: '统计分析', action: '数据分享', target: `共享给 ${rec.target}`, detail: `字段：${rec.fields.join('、')}；格式：${rec.format}` });
    toast.success('分享链接已生成');
    setShareForm({ target: '', fields: ['dept', 'completed', 'rate'], format: 'Excel', scope: 'all' });
  };
  const [activeTab, setActiveTab] = useState('overview');
  const [mapViewMode, setMapViewMode] = useState('heatmap');
  const [mapSelectedTask, setMapSelectedTask] = useState('all');
  const [mapSelectedDept, setMapSelectedDept] = useState(null);

  // 模拟数据
  const taskCompletionData = [
    { name: '教学管理', completed: 45, total: 50 },
    { name: '科研申报', completed: 23, total: 30 },
    { name: '人事统计', completed: 67, total: 80 },
    { name: '财务报销', completed: 34, total: 40 },
    { name: '设备申请', completed: 12, total: 15 },
  ];

  const monthlyTrendData = [
    { month: '1月', tasks: 45, completed: 38 },
    { month: '2月', tasks: 52, completed: 47 },
    { month: '3月', tasks: 61, completed: 55 },
    { month: '4月', tasks: 58, completed: 52 },
    { month: '5月', tasks: 67, completed: 61 },
    { month: '6月', tasks: 73, completed: 68 },
  ];

  const categoryDistribution = [
    { name: '教学管理', value: 35, color: '#3B82F6' },
    { name: '科研申报', value: 25, color: '#10B981' },
    { name: '人事统计', value: 20, color: '#F59E0B' },
    { name: '财务报销', value: 15, color: '#EF4444' },
    { name: '其他', value: 5, color: '#8B5CF6' },
  ];

  // 各部门多维度（雷达图）
  const deptRadarData = [
    { dept: '计算机系', 完成率: 92, 参与率: 88, 准时率: 95, 合格率: 90 },
    { dept: '数学系', 完成率: 85, 参与率: 80, 准时率: 88, 合格率: 86 },
    { dept: '物理系', 完成率: 78, 参与率: 75, 准时率: 82, 合格率: 80 },
    { dept: '化学系', 完成率: 88, 参与率: 85, 准时率: 90, 合格率: 87 },
    { dept: '外语系', 完成率: 81, 参与率: 78, 准时率: 84, 合格率: 83 },
  ];

  // 提交趋势（面积图）
  const submitTrendData = [
    { day: '周一', 提交数: 32, 合格数: 28 },
    { day: '周二', 提交数: 45, 合格数: 40 },
    { day: '周三', 提交数: 38, 合格数: 35 },
    { day: '周四', 提交数: 52, 合格数: 47 },
    { day: '周五', 提交数: 61, 合格数: 55 },
  ];

  // 填报进度分布
  const progressDistribution = [
    { name: '0-50%', count: 8, color: '#EF4444' },
    { name: '50-80%', count: 15, color: '#F59E0B' },
    { name: '80-100%', count: 28, color: '#3B82F6' },
    { name: '100%', count: 45, color: '#10B981' },
  ];

  // 部门监督（领导视角）
  const deptSupervision = [
    { dept: '计算机系', total: 30, completed: 28, pending: 2, leader: '李主任' },
    { dept: '数学系', total: 25, completed: 18, pending: 7, leader: '王主任' },
    { dept: '物理系', total: 20, completed: 12, pending: 8, leader: '赵主任' },
    { dept: '化学系', total: 18, completed: 16, pending: 2, leader: '周主任' },
  ];

  // 填报地图 - 热点数据
  const HOTSPOT_DATA = [
    { label: '计算机系', x: 25, y: 30, rate: 93, people: 28, total: 30 },
    { label: '数学系', x: 55, y: 25, rate: 72, people: 18, total: 25 },
    { label: '物理系', x: 75, y: 35, rate: 60, people: 12, total: 20 },
    { label: '化学系', x: 35, y: 60, rate: 89, people: 16, total: 18 },
    { label: '生物系', x: 65, y: 65, rate: 78, people: 14, total: 18 },
    { label: '外语系', x: 20, y: 75, rate: 65, people: 13, total: 20 },
    { label: '中文系', x: 50, y: 80, rate: 82, people: 18, total: 22 },
    { label: '经管系', x: 80, y: 70, rate: 95, people: 19, total: 20 },
  ];

  const MAP_TASKS = [
    { value: 'all', label: '全部任务' },
    { value: 'teaching', label: '教学评估' },
    { value: 'research', label: '科研申报' },
    { value: 'hr', label: '人事统计' },
  ];

  const getDeptDetail = (label) => {
    const dept = deptSupervision.find(d => d.dept === label);
    if (dept) {
      return {
        name: dept.dept,
        leader: dept.leader,
        total: dept.total,
        completed: dept.completed,
        pending: dept.pending,
        rate: Math.round((dept.completed / dept.total) * 100),
        pendingList: ['待填报人员1', '待填报人员2', '待填报人员3'].slice(0, dept.pending)
      };
    }
    const hotspot = HOTSPOT_DATA.find(h => h.label === label);
    if (hotspot) {
      return {
        name: hotspot.label,
        leader: '负责人',
        total: hotspot.total,
        completed: hotspot.people,
        pending: hotspot.total - hotspot.people,
        rate: hotspot.rate,
        pendingList: Array(hotspot.total - hotspot.people).fill(0).map((_, i) => `待填报人员${i + 1}`)
      };
    }
    return null;
  };

  const mapStats = {
    totalTasks: 156,
    totalPeople: 1234,
    completedPeople: 1073,
    avgRate: 87,
  };

  const summaryStats = [
    { title: '总任务数', value: '156', change: '+12%', icon: FileText, color: 'bg-blue-500' },
    { title: '完成率', value: '87%', change: '+5%', icon: TrendingUp, color: 'bg-emerald-500' },
    { title: '参与人数', value: '1,234', change: '+8%', icon: Users, color: 'bg-purple-500' },
    { title: '平均用时', value: '2.3天', change: '-15%', icon: Calendar, color: 'bg-orange-500' },
  ];

  // 预处理后的数据（模拟：开启预处理时数值略有变化）
  const processedData = useMemo(() => {
    return taskCompletionData.map((d) => {
      const factor = preprocess.outlier ? 1 : 1.04;
      return { ...d, completed: Math.min(d.total, Math.round(d.completed * factor)) };
    });
  }, [preprocess.outlier]);

  const allExportFields = [
    { key: 'type', label: '任务类型' },
    { key: 'total', label: '总任务数' },
    { key: 'completed', label: '已完成' },
    { key: 'rate', label: '完成率' },
    { key: 'time', label: '平均用时' },
  ];

  const handleExport = async (format) => {
    const selected = allExportFields.filter((f) => exportFields[f.key]).map((f) => f.label);
    if (selected.length === 0) { toast.error('请至少选择一个导出字段'); return; }
    // 用部门监督数据作为行，按所选字段导出
    const headers = { dept: '部门', total: '总任务数', completed: '已完成', pending: '未填报', leader: '负责人' };
    // 仅保留勾选的字段
    const selKeys = allExportFields.filter((f) => exportFields[f.key]).map((f) => f.key);
    const pickedHeaders = {};
    selKeys.forEach((k) => { if (headers[k]) pickedHeaders[k] = headers[k]; });
    if (Object.keys(pickedHeaders).length === 0) Object.assign(pickedHeaders, headers);
    try {
      if (format === 'Excel') {
        const { exportToExcel } = await import('@/lib/store');
        await exportToExcel('填报统计报表', deptSupervision, pickedHeaders);
      } else {
        const { exportToPdf } = await import('@/lib/store');
        await exportToPdf('填报统计报表', deptSupervision, pickedHeaders, '填报进度统计报表');
      }
      const { logAudit } = await import('@/lib/store');
      logAudit({ module: '统计分析', action: '导出', target: `统计报表(${format})`, detail: `字段：${selected.join('、')}` });
      toast.success(`已导出 ${format} 统计报表`);
    } catch (e) {
      toast.error('导出失败：' + e.message);
    }
    setShowExport(false);
  };

  const handleRemind = (dept) => {
    toast.success(`已向「${dept.leader}」发送催办：${dept.dept} 还有 ${dept.pending} 人未填报`);
  };

  // 数据分析报告：基于部门监督数据计算汇总指标
  const [analysisReport, setAnalysisReport] = usePersistedState('statistics-report', null);
  const applyPreprocess = () => {
    const items = Object.entries(preprocess).filter(([, v]) => v).map(([k]) => ({ outlier: '去除异常值', missing: '缺失值填充', standardize: '数据标准化' }[k]));
    // 真实计算分析报告（均值、完成率分布、异常部门、预处理说明）
    const totals = deptSupervision.map((d) => d.total);
    const completed = deptSupervision.map((d) => d.completed);
    const rates = deptSupervision.map((d) => Math.round((d.completed / d.total) * 100));
    const avgRate = Math.round(rates.reduce((s, r) => s + r, 0) / rates.length);
    const maxRate = Math.max(...rates);
    const minRate = Math.min(...rates);
    const bestDept = deptSupervision.find((d) => Math.round((d.completed / d.total) * 100) === maxRate);
    const worstDept = deptSupervision.find((d) => Math.round((d.completed / d.total) * 100) === minRate);
    const outliers = deptSupervision.filter((d) => Math.abs(Math.round((d.completed / d.total) * 100) - avgRate) > 15);
    const report = {
      generatedAt: new Date().toISOString(),
      sampleCount: deptSupervision.length,
      totalTasks: totals.reduce((s, t) => s + t, 0),
      totalCompleted: completed.reduce((s, t) => s + t, 0),
      avgRate, maxRate, minRate,
      bestDept: bestDept ? bestDept.dept : '-',
      worstDept: worstDept ? worstDept.dept : '-',
      outliers: outliers.map((d) => d.dept),
      preprocessApplied: items,
    };
    setAnalysisReport(report);
    logAudit({ module: '统计分析', action: '生成分析报告', target: `样本${report.sampleCount}个部门` });
    toast.success(`已应用预处理并生成分析报告：均值完成率 ${avgRate}%`);
  };

  return (
    <div className="space-y-6">
      {/* 页面标题和筛选 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">数据统计</h1>
          <p className="text-slate-600 mt-1">填报进度统计 · 部门监督催办 · 统计分析</p>
        </div>
        <div className="mt-4 flex items-center space-x-3 sm:mt-0">
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)} className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500">
              <option value="week">本周</option>
              <option value="month">本月</option>
              <option value="quarter">本季度</option>
              <option value="year">本年</option>
            </select>
          </div>
          <button onClick={() => setShowExport(true)} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Download className="h-4 w-4 mr-2" />导出报表
          </button>
          <button onClick={() => setShowShare(true)} className="flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50">
            <Share2 className="h-4 w-4 mr-2" />数据分享
          </button>
        </div>
      </div>

      {/* Tab 切换 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="flex border-b border-slate-200">
          {[
            { key: 'overview', label: '统计概览', icon: BarChart3 },
            { key: 'fillMap', label: '填报地图', icon: MapPin },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center px-6 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.key ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
            >
              <tab.icon className="mr-2 h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 统计概览 Tab */}
      {activeTab === 'overview' && (
        <>
          {/* 数据预处理 */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center text-sm font-medium text-slate-900">
                <Sparkles className="mr-2 h-4 w-4 text-blue-600" />数据预处理
              </div>
              <button onClick={applyPreprocess} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs text-white hover:bg-blue-700">应用预处理</button>
            </div>
            <div className="mt-3 flex flex-wrap gap-4">
              {[
                { key: 'outlier', label: '去除异常值（剔除离群填报）' },
                { key: 'missing', label: '缺失值填充（均值补全）' },
                { key: 'standardize', label: '数据标准化（归一化）' },
              ].map((opt) => (
                <label key={opt.key} className="flex items-center text-sm text-slate-700">
                  <input type="checkbox" checked={preprocess[opt.key]} onChange={(e) => setPreprocess({ ...preprocess, [opt.key]: e.target.checked })} className="mr-2" />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          {/* 数据分析报告（预处理后生成） */}
          {analysisReport && (
            <div className="rounded-lg border border-violet-200 bg-violet-50/40 p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center text-sm font-medium text-slate-900">
                  <FileText className="mr-2 h-4 w-4 text-violet-600" />数据分析报告
                </div>
                <span className="text-xs text-slate-400">生成于 {new Date(analysisReport.generatedAt).toLocaleString()}</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="rounded-lg bg-white p-3 border border-violet-100">
                  <div className="text-xs text-slate-500">样本部门</div>
                  <div className="text-lg font-bold text-slate-900">{analysisReport.sampleCount}</div>
                </div>
                <div className="rounded-lg bg-white p-3 border border-violet-100">
                  <div className="text-xs text-slate-500">平均完成率</div>
                  <div className="text-lg font-bold text-blue-600">{analysisReport.avgRate}%</div>
                </div>
                <div className="rounded-lg bg-white p-3 border border-violet-100">
                  <div className="text-xs text-slate-500">最优部门</div>
                  <div className="text-sm font-bold text-emerald-600">{analysisReport.bestDept}（{analysisReport.maxRate}%）</div>
                </div>
                <div className="rounded-lg bg-white p-3 border border-violet-100">
                  <div className="text-xs text-slate-500">待加强部门</div>
                  <div className="text-sm font-bold text-red-600">{analysisReport.worstDept}（{analysisReport.minRate}%）</div>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p>• 共统计 <b>{analysisReport.totalTasks}</b> 个任务，已完成 <b>{analysisReport.totalCompleted}</b> 个，整体完成率 <b>{Math.round(analysisReport.totalCompleted / analysisReport.totalTasks * 100)}%</b>。</p>
                {analysisReport.outliers.length > 0 && (
                  <p>• <span className="text-amber-600">异常波动部门</span>（偏离均值&gt;15%）：{analysisReport.outliers.join('、')}，建议关注填报进度滞后原因。</p>
                )}
                {analysisReport.preprocessApplied.length > 0 && (
                  <p>• 已应用预处理：{analysisReport.preprocessApplied.join('、')}。</p>
                )}
                <p>• <span className="text-violet-600">决策建议</span>：对完成率低于均值的部门加强催办与填报指导，推广最优部门的经验做法。</p>
              </div>
            </div>
          )}

          {/* 统计概览 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {summaryStats.map((stat, index) => {
              const Icon = stat.icon;
              const isPositive = stat.change.startsWith('+');
              return (
                <div key={index} className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                      <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
                      <p className={`text-sm mt-1 ${isPositive ? 'text-emerald-600' : 'text-red-600'}`}>{stat.change} 较上期</p>
                    </div>
                    <div className={`${stat.color} p-3 rounded-lg`}><Icon className="h-6 w-6 text-white" /></div>
                  </div>
                </div>
              );
            })}
          </div>

      {/* 进度分布 + 分类分布 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">填报进度分布</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={progressDistribution} cx="50%" cy="50%" labelLine={false} label={({ name, count }) => `${name}: ${count}`} outerRadius={85} dataKey="count">
                {progressDistribution.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">任务分类分布</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={categoryDistribution} cx="50%" cy="50%" labelLine={false} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} outerRadius={85} dataKey="value">
                {categoryDistribution.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 任务完成情况 + 部门多维雷达 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">任务完成情况{preprocess.outlier ? '（已去异常值）' : ''}</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={processedData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="completed" fill="#3B82F6" name="已完成" />
              <Bar dataKey="total" fill="#E5E7EB" name="总数" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">各部门多维度分析</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={deptRadarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="dept" tick={{ fontSize: 11 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Radar name="完成率" dataKey="完成率" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
              <Radar name="准时率" dataKey="准时率" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 趋势 + 提交面积 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">月度趋势分析</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="tasks" stroke="#3B82F6" strokeWidth={2} name="总任务数" />
              <Line type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2} name="完成任务数" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">本周提交趋势（提交/合格）</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={submitTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="提交数" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
              <Area type="monotone" dataKey="合格数" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 部门领导监督 + 催办 */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="flex items-center text-lg font-semibold text-slate-900">
            <ShieldCheck className="mr-2 h-5 w-5 text-blue-600" />
            部门填报监督
          </h3>
          <span className="text-sm text-slate-500">部门领导可监督并催办</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">部门</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">负责人</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">总人数</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">已填报</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">未填报</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">完成率</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {deptSupervision.map((d) => {
                const rate = Math.round((d.completed / d.total) * 100);
                return (
                  <tr key={d.dept}>
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{d.dept}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{d.leader}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{d.total}</td>
                    <td className="px-6 py-4 text-sm text-emerald-600">{d.completed}</td>
                    <td className="px-6 py-4 text-sm text-red-500">{d.pending}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-slate-200 rounded-full h-2"><div className={`h-2 rounded-full ${rate >= 80 ? 'bg-emerald-500' : rate >= 50 ? 'bg-blue-500' : 'bg-red-500'}`} style={{ width: `${rate}%` }} /></div>
                        <span className="text-xs text-slate-600">{rate}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => handleRemind(d)} disabled={d.pending === 0} className="inline-flex items-center rounded-lg bg-orange-500 px-3 py-1 text-xs text-white hover:bg-orange-600 disabled:opacity-40">
                        <Bell className="mr-1 h-3 w-3" />催办
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 详细数据表格 */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">详细数据</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">任务类型</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">总任务数</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">已完成</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">完成率</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">平均用时</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {taskCompletionData.map((item, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{item.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{item.total}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{item.completed}</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{Math.round((item.completed / item.total) * 100)}%</td>
                  <td className="px-6 py-4 text-sm text-slate-500">{((index * 0.7) + 1.5).toFixed(1)}天</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}

      {/* 填报地图 Tab */}
      {activeTab === 'fillMap' && (
        <div className="space-y-6">
          {/* 整体统计 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow-sm p-5 border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">任务总数</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{mapStats.totalTasks}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-5 border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">填报总人数</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{mapStats.totalPeople}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                  <Users className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-5 border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">已完成人数</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{mapStats.completedPeople}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-5 border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">平均完成率</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{mapStats.avgRate}%</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                  <Layers className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>

          {/* 任务筛选 + 视图切换 */}
          <div className="bg-white rounded-lg shadow-sm p-4 border border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm text-slate-600 font-medium">任务筛选：</span>
                <select
                  value={mapSelectedTask}
                  onChange={e => setMapSelectedTask(e.target.value)}
                  className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500"
                >
                  {MAP_TASKS.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMapViewMode('heatmap')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${mapViewMode === 'heatmap' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  热力图
                </button>
                <button
                  onClick={() => setMapViewMode('card')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${mapViewMode === 'card' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  卡片视图
                </button>
                <button
                  onClick={() => setMapViewMode('rank')}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${mapViewMode === 'rank' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                >
                  排行榜
                </button>
              </div>
            </div>
          </div>

          {/* 热力图视图 */}
          {mapViewMode === 'heatmap' && (
            <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">部门填报分布热力图</h3>
              <div className="relative h-96 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl overflow-hidden">
                {/* 背景装饰 */}
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-400 rounded-full blur-3xl" />
                  <div className="absolute top-1/2 right-1/3 w-40 h-40 bg-purple-400 rounded-full blur-3xl" />
                  <div className="absolute bottom-1/4 left-1/2 w-36 h-36 bg-pink-400 rounded-full blur-3xl" />
                </div>

                {/* 热点区域 */}
                {HOTSPOT_DATA.map((spot, i) => {
                  const intensity = spot.rate / 100;
                  const size = 60 + intensity * 60;
                  const bgColor = spot.rate >= 90 ? '16, 185, 129'
                    : spot.rate >= 70 ? '59, 130, 246'
                    : spot.rate >= 50 ? '245, 158, 11'
                    : '239, 68, 68';
                  return (
                    <div
                      key={i}
                      className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110"
                      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                      onClick={() => setMapSelectedDept(spot.label)}
                    >
                      <div
                        className="rounded-full flex items-center justify-center animate-pulse"
                        style={{
                          width: `${size}px`,
                          height: `${size}px`,
                          backgroundColor: `rgba(${bgColor}, ${0.2 + intensity * 0.5})`,
                          boxShadow: `0 0 ${20 + intensity * 30}px rgba(${bgColor}, ${0.4 + intensity * 0.4})`,
                        }}
                      >
                        <div className="text-center">
                          <div className="text-xs font-bold text-white drop-shadow-md">{spot.label}</div>
                          <div className="text-[10px] text-white/90 drop-shadow-md">{spot.rate}%</div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* 图例 */}
                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-md">
                  <div className="text-xs font-medium text-slate-700 mb-2">完成率图例</div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="inline-block w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-slate-600">低</span>
                    <div className="w-20 h-1.5 bg-gradient-to-r from-red-500 via-yellow-500 via-blue-500 to-green-500 rounded-full" />
                    <span className="text-slate-600">高</span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-500 mt-3">点击热点区域查看该部门详细填报情况</p>
            </div>
          )}

          {/* 卡片视图 */}
          {mapViewMode === 'card' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {HOTSPOT_DATA.map((dept, i) => (
                <div
                  key={i}
                  className="bg-white rounded-lg shadow-sm p-5 border border-slate-100 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setMapSelectedDept(dept.label)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-slate-900">{dept.label}</h4>
                    <span className={`text-sm font-medium ${dept.rate >= 90 ? 'text-emerald-600' : dept.rate >= 70 ? 'text-blue-600' : dept.rate >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                      {dept.rate}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 mb-3">
                    <div
                      className={`h-2 rounded-full ${dept.rate >= 90 ? 'bg-emerald-500' : dept.rate >= 70 ? 'bg-blue-500' : dept.rate >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ width: `${dept.rate}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>已完成 {dept.people}/{dept.total} 人</span>
                    <MapPin className="h-3.5 w-3.5" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 排行榜视图 */}
          {mapViewMode === 'rank' && (
            <div className="bg-white rounded-lg shadow-sm p-6 border border-slate-100">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">部门完成率排行榜</h3>
              <div className="space-y-3">
                {[...HOTSPOT_DATA].sort((a, b) => b.rate - a.rate).map((dept, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i === 0 ? 'bg-amber-100 text-amber-700' : i === 1 ? 'bg-slate-100 text-slate-700' : i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-50 text-slate-500'}`}>
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-slate-900 text-sm">{dept.label}</span>
                        <span className="text-sm font-semibold text-slate-700">{dept.rate}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full ${i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-slate-400' : i === 2 ? 'bg-orange-400' : 'bg-blue-500'}`}
                          style={{ width: `${dept.rate}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-xs text-slate-500 w-20 text-right">
                      {dept.people}/{dept.total}人
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 部门详情弹窗 */}
      {mapSelectedDept && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-slate-900">{mapSelectedDept} - 填报详情</h3>
              <button onClick={() => setMapSelectedDept(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {(() => {
                const detail = getDeptDetail(mapSelectedDept);
                if (!detail) return null;
                return (
                  <>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div className="bg-blue-50 rounded-lg p-3">
                        <div className="text-2xl font-bold text-blue-600">{detail.total}</div>
                        <div className="text-xs text-slate-500 mt-1">应填人数</div>
                      </div>
                      <div className="bg-emerald-50 rounded-lg p-3">
                        <div className="text-2xl font-bold text-emerald-600">{detail.completed}</div>
                        <div className="text-xs text-slate-500 mt-1">已完成</div>
                      </div>
                      <div className="bg-red-50 rounded-lg p-3">
                        <div className="text-2xl font-bold text-red-600">{detail.pending}</div>
                        <div className="text-xs text-slate-500 mt-1">待填报</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-600">完成率</span>
                      <span className="text-sm font-semibold text-slate-900">{detail.rate}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${detail.rate >= 80 ? 'bg-emerald-500' : detail.rate >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                        style={{ width: `${detail.rate}%` }}
                      />
                    </div>
                    {detail.pending > 0 && (
                      <div>
                        <h4 className="text-sm font-medium text-slate-900 mb-2">待填报人员</h4>
                        <div className="max-h-32 overflow-y-auto space-y-1">
                          {detail.pendingList.map((name, i) => (
                            <div key={i} className="flex items-center justify-between px-3 py-2 bg-red-50 rounded text-sm">
                              <span className="text-red-700">{name}</span>
                              <span className="text-xs text-red-500">未填报</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 bg-slate-50">
              <button
                onClick={() => setMapSelectedDept(null)}
                className="px-4 py-2 text-sm text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100"
              >
                关闭
              </button>
              <button
                onClick={() => {
                  toast.success(`已向 ${mapSelectedDept} 发送催办通知`);
                  setMapSelectedDept(null);
                }}
                className="px-4 py-2 text-sm text-white bg-orange-500 rounded-lg hover:bg-orange-600"
              >
                <Bell className="h-4 w-4 inline mr-1" />
                一键催办
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 数据分享弹窗 */}
      {showShare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-slate-900">数据分享</h3>
              </div>
              <button onClick={() => setShowShare(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4 overflow-y-auto p-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">共享对象</label>
                <input value={shareForm.target} onChange={(e) => setShareForm({ ...shareForm, target: e.target.value })} placeholder="输入共享人员姓名/角色（如：李主任 / 教务处全体）" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">可见数据字段</label>
                <div className="flex flex-wrap gap-2">
                  {shareFieldOptions.map((f) => (
                    <label key={f.key} className={`inline-flex items-center px-3 py-1 text-xs rounded-full cursor-pointer ${shareForm.fields.includes(f.key) ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                      <input type="checkbox" checked={shareForm.fields.includes(f.key)} onChange={(e) => setShareForm({ ...shareForm, fields: e.target.checked ? [...shareForm.fields, f.key] : shareForm.fields.filter((x) => x !== f.key) })} className="mr-1.5" />
                      {f.label}
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">分享格式</label>
                  <select value={shareForm.format} onChange={(e) => setShareForm({ ...shareForm, format: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                    <option>Excel</option><option>PDF</option><option>在线链接</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">数据范围</label>
                  <select value={shareForm.scope} onChange={(e) => setShareForm({ ...shareForm, scope: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                    <option value="all">全部部门</option><option value="cs">仅计算机系</option><option value="custom">自定义</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end">
                <button onClick={handleCreateShare} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">生成分享链接</button>
              </div>

              {/* 已生成的分享记录 */}
              <div className="border-t border-slate-100 pt-3">
                <p className="text-sm font-medium text-slate-700 mb-2">历史分享记录（{shares.length}）</p>
                {shares.length === 0 ? (
                  <p className="text-xs text-slate-400">暂无分享记录</p>
                ) : (
                  <div className="space-y-2">
                    {shares.map((s) => (
                      <div key={s.id} className="rounded-lg border border-slate-200 p-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-800">共享给：{s.target}</span>
                          <span className="text-xs text-slate-400">{new Date(s.createdAt).toLocaleString()}</span>
                        </div>
                        <div className="mt-1 text-xs text-slate-500">字段：{s.fields.join('、')} · 格式：{s.format}</div>
                        <div className="mt-1.5 flex items-center gap-2">
                          <code className="flex-1 truncate rounded bg-slate-50 px-2 py-1 text-xs text-blue-600">{s.link}</code>
                          <button onClick={() => { navigator.clipboard?.writeText(s.link); toast.success('链接已复制'); }} className="text-xs text-blue-600 hover:text-blue-700">复制</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 导出报表弹窗 */}
      {showExport && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">导出统计报表</h3>
              <button onClick={() => setShowExport(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600">选择需要导出的统计字段：</p>
              <div className="grid grid-cols-2 gap-3">
                {allExportFields.map((f) => (
                  <label key={f.key} className="flex items-center text-sm text-slate-700">
                    <input type="checkbox" checked={exportFields[f.key]} onChange={(e) => setExportFields({ ...exportFields, [f.key]: e.target.checked })} className="mr-2" />
                    {f.label}
                  </label>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6">
              <button onClick={() => setShowExport(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">取消</button>
              <button onClick={() => handleExport('Excel')} className="rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700">导出 Excel</button>
              <button onClick={() => handleExport('PDF')} className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700">导出 PDF</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Statistics;
