import React, { useState } from 'react';
import { MapPin, Users, CheckCircle, Clock, AlertCircle, TrendingUp, Building2, Filter } from 'lucide-react';

const DEPT_DATA = [
  { id: 1, name: '计算机系', total: 45, completed: 42, pending: 3, rate: 93, tasks: 8, color: 'from-green-400 to-green-600' },
  { id: 2, name: '数学系', total: 32, completed: 28, pending: 4, rate: 88, tasks: 6, color: 'from-green-400 to-green-600' },
  { id: 3, name: '物理系', total: 28, completed: 25, pending: 3, rate: 89, tasks: 5, color: 'from-green-400 to-green-600' },
  { id: 4, name: '化学系', total: 25, completed: 18, pending: 7, rate: 72, tasks: 7, color: 'from-yellow-400 to-orange-500' },
  { id: 5, name: '生物系', total: 20, completed: 19, pending: 1, rate: 95, tasks: 4, color: 'from-green-400 to-green-600' },
  { id: 6, name: '外语系', total: 30, completed: 20, pending: 10, rate: 67, tasks: 5, color: 'from-orange-400 to-red-500' },
  { id: 7, name: '中文系', total: 22, completed: 22, pending: 0, rate: 100, tasks: 3, color: 'from-green-400 to-green-600' },
  { id: 8, name: '历史系', total: 18, completed: 15, pending: 3, rate: 83, tasks: 4, color: 'from-green-400 to-green-600' },
  { id: 9, name: '哲学系', total: 15, completed: 10, pending: 5, rate: 67, tasks: 3, color: 'from-orange-400 to-red-500' },
  { id: 10, name: '经济系', total: 35, completed: 30, pending: 5, rate: 86, tasks: 6, color: 'from-green-400 to-green-600' },
  { id: 11, name: '管理学院', total: 40, completed: 35, pending: 5, rate: 88, tasks: 7, color: 'from-green-400 to-green-600' },
  { id: 12, name: '法学院', total: 20, completed: 18, pending: 2, rate: 90, tasks: 4, color: 'from-green-400 to-green-600' },
];

const HOTSPOT_DATA = [
  { x: 15, y: 20, size: 60, intensity: 0.9, label: '计算机系' },
  { x: 35, y: 25, size: 45, intensity: 0.8, label: '数学系' },
  { x: 55, y: 20, size: 40, intensity: 0.7, label: '物理系' },
  { x: 75, y: 30, size: 35, intensity: 0.5, label: '化学系' },
  { x: 25, y: 45, size: 30, intensity: 0.85, label: '生物系' },
  { x: 50, y: 50, size: 40, intensity: 0.4, label: '外语系' },
  { x: 70, y: 55, size: 28, intensity: 0.95, label: '中文系' },
  { x: 15, y: 65, size: 25, intensity: 0.7, label: '历史系' },
  { x: 40, y: 70, size: 22, intensity: 0.4, label: '哲学系' },
  { x: 60, y: 75, size: 50, intensity: 0.75, label: '经济系' },
  { x: 80, y: 65, size: 55, intensity: 0.8, label: '管理学院' },
  { x: 20, y: 85, size: 28, intensity: 0.75, label: '法学院' },
];

const FillMap = () => {
  const [viewMode, setViewMode] = useState('heatmap');
  const [selectedTask, setSelectedTask] = useState('all');
  const [selectedDept, setSelectedDept] = useState(null);

  const overallStats = {
    totalTasks: DEPT_DATA.reduce((s, d) => s + d.tasks, 0),
    totalPeople: DEPT_DATA.reduce((s, d) => s + d.total, 0),
    completedPeople: DEPT_DATA.reduce((s, d) => s + d.completed, 0),
    avgRate: Math.round(DEPT_DATA.reduce((s, d) => s + d.rate, 0) / DEPT_DATA.length),
  };

  const getRateColor = (rate) => {
    if (rate >= 90) return 'text-emerald-600 bg-emerald-100';
    if (rate >= 70) return 'text-amber-600 bg-amber-100';
    return 'text-red-600 bg-red-100';
  };

  const sortedDepts = [...DEPT_DATA].sort((a, b) => b.rate - a.rate);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">填报地图</h1>
          <p className="text-slate-600 mt-1">可视化展示任务分布、完成进度与热点区域</p>
        </div>
        <div className="mt-4 sm:mt-0 flex items-center gap-2 bg-slate-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('heatmap')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'heatmap' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            热力图
          </button>
          <button
            onClick={() => setViewMode('card')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'card' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            卡片视图
          </button>
          <button
            onClick={() => setViewMode('ranking')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'ranking' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            排行榜
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">任务总数</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{overallStats.totalTasks}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">填报总人数</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{overallStats.totalPeople}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <Users className="h-5 w-5 text-purple-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">已完成</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{overallStats.completedPeople}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle className="h-5 w-5 text-emerald-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">平均完成率</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{overallStats.avgRate}%</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 mb-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <span className="text-sm text-slate-600">任务筛选：</span>
          </div>
          <select
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
            className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">全部任务</option>
            <option value="teaching">教学评估</option>
            <option value="research">科研申报</option>
            <option value="hr">人事统计</option>
          </select>
          <div className="flex items-center gap-4 ml-auto text-xs">
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span className="text-slate-600">高完成率 (≥90%)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span>
              <span className="text-slate-600">中完成率 (70-89%)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-red-500"></span>
              <span className="text-slate-600">低完成率 (＜70%)</span>
            </div>
          </div>
        </div>
      </div>

      {viewMode === 'heatmap' && (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center">
              <MapPin className="mr-2 h-5 w-5 text-blue-600" />
              填报分布热力图
            </h3>
            <p className="text-sm text-slate-500 mt-1">点击热点区域查看该部门详情</p>
          </div>
          <div className="relative h-96 bg-gradient-to-br from-blue-50 to-purple-50">
            <div className="absolute inset-0 opacity-10">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-blue-300" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>
            </div>

            {HOTSPOT_DATA.map((spot, i) => {
              const dept = DEPT_DATA.find(d => d.name === spot.label);
              const rate = dept?.rate || 0;
              const intensity = rate / 100;
              const size = spot.size * (0.6 + intensity * 0.8);
              const bgColor = rate >= 90 ? 'rgba(34, 197, 94,' : rate >= 70 ? 'rgba(234, 179, 8,' : 'rgba(239, 68, 68,';
              return (
                <div
                  key={i}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-110"
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  onClick={() => setSelectedDept(dept)}
                >
                  <div
                    className="rounded-full flex items-center justify-center animate-pulse"
                    style={{
                      width: `${size}px`,
                      height: `${size}px`,
                      backgroundColor: `${bgColor}${0.2 + intensity * 0.5})`,
                      boxShadow: `0 0 ${20 + intensity * 30}px ${bgColor}${0.4 + intensity * 0.4})`,
                    }}
                  >
                    <div className="text-center">
                      <div className="text-xs font-bold text-white drop-shadow-md">{spot.label}</div>
                      <div className="text-[10px] text-white/90 drop-shadow-md">{rate}%</div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="absolute bottom-4 left-4 right-4 flex justify-between text-xs text-slate-500">
              <span>北校区</span>
              <span>中心校区</span>
              <span>东校区</span>
              <span>南校区</span>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'card' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {DEPT_DATA.map((dept) => (
            <div
              key={dept.id}
              className="bg-white rounded-lg shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedDept(dept)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${dept.color} flex items-center justify-center`}>
                    <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <div className="ml-3">
                    <h4 className="text-sm font-semibold text-slate-900">{dept.name}</h4>
                    <p className="text-xs text-slate-500">{dept.tasks} 个任务</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getRateColor(dept.rate)}`}>
                  {dept.rate}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2 mb-3">
                <div
                  className={`h-2 rounded-full bg-gradient-to-r ${dept.color}`}
                  style={{ width: `${dept.rate}%` }}
                />
              </div>
              <div className="flex justify-between text-xs">
                <div className="flex items-center text-slate-500">
                  <Users className="h-3.5 w-3.5 mr-1" />
                  {dept.total} 人
                </div>
                <div className="flex items-center text-emerald-600">
                  <CheckCircle className="h-3.5 w-3.5 mr-1" />
                  {dept.completed} 已完成
                </div>
                <div className="flex items-center text-orange-600">
                  <Clock className="h-3.5 w-3.5 mr-1" />
                  {dept.pending} 待填
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'ranking' && (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 flex items-center">
              <TrendingUp className="mr-2 h-5 w-5 text-blue-600" />
              部门完成率排行榜
            </h3>
          </div>
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">排名</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600">部门</th>
                <th className="text-center px-6 py-3 text-sm font-medium text-slate-600">任务数</th>
                <th className="text-center px-6 py-3 text-sm font-medium text-slate-600">应填人数</th>
                <th className="text-center px-6 py-3 text-sm font-medium text-slate-600">已完成</th>
                <th className="text-center px-6 py-3 text-sm font-medium text-slate-600">待填报</th>
                <th className="text-left px-6 py-3 text-sm font-medium text-slate-600 w-48">完成率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedDepts.map((dept, index) => (
                <tr key={dept.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setSelectedDept(dept)}>
                  <td className="px-6 py-3">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                      index === 0 ? 'bg-amber-400 text-amber-900' :
                      index === 1 ? 'bg-slate-300 text-slate-700' :
                      index === 2 ? 'bg-orange-300 text-orange-800' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {index + 1}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm font-medium text-slate-900">
                    <div className="flex items-center">
                      <Building2 className="h-4 w-4 text-slate-400 mr-2" />
                      {dept.name}
                    </div>
                  </td>
                  <td className="px-6 py-3 text-sm text-center text-slate-600">{dept.tasks}</td>
                  <td className="px-6 py-3 text-sm text-center text-slate-600">{dept.total}</td>
                  <td className="px-6 py-3 text-sm text-center text-emerald-600">{dept.completed}</td>
                  <td className="px-6 py-3 text-sm text-center text-orange-600">{dept.pending}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-slate-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${dept.rate >= 90 ? 'bg-emerald-500' : dept.rate >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${dept.rate}%` }}
                        />
                      </div>
                      <span className={`text-sm font-medium w-12 ${dept.rate >= 90 ? 'text-emerald-600' : dept.rate >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                        {dept.rate}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedDept && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">{selectedDept.name} · 填报详情</h3>
                <p className="text-sm text-slate-500 mt-1">共 {selectedDept.tasks} 个任务</p>
              </div>
              <button onClick={() => setSelectedDept(null)} className="text-slate-400 hover:text-slate-600">
                <AlertCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-2xl font-bold text-blue-600">{selectedDept.total}</p>
                  <p className="text-xs text-blue-700 mt-1">应填人数</p>
                </div>
                <div className="bg-emerald-50 rounded-lg p-4">
                  <p className="text-2xl font-bold text-emerald-600">{selectedDept.completed}</p>
                  <p className="text-xs text-emerald-700 mt-1">已完成</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-4">
                  <p className="text-2xl font-bold text-orange-600">{selectedDept.pending}</p>
                  <p className="text-xs text-orange-700 mt-1">待填报</p>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">整体完成率</span>
                  <span className={`text-sm font-bold ${selectedDept.rate >= 90 ? 'text-emerald-600' : selectedDept.rate >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                    {selectedDept.rate}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full ${selectedDept.rate >= 90 ? 'bg-emerald-500' : selectedDept.rate >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${selectedDept.rate}%` }}
                  />
                </div>
              </div>
              <div className="border-t border-slate-200 pt-4">
                <p className="text-sm font-medium text-slate-700 mb-3">待填报人员</p>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {['王老师', '李老师', '张老师'].map((name, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded">
                      <span className="text-sm text-slate-700">{name}</span>
                      <span className="text-xs text-orange-600">待填报</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 p-6">
              <button onClick={() => setSelectedDept(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">关闭</button>
              <button onClick={() => { toast.success(`已向 ${selectedDept.name} 发送催办`); setSelectedDept(null); }} className="rounded-lg bg-orange-500 px-4 py-2 text-sm text-white hover:bg-orange-600">一键催办</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FillMap;
