import React, { useState } from 'react';
import { LayoutTemplate, History, FileText, CheckSquare, Calendar, Type, X, ArrowDownToLine } from 'lucide-react';

// 表单模板（预置）
const TEMPLATES = [
  {
    id: 'tpl-1', name: '科研申报表单', desc: '科研项目申报材料收集',
    fields: [
      { id: 1, type: 'text', label: '申请人姓名', required: true },
      { id: 2, type: 'text', label: '项目名称', required: true },
      { id: 3, type: 'number', label: '申请经费(万元)', required: true },
      { id: 4, type: 'textarea', label: '研究意义', required: true },
      { id: 5, type: 'date', label: '立项日期' },
    ],
  },
  {
    id: 'tpl-2', name: '教学评估表', desc: '教师教学质量评估',
    fields: [
      { id: 1, type: 'text', label: '教师姓名', required: true },
      { id: 2, type: 'text', label: '课程名称', required: true },
      { id: 3, type: 'radio', label: '总体评分', required: true, options: ['优秀', '良好', '合格', '不合格'] },
      { id: 4, type: 'textarea', label: '改进建议' },
    ],
  },
  {
    id: 'tpl-3', name: '报销申请表', desc: '费用报销申请',
    fields: [
      { id: 1, type: 'text', label: '申请人', required: true },
      { id: 2, type: 'textarea', label: '报销事由', required: true },
      { id: 3, type: 'number', label: '报销金额(元)', required: true },
      { id: 4, type: 'file', label: '票据附件', required: true },
    ],
  },
  {
    id: 'tpl-4', name: '新生信息表', desc: '新生基础信息采集',
    fields: [
      { id: 1, type: 'text', label: '姓名', required: true },
      { id: 2, type: 'radio', label: '性别', required: true, options: ['男', '女'] },
      { id: 3, type: 'text', label: '录取专业', required: true },
      { id: 4, type: 'text', label: '联系电话', required: true },
      { id: 5, type: 'date', label: '出生日期' },
    ],
  },
];

// 历史任务表单
const HISTORY = [
  {
    id: 'his-1', name: '2024春季学期教学评估', desc: '历史任务 · 已归档',
    fields: [
      { id: 1, type: 'text', label: '教师姓名', required: true },
      { id: 2, type: 'text', label: '院系', required: true },
      { id: 3, type: 'radio', label: '教学评分', required: true, options: ['优秀', '良好', '合格'] },
      { id: 4, type: 'textarea', label: '教学改进建议' },
      { id: 5, type: 'file', label: '教学材料', required: true },
    ],
  },
  {
    id: 'his-2', name: '科研项目申报2024', desc: '历史任务 · 已完成',
    fields: [
      { id: 1, type: 'text', label: '负责人', required: true },
      { id: 2, type: 'text', label: '项目名称', required: true },
      { id: 3, type: 'number', label: '经费预算', required: true },
      { id: 4, type: 'textarea', label: '项目简介' },
    ],
  },
  {
    id: 'his-3', name: '财务信息采集2024', desc: '历史任务 · 已完成',
    fields: [
      { id: 1, type: 'text', label: '部门', required: true },
      { id: 2, type: 'number', label: '预算金额', required: true },
      { id: 3, type: 'number', label: '实际支出', required: true },
      { id: 4, type: 'textarea', label: '说明' },
    ],
  },
];

const TYPE_ICON = { text: Type, textarea: FileText, select: CheckSquare, checkbox: CheckSquare, radio: CheckSquare, date: Calendar, number: Type, file: FileText, image: FileText };

// 从模板/历史选择表单：选中后导入到当前表单，可继续修改
const FormPicker = ({ onApply, onClose }) => {
  const [source, setSource] = useState('template'); // template / history
  const list = source === 'template' ? TEMPLATES : HISTORY;

  const handleApply = (item) => {
    // 导入字段（重新生成 id 避免冲突）
    const fields = item.fields.map((f, i) => ({ ...f, id: Date.now() + i }));
    onApply({ name: item.name, fields });
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900">从模板 / 历史选择表单</h3>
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
          {list.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-200 p-4 hover:border-blue-300 hover:bg-blue-50/30">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-600" />
                    <span className="font-medium text-slate-900">{item.name}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{item.fields.length} 个字段</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
                  {/* 字段预览 */}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.fields.map((f) => {
                      const Icon = TYPE_ICON[f.type] || Type;
                      return (
                        <span key={f.id} className="inline-flex items-center rounded bg-slate-50 px-2 py-0.5 text-xs text-slate-600">
                          <Icon className="mr-1 h-3 w-3" />{f.label}{f.required && <span className="text-red-500">*</span>}
                        </span>
                      );
                    })}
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
          ))}
        </div>
        <div className="border-t border-slate-200 px-6 py-3 text-center text-xs text-slate-400">
          选择后将导入到当前表单，可继续修改字段
        </div>
      </div>
    </div>
  );
};

export default FormPicker;
