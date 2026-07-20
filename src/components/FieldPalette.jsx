import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const FieldPalette = ({ basicFieldTypes, advancedFieldTypes, onAddField }) => {
  const [basicOpen, setBasicOpen] = useState(true);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      {/* 基础字段 */}
      <div className="border-b border-slate-100">
        <button
          onClick={() => setBasicOpen(!basicOpen)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
        >
          <h3 className="text-sm font-semibold text-slate-700">基础字段</h3>
          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${basicOpen ? '' : '-rotate-90'}`} />
        </button>
        {basicOpen && (
          <div className="px-4 pb-4 grid grid-cols-2 gap-2">
            {basicFieldTypes.map((fieldType) => {
              const Icon = fieldType.icon;
              return (
                <button
                  key={fieldType.type}
                  onClick={() => onAddField(fieldType)}
                  className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100 hover:border-slate-200 transition-colors text-left"
                >
                  <Icon className="h-4 w-4 text-slate-500 shrink-0" />
                  <span className="text-xs font-medium text-slate-600 truncate">{fieldType.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 高级字段 */}
      <div>
        <button
          onClick={() => setAdvancedOpen(!advancedOpen)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
        >
          <h3 className="text-sm font-semibold text-slate-700">高级字段</h3>
          <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${advancedOpen ? '' : '-rotate-90'}`} />
        </button>
        {advancedOpen && (
          <div className="px-4 pb-4 grid grid-cols-2 gap-2">
            {advancedFieldTypes.map((fieldType) => {
              const Icon = fieldType.icon;
              return (
                <button
                  key={fieldType.type}
                  onClick={() => onAddField(fieldType)}
                  className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-100 rounded-lg hover:bg-slate-100 hover:border-slate-200 transition-colors text-left"
                >
                  <Icon className="h-4 w-4 text-slate-500 shrink-0" />
                  <span className="text-xs font-medium text-slate-600 truncate">{fieldType.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default FieldPalette;