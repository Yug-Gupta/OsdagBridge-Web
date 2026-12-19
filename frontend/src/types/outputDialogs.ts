/**
 * outputDialogs.ts
 *
 * Web view models for design summaries, request states and report options.
 * The report draft carries the metadata and chapter choices collected by the dialog.
 * Desktop reference: ui/dialogs/report_options.py (ReportOptionsDialog.build_request) for the draft fields.
 */

// The desktop output palette stays fixed across themes, including exported workbooks.
export const OSDAG_BRAND_GREEN = '#90AF13';

export const drawingColors = {
  dimension: '#709900',
  pointer: '#777777',
} as const;

export type DesignStatus = 'PASS' | 'FAIL';

export type StatusBadgeTone = 'pass' | 'fail' | 'warning' | 'neutral' | 'info';

export interface UtilizationMetric {
  label: string;
  percent: number;
}

export interface DesignCheckItem {
  id: string;
  name: string;
  formula: string;
  demand: number;
  capacity: number;
  unit: string;
  dcr: number;
  status: DesignStatus;
}

export type OutputTableValue = string | number;

export interface OutputTableData {
  headers: string[];
  rows: OutputTableValue[][];
}

export interface OutputTreeNode {
  id: string;
  label: string;
  children?: OutputTreeNode[];
  tableData?: OutputTableData;
}

export type OutputDataState<T> =
  | { status: 'ready'; data: T }
  | { status: 'empty'; message: string }
  | { status: 'error'; message: string };

export interface OutputDialogSelection {
  member: string | null;
  loadCase: string | null;
}

export type DeckReinforcementId =
  | 'top'
  | 'bottom'
  | 'overhang'
  | 'longitudinal'
  | 'longitudinalBottom';

export type DeckTableReinforcementId = Exclude<
  DeckReinforcementId,
  'longitudinal'
>;

export interface DeckReinforcementRow {
  id: DeckReinforcementId;
  direction: string;
  zone: string;
  face: string;
  requiredArea: number;
  effectiveDepth: number;
  yieldStrength: number | string;
  diameter: number | string;
  spacing: number | string;
  clearCover: number | string;
  area: number | string;
}

export interface DeckProperties {
  reinforcementYield: number;
  deckGrade: string;
  deckThickness: number | string;
  deckOverhang: number | string;
}

export type SteelDesignPropertyKey =
  | 'grade_of_material'
  | 'section_type'
  | 'section_designation'
  | 'section_class'
  | 'total_depth'
  | 'web_thickness'
  | 'top_flange_width'
  | 'top_flange_thickness'
  | 'bottom_flange_width'
  | 'bottom_flange_thickness'
  | 'torsional_restraint'
  | 'warping_restraint';

export type SteelDesignKey =
  | 'flexure'
  | 'shear'
  | 'interaction'
  | 'ltb'
  | 'deflection'
  | 'stress'
  | 'shear_long_trans'
  | 'fatigue';

export interface SteelDesignSelection {
  member: string | null;
  loadCase: string | null;
}

export interface SteelDesignSummaryData {
  dimensionalDetails: Record<string, string | number>;
  sectionProperties: Record<string, string | number>;
  shearConnectorDetails: {
    materialYieldStrength: number;
    materialUltimateStrength: number;
    diameter: number;
    height: number;
    transverseSpacing: number;
    studsPerSection: number;
    longitudinalSpacing: number;
  };
  stiffeners: Array<{
    type: string;
    grade: string;
    thickness: number | string;
    width: number | string;
    spacing: number | string;
  }>;
  stiffenerPreview: {
    memberLabel: string;
    bearingStiffenerCount: number;
    intermediateStiffenerCount: number;
    shearStudCount: number;
  };
  girderDetails: Record<string, string | number>;
  designChecks: Array<{
    id: string;
    name: string;
    formula: string;
    demand: number;
    capacity: number;
    unit: string;
    dcr: number;
    status: 'PASS' | 'FAIL';
  }>;
  analysisResults: {
    supportReactions: { ra: number; rb: number };
    maxValues: {
      tx: number; my: number; mz: number;
      fx: number; vy: number; vz: number;
      dx: number; dy: number; dz: number;
    };
    diagrams: {
      spanLength: number;
      maxMoment: number;
      maxShear: number;
      maxDeflection: number;
      reactionLoad: number;
    };
  };
  analysisPlotData: {
    major: GirderStation[];
    minor: GirderStation[];
    axial: GirderStation[];
  };
}

export interface GirderStation {
  x: number;
  bmd: number;
  sfd: number;
  deflection: number;
}

export type DeckPropertyKey = keyof DeckProperties;

export interface DeckDrawingData {
  bottomEffectiveDepth: number;
  topEffectiveDepth: number;
}

export interface DeckDesignSummaryData {
  properties: DeckProperties;
  reinforcement: DeckReinforcementRow[];
  longitudinalReinforcement: DeckReinforcementRow | null;
  hasOverhang: boolean;
  drawing: DeckDrawingData;
  utilizationValues: Record<string, number | undefined>;
  designCheckText: string;
}

export type TransverseTabId = 'crossbracing' | 'endDiaphragm';

export type TransverseInputValue = string | number | boolean | null;

export type TransverseCheckStatus = DesignStatus | 'N/A';

export type TransverseSectionSlot = 'bracing' | 'topChord' | 'bottomChord';

export type TransversePropertyKey =
  | 'L'
  | 'H'
  | 'B'
  | 'tw'
  | 'tf'
  | 'rz'
  | 'M'
  | 'A'
  | 'Iz'
  | 'Iv'
  | 'rv'
  | 'Zz'
  | 'Zv'
  | 'Zuz'
  | 'Zuv'
  | 'D'
  | 'B_top'
  | 'tf_top'
  | 'B_bot'
  | 'tf_bot';

export type TransversePropertyValue = number | string | null;

export interface TransverseSectionDetail {
  dimensions?: { H: number; W: number; t: number };
  sectionType?: string | null;
  designation?: string | null;
  properties: Partial<Record<TransversePropertyKey, TransversePropertyValue>>;
}

export type TransverseSections = Record<
  TransverseSectionSlot,
  TransverseSectionDetail | null
>;

export interface TransverseMemberCheckRow {
  member: string;
  forceType: string;
  force: number | null;
  section: string;
  connection: string;
  slenderness: number | string | null;
  capacity: number | null;
  ur: number | null;
  status: TransverseCheckStatus;
}

export interface TransverseTabSummary {
  memberLabel: string;
  bracingType: string;
  topChordEnabled: boolean;
  bottomChordEnabled: boolean;
  inputs: Record<string, TransverseInputValue>;
  sections: TransverseSections;
  results: TransverseMemberCheckRow[];
}

export interface TransverseDesignSummaryData {
  girderPair: string;
  loadCombination: string;
  crossbracing: TransverseTabSummary;
  endDiaphragm: TransverseTabSummary;
}

export interface ReportProfileFields {
  projectName: string;
  designer: string;
  reviewer: string;
  organisationName: string;
  organisationLogo: string;
}

export interface ReportMetadataFields {
  client: string;
  jobNumber: string;
  reportVersion: string;
  comments: string;
}

export interface ReportChapterOption {
  key: string;
  label: string;
  locked: boolean;
}

export interface ReportOptions {
  profile: ReportProfileFields;
  metadata: ReportMetadataFields;
  sections: Record<string, boolean>;
}
export interface FrontendReportRequestDraft {
  mode: 'preview' | 'save';
  metadata: {
    projectName: string;
    designer: string;
    reviewer: string;
    client: string;
    organisationName: string;
    reportVersion: string;
    jobNumber: string;
    additionalComments: string;
    logoNameOrPath: string | null;
    reportDate: string;
  };
  options: {
    sections: string[];
    includeFigures: boolean;
    includeToc: boolean;
    includePdf: boolean;
  };
}

