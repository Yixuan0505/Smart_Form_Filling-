import React from 'react';
import FillUserConfigContent from '../components/FillUserConfigContent';

const FillUserConfig = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">填报人员配置</h1>
        <p className="text-slate-600 mt-1">管理表单的填报人员信息</p>
      </div>
      <FillUserConfigContent />
    </div>
  );
};

export default FillUserConfig;
