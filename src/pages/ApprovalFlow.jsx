import React, { useRef, useState } from 'react';
import {
  Clock,
  Plus,
  X,
  GitBranch,
  Layers,
  Activity,
  FileClock,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
  Copy,
  Eye,
  Play,
  Pause,
  Search,
  Filter,
  Users,
  FileText,
  TrendingUp,
  Download
} from 'lucide-react';
import { toast } from 'sonner';
import ApprovalCard from '../components/ApprovalCard';
import ApprovalModal from '../components/ApprovalModal';

const initialApprovals = [
  {
    id: 1,
    taskTitle: '2024年春季学期教学评估',
    submitter: '张教授',
    submitTime: '2024-03-10 14:30',
    status: 'pending',
    currentStep: 1,
    totalSteps: 2,
    steps: [
      { name: '系主任审核', status: 'pending', approver: '李主任' },
      { name: '教务处审核', status: 'waiting', approver: '李参谋' }
    ]
  },
  {
    id: 2,
    taskTitle: '科研项目申报表',
    submitter: '刘老师',
    submitTime: '2024-03-09 16:45',
    status: 'approved',
    currentStep: 2,
    totalSteps: 2,
    steps: [
      { name: '系主任审核', status: 'approved', approver: '李主任', comment: '材料齐全，同意申报' },
      { name: '教务处审核', status: 'approved', approver: '王处长', comment: '项目有价值，予以支持' }
    ]
  },
  {
    id: 3,
    taskTitle: '教职工年度考核',
    submitter: '陈老师',
    submitTime: '2024-03-08 10:20',
    status: 'rejected',
    currentStep: 1,
    totalSteps: 2,
    steps: [
      { name: '系主任审核', status: 'rejected', approver: '李主任', comment: '缺少相关证明材料' },
      { name: '人事处审核', status: 'waiting', approver: '赵主任' }
    ]
  }
];

const APPROVAL_WORKFLOWS_STORAGE_KEY = 'smart-form-approval-workflows';

// 流程模板
const FLOW_TEMPLATES = [
  {
    id: 'tpl1',
    name: '教学评估审批流程',
    type: '审批流程',
    steps: 3,
    usageCount: 128,
    status: 'active',
    createTime: '2025-12-01',
    description: '适用于各类教学评估、考核表的审批流程',
    nodes: ['开始', '系主任审核', '教务处审核', '结束']
  },
  {
    id: 'tpl2',
    name: '科研项目申报流程',
    type: '审批流程',
    steps: 4,
    usageCount: 86,
    status: 'active',
    createTime: '2025-11-15',
    description: '科研项目申报、立项的标准审批流程',
    nodes: ['开始', '系级审核', '院级审核', '科研处审核', '结束']
  },
  {
    id: 'tpl3',
    name: '文件流转流程',
    type: '文件流转',
    steps: 3,
    usageCount: 52,
    status: 'active',
    createTime: '2026-01-10',
    description: '通用文件传阅、审批流程',
    nodes: ['开始', '部门负责人', '分管领导', '结束']
  },
  {
    id: 'tpl4',
    name: '请假审批流程',
    type: '审批流程',
    steps: 2,
    usageCount: 210,
    status: 'active',
    createTime: '2025-10-20',
    description: '教职工请假审批流程',
    nodes: ['开始', '部门负责人', '人事处备案', '结束']
  },
  {
    id: 'tpl5',
    name: '采购申请流程',
    type: '审批流程',
    steps: 4,
    usageCount: 34,
    status: 'disabled',
    createTime: '2025-09-01',
    description: '物资采购申请审批流程（已停用）',
    nodes: ['开始', '部门审核', '财务审核', '领导审批', '结束']
  },
];

// 流程监控数据
const FLOW_MONITOR_DATA = {
  totalRunning: 47,
  totalCompleted: 328,
  avgDuration: '2.3天',
  efficiency: 94.5,
  departmentStats: [
    { name: '计算机系', running: 12, completed: 68, efficiency: 96 },
    { name: '物理系', running: 8, completed: 45, efficiency: 92 },
    { name: '数学系', running: 10, completed: 52, efficiency: 95 },
    { name: '中文系', running: 7, completed: 38, efficiency: 91 },
    { name: '教务处', running: 5, completed: 72, efficiency: 98 },
    { name: '人事处', running: 5, completed: 53, efficiency: 93 },
  ],
  recentInstances: [
    { id: 'ins1', name: '2026春季教学评估', flow: '教学评估审批流程', initiator: '张三', currentStep: '教务处审核', startTime: '2026-06-20 09:00', status: 'running' },
    { id: 'ins2', name: '科研项目申报', flow: '科研项目申报流程', initiator: '李四', currentStep: '院级审核', startTime: '2026-06-19 14:30', status: 'running' },
    { id: 'ins3', name: '年度考核表', flow: '教学评估审批流程', initiator: '王五', currentStep: '已完成', startTime: '2026-06-15 10:00', status: 'completed' },
    { id: 'ins4', name: '设备采购申请', flow: '采购申请流程', initiator: '赵六', currentStep: '已驳回', startTime: '2026-06-18 11:00', status: 'rejected' },
    { id: 'ins5', name: '请假申请', flow: '请假审批流程', initiator: '钱七', currentStep: '人事处备案', startTime: '2026-06-21 08:00', status: 'running' },
  ]
};

// 历史记录数据
const FLOW_HISTORY = [
  { id: 'h1', name: '2025秋季教学评估', flow: '教学评估审批流程', initiator: '张三', completeTime: '2025-12-20 16:30', duration: '5天', result: '通过' },
  { id: 'h2', name: '2025科研项目申报', flow: '科研项目申报流程', initiator: '李四', completeTime: '2025-11-15 14:00', duration: '8天', result: '通过' },
  { id: 'h3', name: '2025年度考核', flow: '教学评估审批流程', initiator: '王五', completeTime: '2025-12-30 10:00', duration: '12天', result: '通过' },
  { id: 'h4', name: '设备采购（已驳回）', flow: '采购申请流程', initiator: '赵六', completeTime: '2025-10-20 09:30', duration: '2天', result: '驳回' },
  { id: 'h5', name: '2025春季教学评估', flow: '教学评估审批流程', initiator: '钱七', completeTime: '2025-06-25 15:00', duration: '6天', result: '通过' },
];

// 审批人/负责人候选列表
const APPROVER_OPTIONS = [
  { value: '李主任', label: '李主任（系主任）' },
  { value: '王处长', label: '王处长（教务处处长）' },
  { value: '赵主任', label: '赵主任（人事处主任）' },
  { value: '李参谋', label: '李参谋（教务处）' },
  { value: '张教授', label: '张教授' },
  { value: '刘老师', label: '刘老师' },
  { value: '陈老师', label: '陈老师' },
];

const readStoredApprovals = () => {
  try {
    const storedApprovals = JSON.parse(localStorage.getItem(APPROVAL_WORKFLOWS_STORAGE_KEY) || '[]');
    return Array.isArray(storedApprovals) && storedApprovals.length > 0
      ? storedApprovals
      : initialApprovals;
  } catch (error) {
    console.error('读取审批流程失败:', error);
    return initialApprovals;
  }
};

const persistApprovals = (approvals) => {
  try {
    localStorage.setItem(APPROVAL_WORKFLOWS_STORAGE_KEY, JSON.stringify(approvals));
  } catch (error) {
    console.error('保存审批流程失败:', error);
  }
};

const defaultCanvas = {
  nodes: [
    { id: 'start', type: 'start', x: 60, y: 120, label: '开始', config: {} },
    { id: 'approval_1', type: 'approval', x: 250, y: 120, label: '系主任审核', config: { approver: '李主任' } },
    { id: 'approval_2', type: 'approval', x: 460, y: 120, label: '教务处审核', config: { approver: '李参谋' } },
    { id: 'end', type: 'end', x: 670, y: 120, label: '结束', config: {} }
  ],
  connections: [
    { from: 'start', to: 'approval_1' },
    { from: 'approval_1', to: 'approval_2' },
    { from: 'approval_2', to: 'end' }
  ]
};

const ApprovalFlow = () => {
  const [activeTab, setActiveTab] = useState('templates');
  const [approvals, setApprovals] = useState(readStoredApprovals);
  const [selectedApproval, setSelectedApproval] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [newFlow, setNewFlow] = useState({
    taskTitle: '',
    submitter: ''
  });
  const [flowCanvas, setFlowCanvas] = useState(defaultCanvas);
  const [selectedNode, setSelectedNode] = useState(null);
  const [draggedNode, setDraggedNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);

  const nodeTypes = [
    { type: 'start', label: '开始', color: 'bg-emerald-500' },
    { type: 'approval', label: '审批', color: 'bg-blue-500' },
    { type: 'cc', label: '抄送', color: 'bg-indigo-500' },
    { type: 'form', label: '表单', color: 'bg-pink-500' },
    { type: 'condition', label: '条件', color: 'bg-amber-500' },
    { type: 'end', label: '结束', color: 'bg-slate-500' }
  ];

  const handleApproval = (approval) => {
    setSelectedApproval(approval);
    setShowModal(true);
  };

  const resetCreateForm = () => {
    setEditingId(null);
    setNewFlow({
      taskTitle: '',
      submitter: ''
    });
    setFlowCanvas(defaultCanvas);
    setSelectedNode(null);
    setDraggedNode(null);
    setDragOffset({ x: 0, y: 0 });
  };

  const handleNodeDragStart = (e, node) => {
    if (!canvasRef.current || !node) return;

    const rect = canvasRef.current.getBoundingClientRect();
    setDraggedNode(node);
    setDragOffset({
      x: e.clientX - rect.left - node.x,
      y: e.clientY - rect.top - node.y
    });
  };

  const handleNodeDrag = (e) => {
    if (!draggedNode || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const newX = e.clientX - rect.left - dragOffset.x;
    const newY = e.clientY - rect.top - dragOffset.y;

    setFlowCanvas((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) =>
        node.id === draggedNode.id
          ? { ...node, x: Math.max(16, newX), y: Math.max(16, newY) }
          : node
      )
    }));
  };

  const handleNodeDragEnd = () => {
    setDraggedNode(null);
    setDragOffset({ x: 0, y: 0 });
  };

  const addCanvasNode = (type) => {
    const nodeType = nodeTypes.find((item) => item.type === type);
    if (!nodeType) return;

    const previousNodes = flowCanvas.nodes.filter((node) => node.type !== 'end');
    const endNode = flowCanvas.nodes.find((node) => node.type === 'end');
    const lastNode = previousNodes[previousNodes.length - 1];
    const newNode = {
      id: `${type}_${Date.now()}`,
      type,
      x: lastNode ? lastNode.x + 190 : 250,
      y: lastNode ? lastNode.y : 120,
      label: nodeType.label,
      config: type === 'approval' ? { approver: '未指定' } : {}
    };
    const nextEndNode = endNode
      ? { ...endNode, x: newNode.x + 190, y: newNode.y }
      : { id: 'end', type: 'end', x: newNode.x + 190, y: newNode.y, label: '结束', config: {} };
    const nextNodes = [...previousNodes, newNode, nextEndNode];
    const nextConnections = nextNodes.slice(0, -1).map((node, index) => ({
      from: node.id,
      to: nextNodes[index + 1].id
    }));

    setFlowCanvas({
      nodes: nextNodes,
      connections: nextConnections
    });
    setSelectedNode(newNode);
  };

  const deleteCanvasNode = (nodeId) => {
    const target = flowCanvas.nodes.find((node) => node.id === nodeId);
    if (!target || target.type === 'start' || target.type === 'end') return;

    const nextNodes = flowCanvas.nodes.filter((node) => node.id !== nodeId);
    const sortedNodes = [...nextNodes].sort((a, b) => a.x - b.x);
    const nextConnections = sortedNodes.slice(0, -1).map((node, index) => ({
      from: node.id,
      to: sortedNodes[index + 1].id
    }));

    setFlowCanvas({
      nodes: nextNodes,
      connections: nextConnections
    });
    setSelectedNode(null);
  };

  const updateSelectedNode = (updates) => {
    if (!selectedNode) return;

    const nextSelected = { ...selectedNode, ...updates };
    setSelectedNode(nextSelected);
    setFlowCanvas((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node) =>
        node.id === selectedNode.id ? { ...node, ...updates } : node
      )
    }));
  };

  const renderCanvasConnections = () => flowCanvas.connections.map((conn, index) => {
    const fromNode = flowCanvas.nodes.find((node) => node.id === conn.from);
    const toNode = flowCanvas.nodes.find((node) => node.id === conn.to);
    if (!fromNode || !toNode) return null;

    return (
      <line
        key={`${conn.from}-${conn.to}-${index}`}
        x1={fromNode.x + 60}
        y1={fromNode.y + 30}
        x2={toNode.x + 60}
        y2={toNode.y + 30}
        stroke="#3B82F6"
        strokeWidth="2"
        markerEnd="url(#approval-arrowhead)"
      />
    );
  });

  const renderCanvasNode = (node) => {
    const nodeType = nodeTypes.find((item) => item.type === node.type) || nodeTypes[1];
    const isSelected = selectedNode?.id === node.id;

    return (
      <div
        key={node.id}
        className={`absolute min-w-[120px] cursor-move rounded-lg p-3 text-white shadow-md ${nodeType.color} ${
          isSelected ? 'ring-2 ring-blue-300 ring-offset-2' : ''
        }`}
        style={{ left: node.x, top: node.y }}
        onClick={() => setSelectedNode(node)}
        onMouseDown={(e) => handleNodeDragStart(e, node)}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium">{node.label}</span>
          {node.type !== 'start' && node.type !== 'end' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteCanvasNode(node.id);
              }}
              className="text-white hover:text-red-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        {node.config?.approver && (
          <div className="mt-1 text-xs opacity-90">审批人: {node.config.approver}</div>
        )}
        {node.config?.ccUsers && (
          <div className="mt-1 text-xs opacity-90">抄送: {node.config.ccUsers}</div>
        )}
      </div>
    );
  };

  // 根据已有审批流程还原画布（用于修改）
  const buildCanvasFromApproval = (approval) => {
    const stepNodes = (approval.steps || []).map((step, i) => ({
      id: `approval_${i + 1}`,
      type: 'approval',
      x: 250 + i * 210,
      y: 120,
      label: step.name,
      config: { approver: step.approver },
    }));
    const nodes = [
      { id: 'start', type: 'start', x: 60, y: 120, label: '开始', config: {} },
      ...stepNodes,
      { id: 'end', type: 'end', x: 250 + stepNodes.length * 210, y: 120, label: '结束', config: {} },
    ];
    const connections = [];
    for (let i = 0; i < nodes.length - 1; i++) {
      connections.push({ from: nodes[i].id, to: nodes[i + 1].id });
    }
    return { nodes, connections };
  };

  const handleEditApproval = (approval) => {
    setEditingId(approval.id);
    setNewFlow({ taskTitle: approval.taskTitle, submitter: approval.submitter });
    setFlowCanvas(buildCanvasFromApproval(approval));
    setSelectedNode(null);
    setShowCreateModal(true);
  };

  const handleCreateApproval = () => {
    if (!newFlow.taskTitle.trim()) {
      alert('请输入审批流程名称');
      return;
    }

    const steps = flowCanvas.nodes
      .filter((node) => node.type !== 'start' && node.type !== 'end')
      .sort((a, b) => a.x - b.x)
      .map((node, index) => ({
        name: node.label || `流程节点${index + 1}`,
        status: index === 0 ? 'pending' : 'waiting',
        approver: node.config?.approver || '未指定'
      }));

    if (editingId) {
      // 修改已有审批流程
      setApprovals((prev) => {
        const nextApprovals = prev.map((a) =>
          a.id === editingId
            ? {
                ...a,
                taskTitle: newFlow.taskTitle.trim(),
                submitter: newFlow.submitter.trim() || a.submitter,
                steps: steps.length ? steps : a.steps,
                totalSteps: steps.length || a.totalSteps,
              }
            : a
        );
        persistApprovals(nextApprovals);
        return nextApprovals;
      });
    } else {
      // 新增审批流程
      const createdApproval = {
        id: Date.now(),
        taskTitle: newFlow.taskTitle.trim(),
        submitter: newFlow.submitter.trim() || '当前用户',
        submitTime: new Date().toLocaleString('zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).replace(/\//g, '-'),
        status: 'pending',
        currentStep: 1,
        totalSteps: steps.length || 1,
        steps: steps.length ? steps : [{ name: '流程节点', status: 'pending', approver: '未指定' }]
      };

      setApprovals((prev) => {
        const nextApprovals = [createdApproval, ...prev];
        persistApprovals(nextApprovals);
        return nextApprovals;
      });
    }
    resetCreateForm();
    setShowCreateModal(false);
  };

  const tabs = [
    { key: 'templates', label: '流程模板', icon: Layers },
    { key: 'monitor', label: '流程监控', icon: Activity },
    { key: 'history', label: '历史记录', icon: FileClock },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">流程中心</h1>
          <p className="text-slate-600 mt-1">统一管理审批流程、填报流程和文件流转</p>
        </div>
        <button
          onClick={() => { setActiveTab('templates'); setShowCreateModal(true); }}
          className="mt-4 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 sm:mt-0"
        >
          <Plus className="mr-2 h-4 w-4" />
          新建流程
        </button>
      </div>

      {/* Tab 切换 */}
      <div className="bg-white rounded-lg shadow-sm p-1 inline-flex gap-1">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === tab.key ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            <tab.icon className="mr-2 h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* 流程模板 Tab */}
      {activeTab === 'templates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="搜索流程模板..."
                  className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm w-64 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                <Filter className="mr-1.5 h-4 w-4" />
                筛选
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FLOW_TEMPLATES.map(tpl => (
              <div key={tpl.id} className="bg-white rounded-lg shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <GitBranch className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{tpl.name}</h3>
                      <span className="text-xs text-slate-500">{tpl.type}</span>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${tpl.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {tpl.status === 'active' ? '启用' : '停用'}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mb-3 line-clamp-2">{tpl.description}</p>
                <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
                  <span className="flex items-center"><Layers className="mr-1 h-3.5 w-3.5" />{tpl.steps} 个节点</span>
                  <span className="flex items-center"><TrendingUp className="mr-1 h-3.5 w-3.5" />{tpl.usageCount} 次使用</span>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => toast.success(`已基于 "${tpl.name}" 创建新流程`)}
                    className="flex-1 inline-flex items-center justify-center rounded-md bg-blue-50 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-100"
                  >
                    <Copy className="mr-1 h-3.5 w-3.5" />
                    复用
                  </button>
                  <button
                    onClick={() => toast.success('打开流程设计器')}
                    className="flex-1 inline-flex items-center justify-center rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    <Eye className="mr-1 h-3.5 w-3.5" />
                    查看
                  </button>
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex-1 inline-flex items-center justify-center rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    <Activity className="mr-1 h-3.5 w-3.5" />
                    编辑
                  </button>
                </div>
              </div>
            ))}

            {/* 新建模板卡片 */}
            <div
              onClick={() => setShowCreateModal(true)}
              className="bg-white rounded-lg shadow-sm border-2 border-dashed border-slate-200 p-5 hover:border-blue-400 hover:bg-blue-50/30 transition-colors cursor-pointer flex flex-col items-center justify-center min-h-[200px]"
            >
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                <Plus className="h-6 w-6 text-slate-400" />
              </div>
              <h3 className="font-medium text-slate-700">新建流程模板</h3>
              <p className="text-xs text-slate-500 mt-1">图形化设计流程节点</p>
            </div>
          </div>
        </div>
      )}

      {/* 流程监控 Tab */}
      {activeTab === 'monitor' && (
        <div className="space-y-4">
          {/* 统计卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">运行中流程</p>
                  <p className="text-2xl font-bold text-blue-600 mt-1">{FLOW_MONITOR_DATA.totalRunning}</p>
                </div>
                <div className="rounded-full bg-blue-100 p-3">
                  <Activity className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">已完成流程</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">{FLOW_MONITOR_DATA.totalCompleted}</p>
                </div>
                <div className="rounded-full bg-emerald-100 p-3">
                  <CheckCircle className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">平均处理时长</p>
                  <p className="text-2xl font-bold text-purple-600 mt-1">{FLOW_MONITOR_DATA.avgDuration}</p>
                </div>
                <div className="rounded-full bg-purple-100 p-3">
                  <ClockIcon className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-lg p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">流程完成率</p>
                  <p className="text-2xl font-bold text-orange-600 mt-1">{FLOW_MONITOR_DATA.efficiency}%</p>
                </div>
                <div className="rounded-full bg-orange-100 p-3">
                  <TrendingUp className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </div>
          </div>

          {/* 部门统计 + 实时实例 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 部门流程统计 */}
            <div className="bg-white rounded-lg p-5 shadow-sm border border-slate-100">
              <h3 className="font-semibold text-slate-900 mb-4">各部门流程统计</h3>
              <div className="space-y-3">
                {FLOW_MONITOR_DATA.departmentStats.map((dept, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-slate-700 font-medium">{dept.name}</span>
                      <span className="text-slate-500">运行 {dept.running} / 完成 {dept.completed}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full"
                        style={{ width: `${dept.efficiency}%` }}
                      />
                    </div>
                    <div className="text-right text-xs text-slate-400 mt-0.5">完成率 {dept.efficiency}%</div>
                  </div>
                ))}
              </div>
            </div>

            {/* 实时流程实例 */}
            <div className="bg-white rounded-lg p-5 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900">实时流程实例</h3>
                <button className="text-sm text-blue-600 hover:text-blue-700">查看全部</button>
              </div>
              <div className="space-y-3">
                {FLOW_MONITOR_DATA.recentInstances.map(ins => (
                  <div key={ins.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${ins.status === 'running' ? 'bg-blue-500 animate-pulse' : ins.status === 'completed' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      <div>
                        <div className="text-sm font-medium text-slate-900">{ins.name}</div>
                        <div className="text-xs text-slate-500">{ins.flow} · {ins.initiator}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-500">{ins.currentStep}</div>
                      <div className="text-xs text-slate-400">{ins.startTime}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 历史记录 Tab */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="搜索历史流程..."
                  className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm w-64 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                <Filter className="mr-1.5 h-4 w-4" />
                筛选
              </button>
            </div>
            <button
              onClick={() => toast.success('历史记录已导出')}
              className="inline-flex items-center rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              <Download className="mr-1.5 h-4 w-4" />
              导出
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">流程名称</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">流程模板</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">发起人</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">完成时间</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">耗时</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">结果</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FLOW_HISTORY.map(item => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">{item.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{item.flow}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{item.initiator}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{item.completeTime}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{item.duration}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${item.result === '通过' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                        {item.result === '通过' ? <CheckCircle className="mr-1 h-3 w-3" /> : <XCircle className="mr-1 h-3 w-3" />}
                        {item.result}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button
                        onClick={() => toast.success('查看详情')}
                        className="text-blue-600 hover:text-blue-700 mr-3"
                      >
                        详情
                      </button>
                      <button
                        onClick={() => toast.success('流程已复制')}
                        className="text-slate-600 hover:text-slate-900"
                      >
                        复用
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-[1240px] rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900">{editingId ? '修改审批流程' : '新增审批流程'}</h2>
              <button
                onClick={() => {
                  resetCreateForm();
                  setShowCreateModal(false);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[72vh] space-y-4 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">流程名称</label>
                  <input
                    value={newFlow.taskTitle}
                    onChange={(e) => setNewFlow({ ...newFlow, taskTitle: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    placeholder="例如: 学院材料收集审批流程"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">创建人</label>
                  <input
                    value={newFlow.submitter}
                    onChange={(e) => setNewFlow({ ...newFlow, submitter: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    placeholder="例如: 张老师"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-slate-200">
                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h3 className="font-medium text-slate-900">流程节点画布</h3>
                    <p className="mt-1 text-sm text-slate-500">拖动画布中的节点调整位置，选择节点后可在右侧配置名称和审批人。</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => addCanvasNode('approval')}
                      className="inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      审批
                    </button>
                    <button
                      type="button"
                      onClick={() => addCanvasNode('condition')}
                      className="inline-flex items-center rounded-md bg-amber-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600"
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      条件
                    </button>
                    <button
                      type="button"
                      onClick={() => addCanvasNode('form')}
                      className="inline-flex items-center rounded-md bg-pink-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-pink-600"
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      表单
                    </button>
                    <button
                      type="button"
                      onClick={() => addCanvasNode('cc')}
                      className="inline-flex items-center rounded-md bg-indigo-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-600"
                    >
                      <Plus className="mr-1 h-4 w-4" />
                      抄送
                    </button>
                  </div>
                </div>

                <div className="grid min-h-[420px] grid-cols-1 lg:grid-cols-[1fr_280px]">
                  <div
                    ref={canvasRef}
                    className="relative min-h-[420px] overflow-auto bg-slate-50"
                    style={{
                      backgroundImage: 'radial-gradient(circle, #ddd 1px, transparent 1px)',
                      backgroundSize: '20px 20px'
                    }}
                    onMouseMove={handleNodeDrag}
                    onMouseUp={handleNodeDragEnd}
                    onMouseLeave={handleNodeDragEnd}
                  >
                    <svg width="100%" height="100%" className="absolute inset-0 min-h-[420px] min-w-[960px]">
                      <defs>
                        <marker id="approval-arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                          <polygon points="0 0, 10 3.5, 0 7" fill="#3B82F6" />
                        </marker>
                      </defs>
                      {renderCanvasConnections()}
                    </svg>
                    <div className="relative min-h-[420px] min-w-[960px]">
                      {flowCanvas.nodes.map(renderCanvasNode)}
                    </div>
                  </div>

                  <aside className="border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0">
                    {selectedNode ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-slate-900">节点配置</h4>
                          <button
                            type="button"
                            onClick={() => setSelectedNode(null)}
                            className="text-slate-400 hover:text-slate-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div>
                          <label className="mb-1 block text-sm font-medium text-slate-700">节点名称</label>
                          <input
                            value={selectedNode.label || ''}
                            onChange={(e) => updateSelectedNode({ label: e.target.value })}
                            disabled={selectedNode.type === 'start' || selectedNode.type === 'end'}
                            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
                          />
                        </div>
                        {selectedNode.type === 'approval' && (
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">审批人/负责人</label>
                            <select
                              value={
                                APPROVER_OPTIONS.some((item) => item.value === selectedNode.config?.approver)
                                  ? selectedNode.config.approver
                                  : ''
                              }
                              onChange={(e) => updateSelectedNode({
                                config: { ...(selectedNode.config || {}), approver: e.target.value }
                              })}
                              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                            >
                              <option value="" disabled>请选择负责人</option>
                              {APPROVER_OPTIONS.map((item) => (
                                <option key={item.value} value={item.value}>
                                  {item.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        {selectedNode.type === 'cc' && (
                          <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">抄送人</label>
                            <input
                              type="text"
                              value={selectedNode.config?.ccUsers || ''}
                              onChange={(e) => updateSelectedNode({
                                config: { ...(selectedNode.config || {}), ccUsers: e.target.value }
                              })}
                              placeholder="请输入抄送人，多人用逗号分隔"
                              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                            />
                            <p className="mt-1 text-xs text-slate-400">抄送人仅知晓流程，不参与审批</p>
                          </div>
                        )}
                        <div className="rounded-md bg-slate-50 p-3 text-sm text-slate-600">
                          类型: {nodeTypes.find((item) => item.type === selectedNode.type)?.label || '审批'}
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center text-slate-500">
                        <Clock className="mb-2 h-10 w-10" />
                        <p>选择一个节点进行配置</p>
                      </div>
                    )}
                  </aside>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-slate-200 p-6">
              <button
                onClick={() => {
                  resetCreateForm();
                  setShowCreateModal(false);
                }}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleCreateApproval}
                className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                新增
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal && selectedApproval && (
        <ApprovalModal
          approval={selectedApproval}
          onClose={() => setShowModal(false)}
          onApprove={(comment) => {
            console.log('审批通过:', comment);
            setShowModal(false);
          }}
          onReject={(comment) => {
            console.log('审批拒绝:', comment);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export default ApprovalFlow;
