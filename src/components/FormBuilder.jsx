import React from 'react';
import { GripVertical, Trash2, Copy } from 'lucide-react';

const FormBuilder = ({ 
  formData, 
  setFormData, 
  selectedField, 
  setSelectedField,
  onUpdateField,
  onDeleteField 
}) => {
  const updateFormInfo = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const renderField = (field) => {
    const isSelected = selectedField?.id === field.id;
    
    return (
      <div
        key={field.id}
        className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
          isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
        }`}
        onClick={() => setSelectedField(field)}
      >
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center">
            <GripVertical className="h-4 w-4 text-gray-400 mr-2" />
            <label className="font-medium text-gray-900">
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </label>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                // 复制字段逻辑
              }}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              <Copy className="h-4 w-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteField(field.id);
              }}
              className="p-1 text-gray-400 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          {field.type === 'text' && (
            <input
              type="text"
              placeholder="单行文本输入框"
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50"
            />
          )}
          {field.type === 'textarea' && (
            <textarea
              placeholder="多行文本输入框"
              disabled
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50"
            />
          )}
          {field.type === 'select' && (
            <select disabled className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50">
              <option>请选择...</option>
              {field.options?.map((option, index) => (
                <option key={index}>{option}</option>
              ))}
            </select>
          )}
          {field.type === 'checkbox' && (
            <div className="space-y-2">
              {field.options?.map((option, index) => (
                <label key={index} className="flex items-center">
                  <input type="checkbox" disabled className="mr-2" />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}
          {field.type === 'radio' && (
            <div className="space-y-2">
              {field.options?.map((option, index) => (
                <label key={index} className="flex items-center">
                  <input type="radio" disabled className="mr-2" />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          )}
          {field.type === 'date' && (
            <input
              type="date"
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50"
            />
          )}
          {field.type === 'number' && (
            <input
              type="number"
              placeholder="数字输入框"
              disabled
              className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50"
            />
          )}
          {field.type === 'file' && (
            <div className="border-2 border-dashed border-gray-300 rounded p-4 text-center text-gray-500">
              点击上传文件
              {field.templateFile && (
                <div className="mt-2 text-xs text-blue-600">📎 模板：{field.templateFile.name}</div>
              )}
            </div>
          )}
          {field.type === 'image' && (
            <div className="border-2 border-dashed border-gray-300 rounded p-4 text-center text-gray-500">
              点击上传图片
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="space-y-6">
        {/* 表单标题与描述（内联可编辑，所见即所得） */}
        <div className="space-y-1 border-b border-gray-100 pb-4">
          <input
            type="text"
            value={formData.title}
            onChange={(e) => updateFormInfo('title', e.target.value)}
            placeholder="点击编辑表单标题"
            className="w-full bg-transparent px-0 py-1 text-2xl font-bold text-gray-900 border-0 border-b-2 border-transparent transition-colors hover:border-gray-300 focus:outline-none focus:border-blue-500"
          />
          <textarea
            value={formData.description}
            onChange={(e) => updateFormInfo('description', e.target.value)}
            rows={1}
            placeholder="点击编辑表单描述"
            className="w-full resize-none bg-transparent px-0 py-1 text-sm text-gray-500 border-0 border-b-2 border-transparent transition-colors hover:border-gray-300 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* 表单字段 */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">表单字段</h3>
          {formData.fields.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>暂无字段，请从左侧面板添加字段</p>
            </div>
          ) : (
            <div className="space-y-4">
              {formData.fields.map(renderField)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FormBuilder;
