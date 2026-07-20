import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Clock,
  Users,
  Download,
  CheckCircle,
  Circle,
  ChevronRight,
  Building2,
  Bell,
  Eye,
  Edit,
  GitBranch,
  Archive,
  Send,
  FolderPlus,
  ClipboardCheck,
  FileSpreadsheet
} from 'lucide-react';
import { toast } from 'sonner';

const mockTask = {
  id: 1,
  title: '2024年春季学期教学评估',
  formName: '教学评估表',
  creator: '张教授',
  createTime: '2024-03-01 09:00',
  deadline: '2024-03-20 23:59',
  status: 'in_progress',
  description: '请各部门于截止日期前完成教学评估填报',
  currentStep: 2,
  totalSteps: 5,
  fillProgress: { filled: 45, total: 80 },
  approvalProgress: { current: 0, total: 2 },
  steps: [
    { key: 'created', label: '创建任务', status: 'completed', time: '2024-03-01 09:00', operator: '张教授' },
    { key: 'fill', label: '填报/分派', status: 'in_progress', time: '2024-03-02 10:00 - 进行中', operator: '各部门填报人' },
    { key: 'integrate', label: '整合填报', status: 'pending', time: '', operator: '填报人' },
    { key: 'confirm', label: '发起人确认', status: 'pending', time: '', operator: '张教授' },
    { key: 'approval', label: '审批归档', status: 'pending', time: '', operator: '审批人' },
  ],
  fillData: [
    { id: 1, department: '计算机系', filler: '王主任', status: 'filled', submitTime: '2024-03-05 14:30' },
    { id: 2, department: '数学系', filler: '李主任', status: 'filled', submitTime: '2024-03-06 09:15' },
    { id: 3, department: '物理系', filler: '赵主任', status: 'pending', submitTime: '-' },
    { id: 4, department: '化学系', filler: '钱主任', status: 'filled', submitTime: '2024-03-07 16:45' },
    { id: 5, department: '生物系', filler: '孙主任', status: 'pending', submitTime: '-' },
    { id: 6, department: '外语系', filler: '周主任', status: 'filled', submitTime: '2024-03-08 11:20' },
  ],
  subTasks: [
    { id: 's1', title: '教师信息采集', parent: '计算机系', filler: '张老师', status: 'filled' },
    { id: 's2', title: '实验室设备统计', parent: '计算机系', filler: '李老师', status: 'filled' },
    { id: 's3', title: '课程评估', parent: '数学系', filler: '王老师', status: 'pending' },
    { id: 's4', title: '学生评价汇总', parent: '物理系', filler: '赵老师', status: 'pending' },
  ]
};

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [showConfirm, setShowConfirm] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [approvalMode, setApprovalMode] = useState('merged'); // merged | direct

  const task = mockTask;

  const getStepIcon = (status) => {
    if (status === 'completed') return <CheckCircle className="h-5 w-5 text-green-500" />;
    if (status === 'in_progress') return <Clock className="h-5 w-5 text-blue-500" />;
    return <Circle className="h-5 w-5 text-slate-300" />;
  };

  const getStepLineClass = (status) => {
    if (status === 'completed') return 'bg-emerald-500';
    return 'bg-slate-200';
  };

  const handleConfirm = () => {
    const modeText = approvalMode === 'merged' ? '（Excel合并）' : '（直接审批）';
    toast.success(`已提交审批${modeText}`);
    setShowConfirm(false);
  };

  const handleArchive = () => {
    toast.success('任务已归档，归档文件已生成');
    setShowArchive(false);
    navigate('/tasks');
  };

  const TABS = [
    { key: 'overview', label: '流程总览' },
    { key: 'fill', label: '填报明细' },
    { key: 'subtasks', label: '子任务' },
    { key: 'approval', label: '审批记录' },
  ];

  return (
    <div className="space-y-6">
      {/* 返回按钮和标题 */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5 text-slate-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{task.title}</h1>
          <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              {task.formName}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              发起人：{task.creator}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              截止：{task.deadline}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center px-4 py-2 text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
            <Download className="h-4 w-4 mr-2" />
            导出数据
          </button>
          {task.currentStep >= 4 && (
            <button
              onClick={() => setShowConfirm(true)}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ClipboardCheck className="h-4 w-4 mr-2" />
              确认并提交审批
            </button>
          )}
          {task.currentStep >= 5 && (
            <button
              onClick={() => setShowArchive(true)}
              className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              <Archive className="h-4 w-4 mr-2" />
              归档
            </button>
          )}
        </div>
      </div>

      {/* 任务流程时间轴 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-6">任务流程</h2>
        <div className="relative">
          <div className="flex justify-between">
            {task.steps.map((step, index) => (
              <div key={step.key} className="flex flex-col items-center relative z-10 flex-1">
                <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center">
                  {getStepIcon(step.status)}
                </div>
                <div className="mt-2 text-center">
                  <div className={`text-sm font-medium ${
                    step.status === 'completed' ? 'text-emerald-600' :
                    step.status === 'in_progress' ? 'text-blue-600' : 'text-slate-500'
                  }`}>
                    {step.label}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{step.time || '待处理'}</div>
                  <div className="text-xs text-slate-400">{step.operator}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="absolute top-5 left-0 right-0 h-0.5 -z-0 flex">
            {task.steps.slice(0, -1).map((step, index) => (
              <div
                key={index}
                className={`flex-1 mx-12 ${getStepLineClass(step.status)}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Tab切换 */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200">
        <div className="flex border-b border-slate-200 px-6">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 填报进度 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="text-sm text-blue-600 font-medium">填报进度</div>
                  <div className="text-3xl font-bold text-blue-700 mt-2">
                    {task.fillProgress.filled}/{task.fillProgress.total}
                  </div>
                  <div className="mt-3 w-full bg-blue-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${(task.fillProgress.filled / task.fillProgress.total) * 100}%` }}
                    />
                  </div>
                  <div className="text-xs text-blue-500 mt-2">
                    {Math.round((task.fillProgress.filled / task.fillProgress.total) * 100)}% 已完成
                  </div>
                </div>

                <div className="bg-amber-50 rounded-lg p-4">
                  <div className="text-sm text-amber-600 font-medium">未完成部门</div>
                  <div className="text-3xl font-bold text-amber-700 mt-2">
                    {task.fillProgress.total - task.fillProgress.filled}
                  </div>
                  <div className="text-xs text-amber-500 mt-4">请及时催办未完成的部门</div>
                  <button className="mt-3 w-full py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 transition-colors">
                    一键催办
                  </button>
                </div>

                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="text-sm text-purple-600 font-medium">审批流程</div>
                  <div className="text-3xl font-bold text-purple-700 mt-2">
                    {task.approvalProgress.current}/{task.approvalProgress.total}
                  </div>
                  <div className="text-xs text-purple-500 mt-4">
                    {task.approvalProgress.current === 0 ? '待提交审批' : '审批进行中'}
                  </div>
                  <button className="mt-3 w-full py-2 bg-purple-500 text-white rounded-lg text-sm font-medium hover:bg-purple-600 transition-colors">
                    查看审批流程
                  </button>
                </div>
              </div>

              {/* 任务描述 */}
              <div>
                <h3 className="text-md font-semibold text-slate-900 mb-3">任务描述</h3>
                <p className="text-slate-600 bg-slate-50 rounded-lg p-4">{task.description}</p>
              </div>

              {/* 操作指引 */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                <h3 className="text-md font-semibold text-slate-900 mb-4">下一步操作指引</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-medium flex-shrink-0">1</div>
                    <div>
                      <div className="text-sm font-medium text-slate-900">查看填报明细</div>
                      <div className="text-sm text-slate-600">点击"填报明细"标签，查看各部门填报进度和内容</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-medium flex-shrink-0">2</div>
                    <div>
                      <div className="text-sm font-medium text-slate-900">催办未完成部门</div>
                      <div className="text-sm text-slate-600">对未按时填报的部门发送催办通知</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-medium flex-shrink-0">3</div>
                    <div>
                      <div className="text-sm font-medium text-slate-900">确认并提交审批</div>
                      <div className="text-sm text-slate-600">所有填报完成后，确认数据并提交审批</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'fill' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-md font-semibold text-slate-900">部门填报明细</h3>
                <div className="flex gap-2">
                  <button className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg hover:bg-slate-50">
                    全部
                  </button>
                  <button className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg hover:bg-slate-50">
                    已完成
                  </button>
                  <button className="px-3 py-1.5 text-sm border border-slate-300 rounded-lg hover:bg-slate-50">
                    未完成
                  </button>
                </div>
              </div>
              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">部门</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">填报人</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">状态</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">提交时间</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {task.fillData.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-slate-400" />
                            <span className="text-sm font-medium text-slate-900">{item.department}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{item.filler}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            item.status === 'filled' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {item.status === 'filled' ? '已填报' : '未填报'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.submitTime}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <div className="flex gap-2">
                            <button className="text-blue-600 hover:text-blue-800">
                              <Eye className="h-4 w-4" />
                            </button>
                            {item.status === 'pending' && (
                              <button className="text-amber-600 hover:text-amber-800">
                                <Bell className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'subtasks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-md font-semibold text-slate-900">子任务列表</h3>
                <button className="inline-flex items-center px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg">
                  <FolderPlus className="h-4 w-4 mr-1" />
                  新增子任务
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {task.subTasks.map((sub) => (
                  <div key={sub.id} className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-medium text-slate-900">{sub.title}</div>
                        <div className="text-xs text-slate-500 mt-1">上级：{sub.parent}</div>
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        sub.status === 'filled' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {sub.status === 'filled' ? '已完成' : '进行中'}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="text-xs text-slate-500">填报人：{sub.filler}</div>
                      <button className="text-xs text-blue-600 hover:text-blue-800">查看详情</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'approval' && (
            <div className="space-y-4">
              <h3 className="text-md font-semibold text-slate-900">审批流程</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-900">提交审批</span>
                      <span className="text-sm text-slate-500">待提交</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">发起人确认数据后提交审批</p>
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <ChevronRight className="h-5 w-5 text-slate-400" />
                </div>
                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                    <Users className="h-5 w-5 text-slate-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-900">部门负责人审批</span>
                      <span className="text-sm text-slate-500">待审批</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">审批人：部门负责人</p>
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <ChevronRight className="h-5 w-5 text-slate-400" />
                </div>
                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                    <Users className="h-5 w-5 text-slate-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-900">最终审批</span>
                      <span className="text-sm text-slate-500">待审批</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">审批人：分管领导</p>
                  </div>
                </div>
                <div className="flex items-center justify-center">
                  <ChevronRight className="h-5 w-5 text-slate-400" />
                </div>
                <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-lg">
                  <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0">
                    <Archive className="h-5 w-5 text-slate-500" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-900">归档完成</span>
                      <span className="text-sm text-slate-500">待归档</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">审批通过后自动归档</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 确认弹窗 */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-2">提交审批</h3>
              <p className="text-slate-600 text-sm mb-4">
                请选择审批提交方式，提交后无法修改填报内容。
              </p>

              {/* 审批方式选择 */}
              <div className="space-y-3 mb-4">
                <div
                  onClick={() => setApprovalMode('merged')}
                  className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    approvalMode === 'merged'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                    approvalMode === 'merged' ? 'border-blue-500' : 'border-slate-300'
                  }`}>
                    {approvalMode === 'merged' && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                      <span className="font-medium text-slate-900">合并后审批（推荐）</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      系统自动将所有填报人的表单数据和Excel附件合并为一个Excel文件，审批人可直接查看汇总数据
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                      <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                      <span>所有数据汇总到一张表</span>
                      <CheckCircle className="h-3.5 w-3.5 text-green-500 ml-2" />
                      <span>便于审批人快速浏览</span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={() => setApprovalMode('direct')}
                  className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    approvalMode === 'direct'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                    approvalMode === 'direct' ? 'border-blue-500' : 'border-slate-300'
                  }`}>
                    {approvalMode === 'direct' && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Send className="h-4 w-4 text-blue-600" />
                      <span className="font-medium text-slate-900">直接审批</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      保留原始填报数据结构，审批人可分别查看每个填报人的详细内容
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                      <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                      <span>保留原始数据结构</span>
                      <CheckCircle className="h-3.5 w-3.5 text-green-500 ml-2" />
                      <span>支持逐人查看详情</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm text-amber-800">
                  <strong>提示：</strong>合并后审批会将表单字段和Excel附件数据统一整合为Excel格式，建议选择此方式以提高审批效率。
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 rounded-b-xl">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                确认提交
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 归档弹窗 */}
      {showArchive && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-2">确认归档</h3>
              <p className="text-slate-600 text-sm">
                审批已完成，是否确认归档？归档后将生成归档文件，可随时下载查看。
              </p>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 bg-slate-50 rounded-b-xl">
              <button
                onClick={() => setShowArchive(false)}
                className="px-4 py-2 text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleArchive}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
              >
                确认归档
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskDetail;
