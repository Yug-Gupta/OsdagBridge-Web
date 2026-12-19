/**
 * DeckDesignDialog.tsx
 *
 * Present the reinforcement schedule, utilization checks and design summary for the deck.
 * Desktop reference: ui/dialogs/deck_design.py (DeckDesign).
 */

import React from 'react';
import { outputDialogDataSource, useOutputRequest } from '../../services/outputDialogs';
import { useBridgeStore } from '../../store/useBridgeStore';
import type { DeckDesignSummaryData, DeckPropertyKey, DeckReinforcementRow } from '../../types/outputDialogs';
import { PercentBarWidget } from '../widgets/PercentBarWidget';
import { DeckReinforcementDrawing, formatDeckNumber, parseDeckNumber } from './DeckReinforcementDrawing';
import { DialogShell } from './DialogShell';
import {
  DataTable,
  type DataTableColumn,
  DialogEmptyState,
  ReadOnlyField,
  SectionCard,
} from './OutputDialogControls';

const DECK_DIALOG_TITLE = 'Deck Design';

const DECK_DIALOG_SIZE = {
  width: '1024px',
  height: '720px',
  minWidth: 'min(900px, calc(100vw - 24px))',
  minHeight: 'min(520px, calc(100vh - 24px))',
} as const;

const DECK_CARD_TITLES = {
  properties: 'Deck Properties:',
  reinforcement: 'Reinforcement Details:',
  utilization: 'Utilization Summary:',
  designCheck: 'Design Check:',
} as const;

const DECK_PROPERTY_FIELDS: readonly {
  key: DeckPropertyKey;
  label: string;
}[] = [
  { key: 'deckGrade', label: 'Grade of Material:' },
  { key: 'deckThickness', label: 'Thickness (mm):' },
  { key: 'deckOverhang', label: 'Deck Overhang (mm):' },
  { key: 'reinforcementYield', label: 'Reinforcement Yield (MPa):' },
];

const DECK_REINFORCEMENT_COLUMNS = [
  { id: 'direction', header: 'Direction' }, { id: 'zone', header: 'Zone' },
  { id: 'face', header: 'Face' }, { id: 'diameter', header: 'Bar (mm)' },
  { id: 'spacing', header: 'Spacing (mm)' }, { id: 'area', header: 'Area provided (mm²/m)' },
  { id: 'requiredArea', header: 'Area required (mm²/m)' }, { id: 'clearCover', header: 'Clear cover (mm)' },
  { id: 'effectiveDepth', header: 'Effective depth, d (mm)' },
] satisfies { id: keyof DeckReinforcementRow; header: string }[];

interface DeckUtilizationCheck {
  key: string;
  label: string;
  isOverhang: boolean;
}

/** Stable response keys determine display order and whether a check applies to the overhang. */
const DECK_UTILIZATION_CHECKS: readonly DeckUtilizationCheck[] = [
  {
    key: 'ur_bot_uls',
    label: 'ULS - Bottom (Sagging)',
    isOverhang: false,
  },
  { key: 'ur_top_uls', label: 'ULS - Top (Hogging)', isOverhang: false },
  {
    key: 'ur_bot_shear',
    label: 'ULS - One-Way Shear (Interior)',
    isOverhang: false,
  },
  {
    key: 'ur_bot_punch',
    label: 'ULS - Punching Shear (Interior)',
    isOverhang: false,
  },
  {
    key: 'ur_oh_uls',
    label: 'ULS - Overhang (Flexure)',
    isOverhang: true,
  },
  {
    key: 'ur_oh_shear',
    label: 'ULS - One-Way Shear (Overhang)',
    isOverhang: true,
  },
  {
    key: 'ur_oh_punch',
    label: 'ULS - Punching Shear (Overhang)',
    isOverhang: true,
  },
  {
    key: 'ur_bot_sls_c',
    label: 'SLS - Bottom Concrete Stress',
    isOverhang: false,
  },
  {
    key: 'ur_bot_sls_s',
    label: 'SLS - Bottom Steel Stress',
    isOverhang: false,
  },
  {
    key: 'ur_top_sls_c',
    label: 'SLS - Top Concrete Stress',
    isOverhang: false,
  },
  {
    key: 'ur_top_sls_s',
    label: 'SLS - Top Steel Stress',
    isOverhang: false,
  },
  {
    key: 'ur_bot_crack',
    label: 'SLS - Bottom Crack Width',
    isOverhang: false,
  },
  {
    key: 'ur_top_crack',
    label: 'SLS - Top Crack Width',
    isOverhang: false,
  },
  {
    key: 'ur_oh_sls_c',
    label: 'SLS - Overhang Concrete Stress',
    isOverhang: true,
  },
  {
    key: 'ur_oh_sls_s',
    label: 'SLS - Overhang Steel Stress',
    isOverhang: true,
  },
  {
    key: 'ur_oh_crack',
    label: 'SLS - Overhang Crack Width',
    isOverhang: true,
  },
  {
    key: 'ur_composite_trans_shear',
    label: 'Composite - Transverse Shear (Cl.606.10)',
    isOverhang: false,
  },
  {
    key: 'ur_composite_crack',
    label: 'Composite - Crack Control, As,min (Cl.604.4)',
    isOverhang: false,
  },
  {
    key: 'ur_composite_conc_stress',
    label: 'Composite - Concrete Stress SLS (Cl.604.3.1)',
    isOverhang: false,
  },
  {
    key: 'ur_composite_rebar_stress',
    label: 'Composite - Rebar Stress SLS (Cl.604.3.1)',
    isOverhang: false,
  },
];

const formatDisplayValue = (
  value: number | string | null | undefined,
): string => {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'number') {
    return Number.isFinite(value) ? formatDeckNumber(value) : '—';
  }
  const trimmed = value.trim();
  if (!trimmed) return '—';
  const parsed = Number(trimmed.replace(/,/g, ''));
  return Number.isFinite(parsed) ? formatDeckNumber(parsed) : trimmed;
};

const renderHighlightedDesignCheck = (text: string): React.ReactNode =>
  text.split(/(\bPASS\b|\bFAIL\b)/g).map((part, index) => {
    if (part === 'PASS') {
      return (
        <span key={`${part}-${index}`} className="font-bold text-[light-dark(#1a7a4a,#91df9c)]">
          {part}
        </span>
      );
    }
    if (part === 'FAIL') {
      return (
        <span key={`${part}-${index}`} className="font-bold text-danger">
          {part}
        </span>
      );
    }
    return <React.Fragment key={`text-${index}`}>{part}</React.Fragment>;
  });

export const DeckDesignDialog: React.FC = () => {
  const isOpen = useBridgeStore((s) => s.isDeckDesignModalOpen);
  const setOpen = useBridgeStore((s) => s.setDeckDesignModalOpen);

  const state = useOutputRequest(isOpen, outputDialogDataSource.getDeckDesignSummary);
  if (!isOpen) return null;

  const close = () => setOpen(false);

  return (
    <DialogShell
      title={DECK_DIALOG_TITLE}
      onClose={close}
      width={DECK_DIALOG_SIZE.width}
      height={DECK_DIALOG_SIZE.height}
      minWidth={DECK_DIALOG_SIZE.minWidth}
      minHeight={DECK_DIALOG_SIZE.minHeight}
      footer={<div className="h-5" />}
      footerClassName="h-5 min-h-0 border-t border-accent bg-surface p-0"
    >
      {state.status === 'ready' ? <DeckDesign summary={state.data} /> : (
        <DialogEmptyState
          title={
            state.status === 'error'
              ? 'Unable to load deck design results.'
              : state.status === 'loading' ? 'Deck Design' : 'Deck design results are unavailable.'
          }
        >
          {state.message}
        </DialogEmptyState>
      )}
    </DialogShell>
  );
};

function DeckDesign({ summary }: { summary: DeckDesignSummaryData }) {
  const view = loadData(summary);
  return (
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <PropertiesSection properties={summary.properties} />

          <SectionCard
            title="Deck Reinforcement" headerClassName="justify-center" className="flex h-[260px] min-h-0 flex-col overflow-hidden"
            bodyClassName="flex min-h-0 flex-1"
          >
            <DeckReinforcementDrawing
              summary={view}
            />
          </SectionCard>
        </div>

        <ReinforcementSection {...view} />

        <UtilizationSection {...view} />

        <DesignCheckSection designCheckText={summary.designCheckText} />
      </div>
  );
}

type DeckViewData = ReturnType<typeof loadData>;

function PropertiesSection({ properties }: { properties: DeckDesignSummaryData["properties"] }) {
  return (
    <SectionCard
      title={DECK_CARD_TITLES.properties}
      className="h-[260px]"
      bodyClassName="space-y-1"
    >
      <div className="max-w-[360px] space-y-1">
        {DECK_PROPERTY_FIELDS.map((field) => (
          <ReadOnlyField
            key={field.key}
            label={field.label}
            value={formatDisplayValue(properties[field.key])}
            width={100}
          />
        ))}
      </div>
    </SectionCard>
  );
}

function ReinforcementSection({ visibleReinforcement, hasOverhang }: DeckViewData) {
  const reinforcementColumns: DataTableColumn<DeckReinforcementRow>[] =
    DECK_REINFORCEMENT_COLUMNS.map((column) => ({
      id: column.id,
      header: column.header,
      align: 'center',
      wrap: true,
      className: 'h-[50px] align-middle',
      headerClassName: 'h-12 align-middle',
      render: (row) => {
        const face = row.face.toLowerCase();
        if (column.id === 'clearCover') return `${row.clearCover} (${face})`;
        if (column.id === 'effectiveDepth') return `${row.effectiveDepth.toFixed(1)} (${face === 'top' ? 'bottom' : 'top'})`;
        return formatDisplayValue(row[column.id]);
      },
    }));

  return (
    <SectionCard title={DECK_CARD_TITLES.reinforcement}>
      <DataTable
        variant="light"
        columns={reinforcementColumns}
        rows={visibleReinforcement}
        getRowKey={(row) => row.id}
        ariaLabel="Deck reinforcement details"
        className="min-w-[660px] table-fixed"
        caption="Deck reinforcement details"
        density="compact"
      />
      {hasOverhang && <p className="mt-2 text-xs text-sub">* Overhang bars apply only at the cantilever zone.</p>}
    </SectionCard>
  );
}

function UtilizationSection({ visibleUtilizationChecks, hasUtilizationData, utilizationValues }: DeckViewData) {
  return (
    <SectionCard title={DECK_CARD_TITLES.utilization}>
      {hasUtilizationData ? (
        <div className="flex flex-col">
          {visibleUtilizationChecks.map((check) => {
            const percent = utilizationValues[check.key];
            if (typeof percent !== 'number' || !Number.isFinite(percent)) {
              return (
                <div key={check.key} className="mb-1.5 flex flex-col gap-0.5">
                  <span className="select-none text-[11px] leading-tight text-main">
                    {check.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-[3px] bg-border-subtle" />
                    <span className="w-[46px] text-center text-[11px] font-bold text-muted">
                      —
                    </span>
                  </div>
                </div>
              );
            }
            return (
              <PercentBarWidget
                key={check.key}
                label={check.label}
                value={percent}
              />
            );
          })}
        </div>
      ) : (
        <DialogEmptyState title="No utilization results are available." />
      )}
    </SectionCard>
  );
}

function DesignCheckSection({ designCheckText }: { designCheckText: string }) {
  return (
    <SectionCard title={DECK_CARD_TITLES.designCheck}>
      {designCheckText.trim() ? (
        <div className="osdag-scrollbar max-h-[260px] overflow-auto rounded-[4px] border border-border bg-surface px-3 py-2.5">
          <pre className="m-0 select-text selection:bg-accent selection:text-white whitespace-pre-wrap font-mono text-[11px] leading-[1.55] text-sub">
            {renderHighlightedDesignCheck(designCheckText)}
          </pre>
        </div>
      ) : (
        <DialogEmptyState title="No design check text is available." />
      )}
    </SectionCard>
  );
}

function loadData(summary: DeckDesignSummaryData) {
  const { properties, reinforcement } = summary;
  // The schedule and utilization checks share the same overhang eligibility rule.
  const hasOverhang =
    summary.hasOverhang && parseDeckNumber(properties.deckOverhang) > 0;

  const visibleReinforcement = hasOverhang
    ? reinforcement
    : reinforcement.filter((row) => row.id !== 'overhang');

  const visibleUtilizationChecks = DECK_UTILIZATION_CHECKS.filter(
    (check) => hasOverhang || !check.isOverhang,
  );

  const hasUtilizationData = visibleUtilizationChecks.some(
    (check) => typeof summary.utilizationValues[check.key] === 'number',
  );

  return { ...summary, hasOverhang, visibleReinforcement, visibleUtilizationChecks, hasUtilizationData };
}
