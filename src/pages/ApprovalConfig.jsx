import React, { useState, useRef } from 'react';
import { GitBranch, Plus, Trash2, Save, RotateCcw, HelpCircle, X, ArrowLeft } from 'lucide-react';

const ApprovalConfig = () => {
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
  const [showAddModal, setShowAddModal] = useState(false);
  const [newWorkflowName, setNewWorkflowName] = useState('');
  const [draggedNode, setDraggedNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);

  // 节点类型定义
  const nodeTypes = [
    { type: 'start', label: '开始', color: 'bg-emerald-500' },
    { type: 'approval', label: '审批', color: 'bg-blue-500' },
    { type: 'form', label: '表单', color: 'bg-pink-500' },
    { type: 'condition', label: '条件', color: 'bg-amber-500' },
    { type: 'end', label: '结束', color: 'bg-slate-500' }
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
    
    setSelectedWorkflow(prev => ({
      ...prev,
      nodes: prev.nodes.map(node => 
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
    const nodeType = nodeTypes.find(nt => nt.type === type);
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
    
    setSelectedWorkflow(prev => ({
      ...prev,
      nodes: [...prev.nodes, newNode]
    }));
  };

  // 删除节点
  const deleteNode = (nodeId) => {
    setSelectedWorkflow(prev => ({
      ...prev,
      nodes: prev.nodes.filter(node => node.id !== nodeId),
      connections: prev.connections.filter(conn => conn.from !== nodeId && conn.to !== nodeId)
    }));
    setSelectedNode(null);
  };

  // 保存工作流
  const saveWorkflow = () => {
    setWorkflows(prev => 
      prev.map(wf => wf.id === selectedWorkflow.id ? selectedWorkflow : wf)
    );
    alert('工作流已保存');
  };

  // 渲染节点
  const renderNode = (node) => {
    // 增强的节点验证
    if (!node || typeof node !== 'object') {
      console.error('Invalid node object:', node);
      return null;
    }
    
    if (!node.id || !node.type || typeof node.x !== 'number' || typeof node.y !== 'number') {
      console.error('Node missing required properties:', node);
      return null;
    }
    
    const nodeType = nodeTypes.find(nt => nt.type === node.type);
    
    // 如果找不到节点类型,使用默认值
    if (!nodeType) {
      console.error('Unknown node type:', node.type);
      return null;
    }
    
    const isSelected = selectedNode?.id === node.id;
    const nodeConfig = node.config || {}; // 确保 config 存在
    const nodeLabel = node.label || '未命名节点'; // 确保 label 存在
    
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
      
      const fromNode = selectedWorkflow.nodes.find(n => n && n.id === conn.from);
      const toNode = selectedWorkflow.nodes.find(n => n && n.id === conn.to);
      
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

  return (
    <div className="flex flex-col h-screen bg-slate-100 -m-6 lg:-m-8">
      {/* 顶部工具栏 */}
      <header className="bg-white shadow-sm px-5 py-3 flex items-center justify-between border-b border-slate-200">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => window.history.back()}
            className="btn-outline px-3 py-1.5 text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回
          </button>
          <h1 className="text-base font-bold text-slate-900 tracking-tight">
            审批流程配置 <span className="text-slate-300 font-mono text-xs ml-1">/ APPROVAL CONFIG</span>
          </h1>
          <button className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center text-xs">
            1
          </button>
        </div>
        <div className="flex items-center space-x-2">
          <button className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-800 flex items-center rounded-lg hover:bg-slate-100 transition-colors">
            <Trash2 className="h-4 w-4 mr-1" />
            删除流程
          </button>
          <button
            onClick={saveWorkflow}
            className="btn-primary px-3 py-1.5 text-xs"
          >
            <Save className="h-3.5 w-3.5" />
            保存
          </button>
          <button className="px-3 py-1.5 text-sm border border-blue-500 text-blue-500 rounded-lg hover:bg-blue-50 transition-colors">
            取消发布
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* 中间画布区域 - 扩展以填充空间 */}
        <main 
          ref={canvasRef}
          className="flex-1 bg-slate-50 relative overflow-auto"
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
            .filter(node => 
              node && 
              node.id && 
              node.type && 
              typeof node.x === 'number' && 
              typeof node.y === 'number'
            )
            .map(renderNode)}
        </main>

        {/* 右侧配置面板 - 调整宽度以更好地利用空间 */}
        <aside className="w-1/3 bg-white border-l border-slate-200 p-4 overflow-y-auto">
          {selectedNode ? (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-medium text-slate-800">{selectedNode.label || '未命名节点'}</h3>
                <button 
                  onClick={() => setSelectedNode(null)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              
              <div className="mb-4 border-b border-slate-200">
                <ul className="flex">
                  <li className="mr-4 pb-2 border-b-2 border-blue-500 text-blue-500 font-medium">基础设置</li>
                  <li className="mr-4 pb-2 text-slate-500">表单权限</li>
                  <li className="pb-2 text-slate-500">高级设置</li>
                </ul>
              </div>
              
              <div className="space-y-4">
                {selectedNode.type === 'approval' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">审批人</label>
                      <input 
                        type="text" 
                        value={selectedNode.config?.approver || ''}
                        onChange={(e) => {
                          const newConfig = { ...(selectedNode.config || {}), approver: e.target.value };
                          setSelectedWorkflow(prev => ({
                            ...prev,
                            nodes: prev.nodes.map(node => 
                              node.id === selectedNode.id 
                                ? { ...node, config: newConfig }
                                : node
                            )
                          }));
                          setSelectedNode(prev => ({
                            ...prev,
                            config: newConfig
                          }));
                        }}
                        className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" 
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">多人审批时采用的审批方式</label>
                      <div className="space-y-2">
                        <label className="flex items-center">
                          <input type="radio" name="approval-type" className="mr-2" />
                          <span className="text-sm text-slate-700">会签(须所有审批人同意)</span>
                        </label>
                        <label className="flex items-center">
                          <input type="radio" name="approval-type" className="mr-2" defaultChecked />
                          <span className="text-sm text-slate-700">或签(一名审批人处理即可)</span>
                        </label>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">审批人为空时</label>
                      <div className="space-y-2">
                        <label className="flex items-center">
                          <input type="radio" name="empty-approval" className="mr-2" />
                          <span className="text-sm text-slate-700">自动完成</span>
                        </label>
                        <label className="flex items-center">
                          <input type="radio" name="empty-approval" className="mr-2" defaultChecked />
                          <span className="text-sm text-slate-700">自动转交流程实例管理员</span>
                        </label>
                      </div>
                    </div>
                  </>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">消息通知类型</label>
                  <select className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm">
                    <option>请选择</option>
                    <option>邮件通知</option>
                    <option>系统通知</option>
                  </select>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">数据变更日志</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">按钮配置</label>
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
            <div className="flex flex-col items-center justify-center h-full text-slate-500">
              <GitBranch className="h-12 w-12 mb-2" />
              <p>选择一个节点进行配置</p>
            </div>
          )}
        </aside>
      </div>

      {/* 添加新工作流模态框 */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">新建审批流程</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">流程名称</label>
                  <input
                    type="text"
                    value={newWorkflowName}
                    onChange={(e) => setNewWorkflowName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="请输入流程名称"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    if (newWorkflowName) {
                      const newWorkflow = {
                        id: Date.now(),
                        name: newWorkflowName,
                        nodes: [
                          { id: 'start', type: 'start', x: 100, y: 100, label: '开始', config: {} },
                          { id: 'end', type: 'end', x: 700, y: 100, label: '结束', config: {} }
                        ],
                        connections: []
                      };
                      setWorkflows([...workflows, newWorkflow]);
                      setSelectedWorkflow(newWorkflow);
                      setNewWorkflowName('');
                      setShowAddModal(false);
                    }
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  创建
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalConfig;
