import React, { useState, useEffect, useRef } from 'react';
import { Calendar, GitBranch, FileText, Users, Image, Eye, BarChart3, Type, CheckSquare, X, Save, Plus, Settings } from 'lucide-react';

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
      { type: 'start', label: '开始', color: 'bg-green-500' },
      { type: 'approval', label: '审批', color: 'bg-blue-500' },
      { type: 'form', label: '表单', color: 'bg-pink-500' },
      { type: 'condition', label: '条件', color: 'bg-yellow-500' },
      { type: 'end', label: '结束', color: 'bg-gray-500' },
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
      setSelectedNode(null);
    };

    // 保存工作流
    const saveWorkflow = () => {
      setWorkflows((prev) =>
        prev.map((wf) => wf.id === selectedWorkflow.id ? selectedWorkflow : wf)
      );
      alert('工作流已保存');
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
                  className="mr-1 text-gray-500 hover:text-gray-700"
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
                  className="mr-1 text-gray-500 hover:text-gray-700"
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
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">选择审批人</h3>
                <button
                  onClick={() => setShowApproverModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="mb-4">
                <div className="flex border-b border-gray-200">
                  <button
                    onClick={() => setSelectedApproverType('person')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 ${
                      selectedApproverType === 'person'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    指定角色
                  </button>
                  <button
                    onClick={() => setSelectedApproverType('role')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 ${
                      selectedApproverType === 'role'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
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
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <span className="text-red-500">*</span> 请选择审批角色
                      </label>
                      <div className="border border-gray-300 rounded-md p-3 max-h-32 overflow-y-auto">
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
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        <span className="text-red-500">*</span> 请选择审批用户
                      </label>
                      <input
                        type="text"
                        placeholder="请输入用户名称"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm mb-3"
                      />
                      <div className="border border-gray-300 rounded-md p-3 max-h-60 overflow-y-auto">
                        {renderUserTree(userTree)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowApproverModal(false)}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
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
      <div className="flex flex-col h-[600px] bg-gray-100 rounded-lg">
        <header className="bg-white shadow-sm px-4 py-2 flex items-center justify-between border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <h1 className="text-lg font-medium text-gray-800">审批流程配置</h1>
            <select
              value={selectedApprovalWorkflowId}
              onChange={(e) => handleApprovalWorkflowChange(e.target.value)}
              className="h-8 min-w-[220px] rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-700 focus:border-transparent focus:ring-2 focus:ring-blue-500"
            >
              <option value="">请选择审批流程</option>
              {approvalWorkflowOptions.map((workflow) => (
                <option key={workflow.id} value={workflow.id}>
                  {workflow.taskTitle}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => addNode('approval')}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 flex items-center"
            >
              <GitBranch className="h-4 w-4 mr-1" />
              审批
            </button>
            <button
              onClick={() => addNode('cc')}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 flex items-center"
            >
              <Users className="h-4 w-4 mr-1" />
              抄送
            </button>
            <button
              onClick={() => addNode('notify')}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 flex items-center"
            >
              <FileText className="h-4 w-4 mr-1" />
              通知
            </button>
            <button
              onClick={saveWorkflow}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 flex items-center"
            >
              <Save className="h-4 w-4 mr-1" />
              保存
            </button>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          <main
            ref={canvasRef}
            className="flex-1 bg-gray-50 relative overflow-auto"
            style={{
              backgroundImage: 'radial-gradient(circle, #ddd 1px, transparent 1px)',
              backgroundSize: '20px 20px'
            }}
            onMouseMove={handleNodeDrag}
            onMouseUp={handleNodeDragEnd}
            onMouseLeave={handleNodeDragEnd}
          >
            <svg width="100%" height="100%" className="absolute inset-0">
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#3B82F6" />
                </marker>
              </defs>
              {renderConnections()}
            </svg>
            
            {selectedWorkflow && selectedWorkflow.nodes && selectedWorkflow.nodes
              .filter((node) =>
                node &&
                node.id &&
                node.type &&
                typeof node.x === 'number' &&
                typeof node.y === 'number'
              )
              .map(renderNode)}
          </main>

          <aside className="w-1/3 bg-white border-l border-gray-200 p-4 overflow-y-auto">
            {selectedNode ? (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-800">{selectedNode.label || '未命名节点'}</h3>
                  <button
                    onClick={() => setSelectedNode(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                
                <div className="mb-4 border-b border-gray-200">
                  <ul className="flex">
                    <li className="mr-4 pb-2 border-b-2 border-blue-500 text-blue-500 font-medium">基础设置</li>
                    <li className="mr-4 pb-2 text-gray-500">表单权限</li>
                    <li className="pb-2 text-gray-500">高级设置</li>
                  </ul>
                </div>
                
                <div className="space-y-4">
                  {selectedNode.type === 'approval' && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">审批人</label>
                        <button
                          onClick={() => setShowApproverModal(true)}
                          className="w-full border border-gray-300 rounded-md py-2 px-4 text-gray-700 flex items-center justify-center"
                        >
                          + 添加审批人
                        </button>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">多人审批时采用的审批方式</label>
                        <div className="space-y-2">
                          <label className="flex items-center">
                            <input type="radio" name="approval-type" className="mr-2" />
                            <span className="text-sm text-gray-700">会签(须所有审批人同意)</span>
                          </label>
                          <label className="flex items-center">
                            <input type="radio" name="approval-type" className="mr-2" defaultChecked />
                            <span className="text-sm text-gray-700">或签(一名审批人处理即可)</span>
                          </label>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">审批人为空时</label>
                        <div className="space-y-2">
                          <label className="flex items-center">
                            <input type="radio" name="empty-approval" className="mr-2" />
                            <span className="text-sm text-gray-700">自动完成</span>
                          </label>
                          <label className="flex items-center">
                            <input type="radio" name="empty-approval" className="mr-2" defaultChecked />
                            <span className="text-sm text-gray-700">自动转交流程实例管理员</span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}
                  
                  {selectedNode.type === 'notify' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">通知对象</label>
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
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                      />
                    </div>
                  )}
                  
                  {selectedNode.type === 'cc' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">抄送对象</label>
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
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                      />
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">消息通知类型</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-100">
                      <option>请选择</option>
                      <option>邮件通知</option>
                      <option>短信通知</option>
                      <option>系统通知</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">数据变更日志</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">按钮配置</label>
                    <button className="w-full py-2 border border-blue-500 text-blue-500 rounded-md text-sm flex items-center justify-center">
                      <Plus className="h-4 w-4 mr-1" />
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
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <GitBranch className="h-12 w-12 mb-2" />
                <p>选择一个节点进行配置</p>
              </div>
            )}
          </aside>
        </div>
        
        <ApproverModal />
      </div>
    );
  };

export default ApprovalConfigContent;
