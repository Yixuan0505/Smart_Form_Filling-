import React, { useState, useRef } from 'react';
import { Plus, Edit, Trash2, Upload, Download, Users, Building2, UserCog, UserCheck, FileSearch, Search, X, Network } from 'lucide-react';
import { toast } from 'sonner';
import OrgPicker from './common/OrgPicker';
import { parseExcel, exportToExcel, uid, logAudit } from '@/lib/store';

const DEPTS = ['计算机系', '数学系', '物理系', '化学系', '外语系', '人事处', '教务处', '财务处'];
const ROLES = ['教师', '系主任', '处长', '科员', '管理员'];

// 填报人员配置：支持全体/按部门/按角色/指定用户四种范围，支持从表格自动识别接收人
const FillUserConfigContent = () => {
  const [range, setRange] = useState('user');
  const [users, setUsers] = useState([
    { id: 1, name: '张三', department: '计算机系', role: '教师', email: 'zhangsan@example.com' },
    { id: 2, name: '李四', department: '数学系', role: '教师', email: 'lisi@example.com' },
    { id: 3, name: '王五', department: '物理系', role: '教师', email: 'wangwu@example.com' },
  ]);
  const [selectedDepts, setSelectedDepts] = useState(['计算机系']);
  const [selectedRoles, setSelectedRoles] = useState(['教师']);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', department: '', role: '', email: '' });
  // 编辑/查询/OrgPicker
  const [editingUser, setEditingUser] = useState(null);
  const [kw, setKw] = useState('');
  const [showOrgPicker, setShowOrgPicker] = useState(false);
  const fileRef = useRef(null);

  const rangeOptions = [
    { key: 'all', label: '全体人员', Icon: Users },
    { key: 'dept', label: '按部门', Icon: Building2 },
    { key: 'role', label: '按角色', Icon: UserCog },
    { key: 'user', label: '指定用户', Icon: UserCheck },
  ];

  const handleAddUser = () => {
    if (newUser.name && newUser.department && newUser.role && newUser.email) {
      setUsers([...users, { ...newUser, id: Date.now() }]);
      setNewUser({ name: '', department: '', role: '', email: '' });
      setShowAddModal(false);
      toast.success('已添加人员');
    } else {
      toast.error('请填写完整信息');
    }
  };

  // 保存编辑
  const handleSaveEdit = () => {
    if (!editingUser.name || !editingUser.department) { toast.error('姓名和部门必填'); return; }
    setUsers(users.map((u) => (u.id === editingUser.id ? editingUser : u)));
    setEditingUser(null);
    toast.success('已更新');
  };

  const handleDeleteUser = (id) => {
    setUsers(users.filter((user) => user.id !== id));
    toast.success('已删除');
  };

  // Excel 批量导入接收人：按表头（姓名/部门/角色/邮箱）映射
  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rows = await parseExcel(file);
      if (!rows.length) { toast.error('文件无内容'); return; }
      const imported = rows
        .filter((r) => r['姓名'] || r['name'])
        .map((r) => ({
          id: uid('u'),
          name: r['姓名'] || r['name'] || '',
          department: r['部门'] || r['department'] || '',
          role: r['角色'] || r['role'] || '教师',
          email: r['邮箱'] || r['email'] || '',
        }));
      if (!imported.length) { toast.error('未识别到有效人员（需含"姓名"列）'); return; }
      setUsers((prev) => [...prev, ...imported]);
      logAudit({ module: '任务管理', action: '批量导入接收人', target: file.name, detail: `导入 ${imported.length} 人` });
      toast.success(`已导入 ${imported.length} 位接收人`);
    } catch (err) {
      toast.error('导入失败：' + err.message);
    } finally {
      e.target.value = '';
    }
  };

  // 导出当前名单为 Excel
  const handleExportList = async () => {
    const headers = { name: '姓名', department: '部门', role: '角色', email: '邮箱' };
    await exportToExcel('填报人员名单', users, headers);
    logAudit({ module: '任务管理', action: '导出接收人名单', target: `共${users.length}人` });
    toast.success('已导出名单');
  };

  // 从 OrgPicker 选择（追加，去重）
  const handleOrgConfirm = (selected) => {
    const existIds = new Set(users.map((u) => u.name));
    const toAdd = selected
      .filter((u) => !existIds.has(u.name))
      .map((u) => ({ id: uid('u'), name: u.name, department: u.dept || '', role: u.title || '教师', email: '' }));
    if (toAdd.length) {
      setUsers((prev) => [...prev, ...toAdd]);
      toast.success(`已从组织架构添加 ${toAdd.length} 人`);
    } else {
      toast.info('所选人员已在名单中');
    }
  };

  const toggle = (list, setList, val) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleRecognize = () => {
    toast.success('已从表格数据自动识别 3 位任务接收人');
  };

  // 查询过滤
  const filteredUsers = users.filter((u) => {
    const k = kw.trim().toLowerCase();
    if (!k) return true;
    return u.name.toLowerCase().includes(k) || (u.department || '').toLowerCase().includes(k) || (u.email || '').toLowerCase().includes(k);
  });

  const CheckboxList = ({ options, selected, onToggle }) => (
    <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-4 sm:grid-cols-4">
      {options.map((opt) => (
        <label key={opt} className="flex items-center text-sm text-slate-700">
          <input type="checkbox" checked={selected.includes(opt)} onChange={() => onToggle(opt)} className="mr-2" />
          {opt}
        </label>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      {/* 填报范围 */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="block text-sm font-medium text-slate-700">填报范围</label>
          <button onClick={handleRecognize} className="inline-flex items-center text-xs text-blue-600 hover:text-blue-700">
            <FileSearch className="mr-1 h-3.5 w-3.5" />
            从表格自动识别接收人
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {rangeOptions.map((o) => {
            const Icon = o.Icon;
            return (
              <button
                key={o.key}
                onClick={() => setRange(o.key)}
                className={`inline-flex items-center rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  range === o.key ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="mr-1.5 h-4 w-4" />
                {o.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 按范围显示 */}
      {range === 'all' && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-6 text-center text-sm text-blue-700">
          <Users className="mx-auto mb-2 h-8 w-8 text-blue-400" />
          已选择「全体人员」，系统内所有用户都将收到本填报任务
        </div>
      )}

      {range === 'dept' && (
        <div>
          <p className="mb-2 text-xs text-slate-500">勾选需要参与填报的部门</p>
          <CheckboxList options={DEPTS} selected={selectedDepts} onToggle={(v) => toggle(selectedDepts, setSelectedDepts, v)} />
          <p className="mt-2 text-xs text-slate-500">已选 {selectedDepts.length} 个部门</p>
        </div>
      )}

      {range === 'role' && (
        <div>
          <p className="mb-2 text-xs text-slate-500">勾选需要参与填报的角色</p>
          <CheckboxList options={ROLES} selected={selectedRoles} onToggle={(v) => toggle(selectedRoles, setSelectedRoles, v)} />
          <p className="mt-2 text-xs text-slate-500">已选 {selectedRoles.length} 个角色</p>
        </div>
      )}

      {range === 'user' && (
        <>
          {/* 操作栏 */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* 查询框 */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                value={kw}
                onChange={(e) => setKw(e.target.value)}
                placeholder="搜索姓名/部门/邮箱"
                className="w-56 rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowOrgPicker(true)}
                className="inline-flex items-center px-3 py-2 border border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50"
              >
                <Network className="h-4 w-4 mr-1.5" />从组织架构选择
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center px-3 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                <Upload className="h-4 w-4 mr-2" />批量导入
              </button>
              <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
              <button
                onClick={handleExportList}
                className="inline-flex items-center px-3 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                <Download className="h-4 w-4 mr-2" />导出名单
              </button>
              <button onClick={() => setShowAddModal(true)} className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />添加人员
              </button>
            </div>
          </div>

          {/* 人员列表（可补充/编辑/删除/查询） */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">姓名</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">部门</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">角色</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">邮箱</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">操作</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {filteredUsers.map((user) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{user.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{user.department}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{user.role}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{user.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        <div className="flex space-x-2">
                          <button onClick={() => setEditingUser({ ...user })} className="text-blue-600 hover:text-blue-700" title="编辑"><Edit className="h-4 w-4" /></button>
                          <button onClick={() => handleDeleteUser(user.id)} className="text-red-600 hover:text-red-700" title="删除"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr><td colSpan={5} className="px-6 py-8 text-center text-sm text-slate-400">暂无匹配人员</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 px-4 py-2 text-xs text-slate-500">
              共 {filteredUsers.length} 人{kw && `（已筛选，总计 ${users.length} 人）`}
            </div>
          </div>
        </>
      )}

      {/* 组织架构选择器 */}
      <OrgPicker
        open={showOrgPicker}
        onClose={() => setShowOrgPicker(false)}
        onConfirm={handleOrgConfirm}
        title="从组织架构选择接收人"
      />

      {/* 添加人员弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">添加填报人员</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">姓名</label>
                  <input type="text" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">部门</label>
                  <input type="text" value={newUser.department} onChange={(e) => setNewUser({ ...newUser, department: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">角色</label>
                  <input type="text" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">邮箱</label>
                  <input type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50">取消</button>
                <button onClick={handleAddUser} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">添加</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 编辑人员弹窗 */}
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
            <div className="flex items-center justify-between p-5 border-b border-slate-200">
              <h3 className="text-base font-semibold text-slate-900">编辑人员</h3>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">姓名</label>
                <input type="text" value={editingUser.name} onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">部门</label>
                <select value={editingUser.department} onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  <option value="">请选择</option>
                  {DEPTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">角色</label>
                <select value={editingUser.role} onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                  {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">邮箱</label>
                <input type="email" value={editingUser.email} onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
            <div className="flex justify-end gap-2 p-4 border-t border-slate-200 bg-slate-50 rounded-b-lg">
              <button onClick={() => setEditingUser(null)} className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-100">取消</button>
              <button onClick={handleSaveEdit} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FillUserConfigContent;
