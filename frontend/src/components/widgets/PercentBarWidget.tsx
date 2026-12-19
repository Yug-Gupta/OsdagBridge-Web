/**
 * Show utilization against a 100% limit. The fill stops at 150% while the label retains larger values.
 * Desktop reference: ui/utils/custom_widgets.py (PercentBarWidget).
 */
import React from 'react';

const COLOR_RED = '#CC2222';

interface PercentBarWidgetProps {
  label: string;
  value?: number | null;
}

export const PercentBarWidget: React.FC<PercentBarWidgetProps> = ({ label, value }) => {
  const clampedValue = Math.max(0, value ?? 0);
  const exceeded = clampedValue >= 100.0;
  const fillRatio = Math.min(clampedValue / 150.0, 1.0);
  const markerLeftPercent = (100.0 / 150.0) * 100;

  return (
    <div className="flex flex-col gap-0.5 mb-1.5">
      {label && (
        <span className="text-[11px] text-main leading-tight select-none">
          {label}
        </span>
      )}

      <div className="flex items-center gap-2">
        <div className="flex-1 h-1.5 bg-border-subtle rounded-[3px] relative overflow-visible">
          <div
            className={`h-full rounded-[3px] transition-[width] duration-200 ${
              exceeded ? '' : 'bg-accent'
            }`}
            style={{ backgroundColor: exceeded ? COLOR_RED : undefined, width: `${fillRatio * 100}%` }}
          />

          <div
            className="absolute -top-0.5 -bottom-0.5 w-0.5 bg-main left-[66.67%] z-[2] pointer-events-none"
            title="100% Limit"
          />
        </div>

        <span className="w-[46px] text-center text-[11px] font-bold text-main select-none tabular-nums">
          {Math.round(clampedValue)}%
        </span>
      </div>
    </div>
  );
};
