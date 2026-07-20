import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  UserCog,
  Copy
} from 'lucide-react';
import TaskStats from './TaskStats';
import TaskLogs from './TaskLogs';
import TaskDispatch from './TaskDispatch';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from './ui/dropdown-menu';
import { pushInbox, logAudit } from '@/lib/store';

const TaskCard = ({ task, displayStatus, view, onDelete, onDuplicate, onReturnFiller, onApprove, onToggleOpen, onSchedule, onReassign }) => {
  const navigate = useNavigate();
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
  const [showReassign, setShowReassign] = useState(false);
  const [reassignNode, setReassignNode] = useState('');
  const [reassignTo, setReassignTo] = useState('');
  // 追发通知：给所有接收人重新下发一次任务通知
  const [showResend, setShowResend] = useState(false);
  const [resendViaMessage, setResendViaMessage] = useState(true);
  const [resendViaEmail, setResendViaEmail] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const fillers = task.fillers || [];
  const filledFillers = fillers.filter((f) => f.filled);
  const unfilledFillers = fillers.filter((f) => !f.filled);
  // 创建者视角下：尚无人填报，或任务已关闭（isOpen===false）时允许删除
  const canDelete = view === 'creator' && (filledFillers.length === 0 || task.isOpen === false);

  const handleRemind = () => {
    const methods = [viaMessage && '系统消息', viaEmail && '邮件'].filter(Boolean);
    if (methods.length === 0) {
      toast.error('请至少选择一种发送方式');
      return;
    }
    // 通知落地：每位未填报人员写入收件箱 + 审计日志
    unfilledFillers.forEach((f) => {
      pushInbox({ title: '催办提醒', message: `请尽快完成「${task.title}」的填报`, to: f.name, type: 'remind', link: `/fill/${task.id}` });
    });
    logAudit({ module: '任务管理', action: '催办', target: task.title, detail: `渠道：${methods.join('、')}；对象：${unfilledFillers.map((f) => f.name).join('、')}` });
    toast.success(`已通过${methods.join('、')}向 ${unfilledFillers.length} 位未填报人员发送催办（已记入收件箱）`);
  };

  // 追发通知：对已下发的任务，向所有接收人重新发送一次任务通知
  const handleResend = () => {
    const methods = [resendViaMessage && '站内信', resendViaEmail && '邮件'].filter(Boolean);
    if (methods.length === 0) {
      toast.error('请至少选择一种通知渠道');
      return;
    }
    // 接收人：优先用 task.fillers（已配置的填报人），无则取 dispatches 中的 assignee
    const receivers = (fillers.length > 0
      ? fillers.map((f) => f.name)
      : (task.dispatches || []).map((d) => d.assignee).filter(Boolean));
    if (receivers.length === 0) {
      toast.error('该任务暂无接收人，无法追发通知');
      return;
    }
    const content = resendMessage.trim() || `「${task.title}」填报任务提醒，请及时处理。`;
    receivers.forEach((name) => {
      pushInbox({ title: '任务通知（追发）', message: content, to: name, type: 'system', link: `/fill/${task.id}` });
    });
    logAudit({
      module: '任务管理',
      action: '追发通知',
      target: task.title,
      detail: `渠道：${methods.join('、')}；接收人(${receivers.length})：${receivers.join('、')}；内容：${content}`,
    });
    toast.success(`已通过${methods.join('、')}向 ${receivers.length} 位接收人追发通知（已记入收件箱）`);
    setShowResend(false);
    setResendMessage('');
  };
  const handleConfirmReject = () => {
    if (!rejectReason.trim()) {
      toast.error('请填写驳回理由');
      return;
    }
    onApprove?.(task.id, 'rejected');
    pushInbox({ title: '审批驳回', message: `「${task.title}」被驳回：${rejectReason.trim()}，请修改后重新提交`, type: 'system', link: `/approval/${task.id}` });
    logAudit({ module: '审批', action: '驳回', target: task.title, detail: rejectReason.trim(), risk: 'warning' });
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

  // 改派经办人：更换当前审批节点的经办人
  const handleReassign = () => {
    if (!reassignNode) { toast.error('请选择要改派的审批节点'); return; }
    if (!reassignTo.trim()) { toast.error('请输入新经办人'); return; }
    // 更新 task.approvalSteps 数据（通过父组件回调）
    onReassign?.(task.id, reassignNode, reassignTo.trim());
    pushInbox({ title: '审批改派', message: `「${task.title}」的「${reassignNode}」节点经办人已改派为「${reassignTo.trim()}」`, to: reassignTo.trim(), type: 'system', link: `/approval/${task.id}` });
    logAudit({ module: '审批', action: '改派', target: `${task.title} / ${reassignNode}`, detail: `新经办人：${reassignTo.trim()}` });
    toast.success(`已将「${reassignNode}」节点的经办人改派为「${reassignTo.trim()}」，已通知双方（已记入收件箱）`);
    setShowReassign(false);
    setReassignNode('');
    setReassignTo('');
  };

  const openReassign = () => {
    const steps = task.approvalSteps || [];
    // 默认选中当前进行中的节点，否则第一个未通过节点
    const current = steps.find((s) => s.status === 'current') || steps.find((s) => s.status !== 'approved');
    setReassignNode(current ? current.name : '');
    setReassignTo('');
    setShowReassign(true);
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
        return { icon: Clock, text: '进行中', color: 'text-blue-700 bg-blue-100' };
      case 'completed':
        return { icon: CheckCircle, text: '已完成', color: 'text-emerald-700 bg-emerald-100' };
      case 'approval':
        return { icon: AlertCircle, text: '待审批', color: 'text-amber-700 bg-amber-100' };
      case 'pendingApproval':
        return { icon: AlertCircle, text: '待审批', color: 'text-amber-700 bg-amber-100' };
      case 'approved':
        return { icon: CheckCircle, text: '已审批', color: 'text-emerald-700 bg-emerald-100' };
      case 'rejected':
        return { icon: XCircle, text: '已驳回', color: 'text-red-700 bg-red-100' };
      case 'pending':
        return { icon: Clock, text: '待填报', color: 'text-amber-700 bg-amber-100' };
      case 'filled':
        return { icon: CheckCircle, text: '已填报', color: 'text-emerald-700 bg-emerald-100' };
      default:
        return { icon: Clock, text: '未知', color: 'text-slate-600 bg-slate-100' };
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
    : daysLeft <= 3 ? { text: `还剩 ${daysLeft} 天`, color: 'bg-amber-100 text-amber-700' }
    : null;

  return (
    <>
      <div className="card-base p-6">
        <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">{task.title}</h3>
          <p className="text-slate-600 text-sm mb-3">{task.description}</p>
          <span className="inline-block px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded-full">
            {task.category}
          </span>
        </div>
        <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
          <StatusIcon className="h-3 w-3 mr-1" />
          {statusInfo.text}
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center text-sm text-slate-600">
          <Calendar className="h-4 w-4 mr-2" />
          <span>截止: {task.deadline}</span>
          {dueReminder && (
            <span className={`ml-2 rounded px-2 py-0.5 text-xs font-medium ${dueReminder.color}`}>{dueReminder.text}</span>
          )}
          {task.isOpen === false && (
            <span className="ml-2 rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">已关闭填报</span>
          )}
          {task.schedule && (
            <span className="ml-2 rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
              定时{task.schedule.action === 'open' ? '开启' : '关闭'}：{task.schedule.time.replace('T', ' ')}
            </span>
          )}
        </div>
        <div className="flex items-center text-sm text-slate-600">
          <Users className="h-4 w-4 mr-2" />
          <span>{task.completed}/{task.participants} 人完成</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${completionRate}%` }}
          />
        </div>
        <div className="text-xs text-slate-500 text-right">{completionRate}% 完成</div>
      </div>

      <div className="border-t border-slate-200 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          {view === 'approver' ? (
            <>
              {task.myApprovalStatus === 'pendingApproval' ? (
                <>
                  <button
                    onClick={() => onApprove?.(task.id, 'approved')}
                    className="flex items-center px-3 py-1 text-sm text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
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
                <span className="text-sm text-slate-500">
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
                onClick={openReassign}
                className="flex items-center px-3 py-1 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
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
                  {/* 更多操作下拉：审批进度 / 开关填报 / 定时 / 追发通知 / 复制 / 日志 */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center px-3 py-1 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                      >
                        <MoreVertical className="h-4 w-4 mr-1" />
                        更多
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onClick={() => setShowApproval(true)}>
                        <GitBranch className="mr-2 h-4 w-4" />
                        <span>审批进度</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => { onToggleOpen?.(task.id); toast.success(task.isOpen === false ? '已开启填报' : '已关闭填报'); }}
                      >
                        {task.isOpen === false ? (
                          <><CheckCircle className="mr-2 h-4 w-4 text-emerald-600" /><span>开启填报</span></>
                        ) : (
                          <><Pause className="mr-2 h-4 w-4 text-amber-600" /><span>关闭填报</span></>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setScheduleAction('open'); setScheduleTime(''); setShowSchedule(true); }}>
                        <Clock className="mr-2 h-4 w-4" />
                        <span>定时开/关</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setResendMessage(''); setResendViaMessage(true); setResendViaEmail(false); setShowResend(true); }}>
                        <Bell className="mr-2 h-4 w-4" />
                        <span>追发通知</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onDuplicate?.(task.id)}>
                        <Copy className="mr-2 h-4 w-4" />
                        <span>复制任务</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setShowLogs(true)}>
                        <ScrollText className="mr-2 h-4 w-4" />
                        <span>操作日志</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => canDelete && onDelete?.(task.id)}
                        disabled={!canDelete}
                        title={canDelete ? '删除任务' : '仅“我创建的”任务，且无人填报或已关闭时可删除'}
                        className={canDelete ? 'text-red-600' : 'text-slate-300 cursor-not-allowed'}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>删除任务</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              )}
              <button
                onClick={() => navigate(`/tasks/${task.id}`)}
                className="flex items-center px-3 py-1 text-sm text-slate-600 hover:text-slate-700 hover:bg-slate-50 rounded transition-colors"
              >
                <Edit className="h-4 w-4 mr-1" />
                编辑
              </button>
            </>
          )}
          {view !== 'creator' && (
            <button
              onClick={() => setShowLogs(true)}
              className="flex items-center px-3 py-1 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
            >
              <ScrollText className="h-4 w-4 mr-1" />
              日志
            </button>
          )}
        </div>
      </div>
      </div>

      {/* 填报明细弹窗（仅创建者视角） */}
      {view === 'creator' && showDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{task.title}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  填报进度：{filledFillers.length}/{fillers.length} 人已填报
                </p>
              </div>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto p-6">
              {/* 未填报 + 一键催办 */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="flex items-center text-sm font-medium text-slate-900">
                    <UserX className="mr-2 h-4 w-4 text-red-500" />
                    未填报（{unfilledFillers.length} 人）
                  </h4>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="flex items-center text-xs text-slate-600">
                      <input type="checkbox" checked={viaMessage} onChange={(e) => setViaMessage(e.target.checked)} className="mr-1" />
                      系统消息
                    </label>
                    <label className="flex items-center text-xs text-slate-600">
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
                  <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {unfilledFillers.map((f) => (
                      <li key={f.name} className="flex items-center justify-between px-4 py-2.5 text-sm">
                        <span className="font-medium text-slate-900">{f.name}</span>
                        <span className="text-slate-500">{f.department}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">全部人员已填报</p>
                )}
              </div>

              {/* 已填报 */}
              <div>
                <h4 className="mb-3 flex items-center text-sm font-medium text-slate-900">
                  <UserCheck className="mr-2 h-4 w-4 text-emerald-600" />
                  已填报（{filledFillers.length} 人）
                </h4>
                {filledFillers.length > 0 ? (
                  <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {filledFillers.map((f) => (
                      <li
                        key={f.name}
                        onClick={() => setDetailFiller(f)}
                        className="flex cursor-pointer items-center justify-between px-4 py-2.5 text-sm hover:bg-blue-50"
                      >
                        <div>
                          <span className="font-medium text-slate-900">{f.name}</span>
                          <span className="ml-2 text-slate-500">{f.department}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-slate-400">{f.fillTime}</span>
                          <Eye className="h-3.5 w-3.5 text-blue-500" />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">暂无人员填报</p>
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
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">填报详情</h3>
              <button onClick={() => setDetailFiller(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-3 p-6">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-900">{detailFiller.name}</span>
                <span className="text-slate-500">{detailFiller.department}</span>
              </div>
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-slate-500">姓名</span><span className="text-slate-900">{detailFiller.name}</span></div>
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-slate-500">部门</span><span className="text-slate-900">{detailFiller.department}</span></div>
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-slate-500">填报时间</span><span className="text-slate-900">{detailFiller.fillTime}</span></div>
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-slate-500">自评分数</span><span className="text-slate-900">95</span></div>
                <div className="flex px-4 py-2.5 text-sm"><span className="w-24 text-slate-500">工作总结</span><span className="text-slate-900">本学期按期完成教学与科研任务，达成考核目标。</span></div>
                <div className="px-4 py-2.5 text-sm">
                  <span className="mb-2 block w-24 text-slate-500">证明材料</span>
                  <div className="space-y-2">
                    {materialFiles.map((file) => (
                      <div key={file.name} className="flex items-center justify-between rounded bg-slate-50 px-3 py-2">
                        <span className="flex items-center text-slate-900">
                          <Paperclip className="mr-2 h-4 w-4 text-slate-400" />
                          {file.name}
                        </span>
                        <div className="flex items-center gap-3">
                          <button onClick={() => setPreviewFile(file)} className="text-xs text-blue-600 hover:text-blue-700">预览</button>
                          <button onClick={() => handleDownload(file)} className="text-xs text-slate-600 hover:text-slate-900">下载</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 p-6">
              <button onClick={() => setDetailFiller(null)} className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50">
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
          <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">{previewFile.name}</h3>
              <button onClick={() => setPreviewFile(null)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex min-h-[300px] flex-1 items-center justify-center overflow-auto bg-slate-50 p-8">
              {previewFile.type === 'image' ? (
                <div className="flex flex-col items-center">
                  <div className="flex h-40 w-64 items-center justify-center rounded bg-gradient-to-br from-blue-100 to-blue-200">
                    <Image className="h-12 w-12 text-blue-400" />
                  </div>
                  <p className="mt-3 text-sm text-slate-500">{previewFile.name}（图片预览）</p>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <FileText className="h-16 w-16 text-slate-300" />
                  <p className="mt-3 text-sm text-slate-600">{previewFile.name}</p>
                  <p className="mt-1 text-xs text-slate-400">文档预览（{previewFile.type.toUpperCase()}）</p>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 p-6">
              <button onClick={() => setPreviewFile(null)} className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50">关闭</button>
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
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">审批进度</h3>
              <button onClick={() => setShowApproval(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6">
              <p className="mb-4 text-sm font-medium text-slate-900">{task.title}</p>
              {(task.approvalSteps || []).length === 0 ? (
                <p className="text-sm text-slate-400">该任务尚未进入审批流程</p>
              ) : (
                <div>
                  {task.approvalSteps.map((step, i) => {
                    const metaMap = {
                      approved: { dot: 'bg-emerald-500', text: '已通过', textColor: 'text-emerald-600' },
                      current: { dot: 'bg-blue-500', text: '进行中', textColor: 'text-blue-600' },
                      waiting: { dot: 'bg-slate-300', text: '待审批', textColor: 'text-slate-400' },
                    };
                    const meta = metaMap[step.status] || metaMap.waiting;
                    return (
                      <div key={i} className="flex gap-3">
                        <div className="flex flex-col items-center">
                          <div className={`h-3 w-3 rounded-full ${meta.dot}`} />
                          {i < task.approvalSteps.length - 1 && <div className="w-0.5 min-h-[24px] flex-1 bg-slate-200" />}
                        </div>
                        <div className="pb-5">
                          <p className="text-sm font-medium text-slate-900">{step.name}</p>
                          <p className="text-xs text-slate-500">审批人：{step.approver}</p>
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
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">驳回理由</h3>
              <p className="mt-1 text-sm text-slate-500">请填写驳回理由，将通知填报人修改</p>
            </div>
            <div className="p-6">
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={4}
                placeholder="请填写驳回理由（必填）"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6">
              <button onClick={() => setShowReject(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">取消</button>
              <button onClick={handleConfirmReject} className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700">确认驳回</button>
            </div>
          </div>
        </div>
      )}

      {/* 定时开启/关闭填报 */}
      {showSchedule && view === 'creator' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">定时开启/关闭填报</h3>
              <p className="mt-1 text-sm text-slate-500">到指定时间自动开启或关闭填报任务</p>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">定时操作</label>
                <select value={scheduleAction} onChange={(e) => setScheduleAction(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option value="open">定时开启填报</option>
                  <option value="close">定时关闭填报</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">执行时间</label>
                <input type="datetime-local" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              {task.schedule ? (
                <p className="text-xs text-slate-500">当前定时：{task.schedule.action === 'open' ? '开启' : '关闭'} · {task.schedule.time.replace('T', ' ')}</p>
              ) : (
                <p className="text-xs text-slate-400">尚未设置定时</p>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6">
              <button onClick={() => setShowSchedule(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">取消</button>
              <button onClick={handleSchedule} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">确认设置</button>
            </div>
          </div>
        </div>
      )}

      {/* 追发通知：给所有接收人重新下发一次任务通知 */}
      {showResend && view === 'creator' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100">
                  <Bell className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">追发通知</h3>
                  <p className="text-xs text-slate-500">向该任务的所有接收人重新发送一次通知</p>
                </div>
              </div>
              <button onClick={() => setShowResend(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {/* 接收人预览 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  接收人（{(fillers.length > 0 ? fillers.length : (task.dispatches || []).length) || 0} 人）
                </label>
                <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 max-h-24 overflow-y-auto">
                  {(fillers.length > 0
                    ? fillers.map((f) => f.name)
                    : (task.dispatches || []).map((d) => d.assignee).filter(Boolean)
                  ).length > 0 ? (
                    (fillers.length > 0
                      ? fillers.map((f) => f.name)
                      : (task.dispatches || []).map((d) => d.assignee).filter(Boolean)
                    ).map((name) => (
                      <span key={name} className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-700 border border-slate-200">
                        {name}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">暂无接收人</span>
                  )}
                </div>
              </div>

              {/* 通知渠道 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">通知渠道</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={resendViaMessage} onChange={(e) => setResendViaMessage(e.target.checked)} />
                    站内信
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={resendViaEmail} onChange={(e) => setResendViaEmail(e.target.checked)} />
                    邮件
                  </label>
                </div>
              </div>

              {/* 通知文案 */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">通知文案</label>
                <textarea
                  value={resendMessage}
                  onChange={(e) => setResendMessage(e.target.value)}
                  rows={3}
                  placeholder={`留空则使用默认文案：「${task.title}」填报任务提醒，请及时处理。`}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 rounded-b-2xl">
              <button
                onClick={() => setShowResend(false)}
                className="px-4 py-2 text-sm rounded-lg border border-slate-300 text-slate-700 bg-white hover:bg-slate-100"
              >
                取消
              </button>
              <button
                onClick={handleResend}
                className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700"
              >
                发送通知
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 改派经办人（流程管理员更换当前节点经办人） */}
      {showReassign && view === 'approver' && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">改派经办人</h3>
              <p className="mt-1 text-sm text-slate-500">更换当前审批节点的经办人，改派后将通知原经办人与新经办人</p>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">审批节点</label>
                <select value={reassignNode} onChange={(e) => setReassignNode(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500">
                  <option value="">请选择节点</option>
                  {(task.approvalSteps || []).map((s, i) => (
                    <option key={i} value={s.name}>{s.name}（经办人：{s.approver}）{s.status === 'current' ? ' · 进行中' : ''}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">新经办人</label>
                <input
                  value={reassignTo}
                  onChange={(e) => setReassignTo(e.target.value)}
                  placeholder="请输入新经办人姓名"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-2 text-xs text-amber-700">
                提示：仅可改派尚未完成审批的节点；已完成节点不可改派。
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6">
              <button onClick={() => setShowReassign(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">取消</button>
              <button onClick={handleReassign} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">确认改派</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TaskCard;
