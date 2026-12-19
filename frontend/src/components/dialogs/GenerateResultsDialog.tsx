/**
 * GenerateResultsDialog.tsx
 *
 * Filter selected result tables for preview and export the checked subset to Excel.
 * Desktop reference: ui/dialogs/generate_results_dialog.py (GenerateResultsPage and ExportTablePage).
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ResultsCellValue, ResultsTableCategoryNode, ResultsTableContent } from '../../mock/resultsTablesData';
import { type ResultsSnapshot, outputDialogDataSource, useOutputRequest } from '../../services/outputDialogs';
import { useBridgeStore } from '../../store/useBridgeStore';
import { DraggableDialogTitleBar } from './DialogFrame';
import { DialogShell } from './DialogShell';
import { DataTable, type DataTableColumn, DialogEmptyState, dialogSelectClass } from './OutputDialogControls';
import {
  ALL_GIRDERS_OPTION,
  ALL_LOAD_CASES_OPTION,
  type TreeCheckState,
  availableLoadCases,
  exportResultsToXlsx,
  filterResultsTable,
  filterTreeByLeafIds,
  findNodeById,
  formatMemberOptionLabel,
  getAllBranchIds,
  getAllLeafIds,
  getNodeCheckState,
  toggleNodeCheckState,
} from './resultsTableUtils';

interface ResultsTreeProps {
  nodes: ResultsTableCategoryNode[];
  checkedIds: Set<string>;
  expandedBranchIds: Set<string>;
  allowedLeafIds?: Set<string>;
  activeTableId?: string | null;
  showChevrons?: boolean;
  rowClickMode: 'toggle-check' | 'select-preview';
  onToggleExpand: (nodeId: string) => void;
  onToggleCheck: (node: ResultsTableCategoryNode) => void;
  onSelectLeaf?: (node: ResultsTableCategoryNode) => void;
  onSelectBranch?: (node: ResultsTableCategoryNode) => void;
  ariaLabel?: string;
}

const TreeCheckbox: React.FC<{
  state: TreeCheckState;
  label: string;
  onToggle: (e: React.SyntheticEvent) => void;
}> = ({ state, label, onToggle }) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={state === 'indeterminate' ? 'mixed' : state === 'checked'}
    aria-label={`Select ${label}`}
    onClick={onToggle}
    onKeyDown={(e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onToggle(e);
      }
    }}
    className="mr-2 inline-flex h-[14px] w-[14px] shrink-0 cursor-pointer items-center justify-center rounded-[3px] border border-[var(--osdag-brand-green)] bg-surface focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--osdag-brand-green)]"
  >
    {state === 'checked' && (
      <svg width="10" height="8" viewBox="0 0 10 8" aria-hidden="true">
        <path
          d="M1.2 4.1L3.6 6.5L8.8 1.3"
          fill="none"
          stroke="var(--osdag-brand-green)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )}
    {state === 'indeterminate' && (
      <svg width="8" height="2" viewBox="0 0 8 2" aria-hidden="true">
        <line
          x1="0.8"
          y1="1"
          x2="7.2"
          y2="1"
          stroke="var(--osdag-brand-green)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    )}
  </button>
);

/** Selection and export use the same tree. The row action depends on whether the user is choosing tables or previewing one. */
const ResultsTree: React.FC<ResultsTreeProps> = ({
  nodes,
  checkedIds,
  expandedBranchIds,
  allowedLeafIds,
  activeTableId,
  showChevrons = true,
  rowClickMode,
  onToggleExpand,
  onToggleCheck,
  onSelectLeaf,
  onSelectBranch,
  ariaLabel = 'Results tables tree',
}) => {
  const renderNodes = (items: ResultsTableCategoryNode[], depth: number): React.ReactNode =>
    items.map((node) => {
      const isBranch = Boolean(node.children && node.children.length > 0);
      const isExpanded = expandedBranchIds.has(node.id);
      const checkState = getNodeCheckState(node, checkedIds, allowedLeafIds);
      const isActive = !isBranch && activeTableId === node.id;
      const baseIndent = showChevrons ? 8 : 12;

      const onTreeItemClicked = () => {
        if (rowClickMode === 'toggle-check') {
          onToggleCheck(node);
          return;
        }
        if (isBranch) {
          onSelectBranch?.(node);
        } else {
          onSelectLeaf?.(node);
        }
      };

      return (
        <div key={node.id} role="none" className="flex flex-col">
          <div
            role="treeitem"
            aria-expanded={isBranch ? isExpanded : undefined}
            aria-selected={isActive}
            tabIndex={0}
            onClick={onTreeItemClicked}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onTreeItemClicked();
              } else if (isBranch && e.key === 'ArrowRight' && !isExpanded) {
                e.preventDefault();
                onToggleExpand(node.id);
              } else if (isBranch && e.key === 'ArrowLeft' && isExpanded) {
                e.preventDefault();
                onToggleExpand(node.id);
              }
            }}
            style={{ paddingLeft: `${depth * 18 + baseIndent}px` }}
            className={`flex min-h-[26px] cursor-pointer select-none items-center pr-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--osdag-brand-green)] ${
              isActive
                ? 'border-l-4 border-l-[#f39c12] bg-[var(--osdag-brand-green)]/25'
                : 'border-l-4 border-l-transparent hover:bg-[var(--osdag-brand-green)]/15'
            }`}
          >
            {showChevrons ? (
              isBranch ? (
                <button
                  type="button"
                  aria-label={isExpanded ? `Collapse ${node.label}` : `Expand ${node.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleExpand(node.id);
                  }}
                  className="mr-1 inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[9px] text-input-disabled-text hover:text-[#1f1f1f]"
                >
                  {isExpanded ? '▼' : '▶'}
                </button>
              ) : (
                <span className="mr-1 inline-block w-4 shrink-0" aria-hidden="true" />
              )
            ) : null}

            <TreeCheckbox
              state={checkState}
              label={node.label}
              onToggle={(e) => {
                e.stopPropagation();
                onToggleCheck(node);
              }}
            />

            <span
              className={`truncate text-[12px] text-main ${
                isBranch ? 'font-medium' : 'font-normal'
              }`}
              title={node.label}
            >
              {node.label}
            </span>
          </div>

          {isBranch && isExpanded && node.children ? (
            <div role="group">{renderNodes(node.children, depth + 1)}</div>
          ) : null}
        </div>
      );
    });

  return (
    <div role="tree" aria-label={ariaLabel} className="flex flex-col">
      {renderNodes(nodes, 0)}
    </div>
  );
};

interface GenerateResultsPageProps {
  treeNodes: ResultsTableCategoryNode[];
  checkedIds: Set<string>;
  expandedBranchIds: Set<string>;
  members: string[];
  loadCases: string[];
  selectedMember: string;
  selectedLoadCase: string;
  onSelectMember: (member: string) => void;
  onSelectLoadCase: (loadCase: string) => void;
  onToggleExpand: (nodeId: string) => void;
  onToggleCheck: (node: ResultsTableCategoryNode) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}

const toolbarBtnClass =
  'cursor-pointer rounded-[6px] border border-[var(--osdag-brand-green)] bg-surface px-3 py-1 text-[12px] font-medium text-main transition-colors hover:bg-[var(--osdag-brand-green)] hover:text-white active:bg-[var(--results-button-hover)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--osdag-brand-green)]';

const GenerateResultsPage: React.FC<GenerateResultsPageProps> = ({
  treeNodes,
  checkedIds,
  expandedBranchIds,
  members,
  loadCases,
  selectedMember,
  selectedLoadCase,
  onSelectMember,
  onSelectLoadCase,
  onToggleExpand,
  onToggleCheck,
  onSelectAll,
  onClearAll,
}) => {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5 sm:flex-row bg-surface px-[18px] pb-2 pt-[18px]">

      <section
        aria-label="Select Tables"
        className="flex min-h-0 min-w-0 flex-[2] flex-col rounded-md border border-[var(--osdag-brand-green)] bg-surface px-3.5 py-3"
      >
        <div className="mb-3 flex shrink-0 items-center justify-between gap-2">
          <h2 className="m-0 text-[13px] font-bold text-main">Select Tables</h2>
          <div className="flex items-center gap-2">
            <button type="button" onClick={onSelectAll} className={toolbarBtnClass}>
              Select All
            </button>
            <button type="button" onClick={onClearAll} className={toolbarBtnClass}>
              Clear All
            </button>
          </div>
        </div>

        <div className="osdag-scrollbar min-h-0 flex-1 overflow-auto pr-1">
          {treeNodes.length === 0 ? (
            <div className="py-8 text-center text-[12px] text-muted">
              No result tables configured.
            </div>
          ) : (
            <ResultsTree
              nodes={treeNodes}
              checkedIds={checkedIds}
              expandedBranchIds={expandedBranchIds}
              showChevrons={false}
              rowClickMode="toggle-check"
              onToggleExpand={onToggleExpand}
              onToggleCheck={onToggleCheck}
              ariaLabel="Available result tables"
            />
          )}
        </div>
      </section>

      <section
        aria-label="Result Filters"
        className="order-first grid min-w-0 grid-cols-2 gap-3 sm:order-last sm:flex sm:flex-[1.2] sm:flex-col sm:gap-4 rounded-md border border-[var(--osdag-brand-green)] bg-surface px-4 py-3.5"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="generate-results-member-select"
            className="text-[13px] font-bold text-main"
          >
            Member
          </label>
          <div className="relative h-8 text-main">
            <select
              id="generate-results-member-select"
              value={selectedMember}
              onChange={(e) => onSelectMember(e.target.value)}
              className={dialogSelectClass}
            >
              <option value={ALL_GIRDERS_OPTION}>{ALL_GIRDERS_OPTION}</option>
              {members.map((member) => (
                <option key={member} value={member}>
                  {formatMemberOptionLabel(member)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="generate-results-load-case-select"
            className="text-[13px] font-bold text-main"
          >
            Load Case
          </label>
          <div className="relative h-8 text-main">
            <select
              id="generate-results-load-case-select"
              value={selectedLoadCase}
              disabled={loadCases.length === 0}
              onChange={(e) => onSelectLoadCase(e.target.value)}
              className={dialogSelectClass}
            >
              <option value={ALL_LOAD_CASES_OPTION}>{ALL_LOAD_CASES_OPTION}</option>
              {loadCases.map((loadCase) => (
                <option key={loadCase} value={loadCase}>
                  {loadCase}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    </div>
  );
};

interface ExportTablePageProps {
  prunedTree: ResultsTableCategoryNode[];
  receivedLeafIds: Set<string>;
  exportCheckedIds: Set<string>;
  expandedBranchIds: Set<string>;
  activeTableId: string | null;
  activeTableLabel: string | null;
  activeTable: ResultsTableContent | null;
  isLeftPanelCollapsed: boolean;
  onToggleCollapse: () => void;
  onBack: () => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  onToggleExpand: (nodeId: string) => void;
  onToggleCheck: (node: ResultsTableCategoryNode) => void;
  onSelectLeaf: (node: ResultsTableCategoryNode) => void;
  onSelectBranch: () => void;
}

const smallActionBtnClass =
  'cursor-pointer rounded-[6px] border border-[var(--osdag-brand-green)] bg-surface px-2.5 py-1 text-[11px] font-medium text-main transition-colors hover:bg-[var(--osdag-brand-green)] hover:text-white active:bg-[var(--results-button-hover)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--osdag-brand-green)]';

const ExportTablePage: React.FC<ExportTablePageProps> = ({
  prunedTree,
  receivedLeafIds,
  exportCheckedIds,
  expandedBranchIds,
  activeTableId,
  activeTableLabel,
  activeTable,
  isLeftPanelCollapsed,
  onToggleCollapse,
  onBack,
  onSelectAll,
  onClearAll,
  onToggleExpand,
  onToggleCheck,
  onSelectLeaf,
  onSelectBranch,
}) => {
  const tableColumns = useMemo<DataTableColumn<ResultsCellValue[]>[]>(() => {
    if (!activeTable) return [];
    return activeTable.columns.map((header, colIdx) => ({
      id: `col-${colIdx}-${header}`,
      header,
      align: 'center',
      render: (row) => (colIdx < row.length ? String(row[colIdx]) : '-'),
    }));
  }, [activeTable]);

  return (
    <div className="flex min-h-0 flex-1 items-stretch gap-2 bg-surface px-2 pb-2 pt-3 sm:px-7 sm:pt-7">

      <div className="relative flex shrink-0 items-center">
        {!isLeftPanelCollapsed ? (
          <section
            aria-label="Selected Tables"
            className="flex h-full w-[clamp(160px,30vw,320px)] flex-col rounded-[12px] border border-[var(--osdag-brand-green)] bg-surface px-2.5 py-2.5"
          >
            <div className="mb-2 flex shrink-0 items-center justify-between gap-1.5">
              <button
                type="button"
                onClick={onBack}
                className={`${smallActionBtnClass} font-semibold`}
              >
                ← Back
              </button>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={onSelectAll} className={smallActionBtnClass}>
                  Select All
                </button>
                <button type="button" onClick={onClearAll} className={smallActionBtnClass}>
                  Clear All
                </button>
              </div>
            </div>

            <div className="osdag-scrollbar min-h-0 flex-1 overflow-auto pr-1">
              {prunedTree.length === 0 ? (
                <div className="p-4 text-center text-[12px] text-muted">
                  No tables selected
                </div>
              ) : (
                <ResultsTree
                  nodes={prunedTree}
                  checkedIds={exportCheckedIds}
                  expandedBranchIds={expandedBranchIds}
                  allowedLeafIds={receivedLeafIds}
                  activeTableId={activeTableId}
                  showChevrons={true}
                  rowClickMode="select-preview"
                  onToggleExpand={onToggleExpand}
                  onToggleCheck={onToggleCheck}
                  onSelectLeaf={onSelectLeaf}
                  onSelectBranch={onSelectBranch}
                  ariaLabel="Tables available for export"
                />
              )}
            </div>
          </section>
        ) : (
          <div className="flex h-full w-[30px] items-center justify-center rounded-[12px] border border-[var(--osdag-brand-green)] bg-surface">
            <span className="select-none text-[11px] font-medium tracking-[3px] text-main [writing-mode:vertical-rl] [transform:rotate(180deg)]">
              SELECT TABLES
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={isLeftPanelCollapsed ? 'Expand Table Selection' : 'Collapse Table Selection'}
          title={isLeftPanelCollapsed ? 'Expand Table Selection' : 'Collapse Table Selection'}
          className={`flex h-14 w-5 shrink-0 cursor-pointer items-center justify-center border-0 bg-[var(--osdag-brand-green)] text-[18px] font-bold text-white transition-colors hover:bg-[var(--results-button-hover)] active:bg-[#6a8a0e] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--osdag-brand-green)] ${
            isLeftPanelCollapsed ? 'rounded-r-[8px]' : 'rounded-r-[8px]'
          }`}
        >
          {isLeftPanelCollapsed ? '›' : '‹'}
        </button>
      </div>

      <section
        aria-label="Table Preview"
        className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] border border-[var(--osdag-brand-green)] bg-surface"
      >
        {activeTableId === null ? (
          <div className="flex flex-1 flex-col">
            <div className="h-[34px] shrink-0 bg-results-header-disabled" aria-hidden="true" />
            <div className="flex flex-1 select-none items-center justify-center text-[13px] font-medium text-muted">
              Select a table to preview values
            </div>
          </div>
        ) : !activeTable ? (
          <div className="flex flex-1 flex-col">
            <div className="flex h-[34px] shrink-0 items-center bg-[var(--osdag-brand-green)] px-3 text-[12px] font-semibold text-white">
              {activeTableLabel ?? 'Table Preview'}
            </div>
            <DialogEmptyState
              variant="inline"
              title="Table data unavailable"
            >
              No data is available for &ldquo;{activeTableLabel ?? activeTableId}&rdquo;.
            </DialogEmptyState>
          </div>
        ) : (
          <DataTable
            columns={tableColumns}
            rows={activeTable.rows}
            getRowKey={(_, idx) => `${activeTable.id}-row-${idx}`}
            variant="accent"
            density="compact"
            stickyHeader={true}
            ariaLabel={activeTable.label}
            emptyMessage="No rows match the selected Girder / Load Case filter."
            wrapperClassName="min-h-0 flex-1 rounded-none border-0"
          />
        )}
      </section>
    </div>
  );
};

type WizardStep = 'select' | 'export';

interface ValidationAlertState {
  title: string;
  message: string;
}

const footerBtnClass =
  'min-w-[110px] cursor-pointer rounded-[6px] border border-border bg-surface px-4 py-2 text-[12px] font-semibold text-main transition-colors hover:border-[var(--osdag-brand-green)] hover:bg-[var(--osdag-brand-green)] hover:text-white active:bg-[var(--results-button-hover)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--osdag-brand-green)]';

export const GenerateResultsDialog: React.FC = () => {
  const isOpen = useBridgeStore((s) => s.isGenerateResultsModalOpen);
  const setOpen = useBridgeStore((s) => s.setGenerateResultsModalOpen);
  const response = useOutputRequest(isOpen, outputDialogDataSource.getResults);
  if (!isOpen) return null;
  if (response.status !== 'ready') return (
    <DialogShell title="Generate Results Table" onClose={() => setOpen(false)}>
      <p role="status">{response.message}</p>
    </DialogShell>
  );
  return <ResultsWizard snapshot={response.data} />;
};

function ResultsWizard({ snapshot }: { snapshot: ResultsSnapshot }) {
  const setOpen = useBridgeStore(s => s.setGenerateResultsModalOpen);
  const designMembers = useBridgeStore((s) => s.designMembers);
  const designLoadCases = useMemo(() => availableLoadCases(snapshot.tables), [snapshot]);

  const treeNodes = snapshot.tree;
  const allLeafIds = useMemo(() => getAllLeafIds(treeNodes), [treeNodes]);
  const allBranchIds = useMemo(() => getAllBranchIds(treeNodes), [treeNodes]);

  const [step, setStep] = useState<WizardStep>('select');
  const [selectedMember, setSelectedMember] = useState<string>(ALL_GIRDERS_OPTION);
  const [selectedLoadCase, setSelectedLoadCase] = useState<string>(ALL_LOAD_CASES_OPTION);

  // Table selection tracks leaves so parent checkboxes can show partial selection.
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());
  const [expandedBranchIds, setExpandedBranchIds] = useState<Set<string>>(
    () => new Set(allBranchIds),
  );

  // The export page has its own checkmarks within the selection sent for preview.
  const [receivedTableIds, setReceivedTableIds] = useState<string[]>([]);
  const [exportCheckedIds, setExportCheckedIds] = useState<Set<string>>(() => new Set());
  const [exportExpandedIds, setExportExpandedIds] = useState<Set<string>>(
    () => new Set(allBranchIds),
  );
  const [activeTableId, setActiveTableId] = useState<string | null>(null);
  const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState<boolean>(false);

  const [validationAlert, setValidationAlert] = useState<ValidationAlertState | null>(null);

  const receivedLeafIdSet = useMemo(() => new Set(receivedTableIds), [receivedTableIds]);

  const prunedExportTree = useMemo(
    () => filterTreeByLeafIds(treeNodes, receivedLeafIdSet),
    [treeNodes, receivedLeafIdSet],
  );

  const [filteredExportTables, setFilteredExportTables] = useState(new Map<string, ResultsTableContent>());

  const activeTableNode = useMemo(
    () => (activeTableId ? findNodeById(prunedExportTree, activeTableId) : null),
    [prunedExportTree, activeTableId],
  );

  const activeTable = activeTableId ? filteredExportTables.get(activeTableId) ?? null : null;

  // Dismiss validation alert on Escape before DialogShell handles Escape.
  useEffect(() => {
    if (!validationAlert) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setValidationAlert(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [validationAlert]);

  const toggleExpandInSet = (
    setter: React.Dispatch<React.SetStateAction<Set<string>>>,
    nodeId: string,
  ) => {
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) next.delete(nodeId);
      else next.add(nodeId);
      return next;
    });
  };

  const toggleTableSelection = (node: ResultsTableCategoryNode) => {
    setCheckedIds((prev) => toggleNodeCheckState(node, prev));
  };

  const toggleExportSelection = (node: ResultsTableCategoryNode) => {
    setExportCheckedIds((prev) => toggleNodeCheckState(node, prev, receivedLeafIdSet));
  };

  function getSelectedTables() {
    return allLeafIds.filter(id => checkedIds.has(id));
  }

  function loadData(ids: string[], tables: Map<string, ResultsTableContent>) {
    setReceivedTableIds(ids);
    setFilteredExportTables(tables);
    setExportCheckedIds(new Set());
    setExportExpandedIds(new Set(allBranchIds));
    setActiveTableId(null);
    setStep('export');
  }

  function handleBack() {
    setStep('select');
  }

  const previewRequest = useRef<AbortController | null>(null);
  useEffect(() => () => previewRequest.current?.abort(), []);

  const handleShowSelections = async () => {
    if (checkedIds.size === 0) {
      setValidationAlert({
        title: 'No Table Selected',
        message: 'Please select at least one table to continue.',
      });
      return;
    }

    const selected = getSelectedTables();
    previewRequest.current?.abort();
    const controller = new AbortController();
    previewRequest.current = controller;
    try {
      const defaults = await outputDialogDataSource.getResults(controller.signal);
      if (controller.signal.aborted) return;
      if (defaults.status !== 'ready') {
        setValidationAlert({ title: 'Results Unavailable', message: defaults.message });
        return;
      }
      const tables = new Map<string, ResultsTableContent>();
      for (const id of selected) {
        const raw = defaults.data.tables[id];
        if (raw) tables.set(id, filterResultsTable(raw, selectedMember, selectedLoadCase));
      }
      loadData(selected.filter(id => tables.has(id)), tables);
    } catch (error) {
      if (!controller.signal.aborted) {
        setValidationAlert({ title: 'Results Unavailable', message: error instanceof Error ? error.message : 'Unable to load the selected results.' });
      }
    }
  };

  const exportExcel = async () => {
    const selectedIds = receivedTableIds.filter((id) => exportCheckedIds.has(id));
    if (selectedIds.length === 0) {
      setValidationAlert({
        title: 'No Table Selected',
        message: 'Please select at least one table to export.',
      });
      return;
    }

    const tablesToExport = selectedIds.flatMap(id => {
      const table = filteredExportTables.get(id);
      return table?.columns.length && table.rows.length ? [table] : [];
    });
    if (!tablesToExport.length) {
      setValidationAlert({ title: 'No Data to Export', message: 'The checked tables contain no rows for the selected filters.' });
      return;
    }

    try {
      await exportResultsToXlsx(tablesToExport, 'results.xlsx');
    } catch (error) {
      console.error('Excel export failed', error);
      setValidationAlert({
        title: 'Export Failed',
        message: 'Unable to generate Excel workbook. Please try again.',
      });
    }
  };

  const footerContent = (
    <>
      <button type="button" onClick={() => setOpen(false)} className={footerBtnClass}>
        Cancel
      </button>
      {step === 'select' ? (
        <button type="button" onClick={handleShowSelections} className={footerBtnClass}>
          Show Selections
        </button>
      ) : (
        <button type="button" onClick={exportExcel} className={footerBtnClass}>
          Export
        </button>
      )}
    </>
  );

  return (
    <DialogShell
      className="[--results-button-hover:#7a9a10]"
      title={step === 'select' ? 'Generate Results Table' : 'Export Results'}
      onClose={() => setOpen(false)}
      width="1080px"
      height="720px"
      minWidth="780px"
      minHeight="480px"
      zIndex={1100}
      scrollable={false}
      resizable={true}
      rounded={false}
      closeOnEscape={validationAlert === null}
      contentClassName="flex flex-col p-0"
      footerClassName="border-t-0 bg-surface px-[18px] pb-3.5 pt-2"
      footer={footerContent}
    >
      {step === 'select' ? (
        <GenerateResultsPage
          treeNodes={treeNodes}
          checkedIds={checkedIds}
          expandedBranchIds={expandedBranchIds}
          members={designMembers}
          loadCases={designLoadCases}
          selectedMember={selectedMember}
          selectedLoadCase={selectedLoadCase}
          onSelectMember={setSelectedMember}
          onSelectLoadCase={setSelectedLoadCase}
          onToggleExpand={(id) => toggleExpandInSet(setExpandedBranchIds, id)}
          onToggleCheck={toggleTableSelection}
          onSelectAll={() => setCheckedIds(new Set(allLeafIds))}
          onClearAll={() => setCheckedIds(new Set())}
        />
      ) : (
        <ExportTablePage
          prunedTree={prunedExportTree}
          receivedLeafIds={receivedLeafIdSet}
          exportCheckedIds={exportCheckedIds}
          expandedBranchIds={exportExpandedIds}
          activeTableId={activeTableId}
          activeTableLabel={activeTableNode?.label ?? null}
          activeTable={activeTable}
          isLeftPanelCollapsed={isLeftPanelCollapsed}
          onToggleCollapse={() => setIsLeftPanelCollapsed((prev) => !prev)}
          onBack={handleBack}
          onSelectAll={() => setExportCheckedIds(new Set(receivedTableIds))}
          onClearAll={() => setExportCheckedIds(new Set())}
          onToggleExpand={(id) => toggleExpandInSet(setExportExpandedIds, id)}
          onToggleCheck={toggleExportSelection}
          onSelectLeaf={(node) => setActiveTableId(node.id)}
          onSelectBranch={() => setActiveTableId(null)}
        />
      )}

      {validationAlert ? (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="results-validation-title"
          aria-describedby="results-validation-message"
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute inset-0 z-50 flex items-center justify-center bg-black/35"
        >
          <div className="flex min-w-[320px] max-w-[420px] flex-col overflow-hidden border border-[var(--osdag-brand-green)] bg-surface shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
            <DraggableDialogTitleBar
              title={validationAlert.title}
              titleId="results-validation-title"
              onClose={() => setValidationAlert(null)}
            />
            <div className="flex flex-col gap-4 px-5 pb-4 pt-5">
              <div className="flex items-center gap-3">
                <img
                  src="/vectors/msg_warning.svg"
                  alt="Warning"
                  width={28}
                  height={28}
                  className="block shrink-0"
                />
                <p
                  id="results-validation-message"
                  className="m-0 text-[12px] leading-snug text-main"
                >
                  {validationAlert.message}
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setValidationAlert(null)}
                  className="dialog-ok-btn h-7 min-w-[56px] px-3"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </DialogShell>
  );
};
