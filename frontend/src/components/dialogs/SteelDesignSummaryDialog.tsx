/**
 * SteelDesignSummaryDialog.tsx
 *
 * Share one member and load case across girder details, analysis plots and design checks.
 * Desktop reference: ui/dialogs/steel_design.py (SteelDesign) and ui/dialogs/tabs/steel_design_analysis.py (SteelDesignAnalysisTab).
 */

import { useCallback, useMemo, useState } from 'react';
import {
  type SteelDesignSelection,
  outputDialogDataSource,
  useOutputRequest,
} from '../../services/outputDialogs';
import { useBridgeStore } from '../../store/useBridgeStore';
import { DialogShell } from './DialogShell';
import {
  DialogEmptyState,
  DialogTabs,
  dialogSelectClass,
} from './OutputDialogControls';
import { SteelDesignDetailsTab } from './tabs/SteelDesignDetailsTab';
import { SteelDesignAnalysisTab, useSetupAnalysisPlots } from './tabs/SteelDesignAnalysisTab';
import { SteelDesignCheckTab, runDesignChecks } from './tabs/SteelDesignCheckTab';

type SteelTab = 'details' | 'analysis' | 'check';

export const SteelDesignSummaryDialog = () => {
  const isOpen = useBridgeStore((s) => s.isSteelDesignModalOpen);
  return isOpen ? <SteelDesign /> : null;
};

function SteelDesign() {
  const setSteelDesignModalOpen = useBridgeStore((s) => s.setSteelDesignModalOpen);
  const designMembers = useBridgeStore((s) => s.designMembers);
  const designLoadCases = useBridgeStore((s) => s.designLoadCases);
  const [activeTab, setActiveTab] = useState<SteelTab>('details');
  const plots = useSetupAnalysisPlots();
  const [plotsInitialized, setPlotsInitialized] = useState(false);
  const members = populateMemberCombo(designMembers);
  const groups = useMemo(() => populateLoadCombo(designLoadCases), [designLoadCases]);
  const loads = groups.flatMap(group => group.cases);
  const [requested, setSelection] = useState<SteelDesignSelection>({ member: null, loadCase: null });


  // A new analysis can replace the option lists while the dialog retains its previous selection.
  const selection = {
    member: members.includes(requested.member ?? '') ? requested.member : members[0],
    loadCase: loads.includes(requested.loadCase ?? '') ? requested.loadCase : loads[0],
  };
  const member = selection.member ?? '';
  const loadCase = selection.loadCase ?? '';


  const reloadDetailsTab = useCallback((signal: AbortSignal) => {
    // Geometry belongs to the girder. The fixture lookup also requires a valid load.
    const geometryLoad = outputDialogDataSource.listDesignLoadCases()[0] ?? '';
    return outputDialogDataSource.getSteelDesignSummary(member, geometryLoad, signal);
  }, [member]);
  const details = useOutputRequest(true, reloadDetailsTab);
  const loadSummary = useCallback(
    (signal: AbortSignal) => outputDialogDataSource.getSteelDesignSummary(member, loadCase, signal),
    [member, loadCase],
  );


  
  const result = useOutputRequest(plotsInitialized, loadSummary);
  // Prime checks on open, then refresh stale checks when their tab is visible.
  const checkRequest = useMemo(() => ({ load: loadSummary, component: plots.component }), [loadSummary, plots.component]);
  const [checkedSelection, setCheckedSelection] = useState(checkRequest);
  if (activeTab === 'check' && checkedSelection !== checkRequest) {
    setCheckedSelection(checkRequest);
  }
  const checks = useOutputRequest(true, useCallback((signal: AbortSignal) => checkedSelection.load(signal), [checkedSelection]));
  const summary = useMemo(() => checks.status === 'ready' ? runDesignChecks(checks.data.designChecks) : null, [checks]);

  function buildGlobalSelectionBar() {
    return (
      <div className='grid grid-cols-2 gap-2 sm:gap-4 [&>div]:min-w-0'>
        <div className='rounded-md border border-border px-3 py-2 sm:px-[22px]'>
          <div className='mb-1.5 text-[13px] font-semibold'>Member ID</div>
          <select
            aria-label="Member ID"
            value={selection.member ?? ''}
            onChange={(e) => onMemberChanged(e.target.value)}
            className={dialogSelectClass}>
            {members.map((m) => (
              <option key={m} value={m}>{m.replace(/^G(\d+)$/, 'Girder $1')}</option>
            ))}
          </select>
        </div>

        <div className='rounded-md border border-border px-3 py-2 sm:px-[22px]'>
          <div className='mb-1.5 text-[13px] font-semibold'>Load Combination</div>
          <select
            aria-label="Load Combination"
            value={selection.loadCase ?? ''}
            onChange={(e) => onLoadComboChanged(e.target.value)}
            className={dialogSelectClass}>
            {groups.map(group => (
              <optgroup key={group.label} label={group.label}>
                {group.cases.map(load => <option key={load} value={load}>{load}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
      </div>
    );
  }

  function onTabChanged(tab: string) {
    if (tab === 'analysis') setPlotsInitialized(true);
    if (tab === 'details' || tab === 'analysis' || tab === 'check') setActiveTab(tab);
  }

  const onMemberChanged = (member: string) => {
    setPlotsInitialized(true);
    plots.setCursor(0);
    setSelection(prev => ({ ...prev, member }));
  };

  const onLoadComboChanged = (lc: string) => {
    setPlotsInitialized(true);
    plots.setCursor(0);
    setSelection(prev => ({ ...prev, loadCase: lc }));
  };


  return (
    <DialogShell
      title='Girder Analysis and Design Summary'
      onClose={() => setSteelDesignModalOpen(false)}
      width={1024} height={720} minWidth={900} minHeight={520}
      header={<div className='space-y-3'>
        {buildGlobalSelectionBar()}
        <DialogTabs
          activeTab={activeTab}
          onChange={onTabChanged}
          ariaLabel='Girder Analysis and Design Summary'
          tabs={[
            { id: 'details', label: 'Details' },
            { id: 'analysis', label: 'Analysis Results' },
            { id: 'check', label: 'Design Check' },
          ]}
        /></div>}
    >
      <div className="flex min-w-0 flex-col gap-2.5">
        <div hidden={activeTab !== 'details'}>
          {details.status === 'ready' ? <SteelDesignDetailsTab data={details.data} /> : <DialogEmptyState title={details.message} />}
        </div>
        <div hidden={activeTab !== 'analysis'}>
          {plotsInitialized && (result.status === 'ready' ? <SteelDesignAnalysisTab data={result.data} plots={plots} /> : <DialogEmptyState title={result.message} />)}
        </div>
        <div hidden={activeTab !== 'check'}>
          {checks.status !== 'ready' ? <DialogEmptyState title={checks.message} /> : summary && <SteelDesignCheckTab summary={summary} />}
        </div>
      </div>
    </DialogShell>
  );
}

function populateMemberCombo(members: readonly string[]) {
  return members.length ? members : outputDialogDataSource.listMembers();
}

function populateLoadCombo(loadCases: readonly string[]) {
  const loads = loadCases.length ? loadCases : outputDialogDataSource.listDesignLoadCases();
  const categories = [
    'Dead Loads', 'Vehicle Loads', 'Special Vehicle', 'Total Load (DL+LL)',
    'ULS Combinations', 'SLS Combinations', 'Envelope', 'Other Loads',
  ];
  const grouped = categories.map(label => ({ label, cases: [] as string[] }));
  for (const load of loads) {
    if (/ at global position /i.test(load)) continue;
    let category = 'Other Loads';
    if (/envelope/i.test(load)) category = 'Envelope';
    else if (/^(sls|frequent|rare|quasi)/i.test(load)) category = 'SLS Combinations';
    else if (/^(uls|basic|accidental|seismic)/i.test(load)) category = 'ULS Combinations';
    else if (/total load|dl\s*\+\s*ll/i.test(load)) category = 'Total Load (DL+LL)';
    else if (/special vehicle|\bsv\b/i.test(load)) category = 'Special Vehicle';
    else if (/vehicle|live load|class/i.test(load)) category = 'Vehicle Loads';
    else if (/dead|weight|wearing|surfacing/i.test(load)) category = 'Dead Loads';
    const cases = grouped[categories.indexOf(category)].cases;
    if (/girder self weight|dead load \(self weight\)/i.test(load)) cases.unshift(load);
    else cases.push(load);
  }
  return grouped.filter(group => group.cases.length);
}
