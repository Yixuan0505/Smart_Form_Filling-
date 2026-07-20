import React, { useState } from 'react';
import { Clock, AlertTriangle, Bell, RefreshCw, ChevronDown, ChevronUp, Plus, Trash2, Calculator, ShieldCheck } from 'lucide-react';
import { uid } from '@/lib/store';

// 任务基础信息：名称/描述/截止时间/分类/填报须知/填报规则（表单与 Excel 设计器共用）
const BasicInfo = ({ info, onChange }) => {
  const set = (key, val) => onChange({ ...info, [key]: val });
  const setSchedule = (key, val) => onChange({ ...info, schedule: { ...(info.schedule || {}), [key]: val } });
  const [expanded, setExpanded] = useState(false);

  const schedule = info.schedule || {};
  const enableSchedule = schedule.enabled || false;
  const exceptionDetect = schedule.exceptionDetect || { enabled: false };
  const automation = schedule.automation || {};

  // —— 数据校验规则（结构化，供 FormFilling 执行） ——
  const validations = info.validations || [];
  const setValidations = (next) => set('validations', next);
  const addValidation = () => setValidations([...validations, { id: uid('val'), field: '', type: 'required', value: '', msg: '' }]);
  const updateValidation = (id, key, val) => setValidations(validations.map((v) => (v.id === id ? { ...v, [key]: val } : v)));
  const removeValidation = (id) => setValidations(validations.filter((v) => v.id !== id));

  // —— 计算公式（结构化） ——
  const formulas = info.formulas || [];
  const setFormulas = (next) => set('formulas', next);
  const addFormula = () => setFormulas([...formulas, { id: uid('fml'), target: '', expression: '', desc: '' }]);
  const updateFormula = (id, key, val) => setFormulas(formulas.map((f) => (f.id === id ? { ...f, [key]: val } : f)));
  const removeFormula = (id) => setFormulas(formulas.filter((f) => f.id !== id));

  const VAL_TYPES = [
    { value: 'required', label: '必填' },
    { value: 'number', label: '必须是数字' },
    { value: 'min', label: '最小值' },
    { value: 'max', label: '最大值' },
    { value: 'length', label: '长度限制' },
    { value: 'phone', label: '手机号格式' },
    { value: 'email', label: '邮箱格式' },
    { value: 'idcard', label: '身份证格式' },
    { value: 'regex', label: '正则表达式' },
  ];

  return (
    <div className="space-y-5 bg-white rounded-lg shadow-sm border border-slate-200 p-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900">基础信息</h3>
        <p className="text-slate-600 mt-1 text-sm">填写任务的基本信息，便于填报人了解任务要求</p>
      </div>

      {/* 任务名称 + 创建人 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">任务名称</label>
          <input
            type="text"
            value={info.name || ''}
            onChange={(e) => set('name', e.target.value)}
            placeholder="请输入任务名称"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">创建人</label>
          <select
            value={info.creator || 'Admin'}
            onChange={(e) => set('creator', e.target.value)}
            disabled
            className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-100 text-slate-500 cursor-not-allowed"
          >
            <option value="Admin">系统管理员</option>
            <option value="张主任">张主任</option>
            <option value="李老师">李老师</option>
            <option value="王老师">王老师</option>
            <option value="赵老师">赵老师</option>
          </select>
        </div>
      </div>

      {/* 任务描述 */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">任务描述</label>
        <textarea
          value={info.desc || ''}
          onChange={(e) => set('desc', e.target.value)}
          rows={2}
          placeholder="请输入任务描述"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 截止时间 + 任务分类 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">截止时间</label>
          <input
            type="date"
            value={info.deadline || ''}
            onChange={(e) => set('deadline', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">任务分类</label>
          <select
            value={info.category || '教学管理'}
            onChange={(e) => set('category', e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option>教学管理</option>
            <option>科研申报</option>
            <option>人事统计</option>
            <option>财务统计</option>
            <option>安全管理</option>
            <option>其他</option>
          </select>
        </div>
      </div>

      {/* 填报须知 */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">填报须知</label>
        <textarea
          value={info.notice || ''}
          onChange={(e) => set('notice', e.target.value)}
          rows={2}
          placeholder="填报注意事项与说明"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 填报规则提示 */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">填报规则提示</label>
        <textarea
          value={info.rules || ''}
          onChange={(e) => set('rules', e.target.value)}
          rows={2}
          placeholder="填报校验规则，如必填项、数据格式要求"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 数据校验规则（结构化，填报时由前端规则引擎执行） */}
      <div className="border border-amber-200 rounded-lg bg-amber-50/30 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-600" />
            <span className="text-sm font-medium text-slate-900">数据校验规则</span>
            <span className="text-xs text-slate-500">（填报时自动执行，错误字段标红提示）</span>
          </div>
          <button onClick={addValidation} className="inline-flex items-center gap-1 text-xs text-amber-700 hover:text-amber-800">
            <Plus className="h-3.5 w-3.5" /> 添加规则
          </button>
        </div>
        {validations.length === 0 ? (
          <p className="text-xs text-slate-400">尚无校验规则，点击「添加规则」配置</p>
        ) : (
          <div className="space-y-2">
            {validations.map((v) => (
              <div key={v.id} className="flex flex-wrap items-center gap-2 rounded-md bg-white border border-slate-200 p-2">
                <input
                  value={v.field}
                  onChange={(e) => updateValidation(v.id, 'field', e.target.value)}
                  placeholder="字段名"
                  className="flex-1 min-w-[100px] px-2 py-1 text-xs border border-slate-200 rounded"
                />
                <select
                  value={v.type}
                  onChange={(e) => updateValidation(v.id, 'type', e.target.value)}
                  className="px-2 py-1 text-xs border border-slate-200 rounded"
                >
                  {VAL_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                {['min', 'max', 'length', 'regex'].includes(v.type) && (
                  <input
                    value={v.value}
                    onChange={(e) => updateValidation(v.id, 'value', e.target.value)}
                    placeholder={v.type === 'regex' ? '正则' : '阈值'}
                    className="w-24 px-2 py-1 text-xs border border-slate-200 rounded"
                  />
                )}
                <input
                  value={v.msg}
                  onChange={(e) => updateValidation(v.id, 'msg', e.target.value)}
                  placeholder="错误提示（可选）"
                  className="flex-1 min-w-[120px] px-2 py-1 text-xs border border-slate-200 rounded"
                />
                <button onClick={() => removeValidation(v.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 计算公式配置 */}
      <div className="border border-violet-200 rounded-lg bg-violet-50/30 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-violet-600" />
            <span className="text-sm font-medium text-slate-900">计算公式</span>
            <span className="text-xs text-slate-500">（如：总分 = 平时分×0.3 + 期末分×0.7）</span>
          </div>
          <button onClick={addFormula} className="inline-flex items-center gap-1 text-xs text-violet-700 hover:text-violet-800">
            <Plus className="h-3.5 w-3.5" /> 添加公式
          </button>
        </div>
        {formulas.length === 0 ? (
          <p className="text-xs text-slate-400">尚无计算公式</p>
        ) : (
          <div className="space-y-2">
            {formulas.map((f) => (
              <div key={f.id} className="flex flex-wrap items-center gap-2 rounded-md bg-white border border-slate-200 p-2">
                <input
                  value={f.target}
                  onChange={(e) => updateFormula(f.id, 'target', e.target.value)}
                  placeholder="目标字段（如：总分）"
                  className="w-36 px-2 py-1 text-xs border border-slate-200 rounded"
                />
                <span className="text-xs text-slate-500">=</span>
                <input
                  value={f.expression}
                  onChange={(e) => updateFormula(f.id, 'expression', e.target.value)}
                  placeholder="表达式（如：平时分*0.3+期末分*0.7）"
                  className="flex-1 min-w-[180px] px-2 py-1 text-xs border border-slate-200 rounded font-mono"
                />
                <button onClick={() => removeFormula(f.id)} className="text-red-500 hover:text-red-700">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 计划任务管理 */}
      <div className="border border-blue-200 rounded-lg bg-blue-50/30 overflow-hidden">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-slate-900">计划任务管理</span>
            <span className="text-xs text-slate-500">支持周期性任务或定时任务自动化执行</span>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={enableSchedule}
                onChange={(e) => setSchedule('enabled', e.target.checked)}
                className="rounded border-blue-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-slate-700">启用</span>
            </label>
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="p-1 text-slate-400 hover:text-slate-600"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {enableSchedule && expanded && (
          <div className="border-t border-blue-200 p-4 space-y-5 bg-white">
            {/* 执行周期 */}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">执行周期</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { key: 'daily', label: '每天' },
                  { key: 'weekly', label: '每周' },
                  { key: 'monthly', label: '每月' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSchedule('type', item.key)}
                    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                      schedule.type === item.key
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 执行时间 + 周期细节 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">执行时间</label>
                <input
                  type="time"
                  value={schedule.time || '09:00'}
                  onChange={(e) => setSchedule('time', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {schedule.type === 'weekly' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">执行日期（周几）</label>
                  <div className="flex gap-1">
                    {['1', '2', '3', '4', '5', '6', '7'].map((day) => {
                      const days = schedule.weekDays || [];
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => {
                            const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
                            setSchedule('weekDays', next);
                          }}
                          className={`w-8 h-8 text-xs rounded border transition-colors ${
                            days.includes(day)
                              ? 'border-blue-500 bg-blue-50 text-blue-700'
                              : 'border-slate-200 text-slate-600 hover:border-slate-300'
                          }`}
                        >
                          {day === '7' ? '日' : day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {schedule.type === 'monthly' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">每月几号执行</label>
                  <select
                    value={schedule.monthDay || '1'}
                    onChange={(e) => setSchedule('monthDay', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>{d}号</option>
                    ))}
                    <option value="last">每月最后一天</option>
                  </select>
                </div>
              )}
              {schedule.type === 'custom' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Cron 表达式</label>
                  <input
                    type="text"
                    value={schedule.cron || '0 9 * * *'}
                    onChange={(e) => setSchedule('cron', e.target.value)}
                    placeholder="0 9 * * *"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-slate-500 mt-1">格式：分 时 日 月 周（如：0 9 * * * 表示每天9点）</p>
                </div>
              )}
            </div>

            {/* 有效期 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">开始日期</label>
                <input
                  type="date"
                  value={schedule.startDate || ''}
                  onChange={(e) => setSchedule('startDate', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">结束日期（可选）</label>
                <input
                  type="date"
                  value={schedule.endDate || ''}
                  onChange={(e) => setSchedule('endDate', e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* 异常检测与通知规则 */}
            <div className="border border-amber-200 rounded-lg p-3 bg-amber-50">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span className="text-sm font-medium text-amber-700">异常检测与通知</span>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={exceptionDetect.enabled || false}
                    onChange={(e) => setSchedule('exceptionDetect', { ...exceptionDetect, enabled: e.target.checked })}
                    className="rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span className="text-sm text-amber-700">启用</span>
                </label>
              </div>

              {exceptionDetect.enabled && (
                <div className="space-y-3 mt-3 pt-3 border-t border-amber-200">
                  <div>
                    <label className="block text-xs font-medium text-amber-700 mb-2">检测异常类型（可多选）</label>
                    <div className="flex flex-wrap gap-3">
                      {[
                        { key: 'timeout', label: '任务超时' },
                        { key: 'error', label: '执行错误' },
                        { key: 'noData', label: '无数据返回' },
                        { key: 'abnormalData', label: '数据异常' },
                      ].map((item) => {
                        const types = exceptionDetect.types || [];
                        return (
                          <label key={item.key} className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={types.includes(item.key)}
                              onChange={(e) => {
                                const next = e.target.checked
                                  ? [...types, item.key]
                                  : types.filter((t) => t !== item.key);
                                setSchedule('exceptionDetect', { ...exceptionDetect, types: next });
                              }}
                              className="rounded border-amber-300 text-amber-600"
                            />
                            <span className="text-xs text-amber-700">{item.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-amber-700 mb-2">通知方式（可多选）</label>
                    <div className="flex flex-wrap gap-3">
                      {[
                        { key: 'email', label: '邮件' },
                        { key: 'message', label: '站内消息' },
                      ].map((item) => {
                        const notifyTypes = exceptionDetect.notifyType || [];
                        return (
                          <label key={item.key} className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={notifyTypes.includes(item.key)}
                              onChange={(e) => {
                                const next = e.target.checked
                                  ? [...notifyTypes, item.key]
                                  : notifyTypes.filter((t) => t !== item.key);
                                setSchedule('exceptionDetect', { ...exceptionDetect, notifyType: next });
                              }}
                              className="rounded border-amber-300 text-amber-600"
                            />
                            <span className="text-xs text-amber-700">{item.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-amber-700 mb-2">通知接收人</label>
                    <div className="flex flex-wrap gap-2">
                      {['Admin', '张主任', '李老师', '王老师', '赵老师'].map((user) => {
                        const users = exceptionDetect.notifyUsers || [];
                        const checked = users.includes(user);
                        return (
                          <label key={user} className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const next = e.target.checked
                                  ? [...users, user]
                                  : users.filter((u) => u !== user);
                                setSchedule('exceptionDetect', { ...exceptionDetect, notifyUsers: next });
                              }}
                              className="rounded border-amber-300 text-amber-600"
                            />
                            <span className="text-xs text-amber-700">{user}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 自动化联动 */}
            <div className="border border-blue-200 rounded-lg p-3 bg-blue-50">
              <div className="flex items-center gap-2 mb-3">
                <RefreshCw className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">自动化联动</span>
                <span className="text-xs text-blue-500">与填报流程、审批流程联动</span>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={automation.autoStartApproval || false}
                    onChange={(e) => setSchedule('automation', { ...automation, autoStartApproval: e.target.checked })}
                    className="rounded border-blue-300 text-blue-600"
                  />
                  <span className="text-sm text-blue-700">填报完成后自动启动审批流程</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={automation.autoNotifyFillers !== false}
                    onChange={(e) => setSchedule('automation', { ...automation, autoNotifyFillers: e.target.checked })}
                    className="rounded border-blue-300 text-blue-600"
                  />
                  <span className="text-sm text-blue-700">任务开始前自动通知填报人</span>
                </label>

                {automation.autoNotifyFillers !== false && (
                  <div className="ml-6">
                    <label className="block text-xs text-blue-600 mb-1">提前天数</label>
                    <select
                      value={automation.notifyBeforeDays || '3'}
                      onChange={(e) => setSchedule('automation', { ...automation, notifyBeforeDays: e.target.value })}
                      className="px-2 py-1 border border-blue-200 rounded text-sm"
                    >
                      <option value="1">1天</option>
                      <option value="2">2天</option>
                      <option value="3">3天</option>
                      <option value="5">5天</option>
                      <option value="7">7天</option>
                    </select>
                  </div>
                )}

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={automation.autoRemindUnfilled || false}
                    onChange={(e) => setSchedule('automation', { ...automation, autoRemindUnfilled: e.target.checked })}
                    className="rounded border-blue-300 text-blue-600"
                  />
                  <span className="text-sm text-blue-700">定时催办未填报人</span>
                </label>

                {automation.autoRemindUnfilled && (
                  <div className="ml-6 grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-blue-600 mb-1">催办频率</label>
                      <select
                        value={automation.remindFrequency || 'daily'}
                        onChange={(e) => setSchedule('automation', { ...automation, remindFrequency: e.target.value })}
                        className="w-full px-2 py-1.5 border border-blue-200 rounded text-sm"
                      >
                        <option value="daily">每天</option>
                        <option value="weekly">每周</option>
                        <option value="every3days">每3天</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-blue-600 mb-1">催办时间</label>
                      <select
                        value={automation.remindTime || '09:00'}
                        onChange={(e) => setSchedule('automation', { ...automation, remindTime: e.target.value })}
                        className="w-full px-2 py-1.5 border border-blue-200 rounded text-sm"
                      >
                        <option value="08:00">08:00</option>
                        <option value="09:00">09:00</option>
                        <option value="10:00">10:00</option>
                        <option value="14:00">14:00</option>
                        <option value="16:00">16:00</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs text-blue-600 mb-1">催办接收人</label>
                      <div className="flex flex-wrap gap-2">
                        {['Admin', '张主任', '李老师', '王老师', '赵老师'].map((user) => {
                          const users = automation.remindReceivers || [];
                          const checked = users.includes(user);
                          return (
                            <label key={user} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  const next = e.target.checked
                                    ? [...users, user]
                                    : users.filter((u) => u !== user);
                                  setSchedule('automation', { ...automation, remindReceivers: next });
                                }}
                                className="rounded border-blue-300 text-blue-600"
                              />
                              <span className="text-xs text-blue-700">{user}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs text-blue-600 mb-1">催办方式</label>
                      <div className="flex flex-wrap gap-3">
                        {[
                          { key: 'email', label: '邮件' },
                          { key: 'message', label: '站内消息' },
                        ].map((item) => {
                          const methods = automation.remindMethods || [];
                          const checked = methods.includes(item.key);
                          return (
                            <label key={item.key} className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  const next = e.target.checked
                                    ? [...methods, item.key]
                                    : methods.filter((m) => m !== item.key);
                                  setSchedule('automation', { ...automation, remindMethods: next });
                                }}
                                className="rounded border-blue-300 text-blue-600"
                              />
                              <span className="text-xs text-blue-700">{item.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            
          </div>
        )}
      </div>
    </div>
  );
};

export default BasicInfo;
