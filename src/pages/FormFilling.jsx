import React, { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Save, Send, ArrowLeft, Download, Paperclip, Sparkles, FileText } from 'lucide-react';
import { toast } from 'sonner';
import ReviewRecords from '../components/ReviewRecords';
import HistoryVersions from '../components/HistoryVersions';

const FormFilling = () => {
  const { taskId } = useParams();
  const [searchParams] = useSearchParams();
  const isView = searchParams.get('mode') === 'view';
  const [formData, setFormData] = useState(isView ? {
    1: '张三',
    2: '计算机系',
    3: '良好',
    4: '按期完成',
    5: '建议增加实验课时，加强实践教学环节。',
  } : {});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 模拟表单数据
  const taskInfo = {
    id: taskId,
    title: '2024年春季学期教学评估',
    description: '请根据本学期的教学情况，如实填写以下评估内容',
    deadline: '2024-03-15',
    cycle: '一次性',
    notice: '请如实填写，确保数据准确；带 * 为必填项。提交后进入审核流程。',
    rules: '教师姓名、院系为必填；评分须为 1-5 的整数；附件支持 pdf/word/excel。',
    fields: [
      {
        id: 1,
        type: 'text',
        label: '教师姓名',
        required: true
      },
      {
        id: 2,
        type: 'select',
        label: '授课课程',
        required: true,
        options: ['高等数学', '线性代数', '概率论', '统计学']
      },
      {
        id: 3,
        type: 'radio',
        label: '教学质量评价',
        required: true,
        options: ['优秀', '良好', '一般', '需要改进']
      },
      {
        id: 4,
        type: 'checkbox',
        label: '教学特色（可多选）',
        required: false,
        options: ['互动性强', '内容新颖', '案例丰富', '理论联系实际']
      },
      {
        id: 5,
        type: 'textarea',
        label: '教学改进建议',
        required: false
      },
      {
        id: 6,
        type: 'file',
        label: '教学材料上传',
        required: false,
        templateFile: { name: '教学材料模板.docx' }
      }
    ]
  };

  const handleFieldChange = (fieldId, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    // 模拟提交并发起审核
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('已提交审核申请，等待审核人处理');
    }, 1000);
  };

  const handleSave = () => {
    toast.success('草稿已保存');
  };

  // AI 智能推荐：基于历史数据为字段生成推荐值
  const SUGGESTIONS = {
    1: '张三',
    2: '计算机系',
    3: '良好',
    4: '按期完成',
    5: '本学期按期完成教学与科研任务，建议加强实践教学环节。',
  };
  const handleAISuggest = () => {
    setFormData((prev) => ({ ...prev, ...SUGGESTIONS }));
    toast.success('AI 已根据历史填报数据生成推荐内容，请核对后提交');
  };

  // 审核记录（多级审核 + 批注/修改建议）
  const approvalRecords = [
    { reviewer: '李主任', role: '系主任', comment: '材料基本齐全', suggestion: '请补充科研项目立项证明', time: '2026-06-20 10:30', result: 'reject' },
    { reviewer: '王处长', role: '教务处处长', comment: '补充材料后符合要求，同意通过', suggestion: '', time: '2026-06-21 15:00', result: 'pass' },
  ];

  // 历史版本（修改时间/审核意见/状态）
  const historyVersions = [
    { label: 'V3 当前版本', time: '2026-06-21 15:30', status: '审核通过', statusColor: 'bg-green-100 text-green-700', review: '补充材料后符合要求', editor: '张三' },
    { label: 'V2 修订版', time: '2026-06-20 14:00', status: '退回修改', statusColor: 'bg-red-100 text-red-700', review: '请补充立项证明', editor: '张三' },
    { label: 'V1 初稿', time: '2026-06-18 09:00', status: '已提交', statusColor: 'bg-gray-100 text-gray-600', review: '', editor: '张三' },
  ];

  const renderField = (field) => {
    const value = formData[field.id] || '';

    return (
      <div key={field.id} className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {field.label}
          {field.required && <span className="text-red-500 ml-1">*</span>}
        </label>
        
        {field.type === 'text' && (
          <input
            type="text"
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          />
        )}
        {field.type === 'textarea' && (
          <textarea
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          />
        )}
        {field.type === 'select' && (
          <select
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          >
            <option value="">请选择...</option>
            {field.options?.map((option, index) => (
              <option key={index} value={option}>{option}</option>
            ))}
          </select>
        )}
        {field.type === 'radio' && (
          <div className="space-y-2">
            {field.options?.map((option, index) => (
              <label key={index} className="flex items-center">
                <input
                  type="radio"
                  name={field.id}
                  value={option}
                  checked={value === option}
                  onChange={(e) => handleFieldChange(field.id, e.target.value)}
                  className="mr-2"
                  required={field.required}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        )}
        {field.type === 'checkbox' && (
          <div className="space-y-2">
            {field.options?.map((option, index) => (
              <label key={index} className="flex items-center">
                <input
                  type="checkbox"
                  value={option}
                  checked={value.includes(option)}
                  onChange={(e) => {
                    const newValue = e.target.checked
                      ? [...value, option]
                      : value.filter(v => v !== option);
                    handleFieldChange(field.id, newValue);
                  }}
                  className="mr-2"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        )}
        {field.type === 'file' && (
          <div className="space-y-3">
            {field.templateFile && (
              <div className="flex items-center justify-between rounded-lg bg-blue-50 px-4 py-2">
                <span className="flex items-center text-sm text-blue-700">
                  <Paperclip className="mr-2 h-4 w-4" />
                  模板文件：{field.templateFile.name}
                </span>
                <button
                  onClick={() => toast.success(`开始下载模板：${field.templateFile.name}`)}
                  className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700"
                >
                  <Download className="mr-1 h-4 w-4" />
                  下载模板
                </button>
              </div>
            )}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <input
                type="file"
                onChange={(e) => handleFieldChange(field.id, e.target.files[0])}
                className="hidden"
                id={`file-${field.id}`}
              />
              <label
                htmlFor={`file-${field.id}`}
                className="cursor-pointer text-blue-600 hover:text-blue-700"
              >
                点击上传文件或拖拽文件到此处
              </label>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 页面标题 */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{taskInfo.title}</h1>
            <p className="text-gray-600 mt-1">{taskInfo.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="text-sm text-gray-500">截止时间: {taskInfo.deadline}</span>
              <span className="inline-flex items-center rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700">周期: {taskInfo.cycle}</span>
            </div>
            {taskInfo.notice && (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <span className="font-medium">填报须知：</span>{taskInfo.notice}
              </div>
            )}
            {taskInfo.rules && (
              <div className="mt-2 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
                <span className="font-medium">填报规则：</span>{taskInfo.rules}
              </div>
            )}
          </div>
          <button
            onClick={() => window.history.back()}
            className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </button>
        </div>
      </div>

      {/* 表单内容 */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        {/* 多格式导出 */}
        <div className="mb-4 flex items-center justify-end gap-2">
          <button onClick={() => toast.success('正在导出 Excel 报表')} className="inline-flex items-center rounded-lg bg-green-600 px-3 py-1.5 text-sm text-white hover:bg-green-700">
            <Download className="mr-1 h-4 w-4" />导出 Excel
          </button>
          <button onClick={() => toast.success('正在导出 PDF 报表')} className="inline-flex items-center rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700">
            <FileText className="mr-1 h-4 w-4" />导出 PDF
          </button>
        </div>

        {/* AI 智能推荐 */}
        {!isView && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-purple-200 bg-purple-50 px-4 py-3">
            <div className="flex items-center text-sm text-purple-700">
              <Sparkles className="mr-2 h-4 w-4" />
              AI 智能推荐：根据历史填报数据与任务规则自动生成预填内容与参考值
            </div>
            <button
              type="button"
              onClick={handleAISuggest}
              className="inline-flex items-center rounded-lg bg-purple-600 px-3 py-1.5 text-sm text-white hover:bg-purple-700"
            >
              <Sparkles className="mr-1 h-4 w-4" />
              一键预填
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <fieldset disabled={isView} className="space-y-6">
            {taskInfo.fields.map(renderField)}
          </fieldset>

          {isView ? (
            <div className="flex items-center justify-between pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500">此为已填报内容，仅供查看</p>
              <button
                type="button"
                onClick={() => window.history.back()}
                className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </button>
            </div>
          ) : (
            <div className="flex justify-between pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleSave}
                className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Save className="h-4 w-4 mr-2" />
                保存草稿
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <Send className="h-4 w-4 mr-2" />
                {isSubmitting ? '提交中...' : '提交审核'}
              </button>
            </div>
          )}
        </form>

        {/* 审核记录（多级审核 + 批注/修改建议） */}
        <div className="mt-6">
          <ReviewRecords records={approvalRecords} />
        </div>

        {/* 历史版本（复用与回溯） */}
        <div className="mt-6">
          <HistoryVersions versions={historyVersions} />
        </div>
      </div>
    </div>
  );
};

export default FormFilling;
