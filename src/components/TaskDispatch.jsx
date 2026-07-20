import React, { useState } from 'react';
import { UserPlus, Paperclip, Trash2, X, Users, CheckCircle, Clock, Layers, Eye, GitMerge, Calendar, Send, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';

const ALLOWED_ATTACH_EXTENSIONS = ['doc', 'docx', 'pdf', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'png', 'jpg', 'jpeg', 'gif'];
const ALLOWED_ATTACH_ACCEPT = '.doc,.docx,.pdf,.xls,.xlsx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.gif';

const TaskDispatch = ({ task, onClose }) => {
  const [dispatches, setDispatches] = useState(task.dispatches || []);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ assignee: '', dept: '', scope: '', desc: '', attached: '', deadline: '' });
  const [previewItem, setPreviewItem] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitMode, setSubmitMode] = useState('merged'); // merged | direct

  const completed = dispatches.filter((d) => d.status === '已完成');
  const inProgress = dispatches.filter((d) => d.status === '进行中');
  const allCompleted = dispatches.length > 0 && completed.length === dispatches.length;
  const overallProgress = dispatches.length
    ? Math.round(dispatches.reduce((s, d) => s + d.progress, 0) / dispatches.length)
    : 0;

  const deptSummary = Object.values(
    dispatches.reduce((acc, d) => {
      const key = d.dept || '未指定';
      if (!acc[key]) acc[key] = { dept: key, total: 0, done: 0 };
      acc[key].total += 1;
      if (d.status === '已完成') acc[key].done += 1;
      return acc;
    }, {})
  );

  const handleAdd = () => {
    if (!form.assignee.trim() || !form.scope.trim()) {
      toast.error('请填写负责人和执行范围');
      return;
    }
    if (!form.deadline) {
      toast.error('请设置填报截止时间');
      return;
    }
    setDispatches((prev) => [
      ...prev,
      {
        id: Date.now(),
        assignee: form.assignee.trim(),
        dept: form.dept.trim() || '未指定',
        scope: form.scope.trim(),
        desc: form.desc.trim(),
        attached: form.attached ? [form.attached] : [],
        deadline: form.deadline,
        status: '进行中',
        progress: 0,
      },
    ]);
    setForm({ assignee: '', dept: '', scope: '', desc: '', attached: '', deadline: '' });
    setShowAdd(false);
    toast.success('已创建分派任务');
  };

  const handleToggle = (id) => {
    setDispatches((prev) => prev.map((d) => (d.id === id ? { ...d, status: d.status === '已完成' ? '进行中' : '已完成', progress: d.status === '已完成' ? 50 : 100 } : d)));
  };

  const handleDelete = (id) => {
    setDispatches((prev) => prev.filter((d) => d.id !== id));
  };

  const handleMerge = () => {
    const doneList = dispatches.filter((d) => d.status === '已完成');
    if (doneList.length === 0) {
      toast.error('暂无可合并的已完成分派');
      return;
    }
    toast.success(`已将 ${doneList.length} 个已完成分派合并到主任务`);
  };

  const handleSubmitToCreator = () => {
    const modeText = submitMode === 'merged' ? '（合并Excel）' : '（直接提交）';
    toast.success(`已提交给发起人${modeText}`);
    setShowSubmitModal(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">任务分派</h3>
            <p className="text-sm text-slate-500">{task.title}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5">
          {/* 汇总 */}
          <div className="grid grid-cols-4 gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-center">
              <Users className="mx-auto mb-1 h-4 w-4 text-blue-600" />
              <p className="text-lg font-bold text-blue-700">{dispatches.length}</p>
              <p className="text-xs text-slate-500">总分派</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-3 text-center">
              <Clock className="mx-auto mb-1 h-4 w-4 text-amber-600" />
              <p className="text-lg font-bold text-amber-700">{inProgress.length}</p>
              <p className="text-xs text-slate-500">进行中</p>
            </div>
            <div className="rounded-lg bg-emerald-50 p-3 text-center">
              <CheckCircle className="mx-auto mb-1 h-4 w-4 text-emerald-600" />
              <p className="text-lg font-bold text-emerald-700">{completed.length}</p>
              <p className="text-xs text-slate-500">已完成</p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3 text-center">
              <p className="text-lg font-bold text-slate-700">{overallProgress}%</p>
              <p className="text-xs text-slate-500">整体进度</p>
            </div>
          </div>

          {/* 跨部门分层汇总 */}
          {deptSummary.length > 0 && (
            <div className="rounded-lg border border-slate-200 p-4">
              <h4 className="mb-2 flex items-center text-sm font-medium text-slate-700">
                <Layers className="mr-2 h-4 w-4 text-blue-600" />
                跨部门分层汇总
              </h4>
              <div className="flex flex-wrap gap-2">
                {deptSummary.map((s) => (
                  <span key={s.dept} className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                    {s.dept}：{s.done}/{s.total} 完成
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 分派列表 */}
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-slate-700">分派列表</h4>
            <button onClick={handleMerge} className="inline-flex items-center rounded-lg border border-green-300 px-3 py-1 text-xs text-emerald-700 hover:bg-emerald-50">
              <GitMerge className="mr-1 h-3.5 w-3.5" />
              一键合并已完成
            </button>
          </div>
          <div className="space-y-3">
            {dispatches.map((d) => (
              <div key={d.id} className={`rounded-lg border p-4 ${d.status === '已完成' ? 'border-green-200 bg-emerald-50/40' : 'border-slate-200'}`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">{d.assignee}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{d.dept}</span>
                      <span className={`rounded px-2 py-0.5 text-xs ${d.status === '已完成' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{d.status}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">执行范围：{d.scope}</p>
                    {d.desc && <p className="mt-1 text-sm text-slate-500">说明：{d.desc}</p>}
                    {d.deadline && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                        <Calendar className="h-3.5 w-3.5" />
                        截止时间：{d.deadline.replace('T', ' ')}
                      </div>
                    )}
                    {d.attached.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {d.attached.map((a) => (
                          <span key={a} className="inline-flex items-center rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
                            <Paperclip className="mr-1 h-3 w-3" />{a}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <div className={`h-full ${d.status === '已完成' ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${d.progress}%` }} />
                      </div>
                      <span className="text-xs text-slate-500">{d.progress}%</span>
                    </div>
                  </div>
                  <div className="ml-3 flex flex-col items-center gap-2">
                    <button onClick={() => setPreviewItem(d)} className="text-blue-600 hover:text-blue-700" title="预览">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button onClick={() => handleToggle(d.id)} className="text-xs text-blue-600 hover:text-blue-700">
                      {d.status === '已完成' ? '重开' : '完成'}
                    </button>
                    {d.status === '已完成' && (
                      <button onClick={() => toast.success(`已合并「${d.assignee} · ${d.scope}」到主任务`)} className="text-emerald-600 hover:text-emerald-700" title="合并到主任务">
                        <GitMerge className="h-4 w-4" />
                      </button>
                    )}
                    <button onClick={() => handleDelete(d.id)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {dispatches.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-400">暂无分派，点击「新建分派」将工作分配给同事</p>
            )}
          </div>

          {/* 新建分派表单 */}
          {showAdd ? (
            <div className="space-y-3 rounded-lg border border-blue-200 bg-blue-50/30 p-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">负责人 <span className="text-red-500">*</span></label>
                  <input value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} placeholder="如：李老师" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">所属部门</label>
                  <input value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })} placeholder="如：计算机系" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">执行范围 <span className="text-red-500">*</span></label>
                <input value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })} placeholder="如：2023级1-2班" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">填报截止时间 <span className="text-red-500">*</span></label>
                <input
                  type="datetime-local"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">说明</label>
                <textarea value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} rows={2} placeholder="任务目标与要求" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">附件</label>
                <label className="flex w-fit cursor-pointer items-center rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                  <Paperclip className="mr-1 h-4 w-4" />
                  {form.attached || '添加附件'}
                  <input type="file" className="hidden" accept={ALLOWED_ATTACH_ACCEPT} onChange={(e) => { const f = e.target.files?.[0]; if (f) { const ext = f.name.split('.').pop()?.toLowerCase(); if (!ext || !ALLOWED_ATTACH_EXTENSIONS.includes(ext)) { toast.error(`不支持的文件格式，仅支持：${ALLOWED_ATTACH_EXTENSIONS.join('、')}`); e.target.value = ''; return; } setForm({ ...form, attached: f.name }); } }} />
                </label>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setShowAdd(false)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">取消</button>
                <button onClick={handleAdd} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700">创建</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowAdd(true)} className="inline-flex w-full items-center justify-center rounded-lg border border-dashed border-slate-300 py-2 text-sm text-slate-600 hover:bg-slate-50">
              <UserPlus className="mr-1 h-4 w-4" />
              新建分派
            </button>
          )}
        </div>

        {/* 底部提交给发起人 */}
        {dispatches.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-600">
                {allCompleted ? (
                  <span className="text-emerald-600 font-medium">✓ 所有子任务已完成，可提交给发起人</span>
                ) : (
                  <span>还剩 <span className="text-amber-600 font-medium">{inProgress.length}</span> 个分派进行中</span>
                )}
              </div>
              <button
                onClick={() => setShowSubmitModal(true)}
                disabled={!allCompleted}
                className={`inline-flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                  allCompleted
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Send className="h-4 w-4 mr-2" />
                提交给发起人
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 提交方式选择弹窗 */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">提交给发起人</h3>
              <p className="mt-1 text-sm text-slate-500">请选择提交方式</p>
            </div>
            <div className="space-y-3 p-6">
              <div
                onClick={() => setSubmitMode('merged')}
                className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  submitMode === 'merged'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                  submitMode === 'merged' ? 'border-blue-500' : 'border-slate-300'
                }`}>
                  {submitMode === 'merged' && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                    <span className="font-medium text-slate-900">合并Excel后提交（推荐）</span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">
                    系统自动将所有子填报人的表单数据和Excel附件合并为一个Excel文件，方便发起人查看汇总数据
                  </p>
                </div>
              </div>

              <div
                onClick={() => setSubmitMode('direct')}
                className={`flex items-start gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  submitMode === 'direct'
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex-shrink-0 flex items-center justify-center ${
                  submitMode === 'direct' ? 'border-blue-500' : 'border-slate-300'
                }`}>
                  {submitMode === 'direct' && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Send className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-slate-900">直接提交</span>
                  </div>
                  <p className="text-sm text-slate-500 mt-1">
                    保留各子任务原始数据结构，发起人可分别查看每个填报人的详细内容
                  </p>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-200 bg-slate-50 p-4">
              <button onClick={() => setShowSubmitModal(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100">取消</button>
              <button onClick={handleSubmitToCreator} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">确认提交</button>
            </div>
          </div>
        </div>
      )}

      {/* 分派预览 */}
      {previewItem && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">分派详情</h3>
              <button onClick={() => setPreviewItem(null)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-3 p-6 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium text-slate-900">{previewItem.assignee}</span>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{previewItem.dept}</span>
                <span className={`rounded px-2 py-0.5 text-xs ${previewItem.status === '已完成' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{previewItem.status}</span>
              </div>
              <div className="rounded-lg border border-slate-200 divide-y divide-slate-100">
                <div className="flex px-4 py-2"><span className="w-24 text-slate-500">执行范围</span><span className="text-slate-900">{previewItem.scope}</span></div>
                <div className="flex px-4 py-2"><span className="w-24 text-slate-500">截止时间</span><span className="text-slate-900">{previewItem.deadline ? previewItem.deadline.replace('T', ' ') : '—'}</span></div>
                <div className="flex px-4 py-2"><span className="w-24 text-slate-500">完成进度</span><span className="text-slate-900">{previewItem.progress}%</span></div>
                <div className="px-4 py-2"><span className="block w-24 text-slate-500 mb-1">说明</span><span className="text-slate-900">{previewItem.desc || '—'}</span></div>
                <div className="px-4 py-2">
                  <span className="block w-24 text-slate-500 mb-1">附件</span>
                  {previewItem.attached.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {previewItem.attached.map((a) => (
                        <span key={a} className="inline-flex items-center rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700"><Paperclip className="mr-1 h-3 w-3" />{a}</span>
                      ))}
                    </div>
                  ) : <span className="text-slate-400">无</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskDispatch;
