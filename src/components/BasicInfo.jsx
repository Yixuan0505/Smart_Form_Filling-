import React, { useState } from 'react';
import { Clock, AlertTriangle, Bell, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

// 任务基础信息：名称/描述/截止时间/分类/填报须知/填报规则（表单与 Excel 设计器共用）
const BasicInfo = ({ info, onChange }) => {
  const set = (key, val) => onChange({ ...info, [key]: val });
  const setSchedule = (key, val) => onChange({ ...info, schedule: { ...(info.schedule || {}), [key]: val } });
  const [expanded, setExpanded] = useState(false);

  const schedule = info.schedule || {};
  const enableSchedule = schedule.enabled || false;
  const exceptionDetect = schedule.exceptionDetect || { enabled: false };
  const automation = schedule.automation || {};

  return (
    <div className="space-y-5 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">基础信息</h3>
        <p className="text-gray-600 mt-1 text-sm">填写任务的基本信息，便于填报人了解任务要求</p>
      </div>

      {/* 任务名称 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">任务名称</label>
        <input
          type="text"
          value={info.name || ''}
          onChange={(e) => set('name', e.target.value)}
          placeholder="请输入任务名称"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 任务描述 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">任务描述</label>
        <textarea
          value={info.desc || ''}
          onChange={(e) => set('desc', e.target.value)}
          rows={2}
          placeholder="请输入任务描述"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 截止时间 + 任务分类 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">截止时间</label>
          <input
            type="date"
            value={info.deadline || ''}
            onChange={(e) => set('deadline', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">任务分类</label>
          <select
            value={info.category || '教学管理'}
            onChange={(e) => set('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
        <label className="block text-sm font-medium text-gray-700 mb-2">填报须知</label>
        <textarea
          value={info.notice || ''}
          onChange={(e) => set('notice', e.target.value)}
          rows={2}
          placeholder="填报注意事项与说明"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 填报规则 */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">填报规则</label>
        <textarea
          value={info.rules || ''}
          onChange={(e) => set('rules', e.target.value)}
          rows={2}
          placeholder="填报校验规则，如必填项、数据格式要求"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* 计划任务管理 */}
      <div className="border border-blue-200 rounded-lg bg-blue-50/30 overflow-hidden">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-gray-900">计划任务管理</span>
            <span className="text-xs text-gray-500">支持周期性任务或定时任务自动化执行</span>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={enableSchedule}
                onChange={(e) => setSchedule('enabled', e.target.checked)}
                className="rounded border-blue-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">启用</span>
            </label>
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="p-1 text-gray-400 hover:text-gray-600"
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {enableSchedule && expanded && (
          <div className="border-t border-blue-200 p-4 space-y-5 bg-white">
            {/* 执行周期 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">执行周期</label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { key: 'daily', label: '每天' },
                  { key: 'weekly', label: '每周' },
                  { key: 'monthly', label: '每月' },
                  { key: 'custom', label: '自定义' },
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSchedule('type', item.key)}
                    className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                      schedule.type === item.key
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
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
                <label className="block text-sm font-medium text-gray-700 mb-2">执行时间</label>
                <input
                  type="time"
                  value={schedule.time || '09:00'}
                  onChange={(e) => setSchedule('time', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {schedule.type === 'weekly' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">执行日期（周几）</label>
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
                              : 'border-gray-200 text-gray-600 hover:border-gray-300'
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">每月几号执行</label>
                  <select
                    value={schedule.monthDay || '1'}
                    onChange={(e) => setSchedule('monthDay', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Cron 表达式</label>
                  <input
                    type="text"
                    value={schedule.cron || '0 9 * * *'}
                    onChange={(e) => setSchedule('cron', e.target.value)}
                    placeholder="0 9 * * *"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">格式：分 时 日 月 周（如：0 9 * * * 表示每天9点）</p>
                </div>
              )}
            </div>

            {/* 有效期 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">开始日期</label>
                <input
                  type="date"
                  value={schedule.startDate || ''}
                  onChange={(e) => setSchedule('startDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">结束日期（可选）</label>
                <input
                  type="date"
                  value={schedule.endDate || ''}
                  onChange={(e) => setSchedule('endDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                        { key: 'sms', label: '短信' },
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
                    <label className="block text-xs font-medium text-amber-700 mb-1">通知接收人</label>
                    <input
                      type="text"
                      value={(exceptionDetect.notifyUsers || []).join('、')}
                      onChange={(e) => setSchedule('exceptionDetect', {
                        ...exceptionDetect,
                        notifyUsers: e.target.value.split(/[、,，\s]+/).filter(Boolean),
                      })}
                      placeholder="多个接收人用逗号分隔"
                      className="w-full px-3 py-1.5 border border-amber-200 rounded text-sm"
                    />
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
              </div>
            </div>

            <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
              <Bell className="inline h-3 w-3 mr-1" />
              计划任务启用后，平台将按配置的周期自动创建任务实例，并与填报/审批流程联动
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BasicInfo;
