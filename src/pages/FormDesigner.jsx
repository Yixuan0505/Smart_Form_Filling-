import FormBuilder from '../components/FormBuilder';
import { Calendar, GitBranch, FileText, Users, Image, Eye, BarChart3, Type, CheckSquare, X, Save, Plus, Settings, ArrowLeft, Upload, Paperclip } from 'lucide-react';
import FieldPalette from '../components/FieldPalette';
import React, { useEffect, useState } from 'react';
import FormPreview from '../components/FormPreview';
import { useNavigate, useSearchParams } from 'react-router-dom';
import ApprovalConfigContent from '../components/ApprovalConfigContent';
import FillUserConfigContent from '../components/FillUserConfigContent';
import LogicConfigContent from '../components/LogicConfigContent';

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
  const [activeTab, setActiveTab] = useState('design');

  const fieldTypes = [
    { type: 'text', label: '单行文本', icon: Type },
    { type: 'textarea', label: '多行文本', icon: FileText },
    { type: 'select', label: '下拉选择', icon: CheckSquare },
    { type: 'checkbox', label: '复选框', icon: CheckSquare },
    { type: 'radio', label: '单选框', icon: CheckSquare },
    { type: 'date', label: '日期', icon: Calendar },
    { type: 'number', label: '数字', icon: BarChart3 },
    { type: 'file', label: '文件上传', icon: FileText },
    { type: 'image', label: '图片上传', icon: Image }
  ];

  const addField = (fieldType) => {
    const newField = {
      id: Date.now(),
      type: fieldType.type,
      label: `新${fieldType.label}`,
      required: false,
      options: fieldType.type === 'select' || fieldType.type === 'radio' || fieldType.type === 'checkbox' 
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
      case 'users':
        return <FillUserConfigContent />;
      case 'approval':
        return <ApprovalConfigContent />;
      case 'logic':
        return <LogicConfigContent />;
      default:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <FieldPalette
                fieldTypes={fieldTypes}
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
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Settings className="h-5 w-5 mr-2" />
                  字段属性
                </h3>
                {currentField ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        字段标签
                      </label>
                      <input
                        type="text"
                        value={currentField.label}
                        onChange={(e) => updateField(currentField.id, { label: e.target.value })}
                        placeholder="请输入字段标签（可清空）"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        字段类型
                      </label>
                      <input
                        type="text"
                        value={currentField.type}
                        disabled
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                      />
                    </div>
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id="required"
                        checked={currentField.required}
                        onChange={(e) => updateField(currentField.id, { required: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <label htmlFor="required" className="ml-2 text-sm text-gray-700">
                        必填字段
                      </label>
                    </div>
                    {currentField.type === 'file' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          模板文件（供填报人下载）
                        </label>
                        {currentField.templateFile ? (
                          <div className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2">
                            <span className="flex items-center text-sm text-gray-900">
                              <Paperclip className="mr-2 h-4 w-4 text-gray-400" />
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
                          <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50">
                            <Upload className="mr-2 h-4 w-4" />
                            添加模板文件
                            <input
                              type="file"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) updateField(currentField.id, { templateFile: { name: f.name } });
                              }}
                            />
                          </label>
                        )}
                        <p className="mt-1 text-xs text-gray-400">填报人可下载该模板，修改完成后再次上传</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm">请选择一个字段来编辑属性</p>
                )}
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
          <h1 className="text-2xl font-bold text-gray-900">表单设计器</h1>
          <p className="text-gray-600 mt-1">设计自定义填报表单</p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </button>
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Eye className="h-4 w-4 mr-2" />
            {showPreview ? '编辑模式' : '预览模式'}
          </button>
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Save className="h-4 w-4 mr-2" />
            保存表单
          </button>
          {!fromTemplate && (
            <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Save className="h-4 w-4 mr-2" />
              另存为模版
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('design')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'design'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            表单设计
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'users'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            填报人员配置
          </button>
          <button
            onClick={() => setActiveTab('approval')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'approval'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            审批流程配置
          </button>
          <button
            onClick={() => setActiveTab('logic')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'logic'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            逻辑配置
          </button>
        </div>
      </div>

      {renderTabContent()}
    </div>
  );
};

export default FormDesigner;
