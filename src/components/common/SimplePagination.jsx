// 简易分页条 —— 配合 usePagination 使用
// 用法: <SimplePagination page={page} totalPage={totalPage} total={total} onChange={setPage} />
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function SimplePagination({ page, totalPage, total, onChange, pageSize = 10 }) {
  if (total === 0) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  const pages = [];
  const push = (p) => pages.push(p);
  if (totalPage <= 7) {
    for (let i = 1; i <= totalPage; i++) push(i);
  } else {
    push(1);
    if (page > 3) push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPage - 1, page + 1); i++) push(i);
    if (page < totalPage - 2) push('...');
    push(totalPage);
  }

  return (
    <div className="flex items-center justify-between mt-4 text-sm text-slate-600">
      <span>共 {total} 条，当前 {start}-{end}</span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="px-2 py-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={'e' + i} className="px-2 text-slate-400">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p)}
              className={`min-w-[32px] px-2 py-1 rounded border transition-colors ${
                p === page
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPage}
          className="px-2 py-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
