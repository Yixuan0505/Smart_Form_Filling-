import React, { useState } from 'react';
import { X, Upload, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CreateTaskModal = ({ isOpen, onClose, onSubmit }) => {
  const navigate = useNavigate();
  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [creator, setCreator] = useState('Admin');
  const [category, setCategory] = useState('教学管理');
  const [deadline, setDeadline] = useState('');
  const [notice, setNotice] = useState('');
  const [rules, setRules] = useState('');
  const [cycle, setCycle] = useState('一次性');
  const [needUpload, setNeedUpload] = useState('no');
  const [selectedTemplate, setSelectedTemplate] = useState('none');
  const [fillType, setFillType] = useState('Form');
  const [dragActive, setDragActive] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // 根据用户选择决定跳转页面
    if (needUpload === 'yes') {
      // 上传文件选择"是"，跳转到Excel设计器
      navigate('/excel-designer');
    } else {
      // 上传文件选择"否"，根据填报形式决定跳转
      if (fillType === 'Form') {
        navigate('/designer');
      } else if (fillType === 'Excel') {
        navigate('/excel-designer');
      }
    }
    
    // 调用原有的提交逻辑
    onSubmit({
      taskName,
      description,
      creator,
      category,
      deadline,
      notice,
      rules,
      cycle,
      needUpload,
      selectedTemplate,
      fillType
    });

    // 重置表单
    setTaskName('');
    setDescription('');
    setCreator('Admin');
    setCategory('教学管理');
    setDeadline('');
    setNotice('');
    setRules('');
    setCycle('一次性');
    setNeedUpload('no');
    setSelectedTemplate('none');
    setFillType('Form');
    onClose();
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    // 处理文件上传逻辑
    console.log('Files dropped:', e.dataTransfer.files);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">创建新任务</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* 任务名称 + 创建人 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                任务名称
              </label>
              <input
                type="text"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="请输入任务名称"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                创建人
              </label>
              <select
                  value={creator}
                  onChange={(e) => setCreator(e.target.value)}
                  disabled
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-100 text-slate-500 cursor-not-allowed"
              >
                <option value="Admin">系统管理员</option>
                <option value="张主任">张主任</option>
                <option value="李老师">李老师</option>
                <option value="王老师">王老师</option>
                <option value="赵老师">赵老师</option>
              </select>
            </div>
          </div>

          {/* 任务描述 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              任务描述
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="请输入任务描述"
            />
          </div>

          {/* 分类 + 截止时间 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                任务分类
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option>教学管理</option>
                <option>科研申报</option>
                <option>人事统计</option>
                <option>财务统计</option>
                <option>安全管理</option>
                <option>其他</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                截止时间
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* 填报周期 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              填报周期
            </label>
            <select
              value={cycle}
              onChange={(e) => setCycle(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option>一次性</option>
              <option>每日</option>
              <option>每周</option>
              <option>每月</option>
              <option>每学期</option>
            </select>
          </div>

          {/* 填报须知 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              填报须知
            </label>
            <textarea
              value={notice}
              onChange={(e) => setNotice(e.target.value)}
              rows={2}
              placeholder="填报注意事项与说明"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* 填报规则提示 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              填报规则提示
            </label>
            <textarea
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              rows={2}
              placeholder="填报校验规则，如必填项、数据格式要求"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* 上传文件单选框 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              上传文件
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="needUpload"
                  value="yes"
                  checked={needUpload === 'yes'}
                  onChange={(e) => setNeedUpload(e.target.value)}
                  className="mr-2"
                />
                是
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="needUpload"
                  value="no"
                  checked={needUpload === 'no'}
                  onChange={(e) => setNeedUpload(e.target.value)}
                  className="mr-2"
                />
                否
              </label>
            </div>
          </div>

          {/* 条件显示区域 */}
          {needUpload === 'yes' ? (
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center ${
                dragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-300'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="h-10 w-10 text-slate-400 mx-auto mb-2" />
              <p className="text-slate-600">拖拽xlsx文件到此处或点击上传xlsx文件</p>
              <input
                type="file"
                className="hidden"
                id="file-upload"
                multiple
              />
              <label
                htmlFor="file-upload"
                className="mt-2 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
              >
                选择文件
              </label>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  选择模版
                </label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="none">不使用模版</option>
                  <option value="research">科研申报模版</option>
                  <option value="finance">财务信息模版</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  填报形式
                </label>
                <select
                  value={fillType}
                  onChange={(e) => setFillType(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Form">表单形式</option>
                  <option value="Excel">表格形式</option>
                </select>
              </div>
            </>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              创建
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
