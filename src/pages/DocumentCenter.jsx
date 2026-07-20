import React, { useState, useEffect } from 'react';
import { Search, Upload, FilePlus, FileText, FileSpreadsheet, Image as ImageIcon, Share2, Trash2, Eye, X, Folder, Sparkles, FolderInput, Printer, Download, History, Lock, Plus, ChevronRight, Archive, ArchiveRestore, RotateCcw, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../components/ui/dropdown-menu';
import { load, save, logAudit } from '@/lib/store';

const DOC_STORAGE_KEY = 'smart-form-documents-v2';
const RECYCLE_KEY = 'smart-form-recycle-bin';

const ALLOWED_DOC_EXTENSIONS = ['doc', 'docx', 'pdf', 'xls', 'xlsx', 'csv', 'ppt', 'pptx', 'txt', 'png', 'jpg', 'jpeg', 'gif'];
const ALLOWED_DOC_ACCEPT = '.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.gif';

const TYPE_META = {
  doc: { label: '文档', Icon: FileText, color: 'bg-blue-50 text-blue-700' },
  pdf: { label: 'PDF', Icon: FileText, color: 'bg-red-50 text-red-700' },
  sheet: { label: '表格', Icon: FileSpreadsheet, color: 'bg-emerald-50 text-emerald-700' },
  image: { label: '图片', Icon: ImageIcon, color: 'bg-purple-50 text-purple-700' },
};

// 工作空间（含归档空间）
const initialSpaces = [
  { id: 's1', name: '我的工作空间', archived: false, quota: 2048, used: 820 },   // 单位 MB
  { id: 's2', name: '科研协作空间', archived: false, quota: 5120, used: 3120 },
  { id: 's3', name: '历史业务空间', archived: true, quota: 10240, used: 7800 },
];

const initialFolders = [
  { id: 'f1', spaceId: 's1', name: '教学管理' },
  { id: 'f2', spaceId: 's1', name: '草稿箱' },
  { id: 'f3', spaceId: 's2', name: '科研项目' },
  { id: 'f4', spaceId: 's3', name: '2024年度归档' },
];

const initialDocs = [
  { id: 1, spaceId: 's1', folderId: 'f1', name: '2026春季教学评估方案.docx', type: 'doc', size: '1.2 MB', owner: '张三', collaborators: [{ name: '李四', perm: 'write' }], permission: 'shared', updatedAt: '2026-06-20', versions: [{ v: 'v3', time: '2026-06-20 10:00', user: '张三' }, { v: 'v2', time: '2026-06-15 14:00', user: '李四' }, { v: 'v1', time: '2026-06-10 09:00', user: '张三' }] },
  { id: 2, spaceId: 's2', folderId: 'f3', name: '科研申报指南.pdf', type: 'pdf', size: '2.5 MB', owner: '李四', collaborators: [], permission: 'shared', updatedAt: '2026-06-18', versions: [{ v: 'v1', time: '2026-06-18', user: '李四' }] },
  { id: 3, spaceId: 's1', folderId: 'f1', name: '年度考核数据汇总.xlsx', type: 'sheet', size: '800 KB', owner: '王五', collaborators: [{ name: '赵六', perm: 'read' }], permission: 'shared', updatedAt: '2026-06-15', versions: [{ v: 'v2', time: '2026-06-15', user: '王五' }, { v: 'v1', time: '2026-06-12', user: '王五' }] },
  { id: 4, spaceId: 's3', folderId: 'f4', name: '2024教学评估(归档).docx', type: 'doc', size: '1.0 MB', owner: '张三', collaborators: [], permission: 'private', updatedAt: '2024-12-30', versions: [{ v: 'v1', time: '2024-12-30', user: '张三' }] },
  { id: 5, spaceId: 's2', folderId: 'f3', name: '项目立项书.docx', type: 'doc', size: '600 KB', owner: '李四', collaborators: [{ name: '张三', perm: 'write' }, { name: '王五', perm: 'read' }], permission: 'shared', updatedAt: '2026-06-22', versions: [{ v: 'v1', time: '2026-06-22', user: '李四' }] },
];

const DocumentCenter = () => {
  const [spaces, setSpaces] = useState(initialSpaces);
  const [folders, setFolders] = useState(initialFolders);
  const [docs, setDocs] = useState(initialDocs);
  const [selectedSpace, setSelectedSpace] = useState('s1');
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [aiQuery, setAiQuery] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [permDoc, setPermDoc] = useState(null);   // 权限弹窗
  const [versionDoc, setVersionDoc] = useState(null); // 历史版本
  const [newCollab, setNewCollab] = useState({ name: '', perm: 'read' });
  const [showCreate, setShowCreate] = useState(false);
  const [showCreateSpace, setShowCreateSpace] = useState(false);
  const [newSpaceName, setNewSpaceName] = useState('');
  const [newDoc, setNewDoc] = useState({ name: '', content: '' });
  const [moveDoc, setMoveDoc] = useState(null); // 移动文档：目标空间/目录选择
  const [moveTarget, setMoveTarget] = useState({ spaceId: '', folderId: '' });
  const [recycleBin, setRecycleBin] = useState(() => load(RECYCLE_KEY, []));
  const [showRecycle, setShowRecycle] = useState(false);
  // 文档批注：按 docId 存 [{id,user,content,time}]
  const [docAnnotations, setDocAnnotations] = useState(() => load('smart-form-doc-annotations', {}));
  const [newAnnotation, setNewAnnotation] = useState('');

  useEffect(() => { save('smart-form-doc-annotations', docAnnotations); }, [docAnnotations]);

  const addAnnotation = (docId) => {
    if (!newAnnotation.trim()) return;
    const list = docAnnotations[docId] || [];
    setDocAnnotations({ ...docAnnotations, [docId]: [{ id: Date.now(), user: '当前用户', content: newAnnotation.trim(), time: new Date().toISOString() }, ...list] });
    setNewAnnotation('');
    logAudit({ module: '文档中心', action: '添加批注', target: docId });
  };

  useEffect(() => { save(RECYCLE_KEY, recycleBin); }, [recycleBin]);

  useEffect(() => { localStorage.setItem(DOC_STORAGE_KEY, JSON.stringify(docs)); }, [docs]);

  const spaceName = spaces.find((s) => s.id === selectedSpace)?.name || '';
  const folderName = folders.find((f) => f.id === selectedFolder)?.name || '';

  const visibleSpaces = spaces.filter((s) => !s.archived || showArchived);

  const filtered = docs.filter((d) => {
    if (d.spaceId !== selectedSpace) return false;
    if (selectedFolder && d.folderId !== selectedFolder) return false;
    const kw = searchTerm.toLowerCase();
    return !kw || d.name.toLowerCase().includes(kw) || (d.owner || '').toLowerCase().includes(kw);
  });

  const handleAISearch = () => {
    if (!aiQuery.trim()) { toast.error('请输入搜索需求'); return; }
    toast.success(`AI 已理解「${aiQuery}」，找到 ${filtered.length} 个相关文档`);
  };

  const handleDocAction = (action, doc) => {
    const msg = {
      recommend: `已将「${doc.name}」推荐到相关任务`,
      share: `已生成分享链接：https://docs.school.edu.cn/s/${doc.id}`,
      print: `正在打印「${doc.name}」`,
      download: `开始下载「${doc.name}」`,
    }[action];
    if (msg) toast.success(msg);
    if (action === 'preview') setPreviewDoc(doc);
    if (action === 'permission') { setPermDoc(doc); setNewCollab({ name: '', perm: 'read' }); }
    if (action === 'versions') setVersionDoc(doc);
    if (action === 'move') { setMoveDoc(doc); setMoveTarget({ spaceId: doc.spaceId, folderId: doc.folderId || '' }); }
    if (action === 'saveas') {
      const copy = { ...doc, id: Date.now(), name: `${doc.name.replace(/\.([^.]+)$/, '')} 副本.${doc.name.split('.').pop()}`, owner: '当前用户', updatedAt: new Date().toISOString().slice(0, 10), versions: [{ v: 'v1', time: new Date().toISOString().slice(0, 10), user: '当前用户' }] };
      setDocs((prev) => [copy, ...prev]);
      toast.success(`已另存为「${copy.name}」`);
    }
    if (action === 'delete') {
      if (window.confirm('确定删除该文档？文档将移入回收站，可在回收站恢复。')) {
        setDocs((prev) => prev.filter((d) => d.id !== doc.id));
        setRecycleBin((prev) => [{ ...doc, deletedAt: new Date().toISOString() }, ...prev]);
        logAudit({ module: '文档中心', action: '删除(移入回收站)', target: doc.name, risk: 'warning' });
        toast.success('已移入回收站');
      }
    }
  };

  // 从回收站恢复文档
  const handleRestore = (doc) => {
    setRecycleBin((prev) => prev.filter((d) => d.id !== doc.id));
    setDocs((prev) => {
      const { deletedAt, ...rest } = doc;
      return [rest, ...prev];
    });
    logAudit({ module: '文档中心', action: '恢复', target: doc.name });
    toast.success(`「${doc.name}」已恢复`);
  };

  // 彻底删除（不可恢复）
  const handlePurge = (doc) => {
    if (!window.confirm(`确定彻底删除「${doc.name}」？此操作不可恢复。`)) return;
    setRecycleBin((prev) => prev.filter((d) => d.id !== doc.id));
    logAudit({ module: '文档中心', action: '彻底删除', target: doc.name, risk: 'danger' });
    toast.success('已彻底删除');
  };

  // 清空回收站
  const handleEmptyRecycle = () => {
    if (!recycleBin.length) { toast.info('回收站为空'); return; }
    if (!window.confirm(`确定清空回收站？共 ${recycleBin.length} 个文档将被彻底删除。`)) return;
    logAudit({ module: '文档中心', action: '清空回收站', target: `共${recycleBin.length}个文档`, risk: 'danger' });
    setRecycleBin([]);
    toast.success('回收站已清空');
  };

  // 空间归档 / 取消归档
  const toggleArchiveSpace = (space) => {
    setSpaces((prev) => prev.map((s) => s.id === space.id ? { ...s, archived: !s.archived } : s));
    toast.success(space.archived ? `已取消归档「${space.name}」` : `已归档「${space.name}」`);
  };

  // 确认移动文档
  const handleMove = () => {
    if (!moveDoc || !moveTarget.spaceId) { toast.error('请选择目标空间'); return; }
    setDocs((prev) => prev.map((d) => d.id === moveDoc.id ? { ...d, spaceId: moveTarget.spaceId, folderId: moveTarget.folderId || null } : d));
    toast.success(`已将「${moveDoc.name}」移动到新目录`);
    setMoveDoc(null);
  };

  const handleCreateSpace = () => {
    if (!newSpaceName.trim()) { toast.error('请填写工作空间名称'); return; }
    const id = `s${Date.now()}`;
    setSpaces((prev) => [...prev, { id, name: newSpaceName.trim(), archived: false }]);
    setSelectedSpace(id);
    setSelectedFolder(null);
    setNewSpaceName('');
    setShowCreateSpace(false);
    toast.success('工作空间已创建');
  };

  const handleCreateDoc = () => {
    if (!newDoc.name.trim()) { toast.error('请填写文档名称'); return; }
    setDocs((prev) => [{ id: Date.now(), spaceId: selectedSpace, folderId: selectedFolder, name: `${newDoc.name.trim()}.docx`, type: 'doc', size: '—', owner: '当前用户', collaborators: [], permission: 'private', updatedAt: new Date().toISOString().slice(0, 10), versions: [{ v: 'v1', time: new Date().toISOString().slice(0, 10), user: '当前用户' }] }, ...prev]);
    setNewDoc({ name: '', content: '' });
    setShowCreate(false);
    toast.success('在线文档已创建');
  };

  const addCollab = () => {
    if (!newCollab.name.trim()) { toast.error('请输入协作者'); return; }
    setDocs((prev) => prev.map((d) => d.id === permDoc.id ? { ...d, collaborators: [...d.collaborators, { ...newCollab }] } : d));
    setPermDoc({ ...permDoc, collaborators: [...permDoc.collaborators, { ...newCollab }] });
    setNewCollab({ name: '', perm: 'read' });
    toast.success('已添加协作者');
  };

  const removeCollab = (name) => {
    setDocs((prev) => prev.map((d) => d.id === permDoc.id ? { ...d, collaborators: d.collaborators.filter((c) => c.name !== name) } : d));
    setPermDoc({ ...permDoc, collaborators: permDoc.collaborators.filter((c) => c.name !== name) });
  };

  const handleUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !ALLOWED_DOC_EXTENSIONS.includes(ext)) {
      toast.error(`不支持的文件格式，仅支持：${ALLOWED_DOC_EXTENSIONS.join('、')}`);
      e.target.value = '';
      return;
    }
    const type = ['png', 'jpg', 'jpeg', 'gif'].includes(ext) ? 'image' : ['xlsx', 'xls', 'csv'].includes(ext) ? 'sheet' : ['pdf'].includes(ext) ? 'pdf' : 'doc';
    setDocs((prev) => [{ id: Date.now(), spaceId: selectedSpace, folderId: selectedFolder, name: file.name, type, size: `${(file.size / 1024 / 1024).toFixed(1)} MB`, owner: '当前用户', collaborators: [], permission: 'private', updatedAt: new Date().toISOString().slice(0, 10), versions: [{ v: 'v1', time: new Date().toISOString().slice(0, 10), user: '当前用户' }] }, ...prev]);
    toast.success(`已上传「${file.name}」`);
  };

  const restoreVersion = (doc, v) => {
    toast.success(`已恢复「${doc.name}」的 ${v.v}`);
    setVersionDoc(null);
  };

  return (
    <div className="space-y-6">
      {/* 页头 */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">文档中心</h1>
          <p className="text-slate-600 mt-1">空间 / 目录 / 文档 三级组织，支持归档、分享、权限与历史版本</p>
        </div>
        <div className="mt-4 flex gap-2 sm:mt-0">
          <button onClick={() => setShowCreate(true)} className="inline-flex items-center px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"><FilePlus className="h-4 w-4 mr-2" />新建在线文档</button>
          <label className="inline-flex cursor-pointer items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"><Upload className="h-4 w-4 mr-2" />上传文档<input type="file" className="hidden" accept={ALLOWED_DOC_ACCEPT} onChange={handleUpload} /></label>
        </div>
      </div>

      {/* AI 搜表 */}
      <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
        <div className="mb-2 flex items-center text-sm text-purple-800"><Sparkles className="mr-2 h-4 w-4" />AI 搜表 / 智能检索文档</div>
        <div className="flex gap-2">
          <input value={aiQuery} onChange={(e) => setAiQuery(e.target.value)} placeholder="如：找去年的考核汇总文档" className="flex-1 rounded-lg border border-purple-300 px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500" />
          <button onClick={handleAISearch} className="inline-flex items-center rounded-lg bg-purple-600 px-4 py-2 text-sm text-white hover:bg-purple-700"><Sparkles className="mr-1 h-4 w-4" />AI 搜索</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* 左侧：空间 + 目录树 */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase">工作空间</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setShowCreateSpace(true)} className="inline-flex items-center text-xs text-blue-600 hover:text-blue-700">
                    <Plus className="mr-0.5 h-3 w-3" />新建
                  </button>
                  <button onClick={() => setShowArchived((v) => !v)} className="inline-flex items-center text-xs text-slate-500 hover:text-slate-700">
                    {showArchived ? <ArchiveRestore className="mr-1 h-3 w-3" /> : <Archive className="mr-1 h-3 w-3" />}
                    {showArchived ? '隐藏归档' : '显示归档'}
                  </button>
                  <button onClick={() => setShowRecycle(true)} className="inline-flex items-center text-xs text-slate-500 hover:text-slate-700">
                    <Trash2 className="mr-1 h-3 w-3" />
                    回收站{recycleBin.length > 0 && <span className="ml-1 text-red-500">({recycleBin.length})</span>}
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                {visibleSpaces.map((s) => (
                  <div key={s.id} className="group">
                    <button
                      onClick={() => { setSelectedSpace(s.id); setSelectedFolder(null); }}
                      className={`flex w-full items-center px-2 py-1.5 rounded text-sm ${selectedSpace === s.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700 hover:bg-slate-50'}`}
                    >
                      <Folder className="mr-2 h-4 w-4 text-blue-500" />
                      <span className="flex-1 text-left truncate">{s.name}</span>
                      {s.quota && (
                        <span className="mr-1 hidden md:inline-flex items-center gap-1 text-[10px] text-slate-400" title={`已用 ${s.used} / ${s.quota} MB`}>
                          <span className="inline-block w-8 h-1 bg-slate-200 rounded overflow-hidden">
                            <span
                              className={`block h-full ${s.used / s.quota > 0.9 ? 'bg-red-500' : s.used / s.quota > 0.7 ? 'bg-amber-500' : 'bg-blue-500'}`}
                              style={{ width: Math.min(100, (s.used / s.quota) * 100) + '%' }}
                            />
                          </span>
                          {Math.round((s.used / s.quota) * 100)}%
                        </span>
                      )}
                      {s.archived && <Archive className="h-3 w-3 text-slate-400 mr-1" />}
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => { e.stopPropagation(); toggleArchiveSpace(s); }}
                        title={s.archived ? '取消归档' : '归档'}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-blue-600 transition-opacity cursor-pointer"
                      >
                        {s.archived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                    {/* 目录 */}
                    {selectedSpace === s.id && (
                      <div className="ml-6 mt-1 space-y-0.5">
                        <button onClick={() => setSelectedFolder(null)} className={`flex w-full items-center px-2 py-1 rounded text-sm ${!selectedFolder ? 'text-blue-600 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}>
                          <ChevronRight className="mr-1 h-3 w-3" />全部文档
                        </button>
                        {folders.filter((f) => f.spaceId === s.id).map((f) => (
                          <button key={f.id} onClick={() => setSelectedFolder(f.id)} className={`flex w-full items-center px-2 py-1 rounded text-sm ${selectedFolder === f.id ? 'text-blue-600 font-medium' : 'text-slate-600 hover:bg-slate-50'}`}>
                            <ChevronRight className="mr-1 h-3 w-3" />{f.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 右侧：文档列表 */}
        <div className="lg:col-span-3 space-y-4">
          {/* 面包屑 + 搜索 */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center text-sm text-slate-600">
                <Folder className="mr-1 h-4 w-4 text-blue-500" />
                <span className="font-medium text-slate-900">{spaceName}</span>
                {folderName && (<><ChevronRight className="mx-1 h-3 w-3" /><span>{folderName}</span></>)}
              </div>
              <div className="relative w-56">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="搜索文档..." className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </div>

          {/* 文档表格 */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">文档名称</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">作者</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">协作者</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">权限</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">更新</th>
                  <th className="text-right px-4 py-3 text-sm font-medium text-slate-600">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((d) => {
                  const meta = TYPE_META[d.type] || TYPE_META.doc;
                  const Icon = meta.Icon;
                  const permLabel = { private: '仅作者', shared: '共享', public: '公开' }[d.permission];
                  return (
                    <tr key={d.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <Icon className="mr-2 h-4 w-4 text-slate-400" />
                          <span className="text-sm font-medium text-slate-900">{d.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">{d.owner}</td>
                      <td className="px-4 py-3 text-sm text-slate-500">{d.collaborators.map((c) => c.name).join('、') || '—'}</td>
                      <td className="px-4 py-3"><span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{permLabel}</span></td>
                      <td className="px-4 py-3 text-sm text-slate-600">{d.updatedAt}</td>
                      <td className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="inline-flex items-center rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50">操作</button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44">
                            <DropdownMenuItem onClick={() => handleDocAction('preview', d)}><Eye className="mr-2 h-4 w-4" />预览</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDocAction('recommend', d)}><Sparkles className="mr-2 h-4 w-4" />推荐</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDocAction('share', d)}><Share2 className="mr-2 h-4 w-4" />分享</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDocAction('saveas', d)}><FilePlus className="mr-2 h-4 w-4" />另存为</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDocAction('move', d)}><FolderInput className="mr-2 h-4 w-4" />移动</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDocAction('print', d)}><Printer className="mr-2 h-4 w-4" />打印</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDocAction('download', d)}><Download className="mr-2 h-4 w-4" />下载</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDocAction('versions', d)}><History className="mr-2 h-4 w-4" />历史版本</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDocAction('permission', d)}><Lock className="mr-2 h-4 w-4" />权限设置</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDocAction('delete', d)} className="text-red-600"><Trash2 className="mr-2 h-4 w-4" />删除</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-500"><Folder className="h-10 w-10 mx-auto mb-3 text-slate-300" /><p className="text-sm">该目录下暂无文档</p></div>
            )}
          </div>
        </div>
      </div>

      {/* 预览（含批注侧栏） */}
      {previewDoc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="flex max-h-[88vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* 左：预览区 */}
            <div className="flex flex-1 flex-col">
              <div className="flex items-center justify-between border-b border-slate-200 p-5">
                <h3 className="text-lg font-semibold text-slate-900">{previewDoc.name}</h3>
                <button onClick={() => setPreviewDoc(null)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button>
              </div>
              <div className="flex-1 overflow-auto bg-slate-50 p-8">
                <div className="mx-auto max-w-3xl rounded bg-white p-8 shadow-sm">
                  <p className="text-sm text-slate-500">作者：{previewDoc.owner} · 大小：{previewDoc.size}</p>
                  <p className="mt-4 text-sm text-slate-700">（在线预览由文档服务渲染）</p>
                </div>
              </div>
            </div>
            {/* 右：批注侧栏 */}
            <div className="flex w-72 flex-col border-l border-slate-200 bg-white">
              <div className="border-b border-slate-200 p-4">
                <h4 className="flex items-center text-sm font-semibold text-slate-900"><MessageSquare className="mr-1.5 h-4 w-4 text-blue-600" />文档批注</h4>
                <p className="mt-0.5 text-xs text-slate-400">{(docAnnotations[previewDoc.id] || []).length} 条</p>
              </div>
              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {(docAnnotations[previewDoc.id] || []).length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-400">暂无批注</p>
                ) : (
                  (docAnnotations[previewDoc.id] || []).map((a) => (
                    <div key={a.id} className="rounded-lg border border-slate-200 p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-700">{a.user}</span>
                        <span className="text-[10px] text-slate-400">{new Date(a.time).toLocaleString()}</span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{a.content}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="border-t border-slate-200 p-3">
                <textarea
                  value={newAnnotation}
                  onChange={(e) => setNewAnnotation(e.target.value)}
                  placeholder="添加批注…（支持 @人）"
                  rows={2}
                  className="w-full rounded-lg border border-slate-300 px-2 py-1.5 text-xs focus:border-blue-500 focus:outline-none resize-none"
                />
                <button
                  onClick={() => addAnnotation(previewDoc.id)}
                  className="mt-1.5 w-full rounded-lg bg-blue-600 py-1 text-xs text-white hover:bg-blue-700"
                >发布批注</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 历史版本 */}
      {versionDoc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6"><h3 className="text-lg font-semibold text-slate-900">历史版本</h3><button onClick={() => setVersionDoc(null)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button></div>
            <div className="p-6 space-y-3">
              <p className="text-sm text-slate-500">{versionDoc.name}</p>
              <div className="space-y-2">
                {versionDoc.versions.map((v, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-2">
                    <div><span className="text-sm font-medium text-slate-900">{v.v}</span><span className="ml-2 text-xs text-slate-500">{v.user} · {v.time}</span></div>
                    {i === 0 ? <span className="text-xs text-emerald-600">当前版本</span> : <button onClick={() => restoreVersion(versionDoc, v)} className="text-xs text-blue-600 hover:text-blue-700">恢复</button>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 权限设置（作者 / 协作者 / 读写） */}
      {permDoc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6"><h3 className="text-lg font-semibold text-slate-900">权限设置</h3><button onClick={() => setPermDoc(null)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button></div>
            <div className="p-6 space-y-5">
              <div>
                <p className="text-sm text-slate-500">{permDoc.name}</p>
                <div className="mt-2 flex items-center justify-between rounded-lg bg-blue-50 px-4 py-2">
                  <span className="text-sm text-blue-800"><span className="font-medium">作者</span>（拥有全部权限）：{permDoc.owner}</span>
                  <Lock className="h-4 w-4 text-blue-600" />
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">协作者</p>
                <div className="space-y-2">
                  {permDoc.collaborators.map((c) => (
                    <div key={c.name} className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-2">
                      <div><span className="text-sm text-slate-900">{c.name}</span><span className={`ml-2 rounded px-2 py-0.5 text-xs ${c.perm === 'write' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{c.perm === 'write' ? '可编辑' : '仅查看'}</span></div>
                      <button onClick={() => removeCollab(c.name)} className="text-xs text-red-600 hover:text-red-700">移除</button>
                    </div>
                  ))}
                  {permDoc.collaborators.length === 0 && <p className="text-xs text-slate-400">暂无协作者</p>}
                </div>
                {/* 添加协作者 */}
                <div className="mt-3 flex gap-2">
                  <input value={newCollab.name} onChange={(e) => setNewCollab({ ...newCollab, name: e.target.value })} placeholder="协作者姓名" className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-sm" />
                  <select value={newCollab.perm} onChange={(e) => setNewCollab({ ...newCollab, perm: e.target.value })} className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm">
                    <option value="read">仅查看</option>
                    <option value="write">可编辑</option>
                  </select>
                  <button onClick={addCollab} className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"><Plus className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
            <div className="flex justify-end border-t border-slate-200 p-6"><button onClick={() => setPermDoc(null)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">完成</button></div>
          </div>
        </div>
      )}

      {/* 新建工作空间 */}
      {showCreateSpace && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6"><h3 className="text-lg font-semibold text-slate-900">新建工作空间</h3><button onClick={() => setShowCreateSpace(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button></div>
            <div className="p-6 space-y-3">
              <label className="block text-sm font-medium text-slate-700">工作空间名称</label>
              <input value={newSpaceName} onChange={(e) => setNewSpaceName(e.target.value)} placeholder="如：教学评估专项" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" />
              <p className="text-xs text-slate-400">创建后可在该空间下建立目录、上传文档，并配置协作者权限</p>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6"><button onClick={() => setShowCreateSpace(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">取消</button><button onClick={handleCreateSpace} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">创建</button></div>
          </div>
        </div>
      )}

      {/* 新建在线文档 */}
      {showCreate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6"><h3 className="text-lg font-semibold text-slate-900">新建在线文档</h3><button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button></div>
            <div className="space-y-4 p-6">
              <div><label className="block text-sm font-medium text-slate-700 mb-1">文档名称</label><input value={newDoc.name} onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })} placeholder="如：本周工作总结" className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" /></div>
              <div><label className="block text-sm font-medium text-slate-700 mb-1">文档内容</label><textarea value={newDoc.content} onChange={(e) => setNewDoc({ ...newDoc, content: e.target.value })} rows={6} placeholder="在此输入文档内容..." className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500" /></div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6"><button onClick={() => setShowCreate(false)} className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50">取消</button><button onClick={handleCreateDoc} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">创建</button></div>
          </div>
        </div>
      )}

      {/* 移动文档 */}
      {moveDoc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6"><h3 className="text-lg font-semibold text-slate-900">移动文档</h3><button onClick={() => setMoveDoc(null)} className="text-slate-400 hover:text-slate-600"><X className="h-5 w-5" /></button></div>
            <div className="space-y-4 p-6">
              <p className="text-sm text-slate-500">将「<span className="font-medium text-slate-700">{moveDoc.name}</span>」移动到：</p>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">目标工作空间</label>
                <select value={moveTarget.spaceId} onChange={(e) => setMoveTarget({ spaceId: e.target.value, folderId: '' })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500">
                  {spaces.map((s) => (<option key={s.id} value={s.id}>{s.name}{s.archived ? '（归档）' : ''}</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">目标目录（可选）</label>
                <select value={moveTarget.folderId} onChange={(e) => setMoveTarget({ ...moveTarget, folderId: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500">
                  <option value="">根目录</option>
                  {folders.filter((f) => f.spaceId === moveTarget.spaceId).map((f) => (<option key={f.id} value={f.id}>{f.name}</option>))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6"><button onClick={() => setMoveDoc(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">取消</button><button onClick={handleMove} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">确认移动</button></div>
          </div>
        </div>
      )}

      {/* 回收站弹窗 */}
      {showRecycle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-5">
              <div className="flex items-center gap-2">
                <Trash2 className="h-5 w-5 text-slate-600" />
                <h3 className="text-lg font-semibold text-slate-900">回收站</h3>
                <span className="text-sm text-slate-500">（{recycleBin.length} 个文档）</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleEmptyRecycle}
                  disabled={!recycleBin.length}
                  className="text-sm text-red-600 hover:text-red-700 disabled:opacity-40"
                >
                  清空回收站
                </button>
                <button onClick={() => setShowRecycle(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {recycleBin.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  <Trash2 className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                  回收站为空
                </div>
              ) : (
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">文档名</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">删除时间</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recycleBin.map((doc) => (
                      <tr key={doc.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-sm text-slate-800">{doc.name}</td>
                        <td className="px-4 py-3 text-sm text-slate-500">
                          {new Date(doc.deletedAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleRestore(doc)}
                            className="mr-3 inline-flex items-center text-xs text-blue-600 hover:text-blue-700"
                          >
                            <RotateCcw className="mr-1 h-3.5 w-3.5" />恢复
                          </button>
                          <button
                            onClick={() => handlePurge(doc)}
                            className="inline-flex items-center text-xs text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="mr-1 h-3.5 w-3.5" />彻底删除
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentCenter;
