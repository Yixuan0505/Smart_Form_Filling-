import React, { useState, useEffect } from 'react';
import { Search, Upload, FilePlus, FileText, FileSpreadsheet, Image as ImageIcon, Share2, Trash2, Eye, X, Folder, Sparkles, FolderInput, Printer, Download, History, Lock, Plus, ChevronRight, Archive, ArchiveRestore } from 'lucide-react';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '../components/ui/dropdown-menu';

const DOC_STORAGE_KEY = 'smart-form-documents-v2';

const ALLOWED_DOC_EXTENSIONS = ['doc', 'docx', 'pdf', 'xls', 'xlsx', 'csv', 'ppt', 'pptx', 'txt', 'png', 'jpg', 'jpeg', 'gif'];
const ALLOWED_DOC_ACCEPT = '.doc,.docx,.pdf,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.gif';

const TYPE_META = {
  doc: { label: '文档', Icon: FileText, color: 'bg-blue-50 text-blue-700' },
  pdf: { label: 'PDF', Icon: FileText, color: 'bg-red-50 text-red-700' },
  sheet: { label: '表格', Icon: FileSpreadsheet, color: 'bg-green-50 text-green-700' },
  image: { label: '图片', Icon: ImageIcon, color: 'bg-purple-50 text-purple-700' },
};

// 工作空间（含归档空间）
const initialSpaces = [
  { id: 's1', name: '我的工作空间', archived: false },
  { id: 's2', name: '科研协作空间', archived: false },
  { id: 's3', name: '历史业务空间', archived: true },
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

  useEffect(() => { localStorage.setItem(DOC_STORAGE_KEY, JSON.stringify(docs)); }, [docs]);

  const folders = initialFolders.filter((f) => f.spaceId === selectedSpace);
  const spaceName = spaces.find((s) => s.id === selectedSpace)?.name || '';
  const folderName = initialFolders.find((f) => f.id === selectedFolder)?.name || '';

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
      saveas: `已另存为「${doc.name} 副本」`,
      move: `已打开移动目录选择`,
      print: `正在打印「${doc.name}」`,
      download: `开始下载「${doc.name}」`,
    }[action];
    if (msg) toast.success(msg);
    if (action === 'preview') setPreviewDoc(doc);
    if (action === 'permission') { setPermDoc(doc); setNewCollab({ name: '', perm: 'read' }); }
    if (action === 'versions') setVersionDoc(doc);
    if (action === 'delete') { if (window.confirm('确定删除该文档？')) setDocs((prev) => prev.filter((d) => d.id !== doc.id)); }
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
          <h1 className="text-2xl font-bold text-gray-900">文档中心</h1>
          <p className="text-gray-600 mt-1">空间 / 目录 / 文档 三级组织，支持归档、分享、权限与历史版本</p>
        </div>
        <div className="mt-4 flex gap-2 sm:mt-0">
          <button onClick={() => setShowCreate(true)} className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"><FilePlus className="h-4 w-4 mr-2" />新建在线文档</button>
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
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-500 uppercase">工作空间</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => setShowCreateSpace(true)} className="inline-flex items-center text-xs text-blue-600 hover:text-blue-700">
                    <Plus className="mr-0.5 h-3 w-3" />新建
                  </button>
                  <button onClick={() => setShowArchived((v) => !v)} className="inline-flex items-center text-xs text-gray-500 hover:text-gray-700">
                    {showArchived ? <ArchiveRestore className="mr-1 h-3 w-3" /> : <Archive className="mr-1 h-3 w-3" />}
                    {showArchived ? '隐藏归档' : '显示归档'}
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                {visibleSpaces.map((s) => (
                  <div key={s.id}>
                    <button
                      onClick={() => { setSelectedSpace(s.id); setSelectedFolder(null); }}
                      className={`flex w-full items-center px-2 py-1.5 rounded text-sm ${selectedSpace === s.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}
                    >
                      <Folder className="mr-2 h-4 w-4 text-blue-500" />
                      <span className="flex-1 text-left">{s.name}</span>
                      {s.archived && <Archive className="h-3 w-3 text-gray-400" />}
                    </button>
                    {/* 目录 */}
                    {selectedSpace === s.id && (
                      <div className="ml-6 mt-1 space-y-0.5">
                        <button onClick={() => setSelectedFolder(null)} className={`flex w-full items-center px-2 py-1 rounded text-sm ${!selectedFolder ? 'text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                          <ChevronRight className="mr-1 h-3 w-3" />全部文档
                        </button>
                        {initialFolders.filter((f) => f.spaceId === s.id).map((f) => (
                          <button key={f.id} onClick={() => setSelectedFolder(f.id)} className={`flex w-full items-center px-2 py-1 rounded text-sm ${selectedFolder === f.id ? 'text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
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
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center text-sm text-gray-600">
                <Folder className="mr-1 h-4 w-4 text-blue-500" />
                <span className="font-medium text-gray-900">{spaceName}</span>
                {folderName && (<><ChevronRight className="mx-1 h-3 w-3" /><span>{folderName}</span></>)}
              </div>
              <div className="relative w-56">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="搜索文档..." className="w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500" />
              </div>
            </div>
          </div>

          {/* 文档表格 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">文档名称</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">作者</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">协作者</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">权限</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-gray-600">更新</th>
                  <th className="text-right px-4 py-3 text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map((d) => {
                  const meta = TYPE_META[d.type] || TYPE_META.doc;
                  const Icon = meta.Icon;
                  const permLabel = { private: '仅作者', shared: '共享', public: '公开' }[d.permission];
                  return (
                    <tr key={d.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <Icon className="mr-2 h-4 w-4 text-gray-400" />
                          <span className="text-sm font-medium text-gray-900">{d.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">{d.owner}</td>
                      <td className="px-4 py-3 text-sm text-gray-500">{d.collaborators.map((c) => c.name).join('、') || '—'}</td>
                      <td className="px-4 py-3"><span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{permLabel}</span></td>
                      <td className="px-4 py-3 text-sm text-gray-600">{d.updatedAt}</td>
                      <td className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="inline-flex items-center rounded-lg border border-gray-300 px-2 py-1 text-xs text-gray-600 hover:bg-gray-50">操作</button>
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
              <div className="text-center py-12 text-gray-500"><Folder className="h-10 w-10 mx-auto mb-3 text-gray-300" /><p className="text-sm">该目录下暂无文档</p></div>
            )}
          </div>
        </div>
      </div>

      {/* 预览 */}
      {previewDoc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6"><h3 className="text-lg font-semibold text-gray-900">{previewDoc.name}</h3><button onClick={() => setPreviewDoc(null)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button></div>
            <div className="flex-1 overflow-auto bg-gray-50 p-8"><div className="mx-auto max-w-xl rounded bg-white p-8 shadow-sm"><p className="text-sm text-gray-500">作者：{previewDoc.owner} · 大小：{previewDoc.size}</p><p className="mt-4 text-sm text-gray-700">（在线预览由文档服务渲染）</p></div></div>
          </div>
        </div>
      )}

      {/* 历史版本 */}
      {versionDoc && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6"><h3 className="text-lg font-semibold text-gray-900">历史版本</h3><button onClick={() => setVersionDoc(null)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button></div>
            <div className="p-6 space-y-3">
              <p className="text-sm text-gray-500">{versionDoc.name}</p>
              <div className="space-y-2">
                {versionDoc.versions.map((v, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-2">
                    <div><span className="text-sm font-medium text-gray-900">{v.v}</span><span className="ml-2 text-xs text-gray-500">{v.user} · {v.time}</span></div>
                    {i === 0 ? <span className="text-xs text-green-600">当前版本</span> : <button onClick={() => restoreVersion(versionDoc, v)} className="text-xs text-blue-600 hover:text-blue-700">恢复</button>}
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
          <div className="w-full max-w-lg overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6"><h3 className="text-lg font-semibold text-gray-900">权限设置</h3><button onClick={() => setPermDoc(null)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button></div>
            <div className="p-6 space-y-5">
              <div>
                <p className="text-sm text-gray-500">{permDoc.name}</p>
                <div className="mt-2 flex items-center justify-between rounded-lg bg-blue-50 px-4 py-2">
                  <span className="text-sm text-blue-800"><span className="font-medium">作者</span>（拥有全部权限）：{permDoc.owner}</span>
                  <Lock className="h-4 w-4 text-blue-600" />
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-gray-700">协作者</p>
                <div className="space-y-2">
                  {permDoc.collaborators.map((c) => (
                    <div key={c.name} className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-2">
                      <div><span className="text-sm text-gray-900">{c.name}</span><span className={`ml-2 rounded px-2 py-0.5 text-xs ${c.perm === 'write' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{c.perm === 'write' ? '可编辑' : '仅查看'}</span></div>
                      <button onClick={() => removeCollab(c.name)} className="text-xs text-red-600 hover:text-red-700">移除</button>
                    </div>
                  ))}
                  {permDoc.collaborators.length === 0 && <p className="text-xs text-gray-400">暂无协作者</p>}
                </div>
                {/* 添加协作者 */}
                <div className="mt-3 flex gap-2">
                  <input value={newCollab.name} onChange={(e) => setNewCollab({ ...newCollab, name: e.target.value })} placeholder="协作者姓名" className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm" />
                  <select value={newCollab.perm} onChange={(e) => setNewCollab({ ...newCollab, perm: e.target.value })} className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm">
                    <option value="read">仅查看</option>
                    <option value="write">可编辑</option>
                  </select>
                  <button onClick={addCollab} className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"><Plus className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
            <div className="flex justify-end border-t border-gray-200 p-6"><button onClick={() => setPermDoc(null)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">完成</button></div>
          </div>
        </div>
      )}

      {/* 新建工作空间 */}
      {showCreateSpace && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6"><h3 className="text-lg font-semibold text-gray-900">新建工作空间</h3><button onClick={() => setShowCreateSpace(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button></div>
            <div className="p-6 space-y-3">
              <label className="block text-sm font-medium text-gray-700">工作空间名称</label>
              <input value={newSpaceName} onChange={(e) => setNewSpaceName(e.target.value)} placeholder="如：教学评估专项" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500" />
              <p className="text-xs text-gray-400">创建后可在该空间下建立目录、上传文档，并配置协作者权限</p>
            </div>
            <div className="flex justify-end gap-2 border-t border-gray-200 p-6"><button onClick={() => setShowCreateSpace(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">取消</button><button onClick={handleCreateSpace} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">创建</button></div>
          </div>
        </div>
      )}

      {/* 新建在线文档 */}
      {showCreate && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-xl overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 p-6"><h3 className="text-lg font-semibold text-gray-900">新建在线文档</h3><button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button></div>
            <div className="space-y-4 p-6">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">文档名称</label><input value={newDoc.name} onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })} placeholder="如：本周工作总结" className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">文档内容</label><textarea value={newDoc.content} onChange={(e) => setNewDoc({ ...newDoc, content: e.target.value })} rows={6} placeholder="在此输入文档内容..." className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" /></div>
            </div>
            <div className="flex justify-end gap-2 border-t border-gray-200 p-6"><button onClick={() => setShowCreate(false)} className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">取消</button><button onClick={handleCreateDoc} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">创建</button></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentCenter;
