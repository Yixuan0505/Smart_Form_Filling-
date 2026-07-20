import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Calendar,
  Users,
  Edit,
  Trash2,
  Eye,
  MoreVertical,
  CheckCircle,
  Clock,
  AlertCircle,
  ClipboardList,
  Bell,
  UserCheck,
  UserX,
  X,
  RotateCcw,
  Paperclip,
  FileText,
  Image,
  Download,
  GitBranch,
  XCircle,
  BarChart3,
  ScrollText,
  UserPlus,
  Square,
  Pause,
  UserCog
} from 'lucide-react';
import TaskStats from './TaskStats';
import TaskLogs from './TaskLogs';
import TaskDispatch from './TaskDispatch';

const TaskCard = ({ task, displayStatus, view, onDelete, onReturnFiller, onApprove, onToggleOpen, onSchedule }) => {
  const [showDetail, setShowDetail] = useState(false);
  const [detailFiller, setDetailFiller] = useState(null);
  const [showApproval, setShowApproval] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [showDispatch, setShowDispatch] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showSchedule, setShowSchedule] = useState(false);
  const [scheduleAction, setScheduleAction] = useState('open');
  const [scheduleTime, setScheduleTime] = useState('');
  const [viaMessage, setViaMessage] = useState(true);
  const [viaEmail, setViaEmail] = useState(false);
  const fillers = task.fillers || [];
  const filledFillers = fillers.filter((f) => f.filled);
  const unfilledFillers = fillers.filter((f) => !f.filled);
  // 仅创建者视角且尚无人填报时才允许删除
  const canDelete = view === 'creator' && filledFillers.length === 0;

  const handleRemind = () => {
    const methods = [viaMessage && '系统消息', viaEmail && '邮件'].filter(Boolean);
    if (methods.length === 0) {
      toast.error('请至少选择一种发送方式');
      return;
    }
    toast.success(`已通过${methods.join('、')}向 ${unfilledFillers.length} 位未填报人员发送催办`);
  };

  // 确认驳回（必须填写理由）
  const handleConfirmReject = () => {
    if (!rejectReason.trim()) {
      toast.error('请填写驳回理由');
      return;
    }
    onApprove?.(task.id, 'rejected');
    toast.success(`已驳回，理由：${rejectReason.trim()}`);
    setShowReject(false);
    setRejectReason('');
  };

  // 定时开启/关闭填报
  const handleSchedule = () => {
    if (!scheduleTime) { toast.error('请选择执行时间'); return; }
    onSchedule?.(task.id, { action: scheduleAction, time: scheduleTime });
    toast.success(`已设置${scheduleAction === 'open' ? '定时开启' : '定时关闭'}：${scheduleTime.replace('T', ' ')}`);
    setShowSchedule(false);
  };

  const handleReturn = () => {
    if (!detailFiller) return;
    onReturnFiller?.(task.id, detailFiller.name);
    toast.success(`已将「${detailFiller.name}」的填报打回，要求重新填报`);
    setDetailFiller(null);
  };

  const [previewFile, setPreviewFile] = useState(null);
  // 证明材料（原型内置示例文件）
  const materialFiles = [
    { name: '学历证书.pdf', type: 'pdf' },
    { name: '工作总结.docx', type: 'doc' },
    { name: '现场照片.jpg', type: 'image' },
  ];
  const handleDownload = (file) => {
    toast.success(`开始下载 ${file.name}`);
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case 'active':
        return { icon: Clock, text: '进行中', color: 'text-blue-600 bg-blue-100' };
      case 'completed':
        return { icon: CheckCircle, text: '已完成', color: 'text-green-600 bg-green-100' };
      case 'approval':
        return { icon: AlertCircle, text: '待审批', color: 'text-yellow-600 bg-yellow-100' };
      case 'pendingApproval':
        return { icon: AlertCircle, text: '待审批', color: 'text-amber-600 bg-amber-100' };
      case 'approved':
        return { icon: CheckCircle, text: '已审批', color: 'text-green-600 bg-green-100' };
      case 'rejected':
        return { icon: XCircle, text: '已驳回', color: 'text-red-600 bg-red-100' };
      case 'pending':
        return { icon: Clock, text: '待填报', color: 'text-amber-600 bg-amber-100' };
      case 'filled':
        return { icon: CheckCircle, text: '已填报', color: 'text-green-600 bg-green-100' };
      default:
        return { icon: Clock, text: '未知', color: 'text-gray-600 bg-gray-100' };
    }
  };

  const statusInfo = getStatusInfo(displayStatus || task.status);
  const StatusIcon = statusInfo.icon;
  const completionRate = Math.round((task.completed / task.participants) * 100);

  // 自动提醒：基于截止日期计算到期状态（≤3天即将到期，<0已逾期）
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const daysLeft = Math.ceil((new Date(task.deadline) - today) / 86400000);
  const dueReminder = daysLeft < 0
    ? { text: '已逾期', color: 'bg-red-100 text-red-700' }
    : daysLeft <= 3 ? { text: `还剩 ${daysLeft} 天`, color: 'bg-orange-100 text-orange-700' }
    : null;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{task.title}</h3>
          <p className="text-gray-600 text-sm mb-3">{task.description}</p>
          <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
            {task.category}
          </span>
        </div>
        <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
          <StatusIcon className="h-3 w-3 mr-1" />
          {statusInfo.text}
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center text-sm text-gray-600">
          <Calendar className="h-4 w-4 mr-2" />
          <span>截止: {task.deadline}</span>
          {dueReminder && (
            <span className={`ml-2 rounded px-2 py-0.5 text-xs font-medium ${dueReminder.color}`}>{dueReminder.text}</span>
          )}
          {task.isOpen === false && (
            <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">已关闭填报</span>
          )}
          {task.schedule && (
            <span className="ml-2 rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
              定时{task.schedule.action === 'open' ? '开启' : '关闭'}：{task.schedule.time.replace('T', ' ')}
            </span>
          )}
        </div>
        <div className="flex items-center text-sm text-gray-600">
          <Users className="h-4 w-4 mr-2" />
          <span>{task.completed}/{task.participants} 人完成</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <div className="text-xs text-gray-500 text-right">{completionRate}% 完成</div>
      </div>

      <div className="border-t border-gray-200 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          {view === 'approver' ? (
            <>
              {task.myApprovalStatus === 'pendingApproval' ? (
                <>
                  <button
                    onClick={() => onApprove?.(task.id, 'approved')}
                    className="flex items-center px-3 py-1 text-sm text-green-600 hover:text-green-700 hover:bg-green-50 rounded transition-colors"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    通过
                  </button>
                  <button
                    onClick={() => { setRejectReason(''); setShowReject(true); }}
                    className="flex items-center px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    驳回
                  </button>
                </>
              ) : (
                <span className="text-sm text-gray-500">
                  {task.myApprovalStatus === 'approved' ? '已审批通过' : '已驳回'}
                </span>
              )}
              <button
                onClick={() => toast.success('已中止审批流程')}
                className="flex items-center px-3 py-1 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
              >
                <Square className="h-4 w-4 mr-1" />
                中止
              </button>
              <button
                onClick={() => toast.success('已缓办')}
                className="flex items-center px-3 py-1 text-sm text-amber-600 hover:text-amber-700 hover:bg-amber-50 rounded transition-colors"
              >
                <Pause className="h-4 w-4 mr-1" />
                缓办
              </button>
              <button
                onClick={() => toast.success('已打开改派经办人（可更换当前节点经办人）')}
                className="flex items-center px-3 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
              >
                <UserCog className="h-4 w-4 mr-1" />
                改派
              </button>
            </>
          ) : view === 'assigned' ? (
            <>
              <Link
                to={`/fill/${task.id}${task.fillStatus === 'filled' ? '?mode=view' : ''}`}
                className="flex items-center px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
              >
                {task.fillStatus === 'filled' ? (
                  <>
                    <Eye className="h-4 w-4 mr-1" />
                    查看填报
                  </>
                ) : (
                  <>
                    <Edit className="h-4 w-4 mr-1" />
                    去填报
                  </>
                )}
              </Link>
              <button
                onClick={() => setShowDispatch(true)}
                className="flex items-center px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
              >
                <UserPlus className="h-4 w-4 mr-1" />
                分派
              </button>
            </>
          ) : (
            <>
              <Link
                to={`/fill/${task.id}`}
                className="flex items-center px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
              >
                <Eye className="h-4 w-4 mr-1" />
                查看
              </Link>
              {view === 'creator' && (
                <>
                  <button
                    onClick={() => setShowDetail(true)}
                    className="flex items-center px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
                  >
                    <ClipboardList className="h-4 w-4 mr-1" />
                    填报明细
                  </button>
                  <button
                    onClick={() => setShowApproval(true)}
                    className="flex items-center px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
                  >
                    <GitBranch className="h-4 w-4 mr-1" />
                    审批进度
                  </button>
                  <button
                    onClick={() => { onToggleOpen?.(task.id); toast.success(task.isOpen === false ? '已开启填报' : '已关闭填报'); }}
                    className={`flex items-center px-3 py-1 text-sm rounded transition-colors ${task.isOpen === false ? 'text-green-600 hover:text-green-700 hover:bg-green-50' : 'text-amber-600 hover:text-amber-700 hover:bg-amber-50'}`}
                  >
                    {task.isOpen === false ? '开启填报' : '关闭填报'}
                  </button>
                  <button
                    onClick={() => { setScheduleAction('open'); setScheduleTime(''); setShowSchedule(true); }}
                    className="flex items-center px-3 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                  >
                    <Clock className="h-4 w-4 mr-1" />
                    定时
                  </button>
                </>
              )}
              <button className="flex items-center px-3 py-1 text-sm text-gray-600 hover:text-gray-700 hover:bg-gray-50 rounded transition-colors">
                <Edit className="h-4 w-4 mr-1" />
                编辑
              </button>
              <button
                onClick={() => canDelete && onDelete?.(task.id)}
                disabled={!canDelete}
                title={canDelete ? '删除任务' : '仅“我创建的”且无人填报的任务可删除'}
                className={`flex items-center px-3 py-1 text-sm rounded transition-colors ${
                  canDelete ? 'text-red-600 hover:text-red-700 hover:bg-red-50' : 'cursor-not-allowed text-gray-300'
                }`}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                删除
              </button>
            </>
          )}
          <button
            onClick={() => setShowLogs(true)}
            className="flex items-center px-3 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
          >
            <ScrollText className="h-4 w-4 mr-1" />
            日志
          </button>
        </div>
      </div>

      {/* 填报明细弹窗（仅创建者视角） */}
      {view === 'creator' && showDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                <p className="mt-1 text-sm text-gray-500">
                  填报进度：{filledFillers.length}/{fillers.length} 人已填报
                </p>
              </div>
              <button onClick={() => setShowDetail(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto p-6">
              {/* 未填报 + 一键催办 */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="flex items-center text-sm font-medium text-gray-900">
                    <UserX className="mr-2 h-4 w-4 text-red-500" />
                    未填报（{unfilledFillers.length} 人）
                  </h4>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center text-xs text-gray-600">
                      <input type="checkbox" checked={viaMessage} onChange={(e) => setViaMessage(e.target.checked)} className="mr-1" />
                      系统消息
                    </label>
                    <label className="flex items-center text-xs text-gray-600">
                      <input type="checkbox" checked={viaEmail} onChange={(e) => setViaEmail(e.target.checked)} className="mr-1" />
                      邮件
                    </label>
                    <button
                      onClick={handleRemind}
                      disabled={unfilledFillers.length === 0}
                      className="inline-flex items-center rounded-lg bg-orange-500 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Bell className="mr-1 h-4 w-4" />
                      一键催办
                    </button>
                  </div>
                </div>
                {unfilledFillers.length > 0 ? (
                  <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                    {unfilledFillers.map((f) => (
                      <li key={f.name} className="flex items-center justify-between px-4 py-2.5 text-sm">
                        <span className="font-medium text-gray-900">{f.name}</span>
                        <span className="text-gray-500">{f.department}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400">全部人员已填报</p>
                )}
              </div>

              {/* 已填报 */}
              <div>
                <h4 className="mb-3 flex items-center text-sm font-medium text-gray-900">
                  <UserCheck className="mr-2 h-4 w-4 text-green-600" />
                  已填报（{filledFillers.length} 人）
                </h4>
                {filledFillers.length > 0 ? (
                  <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                    {filledFillers.map((f) => (
                      <li
                        key={f.name}
                        onClick={() => setDetailFiller(f)}
                        className="flex cursor-pointer items-center justify-between px-4 py-2.5 text-sm hover:bg-blue-50"
                      >
                        <div>
                          <span className="font-medium text-gray-900">{f.name}</span>
                          <span className="ml-2 text-gray-500">{f.department}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-gray-400">{f.fillTime}</span>
                          <Eye className="h-3.5 w-3.5 text-blue-500" />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400">暂无人员填报</p>
                )}
              </div>

              {/* 填报统计（合并到填报明细） */}
              <TaskStats task={task} />
            </div>
          </div>
        </div>
      )}

      {/* 单人填报详情（可打回重填） */}
      {detailFiller && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900">填报详情</h3>
              <button onClick={() => setDetailFiller(null)} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-6">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-900">{detailFiller.name}</span>
                <span className="text-gray-500">{detailFiller.department}</span>
              </div>
              <div className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-gray-500">姓名</span><span className="text-gray-900">{detailFiller.name}</span></div>
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-gray-500">部门</span><span className="text-gray-900">{detailFiller.department}</span></div>
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-gray-500">填报时间</span><span className="text-gray-900">{detailFiller.fillTime}</span></div>
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-gray-500">自评分数</span><span className="text-gray-900">95</span></div>
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-gray-500">工作总结</span><span className="text-gray-900">本学期按期完成教学与科研任务，达成考核目标。</span></div>
                <div className="px-4 py-2.5 text-sm">
                  <span className="mb-2 block w-24 text-gray-500">证明材料</span>
                  <div className="space-y-2">
                    {materialFiles.map((file) => (
                      <div key={file.name} className="flex items-center justify-between rounded bg-gray-50 px-3 py-2">
                        <span className="flex items-center text-gray-900">
                          <Paperclip className="mr-2 h-4 w-4 text-gray-400" />
                          {file.name}
                        </span>
                        <div className="flex items-center gap-3">
                          <button onClick={() => setPreviewFile(file)} className="text-xs text-blue-600 hover:text-blue-700">预览</button>
                          <button onClick={() => handleDownload(file)} className="text-xs text-gray-600 hover:text-gray-900">下载</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-gray-200 p-6">
              <button onClick={() => setDetailFiller(null)} className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                关闭
              </button>
              <button onClick={handleReturn} className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                <RotateCcw className="h-4 w-4 mr-1" />
                不合格 · 打回重填
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 材料预览 */}
      {previewFile && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900">{previewFile.name}</h3>
              <button onClick={() => setPreviewFile(null)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex min-h-[300px] flex-1 items-center justify-center overflow-auto bg-gray-50 p-8">
              {previewFile.type === 'image' ? (
                <div className="flex flex-col items-center">
                  <div className="flex h-40 w-64 items-center justify-center rounded bg-gradient-to-br from-blue-100 to-blue-200">
                    <Image className="h-12 w-12 text-blue-400" />
                  </div>
                  <p className="mt-3 text-sm text-gray-500">{previewFile.name}（图片预览）</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <FileText className="h-16 w-16 text-gray-300" />
                  <p className="mt-3 text-sm text-gray-600">{previewFile.name}</p>
                  <p className="mt-1 text-xs text-gray-400">文档预览（{previewFile.type.toUpperCase()}）</p>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 border-t border-gray-200 p-6">
              <button onClick={() => setPreviewFile(null)} className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">关闭</button>
              <button onClick={() => handleDownload(previewFile)} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                <Download className="mr-1 h-4 w-4" />下载
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 审批进度（创建者查看节点） */}
      {showApproval && view === 'creator' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900">审批进度</h3>
              <button onClick={() => setShowApproval(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6">
              <p className="mb-4 text-sm font-medium text-gray-900">{task.title}</p>
              {(task.approvalSteps || []).length === 0 ? (
                <p className="text-sm text-gray-400">该任务尚未进入审批流程</p>
              ) : (
                <div>
                  {task.approvalSteps.map((step, i) => {
                    const metaMap = {
                      approved: { dot: 'bg-green-500', text: '已通过', textColor: 'text-green-600' },
                      current: { dot: 'bg-blue-500', text: '进行中', textColor: 'text-blue-600' },
                      waiting: { dot: 'bg-gray-300', text: '待审批', textColor: 'text-gray-400' },
                    };
                    const meta = metaMap[step.status] || metaMap.waiting;
                    return (
                      <div key={i} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className={`h-3 w-3 rounded-full ${meta.dot}`} />
                          {i < task.approvalSteps.length - 1 && <div className="w-0.5 min-h-[24px] flex-1 bg-gray-200" />}
                        </div>
                        <div className="pb-5">
                          <p className="text-sm font-medium text-gray-900">{step.name}</p>
                          <p className="text-xs text-gray-500">审批人：{step.approver}</p>
                          <p className={`mt-0.5 text-xs ${meta.textColor}`}>{meta.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 操作日志（每个任务） */}
      {showLogs && (
        <TaskLogs task={task} onClose={() => setShowLogs(false)} />
      )}

      {/* 任务分派（我需填报视角） */}
      {showDispatch && view === 'assigned' && (
        <TaskDispatch task={task} onClose={() => setShowDispatch(false)} />
      )}

      {/* 审批驳回（需填写理由） */}
      {showReject && view === 'approver' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="border-b border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900">驳回理由</h3>
              <p className="mt-1 text-sm text-gray-500">请填写驳回理由，将通知填报人修改</p>
            </div>
            <div className="p-6">
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
                placeholder="请填写驳回理由（必填）"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-gray-200 p-6">
              <button onClick={() => setShowReject(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">取消</button>
              <button onClick={handleConfirmReject} className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700">确认驳回</button>
            </div>
          </div>
        </div>
      )}

      {/* 定时开启/关闭填报 */}
      {showSchedule && view === 'creator' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="border-b border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900">定时开启/关闭填报</h3>
              <p className="mt-1 text-sm text-gray-500">到指定时间自动开启或关闭填报任务</p>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">定时操作</label>
                <select value={scheduleAction} onChange={(e) => setScheduleAction(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
                  <option value="open">定时开启填报</option>
                  <option value="close">定时关闭填报</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">执行时间</label>
                <input type="datetime-local" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
              </div>
              {task.schedule ? (
                <p className="text-xs text-gray-500">当前定时：{task.schedule.action === 'open' ? '开启' : '关闭'} · {task.schedule.time.replace('T', ' ')}</p>
              ) : (
                <p className="text-xs text-gray-400">尚未设置定时</p>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-gray-200 p-6">
              <button onClick={() => setShowSchedule(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">取消</button>
              <button onClick={handleSchedule} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">确认设置</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskCard;
