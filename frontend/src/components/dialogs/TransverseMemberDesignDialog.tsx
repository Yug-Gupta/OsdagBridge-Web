/**
 * TransverseMemberDesignDialog.tsx
 *
 * Show crossbracing and end diaphragm checks for the selected girder pair and load combination.
 * Desktop reference: ui/dialogs/transverse_member_design.py (TransverseMemberDesign).
 */

import React, { useCallback, useMemo, useState } from 'react';
import { outputDialogDataSource, useOutputRequest } from '../../services/outputDialogs';
import { useBridgeStore } from '../../store/useBridgeStore';
import type {
  TransverseMemberCheckRow,
  TransversePropertyKey,
  TransversePropertyValue,
  TransverseSectionDetail,
  TransverseTabId,
  TransverseTabSummary,
} from '../../types/outputDialogs';
import { DialogShell } from './DialogShell';
import {
  DataTable,
  type DataTableColumn,
  DialogEmptyState,
  DialogTabs,
  ReadOnlyField,
  SectionCard,
  StatusBadge,
  dialogSelectClass,
} from './OutputDialogControls';
import { TransverseBracingDrawing, TransverseSectionPreview } from './TransverseBracingDrawing';

const TRANSVERSE_DIALOG_TITLE = 'Transverse Member Design';

const TRANSVERSE_DIALOG_SIZE = {
  width: '1100px',
  height: '720px',
  minWidth: 'min(950px, calc(100vw - 24px))',
  minHeight: 'min(550px, calc(100vh - 24px))',
} as const;

const TRANSVERSE_GLOBAL_FIELDS = {
  girder: 'Select Girder',
  loadCase: 'Load Combination',
} as const;

const TRANSVERSE_TABS: readonly {
  id: TransverseTabId;
  label: string;
}[] = [
  { id: 'crossbracing', label: 'Crossbracing' },
  { id: 'endDiaphragm', label: 'End Diaphragm' },
];

const TRANSVERSE_CARD_TITLES = {
  sectionInputs: 'Section Inputs:',
  designCheck: 'Design Check Results:',
} as const;

type TransverseInputGroup = 'crossbracing' | 'weldedBeam';

interface TransverseInputFieldConfig {
  key: string;
  label: string;
  kind: 'text' | 'checkbox';
  group?: TransverseInputGroup;
}

const TRANSVERSE_CROSSBRACING_INPUT_FIELDS: readonly TransverseInputFieldConfig[] = [
  { key: 'design', label: 'Design:', kind: 'text' },
  { key: 'no_of_cb', label: 'No. of Crossbracing:', kind: 'text' },
  { key: 'bracing_type', label: 'Type of Bracing:', kind: 'text' },
  { key: 'connection_type', label: 'Type of Connection:', kind: 'text' },
  {
    key: 'bracing_section_type',
    label: 'Bracing Section Type:',
    kind: 'text',
  },
  {
    key: 'bracing_section_designation',
    label: 'Bracing Section Designation:',
    kind: 'text',
  },
  { key: 'top_chord_enabled', label: 'Top Chord', kind: 'checkbox' },
  {
    key: 'top_chord_section_type',
    label: 'Top Chord Section Type:',
    kind: 'text',
  },
  {
    key: 'top_chord_section_designation',
    label: 'Top Chord Section Designation:',
    kind: 'text',
  },
  { key: 'bottom_chord_enabled', label: 'Bottom Chord', kind: 'checkbox' },
  {
    key: 'bottom_chord_section_type',
    label: 'Bottom Chord Section Type:',
    kind: 'text',
  },
  {
    key: 'bottom_chord_section_designation',
    label: 'Bottom Chord Section Designation:',
    kind: 'text',
  },
  { key: 'spacing', label: 'Spacing:', kind: 'text' },
];

const TRANSVERSE_END_DIAPHRAGM_INPUT_FIELDS: readonly TransverseInputFieldConfig[] =
  [
    { key: 'design', label: 'Design:', kind: 'text' },
    { key: 'type', label: 'Type:', kind: 'text' },
    {
      key: 'no_of_ed',
      label: 'No. of End-Diaphragms:',
      kind: 'text',
    },
    { key: 'connection_type', label: 'Type of Connection:', kind: 'text' },
    {
      key: 'bracing_type',
      label: 'Type of Bracing:',
      kind: 'text',
      group: 'crossbracing',
    },
    {
      key: 'bracing_section_type',
      label: 'Bracing Section Type:',
      kind: 'text',
      group: 'crossbracing',
    },
    {
      key: 'bracing_section_designation',
      label: 'Bracing Section Designation:',
      kind: 'text',
      group: 'crossbracing',
    },
    {
      key: 'top_chord_enabled',
      label: 'Top Chord',
      kind: 'checkbox',
      group: 'crossbracing',
    },
    {
      key: 'top_chord_section_type',
      label: 'Top Chord Section Type:',
      kind: 'text',
      group: 'crossbracing',
    },
    {
      key: 'top_chord_section_designation',
      label: 'Top Chord Section Designation:',
      kind: 'text',
      group: 'crossbracing',
    },
    {
      key: 'bottom_chord_enabled',
      label: 'Bottom Chord',
      kind: 'checkbox',
      group: 'crossbracing',
    },
    {
      key: 'bottom_chord_section_type',
      label: 'Bottom Chord Section Type:',
      kind: 'text',
      group: 'crossbracing',
    },
    {
      key: 'bottom_chord_section_designation',
      label: 'Bottom Chord Section Designation:',
      kind: 'text',
      group: 'crossbracing',
    },
    {
      key: 'is_section_designation',
      label: 'IS Section Designation:',
      kind: 'text',
      group: 'weldedBeam',
    },
    {
      key: 'symmetry',
      label: 'Symmetry:',
      kind: 'text',
      group: 'weldedBeam',
    },
    {
      key: 'total_depth',
      label: 'Total Depth (mm):',
      kind: 'text',
      group: 'weldedBeam',
    },
    {
      key: 'web_thickness',
      label: 'Web Thickness (mm):',
      kind: 'text',
      group: 'weldedBeam',
    },
    {
      key: 'top_flange_width',
      label: 'Top Flange Width (mm):',
      kind: 'text',
      group: 'weldedBeam',
    },
    {
      key: 'top_flange_thickness',
      label: 'Top Flange Thickness (mm):',
      kind: 'text',
      group: 'weldedBeam',
    },
    {
      key: 'bottom_flange_width',
      label: 'Bottom Flange Width (mm):',
      kind: 'text',
      group: 'weldedBeam',
    },
    {
      key: 'bottom_flange_thickness',
      label: 'Bottom Flange Thickness (mm):',
      kind: 'text',
      group: 'weldedBeam',
    },
  ];

const isWeldedBeamEndDiaphragm = (
  inputs: Record<string, unknown>,
): boolean =>
  String(inputs.type ?? '').trim().toLowerCase() === 'welded beam';

const getTransverseInputFields = (
  tab: TransverseTabId,
  weldedBeam: boolean,
): readonly TransverseInputFieldConfig[] => {
  if (tab === 'crossbracing') {
    return TRANSVERSE_CROSSBRACING_INPUT_FIELDS;
  }

  const activeGroup: TransverseInputGroup = weldedBeam
    ? 'weldedBeam'
    : 'crossbracing';

  return TRANSVERSE_END_DIAPHRAGM_INPUT_FIELDS.filter(
    (field) => !field.group || field.group === activeGroup,
  );
};

interface TransversePropertyColumn {
  key: TransversePropertyKey;
  label: string;
}

const TRANSVERSE_ANGLE_PROPERTY_COLUMNS: readonly (readonly TransversePropertyColumn[])[] =
  [
    [
      { key: 'L', label: 'L (m)' },
      { key: 'H', label: 'H (m)' },
      { key: 'B', label: 'B (m)' },
      { key: 'tw', label: 'tw (m)' },
      { key: 'tf', label: 'tF (m)' },
      { key: 'rz', label: 'rz (cm)' },
    ],
    [
      { key: 'M', label: 'M (Kg/m)' },
      { key: 'A', label: 'A (cm²)' },
      { key: 'Iz', label: 'Iz (cm⁴)' },
      { key: 'Iv', label: 'Iv (cm⁴)' },
      { key: 'rv', label: 'rv (cm)' },
    ],
    [
      { key: 'Zz', label: 'Zz (cm³)' },
      { key: 'Zv', label: 'Zv (cm³)' },
      { key: 'Zuz', label: 'Zuz (cm³)' },
      { key: 'Zuv', label: 'Zuv (cm³)' },
    ],
  ];

const TRANSVERSE_WELDED_BEAM_PROPERTY_COLUMNS: readonly (readonly TransversePropertyColumn[])[] =
  [
    [
      { key: 'D', label: 'D (mm)' },
      { key: 'B_top', label: 'B_top (mm)' },
      { key: 'tf_top', label: 'tf_top (mm)' },
    ],
    [
      { key: 'tw', label: 'tw (mm)' },
      { key: 'B_bot', label: 'B_bot (mm)' },
      { key: 'tf_bot', label: 'tf_bot (mm)' },
    ],
    [
      { key: 'A', label: 'A (cm²)' },
      { key: 'Iz', label: 'Iz (cm⁴)' },
      { key: 'M', label: 'M (Kg/m)' },
    ],
  ];

type TransverseSectionSlot = 'bracing' | 'topChord' | 'bottomChord';

interface TransverseSectionCardConfig {
  slot: TransverseSectionSlot;
  title: string;
  columns: readonly (readonly TransversePropertyColumn[])[];
  fullWidth?: boolean;
}

const TRANSVERSE_SECTION_CARDS = {
  crossbracing: [
    {
      slot: 'bracing',
      title: 'Bracing',
      columns: TRANSVERSE_ANGLE_PROPERTY_COLUMNS,
    },
    {
      slot: 'topChord',
      title: 'Top Chord',
      columns: TRANSVERSE_ANGLE_PROPERTY_COLUMNS,
    },
    {
      slot: 'bottomChord',
      title: 'Bottom Chord',
      columns: TRANSVERSE_ANGLE_PROPERTY_COLUMNS,
    },
  ],
  endDiaphragmCrossBracing: [
    {
      slot: 'bracing',
      title: 'End Diaphragm',
      columns: TRANSVERSE_ANGLE_PROPERTY_COLUMNS,
    },
    {
      slot: 'topChord',
      title: 'Top Chord',
      columns: TRANSVERSE_ANGLE_PROPERTY_COLUMNS,
    },
    {
      slot: 'bottomChord',
      title: 'Bottom Chord',
      columns: TRANSVERSE_ANGLE_PROPERTY_COLUMNS,
    },
  ],
  endDiaphragmWeldedBeam: [
    {
      slot: 'bracing',
      title: 'End Diaphragm',
      columns: TRANSVERSE_WELDED_BEAM_PROPERTY_COLUMNS,
      fullWidth: true,
    },
  ],
} as const satisfies Record<string, readonly TransverseSectionCardConfig[]>;

const getTransverseSectionCards = (
  tab: TransverseTabId,
  weldedBeam: boolean,
): readonly TransverseSectionCardConfig[] => {
  if (tab === 'crossbracing') {
    return TRANSVERSE_SECTION_CARDS.crossbracing;
  }
  return weldedBeam
    ? TRANSVERSE_SECTION_CARDS.endDiaphragmWeldedBeam
    : TRANSVERSE_SECTION_CARDS.endDiaphragmCrossBracing;
};

type TransverseResultsColumnId =
  | 'member'
  | 'forceType'
  | 'force'
  | 'section'
  | 'connection'
  | 'slenderness'
  | 'capacity'
  | 'utilization'
  | 'status';

interface TransverseResultsColumnConfig {
  id: TransverseResultsColumnId;
  header: string;
  align: 'left' | 'center' | 'right';
}

const TRANSVERSE_RESULTS_COLUMNS: readonly TransverseResultsColumnConfig[] =
  [
    { id: 'member', header: 'Member', align: 'center' },
    { id: 'forceType', header: 'Force Type', align: 'left' },
    { id: 'force', header: 'Force (kN)', align: 'center' },
    { id: 'section', header: 'Section', align: 'center' },
    { id: 'connection', header: 'Connection', align: 'center' },
    { id: 'slenderness', header: 'λ (slend.)', align: 'center' },
    { id: 'capacity', header: 'Capacity (kN)', align: 'center' },
    { id: 'utilization', header: 'Utilization Ratio', align: 'center' },
    { id: 'status', header: 'Status', align: 'center' },
  ] as const;

const TRANSVERSE_EMPTY_MESSAGES = {
  noSelection:
    'Select a girder pair and load combination to view transverse design results.',
  noResults: (girderPair: string, loadCase: string) =>
    `No transverse design results are available for ${girderPair || '—'} / ${loadCase || '—'}.`,
  noTabData: 'No transverse member details are available for this selection.',
  noDesignChecks: 'No design checks are available for this selection.',
} as const;

interface TransverseTabPanelProps {
  tab: TransverseTabId;
  girderPair: string;
  data: TransverseTabSummary | null;
  checkRows: TransverseMemberCheckRow[];
  checkMessage?: string;
  panelId: string;
  labelledBy: string;
}

const formatInputValue = (
  value: string | number | boolean | null | undefined,
): string => {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  const text = String(value).trim();
  return text || '—';
};

const formatPropertyValue = (
  value: TransversePropertyValue | undefined,
): string => {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '—';
    return String(Number(value.toPrecision(4)));
  }
  return value.trim() || '—';
};

const formatMetric = (
  value: number | string | null | undefined,
  fractionDigits: number,
): string => {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '—';
    return value.toFixed(fractionDigits);
  }
  return value.trim() || '—';
};

const sectionTypeOf = (section: TransverseSectionDetail | null) =>
  section?.sectionType ?? null;

const statusTone = (status: TransverseMemberCheckRow['status']) => {
  if (status === 'PASS') return 'pass' as const;
  if (status === 'FAIL') return 'fail' as const;
  return 'neutral' as const;
};

/** Both transverse member types use this panel; the selected section family determines its fields and property columns. */
const TransverseTabPanel: React.FC<TransverseTabPanelProps> = ({
  tab,
  girderPair,
  data,
  checkRows,
  checkMessage,
  panelId,
  labelledBy,
}) => {
  if (!data) {
    return (
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={labelledBy}
        className="flex min-h-0 flex-1 flex-col"
      >
        <DialogEmptyState title={TRANSVERSE_EMPTY_MESSAGES.noTabData} />
      </div>
    );
  }

  const weldedBeam =
    tab === 'endDiaphragm' && isWeldedBeamEndDiaphragm(data.inputs);
  const inputFields = getTransverseInputFields(tab, weldedBeam);
  const sectionCards = getTransverseSectionCards(tab, weldedBeam);

  const columns: DataTableColumn<TransverseMemberCheckRow>[] =
    TRANSVERSE_RESULTS_COLUMNS.map((column) => ({
      id: column.id,
      header: column.header,
      align: 'left',
      headerClassName: 'text-center',
      render: (row) => {
        switch (column.id) {
          case 'member':
            return row.member || '—';
          case 'forceType':
            return row.forceType || '—';
          case 'force':
            return formatMetric(row.force, 3);
          case 'section':
            return row.section || '—';
          case 'connection':
            return row.connection || '—';
          case 'slenderness':
            return formatMetric(row.slenderness, 1);
          case 'capacity':
            return formatMetric(row.capacity, 2);
          case 'utilization':
            return formatMetric(row.ur, 3);
          case 'status':
            return (
              <StatusBadge
                className="border-0 bg-transparent px-0"
                status={statusTone(row.status)}
                label={row.status}
              />
            );
          default:
            return '—';
        }
      },
    }));

  const buildBracingDiagramBox = () => (
    <SectionCard
      className="overflow-hidden"
      bodyClassName="p-2"
    >
      <TransverseBracingDrawing data={data} girderPair={girderPair} />
    </SectionCard>
  );

  const buildSectionInputsBox = () => (
    <SectionCard
      title={TRANSVERSE_CARD_TITLES.sectionInputs}
      className="min-w-0"
      bodyClassName="space-y-0.5 pt-2"
    >
      {inputFields.map((field) =>
        field.kind === 'checkbox' ? (
          <div
            key={field.key}
            className="flex items-center justify-between gap-3 py-[3px]"
          >
            <span className="min-w-0 text-[11px] font-medium leading-tight text-main">
              {field.label}
            </span>
            <input
              type="checkbox"
              checked={Boolean(data.inputs[field.key])}
              disabled
              aria-label={field.label}
              className="h-3.5 w-3.5 shrink-0 accent-accent"
            />
          </div>
        ) : (
          <ReadOnlyField
            key={field.key}
            label={field.label}
            value={formatInputValue(data.inputs[field.key])}
            width={146}
            className="min-w-0 gap-2 py-[3px]"
            labelClassName="min-w-0 whitespace-normal leading-tight"
            inputClassName="h-[25px] text-[10.5px]"
          />
        ),
      )}
    </SectionCard>
  );

  const buildSectionCardsPanel = () => (
    <div className="flex min-w-0 flex-col gap-2.5">
      {sectionCards.map((card) => {
        const section = data.sections[card.slot];

        return (
          <SectionCard
            key={`${tab}-${card.slot}`}
            title={card.title}
            className="min-w-0"
            bodyClassName="pt-2"
          >
            <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start">
              <TransverseSectionPreview
                title={card.title}
                sectionType={sectionTypeOf(section)}
                dimensions={section?.dimensions}
              />
              <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
                {card.columns.map((column, columnIndex) => (
                  <div
                    key={`${card.slot}-${columnIndex}`}
                    className="min-w-0 space-y-0.5"
                  >
                    {column.map((property) => (
                      <ReadOnlyField
                        key={property.key}
                        label={property.label}
                        value={formatPropertyValue(
                          section?.properties[property.key],
                        )}
                        width={54}
                        className="gap-1 py-0.5"
                        labelClassName="min-w-0 text-[10px] text-sub"
                        inputClassName="h-[21px] px-1 text-center text-[10.5px]"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        );
      })}
    </div>
  );

  const buildResultTextCard = () => (
    <SectionCard title={TRANSVERSE_CARD_TITLES.designCheck}>
      <DataTable
        columns={columns}
        rows={checkRows}
        getRowKey={(row, rowIndex) =>
          `${row.member}-${row.forceType}-${rowIndex}`
        }
        ariaLabel="Transverse member design check results"
        caption="Transverse member design check results"
        emptyMessage={checkMessage ?? TRANSVERSE_EMPTY_MESSAGES.noDesignChecks}
        density="compact"
        stickyHeader
        maxHeight={200}
        variant="light"
      />
    </SectionCard>
  );

  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={labelledBy}
      className="flex flex-col gap-3"
    >
      {buildBracingDiagramBox()}

      <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-start">
        {buildSectionInputsBox()}

        {buildSectionCardsPanel()}
      </div>

      {buildResultTextCard()}
    </div>
  );
};

const isDisplayableTransverseLoadCase = (loadCase: string): boolean => {
  const head = loadCase.split(':', 1)[0].trim().toUpperCase();
  return (
    head === 'ENVELOPE ULS' ||
    head === 'ENVELOPE SLS' ||
    ['BASIC', 'SEISMIC', 'SLS_RARE', 'SLS_FREQUENT'].some((prefix) =>
      head.startsWith(prefix),
    )
  );
};

const panelIdFor = (tab: TransverseTabId) => `transverse-panel-${tab}`;
const tabIdFor = (tab: TransverseTabId) => `transverse-tabs-tab-${tab}`;

export const TransverseMemberDesignDialog: React.FC = () => {
  const isOpen = useBridgeStore((s) => s.isTransverseDesignModalOpen);
  return isOpen ? <TransverseMemberDesign /> : null;
};

function TransverseMemberDesign() {
  const setOpen = useBridgeStore((s) => s.setTransverseDesignModalOpen);
  const designMembers = useBridgeStore((s) => s.designMembers);
  const designLoadCases = useBridgeStore((s) => s.designLoadCases);

  // Each transverse bay spans adjacent entries in the model's ordered girder list.
  const girderOptions = useMemo(
    () =>
      designMembers
        .slice(0, -1)
        .map((member, index) => `${member}-${designMembers[index + 1]}`),
    [designMembers],
  );

  const loadCaseOptions = useMemo(
    () => [
      'Envelope',
      ...designLoadCases.filter(isDisplayableTransverseLoadCase),
    ],
    [designLoadCases],
  );

  const [activeTab, setActiveTab] =
    useState<TransverseTabId>('crossbracing');
  const [requestedPair, onGirderPairChanged] = useState('');
  const [requestedLoad, onLoadCombinationChanged] = useState('Envelope');
  const selectedGirder = girderOptions.includes(requestedPair) ? requestedPair : girderOptions[0] ?? '';
  const selectedLoadCase = loadCaseOptions.includes(requestedLoad) ? requestedLoad : 'Envelope';

  // Pair changes populate both layouts. Load changes refresh only design check rows.
  const loadData = useCallback(
    (signal: AbortSignal) => outputDialogDataSource.getTransverseDesignSummary(selectedGirder, 'Envelope', signal),
    [selectedGirder],
  );
  const getForcesForLc = useCallback(
    (signal: AbortSignal) => outputDialogDataSource.getTransverseDesignSummary(selectedGirder, selectedLoadCase, signal),
    [selectedGirder, selectedLoadCase],
  );
  const state = useOutputRequest(Boolean(selectedGirder), loadData);
  const forces = useOutputRequest(Boolean(selectedGirder) && selectedLoadCase !== 'Envelope', getForcesForLc);
  const checks = selectedLoadCase === 'Envelope' ? state : forces;
  const close = () => setOpen(false);

  const selectorCard = (
    label: string,
    value: string,
    options: readonly string[],
    onChange: (nextValue: string) => void,
    disabled: boolean,
  ) => (
    <SectionCard title={label} bodyClassName="pt-1.5">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-label={label}
        className={dialogSelectClass}
      >
        {options.length === 0 ? <option value="">—</option> : null}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </SectionCard>
  );

  const buildGlobalBar = () => (
    <div className="flex flex-col gap-2.5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {selectorCard(
          TRANSVERSE_GLOBAL_FIELDS.girder,
          selectedGirder,
          girderOptions,
          onGirderPairChanged,
          girderOptions.length === 0,
        )}
        {selectorCard(
          TRANSVERSE_GLOBAL_FIELDS.loadCase,
          selectedLoadCase,
          loadCaseOptions,
          onLoadCombinationChanged,
          loadCaseOptions.length === 0,
        )}
      </div>

      <DialogTabs
        tabs={TRANSVERSE_TABS}
        activeTab={activeTab}
        onChange={setActiveTab}
        ariaLabel="Transverse member design tabs"
        idBase="transverse-tabs"
        getPanelId={panelIdFor}
        size="sm"
      />
    </div>
  );

  const emptyTitle =
    state.status === 'error'
      ? 'Unable to load transverse design results.'
      : !selectedGirder || !selectedLoadCase
        ? 'Select a girder pair and load combination.'
        : 'Transverse design results are unavailable.';

  const emptyMessage =
    !selectedGirder ? 'No girder pairs are available.' :
    state.status !== 'ready'
      ? state.message
      : TRANSVERSE_EMPTY_MESSAGES.noResults(
          selectedGirder,
          selectedLoadCase,
        );

  return (
    <DialogShell
      title={TRANSVERSE_DIALOG_TITLE}
      onClose={close}
      width={TRANSVERSE_DIALOG_SIZE.width}
      height={TRANSVERSE_DIALOG_SIZE.height}
      minWidth={TRANSVERSE_DIALOG_SIZE.minWidth}
      minHeight={TRANSVERSE_DIALOG_SIZE.minHeight}
      header={buildGlobalBar()}
      headerClassName="pb-0"
      footer={<div className="h-5" />}
      footerClassName="h-5 min-h-0 border-t border-accent bg-surface p-0"
    >
      {state.status === 'ready' ? TRANSVERSE_TABS.map(({ id }) => (
        <div key={id} hidden={id !== activeTab}>
          <TransverseTabPanel
            tab={id}
            girderPair={selectedGirder}
            data={state.data[id]}
            checkRows={checks.status === 'ready' ? checks.data[id].results : []}
            checkMessage={checks.status === 'ready' ? undefined : checks.message}
            panelId={panelIdFor(id)}
            labelledBy={tabIdFor(id)}
          />
        </div>
      )) : (
        <div
          id={panelIdFor(activeTab)}
          role="tabpanel"
          aria-labelledby={tabIdFor(activeTab)}
        >
          <DialogEmptyState title={emptyTitle}>{emptyMessage}</DialogEmptyState>
        </div>
      )}
    </DialogShell>
  );
};
