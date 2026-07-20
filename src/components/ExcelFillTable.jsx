// Excel 横表/表格填报组件
// 用于 format = 'excel-horizontal' 或 'excel-table' 的任务填报
// 横表：每行一条记录，列代表字段；表格：类似交叉表
import React, { useState, useMemo } from 'react';
import { Download, Upload, Plus, Trash2, Save, Send } from 'lucide-react';
import { exportToExcel } from '@/lib/store';
import { toast } from 'sonner';

// 默认列定义（Excel 横表典型字段）
const DEFAULT_COLUMNS = [
  { key: 'seq', label: '序号', width: '60px', readonly: true },
  { key: 'name', label: '姓名', width: '100px' },
  { key: 'dept', label: '所属部门', width: '140px' },
  { key: 'item', label: '项目名称', width: '180px' },
  { key: 'amount', label: '金额(元)', width: '120px', type: 'number' },
  { key: 'date', label: '发生日期', width: '140px', type: 'date' },
  { key: 'remark', label: '备注', width: '200px' },
];

// 默认若干空行
const makeEmptyRows = (cols, n) =>
  Array.from({ length: n }, (_, i) => Object.fromEntries(cols.map((c) => [c.key, c.key === 'seq' ? i + 1 : ''])));

const ExcelFillTable = ({ task, isView, onSubmit, onSave }) => {
  const isHorizontal = task?.format === 'excel-horizontal';
  const modeLabel = isHorizontal ? 'Excel横表' : 'Excel表格';

  // 列定义：允许任务自带 columns，否则用默认
  const columns = task?.columns || DEFAULT_COLUMNS;
  const [rows, setRows] = useState(() => makeEmptyRows(columns, 5));

  const updateCell = (rowIdx, key, value) => {
    setRows((prev) => prev.map((r, i) => (i === rowIdx ? { ...r, [key]: value } : r)));
  };

  const addRow = () => {
    setRows((prev) => {
      const next = [...prev, Object.fromEntries(columns.map((c) => [c.key, c.key === 'seq' ? prev.length + 1 : '']))];
      return next;
    });
  };

  const removeRow = (rowIdx) => {
    setRows((prev) => prev.filter((_, i) => i !== rowIdx).map((r, i) => ({ ...r, seq: i + 1 })));
  };

  // Excel 批量导入：解析后填充到表格
  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { parseExcel } = await import('@/lib/store');
      const data = await parseExcel(file);
      if (!data.length) { toast.error('文件无内容'); return; }
      // 按列 key 匹配表头（中文列名 → key）
      const headerMap = {};
      columns.forEach((c) => {
        headerMap[c.label] = c.key;
      });
      const mapped = data.map((row, i) => {
        const o = { seq: i + 1 };
        Object.entries(row).forEach(([k, v]) => {
          const key = headerMap[k] || headerMap[k.replace(/\s/g, '')];
          if (key) o[key] = v;
        });
        return o;
      });
      setRows(mapped);
      toast.success(`已导入 ${mapped.length} 行数据`);
    } catch (err) {
      toast.error('导入失败：' + err.message);
    } finally {
      e.target.value = '';
    }
  };

  const handleExport = async () => {
    const headers = {};
    columns.forEach((c) => { headers[c.key] = c.label; });
    await exportToExcel((task?.title || modeLabel) + '填报', rows, headers);
    toast.success('已导出 Excel');
  };

  // 统计有效行（任一非序号列有值）
  const validRows = useMemo(
    () => rows.filter((r) => columns.some((c) => c.key !== 'seq' && String(r[c.key] ?? '').trim() !== '')),
    [rows, columns]
  );

  return (
    <div className="space-y-4">
      {/* 工具栏 */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
            {modeLabel}填报
          </span>
          <span className="text-xs text-slate-500">共 {rows.length} 行，已填 {validRows.length} 行</span>
        </div>
        {!isView && (
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer">
              <Upload className="h-4 w-4 mr-1" />
              批量导入
              <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
            </label>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded"
            >
              <Download className="h-4 w-4 mr-1" />
              导出
            </button>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded"
            >
              <Plus className="h-4 w-4 mr-1" />
              增行
            </button>
          </div>
        )}
      </div>

      {/* Excel 表格主体 */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              {columns.map((c) => (
                <th
                  key={c.key}
                  style={{ width: c.width, minWidth: c.width }}
                  className="px-3 py-2 text-left font-medium text-slate-700 border-r border-slate-200 last:border-r-0"
                >
                  {c.label}
                  {c.key !== 'seq' && <span className="text-red-500 ml-0.5">*</span>}
                </th>
              ))}
              {!isView && <th className="px-3 py-2 w-12 border-r border-slate-200 text-slate-500">操作</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIdx) => (
              <tr key={rowIdx} className="border-b border-slate-100 hover:bg-slate-50/50">
                {columns.map((c) => (
                  <td key={c.key} className="border-r border-slate-100 last:border-r-0 p-0">
                    {c.readonly ? (
                      <div className="px-3 py-1.5 text-slate-500 text-center">{row[c.key]}</div>
                    ) : (
                      <input
                        type={c.type || 'text'}
                        value={row[c.key]}
                        disabled={isView}
                        onChange={(e) => updateCell(rowIdx, c.key, e.target.value)}
                        className="w-full px-3 py-1.5 bg-transparent focus:bg-blue-50 focus:outline-none border-0 focus:ring-1 focus:ring-blue-300 disabled:text-slate-500"
                      />
                    )}
                  </td>
                ))}
                {!isView && (
                  <td className="border-r border-slate-100 last:border-r-0 text-center">
                    <button
                      type="button"
                      onClick={() => removeRow(rowIdx)}
                      className="text-red-500 hover:text-red-700 p-1"
                      title="删除该行"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!isView && (
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => { onSave?.(rows); }}
            className="inline-flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
          >
            <Save className="h-4 w-4 mr-2" />
            保存草稿
          </button>
          <button
            type="button"
            onClick={() => { onSubmit?.(rows); }}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Send className="h-4 w-4 mr-2" />
            提交审核
          </button>
        </div>
      )}
    </div>
  );
};

export default ExcelFillTable;
