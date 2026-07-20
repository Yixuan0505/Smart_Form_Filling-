import React, { useState } from 'react';
import { Download, Filter, X, FileSpreadsheet, FileText, Check, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

const EXPORT_FIELDS = [
  { key: 'name', label: '姓名', category: '基本信息' },
  { key: 'department', label: '部门', category: '基本信息' },
  { key: 'fillTime', label: '填报时间', category: '基本信息' },
  { key: 'status', label: '填报状态', category: '基本信息' },
  { key: 'title', label: '职务', category: '扩展信息' },
  { key: 'email', label: '邮箱', category: '扩展信息' },
  { key: 'phone', label: '手机号', category: '扩展信息' },
  { key: 'score', label: '评分', category: '业务数据' },
  { key: 'summary', label: '工作总结', category: '业务数据' },
  { key: 'remark', label: '备注', category: '业务数据' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: '全部状态' },
  { value: 'filled', label: '已填报' },
  { value: 'pending', label: '未填报' },
  { value: 'approved', label: '已审批' },
  { value: 'rejected', label: '已驳回' },
];

const DEPT_OPTIONS = [
  { value: 'all', label: '全部部门' },
  { value: '计算机系', label: '计算机系' },
  { value: '数学系', label: '数学系' },
  { value: '物理系', label: '物理系' },
  { value: '化学系', label: '化学系' },
  { value: '生物系', label: '生物系' },
  { value: '外语系', label: '外语系' },
];

const DataExportModal = ({ task, onClose }) => {
  const [exportFormat, setExportFormat] = useState('excel');
  const [selectedFields, setSelectedFields] = useState(['name', 'department', 'fillTime', 'status', 'score']);
  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [includeMaterial, setIncludeMaterial] = useState(false);
  const [showFieldPanel, setShowFieldPanel] = useState(false);

  const categories = [...new Set(EXPORT_FIELDS.map(f => f.category))];

  const toggleField = (key) => {
    setSelectedFields(prev =>
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const selectAll = () => {
    setSelectedFields(EXPORT_FIELDS.map(f => f.key));
  };

  const clearAll = () => {
    setSelectedFields([]);
  };

  const handleExport = () => {
    if (selectedFields.length === 0) {
      toast.error('请至少选择一个导出字段');
      return;
    }
    const formatLabel = exportFormat === 'excel' ? 'Excel' : exportFormat === 'pdf' ? 'PDF' : 'CSV';
    const filters = [];
    if (statusFilter !== 'all') filters.push(STATUS_OPTIONS.find(s => s.value === statusFilter)?.label);
    if (deptFilter !== 'all') filters.push(deptFilter);
    if (dateFrom || dateTo) filters.push('日期范围');
    toast.success(`正在导出为 ${formatLabel}...\n字段：${selectedFields.length} 个${filters.length > 0 ? `\n筛选：${filters.join('、')}` : ''}${includeMaterial ? '\n包含证明材料' : ''}`);
    setTimeout(() => {
      toast.success(`「${task.title}」数据导出完成`);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">数据导出</h3>
            <p className="mt-1 text-sm text-slate-500">{task.title}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">导出格式</label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setExportFormat('excel')}
                className={`flex flex-col items-center p-4 rounded-lg border-2 transition-colors ${exportFormat === 'excel' ? 'border-green-500 bg-emerald-50' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <FileSpreadsheet className={`h-8 w-8 mb-2 ${exportFormat === 'excel' ? 'text-emerald-600' : 'text-slate-400'}`} />
                <span className={`text-sm font-medium ${exportFormat === 'excel' ? 'text-emerald-700' : 'text-slate-700'}`}>Excel</span>
                <span className="text-xs text-slate-400 mt-1">.xlsx</span>
              </button>
              <button
                onClick={() => setExportFormat('pdf')}
                className={`flex flex-col items-center p-4 rounded-lg border-2 transition-colors ${exportFormat === 'pdf' ? 'border-red-500 bg-red-50' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <FileText className={`h-8 w-8 mb-2 ${exportFormat === 'pdf' ? 'text-red-600' : 'text-slate-400'}`} />
                <span className={`text-sm font-medium ${exportFormat === 'pdf' ? 'text-red-700' : 'text-slate-700'}`}>PDF</span>
                <span className="text-xs text-slate-400 mt-1">.pdf</span>
              </button>
              <button
                onClick={() => setExportFormat('csv')}
                className={`flex flex-col items-center p-4 rounded-lg border-2 transition-colors ${exportFormat === 'csv' ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <FileSpreadsheet className={`h-8 w-8 mb-2 ${exportFormat === 'csv' ? 'text-blue-600' : 'text-slate-400'}`} />
                <span className={`text-sm font-medium ${exportFormat === 'csv' ? 'text-blue-700' : 'text-slate-700'}`}>CSV</span>
                <span className="text-xs text-slate-400 mt-1">.csv</span>
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-slate-700">
                导出字段 <span className="text-slate-400 font-normal">（已选 {selectedFields.length} 个）</span>
              </label>
              <div className="flex gap-2">
                <button onClick={selectAll} className="text-xs text-blue-600 hover:text-blue-700">全选</button>
                <button onClick={clearAll} className="text-xs text-slate-500 hover:text-slate-700">清空</button>
              </div>
            </div>
            <button
              onClick={() => setShowFieldPanel(!showFieldPanel)}
              className="w-full flex items-center justify-between px-4 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
            >
              <span className="truncate">
                {selectedFields.length > 0
                  ? selectedFields.map(k => EXPORT_FIELDS.find(f => f.key === k)?.label).join('、')
                  : '请选择导出字段'}
              </span>
              <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${showFieldPanel ? 'rotate-180' : ''}`} />
            </button>
            {showFieldPanel && (
              <div className="mt-2 border border-slate-200 rounded-lg p-4 space-y-4 max-h-60 overflow-y-auto">
                {categories.map(cat => (
                  <div key={cat}>
                    <p className="text-xs font-medium text-slate-500 mb-2">{cat}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {EXPORT_FIELDS.filter(f => f.category === cat).map(field => (
                        <label
                          key={field.key}
                          className="flex items-center text-sm text-slate-700 cursor-pointer hover:bg-slate-50 px-2 py-1 rounded"
                        >
                          <input
                            type="checkbox"
                            checked={selectedFields.includes(field.key)}
                            onChange={() => toggleField(field.key)}
                            className="mr-2"
                          />
                          {field.label}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <h4 className="flex items-center text-sm font-medium text-slate-900 mb-4">
              <Filter className="mr-2 h-4 w-4 text-blue-600" />
              条件过滤
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 mb-1">填报状态</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  {STATUS_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">部门</label>
                <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  {DEPT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">开始日期</label>
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">结束日期</label>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <input type="checkbox" id="includeMaterial" checked={includeMaterial} onChange={(e) => setIncludeMaterial(e.target.checked)} className="mr-2" />
            <label htmlFor="includeMaterial" className="text-sm text-slate-700">同时导出证明材料（作为附件打包）</label>
          </div>

          <div className="rounded-lg bg-blue-50 p-4">
            <p className="text-sm text-blue-800">
              <span className="font-medium">导出预览：</span>
              共 {task.participants || 0} 条记录，将导出 {selectedFields.length} 个字段
            </p>
            <p className="text-xs text-blue-600 mt-1">
              自定义报表可保存为模板，下次快速使用
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 p-6">
          <button onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">取消</button>
          <button
            onClick={handleExport}
            className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            <Download className="mr-2 h-4 w-4" />
            开始导出
          </button>
        </div>
      </div>
    </div>
  );
};

export default DataExportModal;
