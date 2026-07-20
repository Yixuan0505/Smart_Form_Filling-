import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Zap, X } from 'lucide-react';
import { Switch } from './ui/switch';

const LOGIC_STORAGE_KEY = 'smart-form-logic-rules';

// 字段候选（原型内置，实际可接入表单字段）
const FIELD_OPTIONS = ['姓名', '性别', '年龄', '部门', '职位', '学历', '工作年限', '入职日期'];
const OPERATORS = ['等于', '不等于', '包含', '为空', '不为空'];
const ACTIONS = ['显示', '隐藏', '设为必填', '设为只读'];

const initialRules = [
  {
    id: 1,
    name: '博士学历显示科研信息',
    triggerField: '学历',
    operator: '等于',
    value: '博士',
    action: '显示',
    targetFields: ['工作年限', '职位'],
    enabled: true,
  },
  {
    id: 2,
    name: '未成年隐藏工作年限',
    triggerField: '年龄',
    operator: '不等于',
    value: '18',
    action: '隐藏',
    targetFields: ['工作年限'],
    enabled: false,
  },
];

const readRules = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(LOGIC_STORAGE_KEY) || '[]');
    return Array.isArray(stored) && stored.length > 0 ? stored : initialRules;
  } catch (error) {
    console.error('读取逻辑规则失败:', error);
    return initialRules;
  }
};

const emptyRule = () => ({
  name: '',
  triggerField: FIELD_OPTIONS[0],
  operator: '等于',
  value: '',
  action: '显示',
  targetFields: [],
  enabled: true,
});

// 逻辑配置内容组件：表单/Excel 设计器的「逻辑配置」标签页复用
const LogicConfigContent = () => {
  const [rules, setRules] = useState(readRules);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newRule, setNewRule] = useState(emptyRule);

  useEffect(() => {
    localStorage.setItem(LOGIC_STORAGE_KEY, JSON.stringify(rules));
  }, [rules]);

  const handleAddRule = () => {
    if (!newRule.name.trim()) {
      alert('请填写规则名称');
      return;
    }
    if (newRule.targetFields.length === 0) {
      alert('请至少选择一个目标字段');
      return;
    }
    setRules([...rules, { ...newRule, id: Date.now() }]);
    setNewRule(emptyRule());
    setShowAddModal(false);
  };

  const handleDeleteRule = (id) => {
    setRules(rules.filter((r) => r.id !== id));
  };

  const toggleRule = (id) => {
    setRules(rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)));
  };

  const toggleTarget = (field) => {
    setNewRule((prev) => ({
      ...prev,
      targetFields: prev.targetFields.includes(field)
        ? prev.targetFields.filter((f) => f !== field)
        : [...prev.targetFields, field],
    }));
  };

  const needsValue = newRule.operator !== '为空' && newRule.operator !== '不为空';

  return (
    <div className="space-y-4">
      {/* 说明 + 操作栏 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-sm text-slate-600">
          配置字段联动规则：当某字段满足条件时，对目标字段执行显示 / 隐藏 / 必填 / 只读等动作。
        </p>
        <button
          onClick={() => { setNewRule(emptyRule()); setShowAddModal(true); }}
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 mr-2" />
          添加规则
        </button>
      </div>

      {/* 规则列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">规则名称</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">触发条件</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">执行动作</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {rules.map((rule) => (
                <tr key={rule.id} className={rule.enabled ? '' : 'opacity-60'}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                    <span className="inline-flex items-center">
                      <Zap className="h-4 w-4 text-amber-500 mr-2" />
                      {rule.name}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {rule.triggerField} {rule.operator} {rule.operator === '为空' || rule.operator === '不为空' ? '' : `"${rule.value}"`}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs mr-1">{rule.action}</span>
                    {rule.targetFields.join('、')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <Switch
                      checked={rule.enabled}
                      onCheckedChange={() => toggleRule(rule.id)}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rules.length === 0 && (
          <div className="text-center py-10 text-slate-500">
            <Zap className="h-8 w-8 mx-auto mb-2 text-slate-300" />
            <p className="text-sm">暂无逻辑规则，点击右上角「添加规则」创建</p>
          </div>
        )}
      </div>

      {/* 添加规则弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4">
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <h3 className="text-lg font-semibold text-slate-900">添加逻辑规则</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">规则名称</label>
                <input
                  type="text"
                  value={newRule.name}
                  onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                  placeholder="例如：博士学历显示科研信息"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">触发字段</label>
                  <select
                    value={newRule.triggerField}
                    onChange={(e) => setNewRule({ ...newRule, triggerField: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {FIELD_OPTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">条件</label>
                  <select
                    value={newRule.operator}
                    onChange={(e) => setNewRule({ ...newRule, operator: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {OPERATORS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              </div>

              {needsValue && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">条件值</label>
                  <input
                    type="text"
                    value={newRule.value}
                    onChange={(e) => setNewRule({ ...newRule, value: e.target.value })}
                    placeholder="满足该值时触发"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">执行动作</label>
                <select
                  value={newRule.action}
                  onChange={(e) => setNewRule({ ...newRule, action: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  {ACTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">目标字段（可多选）</label>
                <div className="grid grid-cols-2 gap-2 p-3 border border-slate-200 rounded-lg max-h-40 overflow-y-auto">
                  {FIELD_OPTIONS.map((f) => (
                    <label key={f} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={newRule.targetFields.includes(f)}
                        onChange={() => toggleTarget(f)}
                        className="mr-2"
                      />
                      <span className="text-sm text-slate-700">{f}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end space-x-3 px-6 py-4 border-t border-slate-200">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                取消
              </button>
              <button
                onClick={handleAddRule}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LogicConfigContent;
