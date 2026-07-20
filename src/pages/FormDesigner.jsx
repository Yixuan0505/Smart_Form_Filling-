import FormBuilder from '../components/FormBuilder';
import { Calendar, GitBranch, FileText, Users, Image, Eye, BarChart3, Type, CheckSquare, Save, Plus, Settings, ArrowLeft, Upload, Paperclip, LayoutTemplate, Hash, Star, List, ChevronDown, AlignLeft, ListChecks, ChevronsUpDown, MapPin, Minus, Map, Globe, FileDigit, ImagePlus, Table2, Grid3X3, FolderKanban, Database, Calculator } from 'lucide-react';
import FieldPalette from '../components/FieldPalette';
import React, { useEffect, useState } from 'react';
import FormPreview from '../components/FormPreview';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ApprovalConfigContent from '../components/ApprovalConfigContent';
import FillUserConfigContent from '../components/FillUserConfigContent';
import LogicConfigContent from '../components/LogicConfigContent';
import BasicInfo from '../components/BasicInfo';
import FormPicker from '../components/FormPicker';
import { load, save, uid, logAudit } from '@/lib/store';
import { toast } from 'sonner';

const ALLOWED_TEMPLATE_EXTENSIONS = ['doc', 'docx', 'pdf', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'];
const ALLOWED_TEMPLATE_ACCEPT = '.doc,.docx,.pdf,.xls,.xlsx,.ppt,.pptx,.txt';

const FormDesigner = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const fromTemplate = searchParams.get('from') === 'template';
  const [formData, setFormData] = useState({
    title: '新建表单',
    description: '表单描述',
    fields: []
  });
  const [selectedField, setSelectedField] = useState(null);
  // 始终引用 formData 中最新的字段对象，避免右侧属性面板使用过期快照导致字段标签无法编辑/删除
  const currentField = selectedField
    ? formData.fields.find((f) => f.id === selectedField.id) ?? null
    : null;
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [basicInfo, setBasicInfo] = useState({
    name: '新建表单',
    desc: '',
    deadline: '',
    category: '教学管理',
    notice: '',
    rules: '',
  });
  const [showPicker, setShowPicker] = useState(false);

  // 从模板/历史导入表单（导入后可在当前表单继续修改）
  const applyTemplate = ({ name, fields }) => {
    setFormData((prev) => ({ ...prev, fields }));
    setBasicInfo((prev) => ({ ...prev, name: name || prev.name }));
  };

  // 保存表单配置（持久化到 localStorage，供任务填报读取）
  const handleSaveForm = () => {
    if (!formData.fields || formData.fields.length === 0) {
      toast.error('请至少添加一个字段后再保存');
      return;
    }
    const payload = { ...formData, basicInfo, savedAt: new Date().toISOString() };
    save('current-form-config', payload);
    logAudit({ module: '表单设计', action: '保存表单', target: basicInfo.name || formData.title });
    toast.success('表单已保存（已持久化，填报时将读取此配置）');
  };

  // 另存为通用模板（写入模板库，模板管理页可查）
  const handleSaveAsTemplate = () => {
    if (!formData.fields || formData.fields.length === 0) {
      toast.error('请至少添加一个字段后再保存为模板');
      return;
    }
    const templates = load('smart-form-templates', []);
    const tpl = {
      id: uid('tpl'),
      name: (basicInfo.name || formData.title || '未命名模板') + '模板',
      type: 'form',
      desc: basicInfo.desc || '',
      category: basicInfo.category || '通用',
      fields: formData.fields,
      createdAt: new Date().toISOString(),
      createdBy: '当前用户',
    };
    templates.unshift(tpl);
    save('smart-form-templates', templates);
    logAudit({ module: '模板管理', action: '另存为模板', target: tpl.name });
    toast.success(`模板「${tpl.name}」已保存到模板库`);
  };

  // 基础字段
  const basicFieldTypes = [
    { type: 'text', label: '单行输入', icon: Type },
    { type: 'textarea', label: '多行输入', icon: AlignLeft },
    { type: 'radio', label: '单选', icon: ListChecks },
    { type: 'checkbox', label: '多选', icon: CheckSquare },
    { type: 'select', label: '下拉选项', icon: ChevronsUpDown },
    { type: 'cascade', label: '多级下拉', icon: List },
    { type: 'image', label: '上传图片', icon: Image },
    { type: 'file', label: '上传文件', icon: Upload },
    { type: 'number', label: '数值', icon: Hash },
    { type: 'rating', label: '评分', icon: Star },
    { type: 'date', label: '日期', icon: Calendar },
    { type: 'richtext', label: '图文描述', icon: FileText },
    { type: 'divider', label: '分隔线', icon: Minus },
    { type: 'region', label: '省市区', icon: MapPin },
    { type: 'address', label: '地址', icon: Map },
    { type: 'ethnicity', label: '民族', icon: Globe },
  ];

  // 高级字段
  const advancedFieldTypes = [
    { type: 'autoNumber', label: '自动编号', icon: FileDigit },
    { type: 'imageSelect', label: '图片选择', icon: ImagePlus },
    { type: 'subForm', label: '子表单', icon: Table2 },
    { type: 'matrix', label: '矩阵表', icon: Grid3X3 },
    { type: 'richText', label: '富文本', icon: FileText },
    { type: 'grid', label: '栅格', icon: Grid3X3 },
    { type: 'tabs', label: '标签页', icon: FolderKanban },
    { type: 'dataSelect', label: '数据选择', icon: Database },
    { type: 'dataRef', label: '数据引用', icon: Database },
    { type: 'dataSummary', label: '数据汇总', icon: Calculator },
  ];

  const addField = (fieldType) => {
    const newField = {
      id: Date.now(),
      type: fieldType.type,
      label: fieldType.label,
      required: false,
      options: fieldType.type === 'select' || fieldType.type === 'radio' || fieldType.type === 'checkbox' || fieldType.type === 'cascade'
        ? ['选项1', '选项2'] 
        : undefined
    };

    setFormData((prev) => ({
      ...prev,
      fields: [...prev.fields, newField]
    }));
  };

  const updateField = (fieldId, updates) => {
    setFormData((prev) => ({
      ...prev,
      fields: prev.fields.map((field) =>
        field.id === fieldId ? { ...field, ...updates } : field
      )
    }));
  };

  const deleteField = (fieldId) => {
    setFormData((prev) => ({
      ...prev,
      fields: prev.fields.filter((field) => field.id !== fieldId)
    }));
    setSelectedField(null);
  };


  // 渲染不同标签页的内容
  const renderTabContent = () => {
    switch (activeTab) {
      case 'basic':
        return <BasicInfo info={basicInfo} onChange={setBasicInfo} />;
      case 'users':
        return <FillUserConfigContent />;
      case 'approval':
        return <ApprovalConfigContent />;
      case 'logic':
        return <LogicConfigContent />;
      default:
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
              <span className="text-sm text-blue-800">可从已有模板或历史任务快速导入表单，导入后可在当前表单继续修改</span>
              <button
                onClick={() => setShowPicker(true)}
                className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                <LayoutTemplate className="mr-1 h-4 w-4" />
                从模板/历史选择
              </button>
            </div>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <FieldPalette
                basicFieldTypes={basicFieldTypes}
                advancedFieldTypes={advancedFieldTypes}
                onAddField={addField}
              />
            </div>

            <div className="lg:col-span-2">
              {showPreview ? (
                <FormPreview formData={formData} />
              ) : (
                <FormBuilder
                  formData={formData}
                  setFormData={setFormData}
                  selectedField={currentField}
                  setSelectedField={setSelectedField}
                  onUpdateField={updateField}
                  onDeleteField={deleteField}
                />
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                  <Settings className="h-5 w-5 mr-2" />
                  字段属性
                </h3>
                {currentField ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        字段标签
                      </label>
                      <input
                        type="text"
                        value={currentField.label}
                        onChange={(e) => updateField(currentField.id, { label: e.target.value })}
                        placeholder="请输入字段标签（可清空）"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        字段类型
                      </label>
                      <input
                        type="text"
                        value={currentField.type}
                        disabled
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
                      />
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="required"
                        checked={currentField.required}
                        onChange={(e) => updateField(currentField.id, { required: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-slate-300 rounded"
                      />
                      <label htmlFor="required" className="ml-2 text-sm text-slate-700">
                        必填字段
                      </label>
                    </div>
                    {currentField.type === 'file' && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                          模板文件（供填报人下载）
                        </label>
                        {currentField.templateFile ? (
                          <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                            <span className="flex items-center text-sm text-slate-900">
                              <Paperclip className="mr-2 h-4 w-4 text-slate-400" />
                              {currentField.templateFile.name}
                            </span>
                            <button
                              onClick={() => updateField(currentField.id, { templateFile: null })}
                              className="text-xs text-red-600 hover:text-red-700"
                            >
                              移除
                            </button>
                          </div>
                        ) : (
                          <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
                            <Upload className="mr-2 h-4 w-4" />
                            添加模板文件
                            <input
                              type="file"
                              className="hidden"
                              accept={ALLOWED_TEMPLATE_ACCEPT}
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  const ext = f.name.split('.').pop()?.toLowerCase();
                                  if (!ext || !ALLOWED_TEMPLATE_EXTENSIONS.includes(ext)) {
                                    toast.error(`不支持的文件格式，仅支持：${ALLOWED_TEMPLATE_EXTENSIONS.join('、')}`);
                                    e.target.value = '';
                                    return;
                                  }
                                  updateField(currentField.id, { templateFile: { name: f.name } });
                                }
                              }}
                            />
                          </label>
                        )}
                        <p className="mt-1 text-xs text-slate-400">填报人可下载该模板，修改完成后再次上传</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-slate-500 text-sm">请选择一个字段来编辑属性</p>
                )}
              </div>
            </div>
          </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">表单设计器</h1>
          <p className="text-slate-600 mt-1">设计自定义填报表单</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </button>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="inline-flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Eye className="h-4 w-4 mr-2" />
            {showPreview ? '编辑模式' : '预览模式'}
          </button>
          <button
            onClick={handleSaveForm}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Save className="h-4 w-4 mr-2" />
            保存表单
          </button>
          {!fromTemplate && (
            <button
              onClick={handleSaveAsTemplate}
              className="inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              <Save className="h-4 w-4 mr-2" />
              另存为模版
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="flex border-b border-slate-200">
          <button
            onClick={() => setActiveTab('basic')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'basic'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            基础信息
          </button>
          <button
            onClick={() => setActiveTab('design')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'design'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            表单设计
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'users'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            填报人员配置
          </button>
          <button
            onClick={() => setActiveTab('approval')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'approval'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            审批流程配置
          </button>
          <button
            onClick={() => setActiveTab('logic')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'logic'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            逻辑配置
          </button>
        </div>
      </div>

      {renderTabContent()}

      {showPicker && (
        <FormPicker onApply={applyTemplate} onClose={() => setShowPicker(false)} />
      )}
    </div>
  );
};

export default FormDesigner;
