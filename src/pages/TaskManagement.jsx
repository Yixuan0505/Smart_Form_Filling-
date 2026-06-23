import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../components/ui/dropdown-menu';
import { Plus, Search, FileText, Table, Grid } from 'lucide-react';
import { toast } from 'sonner';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';

// 新建任务的三种填报格式
const TASK_FORMATS = [
  { key: 'form', label: '表单填报', to: '/designer', Icon: FileText },
  { key: 'horizontal', label: 'Excel横表填报', to: '/excel-designer?mode=horizontal', Icon: Table },
  { key: 'table', label: 'Excel表格填报', to: '/excel-designer?mode=table', Icon: Grid },
];

const CreateTaskMenu = ({ label = '创建新任务' }) => {
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          {label}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {TASK_FORMATS.map(({ key, label: itemLabel, to, Icon }) => (
          <DropdownMenuItem key={key} onClick={() => navigate(to)}>
            <Icon className="mr-2 h-4 w-4" />
            <span>{itemLabel}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// 以本周一为基准生成日期字符串，保证「本周」筛选始终有数据
const buildDate = () => {
  const today = new Date();
  const dow = today.getDay() || 7; // 周日=0 → 7
  const monday = new Date(today);
  monday.setDate(today.getDate() - dow + 1);
  return (offset) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
};

// 判断日期是否在指定周期内（本周 / 本月 / 全部）
const isInPeriod = (dateStr, period) => {
  if (period === 'all') return true;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  if (period === 'thisWeek') {
    const dow = now.getDay() || 7;
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(now.getDate() - dow + 1);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);
    return d >= monday && d <= sunday;
  }
  if (period === 'thisMonth') {
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }
  return true;
};

const TABS = [
  { key: 'assigned', label: '我需填报' },
  { key: 'mine', label: '我创建的' },
  { key: 'approval', label: '我审批' },
  { key: 'all', label: '全部' },
];

const TIME_FILTERS = [
  { value: 'thisWeek', label: '本周' },
  { value: 'thisMonth', label: '本月' },
  { value: 'all', label: '全部时间' },
];

const TaskManagement = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('assigned');
  const [timeFilter, setTimeFilter] = useState('thisWeek');

  const relDay = buildDate();

  // mock 任务：createdByMe 我创建的；assignedToMe 我需填报；fillStatus 我的填报状态
  const [tasks, setTasks] = useState([
    { id: 1, title: '2026春季学期教学评估', description: '收集教师教学质量评估数据', category: '教学管理', status: 'active', fillStatus: 'pending', createdByMe: false, assignedToMe: true, deadline: relDay(2), participants: 45, completed: 23, createdAt: relDay(-5),
      dispatches: [
        { id: 11, assignee: '李老师', dept: '计算机系', scope: '2023级1-2班', desc: '收集学生评教数据', attached: ['学生名单.xlsx'], status: '进行中', progress: 70 },
        { id: 12, assignee: '王老师', dept: '数学系', scope: '2023级3班', desc: '收集学生评教数据', attached: [], status: '已完成', progress: 100 },
      ] },
    { id: 2, title: '科研项目申报表', description: '2026年度科研项目申报材料收集', category: '科研申报', status: 'active', fillStatus: 'filled', createdByMe: false, assignedToMe: true, deadline: relDay(4), participants: 23, completed: 23, createdAt: relDay(-8) },
    { id: 3, title: '教职工年度考核', description: '2025年度教职工工作考核数据收集', category: '人事统计', status: 'active', fillStatus: 'pending', createdByMe: true, assignedToMe: false, deadline: relDay(1), participants: 156, completed: 142, createdAt: relDay(-10),
      fillers: [
        { name: '张明', department: '计算机系', filled: true, fillTime: '2026-06-18' },
        { name: '李华', department: '数学系', filled: true, fillTime: '2026-06-19' },
        { name: '王芳', department: '物理系', filled: false },
        { name: '刘强', department: '化学系', filled: false },
        { name: '陈伟', department: '生物系', filled: true, fillTime: '2026-06-20' },
        { name: '赵静', department: '外语系', filled: false },
      ],
      approvalSteps: [
        { name: '系主任审核', approver: '李主任', status: 'approved' },
        { name: '教务处审核', approver: '王处长', status: 'current' },
        { name: '人事处审核', approver: '赵主任', status: 'waiting' },
      ] },
    { id: 4, title: '财务信息采集表', description: '本季度部门财务数据采集', category: '财务统计', status: 'completed', fillStatus: 'pending', createdByMe: true, assignedToMe: false, deadline: relDay(15), participants: 30, completed: 30, createdAt: relDay(-20),
      fillers: [
        { name: '孙莉', department: '财务处', filled: true, fillTime: '2026-06-15' },
        { name: '周强', department: '财务处', filled: true, fillTime: '2026-06-16' },
        { name: '吴敏', department: '审计处', filled: true, fillTime: '2026-06-17' },
        { name: '郑涛', department: '后勤处', filled: false },
        { name: '冯雪', department: '资产处', filled: false },
      ],
      approvalSteps: [
        { name: '财务处审核', approver: '周处长', status: 'approved' },
        { name: '审计处审核', approver: '吴主任', status: 'approved' },
      ] },
    { id: 5, title: '实验室安全检查', description: '实验室安全自查填报', category: '安全管理', status: 'active', fillStatus: 'pending', createdByMe: false, assignedToMe: true, deadline: relDay(-3), participants: 18, completed: 12, createdAt: relDay(-12) },
    { id: 6, title: '下学期课程意向', description: '教师下学期课程意向填报', category: '教学管理', status: 'approval', fillStatus: 'pending', createdByMe: true, assignedToMe: false, deadline: relDay(25), participants: 40, completed: 40, createdAt: relDay(-3),
      fillers: [
        { name: '黄磊', department: '计算机系', filled: true, fillTime: '2026-06-21' },
        { name: '林娜', department: '数学系', filled: true, fillTime: '2026-06-21' },
        { name: '何斌', department: '物理系', filled: true, fillTime: '2026-06-22' },
        { name: '高远', department: '化学系', filled: false },
        { name: '罗静', department: '生物系', filled: false },
        { name: '梁宇', department: '外语系', filled: false },
      ],
      approvalSteps: [
        { name: '系主任审核', approver: '李主任', status: 'approved' },
        { name: '教务处审核', approver: '王处长', status: 'current' },
      ] },
    { id: 7, title: '新生信息登记', description: '2026级新生基础信息采集', category: '学生管理', status: 'active', fillStatus: 'pending', createdByMe: true, assignedToMe: false, deadline: relDay(3), participants: 50, completed: 0, createdAt: relDay(-1),
      fillers: [
        { name: '钱多多', department: '计算机系', filled: false },
        { name: '孔融', department: '数学系', filled: false },
        { name: '曹操', department: '物理系', filled: false },
        { name: '孙权', department: '化学系', filled: false },
      ] },
    { id: 8, title: '2026期末考试安排', description: '期末考试场地与监考安排', category: '教学管理', status: 'approval', fillStatus: 'pending', createdByMe: false, assignedToMe: false, needsMyApproval: true, myApprovalStatus: 'pendingApproval', deadline: relDay(5), participants: 30, completed: 30, createdAt: relDay(-6) },
    { id: 9, title: '实验室设备登记', description: '实验室新购设备登记', category: '安全管理', status: 'approval', fillStatus: 'pending', createdByMe: false, assignedToMe: false, needsMyApproval: true, myApprovalStatus: 'approved', deadline: relDay(-1), participants: 12, completed: 12, createdAt: relDay(-9) },
  ]);

  // 「我需填报」使用填报状态过滤，其余 tab 使用任务状态过滤
  const statusFilterOptions = activeTab === 'assigned'
    ? [{ value: 'all', label: '全部' }, { value: 'pending', label: '待填报' }, { value: 'filled', label: '已填报' }]
    : activeTab === 'approval'
      ? [{ value: 'all', label: '全部' }, { value: 'pendingApproval', label: '待审批' }, { value: 'approved', label: '已审批' }]
      : [{ value: 'all', label: '全部任务' }, { value: 'active', label: '进行中' }, { value: 'completed', label: '已完成' }, { value: 'approval', label: '待审批' }];

  const filteredTasks = tasks.filter((task) => {
    const kw = searchTerm.trim().toLowerCase();
    const matchTab = activeTab === 'all' ? true
      : activeTab === 'mine' ? task.createdByMe
      : activeTab === 'approval' ? task.needsMyApproval
      : task.assignedToMe;
    const statusValue = activeTab === 'assigned' ? task.fillStatus
      : activeTab === 'approval' ? task.myApprovalStatus
      : task.status;
    const matchStatus = selectedFilter === 'all' || statusValue === selectedFilter;
    const matchTime = isInPeriod(task.deadline, timeFilter);
    const matchSearch = !kw || task.title.toLowerCase().includes(kw) || task.description.toLowerCase().includes(kw);
    return matchTab && matchStatus && matchTime && matchSearch;
  });

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedFilter('all');
  };

  const handleDelete = (taskId) => {
    if (window.confirm('确定删除该任务？')) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      toast.success('任务已删除');
    }
  };

  // 打回重填：把指定人员的填报状态置为未填报，完成人数 -1
  const handleReturnFiller = (taskId, fillerName) => {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== taskId) return t;
      return {
        ...t,
        completed: Math.max(0, (t.completed || 0) - 1),
        fillers: (t.fillers || []).map((f) => (f.name === fillerName ? { ...f, filled: false } : f)),
      };
    }));
  };

  // 审批：通过 / 驳回
  const handleApprove = (taskId, result) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, myApprovalStatus: result } : t)));
    toast.success(result === 'approved' ? '已审批通过' : '已驳回');
  };

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">任务管理</h1>
          <p className="text-gray-600 mt-1">管理和监控所有填报任务</p>
        </div>
        {(activeTab === 'mine' || activeTab === 'all') && (
          <div className="mt-4 sm:mt-0">
            <CreateTaskMenu />
          </div>
        )}
      </div>

      {/* Tab 切换 */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="flex border-b border-gray-200">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 搜索 + 状态筛选 + 时间筛选 */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="搜索任务..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <TaskFilters
            selectedFilter={selectedFilter}
            onFilterChange={setSelectedFilter}
            filters={statusFilterOptions}
          />
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            {TIME_FILTERS.map((tf) => (
              <button
                key={tf.value}
                onClick={() => setTimeFilter(tf.value)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  timeFilter === tf.value ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 任务列表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            displayStatus={activeTab === 'assigned' ? task.fillStatus : activeTab === 'approval' ? task.myApprovalStatus : task.status}
            view={activeTab === 'mine' ? 'creator' : activeTab === 'assigned' ? 'assigned' : activeTab === 'approval' ? 'approver' : undefined}
            onDelete={handleDelete}
            onReturnFiller={handleReturnFiller}
            onApprove={handleApprove}
          />
        ))}
      </div>

      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">暂无任务</h3>
          <p className="text-gray-600 mb-4">没有找到符合条件的任务</p>
          {activeTab === 'mine' && <CreateTaskMenu label="创建第一个任务" />}
        </div>
      )}
    </div>
  );
};

export default TaskManagement;
