import React, { useState } from 'react';
import { ShieldCheck, KeyRound, Plus, Trash2, UserCog, Building2, User, Copy, X, Edit3 } from 'lucide-react';
import { toast } from 'sonner';
import { usePersistedState, uid, logAudit } from '@/lib/store';

// 角色与权限矩阵
const ROLE_PERMISSIONS = [
  { key: 'task', label: '任务管理' },
  { key: 'template', label: '模板管理' },
  { key: 'doc', label: '文档中心' },
  { key: 'approval', label: '审批流程' },
  { key: 'statistics', label: '数据统计' },
  { key: 'admin', label: '系统管理' },
];

const initialRoles = [
  { id: 'r1', name: '服务管理员', desc: '拥有全部权限', perms: { task: 'manage', template: 'manage', doc: 'manage', approval: 'manage', statistics: 'manage', admin: 'manage' } },
  { id: 'r2', name: '部门领导', desc: '本部门管理与监督', perms: { task: 'manage', template: 'edit', doc: 'edit', approval: 'manage', statistics: 'view', admin: 'none' } },
  { id: 'r3', name: '填报人', desc: '填报与查看', perms: { task: 'edit', template: 'none', doc: 'view', approval: 'none', statistics: 'none', admin: 'none' } },
  { id: 'r4', name: '访客', desc: '仅查看', perms: { task: 'view', template: 'none', doc: 'view', approval: 'none', statistics: 'none', admin: 'none' } },
];

const PERM_LABEL = { manage: '管理', edit: '编辑', view: '查看', none: '无' };
const PERM_COLOR = { manage: 'bg-blue-100 text-blue-700', edit: 'bg-emerald-100 text-emerald-700', view: 'bg-slate-100 text-slate-600', none: 'bg-slate-50 text-slate-400' };

// 已分配权限（按角色/部门/用户）
const initialAssigned = [
  { id: 1, type: 'role', target: '系统管理员', members: 2, scope: '全局' },
  { id: 2, type: 'dept', target: '计算机系', members: 28, scope: '本部门' },
  { id: 3, type: 'user', target: '张三', members: 1, scope: '个人' },
  { id: 4, type: 'role', target: '部门领导', members: 8, scope: '本部门' },
];

// OAuth2 令牌
const initialTokens = [
  { id: 't1', name: '数据同步接口', clientId: 'app_sync_9f2a', scope: 'task:read task:write', status: 'active', createdAt: '2026-06-01', expiresAt: '2027-06-01' },
  { id: 't2', name: '报表导出服务', clientId: 'app_report_3c7d', scope: 'statistics:read', status: 'active', createdAt: '2026-05-15', expiresAt: '2027-05-15' },
  { id: 't3', name: '旧版对接(已停用)', clientId: 'app_legacy_x1y2', scope: 'task:read', status: 'revoked', createdAt: '2025-01-10', expiresAt: '2026-01-10' },
];

const TYPE_ICON = { role: ShieldCheck, dept: Building2, user: User };

const PermissionCenter = () => {
  const [roles, setRoles] = usePersistedState('pdc-roles', initialRoles);
  const [assigned, setAssigned] = useState(initialAssigned);
  const [tokens, setTokens] = useState(initialTokens);
  const [showAssign, setShowAssign] = useState(false);
  const [showToken, setShowToken] = useState(false);
  const [assignForm, setAssignForm] = useState({ type: 'role', target: '', scope: '全局' });
  const [tokenForm, setTokenForm] = useState({ name: '', scope: 'task:read', expiresAt: '' });
  // 角色新增/编辑
  const [showRoleEdit, setShowRoleEdit] = useState(false);
  const [roleForm, setRoleForm] = useState({ id: null, name: '', desc: '' });

  const openNewRole = () => { setRoleForm({ id: null, name: '', desc: '' }); setShowRoleEdit(true); };
  const openEditRole = (r) => { setRoleForm({ id: r.id, name: r.name, desc: r.desc }); setShowRoleEdit(true); };
  const saveRole = () => {
    if (!roleForm.name.trim()) { toast.error('请输入角色名称'); return; }
    if (roleForm.id) {
      setRoles((prev) => prev.map((r) => (r.id === roleForm.id ? { ...r, name: roleForm.name, desc: roleForm.desc } : r)));
      logAudit({ module: '权限', action: '编辑角色', target: roleForm.name });
      toast.success('角色已更新');
    } else {
      const newRole = {
        id: uid('role'),
        name: roleForm.name,
        desc: roleForm.desc || '',
        perms: Object.fromEntries(ROLE_PERMISSIONS.map((p) => [p.key, 'none'])),
      };
      setRoles((prev) => [...prev, newRole]);
      logAudit({ module: '权限', action: '新增角色', target: roleForm.name });
      toast.success('角色已新增');
    }
    setShowRoleEdit(false);
  };
  const deleteRole = (r) => {
    if (['admin', 'teacher'].includes(r.id) || ['系统管理员'].includes(r.name)) {
      toast.error('内置角色不可删除'); return;
    }
    if (!window.confirm(`确定删除角色「${r.name}」？`)) return;
    setRoles((prev) => prev.filter((x) => x.id !== r.id));
    logAudit({ module: '权限', action: '删除角色', target: r.name, risk: 'warning' });
    toast.success('角色已删除');
  };

  const cyclePerm = (roleId, permKey) => {
    const order = ['none', 'view', 'edit', 'manage'];
    setRoles((prev) => prev.map((r) => {
      if (r.id !== roleId) return r;
      const cur = r.perms[permKey] || 'none';
      const next = order[(order.indexOf(cur) + 1) % order.length];
      return { ...r, perms: { ...r.perms, [permKey]: next } };
    }));
  };

  const handleAssign = () => {
    if (!assignForm.target.trim()) { toast.error('请填写授权对象'); return; }
    setAssigned((prev) => [...prev, { id: Date.now(), type: assignForm.type, target: assignForm.target.trim(), members: 1, scope: assignForm.scope }]);
    setShowAssign(false);
    setAssignForm({ type: 'role', target: '', scope: '全局' });
    toast.success('已授权');
  };

  const handleCreateToken = () => {
    if (!tokenForm.name.trim()) { toast.error('请填写应用名称'); return; }
    const clientId = `app_${tokenForm.name.replace(/\s/g, '_').toLowerCase()}_${Math.random().toString(36).slice(2, 6)}`;
    setTokens((prev) => [...prev, { id: Date.now(), name: tokenForm.name.trim(), clientId, scope: tokenForm.scope, status: 'active', createdAt: '2026-06-25', expiresAt: tokenForm.expiresAt || '2027-06-25' }]);
    toast.success(`令牌已创建：${clientId}`);
    setShowToken(false);
    setTokenForm({ name: '', scope: 'task:read', expiresAt: '' });
  };

  const revokeToken = (id) => {
    setTokens((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'revoked' } : t)));
    toast.success('令牌已撤销');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">权限中心 <span className="text-slate-300 font-mono text-base ml-1">/ 权限管理</span></h1>
        <p className="text-slate-600 mt-1">多级权限控制（角色 / 部门 / 用户）+ 令牌管理</p>
      </div>

      {/* 角色权限矩阵 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h3 className="flex items-center text-lg font-semibold text-slate-900"><ShieldCheck className="mr-2 h-5 w-5 text-blue-600" />角色权限矩阵</h3>
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 hidden sm:inline">点击单元格切换：无 → 查看 → 编辑 → 管理</span>
            <button onClick={openNewRole} className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"><Plus className="mr-1 h-4 w-4" />新增角色</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">角色</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">说明</th>
                {ROLE_PERMISSIONS.map((p) => (
                  <th key={p.key} className="text-center px-3 py-3 text-sm font-medium text-slate-600">{p.label}</th>
                ))}
                <th className="text-center px-3 py-3 text-sm font-medium text-slate-600">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roles.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3 text-sm font-medium text-slate-900">{r.name}</td>
                  <td className="px-6 py-3 text-sm text-slate-500">{r.desc}</td>
                  {ROLE_PERMISSIONS.map((p) => {
                    const v = r.perms[p.key] || 'none';
                    return (
                      <td key={p.key} className="px-3 py-3 text-center">
                        <button onClick={() => cyclePerm(r.id, p.key)} className={`rounded px-2 py-1 text-xs font-medium ${PERM_COLOR[v]}`}>{PERM_LABEL[v]}</button>
                      </td>
                    );
                  })}
                  <td className="px-3 py-3 text-center whitespace-nowrap">
                    <button onClick={() => openEditRole(r)} className="mr-2 text-blue-600 hover:text-blue-700" title="编辑"><Edit3 className="inline h-4 w-4" /></button>
                    <button onClick={() => deleteRole(r)} className="text-red-500 hover:text-red-700" title="删除"><Trash2 className="inline h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 授权列表（角色/部门/用户） */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h3 className="flex items-center text-lg font-semibold text-slate-900"><UserCog className="mr-2 h-5 w-5 text-blue-600" />访问授权（按角色 / 部门 / 用户）</h3>
          <button onClick={() => setShowAssign(true)} className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"><Plus className="mr-1 h-4 w-4" />新增授权</button>
        </div>
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">授权类型</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">对象</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">范围</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">影响人数</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {assigned.map((a) => {
              const Icon = TYPE_ICON[a.type];
              const typeLabel = { role: '角色', dept: '部门', user: '用户' }[a.type];
              return (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3"><span className="inline-flex items-center text-sm text-slate-700"><Icon className="mr-2 h-4 w-4 text-slate-400" />{typeLabel}</span></td>
                  <td className="px-6 py-3 text-sm font-medium text-slate-900">{a.target}</td>
                  <td className="px-6 py-3"><span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{a.scope}</span></td>
                  <td className="px-6 py-3 text-sm text-slate-600">{a.members} 人</td>
                  <td className="px-6 py-3 text-right"><button onClick={() => setAssigned((prev) => prev.filter((x) => x.id !== a.id))} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* OAuth2 令牌管理 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h3 className="flex items-center text-lg font-semibold text-slate-900"><KeyRound className="mr-2 h-5 w-5 text-blue-600" />令牌管理</h3>
            <p className="text-xs text-slate-500 mt-1">通过令牌授权机制确保服务对外接口的安全性</p>
          </div>
          <button onClick={() => setShowToken(true)} className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"><Plus className="mr-1 h-4 w-4" />创建令牌</button>
        </div>
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">应用名称</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">客户端标识</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">授权范围(scope)</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">状态</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">有效期</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-slate-600">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tokens.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className="px-6 py-3 text-sm font-medium text-slate-900">{t.name}</td>
                <td className="px-6 py-3">
                  <div className="flex items-center gap-1">
                    <code className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{t.clientId}</code>
                    <button onClick={() => { navigator.clipboard?.writeText(t.clientId); toast.success('令牌已复制'); }} className="text-slate-400 hover:text-slate-600"><Copy className="h-3.5 w-3.5" /></button>
                  </div>
                </td>
                <td className="px-6 py-3"><code className="text-xs text-slate-600">{t.scope}</code></td>
                <td className="px-6 py-3"><span className={`rounded px-2 py-0.5 text-xs ${t.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{t.status === 'active' ? '生效中' : '已撤销'}</span></td>
                <td className="px-6 py-3 text-sm text-slate-600">{t.createdAt} ~ {t.expiresAt}</td>
                <td className="px-6 py-3 text-right">{t.status === 'active' ? <button onClick={() => revokeToken(t.id)} className="text-red-500 hover:text-red-700 text-xs">撤销</button> : <span className="text-xs text-slate-400">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 新增授权弹窗 */}
      {showAssign && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6"><h3 className="text-lg font-semibold text-slate-900">新增访问授权</h3><button onClick={() => setShowAssign(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button></div>
            <div className="space-y-4 p-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">授权类型</label>
                <select value={assignForm.type} onChange={(e) => setAssignForm({ ...assignForm, type: e.target.value, scope: e.target.value === 'dept' ? '本部门' : '全局' })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option value="role">角色</option>
                  <option value="dept">部门</option>
                  <option value="user">用户</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">授权对象（角色/部门/用户名）</label>
                <input value={assignForm.target} onChange={(e) => setAssignForm({ ...assignForm, target: e.target.value })} placeholder="如：科研处 / 李四" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">数据范围</label>
                <select value={assignForm.scope} onChange={(e) => setAssignForm({ ...assignForm, scope: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option>全局</option>
                  <option>本部门</option>
                  <option>个人</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6"><button onClick={() => setShowAssign(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">取消</button><button onClick={handleAssign} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">授权</button></div>
          </div>
        </div>
      )}

      {/* 创建令牌弹窗 */}
      {showToken && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6"><h3 className="text-lg font-semibold text-slate-900">创建令牌</h3><button onClick={() => setShowToken(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button></div>
            <div className="space-y-4 p-6">
              <div><label className="block text-sm font-medium text-slate-700 mb-1">应用名称</label><input value={tokenForm.name} onChange={(e) => setTokenForm({ ...tokenForm, name: e.target.value })} placeholder="如：移动端 App" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">授权范围 (scope)</label>
                <select value={tokenForm.scope} onChange={(e) => setTokenForm({ ...tokenForm, scope: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <option value="task:read">task:read（读取任务）</option>
                  <option value="task:read task:write">task:read+write（读写任务）</option>
                  <option value="statistics:read">statistics:read（读取统计）</option>
                  <option value="doc:read doc:write">doc:read+write（读写文档）</option>
                </select>
              </div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">过期日期</label><input type="date" value={tokenForm.expiresAt} onChange={(e) => setTokenForm({ ...tokenForm, expiresAt: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" /></div>
              <p className="text-xs text-slate-400">创建后将生成客户端标识，对外接口须携带此令牌经授权校验。</p>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6"><button onClick={() => setShowToken(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">取消</button><button onClick={handleCreateToken} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">创建令牌</button></div>
          </div>
        </div>
      )}

      {/* 角色新增/编辑弹窗 */}
      {showRoleEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <h3 className="text-base font-semibold text-slate-900">{roleForm.id ? '编辑角色' : '新增角色'}</h3>
              <button onClick={() => setShowRoleEdit(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">角色名称</label>
                <input value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} placeholder="如：教务管理员" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">角色说明</label>
                <input value={roleForm.desc} onChange={(e) => setRoleForm({ ...roleForm, desc: e.target.value })} placeholder="角色职责描述" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>
              {!roleForm.id && (
                <p className="text-xs text-slate-400">新增角色后，所有权限默认为「无」，可在矩阵中点击单元格逐项配置。</p>
              )}
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 p-4 rounded-b-2xl">
              <button onClick={() => setShowRoleEdit(false)} className="px-4 py-2 text-sm border border-slate-300 rounded-lg hover:bg-slate-100">取消</button>
              <button onClick={saveRole} className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700">保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PermissionCenter;
