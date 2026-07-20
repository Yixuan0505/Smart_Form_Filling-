import React from 'react';
import { X, User, Calendar } from 'lucide-react';

const ApprovalModal = ({ approval, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">审批处理</h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* 申请信息 */}
          <div className="bg-slate-50 rounded-lg p-4">
            <h3 className="font-medium text-slate-900 mb-3">申请信息</h3>
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <span className="text-slate-600 w-24">审批流程标题:</span>
                <span className="text-slate-900">{approval.taskTitle}</span>
              </div>
              <div className="flex items-center text-sm">
                <User className="h-4 w-4 text-slate-400 mr-2" />
                <span className="text-slate-600">创建人:</span>
                <span className="text-slate-900 ml-2">{approval.submitter}</span>
              </div>
              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 text-slate-400 mr-2" />
                <span className="text-slate-600">创建时间:</span>
                <span className="text-slate-900 ml-2">{approval.submitTime}</span>
              </div>
            </div>
          </div>

          {/* 审批流程 */}
          <div>
            <h3 className="font-medium text-slate-900 mb-3">审批流程</h3>
            <div className="space-y-3">
              {approval.steps.map((step, index) => (
                <div key={index} className="flex items-center p-3 border border-slate-200 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center">
                      <span className="font-medium text-slate-900">{step.name}</span>
                      <span className="text-slate-500 ml-2">- {step.approver}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-3 p-6 border-t border-slate-200">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApprovalModal;
