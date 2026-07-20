import React, { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Save, Send, ArrowLeft, Download, Paperclip, Sparkles, FileText, Star, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Link, Image, List, FileDigit, ImagePlus, Table2, Grid3X3, FolderKanban, Database, Calculator } from 'lucide-react';
import { toast } from 'sonner';
import ReviewRecords from '../components/ReviewRecords';
import HistoryVersions from '../components/HistoryVersions';
import ExcelFillTable from '../components/ExcelFillTable';
import { load, save, remove, logAudit, runValidations, runFormulas } from '@/lib/store';

const REGION_DATA = {
  '北京市': { '北京市': ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '石景山区'] },
  '上海市': { '上海市': ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '浦东新区'] },
  '广东省': { '广州市': ['天河区', '越秀区', '海珠区', '白云区', '番禺区', '花都区'], '深圳市': ['福田区', '罗湖区', '南山区', '宝安区', '龙岗区', '龙华区'] },
  '浙江省': { '杭州市': ['上城区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区'], '宁波市': ['海曙区', '鄞州区', '江北区', '镇海区', '北仑区'] },
  '江苏省': { '南京市': ['玄武区', '秦淮区', '建邺区', '鼓楼区', '栖霞区', '江宁区'], '苏州市': ['姑苏区', '虎丘区', '吴中区', '相城区'] },
};

const ETHNICITIES = [
  '汉族', '蒙古族', '回族', '藏族', '维吾尔族', '苗族', '彝族', '壮族', '布依族',
  '朝鲜族', '满族', '侗族', '瑶族', '白族', '土家族', '哈尼族', '哈萨克族', '傣族',
  '黎族', '傈僳族', '佤族', '畲族', '高山族', '拉祜族', '水族', '东乡族', '纳西族',
  '景颇族', '柯尔克孜族', '土族', '达斡尔族', '仫佬族', '羌族', '布朗族', '撒拉族',
  '毛南族', '仡佬族', '锡伯族', '阿昌族', '普米族', '塔吉克族', '怒族', '乌孜别克族',
  '俄罗斯族', '鄂温克族', '德昂族', '保安族', '裕固族', '京族', '塔塔尔族', '独龙族',
  '鄂伦春族', '赫哲族', '门巴族', '珞巴族', '基诺族'
];

const FormFilling = () => {
  const { taskId } = useParams();
  const [searchParams] = useSearchParams();
  const isView = searchParams.get('mode') === 'view';
  // 非查看模式：进入页面自动读回未提交的草稿（已持久化）
  const [formData, setFormData] = useState(isView ? {
    1: '张三',
    2: '计算机系',
    3: '良好',
    4: '按期完成',
    5: '建议增加实验课时，加强实践教学环节。',
  } : (load('draft-' + taskId, {}) || {}));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [regionState, setRegionState] = useState({});
  const [validationErrors, setValidationErrors] = useState([]);   // [{field,msg}] 校验错误
  // 公式实时计算结果（target -> 值）
  const formulaResults = (() => {
    try {
      const rules = persistedTask?.basicInfo?.formulas || persistedTask?.formulas || load('current-form-config', {})?.basicInfo?.formulas || [];
      return runFormulas(rules, formData, taskInfo.fields);
    } catch { return {}; }
  })();
  const errorFields = new Set(validationErrors.map((e) => e.field));

  const getCities = (province) => province ? Object.keys(REGION_DATA[province] || {}) : [];
  const getDistricts = (province, city) => (province && city && REGION_DATA[province]?.[city]) || [];

  // 从 localStorage 按 taskId 查找真实任务（找不到则用下方默认表单兜底）
  const persistedTask = (() => {
    try {
      const tasks = load('tasks', []);
      // taskId 可能是数字字符串，统一比较
      return tasks.find((t) => String(t.id) === String(taskId));
    } catch { return null; }
  })();

  // 是否 Excel 横表/表格任务
  const isExcelTask = persistedTask && (persistedTask.format === 'excel-horizontal' || persistedTask.format === 'excel-table');

  // 提交状态：draft(草稿/未提交) | submitted(已提交待审) | rejected(被驳回，可重报)
  // 审批流末节点已 approved 视为已结束，不可撤回
  const submissionStatus = (() => {
    if (!persistedTask) return 'draft';
    if (persistedTask.submissionStatus === 'submitted') {
      // 检查审批是否已结束（末节点 approved）或被驳回
      const steps = persistedTask.approvalSteps || [];
      const lastStep = steps[steps.length - 1];
      if (persistedTask.myApprovalStatus === 'rejected' || persistedTask.fillStatus === 'rejected') return 'rejected';
      if (lastStep && lastStep.status === 'approved') return 'approved';
      return 'submitted';
    }
    if (persistedTask.myApprovalStatus === 'rejected' || persistedTask.fillStatus === 'rejected') return 'rejected';
    return 'draft';
  })();
  const canWithdraw = submissionStatus === 'submitted';   // 已提交待审 → 可撤回
  const canResubmit = submissionStatus === 'rejected';    // 被驳回 → 可修改重报

  // 模拟表单数据（非 Excel 任务或兜底用）
  const taskInfo = persistedTask
    ? {
        id: taskId,
        title: persistedTask.title,
        description: persistedTask.description || '',
        deadline: persistedTask.deadline || '',
        cycle: '一次性',
        notice: '请如实填写，确保数据准确；带 * 为必填项。提交后进入审核流程。',
        rules: '请按要求完整填写各字段。',
        format: persistedTask.format,
        fields: persistedTask.fields || [
          { id: 1, type: 'text', label: '姓名', required: true },
          { id: 2, type: 'select', label: '所属部门', required: true, options: ['计算机系', '数学系', '物理系', '化学系', '生物系', '外语系'] },
          { id: 3, type: 'textarea', label: '填报内容', required: true },
          { id: 4, type: 'file', label: '附件材料', required: false },
          { id: 5, type: 'number', label: '数量', required: false },
        ],
      }
    : {
        id: taskId,
        title: '2024年春季学期教学评估',
        description: '请根据本学期的教学情况，如实填写以下评估内容',
        deadline: '2024-03-15',
        cycle: '一次性',
        notice: '请如实填写，确保数据准确；带 * 为必填项。提交后进入审核流程。',
        rules: '教师姓名、院系为必填；评分须为 1-5 的整数；附件支持 pdf/word/excel。',
        fields: [
          { id: 1, type: 'text', label: '教师姓名', required: true },
          { id: 2, type: 'select', label: '授课课程', required: true, options: ['高等数学', '线性代数', '概率论', '统计学'] },
          { id: 3, type: 'radio', label: '教学质量评价', required: true, options: ['优秀', '良好', '一般', '需要改进'] },
          { id: 4, type: 'checkbox', label: '教学特色（可多选）', required: false, options: ['互动性强', '内容新颖', '案例丰富', '理论联系实际'] },
          { id: 5, type: 'textarea', label: '教学改进建议', required: false },
          { id: 6, type: 'file', label: '教学材料上传', required: false, templateFile: { name: '教学材料模板.docx' } },
          { id: 7, type: 'rating', label: '综合评分', required: true },
          { id: 8, type: 'date', label: '教学周期', required: true },
          { id: 9, type: 'richtext', label: '教学总结', required: false },
          { id: 10, type: 'region', label: '所属地区', required: false },
          { id: 11, type: 'address', label: '通讯地址', required: false },
          { id: 12, type: 'ethnicity', label: '民族', required: false },
          { id: 13, type: 'number', label: '授课课时', required: false },
          { id: 14, type: 'image', label: '教学照片', required: false },
          { id: 15, type: 'divider', label: '补充信息', dividerText: '补充信息' },
          { id: 16, type: 'cascade', label: '所属部门', required: false, options: ['计算机学院 > 软件工程系', '计算机学院 > 网络工程系', '理学院 > 数学系', '理学院 > 物理系'] },
        ]
      };

  const handleFieldChange = (fieldId, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  const handleRegionChange = (fieldId, level, value) => {
    setRegionState(prev => {
      const current = { ...(prev[fieldId] || { province: '', city: '', district: '' }) };
      if (level === 'province') return { ...prev, [fieldId]: { province: value, city: '', district: '' } };
      if (level === 'city') return { ...prev, [fieldId]: { ...current, city: value, district: '' } };
      return { ...prev, [fieldId]: { ...current, district: value } };
    });
    handleFieldChange(fieldId, value);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    // 提交前执行校验规则（来自任务配置的 validations）
    const rules = persistedTask?.basicInfo?.validations || persistedTask?.validations || load('current-form-config', {})?.basicInfo?.validations || [];
    if (rules.length) {
      const errors = runValidations(rules, formData, taskInfo.fields);
      setValidationErrors(errors);
      if (errors.length) {
        toast.error(`有 ${errors.length} 项校验未通过，请检查标红字段`);
        // 滚动到第一个错误字段
        setTimeout(() => {
          const el = document.querySelector('[data-error="true"]');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
        return;
      }
    }
    setIsSubmitting(true);
    setTimeout(() => {
      // 落库：保存提交数据 + 更新任务完成数 + 审计 + 通知创建者
      save('submission-' + taskId, { formData, submittedAt: new Date().toISOString() });
      if (persistedTask) {
        const tasks = load('tasks', []);
        const today = new Date().toISOString().slice(0, 10);
        const updated = tasks.map((t) => {
          if (String(t.id) !== String(taskId)) return t;
          // 标记为已填报，完成数+1（个人任务）
          const completed = Math.min((t.completed || 0) + 1, t.participants || (t.completed || 0) + 1);
          // 同步 filler 状态（若任务有 fillers 列表）
          const fillers = (t.fillers || []).map((f) => (f.name === '当前用户' || f.filled === false ? { ...f, filled: true, fillTime: today } : f));
          return { ...t, fillStatus: 'filled', completed, fillers, submissionStatus: 'submitted', submittedAt: new Date().toISOString() };
        });
        save('tasks', updated);
      }
      logAudit({ module: '任务填报', action: '提交', target: taskInfo.title });
      setIsSubmitting(false);
      toast.success('已提交，等待审核');
      setTimeout(() => window.history.back(), 800);
    }, 600);
  };

  const handleSave = () => {
    save('draft-' + taskId, formData);
    logAudit({ module: '任务填报', action: '保存草稿', target: taskInfo.title });
    toast.success('草稿已保存（已持久化，刷新不丢）');
  };

  // 撤回提交：仅当已提交且审批未结束时可用
  const handleWithdraw = () => {
    if (!persistedTask) { toast.error('任务数据不存在'); return; }
    const tasks = load('tasks', []);
    const updated = tasks.map((t) => {
      if (String(t.id) !== String(taskId)) return t;
      const completed = Math.max(0, (t.completed || 0) - 1);
      const fillers = (t.fillers || []).map((f) => (f.fillTime && f.name === '当前用户' ? { ...f, filled: false, fillTime: undefined } : f));
      return { ...t, fillStatus: 'pending', completed, fillers, submissionStatus: 'draft' };
    });
    save('tasks', updated);
    // 清除提交记录，恢复草稿态
    remove('submission-' + taskId);
    logAudit({ module: '任务填报', action: '撤回', target: taskInfo.title });
    toast.success('已撤回，可继续修改');
    setTimeout(() => window.location.reload(), 600);
  };

  const SUGGESTIONS = {
    1: '张三', 2: '计算机系', 3: '良好', 4: '按期完成',
    5: '本学期按期完成教学与科研任务，建议加强实践教学环节。',
  };
  const handleAISuggest = () => {
    setFormData((prev) => ({ ...prev, ...SUGGESTIONS }));
    toast.success('AI 已根据历史填报数据生成推荐内容，请核对后提交');
  };

  const approvalRecords = [
    { reviewer: '李主任', role: '系主任', comment: '材料基本齐全', suggestion: '请补充科研项目立项证明', time: '2026-06-20 10:30', result: 'reject' },
    { reviewer: '王处长', role: '教务处处长', comment: '补充材料后符合要求，同意通过', suggestion: '', time: '2026-06-21 15:00', result: 'pass' },
  ];

  const historyVersions = [
    { label: 'V3 当前版本', time: '2026-06-21 15:30', status: '审核通过', statusColor: 'bg-emerald-100 text-emerald-700', review: '补充材料后符合要求', editor: '张三' },
    { label: 'V2 修订版', time: '2026-06-20 14:00', status: '退回修改', statusColor: 'bg-red-100 text-red-700', review: '请补充立项证明', editor: '张三' },
    { label: 'V1 初稿', time: '2026-06-18 09:00', status: '已提交', statusColor: 'bg-slate-100 text-slate-600', review: '', editor: '张三' },
  ];

  const renderField = (field) => {
    const value = formData[field.id] || '';
    const hasError = errorFields.has(field.label);
    const fieldError = validationErrors.find((e) => e.field === field.label);
    // 该字段是否为公式计算的目标字段
    const formulaVal = formulaResults[field.label];

    return (
      <div key={field.id} data-error={hasError || undefined} className={`mb-6 rounded-lg p-3 transition-colors ${hasError ? 'bg-red-50 border border-red-300' : ''}`}>
        {field.type !== 'divider' && (
          <label className="block text-sm font-medium text-slate-700 mb-2">
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
            {formulaVal !== undefined && (
              <span className="ml-2 text-xs text-violet-600">（公式自动计算：{formulaVal}）</span>
            )}
          </label>
        )}
        
        {field.type === 'text' && (
          <input
            type="text"
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
            placeholder="请输入..."
          />
        )}
        {field.type === 'textarea' && (
          <textarea
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
            placeholder="请输入..."
          />
        )}
        {field.type === 'select' && (
          <select
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
              <label key={index} className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name={`field-${field.id}`}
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
            {field.options?.map((option, index) => {
              const arr = Array.isArray(value) ? value : [];
              return (
                <label key={index} className="flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    value={option}
                    checked={arr.includes(option)}
                    onChange={(e) => {
                      const newValue = e.target.checked
                        ? [...arr, option]
                        : arr.filter(v => v !== option);
                      handleFieldChange(field.id, newValue);
                    }}
                    className="mr-2"
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
        )}
        {field.type === 'number' && (
          <input
            type="number"
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
            placeholder="请输入数字..."
          />
        )}
        {field.type === 'date' && (
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={typeof value === 'object' ? value.start || '' : ''}
              onChange={(e) => handleFieldChange(field.id, { ...(typeof value === 'object' ? value : {}), start: e.target.value })}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            />
            <span className="text-slate-400 text-sm">至</span>
            <input
              type="date"
              value={typeof value === 'object' ? value.end || '' : ''}
              onChange={(e) => handleFieldChange(field.id, { ...(typeof value === 'object' ? value : {}), end: e.target.value })}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            />
          </div>
        )}
        {field.type === 'rating' && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = (Number(value) || 0) >= star;
                return (
                  <Star
                    key={star}
                    className={`h-8 w-8 cursor-pointer transition-all duration-150 ${
                      filled ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300'
                    } hover:scale-110`}
                    strokeWidth={1.5}
                    onClick={() => handleFieldChange(field.id, star)}
                  />
                );
              })}
            </div>
            <span className="text-lg font-semibold text-slate-700">{value || 0}</span>
            <span className="text-sm text-slate-400">分</span>
          </div>
        )}
        {field.type === 'richtext' && (
          <div className="border border-slate-300 rounded-lg overflow-hidden">
            <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-200 bg-slate-50">
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Bold className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Italic className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Underline className="h-4 w-4" /></button>
              <span className="w-px h-5 bg-slate-300 mx-1" />
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><AlignLeft className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><AlignCenter className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><AlignRight className="h-4 w-4" /></button>
              <span className="w-px h-5 bg-slate-300 mx-1" />
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><List className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Link className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Image className="h-4 w-4" /></button>
            </div>
            <textarea
              value={value}
              onChange={(e) => handleFieldChange(field.id, e.target.value)}
              rows={5}
              placeholder="请输入图文描述内容..."
              className="w-full px-4 py-3 border-0 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y"
              required={field.required}
            />
          </div>
        )}
        {field.type === 'divider' && (
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-sm font-medium text-slate-400 shrink-0">{field.dividerText || field.label}</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>
        )}
        {field.type === 'region' && (
          <div className="grid grid-cols-3 gap-3">
            <select
              value={(regionState[field.id] || {}).province || ''}
              onChange={(e) => handleRegionChange(field.id, 'province', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            >
              <option value="">请选择省</option>
              {Object.keys(REGION_DATA).map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={(regionState[field.id] || {}).city || ''}
              onChange={(e) => handleRegionChange(field.id, 'city', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            >
              <option value="">请选择市</option>
              {getCities((regionState[field.id] || {}).province).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={(regionState[field.id] || {}).district || ''}
              onChange={(e) => handleRegionChange(field.id, 'district', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            >
              <option value="">请选择区</option>
              {getDistricts(
                (regionState[field.id] || {}).province,
                (regionState[field.id] || {}).city
              ).map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        )}
        {field.type === 'address' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <input type="text" placeholder="省" value={typeof value === 'object' ? value.province || '' : ''} onChange={(e) => handleFieldChange(field.id, { ...(typeof value === 'object' ? value : {}), province: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              <input type="text" placeholder="市" value={typeof value === 'object' ? value.city || '' : ''} onChange={(e) => handleFieldChange(field.id, { ...(typeof value === 'object' ? value : {}), city: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              <input type="text" placeholder="区/县" value={typeof value === 'object' ? value.district || '' : ''} onChange={(e) => handleFieldChange(field.id, { ...(typeof value === 'object' ? value : {}), district: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            <input
              type="text"
              placeholder="请输入详细地址（街道、门牌号等）"
              value={typeof value === 'object' ? value.detail || '' : ''}
              onChange={(e) => handleFieldChange(field.id, { ...(typeof value === 'object' ? value : {}), detail: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            />
          </div>
        )}
        {field.type === 'ethnicity' && (
          <select
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          >
            <option value="">请选择民族</option>
            {ETHNICITIES.map(eth => (
              <option key={eth} value={eth}>{eth}</option>
            ))}
          </select>
        )}
        {field.type === 'image' && (
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFieldChange(field.id, e.target.files[0])}
              className="hidden"
              id={`image-${field.id}`}
            />
            <label
              htmlFor={`image-${field.id}`}
              className="cursor-pointer"
            >
              {value ? (
                <div className="space-y-2">
                  <Image className="h-10 w-10 text-blue-500 mx-auto" />
                  <p className="text-sm text-blue-600">{typeof value === 'object' ? value.name : '已选择图片'}</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <Image className="h-10 w-10 text-slate-400 mx-auto" />
                  <p className="text-slate-500">点击上传图片或拖拽图片到此处</p>
                  <p className="text-xs text-slate-400">支持 JPG、PNG 格式</p>
                </div>
              )}
            </label>
          </div>
        )}
        {field.type === 'cascade' && (
          <select
            value={value}
            onChange={(e) => handleFieldChange(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          >
            <option value="">请选择...</option>
            {field.options?.map((option, index) => (
              <option key={index} value={option}>{option}</option>
            ))}
          </select>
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
                  type="button"
                  onClick={() => toast.success(`开始下载模板：${field.templateFile.name}`)}
                  className="inline-flex items-center text-sm text-blue-600 hover:text-blue-700"
                >
                  <Download className="mr-1 h-4 w-4" />
                  下载模板
                </button>
              </div>
            )}
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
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

        {/* 高级字段 */}
        {field.type === 'autoNumber' && (
          <div className="flex items-center gap-2">
            <input
              type="text" value={value} disabled
              placeholder="提交后自动生成"
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg bg-slate-100 text-slate-400 cursor-not-allowed"
            />
            <span className="text-xs text-slate-400">自动生成</span>
          </div>
        )}
        {field.type === 'imageSelect' && (
          <div className="space-y-2">
            <div className="flex gap-2 flex-wrap">
              {['📷', '🏞', '🎨', '🖼'].map((icon, i) => (
                <div key={i} className="border-2 border-dashed border-slate-300 rounded-lg p-4 flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 w-16 h-16 transition-colors">
                  <span className="text-2xl">{icon}</span>
                </div>
              ))}
            </div>
            <input type="file" accept="image/*" onChange={(e) => handleFieldChange(field.id, e.target.files?.[0])} className="hidden" id={`fill-is-${field.id}`} />
            <label htmlFor={`fill-is-${field.id}`} className="inline-block text-xs text-blue-600 cursor-pointer hover:underline">+ 上传图片</label>
          </div>
        )}
        {field.type === 'subForm' && (() => {
          const rows = Array.isArray(value) && value.length > 0 ? value : [{ col1: '', col2: '' }];
          const updateRow = (index, key, val) => {
            const newRows = rows.map((r, i) => i === index ? { ...r, [key]: val } : r);
            handleFieldChange(field.id, newRows);
          };
          const addRow = () => handleFieldChange(field.id, [...rows, { col1: '', col2: '' }]);
          const deleteRow = (index) => {
            if (rows.length <= 1) return;
            handleFieldChange(field.id, rows.filter((_, i) => i !== index));
          };
          return (
            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200">
                <span className="text-xs font-medium text-slate-600">子表单数据</span>
                <button type="button" onClick={addRow} className="text-xs text-blue-600 hover:text-blue-700">+ 添加行</button>
              </div>
              <table className="w-full text-xs">
                <thead><tr className="border-b border-slate-200"><th className="px-3 py-2 text-left text-slate-500 font-medium">字段1</th><th className="px-3 py-2 text-left text-slate-500 font-medium">字段2</th><th className="px-3 py-2 text-left text-slate-500 font-medium">操作</th></tr></thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2"><input type="text" value={row.col1 || ''} onChange={e => updateRow(i, 'col1', e.target.value)} placeholder="请输入" className="w-full px-2 py-1 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none" /></td>
                      <td className="px-3 py-2"><input type="text" value={row.col2 || ''} onChange={e => updateRow(i, 'col2', e.target.value)} placeholder="请输入" className="w-full px-2 py-1 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none" /></td>
                      <td className="px-3 py-2"><button type="button" onClick={() => deleteRow(i)} disabled={rows.length <= 1} className="text-red-400 hover:text-red-600 text-xs disabled:opacity-30 disabled:cursor-not-allowed">删除</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}
        {field.type === 'matrix' && (
          <div className="overflow-x-auto">
            <table className="w-full border border-slate-300 rounded-lg text-xs">
              <thead><tr className="bg-slate-50"><th className="border border-slate-300 px-2 py-1.5 text-slate-500">指标</th><th className="border border-slate-300 px-2 py-1.5 text-slate-500">等级1</th><th className="border border-slate-300 px-2 py-1.5 text-slate-500">等级2</th><th className="border border-slate-300 px-2 py-1.5 text-slate-500">等级3</th></tr></thead>
              <tbody>
                {[1,2,3].map(r => (
                  <tr key={r}><td className="border border-slate-300 px-2 py-1.5 text-slate-600">指标{r}</td>{[1,2,3].map(c => <td key={c} className="border border-slate-300 px-2 py-1.5"><input type="radio" name={`fill-matrix-${field.id}-${r}`} className="h-3 w-3" /></td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {field.type === 'richText' && (
          <div className="border border-slate-300 rounded-lg overflow-hidden">
            <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-200 bg-slate-50">
              <Bold className="h-4 w-4 text-slate-500" /><Italic className="h-4 w-4 text-slate-500" /><Underline className="h-4 w-4 text-slate-500" />
              <span className="w-px h-5 bg-slate-200 mx-1" />
              <AlignLeft className="h-4 w-4 text-slate-500" /><AlignCenter className="h-4 w-4 text-slate-500" /><AlignRight className="h-4 w-4 text-slate-500" />
              <span className="w-px h-5 bg-slate-200 mx-1" />
              <List className="h-4 w-4 text-slate-500" /><Link className="h-4 w-4 text-slate-500" /><Image className="h-4 w-4 text-slate-500" />
            </div>
            <div className="px-4 py-6 text-slate-400 text-sm" contentEditable suppressContentEditableWarning>请输入富文本内容...</div>
          </div>
        )}
        {field.type === 'grid' && (
          <div className="border border-slate-300 rounded-lg p-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="border border-dashed border-slate-300 rounded p-3 text-center text-xs text-slate-400">栅格 1</div>
              <div className="border border-dashed border-slate-300 rounded p-3 text-center text-xs text-slate-400">栅格 2</div>
              <div className="border border-dashed border-slate-300 rounded p-3 text-center text-xs text-slate-400">栅格 3</div>
              <div className="border border-dashed border-slate-300 rounded p-3 text-center text-xs text-slate-400">栅格 4</div>
            </div>
          </div>
        )}
        {field.type === 'tabs' && (() => {
          const tabData = (typeof value === 'object' && value !== null && !Array.isArray(value)) ? value : { activeTab: 0, tabs: [{ label: '标签1', content: '' }, { label: '标签2', content: '' }, { label: '标签3', content: '' }] };
          const tabs = Array.isArray(tabData.tabs) && tabData.tabs.length > 0 ? tabData.tabs : [{ label: '标签1', content: '' }];
          const activeIdx = typeof tabData.activeTab === 'number' && tabData.activeTab < tabs.length ? tabData.activeTab : 0;
          const switchTab = (idx) => handleFieldChange(field.id, { ...tabData, activeTab: idx });
          const updateContent = (content) => {
            const newTabs = tabs.map((t, i) => i === activeIdx ? { ...t, content } : t);
            handleFieldChange(field.id, { ...tabData, activeTab: activeIdx, tabs: newTabs });
          };
          const renameTab = (idx, label) => {
            const newTabs = tabs.map((t, i) => i === idx ? { ...t, label } : t);
            handleFieldChange(field.id, { ...tabData, tabs: newTabs, activeTab: idx });
          };
          const addTab = () => {
            const newIdx = tabs.length;
            handleFieldChange(field.id, { ...tabData, tabs: [...tabs, { label: `标签${newIdx + 1}`, content: '' }], activeTab: newIdx });
          };
          const deleteTab = (idx) => {
            if (tabs.length <= 1) return;
            const newTabs = tabs.filter((_, i) => i !== idx);
            const newActive = activeIdx >= newTabs.length ? newTabs.length - 1 : (activeIdx > idx ? activeIdx - 1 : activeIdx);
            handleFieldChange(field.id, { ...tabData, tabs: newTabs, activeTab: newActive });
          };
          return (
            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="flex items-center border-b border-slate-200 bg-slate-50">
                <div className="flex flex-1 overflow-x-auto">
                  {tabs.map((tab, i) => (
                    <div key={i} className={`group flex items-center shrink-0 cursor-pointer select-none transition-colors ${i === activeIdx ? 'text-blue-600 border-b-2 border-blue-500 bg-white' : 'text-slate-500 hover:text-slate-700 border-b-2 border-transparent'}`}>
                      <input
                        type="text"
                        value={tab.label}
                        onChange={e => renameTab(i, e.target.value)}
                        onClick={e => { e.stopPropagation(); switchTab(i); }}
                        className="w-16 px-2 py-2 text-xs font-medium bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-blue-300 rounded"
                      />
                      {tabs.length > 1 && (
                        <button type="button" onClick={e => { e.stopPropagation(); deleteTab(i); }} className="p-0.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity mr-1">
                          <span className="text-xs">×</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addTab} className="shrink-0 px-2 py-2 text-xs text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors">＋</button>
              </div>
              <textarea value={tabs[activeIdx]?.content || ''} onChange={e => updateContent(e.target.value)} rows={4} placeholder="请输入标签页内容..." className="w-full px-4 py-3 border-0 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y text-sm" />
            </div>
          );
        })()}
        {field.type === 'dataSelect' && (
          <div className="flex items-center gap-2">
            <select
              value={value} onChange={(e) => handleFieldChange(field.id, e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">从数据源选择...</option>
              <option>数据记录1</option>
              <option>数据记录2</option>
              <option>数据记录3</option>
            </select>
            <button type="button" className="px-2 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-xs text-slate-500">刷新</button>
          </div>
        )}
        {field.type === 'dataRef' && (
          <div className="flex items-center gap-2">
            <select
              value={value} onChange={(e) => handleFieldChange(field.id, e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">引用外部数据...</option>
              <option>引用源1</option>
              <option>引用源2</option>
            </select>
            <span className="text-xs text-slate-400">关联引用</span>
          </div>
        )}
        {field.type === 'dataSummary' && (
          <div className="border border-slate-300 rounded-lg p-3 bg-slate-50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-600">数据汇总</span>
              <span className="text-xs text-slate-400">自动计算</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white rounded p-2 border border-slate-200"><div className="text-xs text-slate-400">总计</div><div className="text-sm font-bold text-slate-700">0</div></div>
              <div className="bg-white rounded p-2 border border-slate-200"><div className="text-xs text-slate-400">平均值</div><div className="text-sm font-bold text-slate-700">0</div></div>
              <div className="bg-white rounded p-2 border border-slate-200"><div className="text-xs text-slate-400">最大值</div><div className="text-sm font-bold text-slate-700">0</div></div>
            </div>
          </div>
        )}
        {hasError && fieldError && (
          <p className="mt-2 flex items-center text-xs text-red-600">
            <span className="mr-1">⚠</span>{fieldError.msg}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{taskInfo.title}</h1>
            <p className="text-slate-600 mt-1">{taskInfo.description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <span className="text-sm text-slate-500">截止时间: {taskInfo.deadline}</span>
              <span className="inline-flex items-center rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-700">周期: {taskInfo.cycle}</span>
            </div>
            {taskInfo.notice && (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <span className="font-medium">填报须知：</span>{taskInfo.notice}
              </div>
            )}
            {taskInfo.rules && (
              <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                <span className="font-medium">填报规则：</span>{taskInfo.rules}
              </div>
            )}
          </div>
          <button
            onClick={() => window.history.back()}
            className="flex items-center px-4 py-2 text-slate-600 hover:text-slate-800"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="mb-4 flex items-center justify-end gap-2">
          <button type="button" onClick={() => toast.success('正在导出 Excel 报表')} className="inline-flex items-center rounded-lg bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700">
            <Download className="mr-1 h-4 w-4" />导出 Excel
          </button>
          <button type="button" onClick={() => toast.success('正在导出 PDF 报表')} className="inline-flex items-center rounded-lg bg-red-600 px-3 py-1.5 text-sm text-white hover:bg-red-700">
            <FileText className="mr-1 h-4 w-4" />导出 PDF
          </button>
        </div>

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

        {isExcelTask ? (
          /* Excel 横表/表格任务：渲染 Excel 填报界面 */
          <ExcelFillTable
            task={taskInfo}
            isView={isView}
            onSave={(rows) => {
              save('draft-' + taskId, rows);
              toast.success('草稿已保存');
            }}
            onSubmit={(rows) => {
              save('submission-' + taskId, { rows, submittedAt: new Date().toISOString() });
              logAudit({ module: '任务填报', action: '提交', target: taskInfo.title, detail: `Excel填报，共 ${rows.length} 行` });
              toast.success('已提交，等待审核');
              setTimeout(() => window.history.back(), 800);
            }}
          />
        ) : (
          /* 普通表单任务 */
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 提交状态提示（撤回/重报/已提交待审） */}
            {canWithdraw && (
              <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
                <span className="text-amber-800">📋 当前已提交，等待审批中。审批结束前可撤回修改。</span>
                <button type="button" onClick={handleWithdraw} className="rounded-lg border border-amber-300 bg-white px-3 py-1 text-amber-700 hover:bg-amber-100">撤回</button>
              </div>
            )}
            {canResubmit && (
              <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm">
                <span className="text-red-800">⚠️ 该填报已被驳回，请修改下方内容后重新提交。</span>
              </div>
            )}

            <fieldset disabled={isView || canWithdraw} className="space-y-6">
              {taskInfo.fields.map(renderField)}
            </fieldset>

            {isView ? (
              <div className="flex items-center justify-between pt-6 border-t border-slate-200">
                <p className="text-sm text-slate-500">此为已填报内容，仅供查看</p>
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  返回
                </button>
              </div>
            ) : canWithdraw ? (
              <div className="flex justify-end pt-6 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />返回
                </button>
              </div>
            ) : (
              <div className="flex justify-between pt-6 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleSave}
                  className="flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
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
                  {isSubmitting ? '提交中...' : (canResubmit ? '修改后重新提交' : '提交审核')}
                </button>
              </div>
            )}
          </form>
        )}

        <div className="mt-6">
          <ReviewRecords records={approvalRecords} />
        </div>

        <div className="mt-6">
          <HistoryVersions versions={historyVersions} />
        </div>
      </div>
    </div>
  );
};

export default FormFilling;