import React from 'react';

interface NutritionBarProps {
  label: string;
  current: number;
  target: number;
  unit: string;
  colorClass: string;
}

export const NutritionBar: React.FC<NutritionBarProps> = ({
  label,
  current,
  target,
  unit,
  colorClass
}) => {
  const percentage = Math.min(100, Math.round((current / (target || 1)) * 100));

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-xs">
        <span className="font-semibold text-slate-700">{label}</span>
        <span className="text-slate-500 font-medium">
          {current} / {target} {unit}
        </span>
      </div>
      <div className="h-2 w-full bg-slate-200/80 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
