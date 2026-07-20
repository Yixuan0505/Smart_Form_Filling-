import React from 'react';
import { CheckCircle, XCircle, Clock, MessageSquare } from 'lucide-react';

const RESULT_META = {
  pass: { label: '审核通过', Icon: CheckCircle, dot: 'bg-emerald-500', badge: 'bg-emerald-100 text-emerald-700' },
  reject: { label: '退回修改', Icon: XCircle, dot: 'bg-red-500', badge: 'bg-red-100 text-red-700' },
  pending: { label: '审核中', Icon: Clock, dot: 'bg-blue-500', badge: 'bg-blue-100 text-blue-700' },
};

// 审核记录时间线：审核人/角色/意见/批注建议/结果/时间，支持多级审核
const ReviewRecords = ({ records = [], title = '审核记录' }) => {
  if (!records || records.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 p-4">
        <h4 className="mb-2 text-sm font-medium text-slate-700">{title}</h4>
        <p className="text-sm text-slate-400">暂无审核记录</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 p-5">
      <h4 className="mb-4 text-sm font-semibold text-slate-900">{title}</h4>
      <div>
        {records.map((r, i) => {
          const meta = RESULT_META[r.result] || RESULT_META.pending;
          const Icon = meta.Icon;
          return (
            <div key={i} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div className={`flex h-7 w-7 items-center justify-center rounded-full ${meta.dot} text-white`}>
                  <Icon className="h-4 w-4" />
                </div>
                {i < records.length - 1 && <div className="w-0.5 min-h-[20px] flex-1 bg-slate-200" />}
              </div>
              <div className="pb-5 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-slate-900">{r.reviewer}</span>
                  {r.role && <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{r.role}</span>}
                  <span className={`rounded px-2 py-0.5 text-xs ${meta.badge}`}>{meta.label}</span>
                  <span className="text-xs text-slate-400">{r.time}</span>
                </div>
                {r.comment && <p className="mt-1 text-sm text-slate-700">审核意见：{r.comment}</p>}
                {r.suggestion && (
                  <p className="mt-1 flex items-start text-sm text-amber-700">
                    <MessageSquare className="mr-1 mt-0.5 h-3.5 w-3.5 shrink-0" />
                    修改建议：{r.suggestion}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReviewRecords;
