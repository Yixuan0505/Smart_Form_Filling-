import React, { useRef, useState } from 'react';
import {
  Clock,
  Plus,
  X
} from 'lucide-react';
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
    { type: 'start', label: '开始', color: 'bg-green-500' },
    { type: 'approval', label: '审批', color: 'bg-blue-500' },
    { type: 'form', label: '表单', color: 'bg-pink-500' },
    { type: 'condition', label: '条件', color: 'bg-yellow-500' },
    { type: 'end', label: '结束', color: 'bg-gray-500' }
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">审批流程</h1>
          <p className="text-gray-600 mt-1">管理和处理填报任务的审批</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="mt-4 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 sm:mt-0"
        >
          <Plus className="mr-2 h-4 w-4" />
          新增审批流程
        </button>
      </div>

      <div className="space-y-4">
        {approvals.map((approval) => (
          <ApprovalCard
            key={approval.id}
            approval={approval}
            onApproval={handleApproval}
            onEdit={handleEditApproval}
          />
        ))}
      </div>

      {approvals.length === 0 && (
        <div className="text-center py-12">
          <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">暂无审批任务</h3>
          <p className="text-gray-600">当前没有需要处理的审批任务</p>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-[1240px] rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900">{editingId ? '修改审批流程' : '新增审批流程'}</h2>
              <button
                onClick={() => {
                  resetCreateForm();
                  setShowCreateModal(false);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[72vh] space-y-4 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">流程名称</label>
                  <input
                    value={newFlow.taskTitle}
                    onChange={(e) => setNewFlow({ ...newFlow, taskTitle: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    placeholder="例如: 学院材料收集审批流程"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">创建人</label>
                  <input
                    value={newFlow.submitter}
                    onChange={(e) => setNewFlow({ ...newFlow, submitter: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    placeholder="例如: 张老师"
                  />
                </div>
              </div>

              <div className="rounded-lg border border-gray-200">
                <div className="flex flex-col gap-3 border-b border-gray-200 p-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">流程节点画布</h3>
                    <p className="mt-1 text-sm text-gray-500">拖动画布中的节点调整位置，选择节点后可在右侧配置名称和审批人。</p>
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
                      className="inline-flex items-center rounded-md bg-yellow-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-yellow-600"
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
                  </div>
                </div>

                <div className="grid min-h-[420px] grid-cols-1 lg:grid-cols-[1fr_280px]">
                  <div
                    ref={canvasRef}
                    className="relative min-h-[420px] overflow-auto bg-gray-50"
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

                  <aside className="border-t border-gray-200 bg-white p-4 lg:border-l lg:border-t-0">
                    {selectedNode ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-gray-900">节点配置</h4>
                          <button
                            type="button"
                            onClick={() => setSelectedNode(null)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                        <div>
                          <label className="mb-1 block text-sm font-medium text-gray-700">节点名称</label>
                          <input
                            value={selectedNode.label || ''}
                            onChange={(e) => updateSelectedNode({ label: e.target.value })}
                            disabled={selectedNode.type === 'start' || selectedNode.type === 'end'}
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm disabled:bg-gray-100"
                          />
                        </div>
                        {selectedNode.type !== 'start' && selectedNode.type !== 'end' && (
                          <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">审批人/负责人</label>
                            <select
                              value={
                                APPROVER_OPTIONS.some((item) => item.value === selectedNode.config?.approver)
                                  ? selectedNode.config.approver
                                  : ''
                              }
                              onChange={(e) => updateSelectedNode({
                                config: { ...(selectedNode.config || {}), approver: e.target.value }
                              })}
                              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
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
                        <div className="rounded-md bg-gray-50 p-3 text-sm text-gray-600">
                          类型: {nodeTypes.find((item) => item.type === selectedNode.type)?.label || '审批'}
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center text-gray-500">
                        <Clock className="mb-2 h-10 w-10" />
                        <p>选择一个节点进行配置</p>
                      </div>
                    )}
                  </aside>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 border-t border-gray-200 p-6">
              <button
                onClick={() => {
                  resetCreateForm();
                  setShowCreateModal(false);
                }}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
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
