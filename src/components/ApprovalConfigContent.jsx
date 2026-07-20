import React, { useState, useEffect, useRef } from 'react';
import { Calendar, GitBranch, FileText, Users, Image, Eye, BarChart3, Type, CheckSquare, X, Save, Plus, Settings, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { save, pushInbox, logAudit } from '@/lib/store';

const APPROVAL_WORKFLOWS_STORAGE_KEY = 'smart-form-approval-workflows';
  // 审批流程配置组件
  const ApprovalConfigContent = () => {
    // 将所有useState移到组件顶部
    const [workflows, setWorkflows] = useState([
      {
        id: 1,
        name: '教学评估审批流程',
        nodes: [
          { id: 'start', type: 'start', x: 100, y: 100, label: '开始', config: {} },
          { id: 'approval1', type: 'approval', x: 300, y: 100, label: '系主任审核', config: { approver: '李主任' } },
          { id: 'approval2', type: 'approval', x: 500, y: 100, label: '教务处审核', config: { approver: '王处长' } },
          { id: 'end', type: 'end', x: 700, y: 100, label: '结束', config: {} }
        ],
        connections: [
          { from: 'start', to: 'approval1' },
          { from: 'approval1', to: 'approval2' },
          { from: 'approval2', to: 'end' }
        ]
      }
    ]);

    const [selectedWorkflow, setSelectedWorkflow] = useState(workflows[0]);
    const [selectedNode, setSelectedNode] = useState(null);
    const [draggedNode, setDraggedNode] = useState(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [showApproverModal, setShowApproverModal] = useState(false);
    const [selectedApproverType, setSelectedApproverType] = useState('person');
    const [expandedNodes, setExpandedNodes] = useState(new Set(['college']));
    const [selectedOrgs, setSelectedOrgs] = useState(new Set());
    const [approvalWorkflowOptions, setApprovalWorkflowOptions] = useState([]);
    const [selectedApprovalWorkflowId, setSelectedApprovalWorkflowId] = useState('');
    const [hasApproval, setHasApproval] = useState(true);
    const [editingNodeId, setEditingNodeId] = useState(null);
    const [editingNodeLabel, setEditingNodeLabel] = useState('');

    const canvasRef = useRef(null);

    useEffect(() => {
      const loadApprovalWorkflowOptions = () => {
        try {
          const storedWorkflows = JSON.parse(localStorage.getItem(APPROVAL_WORKFLOWS_STORAGE_KEY) || '[]');
          setApprovalWorkflowOptions(Array.isArray(storedWorkflows) ? storedWorkflows : []);
        } catch (error) {
          console.error('读取审批流程列表失败:', error);
          setApprovalWorkflowOptions([]);
        }
      };

      loadApprovalWorkflowOptions();
      window.addEventListener('storage', loadApprovalWorkflowOptions);
      return () => window.removeEventListener('storage', loadApprovalWorkflowOptions);
    }, []);

    // 节点类型定义
    const nodeTypes = [
      { type: 'start', label: '开始', color: 'bg-emerald-500' },
      { type: 'approval', label: '审批', color: 'bg-blue-500' },
      { type: 'form', label: '表单', color: 'bg-pink-500' },
      { type: 'condition', label: '条件', color: 'bg-yellow-500' },
      { type: 'end', label: '结束', color: 'bg-slate-500' },
      { type: 'notify', label: '通知', color: 'bg-purple-500' },
      { type: 'cc', label: '抄送', color: 'bg-indigo-500' }
    ];

    // 处理节点拖拽开始
    const handleNodeDragStart = (e, node) => {
      if (!canvasRef.current || !node) return;

      const rect = canvasRef.current.getBoundingClientRect();
      setDraggedNode(node);
      setDragOffset({
        x: e.clientX - rect.left - node.x,
        y: e.clientY - rect.top - node.y
      });
    };

    // 处理节点拖拽
    const handleNodeDrag = (e) => {
      if (!draggedNode || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const newX = e.clientX - rect.left - dragOffset.x;
      const newY = e.clientY - rect.top - dragOffset.y;

      setSelectedWorkflow((prev) => ({
        ...prev,
        nodes: prev.nodes.map((node) =>
          node.id === draggedNode.id 
            ? { ...node, x: newX, y: newY }
            : node
        )
      }));
    };

    // 处理节点拖拽结束
    const handleNodeDragEnd = () => {
      setDraggedNode(null);
      setDragOffset({ x: 0, y: 0 });
    };

    // 添加新节点
    const addNode = (type) => {
      const nodeType = nodeTypes.find((nt) => nt.type === type);
      if (!nodeType) {
        console.error('Unknown node type:', type);
        return;
      }

      const newNode = {
        id: `node_${Date.now()}`,
        type,
        x: 200,
        y: 200,
        label: nodeType.label,
        config: {}
      };

      setSelectedWorkflow((prev) => ({
        ...prev,
        nodes: [...prev.nodes, newNode]
      }));
    };

    // 删除节点
    const deleteNode = (nodeId) => {
      setSelectedWorkflow((prev) => ({
        ...prev,
        nodes: prev.nodes.filter((node) => node.id !== nodeId),
        connections: prev.connections.filter((conn) => conn.from !== nodeId && conn.to !== nodeId)
      }));
      if (selectedNode?.id === nodeId) setSelectedNode(null);
    };

    // 开始编辑节点名称
    const startEditNode = (node) => {
      setEditingNodeId(node.id);
      setEditingNodeLabel(node.label || '');
    };

    // 保存节点名称
    const saveEditNode = (nodeId) => {
      const newLabel = editingNodeLabel.trim();
      if (newLabel) {
        setSelectedWorkflow((prev) => ({
          ...prev,
          nodes: prev.nodes.map((node) =>
            node.id === nodeId ? { ...node, label: newLabel } : node
          )
        }));
        if (selectedNode?.id === nodeId) {
          setSelectedNode((prev) => ({ ...prev, label: newLabel }));
        }
      }
      setEditingNodeId(null);
      setEditingNodeLabel('');
    };

    // 保存工作流
    const saveWorkflow = () => {
      setWorkflows((prev) => {
        const updated = prev.map((wf) => wf.id === selectedWorkflow.id ? selectedWorkflow : wf);
        save(APPROVAL_WORKFLOWS_STORAGE_KEY, updated);   // 持久化（刷新不丢）
        return updated;
      });
      // 抄送落地：把工作流中所有抄送节点的人加入收件箱
      let ccCount = 0;
      (selectedWorkflow.nodes || []).forEach((n) => {
        if (n.type === 'cc' && n.config && n.config.ccUsers) {
          // ccUsers 可能是逗号分隔的字符串
          String(n.config.ccUsers).split(/[,，、\s]+/).filter(Boolean).forEach((name) => {
            pushInbox({
              title: '抄送通知',
              message: `你被加入「${selectedWorkflow.name}」的「${n.label}」抄送节点，可查阅相关流程。`,
              to: name,
              type: 'cc',
            });
            ccCount++;
          });
        }
      });
      logAudit({ module: '审批配置', action: '保存工作流', target: selectedWorkflow.name, detail: ccCount ? `已通知 ${ccCount} 位抄送人` : '' });
      toast.success(ccCount > 0 ? `工作流已保存，已向 ${ccCount} 位抄送人发送通知` : '工作流已保存');
    };

    const buildWorkflowFromApproval = (approval) => {
      const approvalSteps = approval.steps || [];
      const nodes = [
        { id: 'start', type: 'start', x: 100, y: 100, label: '开始', config: {} },
        ...approvalSteps.map((step, index) => ({
          id: `approval_${approval.id}_${index}`,
          type: 'approval',
          x: 300 + index * 200,
          y: 100,
          label: step.name,
          config: { approver: step.approver }
        })),
        { id: 'end', type: 'end', x: 300 + approvalSteps.length * 200, y: 100, label: '结束', config: {} }
      ];

      return {
        id: approval.id,
        name: approval.taskTitle,
        nodes,
        connections: nodes.slice(0, -1).map((node, index) => ({
          from: node.id,
          to: nodes[index + 1].id
        }))
      };
    };

    const handleApprovalWorkflowChange = (value) => {
      setSelectedApprovalWorkflowId(value);
      setSelectedNode(null);

      if (!value) return;

      const selectedApproval = approvalWorkflowOptions.find((workflow) => String(workflow.id) === value);
      if (selectedApproval) {
        setSelectedWorkflow(buildWorkflowFromApproval(selectedApproval));
      }
    };

    // 渲染节点
    const renderNode = (node) => {
      if (!node || typeof node !== 'object') {
        console.error('Invalid node object:', node);
        return null;
      }

      if (!node.id || !node.type || typeof node.x !== 'number' || typeof node.y !== 'number') {
        console.error('Node missing required properties:', node);
        return null;
      }

      const nodeType = nodeTypes.find((nt) => nt.type === node.type);

      if (!nodeType) {
        console.error('Unknown node type:', node.type);
        return null;
      }

      const isSelected = selectedNode?.id === node.id;
      const nodeConfig = node.config || {};
      const nodeLabel = node.label || '未命名节点';

      return (
        <div
          key={node.id}
          className={`absolute ${nodeType.color} text-white rounded-lg p-3 cursor-move shadow-md ${
            isSelected ? 'ring-2 ring-blue-300' : ''
          }`}
          style={{ left: node.x, top: node.y, minWidth: '120px' }}
          onClick={() => setSelectedNode(node)}
          onMouseDown={(e) => handleNodeDragStart(e, node)}
        >
          <div className="flex items-center justify-between">
            <span className="font-medium">{nodeLabel}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteNode(node.id);
              }}
              className="text-white hover:text-red-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {nodeConfig.approver && (
            <div className="text-xs mt-1 opacity-90">
              审批人: {nodeConfig.approver}
            </div>
          )}
          {nodeConfig.notifyUsers && (
            <div className="text-xs mt-1 opacity-90">
              通知: {nodeConfig.notifyUsers}
            </div>
          )}
          {nodeConfig.ccUsers && (
            <div className="text-xs mt-1 opacity-90">
              抄送: {nodeConfig.ccUsers}
            </div>
          )}
        </div>
      );
    };

    // 渲染连接线
    const renderConnections = () => {
      if (!selectedWorkflow || !selectedWorkflow.connections || !selectedWorkflow.nodes) {
        return null;
      }

      return selectedWorkflow.connections.map((conn, index) => {
        if (!conn || !conn.from || !conn.to) {
          console.error('Invalid connection:', conn);
          return null;
        }

        const fromNode = selectedWorkflow.nodes.find((n) => n && n.id === conn.from);
        const toNode = selectedWorkflow.nodes.find((n) => n && n.id === conn.to);

        if (!fromNode || !toNode) {
          console.error('Connection nodes not found:', conn);
          return null;
        }

        const fromX = fromNode.x + 60;
        const fromY = fromNode.y + 30;
        const toX = toNode.x + 60;
        const toY = toNode.y + 30;

        return (
          <line
            key={index}
            x1={fromX}
            y1={fromY}
            x2={toX}
            y2={toY}
            stroke="#3B82F6"
            strokeWidth="2"
            markerEnd="url(#arrowhead)"
          />
        );
      });
    };

    // 审批人选择弹窗组件
    const ApproverModal = () => {
      if (!showApproverModal) return null;

      const orgTree = {
        id: 'college',
        name: '某学院',
        children: [
          {
            id: 'command',
            name: '指挥学院',
            children: [
              { id: 'comprehensive', name: '综合室' },
              { id: 'command-dept', name: '指挥系1' }
            ]
          },
          { id: 'info', name: '信息学院' },
          { id: 'admin', name: '行政处' },
          { id: 'finance', name: '财务处' },
          { id: 'research', name: '科研处' }
        ]
      };

      const userTree = {
        id: 'college',
        name: '某某学院',
        children: [
          {
            id: 'command',
            name: '指挥学院',
            children: [
              {
                id: 'comprehensive',
                name: '综合室',
                children: [
                  { id: 'zhangsan', name: '张三' },
                  { id: 'lisi', name: '李四' }
                ]
              },
              { id: 'command-dept', name: '指挥系1' }
            ]
          },
          { id: 'info', name: '信息学院' },
          { id: 'admin', name: '行政处' },
          { id: 'finance', name: '财务处' },
          { id: 'research', name: '科研处' }
        ]
      };

      const toggleNode = (nodeId) => {
        const newExpanded = new Set(expandedNodes);
        if (newExpanded.has(nodeId)) {
          newExpanded.delete(nodeId);
        } else {
          newExpanded.add(nodeId);
        }
        setExpandedNodes(newExpanded);
      };

      const toggleOrgSelection = (orgId) => {
        const newSelected = new Set(selectedOrgs);
        if (newSelected.has(orgId)) {
          newSelected.delete(orgId);
        } else {
          newSelected.add(orgId);
        }
        setSelectedOrgs(newSelected);
      };

      const renderOrgTree = (node, level = 0) => {
        const hasChildren = node.children && node.children.length > 0;
        const isExpanded = expandedNodes.has(node.id);
        const isSelected = selectedOrgs.has(node.id);

        return (
          <div key={node.id} className="ml-4">
            <div
              className={`flex items-center py-1 ${level > 0 ? 'ml-4' : ''}`}
              style={{ paddingLeft: `${level * 16}px` }}
            >
              {hasChildren ? (
                <button
                  onClick={() => toggleNode(node.id)}
                  className="mr-1 text-slate-500 hover:text-slate-700"
                >
                  {isExpanded ? '−' : '+'}
                </button>
              ) : (
                <span className="w-4 mr-1"></span>
              )}
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="mr-2"
                  checked={isSelected}
                  onChange={() => toggleOrgSelection(node.id)}
                />
                <span className="text-sm">{node.name}</span>
              </label>
            </div>
            {hasChildren && isExpanded && (
              <div>
                {node.children.map((child) => renderOrgTree(child, level + 1))}
              </div>
            )}
          </div>
        );
      };

      const renderUserTree = (node, level = 0) => {
        const hasChildren = node.children && node.children.length > 0;
        const isExpanded = expandedNodes.has(node.id);
        const isSelected = selectedOrgs.has(node.id);

        return (
          <div key={node.id} className="ml-4">
            <div
              className={`flex items-center py-1 ${level > 0 ? 'ml-4' : ''}`}
              style={{ paddingLeft: `${level * 16}px` }}
            >
              {hasChildren ? (
                <button
                  onClick={() => toggleNode(node.id)}
                  className="mr-1 text-slate-500 hover:text-slate-700"
                >
                  {isExpanded ? '−' : '+'}
                </button>
              ) : (
                <span className="w-4 mr-1"></span>
              )}
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="mr-2"
                  checked={isSelected}
                  onChange={() => toggleOrgSelection(node.id)}
                />
                <span className="text-sm">{node.name}</span>
              </label>
            </div>
            {hasChildren && isExpanded && (
              <div>
                {node.children.map((child) => renderUserTree(child, level + 1))}
              </div>
            )}
          </div>
        );
      };

      return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-slate-900">选择审批人</h3>
                <button
                  onClick={() => setShowApproverModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="mb-4">
                <div className="flex border-b border-slate-200">
                  <button
                    onClick={() => setSelectedApproverType('person')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 ${
                      selectedApproverType === 'person'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    指定角色
                  </button>
                  <button
                    onClick={() => setSelectedApproverType('role')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 ${
                      selectedApproverType === 'role'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    指定用户
                  </button>
                </div>
              </div>
              
              <div className="mb-6">
                {selectedApproverType === 'person' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        <span className="text-red-500">*</span> 请选择审批角色
                      </label>
                      <div className="border border-slate-300 rounded-md p-3 max-h-32 overflow-y-auto">
                        <div className="space-y-2">
                          <label className="flex items-center">
                            <input type="checkbox" className="mr-2" />
                            <span className="text-sm">部门正职/系主任</span>
                          </label>
                          <label className="flex items-center">
                            <input type="checkbox" className="mr-2" />
                            <span className="text-sm">部门副职/系副主任</span>
                          </label>
                          <label className="flex items-center">
                            <input type="checkbox" className="mr-2" />
                            <span className="text-sm">普通用户</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {selectedApproverType === 'role' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        <span className="text-red-500">*</span> 请选择审批用户
                      </label>
                      <input
                        type="text"
                        placeholder="请输入用户名称"
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm mb-3"
                      />
                      <div className="border border-slate-300 rounded-md p-3 max-h-60 overflow-y-auto">
                        {renderUserTree(userTree)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowApproverModal(false)}
                  className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setShowApproverModal(false);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    };

    return (
      <div className="flex flex-col h-[440px] bg-slate-100 rounded-lg">
        <header className="bg-white shadow-sm px-4 py-2 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center space-x-4">
            <h1 className="text-lg font-medium text-slate-800">审批流程配置</h1>
            <div className="flex items-center gap-2 ml-4">
              <span className="text-sm text-slate-600">是否审批：</span>
              <label className="flex items-center gap-1 cursor-pointer">
                <input
                  type="radio"
                  name="hasApproval"
                  checked={hasApproval}
                  onChange={() => setHasApproval(true)}
                  className="text-blue-600"
                />
                <span className="text-sm text-slate-700">是</span>
              </label>
              <label className="flex items-center gap-1 cursor-pointer ml-3">
                <input
                  type="radio"
                  name="hasApproval"
                  checked={!hasApproval}
                  onChange={() => setHasApproval(false)}
                  className="text-blue-600"
                />
                <span className="text-sm text-slate-700">否</span>
              </label>
            </div>
            {hasApproval && (
              <select
                value={selectedApprovalWorkflowId}
                onChange={(e) => handleApprovalWorkflowChange(e.target.value)}
                className="h-8 min-w-[220px] rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:border-transparent focus:ring-2 focus:ring-blue-500"
              >
                <option value="">请选择审批流程</option>
                {approvalWorkflowOptions.map((workflow) => (
                  <option key={workflow.id} value={workflow.id}>
                    {workflow.taskTitle}
                  </option>
                ))}
              </select>
            )}
          </div>
          {hasApproval && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => addNode('approval')}
                className="px-3 py-1 text-sm text-slate-600 hover:text-slate-800 flex items-center"
              >
                <GitBranch className="h-4 w-4 mr-1" />
                审批
              </button>
              <button
                onClick={() => addNode('cc')}
                className="px-3 py-1 text-sm text-slate-600 hover:text-slate-800 flex items-center"
              >
                <Users className="h-4 w-4 mr-1" />
                抄送
              </button>
              <button
                onClick={() => addNode('notify')}
                className="px-3 py-1 text-sm text-slate-600 hover:text-slate-800 flex items-center"
              >
                <FileText className="h-4 w-4 mr-1" />
                通知
              </button>
              <button
                onClick={saveWorkflow}
                className="px-3 py-1 text-sm text-slate-600 hover:text-slate-800 flex items-center"
              >
                <Save className="h-4 w-4 mr-1" />
                保存
              </button>
            </div>
          )}
        </header>

        {hasApproval ? (
          <div className="flex flex-1 overflow-hidden">
            <main className="flex-1 bg-white overflow-auto p-4">
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-3">
                  <h3 className="text-sm font-semibold text-slate-700 mb-0.5">有审批流程</h3>
                  <p className="text-xs text-slate-400">下方为完整流程，点击按钮添加审批节点</p>
                </div>

                {/* 流程步骤图 */}
                <div className="relative">
                  {/* 第一行：固定流程 */}
                  <div className="flex items-start justify-center gap-1 flex-wrap mb-6">
                    {[
                      { label: '开始', desc: '任务启动', color: 'bg-slate-100 border-slate-300', text: 'text-slate-700' },
                      { label: '创建任务', desc: '配置填报内容', color: 'bg-blue-50 border-blue-200', text: 'text-blue-700' },
                      { label: '分发并填报', desc: '下发至填报人', color: 'bg-indigo-50 border-indigo-200', text: 'text-indigo-700' },
                      { label: '收集任务信息', desc: '汇总填报数据', color: 'bg-purple-50 border-purple-200', text: 'text-purple-700' },
                      { label: '查看是否需要\n合并或二次编辑', desc: '数据审核', color: 'bg-amber-50 border-amber-200', text: 'text-amber-700' },
                    ].map((item, index, arr) => (
                      <React.Fragment key={index}>
                        <div className="flex flex-col items-center">
                          <div className={`h-9 w-9 rounded-full ${item.color} border-2 flex items-center justify-center`}>
                            <span className={`text-[11px] font-bold ${item.text}`}>{index + 1}</span>
                          </div>
                          <span className="text-[11px] text-slate-600 mt-1 max-w-[70px] text-center leading-tight whitespace-pre-line">{item.label}</span>
                          <span className="text-[10px] text-slate-400">{item.desc}</span>
                        </div>
                        {index < arr.length - 1 && (
                          <div className="flex items-center mt-4 mx-0.5">
                            <div className="h-0.5 w-4 bg-slate-300" />
                            <div className="w-0 h-0 border-t-[4px] border-b-[4px] border-l-[6px] border-t-transparent border-b-transparent border-l-slate-300" />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  {/* 向下箭头到审批区域 */}
                  <div className="flex justify-center mb-3">
                    <div className="flex flex-col items-center">
                      <div className="w-0.5 h-5 bg-slate-300" />
                      <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-slate-300" />
                    </div>
                  </div>

                  {/* 审批流程拖拽区域 */}
                  <div className="mx-8 mb-6 border-2 border-dashed border-blue-300 rounded-xl bg-blue-50/50 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <GitBranch className="h-4 w-4 text-blue-500" />
                        <span className="text-sm font-semibold text-blue-700">审批流程</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => addNode('approval')} className="px-3 py-1 text-xs bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center gap-1">
                          <Plus className="h-3 w-3" />添加审批节点
                        </button>
                        <button onClick={() => addNode('cc')} className="px-3 py-1 text-xs bg-slate-500 text-white rounded-md hover:bg-slate-600 flex items-center gap-1">
                          <Plus className="h-3 w-3" />添加抄送节点
                        </button>
                        <button onClick={() => addNode('notify')} className="px-3 py-1 text-xs bg-slate-500 text-white rounded-md hover:bg-slate-600 flex items-center gap-1">
                          <Plus className="h-3 w-3" />添加通知节点
                        </button>
                      </div>
                    </div>

                    {selectedWorkflow && selectedWorkflow.nodes && selectedWorkflow.nodes.length > 0 ? (
                      <div className="flex items-center flex-wrap gap-2 min-h-[60px]">
                        {selectedWorkflow.nodes
                          .filter(n => n && n.id && n.type)
                          .map((node, idx, arr) => (
                            <React.Fragment key={node.id}>
                              <div className="relative group">
                                <div
                                  onClick={() => setSelectedNode(node)}
                                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 cursor-pointer transition-colors ${
                                    selectedNode?.id === node.id
                                      ? 'border-blue-500 bg-blue-100 shadow-sm'
                                      : 'border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50'
                                  }`}
                                >
                                  <div className={`h-7 w-7 rounded-full flex items-center justify-center ${
                                    node.type === 'approval' ? 'bg-blue-100 text-blue-600' :
                                    node.type === 'cc' ? 'bg-purple-100 text-purple-600' :
                                    'bg-amber-100 text-amber-600'
                                  }`}>
                                    {node.type === 'approval' ? <GitBranch className="h-4 w-4" /> :
                                     node.type === 'cc' ? <Users className="h-4 w-4" /> :
                                     <FileText className="h-4 w-4" />}
                                  </div>
                                  <div>
                                    {editingNodeId === node.id ? (
                                      <input
                                        type="text"
                                        value={editingNodeLabel}
                                        onChange={(e) => setEditingNodeLabel(e.target.value)}
                                        onBlur={() => saveEditNode(node.id)}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') saveEditNode(node.id);
                                          if (e.key === 'Escape') { setEditingNodeId(null); setEditingNodeLabel(''); }
                                        }}
                                        className="text-sm font-medium border border-blue-300 rounded px-1 py-0.5 w-28 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        autoFocus
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                    ) : (
                                      <p className="text-sm font-medium text-slate-700">{node.label || '未命名节点'}</p>
                                    )}
                                    <p className="text-xs text-slate-400">
                                      {node.type === 'approval' ? '审批' : node.type === 'cc' ? '抄送' : '通知'}
                                    </p>
                                  </div>
                                </div>
                                {/* 操作按钮 */}
                                <div className="absolute -top-2 -right-2 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <button
                                    onClick={(e) => { e.stopPropagation(); startEditNode(node); }}
                                    className="h-5 w-5 rounded-full bg-white border border-slate-300 flex items-center justify-center hover:bg-blue-50 hover:border-blue-400"
                                    title="重命名"
                                  >
                                    <Pencil className="h-2.5 w-2.5 text-blue-500" />
                                  </button>
                                  <button
                                    onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }}
                                    className="h-5 w-5 rounded-full bg-white border border-slate-300 flex items-center justify-center hover:bg-red-50 hover:border-red-400"
                                    title="删除"
                                  >
                                    <Trash2 className="h-2.5 w-2.5 text-red-500" />
                                  </button>
                                </div>
                              </div>
                              {idx < arr.length - 1 && (
                                <div className="flex items-center">
                                  <div className="h-0.5 w-3 bg-blue-300" />
                                  <div className="w-0 h-0 border-t-[3px] border-b-[3px] border-l-[5px] border-t-transparent border-b-transparent border-l-blue-300" />
                                </div>
                              )}
                            </React.Fragment>
                          ))}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-4 text-slate-400">
                        <GitBranch className="h-6 w-6 mb-1" />
                        <p className="text-xs">点击上方按钮添加审批/抄送/通知节点</p>
                      </div>
                    )}
                  </div>

                  {/* 向下箭头到后置流程 */}
                  <div className="flex justify-center mb-3">
                    <div className="flex flex-col items-center">
                      <div className="w-0.5 h-5 bg-slate-300" />
                      <div className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[6px] border-l-transparent border-r-transparent border-t-slate-300" />
                    </div>
                  </div>

                  {/* 第二行：后置流程 */}
                  <div className="flex items-start justify-center gap-1 flex-wrap">
                    {[
                      { label: '回到创建人查看\n是否需要再次处理', desc: '创建人复核', color: 'bg-rose-50 border-rose-200', text: 'text-rose-700', num: 6 },
                      { label: '归档', desc: '任务完成存档', color: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700', num: 7 },
                    ].map((item, index, arr) => (
                      <React.Fragment key={index}>
                        <div className="flex flex-col items-center">
                          <div className={`h-9 w-9 rounded-full ${item.color} border-2 flex items-center justify-center`}>
                            <span className={`text-[11px] font-bold ${item.text}`}>{item.num}</span>
                          </div>
                          <span className="text-[11px] text-slate-600 mt-1 max-w-[70px] text-center leading-tight whitespace-pre-line">{item.label}</span>
                          <span className="text-[10px] text-slate-400">{item.desc}</span>
                        </div>
                        {index < arr.length - 1 && (
                          <div className="flex items-center mt-4 mx-0.5">
                            <div className="h-0.5 w-4 bg-slate-300" />
                            <div className="w-0 h-0 border-t-[4px] border-b-[4px] border-l-[6px] border-t-transparent border-b-transparent border-l-slate-300" />
                          </div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            </main>

            <aside className="w-[280px] bg-white border-l border-slate-200 p-3 overflow-y-auto text-xs">
              {selectedNode ? (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-medium text-slate-800">{selectedNode.label || '未命名节点'}</h3>
                    <button
                      onClick={() => setSelectedNode(null)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  
                  <div className="mb-3 border-b border-slate-200">
                    <ul className="flex text-xs">
                      <li className="mr-3 pb-1.5 border-b-2 border-blue-500 text-blue-500 font-medium">基础设置</li>
                      <li className="mr-3 pb-1.5 text-slate-500">表单权限</li>
                      <li className="pb-1.5 text-slate-500">高级设置</li>
                    </ul>
                  </div>
                  
                  <div className="space-y-3">
                    {selectedNode.type === 'approval' && (
                      <>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">审批人</label>
                        <button
                          onClick={() => setShowApproverModal(true)}
                          className="w-full border border-slate-300 rounded-md py-1.5 px-3 text-xs text-slate-700 flex items-center justify-center hover:bg-slate-50"
                        >
                          + 添加审批人
                        </button>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1.5">多人审批时采用的审批方式</label>
                        <div className="space-y-1.5">
                          <label className="flex items-center">
                            <input type="radio" name="approval-type" className="mr-1.5 h-3 w-3" />
                            <span className="text-xs text-slate-700">会签(须所有审批人同意)</span>
                          </label>
                          <label className="flex items-center">
                            <input type="radio" name="approval-type" className="mr-1.5 h-3 w-3" defaultChecked />
                            <span className="text-xs text-slate-700">或签(一名审批人处理即可)</span>
                          </label>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1.5">审批人为空时</label>
                        <div className="space-y-1.5">
                          <label className="flex items-center">
                            <input type="radio" name="empty-approval" className="mr-1.5 h-3 w-3" />
                            <span className="text-xs text-slate-700">自动完成</span>
                          </label>
                          <label className="flex items-center">
                            <input type="radio" name="empty-approval" className="mr-1.5 h-3 w-3" defaultChecked />
                            <span className="text-xs text-slate-700">自动转交流程实例管理员</span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}
                  
                  {selectedNode.type === 'notify' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">通知对象</label>
                      <input
                        type="text"
                        value={selectedNode.config?.notifyUsers || ''}
                        onChange={(e) => {
                          const newConfig = { ...(selectedNode.config || {}), notifyUsers: e.target.value };
                          setSelectedWorkflow((prev) => ({
                            ...prev,
                            nodes: prev.nodes.map((node) =>
                              node.id === selectedNode.id
                                ? { ...node, config: newConfig }
                                : node
                            )
                          }));
                          setSelectedNode((prev) => ({
                            ...prev,
                            config: newConfig
                          }));
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                      />
                    </div>
                  )}
                  
                  {selectedNode.type === 'cc' && (
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1">抄送对象</label>
                      <input
                        type="text"
                        value={selectedNode.config?.ccUsers || ''}
                        onChange={(e) => {
                          const newConfig = { ...(selectedNode.config || {}), ccUsers: e.target.value };
                          setSelectedWorkflow((prev) => ({
                            ...prev,
                            nodes: prev.nodes.map((node) =>
                              node.id === selectedNode.id
                                ? { ...node, config: newConfig }
                                : node
                            )
                          }));
                          setSelectedNode((prev) => ({
                            ...prev,
                            config: newConfig
                          }));
                        }}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                      />
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">消息通知类型</label>
                    <select className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs bg-slate-50">
                      <option>请选择</option>
                      <option>邮件通知</option>
                      <option>系统通知</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600">数据变更日志</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">按钮配置</label>
                    <button className="w-full py-1.5 border border-blue-500 text-blue-500 rounded-md text-xs flex items-center justify-center hover:bg-blue-50">
                      <Plus className="h-3 w-3 mr-1" />
                      自定义按钮
                    </button>
                  </div>
                  
                  <button
                    onClick={saveWorkflow}
                    className="w-full py-2 bg-blue-500 text-white rounded-md text-sm"
                  >
                    保存
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <GitBranch className="h-12 w-12 mb-2" />
                <p>选择一个节点进行配置</p>
              </div>
            )}
          </aside>
        </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-white">
            <div className="max-w-3xl w-full px-8 py-12">
              <div className="text-center mb-8">
                <GitBranch className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-slate-700 mb-2">无审批流程</h3>
                <p className="text-sm text-slate-500">当前任务无需审批，将按以下流程自动执行</p>
              </div>
              <div className="flex items-center justify-center flex-wrap gap-1">
                {['开始', '创建任务', '分发并填报', '收集任务信息', '查看是否需要合并或二次编辑', '存档'].map((step, index, arr) => (
                  <React.Fragment key={index}>
                    <div className="flex flex-col items-center">
                      <div className="h-10 w-10 rounded-full bg-emerald-100 border-2 border-emerald-300 flex items-center justify-center">
                        <span className="text-xs font-bold text-emerald-700">{index + 1}</span>
                      </div>
                      <span className="text-xs text-slate-600 mt-1.5 max-w-[80px] text-center leading-tight">{step}</span>
                    </div>
                    {index < arr.length - 1 && (
                      <div className="flex items-center mx-1 mb-5">
                        <div className="h-0.5 w-8 bg-emerald-300" />
                        <div className="w-0 h-0 border-t-4 border-b-4 border-l-6 border-t-transparent border-b-transparent border-l-emerald-300" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}
        
        <ApproverModal />
      </div>
    );
  };

export default ApprovalConfigContent;
