// 业务级分页 hook —— 一行接入列表分页
// 用法:
//   const { page, pageSize, paged, totalPage, setPage } = usePagination(list, 10);
//   paged.map(...)
import { useState, useMemo } from 'react';

export function usePagination(list, pageSize = 10) {
  const [page, setPage] = useState(1);
  const safePageSize = Math.max(1, pageSize);
  const total = (list || []).length;
  const totalPage = Math.max(1, Math.ceil(total / safePageSize));
  const safePage = Math.min(page, totalPage);

  const paged = useMemo(() => {
    const start = (safePage - 1) * safePageSize;
    return (list || []).slice(start, start + safePageSize);
  }, [list, safePage, safePageSize]);

  return { page: safePage, pageSize: safePageSize, paged, total, totalPage, setPage };
}
