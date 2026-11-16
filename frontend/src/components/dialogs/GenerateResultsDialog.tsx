/**
 * GenerateResultsDialog.tsx
 *
 * Generate Results Table & Export Results two-step modal flow for OsdagBridge Web.
 * Mirrors osdagbridge.desktop.ui.dialogs.generate_results_dialog.GenerateResultsDialog
 * and generate_results_values_builder.py.
 *
 * Steps:
 *   1. "Generate Results Table":
 *      - Left: Hierarchical selectable table tree with nested checkboxes, Select All / Clear All.
 *      - Right: Member and Load Case selectors with custom circle down-arrow.
 *      - Bottom: Cancel and Show Selections buttons.
 *   2. "Export Results":
 *      - Left: Collapsible selection tree panel with Back, Select All, Clear All, and collapse toggle pill.
 *              When collapsed: slim vertical rail with "SELECT TABLES" and expand toggle pill.
 *      - Right: Full-width preview panel with grey header strip / empty state ("Select a table to preview values")
 *               or styled data table for active table.
 *      - Bottom: Cancel and Export (downloads formatted CSV).
 */

import React, { useState, useMemo, useEffect } from 'react';
import { useBridgeStore } from '../../store/useBridgeStore';
import { mockResultsTreeData, ResultsTreeNode, ResultsTableData } from '../../mock/mockOutputData';

const MEMBER_OPTIONS = ['All Girders', 'Girder 1', 'Girder 2', 'Girder 3', 'Girder 4', 'Girder 5'];
const LOAD_CASE_OPTIONS = ['Dead Load', 'Live Load', 'Wind Load', 'Seismic Load', 'Temperature Load', 'Envelope'];

// Helper to gather all leaf IDs in a tree
function getAllLeafIds(nodes: ResultsTreeNode[]): string[] {
  const ids: string[] = [];
  function traverse(n: ResultsTreeNode) {
    if (!n.children || n.children.length === 0) {
      ids.push(n.id);
    } else {
      n.children.forEach(traverse);
    }
  }
  nodes.forEach(traverse);
  return ids;
}

// Helper to find a node by ID
function findNodeById(nodes: ResultsTreeNode[], id: string): ResultsTreeNode | null {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.children) {
      const found = findNodeById(n.children, id);
      if (found) return found;
    }
  }
  return null;
}

// Helper to gather all leaf IDs under a specific node
function getNodeLeafIds(node: ResultsTreeNode): string[] {
  if (!node.children || node.children.length === 0) {
    return [node.id];
  }
  const ids: string[] = [];
  function traverse(n: ResultsTreeNode) {
    if (!n.children || n.children.length === 0) {
      ids.push(n.id);
    } else {
      n.children.forEach(traverse);
    }
  }
  node.children.forEach(traverse);
  return ids;
}

// Helper to filter tree to only branches and leaves in a set of IDs
function filterTreeByLeafIds(nodes: ResultsTreeNode[], leafIds: Set<string>): ResultsTreeNode[] {
  const result: ResultsTreeNode[] = [];
  for (const node of nodes) {
    if (node.children && node.children.length > 0) {
      const filteredChildren = filterTreeByLeafIds(node.children, leafIds);
      if (filteredChildren.length > 0) {
        result.push({
          ...node,
          children: filteredChildren,
        });
      }
    } else if (leafIds.has(node.id)) {
      result.push(node);
    }
  }
  return result;
}

export const GenerateResultsDialog: React.FC = () => {
  const isOpen = useBridgeStore((s) => s.isGenerateResultsModalOpen);
  const setOpen = useBridgeStore((s) => s.setGenerateResultsModalOpen);

  // Wizard step: 'select' (Generate Results Table) | 'export' (Export Results)
  const [step, setStep] = useState<'select' | 'export'>('select');

  // Filters
  const [selectedMember, setSelectedMember] = useState<string>('All Girders');
  const [selectedLoadCase, setSelectedLoadCase] = useState<string>('Dead Load');

  // Checked state for leaf tables in Step 1 (all unchecked by default per spec)
  const allLeafIds = useMemo(() => getAllLeafIds(mockResultsTreeData), []);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(new Set());

  // Expand / collapse for tree branches (all expanded by default)
  const allBranchIds = useMemo(() => {
    const ids: string[] = [];
    function traverse(n: ResultsTreeNode) {
      if (n.children && n.children.length > 0) {
        ids.push(n.id);
        n.children.forEach(traverse);
      }
    }
    mockResultsTreeData.forEach(traverse);
    return ids;
  }, []);
  const [expandedBranchIds, setExpandedBranchIds] = useState<Set<string>>(() => new Set(allBranchIds));

  // Active table selected for preview / highlighting
  const [activeTableId, setActiveTableId] = useState<string | null>(null);

  // Left panel collapsed state in Step 2 (Export Results)
  const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState<boolean>(false);

  // Step 2 snapshot of selected table IDs from Step 1
  const [receivedTableIds, setReceivedTableIds] = useState<string[]>([]);

  // Step 2 export selection: which of the received tables to actually export (starts empty / unchecked by default)
  const [exportCheckedIds, setExportCheckedIds] = useState<Set<string>>(new Set());

  // Validation popup
  const [showValidationPopup, setShowValidationPopup] = useState<boolean>(false);

  // Tree filtered for Step 2
  const prunedExportTree = useMemo(() => {
    return filterTreeByLeafIds(mockResultsTreeData, new Set(receivedTableIds));
  }, [receivedTableIds]);

  // Close on Escape key (dismiss validation popup first if open)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (showValidationPopup) {
          setShowValidationPopup(false);
        } else {
          setOpen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setOpen, showValidationPopup]);

  if (!isOpen) return null;

  // Toggle branch expansion
  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedBranchIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Toggle check in Step 1
  const handleToggleCheckStep1 = (node: ResultsTreeNode, e: React.MouseEvent) => {
    e.stopPropagation();
    const leafIds = getNodeLeafIds(node);
    setCheckedIds((prev) => {
      const next = new Set(prev);
      const allChecked = leafIds.every((id) => next.has(id));
      if (allChecked) {
        leafIds.forEach((id) => next.delete(id));
      } else {
        leafIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  // Select All & Clear All in Step 1
  const handleSelectAllStep1 = () => {
    setCheckedIds(new Set(allLeafIds));
  };
  const handleClearAllStep1 = () => {
    setCheckedIds(new Set());
  };

  // Check state helper for Step 1
  const getCheckStateStep1 = (node: ResultsTreeNode): 'checked' | 'unchecked' | 'indeterminate' => {
    const leafIds = getNodeLeafIds(node);
    const count = leafIds.filter((id) => checkedIds.has(id)).length;
    if (count === 0) return 'unchecked';
    if (count === leafIds.length) return 'checked';
    return 'indeterminate';
  };

  // Toggle check in Step 2 (operates strictly on exportCheckedIds)
  const handleToggleCheckStep2 = (node: ResultsTreeNode, e: React.MouseEvent) => {
    e.stopPropagation();
    const leafIds = getNodeLeafIds(node).filter((id) => receivedTableIds.includes(id));
    setExportCheckedIds((prev) => {
      const next = new Set(prev);
      const allChecked = leafIds.every((id) => next.has(id));
      if (allChecked) {
        leafIds.forEach((id) => next.delete(id));
      } else {
        leafIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  // Select All & Clear All in Step 2
  const handleExportSelectAll = () => {
    setExportCheckedIds(new Set(receivedTableIds));
  };
  const handleExportClearAll = () => {
    setExportCheckedIds(new Set());
  };

  // Check state helper for Step 2
  const getCheckStateStep2 = (node: ResultsTreeNode): 'checked' | 'unchecked' | 'indeterminate' => {
    const leafIds = getNodeLeafIds(node).filter((id) => receivedTableIds.includes(id));
    if (leafIds.length === 0) return 'unchecked';
    const count = leafIds.filter((id) => exportCheckedIds.has(id)).length;
    if (count === 0) return 'unchecked';
    if (count === leafIds.length) return 'checked';
    return 'indeterminate';
  };

  // Active table node lookup for preview
  const activeTableNode = activeTableId ? findNodeById(mockResultsTreeData, activeTableId) : null;
  const activeTableData: ResultsTableData | null = activeTableNode?.tableData || null;

  // Handle Export CSV
  const handleExportCSV = () => {
    const tablesToExport: { title: string; data: ResultsTableData }[] = [];
    receivedTableIds.forEach((id) => {
      if (exportCheckedIds.has(id)) {
        const node = findNodeById(mockResultsTreeData, id);
        if (node?.tableData) {
          tablesToExport.push({ title: node.label, data: node.tableData });
        }
      }
    });

    if (tablesToExport.length === 0) {
      setShowValidationPopup(true);
      return;
    }

    let csvContent = '';
    tablesToExport.forEach(({ title, data }, idx) => {
      if (idx > 0) csvContent += '\n\n';
      csvContent += `=== ${title} ===\n`;
      csvContent += data.headers.join(',') + '\n';
      data.rows.forEach((row) => {
        csvContent += row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',') + '\n';
      });
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `OsdagBridge_Results_${selectedMember.replace(/\s+/g, '_')}_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Recursive Tree Node Renderer
  const renderTree = (nodes: ResultsTreeNode[], depth = 0, isExportStep = false): React.ReactNode => {
    return nodes.map((node) => {
      const isBranch = Boolean(node.children && node.children.length > 0);
      const isExpanded = expandedBranchIds.has(node.id);
      const checkState = isExportStep ? getCheckStateStep2(node) : getCheckStateStep1(node);
      const isSelected = activeTableId === node.id;

      // In Step 1, indent matches desktop_ref_1.png (depth 0: 14px, depth 1: 30px, depth 2: 46px)
      // In Step 2, indent accommodates small chevron arrow
      const paddingLeft = isExportStep ? `${depth * 18 + 8}px` : `${depth * 18 + 14}px`;

      return (
        <div key={node.id} style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            onClick={() => {
              if (isBranch) {
                setExpandedBranchIds((prev) => {
                  const next = new Set(prev);
                  if (next.has(node.id)) next.delete(node.id);
                  else next.add(node.id);
                  return next;
                });
              } else {
                setActiveTableId(node.id);
              }
            }}
            style={{
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              paddingLeft,
              paddingRight: '8px',
              cursor: 'pointer',
              background: isSelected ? '#d8e6a5' : 'transparent',
              borderLeft: isSelected ? '4px solid #f39c12' : '4px solid transparent',
              transition: 'background-color 0.1s ease',
              boxSizing: 'border-box',
              userSelect: 'none',
            }}
            onMouseEnter={(e) => {
              if (!isSelected) {
                (e.currentTarget as HTMLElement).style.backgroundColor = '#f7f9f0';
              }
            }}
            onMouseLeave={(e) => {
              if (!isSelected) {
                (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
              }
            }}
          >
            {/* In Step 2, show small chevron for branches */}
            {isExportStep && isBranch ? (
              <span
                onClick={(e) => toggleExpand(node.id, e)}
                style={{
                  width: '12px',
                  fontSize: '9px',
                  color: '#666666',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: '2px',
                  cursor: 'pointer',
                }}
              >
                {isExpanded ? '▼' : '▶'}
              </span>
            ) : isExportStep ? (
              <span style={{ width: '14px' }} />
            ) : null}

            {/* Custom Checkbox */}
            <div
              onClick={(e) => {
                if (isExportStep) {
                  handleToggleCheckStep2(node, e);
                } else {
                  handleToggleCheckStep1(node, e);
                }
              }}
              style={{
                width: '13px',
                height: '13px',
                borderRadius: '2.5px',
                border: '1px solid #90AF13',
                marginRight: '8px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: checkState === 'checked' || checkState === 'indeterminate' ? '#90AF13' : '#ffffff',
                cursor: 'pointer',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
            >
              {checkState === 'checked' && (
                <svg width="9" height="7" viewBox="0 0 9 7" style={{ display: 'block' }}>
                  <path
                    d="M1 3.5L3.2 5.7L8 1"
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {checkState === 'indeterminate' && (
                <svg width="8" height="2" viewBox="0 0 8 2" style={{ display: 'block' }}>
                  <line x1="0.5" y1="1" x2="7.5" y2="1" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              )}
            </div>

            {/* Node Label */}
            <span
              style={{
                fontSize: '12px',
                color: '#1f1f1f',
                fontWeight: isBranch ? 500 : 400,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {node.label}
            </span>
          </div>

          {/* Child nodes */}
          {isBranch && isExpanded && node.children && (
            <div>{renderTree(node.children, depth + 1, isExportStep)}</div>
          )}
        </div>
      );
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={step === 'select' ? 'Generate Results Table' : 'Export Results'}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1100,
        padding: '12px',
      }}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <style>{`
        .osdag-tree-scroll::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .osdag-tree-scroll::-webkit-scrollbar-track {
          background: transparent;
        }
        .osdag-tree-scroll::-webkit-scrollbar-thumb {
          background: #a8a8a8;
          border-radius: 4px;
        }
        .osdag-tree-scroll::-webkit-scrollbar-thumb:hover {
          background: #888888;
        }
      `}</style>

      {/* Modal Window — desktop shell matching 1080x710px, 1px solid #90AF13, 0 border-radius */}
      <div
        style={{
          width: '1080px',
          maxWidth: '96vw',
          height: '710px',
          maxHeight: '92vh',
          background: '#ffffff',
          border: '1px solid #90AF13',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* Custom Title Bar — 32px height, #f4f4f4 bg, 1px solid #90AF13 bottom border */}
        <div
          style={{
            height: '32px',
            background: '#f4f4f4',
            borderBottom: '1px solid #90AF13',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingLeft: '8px',
            userSelect: 'none',
            boxSizing: 'border-box',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img
              src="/vectors/Osdag_logo.svg"
              alt="Osdag"
              width={18}
              height={18}
              style={{ display: 'block' }}
            />
            <span
              style={{
                fontSize: '12px',
                fontWeight: 500,
                color: '#1f1f1f',
              }}
            >
              {step === 'select' ? 'Generate Results Table' : 'Export Results'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="dialog-close-btn"
          >
            ✕
          </button>
        </div>

        {/* ── STEP 1: Generate Results Table ─────────────────────────── */}
        {step === 'select' && (
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              gap: '16px',
              padding: '14px 16px 10px 16px',
              boxSizing: 'border-box',
              background: '#ffffff',
            }}
          >
            {/* Left Card: Select Tables */}
            <div
              style={{
                flex: 1,
                minWidth: 0,
                border: '1px solid #90AF13',
                borderRadius: '10px',
                padding: '12px 14px',
                background: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
              }}
            >
              {/* Header: Title + Select All / Clear All */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexShrink: 0,
                  marginBottom: '10px',
                }}
              >
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#1f1f1f' }}>Select Tables</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleSelectAllStep1}
                    style={{
                      padding: '3px 12px',
                      fontSize: '11px',
                      fontWeight: 500,
                      color: '#222222',
                      background: '#ffffff',
                      border: '1px solid #999999',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAllStep1}
                    style={{
                      padding: '3px 12px',
                      fontSize: '11px',
                      fontWeight: 500,
                      color: '#222222',
                      background: '#ffffff',
                      border: '1px solid #999999',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Scrollable Tree View */}
              <div
                className="osdag-tree-scroll"
                style={{
                  flex: 1,
                  minHeight: 0,
                  overflowY: 'auto',
                  overflowX: 'hidden',
                  paddingRight: '6px',
                }}
              >
                {renderTree(mockResultsTreeData, 0, false)}
              </div>
            </div>

            {/* Right Card: Member & Load Case Selectors */}
            <div
              style={{
                width: '330px',
                flexShrink: 0,
                border: '1px solid #90AF13',
                borderRadius: '10px',
                padding: '16px 18px',
                background: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
              }}
            >
              {/* Member Selector */}
              <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '18px' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#1f1f1f', marginBottom: '6px' }}>
                  Member
                </label>
                <div style={{ position: 'relative', height: '32px' }}>
                  <select
                    value={selectedMember}
                    onChange={(e) => setSelectedMember(e.target.value)}
                    style={{
                      width: '100%',
                      height: '32px',
                      border: '1.5px solid #222222',
                      borderRadius: '6px',
                      padding: '0 32px 0 12px',
                      fontSize: '12px',
                      color: '#1f1f1f',
                      background: '#ffffff',
                      appearance: 'none',
                      WebkitAppearance: 'none',
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {MEMBER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <div
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 18 18">
                      <circle cx="9" cy="9" r="7.5" fill="none" stroke="#222222" strokeWidth="1.4" />
                      <polygon points="6,7.5 12,7.5 9,11.5" fill="#222222" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Load Case Selector */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <label style={{ fontSize: '12px', fontWeight: 700, color: '#1f1f1f', marginBottom: '6px' }}>
                  Load Case
                </label>
                <div style={{ position: 'relative', height: '32px' }}>
                  <select
                    value={selectedLoadCase}
                    onChange={(e) => setSelectedLoadCase(e.target.value)}
                    style={{
                      width: '100%',
                      height: '32px',
                      border: '1.5px solid #222222',
                      borderRadius: '6px',
                      padding: '0 32px 0 12px',
                      fontSize: '12px',
                      color: '#1f1f1f',
                      background: '#ffffff',
                      appearance: 'none',
                      WebkitAppearance: 'none',
                      outline: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    {LOAD_CASE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <div
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <svg width="18" height="18" viewBox="0 0 18 18">
                      <circle cx="9" cy="9" r="7.5" fill="none" stroke="#222222" strokeWidth="1.4" />
                      <polygon points="6,7.5 12,7.5 9,11.5" fill="#222222" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STEP 2: Export Results ─────────────────────────────────── */}
        {step === 'export' && (
          <div
            style={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              gap: '16px',
              padding: '14px 16px 10px 16px',
              boxSizing: 'border-box',
              background: '#ffffff',
              position: 'relative',
            }}
          >
            {/* Left Collapsible Panel / Rail */}
            {!isLeftPanelCollapsed ? (
              <div
                style={{
                  width: '300px',
                  flexShrink: 0,
                  border: '1px solid #90AF13',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  background: '#ffffff',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  boxSizing: 'border-box',
                }}
              >
                {/* Top Action Row: Back, Select All, Clear All */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '10px',
                    flexShrink: 0,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setStep('select');
                      setActiveTableId(null);
                    }}
                    style={{
                      padding: '3px 12px',
                      fontSize: '11px',
                      fontWeight: 500,
                      color: '#222222',
                      background: '#ffffff',
                      border: '1px solid #999999',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    ← Back
                  </button>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={handleExportSelectAll}
                      style={{
                        padding: '3px 12px',
                        fontSize: '11px',
                        fontWeight: 500,
                        color: '#222222',
                        background: '#ffffff',
                        border: '1px solid #999999',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={handleExportClearAll}
                      style={{
                        padding: '3px 12px',
                        fontSize: '11px',
                        fontWeight: 500,
                        color: '#222222',
                        background: '#ffffff',
                        border: '1px solid #999999',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                {/* Pruned Tree View for Export Step */}
                <div
                  className="osdag-tree-scroll"
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    paddingRight: '6px',
                  }}
                >
                  {prunedExportTree.length === 0 ? (
                    <div
                      style={{
                        padding: '16px',
                        fontSize: '12px',
                        color: '#999999',
                        textAlign: 'center',
                      }}
                    >
                      No tables selected
                    </div>
                  ) : (
                    renderTree(prunedExportTree, 0, true)
                  )}
                </div>

                {/* Green Collapse Pill Button (◄) on right border */}
                <button
                  type="button"
                  onClick={() => setIsLeftPanelCollapsed(true)}
                  aria-label="Collapse Table Selection"
                  title="Collapse Table Selection"
                  style={{
                    position: 'absolute',
                    right: '-9px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '18px',
                    height: '42px',
                    borderRadius: '9px',
                    background: '#78980a',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)',
                    zIndex: 10,
                  }}
                >
                  <svg width="6" height="10" viewBox="0 0 6 10">
                    <path
                      d="M5 1L1 5L5 9"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            ) : (
              /* Collapsed Left Rail: "SELECT TABLES" */
              <div
                style={{
                  width: '42px',
                  flexShrink: 0,
                  height: '100%',
                  border: '1px solid #90AF13',
                  borderRadius: '10px',
                  background: '#ffffff',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxSizing: 'border-box',
                }}
              >
                <span
                  style={{
                    writingMode: 'vertical-rl',
                    transform: 'rotate(180deg)',
                    letterSpacing: '4px',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#1f1f1f',
                    userSelect: 'none',
                  }}
                >
                  SELECT TABLES
                </span>

                {/* Green Expand Pill Button (►) on right border */}
                <button
                  type="button"
                  onClick={() => setIsLeftPanelCollapsed(false)}
                  aria-label="Expand Table Selection"
                  title="Expand Table Selection"
                  style={{
                    position: 'absolute',
                    right: '-9px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '18px',
                    height: '42px',
                    borderRadius: '9px',
                    background: '#78980a',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)',
                    zIndex: 10,
                  }}
                >
                  <svg width="6" height="10" viewBox="0 0 6 10">
                    <path
                      d="M1 1L5 5L1 9"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            )}

            {/* Right Preview Panel */}
            <div
              style={{
                flex: 1,
                minWidth: 0,
                height: '100%',
                border: '1px solid #90AF13',
                borderRadius: '10px',
                background: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                boxSizing: 'border-box',
              }}
            >
              {!activeTableData ? (
                /* Empty State matching desktop_ref_4.png */
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  {/* Top Grey Table Header Strip */}
                  <div
                    style={{
                      height: '34px',
                      background: '#cccccc',
                      borderTopLeftRadius: '9px',
                      borderTopRightRadius: '9px',
                      flexShrink: 0,
                    }}
                  />
                  {/* Empty state text in center */}
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      color: '#999999',
                      userSelect: 'none',
                    }}
                  >
                    Select a table to preview values
                  </div>
                </div>
              ) : (
                /* Active Table Data View */
                <div
                  className="osdag-tree-scroll"
                  style={{
                    flex: 1,
                    minHeight: 0,
                    overflow: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <table
                    style={{
                      width: '100%',
                      borderCollapse: 'collapse',
                      fontSize: '11.5px',
                    }}
                  >
                    <thead>
                      <tr>
                        {activeTableData.headers.map((h, idx) => (
                          <th
                            key={idx}
                            style={{
                              background: '#78980a',
                              color: '#ffffff',
                              padding: '7px 10px',
                              fontWeight: 700,
                              textAlign: 'left',
                              border: '1px solid #6b8809',
                              whiteSpace: 'nowrap',
                              borderTopLeftRadius: idx === 0 ? '9px' : '0',
                              borderTopRightRadius: idx === activeTableData.headers.length - 1 ? '9px' : '0',
                            }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {activeTableData.rows.map((row, rIdx) => (
                        <tr
                          key={rIdx}
                          style={{
                            backgroundColor: rIdx % 2 === 1 ? '#fcfcfc' : '#ffffff',
                          }}
                        >
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              style={{
                                padding: '6px 10px',
                                border: '1px solid #e0e0e0',
                                color: '#1f1f1f',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {String(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Bottom Action Bar (Cancel / Show Selections / Export) ─── */}
        <div
          style={{
            height: '52px',
            background: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
            padding: '0 20px',
            boxSizing: 'border-box',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="dialog-action-btn"
            style={{ padding: '6px 28px' }}
          >
            Cancel
          </button>

          {step === 'select' ? (
            <button
              type="button"
              onClick={() => {
                if (checkedIds.size === 0) {
                  setShowValidationPopup(true);
                  return;
                }
                // Snapshot selected leaf IDs → receivedTableIds; reset export selection
                setReceivedTableIds(Array.from(checkedIds));
                setExportCheckedIds(new Set());
                setActiveTableId(null);
                setIsLeftPanelCollapsed(false);
                setStep('export');
              }}
              className="dialog-action-btn"
            >
              Show Selections
            </button>
          ) : (
            <button
              type="button"
              onClick={handleExportCSV}
              className="dialog-action-btn"
              style={{ padding: '6px 28px' }}
            >
              Export
            </button>
          )}

          {/* Desktop Qt corner resize grip dots */}
          <svg
            width="8"
            height="8"
            viewBox="0 0 8 8"
            style={{
              position: 'absolute',
              bottom: '2px',
              right: '2px',
              pointerEvents: 'none',
            }}
          >
            <rect x="6" y="0" width="2" height="2" fill="#a4a4a4" />
            <rect x="3" y="3" width="2" height="2" fill="#a4a4a4" />
            <rect x="6" y="3" width="2" height="2" fill="#a4a4a4" />
            <rect x="0" y="6" width="2" height="2" fill="#a4a4a4" />
            <rect x="3" y="6" width="2" height="2" fill="#a4a4a4" />
            <rect x="6" y="6" width="2" height="2" fill="#a4a4a4" />
          </svg>
        </div>

        {/* ── Desktop Validation Popup Modal ("No Table Selected") ───── */}
        {showValidationPopup && (
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="validation-dialog-title"
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 50,
            }}
            onClick={(e) => {
              e.stopPropagation();
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div
              style={{
                width: '312px',
                height: '153px',
                background: '#ffffff',
                border: '1px solid #90AF13',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                position: 'relative',
                boxSizing: 'border-box',
              }}
            >
              {/* Title Bar with green bottom line */}
              <div
                style={{
                  height: '32px',
                  background: '#f4f4f4',
                  borderBottom: '1px solid #90AF13',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingLeft: '8px',
                  userSelect: 'none',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <img
                    src="/vectors/Osdag_logo.svg"
                    alt="Osdag"
                    width={18}
                    height={18}
                    style={{ display: 'block' }}
                  />
                  <span
                    id="validation-dialog-title"
                    style={{
                      fontSize: '12px',
                      fontWeight: 400,
                      color: '#1f1f1f',
                    }}
                  >
                    No Table Selected
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowValidationPopup(false)}
                  aria-label="Close"
                  className="dialog-close-btn dialog-close-btn--small"
                >
                  <svg
                    width="9"
                    height="9"
                    viewBox="0 0 9 9"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <line x1="0.5" y1="0.5" x2="8.5" y2="8.5" />
                    <line x1="8.5" y1="0.5" x2="0.5" y2="8.5" />
                  </svg>
                </button>
              </div>

              {/* Body: Warning Triangle + Message */}
              <div
                style={{
                  flex: 1,
                  padding: '22px 20px 18px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <img
                    src="/vectors/msg_warning.svg"
                    alt="Warning"
                    width={28}
                    height={28}
                    style={{
                      flexShrink: 0,
                      display: 'block',
                    }}
                  />

                  <div
                    style={{
                      fontSize: '12px',
                      color: '#1f1f1f',
                      lineHeight: '1.4',
                      fontWeight: 400,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Please select at least one table to continue.
                  </div>
                </div>

                {/* Footer: Orange OK button */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setShowValidationPopup(false)}
                    className="dialog-ok-btn"
                    style={{
                      width: '48px',
                      height: '28px',
                    }}
                  >
                    OK
                  </button>
                </div>
              </div>

              {/* Bottom-right corner resize grip dots */}
              <svg
                width="8"
                height="8"
                viewBox="0 0 8 8"
                style={{
                  position: 'absolute',
                  bottom: '2px',
                  right: '2px',
                  pointerEvents: 'none',
                }}
              >
                <rect x="6" y="0" width="2" height="2" fill="#a4a4a4" />
                <rect x="3" y="3" width="2" height="2" fill="#a4a4a4" />
                <rect x="6" y="3" width="2" height="2" fill="#a4a4a4" />
                <rect x="0" y="6" width="2" height="2" fill="#a4a4a4" />
                <rect x="3" y="6" width="2" height="2" fill="#a4a4a4" />
                <rect x="6" y="6" width="2" height="2" fill="#a4a4a4" />
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
