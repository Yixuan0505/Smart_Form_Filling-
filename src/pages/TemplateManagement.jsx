import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, Table as TableIcon, Grid, Pencil, Trash2, Search, LayoutTemplate, Upload } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from '../components/ui/dropdown-menu';
import { toast } from 'sonner';
import { logAudit } from '@/lib/store';

const TEMPLATE_STORAGE_KEY = 'smart-form-templates';

// 预置模板：提前存储的表单与 Excel 模板
const initialTemplates = [
  { id: 1, name: '科研申报表单', type: 'form', desc: '科研项目申报材料收集', updatedAt: '2024-03-10' },
  { id: 2, name: '教职工考核表（横表）', type: 'horizontal', desc: '年度考核数据 · 横表', updatedAt: '2024-03-08' },
  { id: 3, name: '财务信息采集（表格）', type: 'table', desc: '财务信息采集 · 表格', updatedAt: '2024-03-05' },
];

// 类型元信息：标签、跳转地址、图标、徽标样式
const TYPE_META = {
  form: { label: '表单', to: '/designer?from=template', Icon: FileText, badge: 'bg-blue-50 text-blue-700' },
  horizontal: { label: 'Excel横表', to: '/excel-designer?mode=horizontal&from=template', Icon: TableIcon, badge: 'bg-emerald-50 text-emerald-700' },
  table: { label: 'Excel表格', to: '/excel-designer?mode=table&from=template', Icon: Grid, badge: 'bg-amber-50 text-amber-700' },
};

const readTemplates = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(TEMPLATE_STORAGE_KEY) || '[]');
    return Array.isArray(stored) && stored.length > 0 ? stored : initialTemplates;
  } catch (error) {
    console.error('读取模板失败:', error);
    return initialTemplates;
  }
};

const TemplateManagement = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState(readTemplates);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  // 持久化到 localStorage
  useEffect(() => {
    localStorage.setItem(TEMPLATE_STORAGE_KEY, JSON.stringify(templates));
  }, [templates]);

  const filtered = templates.filter((t) => {
    const kw = searchTerm.toLowerCase();
    const matchSearch = t.name.toLowerCase().includes(kw) || (t.desc || '').toLowerCase().includes(kw);
    const matchFilter = filter === 'all'
      || t.type === filter
      || (filter === 'excel' && (t.type === 'horizontal' || t.type === 'table'));
    return matchSearch && matchFilter;
  });

  // 新建模板：在列表中新增一行并跳转到对应设计器
  const createTemplate = (type) => {
    const meta = TYPE_META[type];
    const today = new Date().toISOString().slice(0, 10);
    setTemplates((prev) => [
      { id: Date.now(), name: `未命名${meta.label}模板`, type, desc: '', updatedAt: today },
      ...prev,
    ]);
    navigate(meta.to);
  };

  const deleteTemplate = (id) => {
    if (window.confirm('确定删除该模板？')) {
      const t = templates.find((x) => x.id === id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      logAudit({ module: '模板管理', action: '删除', target: t?.name, risk: 'warning' });
      toast.success('模板已删除');
    }
  };

  const fileRef = useRef(null);
  // 导入模板：支持 .json（结构化模板）或 .xlsx/.xls（Excel 模板，读取 sheet 名作为模板）
  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const isJson = file.name.toLowerCase().endsWith('.json');
      let tpl;
      if (isJson) {
        const text = await file.text();
        const obj = JSON.parse(text);
        tpl = {
          id: Date.now(),
          name: obj.name || file.name.replace(/\.json$/i, ''),
          type: ['form', 'horizontal', 'table'].includes(obj.type) ? obj.type : 'form',
          desc: obj.desc || '导入的模板',
          fields: obj.fields,
          sheets: obj.sheets,
          updatedAt: new Date().toISOString().slice(0, 10),
          imported: true,
        };
      } else {
        // Excel：用 xlsx 读取首个 sheet 作为模板
        const XLSX = await import('xlsx');
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
        tpl = {
          id: Date.now(),
          name: file.name.replace(/\.(xlsx|xls)$/i, ''),
          type: 'table',
          desc: `从 ${file.name} 导入，共 ${data.length} 行`,
          sheets: [{ id: 1, name: wb.SheetNames[0], rows: Math.max(10, data.length), cols: data[0]?.length || 5, data }],
          updatedAt: new Date().toISOString().slice(0, 10),
          imported: true,
        };
      }
      setTemplates((prev) => [tpl, ...prev]);
      logAudit({ module: '模板管理', action: '导入', target: tpl.name });
      toast.success(`模板「${tpl.name}」已导入`);
    } catch (err) {
      console.error(err);
      toast.error('导入失败：' + err.message);
    } finally {
      e.target.value = '';
    }
  };

  const filters = [
    { key: 'all', label: '全部' },
    { key: 'form', label: '表单模板' },
    { key: 'excel', label: 'Excel模板' },
  ];

  return (
    <div className="space-y-6">
      {/* 页头 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">模板管理</h1>
          <p className="text-slate-600 mt-1">管理提前存储的表单与 Excel 模板，可随时创建或编辑</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Upload className="h-4 w-4 mr-2" />
            导入模板
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,.xlsx,.xls"
            onChange={handleImport}
            className="hidden"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="h-4 w-4 mr-2" />
                新建模板
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {Object.entries(TYPE_META).map(([key, meta]) => {
                const Icon = meta.Icon;
                return (
                  <DropdownMenuItem key={key} onClick={() => createTemplate(key)}>
                    <Icon className="mr-2 h-4 w-4" />
                    <span>{meta.label}设计</span>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* 搜索 + 类型筛选 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="搜索模板..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === f.key ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 模板表格 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">模板名称</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">类型</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">说明</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">更新时间</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((t) => {
              const meta = TYPE_META[t.type];
              const Icon = meta.Icon;
              return (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{t.name}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs ${meta.badge}`}>
                      <Icon className="h-3 w-3 mr-1" />
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{t.desc || '—'}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{t.updatedAt}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => navigate(meta.to)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 rounded hover:bg-blue-50"
                        title="编辑模板"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => deleteTemplate(t.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50"
                        title="删除模板"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <LayoutTemplate className="h-10 w-10 mx-auto mb-3 text-slate-300" />
            <p>暂无模板，点击右上角「新建模板」创建</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplateManagement;
