import { Save, Eye, Upload, Table, Grid, FileSpreadsheet, Plus, Download, Settings, ArrowLeft, LayoutTemplate } from 'lucide-react';
import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import ApprovalConfigContent from '../components/ApprovalConfigContent';
import FillUserConfigContent from '../components/FillUserConfigContent';
import LogicConfigContent from '../components/LogicConfigContent';
import BasicInfo from '../components/BasicInfo';
import ExcelPicker from '../components/ExcelPicker';
const ExcelDesigner = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const mode = searchParams.get('mode');
  const fromTemplate = searchParams.get('from') === 'template';
  const modeLabel = mode === 'horizontal' ? 'Excel横表' : mode === 'table' ? 'Excel表格' : 'Excel';

  const [excelData, setExcelData] = useState({
    title: `新建${modeLabel}模板`,
    description: 'Excel模板描述',
    sheets: [
      {
        id: 1,
        name: 'Sheet1',
        rows: 10,
        cols: 5,
        data: Array(10).fill().map(() => Array(5).fill(''))
      }
    ],
    currentSheet: 1
  });
  
  const [selectedCell, setSelectedCell] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [basicInfo, setBasicInfo] = useState({
    name: `新建${modeLabel}模板`,
    desc: '',
    deadline: '',
    category: '教学管理',
    notice: '',
    rules: '',
  });
  const [showPicker, setShowPicker] = useState(false);

  // 从模板/历史导入 Excel 表格（导入后可继续修改）
  const applyExcelTemplate = ({ name, sheets }) => {
    setExcelData((prev) => ({ ...prev, sheets, currentSheet: sheets[0]?.id || 1 }));
    setBasicInfo((prev) => ({ ...prev, name: name || prev.name }));
  };

  const currentSheet = excelData.sheets.find(sheet => sheet.id === excelData.currentSheet);

  const updateCell = (row, col, value) => {
    setExcelData(prev => ({
      ...prev,
      sheets: prev.sheets.map(sheet => 
        sheet.id === currentSheet.id 
          ? {
              ...sheet,
              data: sheet.data.map((r, rowIndex) => 
                rowIndex === row 
                  ? r.map((c, colIndex) => colIndex === col ? value : c)
                  : r
              )
            }
          : sheet
      )
    }));
  };

  const addSheet = () => {
    const newSheet = {
      id: Date.now(),
      name: `Sheet${excelData.sheets.length + 1}`,
      rows: 10,
      cols: 5,
      data: Array(10).fill().map(() => Array(5).fill(''))
    };
    
    setExcelData(prev => ({
      ...prev,
      sheets: [...prev.sheets, newSheet]
    }));
  };

  const switchSheet = (sheetId) => {
    setExcelData(prev => ({
      ...prev,
      currentSheet: sheetId
    }));
  };

  const renderCell = (row, col) => {
    const value = currentSheet.data[row][col] || '';
    const isSelected = selectedCell?.row === row && selectedCell?.col === col;
    
    return (
      <td
        key={col}
        className={`border border-gray-300 p-2 min-w-[100px] h-8 ${
          isSelected ? 'bg-blue-100 border-blue-500' : 'bg-white'
        }`}
        onClick={() => setSelectedCell({ row, col })}
      >
        <input
          type="text"
          value={value}
          onChange={(e) => updateCell(row, col, e.target.value)}
          className="w-full h-full border-none outline-none bg-transparent"
          onClick={(e) => e.stopPropagation()}
        />
      </td>
    );
  };

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {mode ? `${modeLabel}填报` : 'Excel设计器'}
          </h1>
          <p className="text-gray-600 mt-1">设计{modeLabel}格式的填报模板</p>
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
          {!fromTemplate && (
            <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Download className="h-4 w-4 mr-2" />
              导出Excel
            </button>
          )}
          <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Save className="h-4 w-4 mr-2" />
            保存模板
          </button>
        </div>
      </div>

      {/* 标签页切换 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('basic')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'basic'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            基础信息
          </button>
          <button
            onClick={() => setActiveTab('design')}
            className={`px-6 py-3 text-sm font-medium border-b-2 ${
              activeTab === 'design'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Excel设计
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

      {activeTab === 'basic' && <BasicInfo info={basicInfo} onChange={setBasicInfo} />}

      {activeTab === 'design' && (
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
          <span className="text-sm text-blue-800">可从已有模板或历史任务快速导入表格，导入后可继续修改单元格</span>
          <button
            onClick={() => setShowPicker(true)}
            className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <LayoutTemplate className="mr-1 h-4 w-4" />
            从模板/历史选择
          </button>
        </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 工具栏 */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">工具栏</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
                <Table className="h-5 w-5 text-gray-500 mr-3" />
                <span className="text-sm font-medium">插入表格</span>
              </button>
              <button className="w-full flex items-center p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
                <Grid className="h-5 w-5 text-gray-500 mr-3" />
                <span className="text-sm font-medium">合并单元格</span>
              </button>
              <button className="w-full flex items-center p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50">
                <FileSpreadsheet className="h-5 w-5 text-gray-500 mr-3" />
                <span className="text-sm font-medium">导入Excel</span>
              </button>
            </div>
          </div>

          {/* 属性面板 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Settings className="h-5 w-5 mr-2" />
              单元格属性
            </h3>
            {selectedCell ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    单元格位置
                  </label>
                  <input
                    type="text"
                    value={`${String.fromCharCode(65 + selectedCell.col)}${selectedCell.row + 1}`}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    数据类型
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="text">文本</option>
                    <option value="number">数字</option>
                    <option value="date">日期</option>
                    <option value="formula">公式</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    验证规则
                  </label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option value="none">无</option>
                    <option value="required">必填</option>
                    <option value="email">邮箱</option>
                    <option value="phone">手机号</option>
                  </select>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">请选择一个单元格来编辑属性</p>
            )}
          </div>
        </div>

        {/* Excel表格区域 */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {/* 工作表标签 */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                {excelData.sheets.map((sheet) => (
                  <button
                    key={sheet.id}
                    onClick={() => switchSheet(sheet.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-t-lg border-b-2 ${
                      sheet.id === currentSheet.id
                        ? 'bg-blue-50 text-blue-700 border-blue-500'
                        : 'text-gray-600 hover:text-gray-900 border-transparent'
                    }`}
                  >
                    {sheet.name}
                  </button>
                ))}
                <button
                  onClick={addSheet}
                  className="p-2 text-gray-400 hover:text-gray-600 border border-gray-300 rounded-lg"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Excel表格 */}
            <div className="overflow-auto border border-gray-300 rounded-lg">
              <table className="min-w-full">
                <thead>
                  <tr>
                    <th className="border border-gray-300 p-2 bg-gray-50 w-8"></th>
                    {Array.from({ length: currentSheet.cols }, (_, col) => (
                      <th key={col} className="border border-gray-300 p-2 bg-gray-50 text-center font-medium">
                        {String.fromCharCode(65 + col)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: currentSheet.rows }, (_, row) => (
                    <tr key={row}>
                      <th className="border border-gray-300 p-2 bg-gray-50 text-center font-medium">
                        {row + 1}
                      </th>
                      {Array.from({ length: currentSheet.cols }, (_, col) => renderCell(row, col))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      </div>
      )}

      {activeTab === 'users' && <FillUserConfigContent />}

      {activeTab === 'approval' && <ApprovalConfigContent />}

      {activeTab === 'logic' && <LogicConfigContent />}

      {showPicker && (
        <ExcelPicker onApply={applyExcelTemplate} onClose={() => setShowPicker(false)} />
      )}
    </div>
  );
};

export default ExcelDesigner;
