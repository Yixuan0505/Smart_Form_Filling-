import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../components/ui/dropdown-menu';
import { Plus, Search, FileText, Table, Grid, Bell, Users, X, CheckSquare, Square, Building2, Copy } from 'lucide-react';
import { toast } from 'sonner';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import { usePersistedState, pushInbox, logAudit, uid } from '@/lib/store';
import { usePagination } from '@/components/common/usePagination';
import SimplePagination from '@/components/common/SimplePagination';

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
  { key: 'archived', label: '已归档' },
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
  const [showBatchRemind, setShowBatchRemind] = useState(false);
  const [remindMode, setRemindMode] = useState('department'); // department | personal
  const [selectedDepts, setSelectedDepts] = useState([]);
  const [selectedPersons, setSelectedPersons] = useState([]);
  const [remindMessage, setRemindMessage] = useState('请尽快完成填报任务，避免影响工作进度。');

  const relDay = buildDate();

  // 默认任务种子数据（仅首次加载时落入 localStorage，之后从持久化读取）
  const DEFAULT_TASKS = [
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
    { id: 7, title: '新生信息登记', description: '2026级新生基础信息采集', category: '学生管理', status: 'active', fillStatus: 'pending', createdByMe: true, assignedToMe: false, isOpen: false, deadline: relDay(3), participants: 50, completed: 0, createdAt: relDay(-1),
      fillers: [
        { name: '钱多多', department: '计算机系', filled: false },
        { name: '孔融', department: '数学系', filled: false },
        { name: '曹操', department: '物理系', filled: false },
        { name: '孙权', department: '化学系', filled: false },
      ] },
    { id: 8, title: '2026期末考试安排', description: '期末考试场地与监考安排', category: '教学管理', status: 'approval', fillStatus: 'pending', createdByMe: false, assignedToMe: false, needsMyApproval: true, myApprovalStatus: 'pendingApproval', deadline: relDay(5), participants: 30, completed: 30, createdAt: relDay(-6) },
    { id: 9, title: '实验室设备登记', description: '实验室新购设备登记', category: '安全管理', status: 'approval', fillStatus: 'pending', createdByMe: false, assignedToMe: false, needsMyApproval: true, myApprovalStatus: 'approved', deadline: relDay(-1), participants: 12, completed: 12, createdAt: relDay(-9) },
    // 已归档任务
    { id: 10, title: '2025年度教职工考核', description: '2025年度教职工工作考核数据收集', category: '人事统计', status: 'archived', fillStatus: 'filled', createdByMe: true, assignedToMe: false, isArchived: true, archiveTime: relDay(-30), deadline: relDay(-45), participants: 156, completed: 156, createdAt: relDay(-60),
      fillers: [
        { name: '张明', department: '计算机系', filled: true, fillTime: '2025-12-18' },
        { name: '李华', department: '数学系', filled: true, fillTime: '2025-12-19' },
        { name: '王芳', department: '物理系', filled: true, fillTime: '2025-12-20' },
      ],
      approvalSteps: [
        { name: '系主任审核', approver: '李主任', status: 'approved' },
        { name: '教务处审核', approver: '王处长', status: 'approved' },
        { name: '人事处审核', approver: '赵主任', status: 'approved' },
      ] },
    { id: 11, title: '2025秋季学期教学评估', description: '收集教师教学质量评估数据', category: '教学管理', status: 'archived', fillStatus: 'filled', createdByMe: false, assignedToMe: true, isArchived: true, archiveTime: relDay(-50), deadline: relDay(-65), participants: 45, completed: 45, createdAt: relDay(-80) },
    { id: 12, title: '2025科研项目申报汇总', description: '2025年度科研项目申报材料收集', category: '科研申报', status: 'archived', fillStatus: 'filled', createdByMe: true, assignedToMe: false, isArchived: true, archiveTime: relDay(-90), deadline: relDay(-100), participants: 23, completed: 23, createdAt: relDay(-120),
      fillers: [
        { name: '刘老师', department: '计算机系', filled: true, fillTime: '2025-09-15' },
        { name: '陈老师', department: '物理系', filled: true, fillTime: '2025-09-16' },
      ],
      approvalSteps: [
        { name: '系主任审核', approver: '李主任', status: 'approved' },
        { name: '科研处审核', approver: '钱处长', status: 'approved' },
      ] },
    // Excel横表填报示例（我创建的）
    { id: 13, title: '教师科研经费使用情况横表', description: '本年度各课题组科研经费支出明细横表填报', category: '财务统计', status: 'active', fillStatus: 'pending', createdByMe: true, assignedToMe: false, format: 'excel-horizontal', deadline: relDay(6), participants: 28, completed: 19, createdAt: relDay(-4),
      columns: [
        { key: 'seq', label: '序号', width: '60px', readonly: true },
        { key: '课题名称', label: '课题名称', width: '180px' },
        { key: '负责人', label: '负责人', width: '100px' },
        { key: '预算金额', label: '预算金额(元)', width: '120px', type: 'number' },
        { key: '已支出', label: '已支出(元)', width: '120px', type: 'number' },
        { key: '支出日期', label: '支出日期', width: '140px', type: 'date' },
        { key: '说明', label: '支出说明', width: '220px' },
      ],
      fillers: [
        { name: '张明', department: '计算机系', filled: true, fillTime: relDay(-1) },
        { name: '李华', department: '数学系', filled: true, fillTime: relDay(-2) },
        { name: '王芳', department: '物理系', filled: false },
        { name: '刘强', department: '化学系', filled: false },
        { name: '陈伟', department: '生物系', filled: true, fillTime: relDay(-1) },
      ],
      approvalSteps: [
        { name: '课题负责人审核', approver: '钱教授', status: 'approved' },
        { name: '财务处审核', approver: '周处长', status: 'current' },
      ] },
    // Excel横表填报示例（我需填报的）
    { id: 14, title: '教研室教学设备需求横表', description: '填报下学年各教研室教学设备需求清单（Excel横表）', category: '教学管理', status: 'active', fillStatus: 'pending', createdByMe: false, assignedToMe: true, format: 'excel-horizontal', deadline: relDay(3), participants: 15, completed: 8, createdAt: relDay(-3),
      columns: [
        { key: 'seq', label: '序号', width: '60px', readonly: true },
        { key: '设备名称', label: '设备名称', width: '160px' },
        { key: '型号规格', label: '型号规格', width: '160px' },
        { key: '数量', label: '数量', width: '80px', type: 'number' },
        { key: '预计单价', label: '预计单价(元)', width: '120px', type: 'number' },
        { key: '用途', label: '教学用途', width: '200px' },
        { key: '优先级', label: '优先级', width: '100px' },
      ] },
  ];

  // 任务数据持久化到 localStorage，增删改后刷新不丢
  // version=2：种子数据新增了 Excel 横表示例，递增版本号自动作废旧缓存
  const [tasks, setTasks] = usePersistedState('tasks', DEFAULT_TASKS, 2);

  // 「我需填报」使用填报状态过滤，其余 tab 使用任务状态过滤
  const statusFilterOptions = activeTab === 'assigned'
    ? [{ value: 'all', label: '全部' }, { value: 'pending', label: '待填报' }, { value: 'filled', label: '已填报' }]
    : activeTab === 'approval'
      ? [{ value: 'all', label: '全部' }, { value: 'pendingApproval', label: '待审批' }, { value: 'approved', label: '已审批' }]
      : activeTab === 'archived'
        ? [{ value: 'all', label: '全部归档' }, { value: 'createdByMe', label: '我创建的' }, { value: 'assignedToMe', label: '我填报的' }]
        : [{ value: 'all', label: '全部任务' }, { value: 'active', label: '进行中' }, { value: 'completed', label: '已完成' }, { value: 'approval', label: '待审批' }];

  const filteredTasks = tasks.filter((task) => {
    const kw = searchTerm.trim().toLowerCase();
    const matchTab = activeTab === 'all' ? !task.isArchived
      : activeTab === 'mine' ? task.createdByMe && !task.isArchived
      : activeTab === 'approval' ? task.needsMyApproval && !task.isArchived
      : activeTab === 'archived' ? task.isArchived
      : task.assignedToMe && !task.isArchived;
    const statusValue = activeTab === 'assigned' ? task.fillStatus
      : activeTab === 'approval' ? task.myApprovalStatus
      : activeTab === 'archived' ? (task.createdByMe ? 'createdByMe' : 'assignedToMe')
      : task.status;
    const matchStatus = selectedFilter === 'all' || statusValue === selectedFilter || (activeTab === 'archived' && selectedFilter === 'all');
    const matchTime = isInPeriod(activeTab === 'archived' ? task.archiveTime : task.deadline, timeFilter);
    const matchSearch = !kw || task.title.toLowerCase().includes(kw) || task.description.toLowerCase().includes(kw);
    return matchTab && matchStatus && matchTime && matchSearch;
  });

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedFilter('all');
  };

  const handleDelete = (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    if (window.confirm('确定删除该任务？')) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      toast.success('任务已删除');
      logAudit({ module: '任务管理', action: '删除', target: task?.title, risk: 'warning' });
    }
  };

  // 复制任务：深拷贝并重置 id/状态/时间
  const handleDuplicate = (taskId) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const today = new Date();
    const fmt = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const copy = {
      ...JSON.parse(JSON.stringify(task)),
      id: uid('task'),
      title: task.title + '（副本）',
      status: 'active',
      completed: 0,
      fillStatus: 'pending',
      myApprovalStatus: undefined,
      isArchived: false,
      archiveTime: undefined,
      createdAt: fmt(today),
      deadline: fmt(new Date(today.getTime() + 7 * 86400000)),
    };
    setTasks((prev) => [copy, ...prev]);
    toast.success('任务已复制');
    logAudit({ module: '任务管理', action: '复制', target: copy.title });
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

  // 改派：更新指定审批节点的经办人
  const handleReassignNode = (taskId, nodeName, newApprover) => {
    setTasks((prev) => prev.map((t) => {
      if (t.id !== taskId) return t;
      return {
        ...t,
        approvalSteps: (t.approvalSteps || []).map((s) => (s.name === nodeName ? { ...s, approver: newApprover } : s)),
      };
    }));
  };

  // 开启/关闭填报（关闭后可重新打开）
  const handleToggleOpen = (taskId) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, isOpen: t.isOpen === false } : t)));
  };

  // 定时开启/关闭填报
  const handleSchedule = (taskId, schedule) => {
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, schedule } : t)));
  };

  // 批量催办 - 部门列表
  const DEPARTMENT_LIST = [
    { id: 'd1', name: '计算机系', pendingCount: 5, totalCount: 30 },
    { id: 'd2', name: '数学系', pendingCount: 7, totalCount: 25 },
    { id: 'd3', name: '物理系', pendingCount: 8, totalCount: 20 },
    { id: 'd4', name: '化学系', pendingCount: 2, totalCount: 18 },
    { id: 'd5', name: '生物系', pendingCount: 4, totalCount: 18 },
    { id: 'd6', name: '外语系', pendingCount: 6, totalCount: 22 },
    { id: 'd7', name: '中文系', pendingCount: 3, totalCount: 20 },
    { id: 'd8', name: '经管系', pendingCount: 1, totalCount: 20 },
  ];

  // 批量催办 - 未填报人员列表
  const PENDING_PERSONS = [
    { id: 'p1', name: '王芳', department: '物理系', taskCount: 2, lastActive: '3天前' },
    { id: 'p2', name: '刘强', department: '化学系', taskCount: 3, lastActive: '5天前' },
    { id: 'p3', name: '赵静', department: '外语系', taskCount: 1, lastActive: '2天前' },
    { id: 'p4', name: '钱多多', department: '计算机系', taskCount: 2, lastActive: '1天前' },
    { id: 'p5', name: '孔融', department: '数学系', taskCount: 2, lastActive: '4天前' },
    { id: 'p6', name: '曹操', department: '物理系', taskCount: 1, lastActive: '6天前' },
    { id: 'p7', name: '孙权', department: '化学系', taskCount: 2, lastActive: '3天前' },
    { id: 'p8', name: '黄磊', department: '计算机系', taskCount: 1, lastActive: '今天' },
    { id: 'p9', name: '高远', department: '化学系', taskCount: 2, lastActive: '2天前' },
    { id: 'p10', name: '罗静', department: '生物系', taskCount: 1, lastActive: '1天前' },
  ];

  const toggleDept = (deptId) => {
    setSelectedDepts(prev =>
      prev.includes(deptId) ? prev.filter(id => id !== deptId) : [...prev, deptId]
    );
  };

  const togglePerson = (personId) => {
    setSelectedPersons(prev =>
      prev.includes(personId) ? prev.filter(id => id !== personId) : [...prev, personId]
    );
  };

  const selectAllDepts = () => {
    if (selectedDepts.length === DEPARTMENT_LIST.length) {
      setSelectedDepts([]);
    } else {
      setSelectedDepts(DEPARTMENT_LIST.map(d => d.id));
    }
  };

  const selectAllPersons = () => {
    if (selectedPersons.length === PENDING_PERSONS.length) {
      setSelectedPersons([]);
    } else {
      setSelectedPersons(PENDING_PERSONS.map(p => p.id));
    }
  };

  const handleBatchRemind = () => {
    if (remindMode === 'department' && selectedDepts.length === 0) {
      toast.error('请至少选择一个部门');
      return;
    }
    if (remindMode === 'personal' && selectedPersons.length === 0) {
      toast.error('请至少选择一个人员');
      return;
    }
    const count = remindMode === 'department'
      ? DEPARTMENT_LIST.filter(d => selectedDepts.includes(d.id)).reduce((s, d) => s + d.pendingCount, 0)
      : selectedPersons.length;
    const target = remindMode === 'department'
      ? `${selectedDepts.length}个部门，共${count}人`
      : `${selectedPersons.length}人`;
    // 通知落地：写入收件箱 + 审计日志（替代纯 toast）
    const targets = remindMode === 'department'
      ? DEPARTMENT_LIST.filter(d => selectedDepts.includes(d.id)).map(d => d.name).join('、')
      : PENDING_PERSONS.filter(p => selectedPersons.includes(p.id)).map(p => p.name).join('、');
    pushInbox({ title: '催办通知', message: `${remindMessage}（对象：${targets}）`, type: 'remind', link: '/tasks' });
    logAudit({ module: '任务管理', action: '批量催办', target, detail: remindMessage });
    toast.success(`催办通知已发送至${target}（已记入收件箱）`);
    setShowBatchRemind(false);
    setSelectedDepts([]);
    setSelectedPersons([]);
  };

  // 列表分页（默认每页 9 条，对应 3 列 × 3 行）
  const { page, pageSize, paged, total, totalPage, setPage } = usePagination(filteredTasks, 9);

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">任务管理</h1>
          <p className="text-slate-600 mt-1">管理和监控所有填报任务</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          {activeTab === 'mine' && (
            <button
              onClick={() => setShowBatchRemind(true)}
              className="inline-flex items-center px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-medium"
            >
              <Bell className="h-4 w-4 mr-2" />
              批量催办
            </button>
          )}
          {(activeTab === 'mine' || activeTab === 'all') && (
            <CreateTaskMenu />
          )}
        </div>
      </div>

      {/* Tab 切换 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="flex border-b border-slate-200">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => handleTabChange(tab.key)}
              className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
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
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="搜索任务..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <TaskFilters
            selectedFilter={selectedFilter}
            onFilterChange={setSelectedFilter}
            filters={statusFilterOptions}
          />
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
            {TIME_FILTERS.map((tf) => (
              <button
                key={tf.value}
                onClick={() => setTimeFilter(tf.value)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  timeFilter === tf.value ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'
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
        {paged.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            displayStatus={activeTab === 'assigned' ? task.fillStatus : activeTab === 'approval' ? task.myApprovalStatus : task.status}
            view={activeTab === 'mine' ? 'creator' : activeTab === 'assigned' ? 'assigned' : activeTab === 'approval' ? 'approver' : undefined}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate}
            onReturnFiller={handleReturnFiller}
            onApprove={handleApprove}
            onToggleOpen={handleToggleOpen}
            onSchedule={handleSchedule}
            onReassign={handleReassignNode}
          />
        ))}
      </div>

      {/* 分页 */}
      <SimplePagination page={page} pageSize={pageSize} total={total} totalPage={totalPage} onChange={setPage} />

      {filteredTasks.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 mb-2">暂无任务</h3>
          <p className="text-slate-600 mb-4">没有找到符合条件的任务</p>
          {activeTab === 'mine' && <CreateTaskMenu label="创建第一个任务" />}
        </div>
      )}

      {/* 批量催办弹窗 */}
      {showBatchRemind && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col">
            {/* 弹窗头部 */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Bell className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">批量催办</h3>
                  <p className="text-sm text-slate-500">选择催办对象，一键发送催办通知</p>
                </div>
              </div>
              <button
                onClick={() => setShowBatchRemind(false)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            {/* 模式切换 */}
            <div className="px-6 py-4 border-b border-slate-200">
              <div className="flex gap-2 p-1 bg-slate-100 rounded-lg w-fit">
                <button
                  onClick={() => { setRemindMode('department'); setSelectedDepts([]); }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    remindMode === 'department'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Building2 className="h-4 w-4" />
                  按部门催办
                </button>
                <button
                  onClick={() => { setRemindMode('personal'); setSelectedPersons([]); }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    remindMode === 'personal'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users className="h-4 w-4" />
                  按人员催办
                </button>
              </div>
            </div>

            {/* 催办内容输入 */}
            <div className="px-6 py-4 border-b border-slate-200">
              <label className="block text-sm font-medium text-slate-700 mb-2">催办内容</label>
              <textarea
                value={remindMessage}
                onChange={(e) => setRemindMessage(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="请输入催办内容..."
              />
            </div>

            {/* 列表区域 */}
            <div className="flex-1 overflow-y-auto">
              {remindMode === 'department' ? (
                <div className="px-6 py-4">
                  {/* 部门全选 */}
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-700">选择部门</span>
                    <button
                      onClick={selectAllDepts}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      {selectedDepts.length === DEPARTMENT_LIST.length ? '取消全选' : '全选'}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {DEPARTMENT_LIST.map((dept) => (
                      <div
                        key={dept.id}
                        onClick={() => toggleDept(dept.id)}
                        className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all ${
                          selectedDepts.includes(dept.id)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {selectedDepts.includes(dept.id) ? (
                          <CheckSquare className="h-5 w-5 text-blue-600 flex-shrink-0" />
                        ) : (
                          <Square className="h-5 w-5 text-slate-400 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-900">{dept.name}</div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            未填报 <span className="text-amber-600 font-medium">{dept.pendingCount}</span> / {dept.totalCount}人
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Bell className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-amber-800">
                        已选 <span className="font-semibold">{selectedDepts.length}</span> 个部门，
                        共 <span className="font-semibold">
                          {DEPARTMENT_LIST.filter(d => selectedDepts.includes(d.id)).reduce((s, d) => s + d.pendingCount, 0)}
                        </span> 名未填报人员
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="px-6 py-4">
                  {/* 人员全选 */}
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-700">选择未填报人员</span>
                    <button
                      onClick={selectAllPersons}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      {selectedPersons.length === PENDING_PERSONS.length ? '取消全选' : '全选'}
                    </button>
                  </div>
                  <div className="space-y-2">
                    {PENDING_PERSONS.map((person) => (
                      <div
                        key={person.id}
                        onClick={() => togglePerson(person.id)}
                        className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all ${
                          selectedPersons.includes(person.id)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {selectedPersons.includes(person.id) ? (
                          <CheckSquare className="h-5 w-5 text-blue-600 flex-shrink-0" />
                        ) : (
                          <Square className="h-5 w-5 text-slate-400 flex-shrink-0" />
                        )}
                        <div className="w-9 h-9 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-white text-sm font-medium">
                            {person.name.charAt(0)}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-slate-900">{person.name}</div>
                          <div className="text-xs text-slate-500">{person.department}</div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-sm font-medium text-amber-600">{person.taskCount}个任务</div>
                          <div className="text-xs text-slate-400">最后活跃 {person.lastActive}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 弹窗底部 */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-slate-50 rounded-b-xl">
              <div className="text-sm text-slate-500">
                {remindMode === 'department'
                  ? `已选 ${selectedDepts.length} 个部门`
                  : `已选 ${selectedPersons.length} 人`}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowBatchRemind(false)}
                  className="px-4 py-2 text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleBatchRemind}
                  className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors font-medium"
                >
                  发送催办通知
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskManagement;
