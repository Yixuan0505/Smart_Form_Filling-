import React from 'react';
import {
  User,
  Calendar,
  Eye,
  Clock,
  ArrowRight,
  Pencil
} from 'lucide-react';

const ApprovalCard = ({ approval, onApproval, onEdit }) => {
  const getStepStatus = () => {
    return { icon: Clock, color: 'text-gray-400' };
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex-1">
          <div className="flex items-center justify-between gap-4 mb-2">
            <h3 className="text-lg font-semibold text-gray-900">{approval.taskTitle}</h3>
            <div className="flex shrink-0 items-center gap-1">
              {onEdit && (
                <button
                  onClick={() => onEdit(approval)}
                  className="flex items-center px-3 py-1 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
                >
                  <Pencil className="h-4 w-4 mr-1" />
                  修改
                </button>
              )}
              <button
                onClick={() => onApproval(approval)}
                className="flex items-center px-3 py-1 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
              >
                <Eye className="h-4 w-4 mr-1" />
                查看详情
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center">
              <User className="h-4 w-4 mr-1" />
              <span>{approval.submitter}</span>
            </div>
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              <span>{approval.submitTime}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 审批流程 */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-700 mb-3">审批流程</h4>
        <div className="flex items-center space-x-4">
          {approval.steps.map((step, index) => {
            const stepStatus = getStepStatus(step);
            const StepIcon = stepStatus.icon;
            
            return (
              <div key={index} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-gray-300 bg-white">
                    <StepIcon className={`h-4 w-4 ${stepStatus.color}`} />
                  </div>
                  <div className="text-xs text-center mt-1 max-w-20">
                    <div className="font-medium">{step.name}</div>
                    <div className="text-gray-500">{step.approver}</div>
                  </div>
                </div>
                {index < approval.steps.length - 1 && (
                  <ArrowRight className="h-4 w-4 text-gray-400 mx-2" />
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default ApprovalCard;
