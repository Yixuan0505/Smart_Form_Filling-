import React, { useState, useMemo } from 'react';
import {
  Database, Search, Filter, Table, BarChart3, Calculator, AlertTriangle,
  FileSpreadsheet, FolderOpen, Star, Clock, TrendingUp, PieChart,
  CheckCircle, XCircle, AlertCircle, Info, Copy, Download, Upload,
  Plus, Trash2, Edit3, Eye, ChevronRight, X, Settings, Zap,
  BookOpen, HelpCircle, Lightbulb, RefreshCw, Layers, Users, Wrench
} from 'lucide-react';
import { toast } from 'sonner';
import { usePersistedState, maskValue, detectMaskType, logAudit } from '@/lib/store';

const MOCK_DATASETS = [
  { id: 1, name: '个人教学工作量统计', type: 'sheet', rows: 128, cols: 12, updated: '2026-07-08', starred: true, category: '教学管理' },
  { id: 2, name: '科研项目经费明细', type: 'sheet', rows: 56, cols: 8, updated: '2026-07-05', starred: true, category: '科研申报' },
  { id: 3, name: '学生成绩分析表', type: 'sheet', rows: 240, cols: 15, updated: '2026-06-28', starred: false, category: '教学管理' },
  { id: 4, name: '年度考核自评表', type: 'form', rows: 1, cols: 25, updated: '2026-06-15', starred: false, category: '人事统计' },
  { id: 5, name: '实验室设备台账', type: 'sheet', rows: 89, cols: 10, updated: '2026-07-01', starred: true, category: '安全管理' },
  { id: 6, name: '会议记录整理', type: 'doc', rows: 0, cols: 0, updated: '2026-07-03', starred: false, category: '其他' },
];

const FORMULA_LIBRARY = [
  { category: '数学运算', items: [
    { name: 'SUM', desc: '求和', syntax: 'SUM(number1, number2, ...)', example: '=SUM(A1:A10)' },
    { name: 'AVERAGE', desc: '平均值', syntax: 'AVERAGE(number1, number2, ...)', example: '=AVERAGE(B2:B20)' },
    { name: 'COUNT', desc: '计数', syntax: 'COUNT(value1, value2, ...)', example: '=COUNT(C:C)' },
    { name: 'MAX', desc: '最大值', syntax: 'MAX(number1, number2, ...)', example: '=MAX(D1:D50)' },
    { name: 'MIN', desc: '最小值', syntax: 'MIN(number1, number2, ...)', example: '=MIN(E:E)' },
    { name: 'ROUND', desc: '四舍五入', syntax: 'ROUND(number, 小数位数)', example: '=ROUND(3.14159, 2)' },
  ]},
  { category: '逻辑判断', items: [
    { name: 'IF', desc: '条件判断', syntax: 'IF(条件, 真值, 假值)', example: '=IF(A1>60, "及格", "不及格")' },
    { name: 'AND', desc: '且', syntax: 'AND(条件1, 条件2, ...)', example: '=AND(A1>60, B1>60)' },
    { name: 'OR', desc: '或', syntax: 'OR(条件1, 条件2, ...)', example: '=OR(A1="是", B1="是")' },
    { name: 'IFS', desc: '多条件判断', syntax: 'IFS(条件1,结果1,条件2,结果2,...)', example: '=IFS(A1>90,"优",A1>80,"良",A1>60,"及格",TRUE,"不及格")' },
  ]},
  { category: '文本处理', items: [
    { name: 'CONCATENATE', desc: '文本连接', syntax: 'CONCATENATE(text1, text2, ...)', example: '=CONCATENATE(A1, B1)' },
    { name: 'LEFT', desc: '左侧截取', syntax: 'LEFT(text, 长度)', example: '=LEFT(A1, 3)' },
    { name: 'RIGHT', desc: '右侧截取', syntax: 'RIGHT(text, 长度)', example: '=RIGHT(A1, 2)' },
    { name: 'LEN', desc: '文本长度', syntax: 'LEN(text)', example: '=LEN(A1)' },
    { name: 'TRIM', desc: '去除空格', syntax: 'TRIM(text)', example: '=TRIM(A1)' },
  ]},
  { category: '日期时间', items: [
    { name: 'TODAY', desc: '今天日期', syntax: 'TODAY()', example: '=TODAY()' },
    { name: 'NOW', desc: '当前时间', syntax: 'NOW()', example: '=NOW()' },
    { name: 'DATEDIF', desc: '日期间隔', syntax: 'DATEDIF(start, end, "Y/M/D")', example: '=DATEDIF(A1, B1, "D")' },
    { name: 'YEAR', desc: '年份', syntax: 'YEAR(date)', example: '=YEAR(A1)' },
  ]},
  { category: '查找引用', items: [
    { name: 'VLOOKUP', desc: '垂直查找', syntax: 'VLOOKUP(查找值, 区域, 返回列, 匹配)', example: '=VLOOKUP(A1, B:C, 2, FALSE)' },
    { name: 'HLOOKUP', desc: '水平查找', syntax: 'HLOOKUP(查找值, 区域, 返回行, 匹配)', example: '=HLOOKUP(A1, 1:3, 2, FALSE)' },
    { name: 'INDEX', desc: '索引取值', syntax: 'INDEX(区域, 行号, 列号)', example: '=INDEX(A:C, 5, 2)' },
    { name: 'MATCH', desc: '匹配位置', syntax: 'MATCH(查找值, 区域, 匹配类型)', example: '=MATCH(A1, B:B, 0)' },
  ]},
  { category: '统计分析', items: [
    { name: 'COUNTIF', desc: '条件计数', syntax: 'COUNTIF(区域, 条件)', example: '=COUNTIF(A:A, ">60")' },
    { name: 'SUMIF', desc: '条件求和', syntax: 'SUMIF(区域, 条件, 求和区域)', example: '=SUMIF(A:A, "数学系", B:B)' },
    { name: 'RANK', desc: '排名', syntax: 'RANK(数值, 区域, 排序方式)', example: '=RANK(A1, A:A, 0)' },
    { name: 'PERCENTILE', desc: '百分位', syntax: 'PERCENTILE(区域, 百分比)', example: '=PERCENTILE(A:A, 0.75)' },
  ]},
];

const ERROR_TEMPLATES = [
  { code: '#DIV/0!', name: '除以零错误', cause: '公式中除数为0或除数单元格为空', solution: '检查除数是否为0，可使用IFERROR包装：=IFERROR(A1/B1, 0)' },
  { code: '#N/A', name: '值不可用', cause: '查找函数找不到匹配值', solution: '确认查找值存在，或使用IFERROR处理：=IFERROR(VLOOKUP(...), "无")' },
  { code: '#NAME?', name: '名称错误', cause: '函数名拼写错误或引用了不存在的名称', solution: '检查函数名称拼写，确认定义的名称存在' },
  { code: '#NULL!', name: '空值错误', cause: '两个区域没有交集使用了交集运算符', solution: '检查区域引用是否正确，使用正确的引用运算符' },
  { code: '#NUM!', name: '数字错误', cause: '公式中数字参数无效', solution: '检查函数参数是否在有效范围内' },
  { code: '#REF!', name: '引用错误', cause: '公式引用了已删除的单元格或工作表', solution: '恢复被删除的引用，或修改公式中的引用' },
  { code: '#VALUE!', name: '值类型错误', cause: '参数类型与函数要求不匹配', solution: '检查参数数据类型，使用TEXT/VALUE等转换函数' },
  { code: '####', name: '列宽不足', cause: '单元格内容太长显示不下', solution: '增加列宽，或调整单元格格式自动换行' },
];

const SAMPLE_DATA = [
  { id: 1, name: '张三', dept: '计算机系', score: 92, hours: 128, papers: 5, projects: 3, phone: '13812345678', idcard: '110101199001011234', email: 'zhangsan@example.com' },
  { id: 2, name: '李四', dept: '数学系', score: 85, hours: 96, papers: 3, projects: 2, phone: '13987654321', idcard: '110102199202022345', email: 'lisi@example.com' },
  { id: 3, name: '王五', dept: '物理系', score: 78, hours: 110, papers: 2, projects: 1, phone: '13700001111', idcard: '110103199303033456', email: 'wangwu@example.com' },
  { id: 4, name: '赵六', dept: '化学系', score: 88, hours: 105, papers: 4, projects: 2, phone: '13622223333', idcard: '110104199404044567', email: 'zhaoliu@example.com' },
  { id: 5, name: '钱七', dept: '生物系', score: 95, hours: 140, papers: 6, projects: 4, phone: '13533334444', idcard: '110105199505055678', email: 'qianqi@example.com' },
  { id: 6, name: '孙八', dept: '外语系', score: 82, hours: 88, papers: 2, projects: 1, phone: '13444445555', idcard: '110106199606066789', email: 'sunba@example.com' },
  { id: 7, name: '周九', dept: '计算机系', score: 90, hours: 115, papers: 4, projects: 3, phone: '13355556666', idcard: '110107199707077890', email: 'zhoujiu@example.com' },
  { id: 8, name: '吴十', dept: '中文系', score: 75, hours: 80, papers: 1, projects: 1, phone: '13266667777', idcard: '110108199808088901', email: 'wushi@example.com' },
];

const PersonalDataCenter = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [starredFilter, setStarredFilter] = useState('all');
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [formulaSearch, setFormulaSearch] = useState('');
  const [formulaCategory, setFormulaCategory] = useState('all');
  const [showFormulaDetail, setShowFormulaDetail] = useState(null);
  const [queryInput, setQueryInput] = useState('');
  const [queryResults, setQueryResults] = useState(SAMPLE_DATA);
  const [queryFilters, setQueryFilters] = useState({ dept: 'all', minScore: '' });
  // 脱敏开关：默认开启，对敏感字段自动掩码展示
  const [maskEnabled, setMaskEnabled] = usePersistedState('pdc-mask-enabled', true);
  // 自定义脱敏字段映射（字段名 -> 类型），默认按 detectMaskType 自动识别
  const [customMaskFields, setCustomMaskFields] = usePersistedState('pdc-mask-fields', {});

  // 对单条数据应用脱敏
  const applyMask = (row) => {
    if (!maskEnabled) return row;
    const out = { ...row };
    Object.keys(out).forEach((k) => {
      const type = customMaskFields[k] || detectMaskType(k);
      if (type) out[k] = maskValue(out[k], type);
    });
    return out;
  };
  const [verifyData, setVerifyData] = useState([
    { row: 2, col: 'B', value: '85.5x', issue: '包含非数字字符', level: 'error', suggestion: '移除字母x，修正为 85.5' },
    { row: 5, col: 'C', value: '', issue: '必填项为空', level: 'warning', suggestion: '补充缺失的数据' },
    { row: 8, col: 'A', value: '2026/13/01', issue: '日期格式错误（月份超出范围）', level: 'error', suggestion: '修正为有效日期，如 2026/01/13' },
    { row: 12, col: 'D', value: '=SUM(B1:B10)', issue: '引用越界（B10不存在）', level: 'error', suggestion: '修正引用范围，如 =SUM(B1:B8)' },
    { row: 15, col: 'E', value: '9999', issue: '数值异常（超出正常范围0-100）', level: 'warning', suggestion: '确认数据是否正确' },
    { row: 20, col: 'F', value: '=VLOOKUP(A1,X:Y,5)', issue: '引用列不存在', level: 'error', suggestion: '检查目标区域是否正确' },
  ]);

  const stats = {
    totalDatasets: MOCK_DATASETS.length,
    totalRows: MOCK_DATASETS.reduce((s, d) => s + d.rows, 0),
    starredCount: MOCK_DATASETS.filter(d => d.starred).length,
    usedSpace: '256 MB',
  };

  const filteredDatasets = MOCK_DATASETS.filter(d => {
    const kw = searchTerm.trim().toLowerCase();
    const matchSearch = !kw || d.name.toLowerCase().includes(kw) || d.category.toLowerCase().includes(kw);
    const matchStar = starredFilter === 'all' || (starredFilter === 'starred' && d.starred);
    return matchSearch && matchStar;
  });

  const filteredFormulas = useMemo(() => {
    const kw = formulaSearch.trim().toLowerCase();
    return FORMULA_LIBRARY.map(cat => ({
      ...cat,
      items: cat.items.filter(f =>
        (formulaCategory === 'all' || cat.category === formulaCategory) &&
        (!kw || f.name.toLowerCase().includes(kw) || f.desc.toLowerCase().includes(kw))
      )
    })).filter(cat => formulaCategory === 'all' || cat.category === formulaCategory);
  }, [formulaSearch, formulaCategory]);

  const applyQuery = () => {
    let result = [...SAMPLE_DATA];
    if (queryFilters.dept !== 'all') {
      result = result.filter(r => r.dept === queryFilters.dept);
    }
    if (queryFilters.minScore) {
      result = result.filter(r => r.score >= Number(queryFilters.minScore));
    }
    setQueryResults(result);
    toast.success(`查询完成，共 ${result.length} 条结果`);
  };

  const runVerify = () => {
    toast.success('数据校验完成，发现 6 个问题（4 个错误 / 2 个警告）');
  };

  const fixIssue = (idx) => {
    setVerifyData(prev => prev.filter((_, i) => i !== idx));
    toast.success('已自动修复该问题');
  };

  const TABS = [
    { key: 'overview', label: '数据概览', icon: Database },
    { key: 'datasets', label: '我的数据集', icon: FolderOpen },
    { key: 'query', label: '查询分析', icon: Search },
    { key: 'formula', label: '公式参考', icon: Calculator },
    { key: 'verify', label: '纠错工具', icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">个人数据中心</h1>
          <p className="text-slate-600 mt-1">个性化数据管理空间 · 查询分析 · 公式参考 · 纠错工具</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          <button onClick={() => toast.success('打开上传面板')} className="inline-flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50">
            <Upload className="h-4 w-4 mr-2" />上传数据
          </button>
          <button onClick={() => toast.success('创建新数据集')} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />新建数据集
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="flex border-b border-slate-200 px-6 overflow-x-auto">
          {TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.key ? 'border-blue-500 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: '数据集总数', value: stats.totalDatasets, icon: Database, color: 'bg-blue-500', trend: '+3' },
                  { label: '数据行数', value: stats.totalRows.toLocaleString(), icon: Table, color: 'bg-emerald-500', trend: '+128' },
                  { label: '收藏数', value: stats.starredCount, icon: Star, color: 'bg-amber-500', trend: '+1' },
                  { label: '已用空间', value: stats.usedSpace, icon: Layers, color: 'bg-purple-500', trend: '20%' },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="bg-white rounded-lg border border-slate-100 p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-500">{item.label}</p>
                          <p className="text-2xl font-bold text-slate-900 mt-1">{item.value}</p>
                          <p className="text-xs text-emerald-600 mt-1">↑ {item.trend} 本月</p>
                        </div>
                        <div className={`${item.color} p-3 rounded-lg`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg border border-slate-100 p-5 shadow-sm">
                  <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Star className="h-5 w-5 text-amber-500" />
                    收藏的数据集
                  </h3>
                  <div className="space-y-2">
                    {MOCK_DATASETS.filter(d => d.starred).map(d => (
                      <div
                        key={d.id}
                        onClick={() => setSelectedDataset(d)}
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
                            <FileSpreadsheet className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-slate-900">{d.name}</div>
                            <div className="text-xs text-slate-500">{d.category} · {d.rows}行 × {d.cols}列</div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-slate-100 p-5 shadow-sm">
                  <h3 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5 text-blue-500" />
                    最近访问
                  </h3>
                  <div className="space-y-2">
                    {MOCK_DATASETS.slice(0, 5).map(d => (
                      <div
                        key={d.id}
                        onClick={() => setSelectedDataset(d)}
                        className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                            <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-slate-900">{d.name}</div>
                            <div className="text-xs text-slate-500">更新于 {d.updated}</div>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-400" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>


            </div>
          )}

          {activeTab === 'datasets' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="flex-1 relative max-w-3xl">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="搜索数据集..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={starredFilter}
                    onChange={e => setStarredFilter(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="all">全部</option>
                    <option value="starred">仅收藏</option>
                  </select>
                </div>
                <button onClick={() => toast.success('打开高级筛选')} className="inline-flex items-center px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50">
                  <Filter className="h-4 w-4 mr-1" />筛选
                </button>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase">名称</th>
                      <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase">类型</th>
                      <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase">分类</th>
                      <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase">规模</th>
                      <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase">更新时间</th>
                      <th className="text-right px-5 py-3 text-xs font-medium text-slate-500 uppercase">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDatasets.map(d => (
                      <tr key={d.id} className="hover:bg-slate-50">
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded bg-emerald-50 flex items-center justify-center">
                              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                            </div>
                            <span className="text-sm font-medium text-slate-900">{d.name}</span>
                            {d.starred && <Star className="h-4 w-4 text-amber-500 fill-amber-500" />}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-sm text-slate-600">
                          {d.type === 'sheet' ? '表格' : d.type === 'form' ? '表单' : '文档'}
                        </td>
                        <td className="px-5 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-blue-50 text-blue-700">{d.category}</span>
                        </td>
                        <td className="px-5 py-3 text-sm text-slate-600">
                          {d.rows > 0 ? `${d.rows} 行 × ${d.cols} 列` : '-'}
                        </td>
                        <td className="px-5 py-3 text-sm text-slate-500">{d.updated}</td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => toast.success('查看数据')} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded" title="查看">
                              <Eye className="h-4 w-4" />
                            </button>
                            <button onClick={() => toast.success('编辑数据')} className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded" title="编辑">
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button onClick={() => toast.success('已复制')} className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded" title="复制">
                              <Copy className="h-4 w-4" />
                            </button>
                            <button onClick={() => toast.success('下载中...')} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded" title="下载">
                              <Download className="h-4 w-4" />
                            </button>
                            <button onClick={() => toast.success('已删除')} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded" title="删除">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredDatasets.length === 0 && (
                  <div className="py-12 text-center text-slate-500">
                    <Database className="h-10 w-10 mx-auto mb-3 text-slate-300" />
                    <p className="text-sm">没有找到匹配的数据集</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'query' && (
            <div className="space-y-6">
              <div className="bg-slate-50 rounded-lg p-5 border border-slate-200">
                <h3 className="text-sm font-medium text-slate-900 mb-3 flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  查询条件
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">部门</label>
                    <select
                      value={queryFilters.dept}
                      onChange={e => setQueryFilters(prev => ({ ...prev, dept: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    >
                      <option value="all">全部部门</option>
                      <option>计算机系</option>
                      <option>数学系</option>
                      <option>物理系</option>
                      <option>化学系</option>
                      <option>生物系</option>
                      <option>外语系</option>
                      <option>中文系</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">最低评分</label>
                    <input
                      type="number"
                      value={queryFilters.minScore}
                      onChange={e => setQueryFilters(prev => ({ ...prev, minScore: e.target.value }))}
                      placeholder="如：80"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">关键词</label>
                    <input
                      type="text"
                      value={queryInput}
                      onChange={e => setQueryInput(e.target.value)}
                      placeholder="搜索姓名等"
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                  <div className="flex items-end gap-2">
                    <button onClick={applyQuery} className="flex-1 inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
                      <Search className="h-4 w-4 mr-1.5" />查询
                    </button>
                    <button onClick={() => toast.success('已重置')} className="px-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50">
                      重置
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-medium text-slate-900">查询结果</h3>
                    <span className="text-xs text-slate-500">共 {queryResults.length} 条</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toast.success('统计分析已生成')} className="inline-flex items-center px-3 py-1.5 text-xs bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100">
                      <BarChart3 className="h-3.5 w-3.5 mr-1" />统计分析
                    </button>
                    <button onClick={() => toast.success('生成数据透视表')} className="inline-flex items-center px-3 py-1.5 text-xs bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100">
                      <PieChart className="h-3.5 w-3.5 mr-1" />数据透视
                    </button>
                    <button onClick={() => toast.success('导出中...')} className="inline-flex items-center px-3 py-1.5 text-xs border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50">
                      <Download className="h-3.5 w-3.5 mr-1" />导出
                    </button>
                    <label className={`inline-flex items-center px-3 py-1.5 text-xs rounded-lg cursor-pointer ${maskEnabled ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'border border-slate-300 text-slate-500'}`} title="对手机号/证件号/邮箱等敏感字段自动掩码">
                      <input type="checkbox" checked={maskEnabled} onChange={(e) => { setMaskEnabled(e.target.checked); logAudit({ module: '个人数据中心', action: '切换脱敏', target: e.target.checked ? '开启' : '关闭' }); }} className="mr-1.5" />
                      {maskEnabled ? <Eye className="h-3.5 w-3.5 mr-1" /> : <Eye className="h-3.5 w-3.5 mr-1" />}
                      脱敏{maskEnabled ? '已开启' : '已关闭'}
                    </label>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500">姓名</th>
                        <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500">部门</th>
                        <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500">联系方式</th>
                        <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500">评分</th>
                        <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500">工作量(h)</th>
                        <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500">论文数</th>
                        <th className="text-left px-5 py-2.5 text-xs font-medium text-slate-500">项目数</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {queryResults.map(row => {
                        const m = applyMask(row);
                        return (
                        <tr key={row.id} className="hover:bg-blue-50/40">
                          <td className="px-5 py-2.5 text-sm font-medium text-slate-900">{m.name}</td>
                          <td className="px-5 py-2.5 text-sm text-slate-600">{m.dept}</td>
                          <td className="px-5 py-2.5 text-sm text-slate-500 font-mono">{m.phone}</td>
                          <td className="px-5 py-2.5">
                            <span className={`text-sm font-medium ${row.score >= 90 ? 'text-emerald-600' : row.score >= 80 ? 'text-blue-600' : row.score >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
                              {row.score}
                            </span>
                          </td>
                          <td className="px-5 py-2.5 text-sm text-slate-600">{row.hours}</td>
                          <td className="px-5 py-2.5 text-sm text-slate-600">{row.papers}</td>
                          <td className="px-5 py-2.5 text-sm text-slate-600">{row.projects}</td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: '平均评分', value: (queryResults.reduce((s, r) => s + r.score, 0) / (queryResults.length || 1)).toFixed(1), icon: BarChart3, color: 'text-blue-600 bg-blue-50' },
                  { label: '总工作量', value: queryResults.reduce((s, r) => s + r.hours, 0) + ' h', icon: Clock, color: 'text-emerald-600 bg-emerald-50' },
                  { label: '人均论文', value: (queryResults.reduce((s, r) => s + r.papers, 0) / (queryResults.length || 1)).toFixed(1), icon: TrendingUp, color: 'text-purple-600 bg-purple-50' },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className="bg-white rounded-lg border border-slate-200 p-4 flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">{item.label}</p>
                        <p className="text-xl font-bold text-slate-900">{item.value}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'formula' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="flex-1 relative max-w-3xl">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="搜索公式名称或功能..."
                      value={formulaSearch}
                      onChange={e => setFormulaSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <select
                    value={formulaCategory}
                    onChange={e => setFormulaCategory(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    <option value="all">全部分类</option>
                    {FORMULA_LIBRARY.map(c => (
                      <option key={c.category}>{c.category}</option>
                    ))}
                  </select>
                </div>
                <button onClick={() => toast.success('已打开公式助手')} className="inline-flex items-center px-3 py-2 bg-purple-50 text-purple-700 rounded-lg text-sm hover:bg-purple-100">
                  <HelpCircle className="h-4 w-4 mr-1.5" />公式助手
                </button>
              </div>

              <div className="space-y-6">
                {filteredFormulas.map(cat => (
                  cat.items.length > 0 && (
                    <div key={cat.category}>
                      <h3 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                        <Calculator className="h-4 w-4 text-blue-500" />
                        {cat.category}
                        <span className="text-xs font-normal text-slate-500">({cat.items.length})</span>
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {cat.items.map(f => (
                          <div
                            key={f.name}
                            onClick={() => setShowFormulaDetail(f)}
                            className="bg-white border border-slate-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm cursor-pointer transition-all"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <code className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{f.name}</code>
                              <Copy className="h-4 w-4 text-slate-400 hover:text-blue-500" onClick={e => {
                                e.stopPropagation();
                                navigator.clipboard?.writeText(f.example);
                                toast.success('公式已复制');
                              }} />
                            </div>
                            <p className="text-sm text-slate-700 font-medium mb-1">{f.desc}</p>
                            <p className="text-xs text-slate-500 font-mono bg-slate-50 px-2 py-1 rounded truncate">{f.example}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                ))}
              </div>

              {showFormulaDetail && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowFormulaDetail(null)}>
                  <div className="w-full max-w-3xl bg-white rounded-xl shadow-2xl" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Calculator className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-slate-900">{showFormulaDetail.name}</h3>
                          <p className="text-sm text-slate-500">{showFormulaDetail.desc}</p>
                        </div>
                      </div>
                      <button onClick={() => setShowFormulaDetail(null)} className="text-slate-400 hover:text-slate-600">
                        <X className="h-5 w-5" />
                      </button>
                    </div>
                    <div className="p-6 space-y-4">
                      <div>
                        <p className="text-xs text-slate-500 mb-1.5">语法</p>
                        <code className="block text-sm bg-slate-50 px-3 py-2 rounded-lg font-mono text-slate-800">{showFormulaDetail.syntax}</code>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1.5">示例</p>
                        <div className="flex items-center gap-2">
                          <code className="flex-1 text-sm bg-blue-50 px-3 py-2 rounded-lg font-mono text-blue-800">{showFormulaDetail.example}</code>
                          <button onClick={() => {
                            navigator.clipboard?.writeText(showFormulaDetail.example);
                            toast.success('已复制');
                          }} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                        <p className="text-xs font-medium text-amber-800 flex items-center gap-1.5">
                          <Lightbulb className="h-3.5 w-3.5" />使用提示
                        </p>
                        <p className="text-xs text-amber-700 mt-1">
                          在Excel中使用等号开头输入公式，参数之间用逗号分隔。单元格引用可以是单个单元格或区域。
                        </p>
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-xl">
                      <button onClick={() => setShowFormulaDetail(null)} className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-sm hover:bg-slate-100">关闭</button>
                      <button onClick={() => toast.success('已收藏该公式')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">收藏公式</button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'verify' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg p-5 border border-amber-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                      <AlertTriangle className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">数据纠错工具</h3>
                      <p className="text-sm text-slate-600 mt-1">自动检测数据中的错误、异常和格式问题，提供修复建议</p>
                    </div>
                  </div>
                  <button onClick={runVerify} className="shrink-0 inline-flex items-center px-4 py-2 bg-amber-500 text-white rounded-lg text-sm hover:bg-amber-600">
                    <RefreshCw className="h-4 w-4 mr-2" />重新校验
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  { label: '错误', count: verifyData.filter(v => v.level === 'error').length, color: 'text-red-600 bg-red-50', icon: XCircle },
                  { label: '警告', count: verifyData.filter(v => v.level === 'warning').length, color: 'text-amber-600 bg-amber-50', icon: AlertCircle },
                  { label: '已修复', count: 0, color: 'text-emerald-600 bg-emerald-50', icon: CheckCircle },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <div key={i} className={`rounded-lg p-4 border ${item.level === 'error' ? 'border-red-200' : item.level === 'warning' ? 'border-amber-200' : 'border-green-200'} bg-white`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-500">{item.label}</p>
                          <p className="text-2xl font-bold text-slate-900 mt-1">{item.count}</p>
                        </div>
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.color}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
                  <h3 className="text-sm font-medium text-slate-900">问题列表</h3>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toast.success('已修复所有可自动修复的问题')} className="inline-flex items-center px-3 py-1.5 text-xs bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100">
                      <Wrench className="h-3.5 w-3.5 mr-1" />一键修复
                    </button>
                    <button onClick={() => toast.success('已导出校验报告')} className="inline-flex items-center px-3 py-1.5 text-xs border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50">
                      <Download className="h-3.5 w-3.5 mr-1" />导出报告
                    </button>
                  </div>
                </div>
                <div className="divide-y divide-slate-100">
                  {verifyData.map((issue, idx) => (
                    <div key={idx} className="px-5 py-4 hover:bg-slate-50">
                      <div className="flex items-start gap-3">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          issue.level === 'error' ? 'bg-red-100' : 'bg-amber-100'
                        }`}>
                          {issue.level === 'error' ? (
                            <XCircle className="h-4 w-4 text-red-600" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-amber-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs px-2 py-0.5 rounded font-medium ${
                              issue.level === 'error' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                            }`}>
                              {issue.level === 'error' ? '错误' : '警告'}
                            </span>
                            <span className="text-xs text-slate-500">第 {issue.row} 行 · 第 {issue.col} 列</span>
                            <code className="text-xs bg-slate-100 px-2 py-0.5 rounded font-mono text-slate-700 truncate max-w-[200px]">{issue.value}</code>
                          </div>
                          <p className="text-sm text-slate-700 font-medium">{issue.issue}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            <span className="text-emerald-600">💡 建议：</span>{issue.suggestion}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button onClick={() => fixIssue(idx)} className="px-3 py-1.5 text-xs bg-blue-50 text-blue-700 rounded hover:bg-blue-100">
                            自动修复
                          </button>
                          <button onClick={() => toast.success('已忽略')} className="px-3 py-1.5 text-xs text-slate-500 hover:bg-slate-100 rounded">
                            忽略
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {verifyData.length === 0 && (
                  <div className="py-12 text-center">
                    <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-3" />
                    <p className="text-sm text-slate-600 font-medium">数据校验通过</p>
                    <p className="text-xs text-slate-400 mt-1">未发现数据问题</p>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
                <div className="px-5 py-3 border-b border-slate-200">
                  <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-blue-500" />
                    常见错误速查
                  </h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4">
                  {ERROR_TEMPLATES.map(err => (
                    <div key={err.code} className="p-3 border border-slate-100 rounded-lg hover:border-blue-200 hover:bg-blue-50/30 transition-colors">
                      <div className="flex items-center gap-2 mb-1">
                        <code className="text-xs font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded">{err.code}</code>
                        <span className="text-sm font-medium text-slate-800">{err.name}</span>
                      </div>
                      <p className="text-xs text-slate-500 mb-1"><span className="text-slate-700">原因：</span>{err.cause}</p>
                      <p className="text-xs text-emerald-700"><span className="text-emerald-800 font-medium">解决：</span>{err.solution}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PersonalDataCenter;
