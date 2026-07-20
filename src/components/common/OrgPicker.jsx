// 组织架构树选择器（弹窗）—— 用于接收人选择、角色授权
// 复用 store.js 的 ORG_TREE，可勾选部门/人员，确定后回填
// 用法:
//   <OrgPicker open={open} onClose={()=>setOpen(false)} onConfirm={(users)=>...} selectedIds={[...]} />
import { useState, useEffect } from 'react';
import { Search, Check, ChevronRight, ChevronDown, X } from 'lucide-react';
import { ORG_TREE, ALL_USERS } from '@/lib/store';

export default function OrgPicker({ open, onClose, onConfirm, selectedIds = [], title = '选择人员', multi = true }) {
  const [expanded, setExpanded] = useState(() => Object.fromEntries(ORG_TREE.map((d) => [d.id, true])));
  const [checked, setChecked] = useState(() => new Set(selectedIds));
  const [kw, setKw] = useState('');

  useEffect(() => {
    if (open) setChecked(new Set(selectedIds));
  }, [open, selectedIds.join(',')]);

  if (!open) return null;

  const toggleDept = (id) => setExpanded((p) => ({ ...p, [id]: !p[id] }));
  const toggleCheck = (id) => {
    if (!multi) {
      setChecked(new Set([id]));
      return;
    }
    setChecked((p) => {
      const n = new Set(p);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  };
  // 勾选整个部门的所有用户
  const toggleDeptAll = (dept) => {
    const userIds = [];
    const walk = (n) => {
      if (n.type === 'user') userIds.push(n.id);
      (n.children || []).forEach(walk);
    };
    walk(dept);
    setChecked((p) => {
      const n = new Set(p);
      const allIn = userIds.every((id) => n.has(id));
      userIds.forEach((id) => (allIn ? n.delete(id) : n.add(id)));
      return n;
    });
  };

  const kwLower = kw.trim().toLowerCase();
  const matchUser = (u) => !kwLower || u.name.toLowerCase().includes(kwLower) || (u.dept || '').toLowerCase().includes(kwLower);
  const matchDept = (d) => {
    if (kwLower && d.name.toLowerCase().includes(kwLower)) return true;
    return (d.children || []).some((c) => (c.type === 'user' ? matchUser(c) : matchDept(c)));
  };

  const renderUser = (u) => {
    if (kwLower && !matchUser(u)) return null;
    const on = checked.has(u.id);
    return (
      <label key={u.id} className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50 cursor-pointer rounded">
        <input type="checkbox" checked={on} onChange={() => toggleCheck(u.id)} className="rounded" />
        <span className="text-sm text-slate-700">{u.name}</span>
        <span className="text-xs text-slate-400">{u.title}</span>
      </label>
    );
  };
  const renderDept = (d, depth = 0) => {
    if (kwLower && !matchDept(d)) return null;
    const exp = expanded[d.id];
    const users = (d.children || []).filter((c) => c.type === 'user');
    const allOn = users.length > 0 && users.every((u) => checked.has(u.id));
    return (
      <div key={d.id}>
        <div className="flex items-center gap-1 px-2 py-1.5 hover:bg-slate-50 rounded" style={{ paddingLeft: depth * 16 + 8 }}>
          <button onClick={() => toggleDept(d.id)} className="text-slate-400 hover:text-slate-600">
            {exp ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
          <input type="checkbox" checked={allOn} onChange={() => toggleDeptAll(d)} className="rounded" />
          <span className="text-sm font-medium text-slate-800">{d.name}</span>
          <span className="text-xs text-slate-400">({users.length}人)</span>
        </div>
        {exp && (
          <div>
            {(d.children || []).filter((c) => c.type === 'user').map(renderUser)}
            {(d.children || []).filter((c) => c.type === 'dept').map((sub) => renderDept(sub, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const selectedUsers = ALL_USERS.filter((u) => checked.has(u.id));
  const handleOk = () => {
    onConfirm && onConfirm(selectedUsers);
    onClose && onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
        </div>
        <div className="p-4 border-b border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              value={kw}
              onChange={(e) => setKw(e.target.value)}
              placeholder="搜索姓名/部门"
              className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {ORG_TREE.map(renderDept)}
        </div>
        <div className="border-t border-slate-200 p-4">
          <div className="mb-3 flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
            {selectedUsers.map((u) => (
              <span key={u.id} className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700">
                {u.name}
                <button onClick={() => toggleCheck(u.id)} className="hover:text-blue-900"><X className="h-3 w-3" /></button>
              </span>
            ))}
            {selectedUsers.length === 0 && <span className="text-xs text-slate-400">未选择</span>}
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-50">取消</button>
            <button onClick={handleOk} className="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700">
              确定（{selectedUsers.length}）
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
