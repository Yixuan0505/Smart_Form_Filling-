import React from 'react';
import { Plus } from 'lucide-react';

const FieldPalette = ({ fieldTypes, onAddField }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">字段类型</h3>
      <div className="space-y-2">
        {fieldTypes.map((fieldType) => {
          const Icon = fieldType.icon;
          return (
            <button
              key={fieldType.type}
              onClick={() => onAddField(fieldType)}
              className="w-full flex items-center p-3 text-left border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors"
            >
              <Icon className="h-5 w-5 text-gray-500 mr-3" />
              <span className="text-sm font-medium text-gray-700">{fieldType.label}</span>
              <Plus className="h-4 w-4 text-gray-400 ml-auto" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FieldPalette;
