/**
 * OutputDock.tsx
 * Output dock component styled with Tailwind CSS utility classes.
 */

import React from 'react';
import { useBridgeStore } from '../../store/useBridgeStore';
import { PercentBarWidget } from '../widgets/PercentBarWidget';
import { DockGroup, DockScrollArea, DockSection } from './DockPrimitives';
import {
  dockFieldLabelClass,
  dockFieldLabelWidth,
  dockGroupHeadingNormalClass,
  dockSelectClass,
} from './dockStyles';

interface ForceOption {
  key: string;
  label: React.ReactNode;
}

const FORCE_COLUMNS: ForceOption[][] = [
  [
    { key: 'Fx', label: <>F<sub>x</sub></> },
    { key: 'Vy', label: <>V<sub>y</sub></> },
    { key: 'Vz', label: <>V<sub>z</sub></> },
  ],
  [
    { key: 'Tx', label: <>T<sub>x</sub></> },
    { key: 'My', label: <>M<sub>y</sub></> },
    { key: 'Mz', label: <>M<sub>z</sub></> },
  ],
  [
    { key: 'Dx', label: <>D<sub>x</sub></> },
    { key: 'Dy', label: <>D<sub>y</sub></> },
    { key: 'Dz', label: <>D<sub>z</sub></> },
  ],
];

export const OutputDock: React.FC = () => {
  const {
    isOutputDockCollapsed,
    toggleOutputDock,
    outputCollapsedSections,
    toggleOutputSection,
    analysisMember,
    setAnalysisMember,
    analysisLoadCase,
    setAnalysisLoadCase,
    analysisForce,
    setAnalysisForce,
    analysisDisplayOptions,
    toggleAnalysisDisplayOption,
    designMember,
    setDesignMember,
    designLoadCase,
    setDesignLoadCase,
    dcrValues,
    requireDesignCheck,
    showInputErrorDialog,
    setSteelDesignModalOpen,
    setTransverseDesignModalOpen,
    setDeckDesignModalOpen,
    setGenerateResultsModalOpen,
    setReportModalOpen,
    analysisMembers,
    designMembers,
    analysisLoadCases,
    designLoadCases,
  } = useBridgeStore();

  const isDesignAvailable = requireDesignCheck();

  const isSuperstructureCollapsed = Boolean(outputCollapsedSections['superstructure']);
  const isSubstructureCollapsed = Boolean(outputCollapsedSections['substructure']);

  // Warn user if design hasn't been run yet
  const requireDesign = (action: () => void) => {
    if (!requireDesignCheck()) {
      showInputErrorDialog('Please run the design first.', undefined, 'Run Design');
      return;
    }
    action();
  };
  void requireDesign; // kept for compatibility; buttons use isDesignAvailable directly

  return (
    <div className="osdag-output-dock flex w-full md:w-auto h-auto md:h-full max-h-[42vh] md:max-h-none relative z-10 shrink-0">
      {isOutputDockCollapsed ? (
        <div className="flex items-stretch h-full shrink-0 select-none bg-transparent w-10 flex-row-reverse">
          <img
            src="/vectors/outputs_label_light.svg"
            alt="Outputs"
            className="w-8 h-full block select-none"
          />
          <div
            className="w-1.5 min-w-[6px] bg-accent h-full flex items-center justify-center relative cursor-pointer select-none shrink-0"
            onClick={toggleOutputDock}
            title="Show output panel"
          >
            <button
              type="button"
              className="absolute top-1/2 -translate-y-1/2 left-0 w-1.5 h-[60px] bg-[#6c8408] hover:bg-[#5e7407] text-white text-[10px] font-bold border-0 cursor-pointer p-0 flex items-center justify-center transition-colors rounded-l-[3px]"
              onClick={(e) => {
                e.stopPropagation();
                toggleOutputDock();
              }}
              title="Show output panel"
              aria-label="Expand output dock"
            >
              ❮
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* ── 1. Toggle Strip on Left of Output Dock ───────────────────────── */}
          <div
            className="w-1.5 min-w-[6px] bg-accent h-full flex items-center justify-center relative cursor-pointer select-none shrink-0"
            onClick={toggleOutputDock}
            title="Hide output panel"
          >
            <button
              type="button"
              className="absolute top-1/2 -translate-y-1/2 left-0 w-1.5 h-[60px] bg-[#6c8408] hover:bg-[#5e7407] text-white text-[10px] font-bold border-0 cursor-pointer p-0 flex items-center justify-center transition-colors rounded-r-[3px]"
              onClick={(e) => {
                e.stopPropagation();
                toggleOutputDock();
              }}
              title="Hide output panel"
              aria-label="Collapse output dock"
            >
              ❯
            </button>
          </div>

          {/* ── 2. Content Container (Output Panel) ─────────────────────────── */}
          <aside
            aria-label="Bridge Design Outputs"
            className="w-full md:w-[340px] md:min-w-[340px] max-h-[42vh] md:max-h-none bg-surface border-l border-border h-full flex flex-col overflow-hidden"
          >
            <div className="p-2 flex flex-col h-full w-full min-w-0 md:min-w-[310px] box-border">
              {/* ── Top Bar ─────────────────────────────────── */}
              <div className="flex items-center mb-[15px]">
                <button
                  type="button"
                  className="flex-1 bg-accent text-white font-bold text-[13px] border-0 rounded p-[7px_20px] text-center cursor-default select-none"
                >
                  Output Dock
                </button>
              </div>

              {/* ── Scroll Area ─────────────────────────── */}
              <DockScrollArea ariaLabel="Analysis and design results">
                <div className="flex flex-col gap-3 pb-2">
                  {/* ─── SECTION 1: Superstructure ──────────── */}
                  <DockSection
                    title="Superstructure"
                    collapsed={isSuperstructureCollapsed}
                    onToggle={() => toggleOutputSection('superstructure')}
                    bodyClassName="flex flex-col gap-2.5"
                  >
                    {/* ── 1.1 Girder Analysis Results Group ─────────────────── */}
                    <DockGroup title="Girder Analysis Results">
                      {/* Member Dropdown */}
                      <div className="flex items-center justify-between gap-3 mb-2 min-h-[28px]">
                        <label className={`${dockFieldLabelClass} ${dockFieldLabelWidth}`}>
                          Member
                        </label>
                        <select
                          value={analysisMember ?? ''}
                          onChange={(e) => setAnalysisMember(e.target.value || null)}
                          className={`${dockSelectClass} w-[155px] min-w-[155px] max-w-[155px]`}
                          aria-label="Analysis Member"
                        >
                          <option value="" className="bg-input text-main">-</option>
                          {(analysisMembers ?? []).map((m) => (
                            <option key={m} value={m} className="bg-input text-main">{m}</option>
                          ))}
                        </select>
                      </div>

                      {/* Load Case Dropdown */}
                      <div className="flex items-center justify-between gap-3 mb-2 min-h-[28px]">
                        <label className={`${dockFieldLabelClass} ${dockFieldLabelWidth}`}>
                          Load Case /<br />Combination
                        </label>
                        <select
                          value={analysisLoadCase ?? ''}
                          onChange={(e) => setAnalysisLoadCase(e.target.value || null)}
                          className={`${dockSelectClass} w-[155px] min-w-[155px] max-w-[155px]`}
                          aria-label="Analysis Load Case"
                        >
                          <option value="" className="bg-input text-main">-</option>
                          {(analysisLoadCases ?? []).map((lc) => (
                            <option key={lc} value={lc} className="bg-input text-main">{lc}</option>
                          ))}
                        </select>
                      </div>

                      {/* 3x3 Force Component Radio Grid */}
                      <div className="grid grid-cols-3 gap-1 py-1.5 border-t border-b border-border-subtle my-1.5">
                        {FORCE_COLUMNS.map((col, cIdx) => (
                          <div key={cIdx} className="flex flex-col gap-1 items-center">
                            {col.map((item) => (
                              <label
                                key={item.key}
                                className="flex items-center justify-center gap-1.5 text-[11px] cursor-pointer select-none w-full py-0.5 text-main"
                              >
                                <input
                                  type="radio"
                                  name="force_radio_grid"
                                  checked={Boolean(analysisForce && analysisForce === item.key)}
                                  onChange={() => setAnalysisForce(item.key)}
                                  className="accent-accent cursor-pointer"
                                />
                                <span className={analysisForce === item.key ? 'font-bold' : 'font-normal'}>
                                  {item.label}
                                </span>
                              </label>
                            ))}
                          </div>
                        ))}
                      </div>

                      {/* Display Values Checkboxes */}
                      <DockGroup
                        title="Display Values"
                        titleClassName={dockGroupHeadingNormalClass}
                        className="mt-3"
                      >
                        <div className="flex gap-4 mb-1">
                          <label className="flex items-center gap-1.5 text-[11px] cursor-pointer select-none text-main">
                            <input
                              type="checkbox"
                              checked={Boolean(analysisDisplayOptions?.Max)}
                              onChange={() => toggleAnalysisDisplayOption('Max')}
                              className="accent-accent cursor-pointer"
                            />
                            <span>Max</span>
                          </label>
                          <label className="flex items-center gap-1.5 text-[11px] cursor-pointer select-none text-main">
                            <input
                              type="checkbox"
                              checked={Boolean(analysisDisplayOptions?.Min)}
                              onChange={() => toggleAnalysisDisplayOption('Min')}
                              className="accent-accent cursor-pointer"
                            />
                            <span>Min</span>
                          </label>
                        </div>
                        <div className="flex gap-4">
                          <label className="flex items-center gap-1.5 text-[11px] cursor-pointer select-none text-main">
                            <input
                              type="checkbox"
                              checked={Boolean(analysisDisplayOptions?.All)}
                              onChange={() => toggleAnalysisDisplayOption('All')}
                              className="accent-accent cursor-pointer"
                            />
                            <span>All</span>
                          </label>
                          <label className="flex items-center gap-1.5 text-[11px] cursor-pointer select-none text-main">
                            <input
                              type="checkbox"
                              checked={Boolean(analysisDisplayOptions?.Summary)}
                              onChange={() => toggleAnalysisDisplayOption('Summary')}
                              className="accent-accent cursor-pointer"
                            />
                            <span>Summary</span>
                          </label>
                        </div>
                      </DockGroup>
                    </DockGroup>

                    {/* ── 1.2 Girder Design Group ─────────────────── */}
                    <DockGroup title="Girder Design">
                      {/* Member Dropdown */}
                      <div className="flex items-center justify-between gap-3 mb-2 min-h-[28px]">
                        <label className={`${dockFieldLabelClass} ${dockFieldLabelWidth}`}>
                          Member
                        </label>
                        <select
                          value={designMember ?? ''}
                          onChange={(e) => setDesignMember(e.target.value || null)}
                          className={`${dockSelectClass} w-[155px] min-w-[155px] max-w-[155px]`}
                          aria-label="Design Member"
                        >
                          <option value="" className="bg-input text-main">-</option>
                          {(designMembers ?? []).map((m) => (
                            <option key={m} value={m} className="bg-input text-main">{m}</option>
                          ))}
                        </select>
                      </div>

                      {/* Load Case Dropdown */}
                      <div className="flex items-center justify-between gap-3 mb-2.5 min-h-[28px]">
                        <label className={`${dockFieldLabelClass} ${dockFieldLabelWidth}`}>
                          Load Case /<br />Combination
                        </label>
                        <select
                          value={designLoadCase ?? ''}
                          onChange={(e) => setDesignLoadCase(e.target.value || null)}
                          className={`${dockSelectClass} w-[155px] min-w-[155px] max-w-[155px]`}
                          aria-label="Design Load Case"
                        >
                          <option value="" className="bg-input text-main">-</option>
                          {(designLoadCases ?? []).map((lc) => (
                            <option key={lc} value={lc} className="bg-input text-main">{lc}</option>
                          ))}
                        </select>
                      </div>

                      {/* DCR Utilization Bars */}
                      <div className="flex flex-col gap-0.5 mb-2.5">
                        <PercentBarWidget label="Strength Limit State (Flexure)" value={dcrValues?.flexure ?? 0} />
                        <PercentBarWidget label="Strength Limit State (Shear)" value={dcrValues?.shear ?? 0} />
                        <PercentBarWidget label="Interaction" value={dcrValues?.interaction ?? 0} />
                        <PercentBarWidget label="Lateral Torsional Buckling" value={dcrValues?.ltb ?? 0} />
                        <PercentBarWidget label="Resistance to Longitudinal Shear" value={dcrValues?.longTransShear ?? 0} />
                        <PercentBarWidget label="Resistance to Fatigue" value={dcrValues?.fatigue ?? 0} />
                        <PercentBarWidget label="Stress Limitation" value={dcrValues?.stressLimitation ?? 0} />
                        <PercentBarWidget label="Deflection" value={dcrValues?.deflection ?? 0} />
                      </div>

                      {/* Analysis and Design Summary Button */}
                      <button
                        type="button"
                        disabled={!isDesignAvailable}
                        title={!isDesignAvailable ? 'Available after running design' : undefined}
                        onClick={isDesignAvailable ? () => setSteelDesignModalOpen(true) : undefined}
                        className="w-full bg-accent hover:bg-accent-hover disabled:bg-border disabled:text-muted text-white font-bold rounded p-[6px_14px] text-[11px] min-h-[28px] transition-colors cursor-pointer select-none disabled:cursor-not-allowed mt-2"
                      >
                        Analysis and Design Summary
                      </button>
                    </DockGroup>

                    {/* ── 1.3 Transverse Design Group ───────────────────────── */}
                    <DockGroup title="Transverse Design">
                      <button
                        type="button"
                        disabled={!isDesignAvailable}
                        title={!isDesignAvailable ? 'Available after running design' : undefined}
                        onClick={isDesignAvailable ? () => setTransverseDesignModalOpen(true) : undefined}
                        className="w-full bg-accent hover:bg-accent-hover disabled:bg-border disabled:text-muted text-white font-bold rounded p-[6px_14px] text-[11px] min-h-[28px] transition-colors cursor-pointer select-none disabled:cursor-not-allowed mt-0.5"
                      >
                        Design Summary
                      </button>
                    </DockGroup>

                    {/* ── 1.4 Deck Design Group ─────────────────────────────── */}
                    <DockGroup title="Deck Design">
                      <button
                        type="button"
                        disabled={!isDesignAvailable}
                        title={!isDesignAvailable ? 'Available after running design' : undefined}
                        onClick={isDesignAvailable ? () => setDeckDesignModalOpen(true) : undefined}
                        className="w-full bg-accent hover:bg-accent-hover disabled:bg-border disabled:text-muted text-white font-bold rounded p-[6px_14px] text-[11px] min-h-[28px] transition-colors cursor-pointer select-none disabled:cursor-not-allowed mt-0.5"
                      >
                        Design Summary
                      </button>
                    </DockGroup>
                  </DockSection>

                  {/* ─── SECTION 2: Substructure ────────────── */}
                  <DockSection
                    title="Substructure"
                    collapsed={isSubstructureCollapsed}
                    onToggle={() => toggleOutputSection('substructure')}
                  />
                </div>
              </DockScrollArea>

              {/* ── 3. Bottom Action Buttons ──────────────── */}
              <div className="flex gap-2 mt-[15px] shrink-0">
                <button
                  type="button"
                  disabled={!isDesignAvailable}
                  title={!isDesignAvailable ? 'Available after running design' : undefined}
                  onClick={isDesignAvailable ? () => setGenerateResultsModalOpen(true) : undefined}
                  className="flex-[1.28] min-w-0 h-[34px] min-h-[34px] bg-accent hover:bg-accent-hover disabled:bg-accent-disabled disabled:text-muted text-white font-semibold text-[11px] rounded px-2 py-1.5 flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none disabled:cursor-not-allowed"
                >
                  <img src="/vectors/design_result_table.svg" alt="" width={16} height={16} />
                  <span className="truncate">Generate Results Table</span>
                </button>

                <button
                  type="button"
                  disabled={!isDesignAvailable}
                  title={!isDesignAvailable ? 'Available after running design' : undefined}
                  onClick={isDesignAvailable ? () => setReportModalOpen(true) : undefined}
                  className="flex-[0.88] min-w-0 h-[34px] min-h-[34px] bg-accent hover:bg-accent-hover disabled:bg-accent-disabled disabled:text-muted text-white font-semibold text-[11px] rounded px-2 py-1.5 flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none disabled:cursor-not-allowed"
                >
                  <img src="/vectors/design_report.svg" alt="" width={16} height={16} />
                  <span className="truncate">Generate Report</span>
                </button>
              </div>
            </div>
          </aside>
        </>
      )}
    </div>
  );
};
