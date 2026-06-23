import React, { useState } from 'react';
import { Plus, Edit, Trash2, Upload, Download, Users, Building2, UserCog, UserCheck, FileSearch } from 'lucide-react';
import { toast } from 'sonner';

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
    }
  };

  const handleDeleteUser = (id) => setUsers(users.filter((user) => user.id !== id));

  const toggle = (list, setList, val) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const handleRecognize = () => {
    toast.success('已从表格数据自动识别 3 位任务接收人');
  };

  const CheckboxList = ({ options, selected, onToggle }) => (
    <div className="grid grid-cols-2 gap-2 rounded-lg border border-gray-200 p-4 sm:grid-cols-4">
      {options.map((opt) => (
        <label key={opt} className="flex items-center text-sm text-gray-700">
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
          <label className="block text-sm font-medium text-gray-700">填报范围</label>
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
                  range === o.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
          <p className="mb-2 text-xs text-gray-500">勾选需要参与填报的部门</p>
          <CheckboxList options={DEPTS} selected={selectedDepts} onToggle={(v) => toggle(selectedDepts, setSelectedDepts, v)} />
          <p className="mt-2 text-xs text-gray-500">已选 {selectedDepts.length} 个部门</p>
        </div>
      )}

      {range === 'role' && (
        <div>
          <p className="mb-2 text-xs text-gray-500">勾选需要参与填报的角色</p>
          <CheckboxList options={ROLES} selected={selectedRoles} onToggle={(v) => toggle(selectedRoles, setSelectedRoles, v)} />
          <p className="mt-2 text-xs text-gray-500">已选 {selectedRoles.length} 个角色</p>
        </div>
      )}

      {range === 'user' && (
        <>
          {/* 操作栏 */}
          <div className="flex items-center justify-end space-x-3">
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              <Upload className="h-4 w-4 mr-2" />批量导入
            </button>
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              <Download className="h-4 w-4 mr-2" />导出名单
            </button>
            <button onClick={() => setShowAddModal(true)} className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />添加人员
            </button>
          </div>

          {/* 人员列表（可补充/删除） */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">姓名</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">部门</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">角色</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">邮箱</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.department}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.role}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex space-x-2">
                          <button className="text-blue-600 hover:text-blue-700"><Edit className="h-4 w-4" /></button>
                          <button onClick={() => handleDeleteUser(user.id)} className="text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* 添加人员弹窗 */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">添加填报人员</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">姓名</label>
                  <input type="text" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">部门</label>
                  <input type="text" value={newUser.department} onChange={(e) => setNewUser({ ...newUser, department: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">角色</label>
                  <input type="text" value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                  <input type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">取消</button>
                <button onClick={handleAddUser} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">添加</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FillUserConfigContent;
