import React, { useState } from 'react';
import { LayoutTemplate, History, Table as TableIcon, Grid, X, ArrowDownToLine } from 'lucide-react';

// 生成一个示例 sheet：表头 + 若干空行
const makeSheet = (id, name, headers) => ({
  id,
  name,
  rows: 6,
  cols: headers.length,
  data: [headers, ...Array(5).fill().map(() => Array(headers.length).fill(''))],
});

// Excel 模板（横表 / 表格）
const TEMPLATES = [
  {
    id: 'etpl-1', name: '教职工考核表（横表）', desc: '年度考核 · 横表（一人一行）',
    sheets: [makeSheet(1, '考核横表', ['姓名', '部门', '考核年度', '工作量', '考核结果', '备注'])],
  },
  {
    id: 'etpl-2', name: '财务信息采集表', desc: '财务数据 · 表格',
    sheets: [makeSheet(1, '财务采集', ['科目', '预算金额', '实际支出', '差额', '说明'])],
  },
  {
    id: 'etpl-3', name: '课程安排表', desc: '课程信息 · 表格',
    sheets: [makeSheet(1, '课程安排', ['课程名称', '授课教师', '教室', '上课时间', '学分'])],
  },
  {
    id: 'etpl-4', name: '报销明细表', desc: '费用报销 · 横表',
    sheets: [makeSheet(1, '报销明细', ['报销人', '事由', '金额', '日期', '票据号', '备注'])],
  },
];

// 历史任务 Excel
const HISTORY = [
  {
    id: 'ehis-1', name: '2024教职工考核横表', desc: '历史任务 · 已归档',
    sheets: [makeSheet(1, '考核横表', ['姓名', '院系', '考核年度', '教学量', '科研量', '考核结果'])],
  },
  {
    id: 'ehis-2', name: '2024财务信息采集', desc: '历史任务 · 已完成',
    sheets: [makeSheet(1, '财务采集', ['部门', '预算', '执行', '结余', '说明'])],
  },
  {
    id: 'ehis-3', name: '2024课程安排表', desc: '历史任务 · 已完成',
    sheets: [makeSheet(1, '课程安排', ['课程', '教师', '班级', '学时', '学分'])],
  },
];

// 从模板/历史选择 Excel 模板：导入后可在当前表格继续修改
const ExcelPicker = ({ onApply, onClose }) => {
  const [source, setSource] = useState('template');
  const list = source === 'template' ? TEMPLATES : HISTORY;

  const handleApply = (item) => {
    // 导入 sheets（重新生成 id 避免冲突）
    const sheets = item.sheets.map((s, i) => ({ ...s, id: Date.now() + i }));
    onApply({ name: item.name, sheets });
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900">从模板 / 历史选择表格</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
        </div>

        {/* 来源切换 */}
        <div className="flex gap-2 border-b border-slate-200 px-6 py-3">
          <button
            onClick={() => setSource('template')}
            className={`inline-flex items-center rounded-lg px-3 py-1.5 text-sm font-medium ${source === 'template' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <LayoutTemplate className="mr-1 h-4 w-4" />从模板选择
          </button>
          <button
            onClick={() => setSource('history')}
            className={`inline-flex items-center rounded-lg px-3 py-1.5 text-sm font-medium ${source === 'history' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            <History className="mr-1 h-4 w-4" />从历史任务选择
          </button>
        </div>

        {/* 列表 */}
        <div className="overflow-y-auto p-6 space-y-3">
          {list.map((item) => {
            const sheet = item.sheets[0];
            return (
              <div key={item.id} className="rounded-lg border border-slate-200 p-4 hover:border-blue-300 hover:bg-blue-50/30">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <TableIcon className="h-4 w-4 text-emerald-600" />
                      <span className="font-medium text-slate-900">{item.name}</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{item.sheets.length} 个工作表 · {sheet.cols} 列</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
                    {/* 表头预览 */}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {sheet.data[0].map((h, i) => (
                        <span key={i} className="inline-flex items-center rounded bg-slate-50 px-2 py-0.5 text-xs text-slate-600">
                          <Grid className="mr-1 h-3 w-3" />{h}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => handleApply(item)}
                    className="ml-3 inline-flex shrink-0 items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    <ArrowDownToLine className="mr-1 h-4 w-4" />
                    使用
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="border-t border-slate-200 px-6 py-3 text-center text-xs text-slate-400">
          选择后将导入到当前表格，可继续修改单元格
        </div>
      </div>
    </div>
  );
};

export default ExcelPicker;
