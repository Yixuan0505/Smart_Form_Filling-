import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Clock,
  Users,
  Download,
  CheckCircle,
  XCircle,
  Pause,
  Square,
  Eye,
  Building2,
  Table,
  FileSpreadsheet,
  ChevronRight,
  Send,
  X,
  MessageSquare,
  Calendar
} from 'lucide-react';
import { toast } from 'sonner';

const mockApprovalDetail = {
  id: 1,
  taskTitle: '2024年春季学期教学评估',
  formName: '教学评估表',
  submitter: '张教授',
  submitTime: '2024-03-10 14:30',
  deadline: '2024-03-20 23:59',
  status: 'pendingApproval',
  currentStep: 1,
  totalSteps: 2,
  mergeType: 'excel', // excel | direct
  mergedFileName: '2024年春季学期教学评估_合并数据.xlsx',
  steps: [
    { name: '系主任审核', status: 'pending', approver: '李主任' },
    { name: '教务处审核', status: 'waiting', approver: '李参谋' }
  ],
  fillProgress: { filled: 6, total: 6 },
  fillers: [
    { id: 1, name: '王主任', department: '计算机系', status: 'filled', submitTime: '2024-03-05 14:30', dataCount: 35 },
    { id: 2, name: '李主任', department: '数学系', status: 'filled', submitTime: '2024-03-06 09:15', dataCount: 28 },
    { id: 3, name: '赵主任', department: '物理系', status: 'filled', submitTime: '2024-03-07 10:00', dataCount: 22 },
    { id: 4, name: '钱主任', department: '化学系', status: 'filled', submitTime: '2024-03-07 16:45', dataCount: 20 },
    { id: 5, name: '孙主任', department: '生物系', status: 'filled', submitTime: '2024-03-08 08:30', dataCount: 19 },
    { id: 6, name: '周主任', department: '外语系', status: 'filled', submitTime: '2024-03-08 11:20', dataCount: 25 },
  ],
  excelPreview: {
    sheetName: '汇总数据',
    columns: ['部门', '姓名', '课程名称', '教学内容', '教学方法', '教学效果', '总体评价'],
    rows: [
      ['计算机系', '张老师', '数据结构', '内容充实，重点突出', '讲解清晰，举例生动', '学生理解良好', '优秀'],
      ['计算机系', '李老师', '操作系统', '理论结合实际', '互动性强', '学生参与度高', '良好'],
      ['数学系', '王老师', '高等数学', '条理清晰', '板书工整', '效果良好', '良好'],
      ['物理系', '赵老师', '大学物理', '实验丰富', '深入浅出', '学生兴趣浓厚', '优秀'],
    ]
  }
};

const ApprovalDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('fillers');
  const [selectedFiller, setSelectedFiller] = useState(null);
  const [showFillerDetail, setShowFillerDetail] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showSuspendModal, setShowSuspendModal] = useState(false);
  const [showDelayModal, setShowDelayModal] = useState(false);
  const [comment, setComment] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [suspendReason, setSuspendReason] = useState('');
  const [delayDate, setDelayDate] = useState('');

  const data = mockApprovalDetail;

  const handleApprove = () => {
    toast.success('审批通过');
    setShowApproveModal(false);
    navigate(-1);
  };

  const handleReject = () => {
    if (!rejectReason.trim()) {
      toast.error('请填写驳回原因');
      return;
    }
    toast.success('已驳回');
    setShowRejectModal(false);
    navigate(-1);
  };

  const handleSuspend = () => {
    if (!suspendReason.trim()) {
      toast.error('请填写中止原因');
      return;
    }
    toast.success('已中止审批');
    setShowSuspendModal(false);
  };

  const handleDelay = () => {
    if (!delayDate) {
      toast.error('请选择缓办日期');
      return;
    }
    toast.success(`已缓办至 ${delayDate}`);
    setShowDelayModal(false);
  };

  const TABS = [
    { key: 'fillers', label: '填报人列表' },
    { key: 'merged', label: '合并数据' },
    { key: 'approvalFlow', label: '审批流程' },
  ];

  return (
    <div className="space-y-6">
      {/* 返回按钮和标题 */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">{data.taskTitle}</h1>
          <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <FileText className="h-4 w-4" />
              {data.formName}
            </span>
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              发起人：{data.submitter}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              提交时间：{data.submitTime}
            </span>
          </div>
        </div>
      </div>

      {/* 状态和操作栏 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <div className="text-sm text-gray-500">当前状态</div>
              <div className="mt-1">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
                  <Clock className="h-4 w-4 mr-1" />
                  待我审批
                </span>
              </div>
            </div>
            <div className="w-px h-10 bg-gray-200" />
            <div>
              <div className="text-sm text-gray-500">审批进度</div>
              <div className="mt-1 text-lg font-semibold text-gray-900">
                第 {data.currentStep} / {data.totalSteps} 步
              </div>
            </div>
            <div className="w-px h-10 bg-gray-200" />
            <div>
              <div className="text-sm text-gray-500">填报完成</div>
              <div className="mt-1 text-lg font-semibold text-green-600">
                {data.fillProgress.filled} / {data.fillProgress.total}
              </div>
            </div>
            <div className="w-px h-10 bg-gray-200" />
            <div>
              <div className="text-sm text-gray-500">合并方式</div>
              <div className="mt-1 text-lg font-semibold text-blue-600 flex items-center gap-1">
                <FileSpreadsheet className="h-5 w-5" />
                Excel合并
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDelayModal(true)}
              className="inline-flex items-center px-4 py-2 text-amber-600 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors font-medium"
            >
              <Pause className="h-4 w-4 mr-2" />
              缓办
            </button>
            <button
              onClick={() => setShowSuspendModal(true)}
              className="inline-flex items-center px-4 py-2 text-gray-600 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors font-medium"
            >
              <Square className="h-4 w-4 mr-2" />
              中止
            </button>
            <button
              onClick={() => setShowRejectModal(true)}
              className="inline-flex items-center px-4 py-2 text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors font-medium"
            >
              <XCircle className="h-4 w-4 mr-2" />
              驳回
            </button>
            <button
              onClick={() => setShowApproveModal(true)}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              通过
            </button>
          </div>
        </div>
      </div>

      {/* Tab切换 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="flex border-b border-gray-200 px-6">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* 填报人列表 */}
          {activeTab === 'fillers' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-md font-semibold text-gray-900">填报人列表</h3>
                <div className="text-sm text-gray-500">
                  共 {data.fillers.length} 人，已全部完成填报
                </div>
              </div>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">填报人</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">所属部门</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">提交时间</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">数据条数</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {data.fillers.map((filler) => (
                      <tr
                        key={filler.id}
                        className="hover:bg-blue-50 cursor-pointer transition-colors"
                        onClick={() => { setSelectedFiller(filler); setShowFillerDetail(true); }}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                              <span className="text-white text-sm font-medium">
                                {filler.name.charAt(0)}
                              </span>
                            </div>
                            <span className="text-sm font-medium text-gray-900">{filler.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Building2 className="h-4 w-4 text-gray-400" />
                            {filler.department}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            已填报
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {filler.submitTime}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {filler.dataCount} 条
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelectedFiller(filler); setShowFillerDetail(true); }}
                            className="text-blue-600 hover:text-blue-800 inline-flex items-center"
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            查看详情
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 合并数据 */}
          {activeTab === 'merged' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-md font-semibold text-gray-900">合并数据（Excel）</h3>
                  <p className="text-sm text-gray-500 mt-1">所有填报人的数据已合并为 Excel 文件</p>
                </div>
                <button
                  onClick={() => toast.success('正在下载合并文件...')}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download className="h-4 w-4 mr-2" />
                  下载合并文件
                </button>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <FileSpreadsheet className="h-6 w-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">{data.mergedFileName}</div>
                  <div className="text-xs text-gray-500 mt-0.5">
                    {data.fillers.length} 个填报人 · {data.fillers.reduce((s, f) => s + f.dataCount, 0)} 条数据 · 1个工作表
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">合并时间</div>
                  <div className="text-sm text-gray-700">{data.submitTime}</div>
                </div>
              </div>

              {/* Excel预览 */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Table className="h-4 w-4" />
                    数据预览 - {data.excelPreview.sheetName}
                  </h4>
                  <span className="text-xs text-gray-500">仅展示前 {data.excelPreview.rows.length} 行</span>
                </div>
                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="min-w-full">
                    <thead className="bg-green-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 border-b border-r border-gray-200 w-10">#</th>
                        {data.excelPreview.columns.map((col, idx) => (
                          <th
                            key={idx}
                            className="px-4 py-2 text-left text-xs font-medium text-gray-600 border-b border-r border-gray-200 last:border-r-0"
                          >
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {data.excelPreview.rows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-xs text-gray-500 border-r border-gray-200 bg-gray-50">
                            {rowIdx + 1}
                          </td>
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className="px-4 py-2 text-sm text-gray-700 border-r border-gray-200 last:border-r-0"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 审批流程 */}
          {activeTab === 'approvalFlow' && (
            <div className="space-y-4">
              <h3 className="text-md font-semibold text-gray-900">审批流程</h3>
              <div className="space-y-3">
                {data.steps.map((step, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        step.status === 'approved' ? 'bg-green-100' :
                        step.status === 'pending' ? 'bg-blue-100' :
                        step.status === 'rejected' ? 'bg-red-100' : 'bg-gray-100'
                      }`}>
                        {step.status === 'approved' ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : step.status === 'pending' ? (
                          <Clock className="h-5 w-5 text-blue-600" />
                        ) : step.status === 'rejected' ? (
                          <XCircle className="h-5 w-5 text-red-600" />
                        ) : (
                          <Clock className="h-5 w-5 text-gray-400" />
                        )}
                      </div>
                      {index < data.steps.length - 1 && (
                        <div className={`w-0.5 flex-1 min-h-[40px] ${
                          step.status === 'approved' ? 'bg-green-300' : 'bg-gray-200'
                        }`} />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium text-gray-900">{step.name}</div>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          step.status === 'approved' ? 'bg-green-100 text-green-700' :
                          step.status === 'pending' ? 'bg-blue-100 text-blue-700' :
                          step.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {step.status === 'approved' ? '已通过' :
                           step.status === 'pending' ? '待审批' :
                           step.status === 'rejected' ? '已驳回' : '待处理'}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500 mt-1">审批人：{step.approver}</div>
                      {step.comment && (
                        <div className="mt-2 p-3 bg-gray-50 rounded-lg text-sm text-gray-600">
                          <div className="text-xs text-gray-500 mb-1">审批意见</div>
                          {step.comment}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 填报人详情弹窗 */}
      {showFillerDetail && selectedFiller && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col">
            {/* 弹窗头部 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium">{selectedFiller.name.charAt(0)}</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedFiller.name} - 填报详情</h3>
                  <p className="text-sm text-gray-500">{selectedFiller.department} · 提交于 {selectedFiller.submitTime}</p>
                </div>
              </div>
              <button
                onClick={() => setShowFillerDetail(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {/* 弹窗内容 */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="space-y-6">
                {/* 基本信息 */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">基本信息</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-xs text-gray-500">填报人</div>
                      <div className="text-sm font-medium text-gray-900 mt-1">{selectedFiller.name}</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-xs text-gray-500">所属部门</div>
                      <div className="text-sm font-medium text-gray-900 mt-1">{selectedFiller.department}</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-xs text-gray-500">数据条数</div>
                      <div className="text-sm font-medium text-gray-900 mt-1">{selectedFiller.dataCount} 条</div>
                    </div>
                  </div>
                </div>

                {/* 填报数据预览 */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">填报数据</h4>
                  <div className="overflow-x-auto rounded-lg border border-gray-200">
                    <table className="min-w-full">
                      <thead className="bg-blue-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-600 border-b border-r border-gray-200 w-10">#</th>
                          {['字段名', '字段值', '备注'].map((col, idx) => (
                            <th
                              key={idx}
                              className="px-4 py-2 text-left text-xs font-medium text-gray-600 border-b border-r border-gray-200 last:border-r-0"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {[
                          ['课程名称', '数据结构', '必修课程'],
                          ['授课教师', selectedFiller.name, ''],
                          ['授课班级', '计算机2023级1班', '45人'],
                          ['教学内容评分', '95', '优秀'],
                          ['教学方法评分', '92', '良好'],
                          ['教学效果评分', '94', '优秀'],
                          ['总体评价', '优秀', ''],
                          ['建议意见', '建议增加实践环节', ''],
                        ].map((row, rowIdx) => (
                          <tr key={rowIdx} className="hover:bg-gray-50">
                            <td className="px-4 py-2 text-xs text-gray-500 border-r border-gray-200 bg-gray-50">{rowIdx + 1}</td>
                            {row.map((cell, cellIdx) => (
                              <td
                                key={cellIdx}
                                className="px-4 py-2 text-sm text-gray-700 border-r border-gray-200 last:border-r-0"
                              >
                                {cell || '-'}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 附件 */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-3">附件材料</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-blue-500" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">教学大纲.pdf</div>
                          <div className="text-xs text-gray-500">2.5 MB</div>
                        </div>
                      </div>
                      <Download className="h-4 w-4 text-gray-400" />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer">
                      <div className="flex items-center gap-3">
                        <FileSpreadsheet className="h-5 w-5 text-green-500" />
                        <div>
                          <div className="text-sm font-medium text-gray-900">课程计划表.xlsx</div>
                          <div className="text-xs text-gray-500">180 KB</div>
                        </div>
                      </div>
                      <Download className="h-4 w-4 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 弹窗底部 */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
              <button
                onClick={() => setShowFillerDetail(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 通过弹窗 */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">确认通过</h3>
              </div>
              <p className="text-gray-600 text-sm mb-4">确认审批通过该任务？通过后将进入下一审批环节。</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  审批意见 <span className="text-gray-400">（可选）</span>
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
                  placeholder="请输入审批意见..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 rounded-b-xl">
              <button
                onClick={() => setShowApproveModal(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleApprove}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                确认通过
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 驳回弹窗 */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">驳回审批</h3>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  驳回原因 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                  placeholder="请输入驳回原因..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 rounded-b-xl">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleReject}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 中止弹窗 */}
      {showSuspendModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  <Square className="h-5 w-5 text-gray-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">中止审批</h3>
              </div>
              <p className="text-gray-600 text-sm mb-4">中止后审批流程将暂停，可后续恢复。</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  中止原因 <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={suspendReason}
                  onChange={(e) => setSuspendReason(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent resize-none"
                  placeholder="请输入中止原因..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 rounded-b-xl">
              <button
                onClick={() => setShowSuspendModal(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleSuspend}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                确认中止
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 缓办弹窗 */}
      {showDelayModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                  <Pause className="h-5 w-5 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">缓办审批</h3>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  缓办至 <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={delayDate}
                  onChange={(e) => setDelayDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  缓办原因 <span className="text-gray-400">（可选）</span>
                </label>
                <textarea
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-none"
                  placeholder="请输入缓办原因..."
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 px-6 py-4 bg-gray-50 rounded-b-xl">
              <button
                onClick={() => setShowDelayModal(false)}
                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={handleDelay}
                className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600"
              >
                确认缓办
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalDetail;
