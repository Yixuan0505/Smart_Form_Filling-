import React, { useState } from 'react';
import { History, RotateCcw, GitCompare, X } from 'lucide-react';
import { toast } from 'sonner';

// 历史填报版本：记录每次提交版本（时间/审核意见/状态），支持对比差异与恢复
const HistoryVersions = ({ versions = [] }) => {
  const [compareOpen, setCompareOpen] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState(null);

  const handleRestore = (v) => {
    setRestoreTarget(null);
    toast.success(`已恢复到版本「${v.label}」（${v.time}）`);
  };

  return (
    <div className="rounded-lg border border-slate-200 p-5">
      <div className="mb-4 flex items-center justify-between">
        <h4 className="flex items-center text-sm font-semibold text-slate-900">
          <History className="mr-2 h-4 w-4 text-blue-600" />
          历史版本
        </h4>
        <button
          onClick={() => setCompareOpen(true)}
          disabled={versions.length < 2}
          className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <GitCompare className="mr-1 h-3.5 w-3.5" />
          对比版本
        </button>
      </div>

      {/* 版本时间线 */}
      <div className="space-y-3">
        {versions.map((v, i) => (
          <div key={i} className={`rounded-lg border p-3 ${i === 0 ? 'border-blue-200 bg-blue-50/40' : 'border-slate-200'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-slate-900">{v.label}</span>
                {i === 0 && <span className="rounded bg-blue-100 px-2 py-0.5 text-xs text-blue-700">当前</span>}
                <span className={`rounded px-2 py-0.5 text-xs ${v.statusColor}`}>{v.status}</span>
              </div>
              <span className="text-xs text-slate-400">{v.time}</span>
            </div>
            {v.review && <p className="mt-1 text-xs text-slate-500">审核意见：{v.review}</p>}
            <div className="mt-1 text-xs text-slate-400">修改人：{v.editor}</div>
            {i !== 0 && (
              <button
                onClick={() => setRestoreTarget(v)}
                className="mt-2 inline-flex items-center text-xs text-blue-600 hover:text-blue-700"
              >
                <RotateCcw className="mr-1 h-3.5 w-3.5" />
                恢复此版本
              </button>
            )}
          </div>
        ))}
      </div>

      {/* 对比弹窗 */}
      {compareOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900">版本对比</h3>
              <button onClick={() => setCompareOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="overflow-x-auto p-6">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-slate-600">字段</th>
                    {versions.slice(0, 2).map((v) => (
                      <th key={v.label} className="px-3 py-2 text-left font-medium text-slate-600">{v.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    { field: '姓名', a: '张三', b: '张三' },
                    { field: '部门', a: '计算机系', b: '计算机系' },
                    { field: '自评分数', a: '95', b: '92', diff: true },
                    { field: '工作总结', a: '按期完成教学科研任务', b: '按期完成，新增论文 2 篇', diff: true },
                  ].map((r) => (
                    <tr key={r.field}>
                      <td className="px-3 py-2 text-slate-600">{r.field}</td>
                      <td className="px-3 py-2 text-slate-900">{r.b}</td>
                      <td className={`px-3 py-2 ${r.diff ? 'bg-yellow-50 text-slate-900' : 'text-slate-900'}`}>{r.a}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-slate-400">黄色标记表示两版本间有差异的字段</p>
            </div>
          </div>
        </div>
      )}

      {/* 恢复确认 */}
      {restoreTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-slate-900">恢复历史版本</h3>
            <p className="mt-2 text-sm text-slate-600">
              确定恢复到「{restoreTarget.label}」（{restoreTarget.time}）吗？当前版本将被覆盖。
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setRestoreTarget(null)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50">取消</button>
              <button onClick={() => handleRestore(restoreTarget)} className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700">确认恢复</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryVersions;
