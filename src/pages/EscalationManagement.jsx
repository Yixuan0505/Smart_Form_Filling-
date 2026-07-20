import React, { useState } from 'react';
import { ArrowUp, Clock, User, CheckCircle, XCircle, ChevronRight, Settings, FileText, Layers, Search, Filter, X, Send } from 'lucide-react';
import { toast } from 'sonner';

const ESCALATION_TASKS = [
  {
    id: 't1',
    title: '2026年度教学评估数据汇总',
    template: '教学评估表',
    currentLevel: '系级',
    totalLevels: 4,
    status: 'escalating',
    submittedAt: '2026-06-21 10:00',
    submitter: '张三',
    department: '计算机系',
    dataCount: 32,
    flow: [
      { level: '填报人', name: '张三', status: 'completed', time: '2026-06-18 09:00', remark: '已提交' },
      { level: '系级审核', name: '李主任', status: 'completed', time: '2026-06-20 10:30', remark: '材料齐全，同意上报' },
      { level: '院级审核', name: '王院长', status: 'pending', time: '', remark: '' },
      { level: '校级汇总', name: '教务处', status: 'pending', time: '', remark: '' },
    ]
  },
  {
    id: 't2',
    title: '科研项目经费上报',
    template: '科研经费统计表',
    currentLevel: '院级',
    totalLevels: 3,
    status: 'escalating',
    submittedAt: '2026-06-20 14:00',
    submitter: '李四',
    department: '物理系',
    dataCount: 15,
    flow: [
      { level: '系级汇总', name: '赵主任', status: 'completed', time: '2026-06-19 11:00', remark: '已汇总上报' },
      { level: '院级审核', name: '钱院长', status: 'completed', time: '2026-06-20 14:00', remark: '数据核对无误' },
      { level: '校级科研处', name: '科研处', status: 'pending', time: '', remark: '' },
    ]
  },
  {
    id: 't3',
    title: '学生成绩单上报',
    template: '成绩统计表',
    currentLevel: '校级',
    totalLevels: 3,
    status: 'completed',
    submittedAt: '2026-06-15 16:00',
    submitter: '王五',
    department: '数学系',
    dataCount: 120,
    flow: [
      { level: '班级汇总', name: '刘老师', status: 'completed', time: '2026-06-12 09:00', remark: '班级成绩已汇总' },
      { level: '系级审核', name: '孙主任', status: 'completed', time: '2026-06-13 14:00', remark: '成绩无误，同意上报' },
      { level: '教务处备案', name: '教务处', status: 'completed', time: '2026-06-15 16:00', remark: '已备案归档' },
    ]
  },
  {
    id: 't4',
    title: '教职工信息采集',
    template: '人员信息表',
    currentLevel: '系级',
    totalLevels: 4,
    status: 'rejected',
    submittedAt: '2026-06-19 09:00',
    submitter: '赵六',
    department: '中文系',
    dataCount: 28,
    flow: [
      { level: '填报人', name: '赵六', status: 'completed', time: '2026-06-18 16:00', remark: '已提交' },
      { level: '系级审核', name: '周主任', status: 'rejected', time: '2026-06-19 09:00', remark: '部分信息缺失，请补充' },
      { level: '院级审核', name: '', status: 'pending', time: '', remark: '' },
      { level: '人事处', name: '', status: 'pending', time: '', remark: '' },
    ]
  },
];

const EscalationManagement = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showConfig, setShowConfig] = useState(false);
  const [searchText, setSearchText] = useState('');

  const filteredTasks = ESCALATION_TASKS.filter(t => {
    if (activeTab === 'escalating' && t.status !== 'escalating') return false;
    if (activeTab === 'completed' && t.status !== 'completed') return false;
    if (activeTab === 'rejected' && t.status !== 'rejected') return false;
    if (searchText && !t.title.includes(searchText)) return false;
    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700"><CheckCircle className="mr-1 h-3 w-3" />已完成</span>;
      case 'escalating':
        return <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700"><ArrowUp className="mr-1 h-3 w-3" />逐级上报中</span>;
      case 'rejected':
        return <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700"><XCircle className="mr-1 h-3 w-3" />已驳回</span>;
      default:
        return null;
    }
  };

  const getStepIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected': return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending': return <div className="h-5 w-5 rounded-full border-2 border-slate-300" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">逐级上报</h1>
          <p className="text-slate-600 mt-1">管理任务的逐级上报流程，按层级或部门汇总提交</p>
        </div>
        <button
          onClick={() => setShowConfig(true)}
          className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          <Settings className="mr-2 h-4 w-4" />
          上报流程配置
        </button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="rounded-lg bg-white p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">上报中任务</p>
              <p className="text-2xl font-bold text-blue-600 mt-1">{ESCALATION_TASKS.filter(t => t.status === 'escalating').length}</p>
            </div>
            <div className="rounded-full bg-blue-100 p-3">
              <ArrowUp className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="rounded-lg bg-white p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">已完成上报</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{ESCALATION_TASKS.filter(t => t.status === 'completed').length}</p>
            </div>
            <div className="rounded-full bg-emerald-100 p-3">
              <CheckCircle className="h-6 w-6 text-emerald-600" />
            </div>
          </div>
        </div>
        <div className="rounded-lg bg-white p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">已驳回</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{ESCALATION_TASKS.filter(t => t.status === 'rejected').length}</p>
            </div>
            <div className="rounded-full bg-red-100 p-3">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
        <div className="rounded-lg bg-white p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">累计上报数据</p>
              <p className="text-2xl font-bold text-purple-600 mt-1">{ESCALATION_TASKS.reduce((s, t) => s + t.dataCount, 0)}</p>
            </div>
            <div className="rounded-full bg-purple-100 p-3">
              <Layers className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* 筛选和搜索 */}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex gap-2">
            {[
              { key: 'all', label: '全部' },
              { key: 'escalating', label: '上报中' },
              { key: 'completed', label: '已完成' },
              { key: 'rejected', label: '已驳回' },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.key ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                placeholder="搜索任务名称..."
                className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm w-60 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
              <Filter className="mr-1.5 h-4 w-4" />
              筛选
            </button>
          </div>
        </div>
      </div>

      {/* 任务列表 */}
      <div className="space-y-3">
        {filteredTasks.map(task => (
          <div key={task.id} className="rounded-lg bg-white p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h3 className="text-base font-semibold text-slate-900">{task.title}</h3>
                  {getStatusBadge(task.status)}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center"><FileText className="mr-1 h-4 w-4" />模板：{task.template}</span>
                  <span className="flex items-center"><User className="mr-1 h-4 w-4" />提交人：{task.submitter}</span>
                  <span className="flex items-center"><Layers className="mr-1 h-4 w-4" />部门：{task.department}</span>
                  <span className="flex items-center"><Clock className="mr-1 h-4 w-4" />提交时间：{task.submittedAt}</span>
                </div>

                {/* 上报进度条 */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-500">上报进度（第 {task.currentLevel} / 共 {task.totalLevels} 级）</span>
                    <span className="text-xs font-medium text-blue-600">{Math.round(task.flow.filter(s => s.status === 'completed').length / task.totalLevels * 100)}%</span>
                  </div>
                  <div className="flex items-center">
                    {task.flow.map((step, idx) => (
                      <React.Fragment key={idx}>
                        <div className="flex flex-col items-center">
                          {getStepIcon(step.status)}
                          <span className="text-xs text-slate-500 mt-1">{step.level}</span>
                        </div>
                        {idx < task.flow.length - 1 && (
                          <div className={`flex-1 h-0.5 mx-2 ${idx < task.flow.findIndex(s => s.status === 'pending' || s.status === 'rejected') ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 ml-4">
                <button
                  onClick={() => setSelectedTask(task)}
                  className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
                >
                  查看详情
                  <ChevronRight className="ml-1 h-4 w-4" />
                </button>
                {task.status === 'escalating' && (
                  <button
                    onClick={() => toast.success('已催办当前节点处理人')}
                    className="inline-flex items-center rounded-lg bg-orange-500 px-3 py-1.5 text-sm text-white hover:bg-orange-600"
                  >
                    <Send className="mr-1 h-4 w-4" />
                    催办
                  </button>
                )}
                {task.status === 'rejected' && (
                  <button
                    onClick={() => toast.success('已重新提交上报')}
                    className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
                  >
                    <ArrowUp className="mr-1 h-4 w-4" />
                    重新上报
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 详情弹窗 */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">上报详情</h3>
                <p className="text-sm text-slate-500 mt-1">{selectedTask.title}</p>
              </div>
              <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto max-h-[65vh] p-6">
              {/* 基本信息 */}
              <div className="mb-6 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-500">模板：</span>
                  <span className="text-slate-900">{selectedTask.template}</span>
                </div>
                <div>
                  <span className="text-slate-500">数据条数：</span>
                  <span className="text-slate-900">{selectedTask.dataCount} 条</span>
                </div>
                <div>
                  <span className="text-slate-500">提交人：</span>
                  <span className="text-slate-900">{selectedTask.submitter}</span>
                </div>
                <div>
                  <span className="text-slate-500">部门：</span>
                  <span className="text-slate-900">{selectedTask.department}</span>
                </div>
              </div>

              {/* 上报流程时间线 */}
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-4">上报流程</h4>
                <div className="space-y-4">
                  {selectedTask.flow.map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={`rounded-full p-1 ${step.status === 'completed' ? 'bg-emerald-100' : step.status === 'rejected' ? 'bg-red-100' : 'bg-slate-100'}`}>
                          {getStepIcon(step.status)}
                        </div>
                        {idx < selectedTask.flow.length - 1 && (
                          <div className={`w-0.5 flex-1 mt-2 ${step.status === 'completed' ? 'bg-green-300' : 'bg-slate-200'}`} />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-900 text-sm">{step.level}</span>
                          {step.time && <span className="text-xs text-slate-400">{step.time}</span>}
                        </div>
                        {step.name && <p className="text-sm text-slate-600 mt-1">处理人：{step.name}</p>}
                        {step.remark && <p className="text-sm text-slate-500 mt-1">{step.remark}</p>}
                        {step.status === 'pending' && <p className="text-sm text-slate-400 mt-1">等待处理...</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 上报日志 */}
              <div className="mt-6">
                <h4 className="text-sm font-semibold text-slate-900 mb-3">上报日志</h4>
                <div className="rounded-lg bg-slate-50 p-4 text-xs text-slate-500 space-y-2 font-mono">
                  <p>[{selectedTask.submittedAt}] 任务提交，发起逐级上报流程</p>
                  <p>[{selectedTask.submittedAt}] 系统自动生成上报日志编号：LOG-{selectedTask.id.toUpperCase()}</p>
                  {selectedTask.flow.filter(s => s.status === 'completed').map((s, i) => (
                    <p key={i}>[{s.time}] {s.level} - {s.name} 处理完成：{s.remark}</p>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 bg-slate-50">
              <button
                onClick={() => setSelectedTask(null)}
                className="px-4 py-2 text-sm text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100"
              >
                关闭
              </button>
              <button
                onClick={() => { toast.success('上报日志已导出'); setSelectedTask(null); }}
                className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
              >
                导出日志
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 上报流程配置弹窗 */}
      {showConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h3 className="text-lg font-semibold text-slate-900">上报流程配置</h3>
              <button onClick={() => setShowConfig(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto max-h-[65vh] p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">选择模板</label>
                <select className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  <option>教学评估表</option>
                  <option>科研经费统计表</option>
                  <option>成绩统计表</option>
                  <option>人员信息表</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">上报层级</label>
                <div className="space-y-2">
                  {[
                    { level: '第一级', name: '系级审核', role: '系主任' },
                    { level: '第二级', name: '院级审核', role: '院长' },
                    { level: '第三级', name: '校级汇总', role: '教务处' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 border border-slate-200 rounded-lg">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-medium text-sm">{idx + 1}</div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-slate-900">{item.name}</div>
                        <div className="text-xs text-slate-500">角色：{item.role}</div>
                      </div>
                      <button className="text-slate-400 hover:text-red-500 text-sm">删除</button>
                    </div>
                  ))}
                </div>
                <button className="mt-3 w-full py-2 border border-dashed border-slate-300 rounded-lg text-sm text-slate-500 hover:text-blue-600 hover:border-blue-400">
                  + 添加上报节点
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">上报规则</label>
                <div className="space-y-2 text-sm">
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="mr-2" />
                    <span className="text-slate-700">分批汇总上报（按部门分组提交）</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" defaultChecked className="mr-2" />
                    <span className="text-slate-700">自动生成上报日志</span>
                  </label>
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    <span className="text-slate-700">上报截止后自动触发下一级</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 bg-slate-50">
              <button onClick={() => setShowConfig(false)} className="px-4 py-2 text-sm text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-100">取消</button>
              <button onClick={() => { toast.success('上报流程配置已保存'); setShowConfig(false); }} className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700">保存配置</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EscalationManagement;
