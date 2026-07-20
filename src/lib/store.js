// 轻量 localStorage 持久化 + 公共工具 —— 原型级数据层
// 不依赖后端，所有数据落在浏览器 localStorage
import { useState, useEffect } from 'react';

/* ========================= 基础持久化 ========================= */

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('localStorage 写入失败', e);
  }
}

export function remove(key) {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
}

// 替代 useState，自动同步到 localStorage
// 可选 version：种子数据结构变更时递增版本号，旧缓存自动作废、回退到 initialValue
export function usePersistedState(key, initialValue, version) {
  const [state, setState] = useState(() => {
    if (version !== undefined) {
      const v = localStorage.getItem(key + '__v');
      if (v !== String(version)) {
        // 版本不匹配：清旧缓存，使用最新种子数据
        localStorage.removeItem(key);
        localStorage.setItem(key + '__v', String(version));
        return initialValue;
      }
    }
    return load(key, initialValue);
  });
  useEffect(() => { save(key, state); }, [key, state]);
  return [state, setState];
}

// 生成简单ID
export const uid = (prefix = 'id') =>
  prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ========================= 收件箱 / 通知 ========================= */

// 写入一条站内信（替代纯 toast，让通知动作留下可见记录）
export function pushInbox({ title, message, to, type = 'system', link }) {
  const inbox = load('inbox', []);
  inbox.unshift({
    id: uid('msg'),
    title: title || '系统通知',
    message,
    to,                 // 接收人姓名；不传则全员
    type,               // system | sms | email | cc | remind
    link,               // 点击跳转
    time: new Date().toISOString(),
    read: false,
  });
  save('inbox', inbox);
}

export function useInbox() {
  return usePersistedState('inbox', []);
}

/* ========================= 审计日志（全局埋点） ========================= */

// 所有关键操作都应调用此函数落审计日志
export function logAudit({ module, action, target, operator = '当前用户', detail, risk = 'info' }) {
  const logs = load('audit-logs', []);
  logs.unshift({
    id: uid('log'),
    time: new Date().toISOString(),
    operator,
    module,             // 任务管理/审批/权限/文档...
    action,             // 创建/删除/审批/导出...
    target,             // 操作对象（任务名/文件名）
    detail,
    risk,               // info | warning | danger
  });
  save('audit-logs', logs);
}

/* ========================= 文件导出（真实生成） ========================= */

// 导出 Excel：rows 为对象数组，headers 为 {key:label}
export async function exportToExcel(filename, rows, headers) {
  const XLSX = await import('xlsx');
  const { saveAs } = await import('file-saver');
  const data = (rows || []).map((r) => {
    const o = {};
    Object.entries(headers || {}).forEach(([k, label]) => {
      o[label] = r[k] ?? '';
    });
    return o;
  });
  const ws = XLSX.utils.json_to_sheet(data.length ? data : [{}]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  saveAs(new Blob([wbout], { type: 'application/octet-stream' }), filename.endsWith('.xlsx') ? filename : filename + '.xlsx');
}

// 导出 PDF：rows 表格数据，headers 同上，title 报表标题
export async function exportToPdf(filename, rows, headers, title = '报表') {
  const [{ default: jsPDF }, autoTableMod] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);
  const autoTable = autoTableMod.default || autoTableMod;
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text(title, 14, 18);
  doc.setFontSize(9);
  doc.text('生成时间：' + new Date().toLocaleString(), 14, 25);
  const head = [Object.values(headers || {})];
  const body = (rows || []).map((r) => Object.keys(headers || {}).map((k) => String(r[k] ?? '')));
  autoTable(doc, { head, body: body.length ? body : [['—']], startY: 30, styles: { font: 'simhei', fontSize: 9 }, headStyles: { fillColor: [37, 99, 235] } });
  doc.save(filename.endsWith('.pdf') ? filename : filename + '.pdf');
}

// 触发本地文件下载（用于附件等）
export function downloadBlob(content, filename, mime = 'application/octet-stream') {
  import('file-saver').then(({ saveAs }) => {
    saveAs(new Blob([content], { type: mime }), filename);
  });
}

/* ========================= Excel 解析（批量导入） ========================= */

// 解析 Excel 文件，返回 [{列名:值}] 数组
export async function parseExcel(file) {
  const XLSX = await import('xlsx');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(ws, { defval: '' });
        resolve(json);
      } catch (err) { reject(err); }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

/* ========================= 数据脱敏 ========================= */

// 按字段类型对值脱敏（手机号/证件号/邮箱）
// type: phone | idcard | email | name | default
export function maskValue(value, type) {
  if (value === null || value === undefined || value === '') return '';
  const s = String(value);
  switch (type) {
    case 'phone':
      // 138****5678
      return s.length === 11 ? s.slice(0, 3) + '****' + s.slice(-4) : s.replace(/(\d{3})\d+(\d{2})/, '$1****$2');
    case 'idcard':
      // 110101********1234
      return s.length >= 14 ? s.slice(0, 6) + '********' + s.slice(-4) : s.slice(0, 2) + '****';
    case 'email': {
      const at = s.indexOf('@');
      if (at <= 1) return s;
      const head = s.slice(0, Math.min(2, at));
      return head + '***' + s.slice(at);
    }
    case 'name':
      // 张*（保留姓）
      return s.length <= 1 ? s : s[0] + '*'.repeat(s.length - 1);
    case 'bankcard':
      return s.length >= 8 ? s.slice(0, 4) + ' **** **** ' + s.slice(-4) : '****';
    default:
      return s;
  }
}

// 判断字段名是否为敏感字段，返回脱敏类型
const SENSITIVE_PATTERNS = [
  { keys: ['手机', '电话', 'mobile', 'phone', '联系方式'], type: 'phone' },
  { keys: ['身份证', '证件号', 'idcard', 'id_card', '身份号'], type: 'idcard' },
  { keys: ['邮箱', 'email', 'e-mail'], type: 'email' },
  { keys: ['姓名', '名字', 'name'], type: 'name' },
  { keys: ['银行卡', '卡号', 'bankcard', 'account'], type: 'bankcard' },
];
export function detectMaskType(fieldName) {
  if (!fieldName) return null;
  const lower = String(fieldName).toLowerCase();
  for (const p of SENSITIVE_PATTERNS) {
    if (p.keys.some((k) => lower.includes(k.toLowerCase()))) return p.type;
  }
  return null;
}

/* ========================= 规则引擎（校验 + 公式计算） ========================= */

// 按字段标签(label)或 id 匹配表单数据中的值
// formData 支持两种结构：{fieldId: value} 或 fields:[{id,label}] + data
const getFieldValue = (formData, fieldName, fields) => {
  if (!fieldName) return '';
  // 1) 先按 label 匹配 fields 中对应字段的 id
  if (fields && fields.length) {
    const f = fields.find((x) => x.label === fieldName || String(x.id) === String(fieldName));
    if (f) return formData[f.id] ?? '';
  }
  // 2) 直接按 key 取
  return formData[fieldName] ?? '';
};

// 执行校验规则：返回 [{field, msg}] 错误列表
// validations: [{field, type, value, msg}]  field 为字段标签
export function runValidations(validations, formData, fields) {
  if (!validations || !validations.length) return [];
  const errors = [];
  const phoneRe = /^1[3-9]\d{9}$/;
  const emailRe = /^[\w.+-]+@[\w-]+\.[\w.-]+$/;
  const idcardRe = /^\d{17}[\dXx]$/;

  validations.forEach((v) => {
    const val = getFieldValue(formData, v.field, fields);
    const label = v.field;
    let failed = false;
    switch (v.type) {
      case 'required': failed = String(val).trim() === ''; break;
      case 'number': failed = val !== '' && isNaN(Number(val)); break;
      case 'min': failed = val !== '' && Number(val) < Number(v.value); break;
      case 'max': failed = val !== '' && Number(val) > Number(v.value); break;
      case 'length': failed = val !== '' && String(val).length > Number(v.value); break;
      case 'phone': failed = val !== '' && !phoneRe.test(val); break;
      case 'email': failed = val !== '' && !emailRe.test(val); break;
      case 'idcard': failed = val !== '' && !idcardRe.test(val); break;
      case 'regex':
        try { failed = val !== '' && v.value && !new RegExp(v.value).test(val); } catch { failed = false; }
        break;
      default: break;
    }
    if (failed) {
      errors.push({ field: v.field, msg: v.msg || `「${label}」未通过${v.type}校验` });
    }
  });
  return errors;
}

// 执行计算公式：返回 {targetField: 计算值}
// formulas: [{target, expression}]  expression 含字段标签，如 "平时分*0.3+期末分*0.7"
// 用 with + Function 安全-ish 求值（原型级，信任输入）
export function runFormulas(formulas, formData, fields) {
  if (!formulas || !formulas.length) return {};
  const result = {};
  formulas.forEach((f) => {
    if (!f.target || !f.expression) return;
    try {
      // 把表达式中的字段标签替换为实际数值
      let expr = f.expression;
      // 收集所有出现过的字段值，替换为数字
      const valueMap = {};
      if (fields && fields.length) {
        fields.forEach((fld) => {
          if (expr.includes(fld.label)) {
            valueMap[fld.label] = Number(getFieldValue(formData, fld.label, fields)) || 0;
          }
        });
      }
      // 构造函数体：const 字段名=值; return 表达式;
      const keys = Object.keys(valueMap);
      const body = keys.map((k) => `const ${k}=${valueMap[k]};`).join('') + `return ${expr};`;
      // eslint-disable-next-line no-new-func
      const fn = new Function(body);
      const val = fn();
      if (typeof val === 'number' && !isNaN(val)) {
        result[f.target] = Math.round(val * 100) / 100;
      }
    } catch (e) {
      console.warn('公式计算失败:', f.expression, e);
    }
  });
  return result;
}

/* ========================= 组织架构 mock（供接收人/授权复用） ========================= */

export const ORG_TREE = [
  { id: 'dept_cs', name: '计算机系', type: 'dept', children: [
    { id: 'u_zhangming', name: '张明', type: 'user', title: '副教授', dept: '计算机系' },
    { id: 'u_liulei', name: '刘磊', type: 'user', title: '讲师', dept: '计算机系' },
    { id: 'u_chenwei', name: '陈伟', type: 'user', title: '教授', dept: '计算机系' },
  ]},
  { id: 'dept_math', name: '数学系', type: 'dept', children: [
    { id: 'u_lihua', name: '李华', type: 'user', title: '副教授', dept: '数学系' },
    { id: 'u_linna', name: '林娜', type: 'user', title: '讲师', dept: '数学系' },
  ]},
  { id: 'dept_phys', name: '物理系', type: 'dept', children: [
    { id: 'u_wangfang', name: '王芳', type: 'user', title: '教授', dept: '物理系' },
    { id: 'u_hebin', name: '何斌', type: 'user', title: '副教授', dept: '物理系' },
  ]},
  { id: 'dept_chem', name: '化学系', type: 'dept', children: [
    { id: 'u_liuqiang', name: '刘强', type: 'user', title: '讲师', dept: '化学系' },
    { id: 'u_gaoyuan', name: '高远', type: 'user', title: '教授', dept: '化学系' },
  ]},
  { id: 'dept_bio', name: '生物系', type: 'dept', children: [
    { id: 'u_zhaojing', name: '赵静', type: 'user', title: '副教授', dept: '生物系' },
    { id: 'u_luojing', name: '罗静', type: 'user', title: '讲师', dept: '生物系' },
  ]},
  { id: 'dept_fl', name: '外语系', type: 'dept', children: [
    { id: 'u_liangyu', name: '梁宇', type: 'user', title: '教授', dept: '外语系' },
  ]},
  { id: 'dept_fa', name: '财务处', type: 'dept', children: [
    { id: 'u_sunli', name: '孙莉', type: 'user', title: '科长', dept: '财务处' },
    { id: 'u_zhouqiang', name: '周强', type: 'user', title: '处长', dept: '财务处' },
  ]},
  { id: 'dept_hr', name: '人事处', type: 'dept', children: [
    { id: 'u_zhaodirector', name: '赵主任', type: 'user', title: '主任', dept: '人事处' },
  ]},
  { id: 'dept_jw', name: '教务处', type: 'dept', children: [
    { id: 'u_wangdirector', name: '王处长', type: 'user', title: '处长', dept: '教务处' },
  ]},
];

// 展平所有用户
export const ALL_USERS = (() => {
  const users = [];
  const walk = (nodes) => nodes.forEach((n) => {
    if (n.type === 'user') users.push(n);
    if (n.children) walk(n.children);
  });
  walk(ORG_TREE);
  return users;
})();
