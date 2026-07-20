import React, { useState } from 'react';
import { Star, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Link, Image, List, FileDigit, ImagePlus, Table2, Grid3X3, FolderKanban, Database, Calculator } from 'lucide-react';

const REGION_DATA = {
  '北京市': { '北京市': ['东城区', '西城区', '朝阳区', '海淀区', '丰台区', '石景山区'] },
  '上海市': { '上海市': ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '浦东新区'] },
  '广东省': { '广州市': ['天河区', '越秀区', '海珠区', '白云区', '番禺区', '花都区'], '深圳市': ['福田区', '罗湖区', '南山区', '宝安区', '龙岗区', '龙华区'] },
  '浙江省': { '杭州市': ['上城区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区'], '宁波市': ['海曙区', '鄞州区', '江北区', '镇海区', '北仑区'] },
  '江苏省': { '南京市': ['玄武区', '秦淮区', '建邺区', '鼓楼区', '栖霞区', '江宁区'], '苏州市': ['姑苏区', '虎丘区', '吴中区', '相城区'] },
};

const ETHNICITIES = [
  '汉族', '蒙古族', '回族', '藏族', '维吾尔族', '苗族', '彝族', '壮族', '布依族',
  '朝鲜族', '满族', '侗族', '瑶族', '白族', '土家族', '哈尼族', '哈萨克族', '傣族',
  '黎族', '傈僳族', '佤族', '畲族', '高山族', '拉祜族', '水族', '东乡族', '纳西族',
  '景颇族', '柯尔克孜族', '土族', '达斡尔族', '仫佬族', '羌族', '布朗族', '撒拉族',
  '毛南族', '仡佬族', '锡伯族', '阿昌族', '普米族', '塔吉克族', '怒族', '乌孜别克族',
  '俄罗斯族', '鄂温克族', '德昂族', '保安族', '裕固族', '京族', '塔塔尔族', '独龙族',
  '鄂伦春族', '赫哲族', '门巴族', '珞巴族', '基诺族'
];

const FormPreview = ({ formData }) => {
  const [previewValues, setPreviewValues] = useState({});
  const [regionSelection, setRegionSelection] = useState({});

  const getValue = (field) => previewValues[field.id] ?? '';
  const setValue = (fieldId, value) => setPreviewValues(prev => ({ ...prev, [fieldId]: value }));

  const handleRegionChange = (fieldId, level, value) => {
    setRegionSelection(prev => {
      const current = { ...(prev[fieldId] || { province: '', city: '', district: '' }) };
      if (level === 'province') return { ...prev, [fieldId]: { province: value, city: '', district: '' } };
      if (level === 'city') return { ...prev, [fieldId]: { ...current, city: value, district: '' } };
      return { ...prev, [fieldId]: { ...current, district: value } };
    });
    setValue(fieldId, value);
  };

  const getCities = (province) => province ? Object.keys(REGION_DATA[province] || {}) : [];
  const getDistricts = (province, city) => (province && city && REGION_DATA[province]?.[city]) || [];

  const renderField = (field) => {
    const value = getValue(field);

    return (
      <div key={field.id} className="mb-6">
        {field.type !== 'divider' && (
          <label className="block text-sm font-medium text-slate-700 mb-2">
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}

        {field.type === 'text' && (
          <input
            type="text" value={value} onChange={(e) => setValue(field.id, e.target.value)}
            placeholder="请输入..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          />
        )}
        {field.type === 'textarea' && (
          <textarea
            value={value} onChange={(e) => setValue(field.id, e.target.value)}
            rows={4} placeholder="请输入..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          />
        )}
        {field.type === 'select' && (
          <select
            value={value} onChange={(e) => setValue(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          >
            <option value="">请选择...</option>
            {field.options?.map((option, index) => (
              <option key={index} value={option}>{option}</option>
            ))}
          </select>
        )}
        {field.type === 'radio' && (
          <div className="space-y-2">
            {field.options?.map((option, index) => (
              <label key={index} className="flex items-center cursor-pointer">
                <input
                  type="radio" name={`preview-${field.id}`} value={option}
                  checked={value === option}
                  onChange={(e) => setValue(field.id, e.target.value)}
                  className="mr-2" required={field.required}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        )}
        {field.type === 'checkbox' && (
          <div className="space-y-2">
            {field.options?.map((option, index) => {
              const arr = Array.isArray(value) ? value : [];
              return (
                <label key={index} className="flex items-center cursor-pointer">
                  <input
                    type="checkbox" value={option} checked={arr.includes(option)}
                    onChange={(e) => {
                      const newValue = e.target.checked ? [...arr, option] : arr.filter(v => v !== option);
                      setValue(field.id, newValue);
                    }}
                    className="mr-2"
                  />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
        )}
        {field.type === 'number' && (
          <input
            type="number" value={value} onChange={(e) => setValue(field.id, e.target.value)}
            placeholder="请输入数字..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          />
        )}
        {field.type === 'date' && (
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={typeof value === 'object' ? value.start || '' : ''}
              onChange={(e) => setValue(field.id, { ...(typeof value === 'object' ? value : {}), start: e.target.value })}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            />
            <span className="text-slate-400 text-sm">至</span>
            <input
              type="date"
              value={typeof value === 'object' ? value.end || '' : ''}
              onChange={(e) => setValue(field.id, { ...(typeof value === 'object' ? value : {}), end: e.target.value })}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            />
          </div>
        )}
        {field.type === 'rating' && (
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = (Number(value) || 0) >= star;
                return (
                  <Star
                    key={star}
                    className={`h-8 w-8 cursor-pointer transition-all duration-150 ${
                      filled ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300'
                    } hover:scale-110`}
                    strokeWidth={1.5}
                    onClick={() => setValue(field.id, star)}
                  />
                );
              })}
            </div>
            <span className="text-lg font-semibold text-slate-700">{value || 0}</span>
            <span className="text-sm text-slate-400">分</span>
          </div>
        )}
        {field.type === 'richtext' && (
          <div className="border border-slate-300 rounded-lg overflow-hidden">
            <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-200 bg-slate-50">
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Bold className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Italic className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Underline className="h-4 w-4" /></button>
              <span className="w-px h-5 bg-slate-300 mx-1" />
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><AlignLeft className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><AlignCenter className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><AlignRight className="h-4 w-4" /></button>
              <span className="w-px h-5 bg-slate-300 mx-1" />
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><List className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Link className="h-4 w-4" /></button>
              <button type="button" className="p-1.5 rounded hover:bg-slate-200 text-slate-600"><Image className="h-4 w-4" /></button>
            </div>
            <textarea
              value={value}
              onChange={(e) => setValue(field.id, e.target.value)}
              rows={5} placeholder="请输入图文描述内容..."
              className="w-full px-4 py-3 border-0 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y"
              required={field.required}
            />
          </div>
        )}
        {field.type === 'divider' && (
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-sm font-medium text-slate-400 shrink-0">{field.dividerText || field.label}</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>
        )}
        {field.type === 'region' && (
          <div className="grid grid-cols-3 gap-3">
            <select
              value={(regionSelection[field.id] || {}).province || ''}
              onChange={(e) => handleRegionChange(field.id, 'province', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            >
              <option value="">请选择省</option>
              {Object.keys(REGION_DATA).map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            <select
              value={(regionSelection[field.id] || {}).city || ''}
              onChange={(e) => handleRegionChange(field.id, 'city', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            >
              <option value="">请选择市</option>
              {getCities((regionSelection[field.id] || {}).province).map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={(regionSelection[field.id] || {}).district || ''}
              onChange={(e) => handleRegionChange(field.id, 'district', e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            >
              <option value="">请选择区</option>
              {getDistricts(
                (regionSelection[field.id] || {}).province,
                (regionSelection[field.id] || {}).city
              ).map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        )}
        {field.type === 'address' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <input type="text" placeholder="省" value={typeof value === 'object' ? value.province || '' : ''} onChange={(e) => setValue(field.id, { ...(typeof value === 'object' ? value : {}), province: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              <input type="text" placeholder="市" value={typeof value === 'object' ? value.city || '' : ''} onChange={(e) => setValue(field.id, { ...(typeof value === 'object' ? value : {}), city: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              <input type="text" placeholder="区/县" value={typeof value === 'object' ? value.district || '' : ''} onChange={(e) => setValue(field.id, { ...(typeof value === 'object' ? value : {}), district: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            <input
              type="text" placeholder="请输入详细地址（街道、门牌号等）"
              value={typeof value === 'object' ? value.detail || '' : ''}
              onChange={(e) => setValue(field.id, { ...(typeof value === 'object' ? value : {}), detail: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required={field.required}
            />
          </div>
        )}
        {field.type === 'ethnicity' && (
          <select
            value={value} onChange={(e) => setValue(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          >
            <option value="">请选择民族</option>
            {ETHNICITIES.map(eth => (
              <option key={eth} value={eth}>{eth}</option>
            ))}
          </select>
        )}
        {field.type === 'image' && (
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
            <input
              type="file" accept="image/*"
              onChange={(e) => setValue(field.id, e.target.files?.[0])}
              className="hidden" id={`pv-image-${field.id}`}
            />
            <label htmlFor={`pv-image-${field.id}`} className="cursor-pointer">
              <Image className="h-10 w-10 text-slate-400 mx-auto" />
              <p className="text-slate-500 mt-2">点击上传图片或拖拽图片到此处</p>
              <p className="text-xs text-slate-400">支持 JPG、PNG 格式</p>
            </label>
          </div>
        )}
        {field.type === 'file' && (
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
            <input
              type="file" onChange={(e) => setValue(field.id, e.target.files?.[0])}
              className="hidden" id={`pv-file-${field.id}`}
            />
            <label htmlFor={`pv-file-${field.id}`} className="cursor-pointer text-blue-600 hover:text-blue-700">
              点击上传文件或拖拽文件到此处
            </label>
          </div>
        )}
        {field.type === 'cascade' && (
          <select
            value={value} onChange={(e) => setValue(field.id, e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required={field.required}
          >
            <option value="">请选择...</option>
            {field.options?.map((option, index) => (
              <option key={index} value={option}>{option}</option>
            ))}
          </select>
        )}

        {/* 高级字段 */}
        {field.type === 'autoNumber' && (
          <div className="flex items-center gap-2">
            <input
              type="text" value={value} disabled
              placeholder="提交后自动生成"
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg bg-slate-100 text-slate-400 cursor-not-allowed"
            />
            <span className="text-xs text-slate-400">自动生成</span>
          </div>
        )}
        {field.type === 'imageSelect' && (
          <div className="space-y-2">
            <div className="flex gap-2 flex-wrap">
              {['📷', '🏞', '🎨', '🖼'].map((icon, i) => (
                <div key={i} className="border-2 border-dashed border-slate-300 rounded-lg p-4 flex items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 w-16 h-16 transition-colors">
                  <span className="text-2xl">{icon}</span>
                </div>
              ))}
            </div>
            <input type="file" accept="image/*" onChange={(e) => setValue(field.id, e.target.files?.[0])} className="hidden" id={`pv-is-${field.id}`} />
            <label htmlFor={`pv-is-${field.id}`} className="inline-block text-xs text-blue-600 cursor-pointer hover:underline">+ 上传图片</label>
          </div>
        )}
        {field.type === 'subForm' && (() => {
          const rows = Array.isArray(value) && value.length > 0 ? value : [{ col1: '', col2: '' }];
          const updateRow = (index, key, val) => {
            const newRows = rows.map((r, i) => i === index ? { ...r, [key]: val } : r);
            setValue(field.id, newRows);
          };
          const addRow = () => setValue(field.id, [...rows, { col1: '', col2: '' }]);
          const deleteRow = (index) => {
            if (rows.length <= 1) return;
            setValue(field.id, rows.filter((_, i) => i !== index));
          };
          return (
            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-slate-50 border-b border-slate-200">
                <span className="text-xs font-medium text-slate-600">子表单数据</span>
                <button type="button" onClick={addRow} className="text-xs text-blue-600 hover:text-blue-700">+ 添加行</button>
              </div>
              <table className="w-full text-xs">
                <thead><tr className="border-b border-slate-200"><th className="px-3 py-2 text-left text-slate-500 font-medium">字段1</th><th className="px-3 py-2 text-left text-slate-500 font-medium">字段2</th><th className="px-3 py-2 text-left text-slate-500 font-medium">操作</th></tr></thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2"><input type="text" value={row.col1 || ''} onChange={e => updateRow(i, 'col1', e.target.value)} placeholder="请输入" className="w-full px-2 py-1 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none" /></td>
                      <td className="px-3 py-2"><input type="text" value={row.col2 || ''} onChange={e => updateRow(i, 'col2', e.target.value)} placeholder="请输入" className="w-full px-2 py-1 border border-slate-200 rounded text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none" /></td>
                      <td className="px-3 py-2"><button type="button" onClick={() => deleteRow(i)} disabled={rows.length <= 1} className="text-red-400 hover:text-red-600 text-xs disabled:opacity-30 disabled:cursor-not-allowed">删除</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}
        {field.type === 'matrix' && (
          <div className="overflow-x-auto">
            <table className="w-full border border-slate-300 rounded-lg text-xs">
              <thead><tr className="bg-slate-50"><th className="border border-slate-300 px-2 py-1.5 text-slate-500">指标</th><th className="border border-slate-300 px-2 py-1.5 text-slate-500">等级1</th><th className="border border-slate-300 px-2 py-1.5 text-slate-500">等级2</th><th className="border border-slate-300 px-2 py-1.5 text-slate-500">等级3</th></tr></thead>
              <tbody>
                {[1,2,3].map(r => (
                  <tr key={r}><td className="border border-slate-300 px-2 py-1.5 text-slate-600">指标{r}</td>{[1,2,3].map(c => <td key={c} className="border border-slate-300 px-2 py-1.5"><input type="radio" name={`pv-matrix-${field.id}-${r}`} className="h-3 w-3" /></td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {field.type === 'richText' && (
          <div className="border border-slate-300 rounded-lg overflow-hidden">
            <div className="flex items-center gap-1 px-3 py-2 border-b border-slate-200 bg-slate-50">
              <Bold className="h-4 w-4 text-slate-500" /><Italic className="h-4 w-4 text-slate-500" /><Underline className="h-4 w-4 text-slate-500" />
              <span className="w-px h-5 bg-slate-200 mx-1" />
              <AlignLeft className="h-4 w-4 text-slate-500" /><AlignCenter className="h-4 w-4 text-slate-500" /><AlignRight className="h-4 w-4 text-slate-500" />
              <span className="w-px h-5 bg-slate-200 mx-1" />
              <List className="h-4 w-4 text-slate-500" /><Link className="h-4 w-4 text-slate-500" /><Image className="h-4 w-4 text-slate-500" />
            </div>
            <div className="px-4 py-6 text-slate-400 text-sm" contentEditable suppressContentEditableWarning>请输入富文本内容...</div>
          </div>
        )}
        {field.type === 'grid' && (
          <div className="border border-slate-300 rounded-lg p-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="border border-dashed border-slate-300 rounded p-3 text-center text-xs text-slate-400">栅格 1</div>
              <div className="border border-dashed border-slate-300 rounded p-3 text-center text-xs text-slate-400">栅格 2</div>
              <div className="border border-dashed border-slate-300 rounded p-3 text-center text-xs text-slate-400">栅格 3</div>
              <div className="border border-dashed border-slate-300 rounded p-3 text-center text-xs text-slate-400">栅格 4</div>
            </div>
          </div>
        )}
        {field.type === 'tabs' && (() => {
          const tabData = (typeof value === 'object' && value !== null && !Array.isArray(value)) ? value : { activeTab: 0, tabs: [{ label: '标签1', content: '' }, { label: '标签2', content: '' }, { label: '标签3', content: '' }] };
          const tabs = Array.isArray(tabData.tabs) && tabData.tabs.length > 0 ? tabData.tabs : [{ label: '标签1', content: '' }];
          const activeIdx = typeof tabData.activeTab === 'number' && tabData.activeTab < tabs.length ? tabData.activeTab : 0;
          const switchTab = (idx) => setValue(field.id, { ...tabData, activeTab: idx });
          const updateContent = (content) => {
            const newTabs = tabs.map((t, i) => i === activeIdx ? { ...t, content } : t);
            setValue(field.id, { ...tabData, activeTab: activeIdx, tabs: newTabs });
          };
          const renameTab = (idx, label) => {
            const newTabs = tabs.map((t, i) => i === idx ? { ...t, label } : t);
            setValue(field.id, { ...tabData, tabs: newTabs, activeTab: idx });
          };
          const addTab = () => {
            const newIdx = tabs.length;
            setValue(field.id, { ...tabData, tabs: [...tabs, { label: `标签${newIdx + 1}`, content: '' }], activeTab: newIdx });
          };
          const deleteTab = (idx) => {
            if (tabs.length <= 1) return;
            const newTabs = tabs.filter((_, i) => i !== idx);
            const newActive = activeIdx >= newTabs.length ? newTabs.length - 1 : (activeIdx > idx ? activeIdx - 1 : activeIdx);
            setValue(field.id, { ...tabData, tabs: newTabs, activeTab: newActive });
          };
          return (
            <div className="border border-slate-300 rounded-lg overflow-hidden">
              <div className="flex items-center border-b border-slate-200 bg-slate-50">
                <div className="flex flex-1 overflow-x-auto">
                  {tabs.map((tab, i) => (
                    <div key={i} className={`group flex items-center shrink-0 cursor-pointer select-none transition-colors ${i === activeIdx ? 'text-blue-600 border-b-2 border-blue-500 bg-white' : 'text-slate-500 hover:text-slate-700 border-b-2 border-transparent'}`}>
                      <input
                        type="text"
                        value={tab.label}
                        onChange={e => renameTab(i, e.target.value)}
                        onClick={e => { e.stopPropagation(); switchTab(i); }}
                        className="w-16 px-2 py-2 text-xs font-medium bg-transparent border-0 focus:outline-none focus:ring-1 focus:ring-blue-300 rounded"
                      />
                      {tabs.length > 1 && (
                        <button type="button" onClick={e => { e.stopPropagation(); deleteTab(i); }} className="p-0.5 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity mr-1">
                          <span className="text-xs">×</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addTab} className="shrink-0 px-2 py-2 text-xs text-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-colors">＋</button>
              </div>
              <textarea value={tabs[activeIdx]?.content || ''} onChange={e => updateContent(e.target.value)} rows={4} placeholder="请输入标签页内容..." className="w-full px-4 py-3 border-0 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y text-sm" />
            </div>
          );
        })()}
        {field.type === 'dataSelect' && (
          <div className="flex items-center gap-2">
            <select
              value={value} onChange={(e) => setValue(field.id, e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">从数据源选择...</option>
              <option>数据记录1</option>
              <option>数据记录2</option>
              <option>数据记录3</option>
            </select>
            <button type="button" className="px-2 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-xs text-slate-500">刷新</button>
          </div>
        )}
        {field.type === 'dataRef' && (
          <div className="flex items-center gap-2">
            <select
              value={value} onChange={(e) => setValue(field.id, e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">引用外部数据...</option>
              <option>引用源1</option>
              <option>引用源2</option>
            </select>
            <span className="text-xs text-slate-400">关联引用</span>
          </div>
        )}
        {field.type === 'dataSummary' && (
          <div className="border border-slate-300 rounded-lg p-3 bg-slate-50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-600">数据汇总</span>
              <span className="text-xs text-slate-400">自动计算</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white rounded p-2 border border-slate-200"><div className="text-xs text-slate-400">总计</div><div className="text-sm font-bold text-slate-700">0</div></div>
              <div className="bg-white rounded p-2 border border-slate-200"><div className="text-xs text-slate-400">平均值</div><div className="text-sm font-bold text-slate-700">0</div></div>
              <div className="bg-white rounded p-2 border border-slate-200"><div className="text-xs text-slate-400">最大值</div><div className="text-sm font-bold text-slate-700">0</div></div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
      <div className="space-y-1 border-b border-slate-100 pb-4 mb-4">
        <h2 className="text-2xl font-bold text-slate-900">{formData.title || '表单预览'}</h2>
        {formData.description && (
          <p className="text-sm text-slate-500">{formData.description}</p>
        )}
      </div>
      <div className="space-y-2">
        {formData.fields.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <p>暂无字段，请从左侧面板添加字段</p>
          </div>
        ) : (
          formData.fields.map(renderField)
        )}
      </div>
    </div>
  );
};

export default FormPreview;